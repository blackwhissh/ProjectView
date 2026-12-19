# Testing

Use Java 25 with `mvn -f backend/pom.xml verify`. The suite runs Flyway against an isolated in-memory H2 database and uses subclass mocks for GitHub and Spring AI.

Run `npm run build` inside frontend. With both services listening on 127.0.0.1 as described in README and Chrome installed, run `npm test` in frontend. For the live test, set LIVE_GITHUB=1 in that shell. Use a disposable local workspace. The test creates a random account and imports octocat/Spoon-Knife. It temporarily publishes a local showcase, checks anonymous access and unpublishes, then deletes the test account. Avoid running on a shared deployment. GitHub API quotas apply.

## Coverage

* Java tests exercise path exclusions, static route discovery, incremental file reuse, provider output filtering, private AI exclusion, HMAC checking, ownership isolation, private publication denial and cascading deletion.
* Browser tests cover explorer and graph navigation, evidence, walkthroughs, mobile width, impact analysis and comparison. Session tests cover CSRF, credentials, invalid imports, logout and deletion.
* The live test covers same-origin proxying, session registration, GitHub public import, saved walkthroughs, assistant retrieval, anonymous rejection, public showcase visibility and withdrawal.
* A separate PostgreSQL 17 smoke test used an isolated cluster, checked API health and restored a schema dump to a second database. Both Flyway migrations were present after restore. A production-sized data restore remains untested.

See PROGRESS.md for the latest results and exclusions.

## Production profile verification

Create a private .tools/check.env with random POSTGRES_PASSWORD and REDIS_PASSWORD values, WEB_PORT=3300, APP_ORIGIN=http://127.0.0.1:3300 and SECURE_COOKIES=false. Use the same values for the same database volume. Keep the environment file out of Git. The production-stack CI job shows how to generate fresh values on a disposable runner.

From the repository root in PowerShell run

```powershell
docker compose --env-file .tools/check.env -p universecheck up --build -d
curl.exe --retry 30 --retry-all-errors --retry-delay 2 -fsS -o NUL http://127.0.0.1:3300/api/v1/auth/me
$env:TEST_ORIGIN="http://127.0.0.1:3300"
Set-Location frontend
npm ci
npm test
Set-Location ..
./scripts/verify-recovery.ps1
docker compose --env-file .tools/check.env -p universecheck down
```

Set LIVE_GITHUB=1 to include the public repository round trip. The recovery script requires PowerShell 7, restarts the isolated API, checks its existing signed-in session and restores a PostgreSQL dump into a unique temporary database. It intentionally refuses a web binding other than 127.0.0.1:3300. The comparison test uses two fixtures. The API smoke test exercises 16 concurrent authenticated reads and oversized input rejection. This is not a capacity benchmark.
