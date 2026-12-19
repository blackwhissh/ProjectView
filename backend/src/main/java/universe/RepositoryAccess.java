package universe;

import static org.springframework.http.HttpStatus.*;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.*;

@Service
class RepositoryAccess {
  private final Github github;
  private final ConcurrentHashMap<UUID, Long> confirmed = new ConcurrentHashMap<>();

  RepositoryAccess(Github github) {
    this.github = github;
  }

  boolean readable(Project project, Report report) {
    if (project.status.startsWith("Access changed")) return false;
    if (!report.restricted()) return true;
    if (!(RequestContextHolder.getRequestAttributes()
        instanceof ServletRequestAttributes attributes)) return false;
    var session = attributes.getRequest().getSession(false);
    if (session == null || Github.token(session) == null || report.repositoryId() == null)
      return false;
    String key = "access." + project.id + "." + report.sha();
    long now = System.currentTimeMillis();
    if (session.getAttribute(key) instanceof Long expires && expires > now) return true;
    try {
      var token = Github.token(session);
      var info = github.get("repos/" + project.repo, token);
      if (!report.repositoryId().equals(info.path("id").asString(""))) return false;
      var commit = github.get("repos/" + project.repo + "/git/commits/" + report.sha(), token);
      if (!report.sha().equals(commit.path("sha").asString(""))) return false;
      session.setAttribute(key, now + 60000);
      return true;
    } catch (RuntimeException denied) {
      return false;
    }
  }

  // Check public visibility without the owner's token. Fail closed if GitHub is unavailable.
  boolean visible(Project project, Report report, boolean refresh) {
    if (report.restricted() || project.status.startsWith("Access changed")) return false;
    long now = System.currentTimeMillis();
    if (!refresh && confirmed.getOrDefault(project.id, 0L) > now) return true;
    confirmed.remove(project.id);
    if (report.repositoryId() == null) return false;
    try {
      var info = github.get("repos/" + project.repo, null);
      boolean verified =
          report.repositoryId().equals(info.path("id").asString(""))
              && "public".equals(info.path("visibility").asString(""))
              && !info.path("private").asBoolean(true);
      if (verified) {
        if (confirmed.size() > 4096) confirmed.clear();
        confirmed.put(project.id, now + 300000);
      }
      return verified;
    } catch (RuntimeException e) {
      return false;
    }
  }
}
