package universe;

import java.util.*;
import java.util.regex.*;
import tools.jackson.databind.*;
import tools.jackson.databind.json.JsonMapper;

final class Inventory {
  private static final ObjectMapper JSON = JsonMapper.builder().build();
  private static final Pattern SENSITIVE =
      Pattern.compile(
          "(?i)(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|api[_-]?key|client[_-]?secret|access[_-]?token)[\"']?\\s*[:=]\\s*[\"'][^\"'$\\s]{8,}|(?:gh[pousr]_|github_pat_|sk-)[A-Za-z0-9_-]{20,})");
  private static final Pattern PYTHON =
      Pattern.compile("^([a-zA-Z0-9_.-]+)([~><=!0-9.*, ]{0,55})$");
  private static final Pattern MAVEN =
      Pattern.compile(
          "<dependency>\\s*<groupId>([\\w.-]+)</groupId>\\s*<artifactId>([\\w.-]+)</artifactId>(?:\\s*<version>([\\w.{}$-]+)</version>)?");

  static boolean sensitive(String line) {
    return SENSITIVE.matcher(line).find();
  }

  static String safe(String text) {
    return sensitive(text) ? "[sensitive content omitted]" : text;
  }

  static void scan(String file, String source, String component, List<Finding> out) {
    int line = 0;
    boolean credential = false, debug = false;
    for (String raw : source.lines().limit(4000).toList()) {
      line++;
      if (!credential && sensitive(raw)) {
        credential = true;
        out.add(
            new Finding(
                "Review",
                "Possible embedded credential",
                "Review the source privately and rotate any genuine credential. Value omitted.",
                file,
                line,
                component,
                "Unverified"));
      }
      if (!debug
          && raw.strip().matches("(?i)(?:debug|spring\\.security\\.debug)\\s*[:=]\\s*true[,;]?")) {
        debug = true;
        out.add(
            new Finding(
                "Review",
                "Debug mode enabled",
                "Check whether this setting applies to production.",
                file,
                line,
                component,
                "Unverified"));
      }
      if (component.equals("requirements.txt") && out.size() < 80) {
        Matcher m = PYTHON.matcher(raw.strip());
        if (m.matches())
          out.add(
              new Finding(
                  "Dependency",
                  m.group(1),
                  "Python requirement " + m.group(2),
                  file,
                  line,
                  component,
                  "Observed"));
      }
    }
    if (component.equals("pom.xml")) {
      Matcher m = MAVEN.matcher(source);
      while (m.find() && out.size() < 80)
        out.add(
            new Finding(
                "Dependency",
                m.group(1) + ":" + m.group(2),
                "Maven declaration · " + Objects.toString(m.group(3), "version inherited"),
                file,
                lineAt(source, m.start()),
                component,
                "Observed"));
    }
    if (!component.equals("package.json") && !component.equals("package-lock.json")) return;
    try {
      var doc = JSON.readTree(source);
      boolean lock = component.equals("package-lock.json");
      var root = lock ? doc.path("packages").path("") : doc;
      var direct = new LinkedHashMap<String, String>();
      for (String kind :
          List.of("dependencies", "devDependencies", "optionalDependencies", "peerDependencies")) {
        for (var entry : root.path(kind).properties()) {
          String name = entry.getKey();
          if (!name.matches("[a-zA-Z@0-9_][a-zA-Z0-9_@./-]{0,89}")) continue;
          direct.put(name, kind);
          if (!lock && out.size() < 100)
            dependency(out, file, component, source, name, kind, entry.getValue().asString(""), "");
        }
      }
      if (lock)
        for (var entry : doc.path("packages").properties()) {
          var path = entry.getKey();
          int offset = path.lastIndexOf("node_modules/");
          if (offset < 0 || out.size() >= 100) continue;
          var name = path.substring(offset + 13);
          if (!name.matches("[a-zA-Z@0-9_][a-zA-Z0-9_@./-]{0,89}")) continue;
          var item = entry.getValue();
          dependency(
              out,
              file,
              component,
              source,
              name,
              offset == 0 && direct.containsKey(name) ? "direct" : "transitive",
              item.path("version").asString(""),
              item.path("license").asString(""));
        }
    } catch (tools.jackson.core.JacksonException e) {
      out.add(
          new Finding(
              "Review",
              "Manifest could not be parsed",
              "Verify the JSON syntax.",
              file,
              1,
              component,
              "Observed"));
    }
  }

  static int lineAt(String source, int at) {
    return at < 0 ? 1 : 1 + (int) source.substring(0, at).chars().filter(c -> c == 10).count();
  }

  static void dependency(
      List<Finding> out,
      String file,
      String component,
      String source,
      String name,
      String kind,
      String version,
      String license) {
    String detail =
        "npm "
            + kind
            + " · "
            + (version.matches("[~^=<>0-9* xX.+|-]{1,60}") ? version : "unresolved version");
    if (license.matches("[A-Za-z0-9.() +_-]{1,55}")) detail += " · " + license;
    int at = source.indexOf("\"" + name + "\"");
    if (component.equals("package-lock.json")) at = source.indexOf("node_modules/" + name + "\"");
    out.add(
        new Finding("Dependency", name, detail, file, lineAt(source, at), component, "Observed"));
  }
}
