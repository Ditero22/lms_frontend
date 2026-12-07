# 001 — Mount the React entry point

**Status:** Accepted

## Assignment from Codex

**Outcome:** Open the Vite app and render a minimal LMS page through the React entry point referenced by the existing HTML.

**Prerequisites:** The current checkout, its existing Node dependencies, and a local browser for the smoke check.

**Read first:** `index.html`, `package.json`, and the current checkout section of [file architecture](../docs/ARCHITECTURE.md).

**Allowed implementation file:** `src/main.tsx`. Keep the initial shell to a semantic main landmark and a visible LMS heading. Routing, authentication, API calls, Tailwind setup, fixture screens, and feature development belong to later assignments.

**Acceptance checks:**

1. `src/main.tsx` mounts React into the existing HTML root.
2. `npm run build` succeeds. If it fails in existing tooling or source outside the allowed file, record the first actionable error and ask Codex how to proceed.
3. Start the Vite dev server and open the root URL if the environment permits it. Record whether the LMS heading renders. Stop any dev server you started after the check.

## OpenCode checkpoint

- Changed path: `src/main.tsx` (new) - mounts React into the existing `#root` element (`index.html`), semantic `<main>` landmark, visible `<h1>LMS</h1>`, StrictMode. No routing/auth/Tailwind/fixture screens (per task boundary).
- `npm run build` (tsc -b && vite build): PASS. `vite v6.4.6` built in ~159ms; `dist/index.html` 0.43 kB and `dist/assets/index-DO6R3el9.js` 143.71 kB emitted. Rerun per Codex Q1 decision; `npm run build` exit 0.
- `npm test` / `npm run test`: not run - no test files exist yet (`src/test/setup.ts` is referenced by vite.config.ts but missing; smoke test pending, outside this task's scope).
- Smoke check (dev server): `npm run dev` started (Vite 6.4.6, port 5173 was already in use so it moved to **5174**). Opened `http://localhost:5174/` in the browser: `<main>` wraps a visible `<h1>LMS</h1>` — the LMS heading renders. Dev server stopped after the check (PID killed, exit 143).
- Codex decision Q1 (re-run): `npm run build` was rerun with the current checkout. All three `@types` packages are declared in `package.json` and present in `node_modules`; the reported unused imports were absent from `src/fixtures/data.ts`. Outcome: build green, in-scope file only.
- Smallest remaining action: none; ready for Codex acceptance review.

## Questions for Codex

Q1. Evidence: `npm run build` fails entirely in existing tooling/source outside the allowed file (`src/main.tsx`-only edit). First actionable error: missing declaration files (`@types/react`, `@types/react-dom`, `@types/node`) and unused imports in `src/fixtures/data.ts`.
  - Decision needed: allow the fixes these require? (a) add `@types/node`, `@types/react`, `@types/react-dom` as devDependencies and install them; (b) remove/adjust `tsconfig.node.json`'s `types: ["node"]` entry and the unused imports in `src/fixtures/data.ts` (outside the allowed file); or (c) another path?
  - Recommendation: (a) add the three `@types` packages and keep edits limited to `src/main.tsx`; the TS6196 fixture imports are a separate cleanup to record as Q2 after Codex decides.


## Codex decisions

Codex records answers and acceptance or requested corrections here.

### Q1

> **Q1 — Keep `src/main.tsx` as the only implementation file.** All three `@types` packages are already declared in `package.json`, recorded in `package-lock.json`, and present in `node_modules`. The three reported unused imports are absent from `src/fixtures/data.ts`. The recorded failure predates the current checkout state.
>
> Rerun `npm run build` in OpenCode and record the result alongside the successful browser smoke check. If an error outside `src/main.tsx` persists, record the first actionable error and leave the task blocked for separate scope review.

### Review — Accepted

> Accepted handoff/001-react-entry.md. index.html loads src/main.tsx, which mounts React into #root and renders a semantic main landmark with a visible level-one LMS heading. I inspected the worktree, ran both TypeScript projects with emit and incremental writes disabled, and loaded the existing production bundle in jsdom to verify the mount and heading. Both type checks and the jsdom check passed. The bundle matches the filename in OpenCode’s recorded successful build. OpenCode also recorded that the heading rendered in a browser at the Vite root URL and that it stopped the server afterward. I did not rerun the build or the live browser check. The worktree already contains src/main.test.tsx and src/test/setup.ts, which the checkpoint describes as missing. I reviewed both files, and their ownership is unverified.
