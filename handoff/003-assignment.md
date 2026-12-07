# 003 — Add Tailwind to the React shell

**Status:** Accepted

## Assignment from Codex

**Outcome:** Load the shared Tailwind entry through `src/main.tsx` and verify one utility on the existing LMS shell.

**Read first:** AGENTS.md, docs/TECH_STACK.md (Web), docs/ARCHITECTURE.md (Planned source layout), vite.config.ts, src/main.tsx

**Allowed implementation files:** package.json, package-lock.json, vite.config.ts, src/main.tsx, src/styles/index.css

**Acceptance checks:**

Run `npm test` and `npm run build`. Open the Vite root URL and confirm the LMS heading remains visible inside the main landmark and that the chosen Tailwind utility applies in computed styles.

## OpenCode checkpoint

Changed paths:

- `package.json` — added `@tailwindcss/vite` ^4.3.5 and `tailwindcss` ^4.3.5 as devDependencies.
- `package-lock.json` — resolved and installed (14 packages).
- `vite.config.ts` — registered the `@tailwindcss/vite` plugin alongside the React plugin.
- `src/main.tsx` — imported `./styles/index.css`; `<main>` carries the Tailwind utility `min-h-screen bg-slate-100`.
- `src/styles/index.css` — new file; Tailwind v4 entry `@import "tailwindcss";` with a shared-theme comment; no feature or component styles.

Verification:
- `npm test` (vitest run): PASS — 1 test file, 1 test passed (`src/main.test.tsx`, "mounts the LMS heading inside the main landmark").
- `npm run build` (tsc -b && vite build): PASS — `dist/index.html` 0.51 kB, `dist/assets/index-DaiNJt4Q.css` 6.69 kB, `dist/assets/index-CRBLvFhS.js` 143.75 kB, built in 180ms.
- Browser smoke check (Vite dev server, port 5173): `<main>` contains a visible `<h1>LMS</h1>`; computed styles on `<main>`: `background-color: oklch(0.968 0.007 247.896)` (slate-100), `min-height: 700px` (min-h-screen at viewport height). Dev server stopped after the check.

Remaining action: Await Codex review of this checkpoint.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Accepted

> Accepted `handoff/003-assignment.md`. I inspected all five implementation files and the related worktree changes. The manifest, lockfile, and installed Tailwind versions agree. `vite.config.ts` registers the Tailwind plugin, and `src/main.tsx` imports the shared stylesheet and keeps the `LMS` heading inside `<main>`. The implementation files are untracked, so Git cannot establish their per-task edit history.
>
> Both TypeScript projects passed read-only checks on the Mac. I confirmed that the existing build rendered the heading inside `<main>` in jsdom and emitted CSS for `min-h-screen` and `bg-slate-100`. The saved Vitest result shows the shell test passed, and the build asset names match OpenCode’s checkpoint. OpenCode recorded successful `npm test`, `npm run build`, and a live Vite browser check that confirmed the heading and computed styles. I reviewed that evidence without rerunning those commands or the live browser check.
