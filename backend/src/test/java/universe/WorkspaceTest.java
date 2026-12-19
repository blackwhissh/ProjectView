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
  @Autowired Workspace workspace;
  @Autowired Members members;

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
            List.of());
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
    assertTrue(
        workspace.ask(id, () -> "alice", new Workspace.Question("OrderService")).sources().size()
            > 0);
    assertTrue(
        workspace.ask(id, () -> "alice", new Workspace.Question("zebras")).sources().isEmpty());
    assertEquals(2, workspace.exchanges().count());
    members.deleteById("alice");
    assertTrue(workspace.projects().findById(id).isEmpty());
    assertEquals(0, workspace.exchanges().count());
  }
}
