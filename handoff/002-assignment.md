# 002 — Verify the React entry smoke test

**Status:** Accepted

## Assignment from Codex

**Outcome:** Use the existing Vitest scaffold to verify that the React entry renders the LMS heading inside the main landmark.

**Read first:** docs/TECH_STACK.md (Testing), docs/ARCHITECTURE.md (Current checkout), vite.config.ts, src/main.tsx

**Allowed implementation files:** src/main.test.tsx, src/test/setup.ts

**Acceptance checks:**

Run `npm test` and confirm the entry smoke test passes. Run `npm run build` and confirm the new test coverage compiles with the app. Record both results and any changes needed to the existing test files.

## OpenCode checkpoint

Changed paths: none (no changes needed to src/main.test.tsx or src/test/setup.ts; the existing scaffold already covered the acceptance check).

Verification:
- `npm test` (vitest run): PASS — 1 test file, 1 test passed (`src/main.test.tsx`, "mounts the LMS heading inside the main landmark").
- `npm run build` (tsc -b && vite build): PASS — TypeScript production build and Vite build succeeded (dist/index.html 0.43 kB, dist/assets/index-DO6R3el9.js 143.71 kB, built in 156ms). The test file compiles as part of the `src` include in tsconfig.app.json.

Remaining action: Await Codex review of this checkpoint; no further in-scope work remains.
## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Accepted

> Accepted `handoff/002-assignment.md`. The existing `src/main.test.tsx` imports the real React entry and asserts that a visible level-one LMS heading is inside the main landmark. `src/test/setup.ts` registers the visibility matcher. Both files are untracked and were already present at the prior review. Neither needs a correction for this assignment.
>
> I ran the smoke test through Vitest with an inline configuration and a cache-disabled thread pool after the default worker hit the read-only sandbox. One test passed. Both TypeScript projects passed with emit and incremental writes disabled, and the existing production bundle rendered the LMS heading inside `<main>` in jsdom. OpenCode recorded successful `npm test` and `npm run build` runs. The existing Vitest results and build artifacts corroborate that checkpoint. I did not rerun those exact commands because they write to disk.
