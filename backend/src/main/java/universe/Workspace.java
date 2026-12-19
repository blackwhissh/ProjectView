package universe;

import static org.springframework.http.HttpStatus.*;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/v1")
record Workspace(
    Projects projects,
    Snapshots snapshots,
    Exchanges exchanges,
    Jobs jobs,
    Intelligence intelligence,
    RepositoryAccess access,
    ObjectMapper json) {
  Project owned(UUID id, Principal p) {
    return projects
        .findByIdAndOwner(id, p.getName())
        .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Project unavailable"));
  }

  Report report(Project p) {
    if (p.report == null) throw new ResponseStatusException(CONFLICT, "No completed snapshot");
    Report result = json.readValue(p.report, Report.class);
    if (!access.readable(p, result))
      throw new ResponseStatusException(FORBIDDEN, "Reconnect GitHub and sync to verify access.");
    return result;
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
    return projects.rows(user.getName());
  }

  record CollectionName(@NotNull @Size(max = 48) String name) {}

  @PutMapping("/projects/{id}/collection")
  void organize(@PathVariable UUID id, Principal user, @RequestBody @Valid CollectionName input) {
    var p = owned(id, user);
    p.collection = input.name().strip();
    projects.save(p);
  }

  @GetMapping("/projects/{id}/analysis-status")
  Map<String, Object> status(@PathVariable UUID id, Principal user) {
    var p = owned(id, user);
    boolean locked =
        p.report != null && !access.readable(p, json.readValue(p.report, Report.class));
    return Map.of("status", p.status, "version", p.version, "locked", locked);
  }

  @GetMapping("/projects/{id}")
  Map<String, Object> one(@PathVariable UUID id, Principal user) {
    Project p = owned(id, user);
    Map<String, Object> data = new LinkedHashMap<>();
    data.put("id", id);
    data.put("repo", p.repo);
    data.put("status", p.status);
    data.put("version", p.version);
    data.put("published", p.publication != null);
    data.put("slug", p.slug);
    data.put("collection", p.collection);
    if (p.report != null && !access.readable(p, json.readValue(p.report, Report.class))) {
      data.put("locked", true);
      return data;
    }
    if (p.publication != null) data.put("publication", json.readTree(p.publication));
    if (p.report != null) data.put("report", report(p));
    if (p.tour != null) data.put("tour", json.readTree(p.tour));
    data.put("history", history(id));
    data.put(
        "chat",
        exchanges.findTop30ByProjectIdOrderByCreatedDesc(id).reversed().stream()
            .map(e -> Map.of("question", e.question, "answer", json.readTree(e.answer)))
            .toList());
    return data;
  }

  List<Map<String, Object>> history(UUID id) {
    var changes = new ArrayList<Map<String, Object>>();
    Report prior = null;
    for (Snapshot s : snapshots.findTop10ByProjectIdOrderByCreatedDesc(id).reversed()) {
      Report current = json.readValue(s.report, Report.class);
      Map<String, Object> row = new LinkedHashMap<>();
      row.put("sha", s.revision);
      row.put("created", s.created);
      row.put("files", current.files());
      if (prior != null) {
        var before = prior.sampled();
        row.put(
            "changed",
            current.sampled().entrySet().stream()
                .filter(e -> !e.getValue().equals(before.get(e.getKey())))
                .map(e -> e.getKey())
                .toList());
        row.put(
            "absent",
            before.keySet().stream().filter(path -> !current.sampled().containsKey(path)).toList());
        row.put("added", difference(current, prior));
        row.put("removed", difference(prior, current));
      }
      changes.addFirst(row);
      prior = current;
    }
    return changes;
  }

  static List<String> difference(Report a, Report b) {
    java.util.function.Function<Report, Set<String>> keys =
        r ->
            r.nodes().stream()
                .filter(
                    n ->
                        Set.of("API", "Dependency", "Feature", "Database", "Component")
                            .contains(n.kind()))
                .map(
                    n ->
                        n.kind()
                            + " · "
                            + n.name()
                            + (n.kind().equals("Dependency") ? " · " + n.detail() : ""))
                .collect(java.util.stream.Collectors.toCollection(TreeSet::new));
    var changes = keys.apply(a);
    changes.removeAll(keys.apply(b));
    return changes.stream().limit(50).toList();
  }

  @GetMapping("/projects/{id}/graph")
  List<Finding> graph(
      @PathVariable UUID id, Principal user, @RequestParam(required = false) String kind) {
    return report(owned(id, user)).nodes().stream()
        .filter(n -> kind == null || kind.equals(n.kind()))
        .toList();
  }

  record Question(
      @NotBlank @Size(max = 600) String question,
      @Pattern(regexp = "Simple|Business|Technical|Developer|Investor|Product") String mode) {
    Question(String question) {
      this(question, "Simple");
    }
  }

  @PostMapping("/projects/{id}/ask")
  Intelligence.Answer ask(
      @PathVariable UUID id, Principal user, @RequestBody @Valid Question input) {
    var answer =
        intelligence.ask(
            input.question(), report(owned(id, user)), Objects.toString(input.mode(), "Simple"));
    var e = new Exchange();
    e.question = input.question();
    e.answer = json.writeValueAsString(answer);
    e.projectId = id;
    e.created = System.currentTimeMillis();
    exchanges.save(e);
    return answer;
  }

  record Pair(
      @NotNull UUID left, @NotNull UUID right, @NotBlank @Size(max = 600) String question) {}

  @PostMapping("/projects/compare")
  Map<String, Object> compare(@RequestBody @Valid Pair input, Principal user) {
    if (input.left().equals(input.right()))
      throw new ResponseStatusException(BAD_REQUEST, "Choose two projects");
    var left = owned(input.left(), user);
    var right = owned(input.right(), user);
    var a = report(left);
    var b = report(right);
    // Mixed comparisons stay entirely local to avoid disclosing a private question.
    var first = intelligence.retrieve(input.question(), a);
    var second = intelligence.retrieve(input.question(), b);
    String summary =
        "Matched evidence is shown by repository. Missing matches can reflect limited sample coverage.";
    if (!a.restricted()
        && !b.restricted()
        && !Inventory.sensitive(input.question())
        && intelligence.models().getIfAvailable() != null) {
      try {
        String generated =
            intelligence.complete(
                "Compare both repositories for this question using only the supplied evidence. Explicitly identify unknowns.",
                Map.of(
                    "left",
                    left.repo,
                    "first",
                    first,
                    "right",
                    right.repo,
                    "second",
                    second,
                    "question",
                    input.question()));
        if (generated != null && !generated.isBlank() && generated.length() < 5000)
          summary = "AI · unverified\n" + generated;
      } catch (RuntimeException ignored) {
        Jobs.log.warn("Comparison model unavailable");
      }
    }
    return Map.of("summary", summary, "first", first, "second", second);
  }

  record Tour(@NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 100) String> steps) {}

  @PutMapping("/projects/{id}/tour")
  void tour(@PathVariable UUID id, Principal user, @RequestBody @Valid Tour tour) {
    synchronized (jobs) {
      var p = owned(id, user);
      var nodes = report(p).nodes();
      if (!tour.steps().stream().allMatch(name -> nodes.stream().anyMatch(n -> n.matches(name))))
        throw new ResponseStatusException(BAD_REQUEST, "Unknown step");
      p.tour = json.writeValueAsString(tour.steps());
      projects.save(p);
    }
  }

  record Publication(
      boolean visible,
      @NotNull @Pattern(regexp = "violet|blue|teal") String theme,
      @Pattern(regexp = "(?:[a-z][a-z0-9-]{2,31})?") String slug,
      @Size(max = 480) String description,
      Boolean languages,
      Boolean includeTour) {
    Publication(boolean visible, String theme) {
      this(visible, theme, null, null, true, true);
    }
  }

  @PutMapping("/projects/{id}/publish")
  void publish(@PathVariable UUID id, Principal user, @RequestBody @Valid Publication options) {
    synchronized (jobs) {
      var p = owned(id, user);
      var r = json.readValue(p.report == null ? "null" : p.report, Report.class);
      if (options.visible()
          && (r == null || !"Ready".equals(p.status) || !access.visible(p, r, true)))
        throw new ResponseStatusException(
            FORBIDDEN, "Only analyzed public repositories can be shared");
      if (!options.visible()) {
        p.publication = null;
        p.slug = null;
        projects.save(p);
        Jobs.log.info("Project {} unpublished", id);
        return;
      }
      p.slug = options.slug() == null || options.slug().isBlank() ? null : options.slug();
      List<String> steps =
          p.tour == null ? List.of() : Arrays.asList(json.readValue(p.tour, String[].class));
      var highlights =
          (steps.isEmpty()
                  ? r.nodes().stream().filter(n -> n.kind().equals("Feature"))
                  : steps.stream()
                      .flatMap(name -> r.nodes().stream().filter(n -> n.matches(name)).limit(1)))
              .filter(
                  n -> !n.kind().equals("Review") && !Inventory.sensitive(n.name() + n.detail()))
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
                      Inventory.safe(
                          options.description() == null
                              ? r.description()
                              : options.description().strip()),
                      "theme",
                      options.theme(),
                      "highlights",
                      Boolean.FALSE.equals(options.includeTour()) ? List.of() : highlights,
                      "languages",
                      Boolean.FALSE.equals(options.languages()) ? Map.of() : r.languages()))
              : null;
      projects.save(p);
      Jobs.log.info("Project {} visible {}", id, options.visible());
    }
  }

  @GetMapping("/public/{id}")
  Object published(@PathVariable String id) {
    if (id.matches("[a-z][a-z0-9-]{2,31}"))
      return projects
          .findBySlug(id)
          .filter(
              p ->
                  p.publication != null
                      && p.report != null
                      && access.visible(p, json.readValue(p.report, Report.class), false))
          .map(p -> p.publication)
          .map(json::readTree)
          .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    if (!id.matches("[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}"))
      throw new ResponseStatusException(NOT_FOUND);
    return showcase(UUID.fromString(id));
  }

  Object showcase(UUID id) {
    return projects
        .findById(id)
        .filter(
            p ->
                p.publication != null
                    && p.report != null
                    && access.visible(p, json.readValue(p.report, Report.class), false))
        .map(p -> p.publication)
        .map(json::readTree)
        .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Showcase unavailable"));
  }
}
