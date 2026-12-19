# Operations

Start locally with [README](README.md). Local Spring reads environment variables from the shell. Compose reads .env. Keep secrets outside Git.

## Compose

Copy .env.example to .env, set a unique POSTGRES_PASSWORD and run `docker compose up --build`. The web service binds 127.0.0.1 on port 3000. The API runs with the production profile on the internal network. The database uses the pg volume. Use `docker compose down` to stop without dropping that volume. Single API instance only. Startup recovery resets interrupted indexing jobs.

## GitHub

Create a GitHub App with read-only metadata and contents access. Set APP_ORIGIN to the exact browser origin, for example http://127.0.0.1:3000, and set the callback to that origin plus /api/v1/github/callback. Configure GITHUB_APP_SLUG, GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET. Install the app on selected repositories and connect from settings. Reconnect after expiration. The repository picker reads the first page of installations and up to 100 repositories per installation. Full names can also be entered manually.

For a reachable deployment, point GitHub push and repository events at /api/v1/github/webhook and set the same high-entropy GITHUB_WEBHOOK_SECRET on both ends. Default-branch public pushes can trigger a refresh. Private refresh requires an authorized session and manual Sync.

## AI

Optional. Set AI_PROVIDER to openai, UNIVERSE_AI_KEY to a provider credential and UNIVERSE_AI_MODEL to a supported chat model. Restart the API. Sync to request enrichment. Costs may apply. Provider failures fall back to static results. No credentials are needed to browse evidence or run the demo.

## Backup and recovery

Use a protected PostgreSQL client environment to run `pg_dump -Fc -f universe.dump universe`. Restore into a new empty database with `pg_restore --exit-on-error -d restored universe.dump`. Inspect flyway_schema_history, verify row counts and check ownership with a test account before switching DB_URL. Do not restore expired Redis sessions. Health checks are available at /actuator/health on the internal API. Review [security constraints](SECURITY.md) before hosting.
