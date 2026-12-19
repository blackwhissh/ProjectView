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
record Webhooks(
    Projects projects,
    org.springframework.jdbc.core.JdbcTemplate jdbc,
    org.springframework.transaction.support.TransactionTemplate tx,
    ObjectMapper json) {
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
    handle(body, event);
  }

  void handle(byte[] body, String event) throws GeneralSecurityException {
    // Bind deduplication to the signed bytes. Delivery headers alone are not authenticated.
    String digest = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(body));
    var payload = json.readTree(body);
    var repo = payload.path("repository");
    if (!repo.has("full_name")) return;
    try {
      tx.executeWithoutResult(
          t -> {
            jdbc.update(
                "insert into webhook_receipt(delivery,received) values (?,?)",
                digest,
                System.currentTimeMillis());
            for (Project stub :
                projects.findByRepo(repo.path("full_name").asString().toLowerCase(Locale.ROOT))) {
              Project p = projects.lock(stub.id).orElseThrow();
              String action = payload.path("action").asString("");
              if ("push".equals(event)
                  && repo.path("private").asBoolean(false)
                  && p.report != null) {
                var previous = json.readValue(p.report, Report.class);
                if (previous.restricted()) {
                  String after = payload.path("after").asString("");
                  if (("refs/heads/" + previous.branch()).equals(payload.path("ref").asString(""))
                      && !after.equals(previous.sha())
                      && !after.isBlank()) {
                    p.pending = after;
                    if (!"Indexing".equals(p.status) && !p.status.startsWith("Access changed"))
                      p.status = "Updates available";
                  }
                  continue;
                }
              }
              if (repo.path("private").asBoolean(true)
                  || Set.of("deleted", "privatized", "transferred", "archived").contains(action)) {
                p.publication = null;
                p.lease = null;
                p.pending = null;
                p.status = "Access changed · Sync required";
              } else if ("push".equals(event) && p.report != null) {
                var prior = json.readValue(p.report, Report.class);
                String after = payload.path("after").asString("");
                if (prior.restricted()
                    || !("refs/heads/" + prior.branch()).equals(payload.path("ref").asString(""))
                    || after.equals(prior.sha())) continue;
                if ("Indexing".equals(p.status)) p.pending = after;
                else Jobs.enqueue(p);
              }
            }
          });
    } catch (org.springframework.dao.DuplicateKeyException replay) {
      Jobs.log.debug("Duplicate webhook ignored");
    }
  }

  @org.springframework.scheduling.annotation.Scheduled(fixedDelay = 86400000)
  void prune() {
    jdbc.update(
        "delete from webhook_receipt where received<?", System.currentTimeMillis() - 604800000L);
  }
}
