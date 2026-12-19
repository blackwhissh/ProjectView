package universe;

import static org.springframework.http.HttpStatus.*;
import static universe.Accounts.env;

import jakarta.servlet.http.*;
import java.net.*;
import java.net.http.*;
import java.security.Principal;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.*;

@Component
class Github {
  private final HttpClient http =
      HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6)).build();
  final ObjectMapper json;

  Github(ObjectMapper json) {
    this.json = json;
  }

  JsonNode send(HttpRequest.Builder request, int limit) {
    try {
      var res =
          http.send(
              request.timeout(Duration.ofSeconds(20)).build(),
              HttpResponse.BodyHandlers.ofInputStream());
      try (var body = res.body()) {
        if (res.statusCode() / 100 != 2)
          throw new ResponseStatusException(
              BAD_GATEWAY,
              switch (res.statusCode()) {
                case 403, 429 -> "GitHub rate limit or permission denied";
                case 401 -> "Reconnect GitHub to renew access";
                case 404 -> "Repository or content unavailable. Check access.";
                default -> "Provider request failed (" + res.statusCode() + ")";
              });
        byte[] bytes = body.readNBytes(limit + 1);
        if (bytes.length > limit)
          throw new ResponseStatusException(CONTENT_TOO_LARGE, "Provider response too large");
        return json.readTree(bytes);
      }
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new ResponseStatusException(BAD_GATEWAY, "Request interrupted");
    } catch (java.io.IOException e) {
      throw new ResponseStatusException(BAD_GATEWAY, "Provider unavailable");
    }
  }

  JsonNode get(String path, String token) {
    var req =
        HttpRequest.newBuilder(URI.create("https://api.github.com/" + path))
            .header("Accept", "application/vnd.github+json");
    if (token != null) req.header("Authorization", "Bearer " + token);
    return send(req, 12000000);
  }

  static String token(HttpSession s) {
    if (s.getAttribute("expires") instanceof Long end && System.currentTimeMillis() >= end) {
      s.removeAttribute("token");
      return null;
    }
    return (String) s.getAttribute("token");
  }

  static String encode(String s) {
    return URLEncoder.encode(s, java.nio.charset.StandardCharsets.UTF_8);
  }
}

@RestController
@RequestMapping("/api/v1/github")
record Connect(Github github, Members members, @Value("${app.origin}") String origin) {
  @GetMapping("/connect")
  void connect(HttpSession session, HttpServletResponse res) throws Exception {
    if (env("GITHUB_CLIENT_ID").isBlank())
      throw new ResponseStatusException(SERVICE_UNAVAILABLE, "Configure GitHub App credentials");
    String state = UUID.randomUUID().toString();
    session.setAttribute("state", state);
    session.setAttribute("stateCreated", System.currentTimeMillis());
    res.sendRedirect(
        "https://github.com/login/oauth/authorize?client_id="
            + env("GITHUB_CLIENT_ID")
            + "&state="
            + state
            + "&redirect_uri="
            + Github.encode(origin + "/api/v1/github/callback"));
  }

  @GetMapping("/callback")
  void callback(
      @RequestParam String state,
      @RequestParam String code,
      Principal p,
      HttpServletRequest req,
      HttpServletResponse res)
      throws Exception {
    var session = req.getSession();
    if (!state.equals(session.getAttribute("state"))
        || !(session.getAttribute("stateCreated") instanceof Long created)
        || System.currentTimeMillis() - created > 600000)
      throw new ResponseStatusException(FORBIDDEN);
    session.removeAttribute("state");
    var grant =
        github.send(
            HttpRequest.newBuilder(URI.create("https://github.com/login/oauth/access_token"))
                .header("Accept", "application/json")
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(
                    HttpRequest.BodyPublishers.ofString(
                        "client_id="
                            + Github.encode(env("GITHUB_CLIENT_ID"))
                            + "&client_secret="
                            + Github.encode(env("GITHUB_CLIENT_SECRET"))
                            + "&code="
                            + Github.encode(code))),
            10000);
    String token = grant.path("access_token").asString("");
    if (token.isBlank()) throw new ResponseStatusException(UNAUTHORIZED);
    var user = github.get("user", token);
    String id = user.required("id").asString();
    Member m =
        p == null
            ? members.findByGithub(id).orElseGet(Member::new)
            : members.findById(p.getName()).orElseThrow();
    if (m.login == null) {
      m.login = "github:" + UUID.randomUUID();
      m.displayName = user.required("login").asString();
    }
    if (m.github != null && !id.equals(m.github))
      throw new ResponseStatusException(CONFLICT, "GitHub identity mismatch");
    m.github = id;
    members.save(m);
    Accounts.signIn(m.login, req, res);
    req.getSession().setAttribute("token", token);
    if (grant.has("expires_in"))
      req.getSession()
          .setAttribute(
              "expires", System.currentTimeMillis() + 1000L * grant.path("expires_in").asLong());
    res.sendRedirect(origin + "/?import=1");
  }

  @GetMapping("/repositories")
  List<String> list(HttpSession session) {
    String token = Github.token(session);
    if (token == null) throw new ResponseStatusException(UNAUTHORIZED);
    List<String> result = new ArrayList<>();
    for (var app : github.get("user/installations", token).path("installations")) {
      for (var repo :
          github
              .get(
                  "user/installations/"
                      + app.required("id").asLong()
                      + "/repositories?per_page=100",
                  token)
              .path("repositories")) result.add(repo.required("full_name").asString());
    }
    return result;
  }

  @PostMapping("/disconnect")
  void disconnect(HttpSession session) {
    session.removeAttribute("token");
    Collections.list(session.getAttributeNames()).stream()
        .filter(n -> n.startsWith("access."))
        .forEach(session::removeAttribute);
  }
}
