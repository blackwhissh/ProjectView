package universe;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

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
  final ChatModel model = mock(ChatModel.class);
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
    when(model.call(any(Prompt.class)))
        .thenReturn(new ChatResponse(List.of(new Generation(new AssistantMessage(payload)))));
    var result = ai.generate("test", Indexer.parse("cart.ts", "class CartService {}"));
    assertEquals(1, result.size());
    assertEquals("cart.ts", result.getFirst().file());
    assertEquals("AI · unverified", result.getFirst().confidence());
  }

  @Test
  void privateIncrementalAnalysisSkipsExternalModel() {
    var git = mock(Github.class);
    String base = "repos/sample/private", token = "fixture";
    when(git.get(base, token))
        .thenReturn(
            json.readTree(
                """
     {"default_branch":"main","visibility":"private","private":true}
     """));
    when(git.get(base + "/commits?per_page=50", token))
        .thenReturn(
            json.readTree(
                """
     [{"sha":"abc","commit":{"author":{"name":"Sam"},"message":"add route"}}]
     """));
    when(git.get(base + "/git/trees/abc?recursive=1", token))
        .thenReturn(
            json.readTree(
                """
     {"tree":[{"type":"blob","path":"cart.ts","sha":"abc","size":50},{"type":"blob","path":"secret.ts","sha":"hidden","size":9}]}
     """));
    when(git.get(base + "/languages", token)).thenReturn(json.readTree("{\"TypeScript\":50}"));
    when(git.get(base + "/releases?per_page=15", token)).thenReturn(json.readTree("[]"));
    when(git.get(base + "/git/blobs/abc", token))
        .thenReturn(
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
    verify(git, times(1)).get(base + "/git/blobs/abc", token);
    verifyNoInteractions(model);
  }
}
