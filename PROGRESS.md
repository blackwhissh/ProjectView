# Progress
0. Started with only the master plan. Windows, Java 21.0.10 on PATH, Maven 3.9.9, Node 22.14, Git 2.48.1, Docker 28.1.1 with engine offline. Target local JDK 25 and embedded development storage plus PostgreSQL and Redis for deployment.

1–3. Frontend tokens and build setup installed. Java foundation compiles. Session, account, migration and storage code added. Runtime and UI verification pending.
4–5. Implemented GitHub App user authorization and bounded REST indexing. Needs live validation. Webhook automation pending.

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
