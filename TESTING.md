# Testing

Use Java 25 with `mvn -f backend/pom.xml verify`. The suite runs Flyway against an isolated in-memory H2 database and uses subclass mocks for GitHub and Spring AI.

Run `npm run build` inside frontend. With both services listening on 127.0.0.1 as described in README and Chrome installed, run `npm test` in frontend. For the live test, set LIVE_GITHUB=1 in that shell. Use a disposable local workspace. The test creates a random account and imports octocat/Spoon-Knife. It temporarily publishes a local showcase, checks anonymous access and unpublishes, then deletes the test account. Avoid running on a shared deployment. GitHub API quotas apply.

## Coverage

* Java tests exercise path exclusions, static route discovery, incremental file reuse, provider output filtering, private AI exclusion, HMAC checking, ownership isolation, private publication denial and cascading deletion.
* Browser tests cover explorer and graph navigation, evidence, walkthroughs, mobile width, impact analysis and comparison. Session tests cover CSRF, credentials, invalid imports, logout and deletion.
* The live test covers same-origin proxying, session registration, GitHub public import, saved walkthroughs, assistant retrieval, anonymous rejection, public showcase visibility and withdrawal.
* A separate PostgreSQL 17 smoke test used an isolated cluster, checked API health and restored a schema dump to a second database. Both Flyway migrations were present after restore. A production-sized data restore remains untested.

See PROGRESS.md for the latest results and exclusions.
