# REST interface

The Next.js server forwards /api/v1 to Spring. All routes below are relative to that path. Send JSON, keep cookies and fetch GET /auth/me for the csrf field. Supply it as X-CSRF-TOKEN for mutations. Refresh this value after authentication changes. A successful empty response has no JSON body.

| Method | Route | Input or result |
| --- | --- | --- |
| POST | /auth/register, /auth/login | email and password |
| GET, PATCH, DELETE | /auth/me | Session, update name, delete account respectively |
| POST | /auth/logout | Ends the session |
| GET | /github/connect, /github/callback | Browser redirects with session-bound state |
| GET | /github/repositories | Accessible repository names from GitHub App installations |
| POST | /github/disconnect | Discards session access token |
| POST | /github/webhook | GitHub event and SHA-256 signature headers required |
| GET | /projects | Owner's repository list with analysis status |
| POST | /projects/import | repo in owner/name format, returns id |
| GET, DELETE | /projects/{id} | Report including nodes, history and chat, or removal |
| POST | /projects/{id}/analyze | Start synchronization and poll the project for status |
| PUT | /projects/{id}/collection | name up to 48 characters, empty to clear |
| GET | /projects/{id}/analysis-status | status, version and access lock |
| POST | /projects/compare | left and right project UUIDs and a question |
| GET | /projects/{id}/graph | Optional kind query, findings include parent relationships |
| POST | /projects/{id}/ask | question up to 600 characters and optional mode Simple, Business, Technical, Developer, Investor or Product |
| PUT | /projects/{id}/tour | steps as an ordered array of finding IDs, with legacy name support |
| PUT | /projects/{id}/publish | visible boolean and theme violet, blue or teal. Optional slug, description, languages and includeTour |
| GET | /public/{id} | Only explicitly published summary data. Accepts an ID or slug |

The separate backend endpoint GET /actuator/health reports service health. Common errors include 400 for invalid input, 401 for sign-in, 403 for denied actions, 404 for inaccessible projects, 409 for duplicates and 429 for capacity. Index failures appear in project status.
