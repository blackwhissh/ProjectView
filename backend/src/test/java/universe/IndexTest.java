package universe;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.support.StaticListableBeanFactory;
import tools.jackson.databind.ObjectMapper;

class IndexTest {
  final ObjectMapper json = new ObjectMapper();
  String response;
  int calls;
  final ChatModel model =
      new ChatModel() {
        public ChatResponse call(Prompt prompt) {
          calls++;
          return new ChatResponse(List.of(new Generation(new AssistantMessage(response))));
        }
      };
  final Intelligence ai =
      new Intelligence(
          new StaticListableBeanFactory(Map.of("model", model)).getBeanProvider(ChatModel.class),
          json);

  @Test
  void onlySupportedCitedModelOutputSurvives() {
    String payload =
        """
     [{"kind":"Feature","name":"Cart","detail":"Review items","index":0},
      {"kind":"Feature","name":"Unknown","detail":"No source","index":99},
      {"kind":"Unrecognized","name":"Invalid","detail":"Unsupported","index":0}]
      """;
    response = payload;
    var result = ai.generate("test", Indexer.parse("cart.ts", "class CartService {}"));
    assertEquals(1, result.size());
    assertEquals("cart.ts", result.getFirst().file());
    assertEquals("AI · unverified", result.getFirst().confidence());
  }

  @Test
  void privateIncrementalAnalysisSkipsExternalModel() {
    var responses = new HashMap<String, tools.jackson.databind.JsonNode>();
    var git =
        new Github(json) {
          int blobs;

          @Override
          tools.jackson.databind.JsonNode get(String path, String token) {
            assertEquals("fixture", token);
            if (path.contains("/blobs/")) blobs++;
            return Objects.requireNonNull(responses.get(path), path);
          }
        };
    String base = "repos/sample/private", token = "fixture";
    responses.put(
        base,
        json.readTree(
            """
     {"id":123,"default_branch":"main","visibility":"private","private":true}
     """));
    responses.put(
        base + "/commits?per_page=50",
        json.readTree(
            """
     [{"sha":"abc","commit":{"author":{"name":"Sam"},"message":"add route"}}]
     """));
    responses.put(
        base + "/git/trees/abc?recursive=1",
        json.readTree(
            """
     {"tree":[{"type":"blob","path":"cart.ts","sha":"abc","size":50},{"type":"blob","path":"secret.ts","sha":"hidden","size":9}]}
     """));
    responses.put(base + "/languages", json.readTree("{\"TypeScript\":50}"));
    responses.put(base + "/releases?per_page=15", json.readTree("[]"));
    responses.put(
        base + "/git/blobs/abc",
        json.valueToTree(
            Map.of(
                "content",
                Base64.getEncoder().encodeToString("router.post('/cart', save)".getBytes()))));
    var indexer = new Indexer(git, ai);
    var report = indexer.index("sample/private", token, null);
    assertTrue(report.restricted());
    assertEquals(1, report.sampled().size());
    assertFalse(ai.ask("cart", report).sources().isEmpty());
    assertEquals(report, indexer.index("sample/private", token, report));
    assertEquals(1, git.blobs);
    assertEquals(0, calls);
  }
}
