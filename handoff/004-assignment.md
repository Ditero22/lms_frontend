# 004 — Route the LMS shell at the root URL

**Status:** Accepted

## Assignment from Codex

**Outcome:** Mount the existing LMS shell at `/` through the planned React Router entry point, preserving the heading and Tailwind styling.

**Read first:** PLAN.md (Build, hosting, and code boundaries), docs/ARCHITECTURE.md (Planned source layout), src/main.tsx, src/main.test.tsx

**Allowed implementation files:** src/main.tsx, src/app/routes.tsx, src/main.test.tsx

**Acceptance checks:**

Use the installed React Router dependency. Run `npm test` and verify that the real entry point renders the visible level-one `LMS` heading inside `<main>` at `/`. Run `npm run build`. Open and refresh the Vite root URL and confirm the heading and shell styling still render.

## OpenCode checkpoint

Changed paths:

- `src/app/routes.tsx` — new file; composes the public shell route at `/` through `Route`/`Routes` with the existing `MainShell` markup.
- `src/main.tsx` — now wraps `<AppRoutes />` in `BrowserRouter` within `StrictMode`, plus the shared stylesheet import.
- `src/main.test.tsx` — mounts the real entry point at `/` (pushState sets `/` first) and asserts the visible level-one `LMS` heading inside `<main>`.

Verification:
- `npm test` (vitest run): PASS — 1 test file, 1 test passed (`src/main.test.tsx`, "mounts the LMS heading inside the main landmark at /").
- `npm run build` (tsc -b && vite build): PASS — dist asset bundles built successfully.
- Browser smoke check (Vite dev server, port 5173): `<main>` renders a visible `<h1>LMS</h1>` at `/`; after refresh, the same heading still renders with no console errors; computed styles on `<main>`: `background-color: oklch(0.968 0.007 247.896)` (slate-100), `min-height: 804px` (min-h-screen at viewport height). Dev server stopped after the check.

Remaining action: Await Codex review of this checkpoint.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Accepted

> Accepted `handoff/004-assignment.md`. I inspected all three listed files and the related worktree changes. `src/main.tsx` uses the installed React Router dependency, `src/app/routes.tsx` mounts the existing styled shell at `/`, and `src/main.test.tsx` verifies a visible level-one `LMS` heading inside `<main>` through the real entry point. The implementation files are untracked, so Git cannot establish their per-assignment history.
>
> I ran the smoke test with Vitest caching disabled and both TypeScript checks with writes disabled. All passed. An in-memory Vite build matched the saved HTML, JavaScript, and CSS byte for byte. The saved bundle rendered the shell at `/` in jsdom, and its CSS contained both Tailwind utilities. OpenCode recorded successful `npm test`, `npm run build`, and a Vite browser check that confirmed the heading and computed styles before and after refresh. I did not rerun those exact commands or the live browser check.
