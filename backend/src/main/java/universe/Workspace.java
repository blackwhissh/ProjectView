package universe;

import static org.springframework.http.HttpStatus.*;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
record Jobs(
    Indexer indexer,
    Projects projects,
    Snapshots snapshots,
    ObjectMapper json,
    TransactionTemplate transaction) {
  static final Semaphore slots = new Semaphore(4);
  static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(Jobs.class);

  synchronized UUID start(Project p, String token) {
    if (p.id != null) p = projects.findById(p.id).orElseThrow();
    if ("Indexing".equals(p.status))
      throw new ResponseStatusException(CONFLICT, "Already indexing");
    if (!slots.tryAcquire())
      throw new ResponseStatusException(TOO_MANY_REQUESTS, "Analysis busy. Try again shortly.");
    try {
      p.status = "Indexing";
      Project saved = projects.save(p);
      Thread.startVirtualThread(() -> run(saved, token));
      return saved.id;
    } catch (RuntimeException e) {
      slots.release();
      throw e;
    }
  }

  private void run(Project p, String token) {
    try {
      Report previous = p.report == null ? null : json.readValue(p.report, Report.class);
      var report = indexer.index(p.repo, token, previous);
      synchronized (this) {
        transaction.executeWithoutResult(
            tx ->
                projects
                    .findById(p.id)
                    .ifPresent(
                        current -> {
                          if (!"Indexing".equals(current.status)) return;
                          current.report = json.writeValueAsString(report);
                          current.status = "Ready";
                          if (report.restricted()) current.publication = null;
                          projects.save(current);
                          if (previous == null || !previous.sha().equals(report.sha())) {
                            Snapshot s = new Snapshot();
                            s.projectId = p.id;
                            s.created = System.currentTimeMillis();
                            s.revision = report.sha();
                            s.report = current.report;
                            snapshots.save(s);
                          }
                        }));
      }
      log.info("Analysis finished {}", p.id);
    } catch (Exception e) {
      log.warn("Index failed {} {}", p.id, e.getClass().getSimpleName());
      synchronized (this) {
        projects
            .findById(p.id)
            .ifPresent(
                current -> {
                  current.status =
                      e instanceof ResponseStatusException err
                          ? "Error · " + err.getReason()
                          : "Error · Could not analyze repository";
                  current.publication = null;
                  projects.save(current);
                });
      }
    } finally {
      slots.release();
    }
  }

  @org.springframework.context.event.EventListener(
      org.springframework.boot.context.event.ApplicationReadyEvent.class)
  void recover() {
    for (Project p : projects.findByStatus("Indexing")) {
      p.status = "Error · Interrupted. Sync again.";
      projects.save(p);
    }
  }
}

@RestController
@RequestMapping("/api/v1")
record Workspace(
    Projects projects,
    Snapshots snapshots,
    Exchanges exchanges,
    Jobs jobs,
    Intelligence intelligence,
    ObjectMapper json) {
  Project owned(UUID id, Principal p) {
    return projects
        .findByIdAndOwner(id, p.getName())
        .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Project unavailable"));
  }

  Report report(Project p) {
    if (p.report == null) throw new ResponseStatusException(CONFLICT, "No completed snapshot");
    return json.readValue(p.report, Report.class);
  }

  record Input(
      @NotNull @Pattern(regexp = "[a-zA-Z0-9][a-zA-Z0-9-]{0,38}/[a-zA-Z0-9_.-]{1,100}")
          String repo) {}

  @PostMapping("/projects/import")
  Map<String, UUID> add(@RequestBody @Valid Input in, Principal user, HttpSession session) {
    if (in.repo().endsWith("/.") || in.repo().endsWith("/.."))
      throw new ResponseStatusException(BAD_REQUEST);
    var p = new Project();
    p.owner = user.getName();
    p.repo = in.repo().toLowerCase(Locale.ROOT);
    return Map.of("id", jobs.start(p, Github.token(session)));
  }

  @PostMapping("/projects/{id}/analyze")
  void sync(@PathVariable UUID id, Principal user, HttpSession session) {
    jobs.start(owned(id, user), Github.token(session));
  }

  @DeleteMapping("/projects/{id}")
  void remove(@PathVariable UUID id, Principal user) {
    synchronized (jobs) {
      projects.delete(owned(id, user));
    }
  }

  @GetMapping("/projects")
  List<?> list(Principal user) {
    return projects.findByOwnerOrderByRepo(user.getName()).stream()
        .map(p -> Map.of("id", p.id, "repo", p.repo, "status", p.status))
        .toList();
  }

  @GetMapping("/projects/{id}")
  Map<String, Object> one(@PathVariable UUID id, Principal user) {
    Project p = owned(id, user);
    Map<String, Object> data = new LinkedHashMap<>();
    data.put("id", id);
    data.put("repo", p.repo);
    data.put("status", p.status);
    data.put("published", p.publication != null);
    if (p.report != null) data.put("report", report(p));
    if (p.tour != null) data.put("tour", json.readTree(p.tour));
    data.put(
        "history",
        snapshots.findTop10ByProjectIdOrderByCreatedDesc(id).stream()
            .map(
                s ->
                    Map.of(
                        "sha",
                        s.revision,
                        "created",
                        s.created,
                        "files",
                        json.readTree(s.report).path("files").asInt()))
            .toList());
    data.put(
        "chat",
        exchanges.findTop30ByProjectIdOrderByCreatedDesc(id).reversed().stream()
            .map(e -> Map.of("question", e.question, "answer", json.readTree(e.answer)))
            .toList());
    return data;
  }

  @GetMapping("/projects/{id}/graph")
  List<Finding> graph(
      @PathVariable UUID id, Principal user, @RequestParam(required = false) String kind) {
    return report(owned(id, user)).nodes().stream()
        .filter(n -> kind == null || kind.equals(n.kind()))
        .toList();
  }

  record Question(@NotBlank @Size(max = 600) String question) {}

  @PostMapping("/projects/{id}/ask")
  Intelligence.Answer ask(
      @PathVariable UUID id, Principal user, @RequestBody @Valid Question input) {
    var answer = intelligence.ask(input.question(), report(owned(id, user)));
    var e = new Exchange();
    e.question = input.question();
    e.answer = json.writeValueAsString(answer);
    e.projectId = id;
    e.created = System.currentTimeMillis();
    exchanges.save(e);
    return answer;
  }

  record Tour(@NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 100) String> steps) {}

  @PutMapping("/projects/{id}/tour")
  void tour(@PathVariable UUID id, Principal user, @RequestBody @Valid Tour tour) {
    synchronized (jobs) {
      var p = owned(id, user);
      var nodes = report(p).nodes();
      if (!tour.steps().stream()
          .allMatch(name -> nodes.stream().anyMatch(n -> n.name().equals(name))))
        throw new ResponseStatusException(BAD_REQUEST, "Unknown step");
      p.tour = json.writeValueAsString(tour.steps());
      projects.save(p);
    }
  }

  record Publication(
      boolean visible, @NotNull @Pattern(regexp = "violet|blue|teal") String theme) {}

  @PutMapping("/projects/{id}/publish")
  void publish(@PathVariable UUID id, Principal user, @RequestBody @Valid Publication options) {
    synchronized (jobs) {
      var p = owned(id, user);
      var r = report(p);
      if (options.visible() && (r.restricted() || !"Ready".equals(p.status)))
        throw new ResponseStatusException(
            FORBIDDEN, "Only analyzed public repositories can be shared");
      List<String> steps =
          p.tour == null ? List.of() : Arrays.asList(json.readValue(p.tour, String[].class));
      var highlights =
          (steps.isEmpty()
                  ? r.nodes().stream().filter(n -> n.kind().equals("Feature"))
                  : steps.stream()
                      .flatMap(
                          name -> r.nodes().stream().filter(n -> n.name().equals(name)).limit(1)))
              .limit(30)
              .map(
                  n -> Map.of("name", n.name(), "detail", n.detail(), "confidence", n.confidence()))
              .toList();
      p.publication =
          options.visible()
              ? json.writeValueAsString(
                  Map.of(
                      "repo",
                      p.repo,
                      "description",
                      r.description(),
                      "theme",
                      options.theme(),
                      "highlights",
                      highlights,
                      "languages",
                      r.languages()))
              : null;
      projects.save(p);
      Jobs.log.info("Project {} visible {}", id, options.visible());
    }
  }

  @GetMapping("/public/{id}")
  Object showcase(@PathVariable UUID id) {
    return projects
        .findById(id)
        .map(p -> p.publication)
        .map(json::readTree)
        .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Showcase unavailable"));
  }
}
