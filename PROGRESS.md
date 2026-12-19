# Progress
## Current release assessment

The optimized application runs locally. The production container profile has been exercised on an isolated loopback deployment. Hosted release approval remains open. This section supersedes the earlier preview assessment below.

| Milestone | Implementation and evidence | Remaining limits |
| --- | --- | --- |
| Identity and persistence | PostgreSQL, Redis sessions, shared request counters, migration V3 and project collections. The session survived an API restart. A restored database contained a test account. | The gateway must enforce per-client quotas. Production traffic, recovery at scale and TLS termination need environment-specific tests. |
| GitHub and indexing | Public import tested against octocat/Spoon-Knife. Public visibility and private commit access checks use repository IDs. Webhook deduplication, branch checks, leased work, automatic public retries, private update notices and optional active-session private sync. | GitHub App installation, real signed delivery and private revocation need live credentials. Private background work requires an authorized session. The picker is paginated only on the provider side. |
| Project knowledge | npm and Python declarations, Maven coordinates, selected npm lockfile versions and licenses, credential redaction and debug flags. File-qualified finding IDs, filtered traces, paged diagrams and change summaries for the most recent ten snapshots. | Static coverage remains bounded. Relationship inference and legacy names can be ambiguous. No live vulnerability advisory feed or exhaustive security audit. |
| Intelligence | Audience modes, comparison questions, recommendation suggestions, contributor activity by day and dependency impact exploration. Private and mixed comparisons stay local. | AI output validation was exercised with a fixture. A live provider, answer quality, streaming, full code ownership, advanced simulation and deeper digital twin modeling remain open. |
| Presentation | Persistent tours, slug routes, custom descriptions, opt-in content controls, embedded cards and dynamic PNG previews verified through the public and anonymous browser flow. | External social crawler caching and real host metadata need staging checks. |
| Operational checks | Seven Java tests passed on Windows and inside Linux containers. Four Playwright tests passed against Compose including an oversized payload check, 16 concurrent project reads and a live public import. npm audit reported zero advisories in the production dependency tree. | The CI workflow is configured. No remote CI run, release target, production monitoring integration, formal review or public deployment was verified. |

### Environment and earlier checkpoints

The initial workspace contained only the plan. Java 21 was on PATH. The application uses a workspace-local JDK 25, Maven 3.9.9, Node 22.14, Git 2.48.1 and Docker 28.1.1. Docker Desktop was started for the production-profile tests. One sandbox test worker stalled during JVM agent startup. The host and Docker runs completed successfully.

## Local preview verification

The following results supersede the early setup notes above. The full production checklist remains open.

| Phase | Delivered and checked | Limits and next work |
| --- | --- | --- |
| 0–1 | Local Oracle JDK 25.0.5.1, Next.js 16, Tailwind, responsive workspace, modal authentication, motion preferences. Chrome exercised desktop and 390px mobile. | Broader device and accessibility testing needed. |
| 2–3 | Spring Boot 4.1.1, Spring Security, JPA, Flyway, session auth, account settings, project export and deletion. Verified H2 lifecycle and PostgreSQL 17 migrations and schema restore. | Redis sessions and multi-user capacity remain unverified. Export includes current report and recent history only. |
| 4–5 | Live public import from GitHub succeeded. OAuth user authorization, repository picker, signed webhook handling, background indexing, SHA references and file reuse implemented. | Private import and reuse tested with fixtures. Live GitHub App credentials and webhook delivery pending. Manual sync for private repositories. Bounded regex analysis can miss files or infer false positives. |
| 6–7 | Optional Spring AI enrichment with citations, validated output and static fallback. Graph persisted with report. Tests rejected unsupported kinds and invalid references. | Live provider disabled. Name-based links can collide. More precise parsers, stable IDs and calibrated confidence needed. |
| 8–10 | Explorers, evidence dialogs, React Flow diagram, procedural overview, Three.js universe and fallback. Chrome navigation and mobile checks passed. | Diagram renders the first 30 matches. More graph levels and rendering benchmarks pending. |
| 11–12 | Retrieval, chat history, snapshot timeline, recent releases, language and contributor metrics. Browser tested real indexed evidence search. | No streaming or full historical change summaries. Contributor names are not verified identities. |
| 13–14 | Editable saved tours, themed public projection and server-rendered showcase with metadata. Tested publish, anonymous read and withdrawal. | Custom embed cards and social preview images pending. Tour steps use names and may require review after a sync. |
| 15 | Impact prediction, dependency filtering, relationship navigation, pairwise project comparison and cross-project finding search. Tested impact controls and comparison with two fixtures. | Full digital twin, AI product manager, security observatory, collaboration map, advanced simulations and cross-project generative chat remain open. |
| 16 | Local optimized builds, CI workflow, Compose definition, request limits, health checks, isolation and backup smoke tests. | Docker engine unavailable. No hosted deployment, production review, distributed jobs, complete monitoring, load test or live CI run. |

## Test record

Maven verify passed all five tests. TypeScript, Next production build and four Playwright tests passed. Docker Compose configuration parsed. See TESTING.md for coverage. Initial issues included React Flow API differences, hydration rounding, a 3D label teardown error, development reload during publication, a locked running JAR, Mockito attachment and a fixture import error. Corrected and reran affected tests. The local app uses H2 and server sessions. The next acceptance gate is a real GitHub App installation with a controlled private repository.
