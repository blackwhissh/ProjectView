package universe;

import static org.springframework.http.HttpStatus.*;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.*;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.*;

record Finding(
    String kind,
    String name,
    String detail,
    String file,
    int line,
    String parent,
    String confidence) {
  @com.fasterxml.jackson.annotation.JsonProperty(
      access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
  public String id() {
    return UUID.nameUUIDFromBytes(
            String.join("\n", file, kind, name, parent).getBytes(StandardCharsets.UTF_8))
        .toString();
  }

  boolean matches(String reference) {
    return id().equals(reference) || name.equals(reference);
  }
}

record Event(String date, String author, String message, String url) {}

record Report(
    String description,
    String sha,
    String branch,
    boolean restricted,
    int stars,
    int forks,
    Map<String, Long> languages,
    int files,
    boolean truncated,
    Map<String, String> sampled,
    List<Finding> nodes,
    List<Event> events,
    String repositoryId) {}

@Service
record Indexer(Github git, Intelligence intelligence) {
  static final Pattern FILE =
      Pattern.compile(
          "(?i).+\\.(java|kt|js|ts|jsx|tsx|py|rb|go|rs|php|cs|sql|vue|svelte|md|html|css|scss|prisma)$|(.*/)?(package.json|package-lock.json|pom.xml|requirements.txt|go.mod|Cargo.toml)");

  static boolean accepts(String path) {
    return path.length() < 260
        && FILE.matcher(path).matches()
        && !path.toLowerCase(Locale.ROOT)
            .matches(
                ".*(node_modules|vendor/|\\.min\\.|/dist/|target/|secret|password|credential|private.key|\\.env|generated|build/|token\\.).*");
  }

  static int priority(String file) {
    String s = file.toLowerCase(Locale.ROOT);
    if (s.matches(
        "(.*/)?(package.json|package-lock.json|pom.xml|requirements.txt|go.mod|cargo.toml|readme.md)"))
      return 0;
    if (s.matches(
        ".*(controller|route|schema|model|app\\.|main\\.|views\\.|service|api/|page\\.).*"))
      return 1;
    return s.contains("test") || s.endsWith(".md") ? 3 : 2;
  }

  Report index(String repo, String token, Report old) {
    String base = "repos/" + repo;
    var meta = git.get(base, token);
    String repositoryId = meta.required("id").asString();
    if (old != null && old.repositoryId() != null && !repositoryId.equals(old.repositoryId()))
      throw new ResponseStatusException(
          CONFLICT, "Repository identity changed. Remove and re-import.");
    String branch = meta.required("default_branch").asString();
    var commits = git.get(base + "/commits?per_page=50", token);
    if (commits.isEmpty()) throw new ResponseStatusException(BAD_REQUEST, "No commits available");
    String sha = commits.get(0).required("sha").asString();
    var tree = git.get(base + "/git/trees/" + sha + "?recursive=1", token);
    Map<String, Long> languages = new LinkedHashMap<>();
    git.get(base + "/languages", token)
        .properties()
        .forEach(e -> languages.put(e.getKey(), e.getValue().asLong()));
    List<Event> events = new ArrayList<>();
    for (var c : commits) {
      var info = c.required("commit");
      var author = info.path("author");
      String message =
          Inventory.safe(info.path("message").asString("").lines().findFirst().orElse(""));
      events.add(
          new Event(
              author.path("date").asString(""),
              author.path("name").asString("Unknown"),
              message.substring(0, Math.min(180, message.length())),
              c.path("html_url").asString("")));
    }
    for (var release : git.get(base + "/releases?per_page=15", token))
      events.add(
          new Event(
              release.path("published_at").asString(""),
              "Release",
              release.path("tag_name").asString(""),
              release.path("html_url").asString("")));
    events.sort(Comparator.comparing(Event::date).reversed());
    int files = 0;
    Map<String, String> eligible = new TreeMap<>();
    for (var entry : tree.required("tree")) {
      if (!entry.path("type").asString().equals("blob")) continue;
      files++;
      String file = entry.path("path").asString();
      if (entry.path("size").asInt() < 160000
          && accepts(file)
          && !entry.path("mode").asString().equals("120000"))
        eligible.put(file, entry.required("sha").asString());
    }
    List<Finding> nodes = new ArrayList<>();
    Map<String, String> sampled = new LinkedHashMap<>();
    for (String file :
        eligible.keySet().stream()
            .sorted(Comparator.comparingInt(Indexer::priority))
            .limit(token == null ? 20 : 70)
            .toList()) {
      String hash = eligible.get(file);
      sampled.put(file, hash);
      if (old != null && old.repositoryId() != null && hash.equals(old.sampled().get(file))) {
        old.nodes().stream()
            .filter(n -> n.file().equals(file) && !n.confidence().startsWith("AI"))
            .forEach(nodes::add);
      } else {
        var blob = git.get(base + "/git/blobs/" + hash, token);
        String source =
            new String(
                Base64.getMimeDecoder().decode(blob.required("content").asString()),
                StandardCharsets.UTF_8);
        if (!source.contains("\0")) nodes.addAll(parse(file, source));
      }
    }
    String description = Inventory.safe(meta.path("description").asString(""));
    boolean restricted =
        !meta.path("visibility").asString("").equals("public")
            || meta.path("private").asBoolean(true);
    if (!restricted) nodes.addAll(intelligence.generate(description, nodes));
    return new Report(
        description,
        sha,
        branch,
        restricted,
        meta.path("stargazers_count").asInt(),
        meta.path("forks_count").asInt(),
        languages,
        files,
        tree.path("truncated").asBoolean() || eligible.size() > sampled.size(),
        sampled,
        nodes,
        events,
        repositoryId);
  }

  static final Map<String, Pattern> rules = new LinkedHashMap<>();

  static {
    rules.put(
        "API",
        Pattern.compile(
            "(?:@(?:Get|Post|Delete|Request|Put|Patch)Mapping|(?:app|router)\\.(?:get|post|delete|put|patch|route))\\s*\\(\\s*[\"'`]([^\"'`]{1,90})"));
    rules.put(
        "Database",
        Pattern.compile(
            "(?i)(?:create table (?:if not exists )?|@Table\\(name\\s*=\\s*\"|model )([\\w.]+)"));
    rules.put(
        "Persona", Pattern.compile("(?i)(?:ROLE_|hasRole\\(['\"]|@Secured\\(\")([a-zA-Z_]{3,30})"));
    rules.put(
        "Symbol",
        Pattern.compile(
            "(?:class |interface |function |def |fn |func |public [\\w<>]+ )([\\w$]{2,60})"));
    rules.put(
        "Dependency",
        Pattern.compile(
            "(?:from ['\"]|require\\(['\"]|^import |<artifactId>)([a-zA-Z@][\\w./@-]{1,80})"));
  }

  static List<Finding> parse(String file, String source) {
    List<Finding> result = new ArrayList<>();
    String component = file.substring(file.lastIndexOf('/') + 1);
    result.add(new Finding("Component", component, "Indexed source file", file, 1, "", "Observed"));
    Inventory.scan(file, source, component, result);
    if (Set.of("package.json", "package-lock.json", "pom.xml", "requirements.txt")
        .contains(component)) return result;
    if (file.endsWith(".html")) {
      var heading =
          Pattern.compile("(?i)<(?:title|h1)>([^<>]{2,80})</(?:title|h1)>").matcher(source);
      if (heading.find() && !Inventory.sensitive(heading.group(1))) {
        int position =
            (int) source.substring(0, heading.start()).chars().filter(c -> c == 10).count() + 1;
        String title = heading.group(1).strip();
        result.add(
            new Finding(
                "Feature", title, "HTML page title", file, position, component, "Observed"));
        result.add(
            new Finding(
                "Persona",
                "Visitor",
                "Potential reader of " + title,
                file,
                position,
                title,
                "Inferred"));
        result.add(
            new Finding(
                "Use case",
                "Visit " + title,
                "Open " + component + " → Read " + title,
                file,
                position,
                "Visitor",
                "Inferred"));
      }
    }
    Set<String> names = new HashSet<>();
    int line = 0;

    for (String raw : source.lines().limit(4000).toList()) {
      line++;
      String s = raw.strip();
      if (s.length() > 400 || s.startsWith("//") || Inventory.sensitive(s)) continue;
      if (result.size() > 25) break;
      if (file.endsWith(".md")) {
        if (s.matches("##+ [\\p{L}0-9 ,_-]{3,65}"))
          result.add(
              new Finding(
                  "Feature",
                  s.replaceFirst("^#+ ", ""),
                  "Documentation heading · verify functionality",
                  file,
                  line,
                  component,
                  "Inferred"));
        continue;
      }
      for (var rule : rules.entrySet()) {
        var m = rule.getValue().matcher(s);
        if (!m.find() || !names.add(rule.getKey() + m.group(1))) continue;
        String kind = rule.getKey(), name = m.group(1);
        result.add(
            new Finding(
                kind,
                name,
                kind + " referenced by " + component,
                file,
                line,
                component,
                "Observed"));
        if (kind.equals("API")
            || kind.equals("Symbol") && name.matches(".*(Controller|Service|Page|View|Manager)$")) {
          String title =
              name.replaceAll("(Controller|Service|Page|View|Manager)$", "")
                  .replaceAll("([a-z])([A-Z])", "$1 $2")
                  .replace('/', ' ')
                  .strip();
          if (!title.isBlank()) {
            result.add(
                new Finding(
                    "Feature",
                    title,
                    "Potential capability based on " + name,
                    file,
                    line,
                    name,
                    "Inferred"));
            if (kind.equals("API") && names.add("Client"))
              result.add(
                  new Finding(
                      "Persona",
                      "API client",
                      "Potential caller of " + name,
                      file,
                      line,
                      title,
                      "Inferred"));
            if (kind.equals("API"))
              result.add(
                  new Finding(
                      "Use case",
                      "Request " + name,
                      "Client sends a request to "
                          + name
                          + " → "
                          + component
                          + " handles the route.",
                      file,
                      line,
                      "API client",
                      "Inferred"));
          }
        }
      }
    }
    return result;
  }
}
