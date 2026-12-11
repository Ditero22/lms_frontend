# Web frontend development instructions

Use the [web plan](PLAN.md) and the [lms-web skill](.agents/skills/lms-web/SKILL.md) for implementation and review. Product scope follows the [workspace plan](../IMPLEMENTATION_PLAN.md). The standalone web checkout includes its [workflow](docs/WORKFLOW.md), [architecture](docs/ARCHITECTURE.md), [API integration guide](docs/API.md), [stack](docs/TECH_STACK.md) and pinned OpenAPI schema.

Use the real server through relative /api/v1 URLs and the Vite proxy during development. Production serves the client and API on one origin. FastAPI owns authorization, scoring, progression and source access. The simulated Algebra fixtures are development-only. Keep the checked-in schema and client types aligned with the backend. For release checks use the [production skill](.agents/skills/lms-web-release/SKILL.md) and [security guide](docs/SECURITY.md).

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
