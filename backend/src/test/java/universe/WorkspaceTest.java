package universe;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest(
    properties = {
      "spring.datasource.url=jdbc:h2:mem:test;MODE=PostgreSQL",
      "spring.profiles.active=local"
    })
class WorkspaceTest {
  @org.springframework.boot.test.context.TestConfiguration
  static class Fixture {
    @org.springframework.context.annotation.Bean
    @org.springframework.context.annotation.Primary
    Github fixtureGithub(tools.jackson.databind.ObjectMapper mapper) {
      return new Github(mapper) {
        @Override
        tools.jackson.databind.JsonNode get(String path, String token) {
          if (path.equals("repos/demo/queue") && token == null)
            return mapper.valueToTree(Map.of("id", 123, "visibility", "public", "private", false));
          if ("valid".equals(token) && path.equals("repos/demo/project"))
            return mapper.valueToTree(Map.of("id", 123));
          if ("valid".equals(token) && path.equals("repos/demo/project/git/commits/abc"))
            return mapper.valueToTree(Map.of("sha", "abc"));
          throw new IllegalStateException("Access unavailable");
        }
      };
    }
  }

  @Autowired Workspace workspace;
  @Autowired Members members;
  @Autowired Webhooks webhooks;

  @Test
  void signedPayloadReplayAndRevocation() throws Exception {
    members.create("worker", "unused", "Worker", "worker@example.org");
    try {
      Project p = new Project();
      p.owner = "worker";
      p.repo = "demo/queue";
      p.status = "Ready";
      var r =
          new Report(
              "sample",
              "a",
              "main",
              false,
              0,
              0,
              Map.of(),
              1,
              false,
              Map.of(),
              Indexer.parse("a.ts", "class UserService {}"),
              List.of(),
              "123");
      p.report = workspace.json().writeValueAsString(r);
      p = workspace.projects().save(p);
      var id = p.id;
      workspace.publish(
          id,
          () -> "worker",
          new Workspace.Publication(true, "blue", "sample-project", "Overview", false, false));
      assertTrue(workspace.published("sample-project").toString().contains("Overview"));
      assertFalse(workspace.published("sample-project").toString().contains("UserService"));
      p = workspace.projects().findById(id).orElseThrow();
      Jobs.enqueue(p);
      Jobs.claim(p);
      p = workspace.projects().save(p);
      var payload =
          """
        {"repository":{"full_name":"demo/queue","private":false},"ref":"refs/heads/main","after":"b"}
        """
              .getBytes();
      webhooks.handle(payload, "push");
      webhooks.handle(payload, "push");
      assertEquals("b", workspace.projects().findById(id).orElseThrow().pending);
      webhooks.handle(
          """
        {"repository":{"full_name":"demo/queue","private":true}}
        """
              .getBytes(),
          "repository");
      workspace.jobs().finish(p, r, null);
      assertThrows(ResponseStatusException.class, () -> workspace.published("sample-project"));
      assertTrue(workspace.projects().findById(id).orElseThrow().status.contains("Access changed"));
    } finally {
      members.deleteById("worker");
    }
  }

  @Test
  void manifestInventoryAndRedaction() {
    var manifest =
        Indexer.parse(
            "package.json",
            """
      {"dependencies":{"react":"^19.0.0","lib":"https://example.com/archive"}}
      """);
    assertTrue(
        manifest.stream().anyMatch(n -> n.name().equals("react") && n.detail().contains("19.0.0")));
    assertFalse(manifest.toString().contains("example.com"));
    var warnings = Indexer.parse("server.py", "password = \"fake_value_123\"\nDEBUG=True");
    assertEquals(2, warnings.stream().filter(n -> n.kind().equals("Review")).count());
    assertFalse(warnings.toString().contains("fake_value"));
    var a = Indexer.parse("a/index.ts", "class AuthService {}").getFirst();
    var b = Indexer.parse("b/index.ts", "class AuthService {}").getFirst();
    assertNotEquals(a.id(), b.id());
    assertEquals(
        a, workspace.json().readValue(workspace.json().writeValueAsString(a), Finding.class));
  }

  @Test
  void webhookAuthentication() throws Exception {
    byte[] body = "The quick brown fox jumps over the lazy dog".getBytes();
    String sig = "sha256=f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8";
    assertTrue(Webhooks.valid(body, sig, "key"));
    assertFalse(Webhooks.valid(body, sig, ""));
    assertFalse(Webhooks.valid(new byte[0], sig, "key"));
  }

  @Test
  void parsesEvidence() {
    assertFalse(Indexer.accepts("node_modules/foo.js"));
    assertFalse(Indexer.accepts("secret.ts"));
    assertTrue(Indexer.accepts("src/cart.ts"));
    var nodes = Indexer.parse("src/cart.ts", "class CartService {}\nrouter.post('/cart', save)");
    assertTrue(
        nodes.stream()
            .anyMatch(n -> n.kind().equals("API") && n.line() == 2 && n.name().equals("/cart")));
    assertTrue(
        nodes.stream()
            .anyMatch(n -> n.kind().equals("Feature") && n.confidence().equals("Inferred")));
    assertTrue(nodes.stream().anyMatch(n -> n.kind().equals("Use case")));
  }

  @Test
  void authorizationAndPublication() {
    members.create("alice", "unused", "Alice", "alice@example.org");
    var p = new Project();
    p.owner = "alice";
    p.repo = "demo/project";
    p.status = "Ready";
    var report =
        new Report(
            "description",
            "abc",
            "main",
            true,
            1,
            1,
            Map.of(),
            1,
            false,
            Map.of(),
            Indexer.parse("src/service.java", "class OrderService {}"),
            List.of(),
            "123");
    p.report = workspace.json().writeValueAsString(report);
    p = workspace.projects().save(p);
    UUID id = p.id;
    assertEquals(
        404,
        assertThrows(ResponseStatusException.class, () -> workspace.one(id, () -> "bob"))
            .getStatusCode()
            .value());
    assertThrows(ResponseStatusException.class, () -> workspace.remove(id, () -> "bob"));
    assertEquals(
        403,
        assertThrows(
                ResponseStatusException.class,
                () -> workspace.publish(id, () -> "alice", new Workspace.Publication(true, "blue")))
            .getStatusCode()
            .value());
    assertThrows(ResponseStatusException.class, () -> workspace.showcase(id));
    var req = new org.springframework.mock.web.MockHttpServletRequest();
    org.springframework.web.context.request.RequestContextHolder.setRequestAttributes(
        new org.springframework.web.context.request.ServletRequestAttributes(req));
    try {
      assertEquals(true, workspace.one(id, () -> "alice").get("locked"));
      req.getSession().setAttribute("token", "expired");
      assertThrows(ResponseStatusException.class, () -> workspace.graph(id, () -> "alice", null));
      req.getSession().setAttribute("token", "valid");
      assertNotNull(workspace.one(id, () -> "alice").get("report"));
      assertTrue(
          workspace.ask(id, () -> "alice", new Workspace.Question("OrderService")).sources().size()
              > 0);
      assertTrue(
          workspace.ask(id, () -> "alice", new Workspace.Question("zebras")).sources().isEmpty());
      assertEquals(2, workspace.exchanges().count());
      try {
        webhooks.handle(
            """
        {"repository":{"full_name":"demo/project","private":true},"ref":"refs/heads/main","after":"xyz"}
        """
                .getBytes(),
            "push");
      } catch (Exception e) {
        fail(e);
      }
      assertEquals("Updates available", workspace.projects().findById(id).orElseThrow().status);
      members.deleteById("alice");
      assertTrue(workspace.projects().findById(id).isEmpty());
      assertEquals(0, workspace.exchanges().count());
    } finally {
      org.springframework.web.context.request.RequestContextHolder.resetRequestAttributes();
    }
  }
}
