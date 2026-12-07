# LMS web frontend file architecture

This checkout contains the React and TypeScript browser client for students and administrators. Vite builds the client. In production, the Linux host serves the build and the backend on one HTTPS origin. The native client and backend have separate checkouts.

The [component plan](../PLAN.md) defines scope, the [workflow](WORKFLOW.md) defines behavior, the [API contract](API.md) defines expected server interactions, and the [technology stack](TECH_STACK.md) records tooling choices. For implementation and review decisions, see the [architecture skill](../.agents/skills/lms-application-architecture/SKILL.md).

## Current checkout

```text
lms_frontend/
├── .agents/
│   └── skills/                # Project skills for Codex and OpenCode
├── docs/
│   ├── API.md                 # Design contract for requests, responses, and recovery
│   ├── ARCHITECTURE.md        # File map and dependency boundaries
│   ├── SECURITY.md            # Trust boundaries and release evidence
│   ├── TECH_STACK.md          # Tooling and deployment choices
│   └── WORKFLOW.md            # Student and administrator behavior
├── src/
│   ├── api/
│   │   └── types.ts           # Local API types for the current scaffold
│   ├── auth/                  # Session and route protection
│   ├── components/            # Shared UI
│   ├── features/
│   │   ├── admin/             # Administrator workflows
│   │   └── student/           # Student workflows
│   ├── fixtures/
│   │   └── data.ts            # Simulated LMS records
│   ├── styles/                # Global style entry and theme
│   └── test/                  # Shared test setup
├── AGENTS.md                  # Project skill index and repository guidance
├── PLAN.md                    # Feature plan and acceptance criteria
├── index.html                 # Vite HTML entry and React mount point
├── package.json               # Dependencies and development scripts
├── package-lock.json          # Exact dependency resolution
├── tsconfig.json              # TypeScript project references
├── tsconfig.app.json          # Browser TypeScript settings
├── tsconfig.node.json         # Vite configuration TypeScript settings
└── vite.config.ts             # React, proxy, build, and Vitest configuration
```

At the time of writing, the runtime source consists of `src/api/types.ts` and `src/fixtures/data.ts`. The other source directories in the tree are scaffolded. The HTML entry references `src/main.tsx` and Vite references `src/test/setup.ts`. Both files belong to the planned implementation. `node_modules/` holds installed dependencies and `dist/` is the configured build output.

## Planned source layout

These paths show where the main pieces fit as they are implemented. Each feature can start with a route and add files as its responsibilities grow.

```text
src/
├── main.tsx                   # Mount React and import the Tailwind entry
├── app/
│   ├── providers.tsx          # Assemble query and session providers
│   └── routes.tsx             # Compose public, student, and admin routes
├── api/
│   ├── client.ts              # Relative API requests and common response handling
│   ├── errors.ts              # Structured API errors
│   ├── generated/             # Types generated from the pinned backend schema
│   └── types.ts               # Existing local type surface, adapted as needed
├── auth/
│   ├── session-provider.tsx   # Session bootstrap, CSRF, and identity changes
│   └── route-guards.tsx       # Protected navigation and sign-in return
├── components/
│   ├── button.tsx             # Reusable action styling
│   ├── dialog.tsx             # Modal behavior and focus
│   └── status-message.tsx     # Reusable status presentation
├── features/
│   ├── student/
│   │   ├── dashboard/         # Next activity, alerts, and resumable attempts
│   │   ├── learning-path/     # Setup, generation, outline, and recommendations
│   │   ├── lessons/           # Lesson content, citations, search, and media
│   │   ├── assignments/      # Drafts, uploads, submission, and receipts
│   │   ├── assessments/      # Policy, preflight, attempt, autosave, and submission
│   │   └── grades/           # Released results and review
│   └── admin/
│       ├── courses/           # Courses, sections, users, and enrollment
│       ├── library/           # Upload, indexing, approved media, and publication
│       ├── learning-paths/    # Generation jobs, source gaps, and review
│       ├── assessments/      # Assessment library, versions, and section policies
│       ├── grading/          # Rubrics, disputes, and proctoring review
│       └── reports/          # Progress reports and announcements
├── fixtures/
│   └── data.ts                # Simulated data matching the expected API
├── styles/
│   └── index.css              # Tailwind entry and shared theme tokens
└── test/
    └── setup.ts               # Shared Vitest and Testing Library setup
```

Within a feature, keep its route, screen-specific components, request functions, query keys, and tests close to the workflow. For example, the assessment feature can add `attempt-route.tsx`, `attempt-api.ts`, and `attempt-route.test.tsx` when those pieces are needed. Browser workflow specs can live in a top-level `e2e/` when Playwright is configured. The backend release should supply the versioned OpenAPI artifact used to generate types, with its digest recorded alongside the build.

## Where new code belongs

| Change | Location |
|---|---|
| Add a URL, layout, or provider | `src/app/` composes the feature entry point |
| Restore identity, handle expiry, or clear private state | `src/auth/` |
| Add a transport behavior shared across requests | `src/api/` |
| Add an assessment, upload, or publication rule specific to a workflow | Owning folder in `src/features/` |
| Add a reusable control, dialog, or status pattern | Check `src/components/` first, build the shared primitive there, then compose it in the feature |
| Add responsive, focus, or motion styling | Tailwind utilities in the React component. Use `src/styles/index.css` for the Tailwind entry and shared theme |
| Add simulated API data | `src/fixtures/`, with simulated results labeled in the UI and verification |
| Add an interaction test | Beside the owning component or feature. Keep common setup in `src/test/` |

## Dependency and state boundaries

- The app composes routes and providers. Features use shared components, API transport, and session context. Shared components accept data and callbacks and have no dependency on feature or API code.
- The API layer handles transport and typed responses. Each feature owns its query keys, mutation coordination, and display mapping. Scope private queries to the authenticated user and affected resource. Cancel obsolete requests and evict private state on logout or account switch.
- Use the URL for shareable navigation and filters, the query cache for server snapshots, and feature state for drafts and transient interactions. Show authorized, human-readable labels while using stable IDs for resource lookup and deep links.
- Use relative `/api/v1` requests. On the Mac, set `LMS_API_PROXY_TARGET` to the Linux origin when integrating. In production, forward API requests to the backend and scope the SPA fallback to browser routes. The backend owns authorization, generation, grade calculation, receipts, and unlocking.
- Keep fixture data behind an explicit development entry or adapter once one is implemented. Confirm live behavior against the pinned backend schema and normal application routes.

### Example — resume and submit an assessment

1. The app router and session guard resolve the attempt route for the signed-in student. The assessment feature loads the authorized attempt and displays its title, deadline, and saved answers.
2. The feature tracks edits locally and sends saves through the API client using the expected item revision. A conflict fetches the accepted answer and preserves the student's draft for resolution.
3. A shared dialog renders the confirmation UI. The assessment feature owns the unanswered count, pending saves, response-set revision, and idempotency key.
4. The backend returns the receipt. The feature refreshes the attempt, dashboard, outline, and gradebook as applicable. The UI displays scores and access changes from authorized server responses.
