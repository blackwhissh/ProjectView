# Security and release constraints

Spring Security uses session cookies, CSRF tokens, BCrypt and owner-scoped project lookups. Browser requests use a same-origin proxy. Only the webhook endpoint skips CSRF and it requires an HMAC signature. OAuth state is single-use. GitHub App user tokens stay in the server session. Disconnect removes that session token. To remove an authorization completely, revoke it on GitHub.

Imports only contact the GitHub API using validated repository names. The indexer skips symlinks, likely secret paths and large blobs. It never runs project code. These filters cannot guarantee that repository metadata contains no secrets. Only enable AI after reviewing provider data handling. Private reports use local evidence search. Public AI sends a description and limited findings, plus questions for chat. AI output is unverified and displayed as text.

Publication is opt-in and limited to analyzed public repositories. It publishes a frozen projection. Republish to refresh. Sync failures and detected visibility changes clear the projection. Unpublish before making a repository private. Without webhook delivery or sync the service cannot detect upstream changes. Revoking GitHub access does not erase previously imported data. Remove the project to delete local snapshots.

Before internet exposure, review account recovery and email verification, session revocation, OAuth lifecycle, stale snapshots, abuse controls, prompt injection, generated claims and retention. Use TLS, secure cookies, a trusted gateway with per-client quotas and request limits, private encrypted storage, protected Redis and managed secrets. Current rate limits are process-local and the proxy can share a bucket across clients. Do not expose the database, Redis or backend directly.
