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

## Frontend skills

Style the web app with Tailwind CSS utilities in React components. Keep the global stylesheet limited to the Tailwind entry and shared theme setup. Use shared components and Tailwind variants for reusable styling. Keep new styles out of feature and component stylesheets.

Load the skills that apply to the task. Codex and OpenCode can discover them in `.agents/skills`.

- [Motion and animation](.agents/skills/lms-motion/SKILL.md) for transitions, progress feedback, and reduced motion.
- [3D experiences](.agents/skills/lms-3d/SKILL.md) for accessible learning visuals and interactive models.
- [Interface icons](.agents/skills/lms-icons/SKILL.md) for a consistent icon set and accessible controls. Use icons in place of emoji in application-authored UI.
- [UI and UX](.agents/skills/lms-ui-ux/SKILL.md) for readable labels, navigation, and accessible screen states.
- [Application architecture](.agents/skills/lms-application-architecture/SKILL.md) for cross-feature boundaries, routing, session, and data ownership.
- [Shared components](.agents/skills/lms-shared-components/SKILL.md) for reusable UI and feature composition.
- [Clean code](.agents/skills/lms-clean-code/SKILL.md) for readable, proportionate implementation and review.
