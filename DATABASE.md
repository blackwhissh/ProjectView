# Storage

Flyway applies backend/src/main/resources/db/migration in version order. Hibernate validates the result. V3 adds project versioning, worker leases, pending changes, collection names, unique showcase aliases and an expiring webhook receipt table. The local profile uses H2 in PostgreSQL compatibility mode. Production uses PostgreSQL.

* member_account has an immutable login identifier, unique optional email, BCrypt digest, display name and unique optional GitHub ID.
* project belongs to an account and is unique per owner and repository. It includes a status and JSON text for the latest report, tour and explicit publication.
* snapshot records revision, creation time and a report including file hashes, findings and parent links. A new revision creates a snapshot. The API includes the ten latest summaries.
* exchange holds project-specific questions and answers with evidence. The API returns up to thirty recent exchanges.

Account and project deletion cascade. Source blobs are processed in memory. Persisted findings, paths, commit metadata, chat and exports may contain sensitive information. Protect the database and backups. Redis stores server sessions in the production profile.
