package universe;

import static org.springframework.http.HttpStatus.*;

import io.micrometer.core.instrument.MeterRegistry;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
class Jobs {
  static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(Jobs.class);
  private final Semaphore slots = new Semaphore(4);
  private final Indexer indexer;
  private final Projects projects;
  private final Snapshots snapshots;
  private final ObjectMapper json;
  private final TransactionTemplate tx;
  private final MeterRegistry metrics;

  Jobs(
      Indexer indexer,
      Projects projects,
      Snapshots snapshots,
      ObjectMapper json,
      TransactionTemplate tx,
      MeterRegistry metrics) {
    this.indexer = indexer;
    this.projects = projects;
    this.snapshots = snapshots;
    this.json = json;
    this.tx = tx;
    this.metrics = metrics;
    metrics.gauge("universe.analysis.available", slots, Semaphore::availablePermits);
  }

  // Public jobs can be resumed anywhere. An authenticated job never persists the access token.
  UUID start(Project p, String token) {
    if ("Indexing".equals(p.status))
      throw new ResponseStatusException(CONFLICT, "Already indexing");
    if (token != null && !slots.tryAcquire())
      throw new ResponseStatusException(TOO_MANY_REQUESTS, "Analysis busy. Try again shortly.");
    try {
      enqueue(p);
      p.authenticated = token != null;
      if (p.authenticated) claim(p);
      var saved = projects.saveAndFlush(p);
      if (token != null) launch(saved, token);
      return saved.id;
    } catch (RuntimeException e) {
      if (token != null) slots.release();
      throw e;
    }
  }

  static void enqueue(Project p) {
    p.status = "Indexing";
    p.due = System.currentTimeMillis();
    p.attempts = 0;
    p.lease = null;
    p.authenticated = false;
    p.pending = null;
  }

  static void claim(Project p) {
    p.lease = UUID.randomUUID();
    p.due = System.currentTimeMillis() + 300000;
    p.attempts++;
    p.pending = null;
  }

  @Scheduled(fixedDelay = 1000)
  void dispatch() {
    if (slots.availablePermits() == 0) return;
    for (UUID id : projects.eligible(System.currentTimeMillis(), PageRequest.of(0, 8))) {
      if (!slots.tryAcquire()) return;
      boolean launched = false;
      try {
        Project p =
            tx.execute(
                t ->
                    projects
                        .lock(id)
                        .map(
                            current -> {
                              if (!"Indexing".equals(current.status)
                                  || current.due > System.currentTimeMillis()) return null;
                              if (current.authenticated || current.attempts >= 3) {
                                current.status = "Error · Interrupted. Sync again.";
                                current.lease = null;
                                current.publication = null;
                                return null;
                              }
                              claim(current);
                              return current;
                            })
                        .orElse(null));
        if (p != null) {
          launch(p, null);
          launched = true;
        }
      } finally {
        if (!launched) slots.release();
      }
    }
  }

  void launch(Project p, String token) {
    Thread.startVirtualThread(
        () -> {
          long start = System.nanoTime();
          try {
            Report previous = p.report == null ? null : json.readValue(p.report, Report.class);
            Report report = indexer.index(p.repo, token, previous);
            finish(p, report, null);
          } catch (Exception e) {
            log.warn("Index failed {} {}", p.id, e.getClass().getSimpleName());
            finish(p, null, e);
          } finally {
            slots.release();
            metrics
                .timer("universe.analysis.duration")
                .record(System.nanoTime() - start, TimeUnit.NANOSECONDS);
          }
        });
  }

  void finish(Project job, Report report, Exception failure) {
    tx.executeWithoutResult(
        t ->
            projects
                .lock(job.id)
                .ifPresent(
                    current -> {
                      // Discard a delayed result if a different worker owns the job or a webhook
                      // invalidated it.
                      if (job.lease == null
                          || !job.lease.equals(current.lease)
                          || !"Indexing".equals(current.status)) return;
                      current.lease = null;
                      if (failure != null) {
                        current.publication = null;
                        String reason =
                            failure instanceof ResponseStatusException err
                                ? err.getReason()
                                : "Could not analyze repository";
                        if (!current.authenticated
                            && current.attempts < 3
                            && ("Provider unavailable".equals(reason)
                                || reason.startsWith("Provider request failed (5"))) {
                          current.due = System.currentTimeMillis() + 5000L * current.attempts;
                        } else current.status = "Error · " + reason;
                        metrics.counter("universe.analysis.failed").increment();
                        return;
                      }
                      String prior =
                          current.report == null
                              ? null
                              : json.readTree(current.report).path("sha").asString();
                      current.report = json.writeValueAsString(report);
                      current.status = "Ready";
                      if (report.restricted()) current.publication = null;
                      if (!report.sha().equals(prior)) {
                        Snapshot s = new Snapshot();
                        s.projectId = current.id;
                        s.created = System.currentTimeMillis();
                        s.revision = report.sha();
                        s.report = current.report;
                        snapshots.save(s);
                      }
                      if (current.pending != null
                          && !current.pending.equals(report.sha())
                          && !report.restricted()) enqueue(current);
                      if (current.pending != null
                          && !current.pending.equals(report.sha())
                          && report.restricted()) current.status = "Updates available";
                      current.pending = null;
                      metrics.counter("universe.analysis.completed").increment();
                      log.info("Analysis finished {}", current.id);
                    }));
  }
}
