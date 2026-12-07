# LMS_AI technology stack and engineering skills

These are implementation choices for the planned deployment. Use the [application workflow](WORKFLOW.md) for product decisions and evidence requirements. The project contains planning documents and development skills at this revision. Verify installed services, model identifiers and host capacity during implementation.

## Deployment

Keep the web frontend and backend in this project on the Linux server. Build the web client from `lms-frontend` and serve the generated static files at `/`. Serve FastAPI at `/api/v1/` on the same HTTPS host. The website uses relative API URLs. The mobile app is built on the Mac, installed on a phone, and configured with that host's HTTPS URL. One domain and one server are sufficient for the pilot.

```text
Browser ── HTTPS ──┐
                   ├── Caddy on the Linux server
Phone   ── HTTPS ──┘      ├── /api/v1/* → FastAPI → PostgreSQL + pgvector
                          └── /*         → built web assets / SPA routes

Python worker ← jobs in PostgreSQL → job status for clients
Python worker → private files, PostgreSQL and local Ollama models
```

Match the API path before the web fallback. Preserve the prefix when proxying. A missing API route must return a JSON 404. A valid browser route such as a course deep link must load the web app after refresh. Use Caddy for TLS, then pass authorized document and video requests through the API's access checks. Keep source files, student uploads, the database, and model services outside the web asset directory. For local web development, Vite proxies the same API prefix. A physical phone needs a reachable address and trusted certificate.

## Chosen tools and their jobs

| Area | Pilot stack | Implementation decision |
|---|---|---|
| Backend API | Python, FastAPI, Pydantic, Uvicorn | Validate input and response models, publish an OpenAPI schema and use explicit student/admin projections. Cookies with CSRF protection for web, revocable sessions with secure token storage for mobile. [FastAPI features](https://fastapi.tiangolo.com/features/) |
| Data and migrations | PostgreSQL, pgvector, SQLAlchemy, Alembic | Store enrollments, assessment versions, attempts, scoring, and jobs in relational tables. Keep passage vectors alongside source version and authorization scope. Start with exact similarity search and add an index when retrieval benchmarks warrant it. [pgvector](https://github.com/pgvector/pgvector) |
| AI teacher and RAG | Ollama on Linux, a local instruction model, a separate local embedding model | Extract PDF pages with pypdf and DOCX sections with python-docx. Chunk with stable source locators; retrieve approved passages and validate generated lesson/quiz structures. Record model identifiers and embedding dimensions. When changing the embedding model, build and validate a new index revision before switching reads. [Ollama embeddings](https://docs.ollama.com/capabilities/embeddings) |
| Background work | Python worker, PostgreSQL job table and leases | Queue indexing, generation and notification delivery durably. Claim jobs with short transactions, heartbeat long jobs, and recover expired leases. Start with one generation slot. Keep grading, answer saves, and submissions on the transactional API path. |
| Private storage | Local NVMe with opaque file IDs, PostgreSQL metadata, separate backup destination | Store original documents, approved uploads, and student submissions outside the public asset tree. Authorize each read and support range requests for video. Restore file and database snapshots together. |
| Web | React, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS | One responsive app for students and administrators. Vite builds static assets on the server or Mac. Use domain routes, invalidate queries after confirmed mutations, and style screens with Tailwind utilities and shared theme tokens. [Vite guide](https://vite.dev/guide/) |
| Mobile | Expo, React Native, TypeScript, Expo Router, TanStack Query | Build for iOS and Android on the Mac. Use SecureStore for credentials, FileSystem for private downloads, SQLite for versioned offline metadata, Expo Video for private video playback, and Expo Notifications for opt-in reminders. Stream YouTube through its approved player or open the link. [Expo Router](https://docs.expo.dev/router/introduction/) · [SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) · [Expo Video](https://docs.expo.dev/versions/latest/sdk/video/) |
| Shared client contract | FastAPI OpenAPI export, openapi-typescript, typed fetch wrappers | Generate TypeScript types for both clients from a reviewed schema revision. Keep credential handling and file access platform-specific. [OpenAPI TypeScript](https://openapi-ts.dev/introduction) |
| Exam proctoring | Browser camera APIs and a device-side MediaPipe Face Detector pilot | Assess camera availability and face-count events separately. Queue timestamped metadata for review; measure false alerts and browser responsiveness. Validate native camera and on-device inference on real phones before enabling native proctored exams. [MediaPipe Face Detector](https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector/web_js) |
| Testing | pytest and real PostgreSQL for backend integration, Vitest and React Testing Library for web, Playwright for browsers, Jest and React Native Testing Library plus Maestro for mobile | Maintain reusable fixtures for a source replacement, failed-then-passed quiz, two-device edit conflict, expired attempt, withdrawn offline download, and server-confirmed receipt. |
| Hosting and recovery | Caddy, native Linux services managed by systemd, structured logs and scheduled backups | Use a Python virtual environment for the API and worker and the native PostgreSQL and Ollama services. Keep API and worker independently restartable. Restore to an isolated instance and check a source file, its citation, a completed attempt, and a grade receipt. |

### Do we need Docker or Nginx?

Both are optional. The selected production layout uses native services and Caddy. Docker Compose becomes an option if a future operator wants reproducible container packaging. Nginx can replace Caddy if the device already has an Nginx-managed website. Use a single HTTPS entry point. During early development the API can run directly on loopback, with the web dev server proxying requests to it.

For a LAN pilot, give the host a stable address or name and test HTTPS from a phone on the same Wi-Fi. To support students outside that network, provide an externally reachable HTTPS route to this device and test from a phone on cellular data. In both cases, bind PostgreSQL and Ollama privately. [Caddy static file serving](https://caddyserver.com/docs/quick-starts/static-files) · [Caddy reverse proxy](https://caddyserver.com/docs/quick-starts/reverse-proxy)

RAG belongs inside `lms-backend`. Its API accepts uploads and search requests, its worker handles extraction, embedding and generation, and its database keeps vectors and access rules. The web and mobile apps only see authorized lesson, search, and citation responses. No external AI server or separate RAG deployment is required.

## Skills needed to deliver each area

| Area | Engineering skills | Demonstrate readiness |
|---|---|---|
| Backend and data | Python API development, SQL transactions, access control, migrations, deterministic scoring | Two simultaneous attempts to submit produce one receipt. A different student's ID grants no access. |
| Local AI and RAG | Document extraction, retrieval evaluation, source citation, structured generation, GPU benchmarking | Generate a complete module from a known source and inspect both the cited passage and the quiz answer key. Measure latency and memory while students save answers. |
| Web | Accessible React forms and routing, server state and caching, browser media permissions | Complete an exam by keyboard, recover after a lost acknowledgment, and reopen the same result through a deep link. |
| Mobile | React Native navigation, session storage, offline sync, app lifecycle, camera permissions, native builds and signing | Resume after backgrounding, reconcile offline bookmarks, and display the same saved attempt on phone and web. |
| Operations and QA | TLS routing, database/file restore, migrations, observability, load testing, device testing | Rehearse an upgrade and restore, then document supported exam concurrency from a measured run. |

## Versions and changes

At implementation, record exact Python and Node toolchains, native service versions, dependency locks, and native modules compatible with the chosen Expo SDK. Pin image digests if container packaging is later adopted. Keep model revisions, prompt versions, retrieval settings, and measured GPU limits in the deployment record. Ordinary dependency upgrades change manifests, locks, and tests. Revisit this document when an architectural choice or runtime boundary changes.

The Mac frontend and mobile projects are independent checkouts. Integrate each release through a pinned OpenAPI artifact and its recorded digest. The [application security plan](SECURITY.md) defines the service boundaries and release evidence for this stack.
