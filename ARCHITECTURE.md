# Architecture
Next.js proxies same-origin API requests to a Spring Boot modular monolith. PostgreSQL stores project snapshots. Redis supports shared sessions.

## Processing

1. Accounts establishes a Spring Security context in a new session. Connect handles GitHub App user authorization. Direct public imports also work without that connection.
2. Workspace scopes operations by owner. Jobs admits up to four concurrent virtual-thread analyses per API instance. PostgreSQL row locks and five-minute leases coordinate claims. Public jobs have up to three attempts for interrupted work, connection failures and upstream 5xx responses. Authenticated work retains credentials only in the worker and session. On expiry it requires another authorized sync. Project versions trigger refreshes on the active page. Failed analysis removes publication.
3. Indexer fetches a SHA, recursive tree, language totals, recent commits and releases. It samples up to 20 files anonymously or 70 with a GitHub token. The selection prioritizes manifests, README and common entry points. Blobs below 160 KB are evaluated for up to 4,000 lines. Matching hashes reuse static findings. Source code is never executed.
4. Intelligence uses Spring AI ChatModel when configured. It limits enrichment to 70 findings and retrieves up to six lexical matches for chat. The schema checks type, lengths and evidence index. Unverified AI output is kept separate by confidence label. The default uses deterministic evidence retrieval.
5. The report stores typed nodes with parent names. React Flow and React Three Fiber reconstruct links and page through 30 matches per scene. File-qualified finding IDs identify new walkthrough steps. Older steps resolve by name. Galaxy renders a separate procedural Canvas overview. Evidence dialogs link to commit-specific lines.
6. Publication stores a filtered projection. The Next.js showcase fetches it at request time without caching. No private chat history, tokens, repository blobs or raw report are included.

Webhook receipt hashes are stored for seven days. A signed delivery and its state changes commit atomically. New public pushes during a running job are coalesced. Completion checks the current lease before writing. Production sessions and request counters use Redis. Multi-replica stress testing and normalized graph storage remain future work.
