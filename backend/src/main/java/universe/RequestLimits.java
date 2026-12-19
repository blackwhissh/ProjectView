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
      if (request.getContentLengthLong() > (path.endsWith("/webhook") ? 2097152 : 32768)) {
        response.sendError(413);
        return;
      }
      if (!allowed(request.getRemoteAddr() + ":" + auth, auth ? 20 : 120)) {
        response.sendError(429);
        return;
      }
    }
    chain.doFilter(request, response);
  }
}
