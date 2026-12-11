# Web architecture

| Owner | Responsibility |
|---|---|
| src/app/routes.tsx | Browser route tree, role boundaries, development-only fixture routes, shared query and toast providers |
| src/app/live-routes.tsx | Sign-in, stable workspace header, current section, account menu, theme and main landmark |
| src/auth/session.tsx and src/api | Cookie session, CSRF, private query keys, session cleanup and pinned FastAPI types |
| src/features/student/ai | Discover shelves and search, published enrollment from catalog cards, optional AI roadmaps, jobs and private document study sets |
| src/features/student/course-reader | Contextual navigation, continuous Overview, topics, practice, assessments, course final and certificate |
| src/components/objective-answer.tsx | Shared accessible radio, checkbox and short-text controls for graded items |
| src/components/question-player.tsx | Question choices, accessible progress, direct navigation, submission and review for self-paced assessments |
| src/features/student/live and src/features/admin | Instructor-led paths, assignments, classroom quiz lifecycle and administration |
| src/features/workspace | Home, challenge calendar, skill drills, learning profile, preferences, settings, private document library and link reviewer |
| src/styles/index.css | Tailwind entry, theme tokens, dark overrides, focus treatment, stable scrollbar gutter and ambient gradient layers |
| src/components/ambient-backdrop.tsx | Decorative, pointer-transparent background atmosphere with reduced-motion-safe CSS animation |

The server sends a published edition’s metadata and the learner’s enrollment. Browser bundles contain roadmap briefs and route links. Private curriculum, grading and module locks are served through the same reader contract for published and generated courses. Components display acknowledged results and invalidate affected private queries on save. Keep the classroom quiz lifecycle separate because it supports timed attempts, explicit saves and instructor policy.

The ambient backdrop is mounted once by `Workspace`, behind the shared header and main landmark. It is intentionally CSS-only and bounded to three blurred layers, four lightweight 3D forms and a masked grid so it does not add a renderer or a new runtime dependency to the learning shell. Shared `surface-lift` cards add the same depth language with a slow reflection sweep.

See the [platform architecture](../../ARCHITECTURE.md) for data ownership and edition management.
