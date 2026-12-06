# Web frontend development instructions

Treat this checkout as a standalone project. Start from the [component plan](PLAN.md) and use the [lms-web skill](.agents/skills/lms-web/SKILL.md) for implementation and review.

On the Mac, develop the React and TypeScript app with Vite. Use relative /api/v1 URLs and a development proxy to the Linux server. Serve the production web build and backend on one HTTPS origin. The Linux backend owns RAG, AI generation, access, scoring, receipts, and module unlocking.

| Decision | Local reference |
|---|---|
| Learner journey, administrator responsibilities, and pilot defaults | [Application workflow](docs/WORKFLOW.md) |
| API requests, states, authorization, and retry behavior | [API contract](docs/API.md) |
| Tool selection, hosting, client integration, and tests | [Technology stack](docs/TECH_STACK.md) |

Use these references when the server checkout is unavailable. During development, use fixtures matching the documented API and label fixture results as simulated. When integrating with a backend release, verify its published schema or a captured version of that schema and test through the client’s normal entry point. Treat a difference between contract and server as an integration issue. Keep UI grades, citations, progress, and confirmations tied to authorized server responses.

Apply the documented defaults for routine choices. Report what was verified on the Mac, browser, simulator, or device, and identify checks that require a running backend. Keep these local references aligned with the target backend release when its shared behavior changes.

For release and security work, use the [production skill](.agents/skills/lms-web-release/SKILL.md) and [whole-app security plan](docs/SECURITY.md). The local API document is a design contract. During implementation, pin the actual schema artifact supplied by the backend release and generate the local types from that artifact. Record the schema digest with the build. Local development reads files inside this checkout.
