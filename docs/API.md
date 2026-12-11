# Web API integration

The checked-in [OpenAPI contract](../src/api/generated/openapi.json) is authoritative for paths, models and validation. The [workspace API guide](../../API_DOCUMENTATION.md) indexes feature operations.

- GET /api/v1/published-courses lists published metadata and the signed-in learner’s enrollment. POST /api/v1/published-courses/{slug}/enroll returns that learner’s course ID. A repeated request reopens the same enrollment.
- Generated courses, published lessons, attempts and final assessments use /api/v1/ai-learning/courses. Instructor-led courses use /learning-paths, /modules, /assessment-assignments and /attempts under the same API prefix.
- The session client uses a relative URL, includes CSRF on browser mutations and clears private query data on sign-out. Classroom response edits carry their expected revision. Final submissions carry an idempotency key where the contract requires it.
- A locked deep link displays the server’s reason. A network failure keeps an attempt unconfirmed until a read or accepted submission establishes its state. Protected excerpts and scoring come from authorized responses.

After a contract change, export FastAPI OpenAPI, refresh both client pins and digests, regenerate TypeScript types in both clients and exercise the affected route.
