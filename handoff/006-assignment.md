# 006 — Open simulated lessons from the course outline

**Status:** Accepted

## Assignment from Codex

**Outcome:** Let students open clearly labeled simulated lesson titles and explanations for completed and unlocked Algebra 101 modules from the development outline. A locked module’s direct URL shows its unlock criteria and a link back to the outline. Keep lesson routes development-only.

**Read first:** PLAN.md (Student application), docs/WORKFLOW.md (Study a module), src/fixtures/data.ts, src/app/routes.tsx

**Allowed implementation files:** src/app/routes.tsx, src/features/student/learning-path/course-outline-route.tsx, src/features/student/learning-path/course-outline-route.test.tsx, src/features/student/lessons/lesson-route.tsx, src/features/student/lessons/lesson-route.test.tsx

**Acceptance checks:**

Run `npm test` and `npm run build`. In Vite, follow both available lesson links from `/dev/student/outline` and verify each shows its matching fixture title, explanation, and simulated label. Refresh one lesson URL and confirm the same lesson renders. Confirm the locked module has no lesson link. Open its lesson URL directly and verify that it shows the fixture unlock criteria and a working return link, with no lesson explanation. Check that production preview still renders the LMS shell at `/` and omits the simulated outline and lesson at their direct URLs.

## OpenCode checkpoint

Changed paths:

- `src/app/routes.tsx` — composes the public shell at `/` and inlines the compile-time `import.meta.env.DEV` gate as `isDevMode` (typed `{ env?: { DEV?: boolean } }` import.meta, no helper module, no `devMode` prop). In production builds the flag is replaced by a literal `false`, so `/dev/student/outline` and `/dev/student/lessons/:moduleId` are never mounted and the production JavaScript never carries the fixture outline or lesson data.
- `src/features/student/lessons/lesson-route.tsx` — new file; renders the simulated lesson from the fixture store (`createFixtureStore()`): locked module shows the simulated label, module title, `Unlock criteria: {module.unlock_conditions}`, and a "Back to the course outline" link (no lesson explanation); completed/unlocked modules show the simulated label, lesson title, explanation paragraphs split on `\n`, and a return link; unknown module id renders a "Lesson not available" notice with a return link (no throw). Never connects to a live backend.
- `src/features/student/lessons/lesson-route.test.tsx` — new file; asserts the compile-time `isDevMode` gate is true in dev mode (direct import), the completed module title/explanation/label/return link at `/dev/student/lessons/module_algebra_1`, the unlocked module title/explanation/label/return link at `/dev/student/lessons/module_algebra_2`, the locked module fixture criteria and absence of any lesson explanation (no explanation text renders) at `/dev/student/lessons/module_algebra_3`, and the unknown id "Lesson not available" notice with a return link.
- `src/features/student/learning-path/course-outline-route.tsx` — updated; imports the `Link`, renders per completed/unlocked module an "Open simulated lesson" link to `/dev/student/lessons/${module.id}`, and the locked module still shows `Unlock criteria: {module.unlock_conditions}` with no lesson link. Obsolete no-lesson-link comment removed.
- `src/features/student/learning-path/course-outline-route.test.tsx` — updated; asserts completed and unlocked modules each render an "Open simulated lesson" link to their lesson URLs while the locked module carries no lesson link, and the locked module criteria test stays.

Verification:
- `npm test` (vitest run): PASS — `src/features/student/learning-path/course-outline-route.test.tsx` (5 tests) and `src/features/student/lessons/lesson-route.test.tsx` (5 tests) plus `src/main.test.tsx` (1 test), 11 tests total, all passing. React Router future-flag warnings only.
- `npm run build` (tsc -b && vite build): PASS — dist asset bundles built successfully; production bundle omits the fixture outline and lesson routes (not mounted when `isDevMode` is replaced by a literal `false`).
- Browser smoke check (Vite dev server, port 5190): opened `/dev/student/outline` and confirmed the simulated label (`SIMULATED · DEV FIXTURE DATA`), the Algebra 101 heading, and all three module titles in fixture order (Linear equations / Systems of equations / Graphing linear equations) with Completed / Unlocked / Locked badges; completed and unlocked modules each render an "Open simulated lesson" link, and the locked module shows `Unlock criteria: Complete module 2 and pass its quiz` with no lesson link. Followed the completed module link (`/dev/student/lessons/module_algebra_1`) and confirmed the simulated label, title "Linear equations — explanation", and two explanation paragraphs; refreshed that URL and confirmed the same lesson renders. Followed the unlocked module link (`/dev/student/lessons/module_algebra_2`) and confirmed the simulated label, title "Systems of equations — explanation", and two explanation paragraphs. Opened the locked module's direct URL (`/dev/student/lessons/module_algebra_3`) and confirmed the simulated label, module title "Graphing linear equations", `Unlock criteria: Complete module 2 and pass its quiz`, and a working return link (no lesson explanation).
- Browser smoke check (production preview, port 4190): `/` renders the LMS shell heading; `/dev/student/outline` and `/dev/student/lessons/module_algebra_1` render nothing (blank — routes not mounted). Browser tabs left open; dev server (port 5190) and production preview (port 4190) remain running for the review pass.

Remaining action: Await Codex review of this checkpoint.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Accepted

> Accepted `handoff/006-assignment.md`. I inspected all five listed implementation files, the related worktree, the fixture data, and the browser entry point. The implementation files are untracked, so Git could not establish their per-assignment history.
>
> On the Mac, both TypeScript checks and all 11 Vitest tests passed using read-only invocations. In jsdom, I followed both outline links and verified their matching fixture titles, explanations, and simulated labels. I reopened the completed lesson at its direct URL in a fresh DOM. I confirmed the locked module had no outline link, its direct URL showed the fixture unlock criteria without an explanation, and its return link worked. The in-memory production build matched `dist` byte for byte, omitted the fixture routes and text, and rendered the LMS shell at `/` with empty output at the simulated URLs.
>
> OpenCode separately recorded successful `npm test`, `npm run build`, and live Vite and production preview checks, including the lesson refresh. Chrome access was blocked during my review, so the live browser results come from OpenCode’s checkpoint. All checks used simulated data.
