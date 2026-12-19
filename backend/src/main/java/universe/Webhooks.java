package universe;

import static org.springframework.http.HttpStatus.*;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@RestController
record Webhooks(Projects projects, Jobs jobs, ObjectMapper json) {
  static boolean valid(byte[] body, String signature, String secret)
      throws GeneralSecurityException {
    if (secret.isBlank() || !signature.matches("sha256=[0-9a-f]{64}")) return false;
    var mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    return MessageDigest.isEqual(
        mac.doFinal(body), HexFormat.of().parseHex(signature.substring(7)));
  }

  @PostMapping("/api/v1/github/webhook")
  void receive(
      @RequestBody byte[] body,
      @RequestHeader("X-Hub-Signature-256") String signature,
      @RequestHeader("X-GitHub-Event") String event)
      throws GeneralSecurityException {
    if (!valid(body, signature, Accounts.env("GITHUB_WEBHOOK_SECRET")))
      throw new ResponseStatusException(FORBIDDEN);
    var payload = json.readTree(body);
    var repo = payload.path("repository");
    if (!repo.has("full_name")) return;
    for (Project p :
        projects.findByRepo(repo.path("full_name").asString().toLowerCase(Locale.ROOT))) {
      if (repo.path("private").asBoolean(true)
          || "deleted".equals(payload.path("action").asString(""))) {
        synchronized (jobs) {
          projects
              .findById(p.id)
              .ifPresent(
                  current -> {
                    current.publication = null;
                    current.status = "Access changed · Sync required";
                    projects.save(current);
                  });
        }
      } else if ("push".equals(event) && p.report != null && "Ready".equals(p.status)) {
        var previous = json.readValue(p.report, Report.class);
        if (!previous.restricted()
            && ("refs/heads/" + previous.branch()).equals(payload.path("ref").asString(""))
            && !previous.sha().equals(payload.path("after").asString(""))) jobs.start(p, null);
      }
    }
  }
}
