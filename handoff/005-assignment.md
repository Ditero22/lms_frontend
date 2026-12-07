# 005 — Add a simulated student course outline

**Status:** Accepted

## Assignment from Codex

**Outcome:** Display the existing Algebra 101 module titles and their completion and access states in a clearly labeled simulated course outline at `/dev/student/outline`, available only in Vite development mode.

**Read first:** PLAN.md (Student application and First Mac checkout and production handoff), docs/WORKFLOW.md (Study a module), src/fixtures/data.ts, src/app/routes.tsx

**Allowed implementation files:** src/app/routes.tsx, src/features/student/learning-path/course-outline-route.tsx, src/features/student/learning-path/course-outline-route.test.tsx

**Acceptance checks:**

Run `npm test` and `npm run build`. Open and refresh `/dev/student/outline` in Vite and verify the simulated label and all three module titles in fixture order, with completed, unlocked, and locked states respectively. Confirm the locked module shows its fixture unlock criteria and offers no lesson link. Check that `/` still renders the LMS shell and that the production preview never renders the simulated outline at `/dev/student/outline`.

## OpenCode checkpoint

Changed paths:

- `src/app/routes.tsx` — composes the public shell at `/` and inlines the compile-time `import.meta.env.DEV` gate as `isDevMode` (typed `{ env?: { DEV?: boolean } }` import.meta, no helper module, no `devMode` prop). With the flag replaced by a literal `false` in production builds, `/dev/student/outline` is never mounted and the production bundle never carries the fixture outline data.
- `src/features/student/learning-path/course-outline-route.tsx` — new file; renders the simulated `Algebra 101` course outline from the fixture store (`createFixtureStore()`): filters modules by `path_ada_algebra`, sorts by `order`, shows the course title, simulated label, per-module title, difficulty, completion rules, and state (Completed/Unlocked/Locked). Locked modules show fixture unlock criteria and no lesson link; completed and unlocked modules render no lesson link — lesson navigation is owned by a separate assignment.
- `src/app/is-dev-mode.ts` — deleted (out-of-scope helper flagged in the first review; the compile-time `import.meta.env.DEV` gate is inlined directly in `src/app/routes.tsx`).
- `src/features/student/learning-path/course-outline-route.test.tsx` — new file; asserts the compile-time `isDevMode` gate is true in dev mode (direct import), the simulated label and the three module titles in fixture order with completed/unlocked/locked states (via `AppRoutes`), the locked module's criteria text and the absence of any lesson link anywhere, and `/` still rendering the LMS shell. Production gating is verified via the production build and preview, not the test (the compile-time flag cannot be flipped in jsdom).

Verification:
- `npm test` (vitest run): PASS — `src/features/student/learning-path/course-outline-route.test.tsx` (4 tests) and `src/main.test.tsx` (1 test), all passing.
- `npm run build` (tsc -b && vite build): PASS — dist asset bundles built successfully; production bundle contains the fixture path titles only in dead-code-eliminated/not-rendered path (no outline route).
- Browser smoke check (Vite dev server, port 5190): opened `/dev/student/outline` and confirmed the simulated label (`SIMULATED · DEV FIXTURE DATA`), the Algebra 101 heading, the three Algebra 101 module titles in fixture order (Linear equations / Systems of equations / Graphing linear equations) with Completed / Unlocked / Locked badges, difficulty and completion text per module, and the locked module shows `Unlock criteria: Complete module 2 and pass its quiz` with no lesson link; `/` renders the LMS shell heading. Refreshed the tab (generation 3): the simulated label, all three titles in fixture order, and the Completed / Unlocked / Locked states persist, and the locked module still shows `Unlock criteria: Complete module 2 and pass its quiz` with no lesson link.
- Browser smoke check (production preview, port 4190): `/dev/student/outline` never renders the simulated outline (blank — route not mounted); `/` renders the LMS shell heading. Browser tabs left open; dev server (port 5190) and production preview (port 4190) remain running for the review pass.

Remaining action: Await Codex review of this checkpoint.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Changes requested

> Changes requested for assignment 005.
>
> - `src/features/student/learning-path/course-outline-route.tsx:87` links the completed and unlocked modules to lesson URLs that `src/app/routes.tsx` does not mount. Remove the links and update the test that expects them. Keep lesson navigation for a separate assignment. Verify the three module states and the locked module’s unlock criteria in Vite.
> - `src/app/routes.tsx:14` exposes a `devMode` override that keeps the simulated route and fixture data in the production JavaScript. The normal production entry point leaves the outline URL blank, but the build still ships the fixtures. Gate the route directly on Vite’s compile-time development flag and adjust the tests to exercise that gate. Verify that the production bundle omits the fixture outline and that preview still renders the LMS shell at `/`.
>
> I inspected all three listed files, the worktree, the fixture data, and the browser entry point. The assignment files are untracked, so Git could not establish their per-assignment history. Both TypeScript checks passed with writes disabled, and all six Vitest tests passed with caching disabled. An in-memory production build matched the saved assets byte for byte. In jsdom, that bundle rendered the LMS shell at `/`, rendered nothing at `/dev/student/outline`, and contained the fixture titles and simulated label.
>
> OpenCode recorded passing `npm test`, `npm run build`, and live dev and preview smoke checks. I used read-only equivalents for tests and build and did not run a live browser check. The checkpoint does not explicitly record refreshing the outline URL. Include that refresh when rerunning the card’s browser checks.

### Review — Changes requested

> Changes requested for assignment 005.
>
> - `src/app/is-dev-mode.ts` is outside the card’s three allowed implementation paths. Remove the helper, put the `import.meta.env.DEV` gate in `src/app/routes.tsx`, and update `src/features/student/learning-path/course-outline-route.test.tsx` to exercise that flag directly. Rebuild and confirm the production JavaScript still omits the outline route and fixture data.
> - The checkpoint records opening the dev outline but leaves the required browser refresh unverified. After the correction, run `npm test` and `npm run build`. Open and refresh `/dev/student/outline` in Vite and confirm the simulated label, all three module titles in fixture order, the Completed, Unlocked, and Locked states, and the locked module’s criteria and lack of a lesson link. Confirm `/` still renders LMS and production preview omits the outline at the deep link. Record the refresh result explicitly.
>
> I inspected all four checkpoint files, the worktree, the fixture data, and the browser entry point. Both TypeScript checks and all five Vitest tests passed on the Mac using read-only invocations. An in-memory production build matched the saved `dist` byte for byte and omitted the fixture text and route. In jsdom, the build rendered LMS at `/` and an empty root at `/dev/student/outline`. The implementation files are untracked, so Git could not establish their per-assignment history.
>
> OpenCode recorded passing `npm test`, `npm run build`, and live dev and preview smoke checks. My verification used read-only equivalents and jsdom for production rendering. I did not run a live browser check.

### Review — Changes requested

> Changes requested for `handoff/005-assignment.md`. The checkpoint records opening `/dev/student/outline` in Vite, but the required browser refresh is still unverified. Refresh that URL and record that the simulated label and all three titles remain visible in fixture order with Completed, Unlocked, and Locked states. Confirm the locked module still shows “Complete module 2 and pass its quiz” and has no lesson link. This is a verification gap. No application change is required unless the refresh exposes a defect.
>
> I inspected all three listed implementation files, the worktree, the fixture data, and the browser entry point. The route gate is in `src/app/routes.tsx`, the extra helper is gone, and the outline contains no lesson links. The implementation files are untracked, so Git could not establish their assignment history.
>
> On the Mac, both TypeScript checks and all five Vitest tests passed using read-only invocations. An in-memory production build matched `dist` byte for byte and omitted the outline route and fixture text. That bundle rendered the LMS shell at `/` and an empty root at `/dev/student/outline` in jsdom. OpenCode separately recorded passing `npm test`, `npm run build`, and dev and production preview smoke checks. Browser access was unavailable during this review.

### Review — Accepted

> Accepted `handoff/005-assignment.md`. I inspected the three allowed implementation files, the related worktree changes, the fixture data, and the browser entry point. The development gate is in `src/app/routes.tsx`, and the extra helper is gone. The outline shows the three fixture modules in order with Completed, Unlocked, and Locked states. The locked module shows “Complete module 2 and pass its quiz” and has no lesson link. The implementation files are untracked, so Git could not establish their per-assignment history.
>
> On the Mac, both TypeScript checks and all five Vitest tests passed using read-only invocations. An in-memory Vite production build matched `dist` byte for byte and omitted the outline route and fixture text. In jsdom, that bundle rendered the LMS shell at `/` and an empty root at `/dev/student/outline`.
>
> OpenCode separately recorded passing `npm test`, `npm run build`, the Vite outline check before and after refresh, and the production preview check. Browser access was unavailable during this review, so the live browser results come from OpenCode’s checkpoint. All checks for this assignment used simulated data.
