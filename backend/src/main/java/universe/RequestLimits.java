package universe;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.concurrent.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class RequestLimits extends OncePerRequestFilter {
  private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
  private long window;
  private final org.springframework.data.redis.core.StringRedisTemplate redis;

  RequestLimits(
      org.springframework.data.redis.core.StringRedisTemplate template,
      org.springframework.core.env.Environment env) {
    redis = env.matchesProfiles("production") ? template : null;
  }

  private boolean permit(String key, int max) {
    if (redis == null) return allowed(key, max);
    String bucket = "universe:limit:" + System.currentTimeMillis() / 60000 + ":" + key;
    var counters = redis.opsForValue();
    counters.setIfAbsent(bucket, "0", java.time.Duration.ofSeconds(125));
    Long value = counters.increment(bucket);
    return value != null && value <= max;
  }

  private synchronized boolean allowed(String key, int max) {
    long minute = System.currentTimeMillis() / 60000;
    if (window != minute) {
      counts.clear();
      window = minute;
    }
    return counts.merge(key, 1, Integer::sum) <= max;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws IOException, ServletException {
    String path = request.getRequestURI();
    if (!request.getMethod().equals("GET")) {
      boolean auth = path.endsWith("/login") || path.endsWith("/register");
      int maximum = path.endsWith("/webhook") ? 2097152 : 32768;
      if (request.getContentLengthLong() > maximum) {
        response.sendError(413);
        return;
      }
      String bucket =
          auth
              ? "auth"
              : path.endsWith("/webhook")
                  ? "hook"
                  : path.endsWith("/ask") || path.endsWith("/compare") ? "assistant" : "write";
      if (!permit(
          request.getRemoteAddr() + ":" + bucket,
          auth ? 30 : bucket.equals("assistant") ? 60 : 360)) {
        response.setHeader("Retry-After", "60");
        response.sendError(429);
        return;
      }
      if (request.getContentLengthLong() < 0 && request.getHeader("Transfer-Encoding") != null) {
        byte[] body = request.getInputStream().readNBytes(maximum + 1);
        if (body.length > maximum) {
          response.sendError(413);
          return;
        }
        request =
            new HttpServletRequestWrapper(request) {
              @Override
              public int getContentLength() {
                return body.length;
              }

              @Override
              public long getContentLengthLong() {
                return body.length;
              }

              @Override
              public ServletInputStream getInputStream() {
                var input = new java.io.ByteArrayInputStream(body);
                return new ServletInputStream() {
                  public int read() {
                    return input.read();
                  }

                  public int read(byte[] b, int off, int len) {
                    return input.read(b, off, len);
                  }

                  public boolean isFinished() {
                    return input.available() == 0;
                  }

                  public boolean isReady() {
                    return true;
                  }

                  public void setReadListener(ReadListener listener) {
                    throw new UnsupportedOperationException();
                  }
                };
              }
            };
      }
    }
    chain.doFilter(request, response);
  }
}
