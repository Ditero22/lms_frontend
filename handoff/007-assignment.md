# 007 — Show worked examples in simulated Algebra lessons

**Status:** Accepted

## Assignment from Codex

**Outcome:** Display the existing fixture worked examples in order below the explanation for completed and unlocked Algebra 101 lessons.

**Read first:** PLAN.md (Lesson and reader), src/fixtures/data.ts, src/features/student/lessons/lesson-route.tsx

**Allowed implementation files:** src/features/student/lessons/lesson-route.tsx, src/features/student/lessons/lesson-route.test.tsx

**Acceptance checks:**

Run `npm test` and `npm run build`. From `/dev/student/outline`, open each available lesson and verify its worked examples match the fixture order and the simulated label remains visible. Open the locked lesson URL directly and verify that it shows its unlock criteria and return link without worked examples. In production preview, verify `/` renders the LMS shell and both simulated lesson URLs omit fixture content.

## OpenCode checkpoint

Changed paths:

- `src/features/student/lessons/lesson-route.tsx` — renders the fixture `worked_examples` in order (`<ol>` list) below the explanation for completed and unlocked modules, under a "Worked examples" heading; locked branch unchanged (simulated label, module title, unlock criteria, return link — no explanation, no worked examples); unknown module id keeps "Lesson not available" notice.
- `src/features/student/lessons/lesson-route.test.tsx` — added two worked-example tests: completed module lists the two fixture examples in fixture order, unlocked module lists the two fixture examples in fixture order; locked module test extended to assert no `list`/`listitem` and no locked-fixture worked-example text renders.

Verification:
- `npm test` (vitest run): PASS — `lesson-route.test.tsx` (7 tests) plus `course-outline-route.test.tsx` (5 tests) and `main.test.tsx` (1 test), 13 tests total, all passing. React Router future-flag warnings only.
- `npm run build` (tsc -b && vite build): PASS — dist asset bundles built; production bundle mounts no fixture routes.
- Browser smoke check (Vite dev server, port 5190): `/dev/student/outline` (Algebra 101 heading, Completed/Unlocked/Locked badges, "Open simulated lesson" links for the completed and unlocked modules, criteria for the locked module). Completed lesson `/dev/student/lessons/module_algebra_1` shows the simulated label, title "Linear equations — explanation", two explanation paragraphs, a "WORKED EXAMPLES" heading, and the two fixture examples in fixture order with a return link. Unlocked lesson `/dev/student/lessons/module_algebra_2` shows the simulated label, title "Systems of equations — explanation", two explanation paragraphs, a "WORKED EXAMPLES" heading, and the two fixture examples in fixture order with a return link. Locked lesson `/dev/student/lessons/module_algebra_3` (direct URL) shows the simulated label, module title "Graphing linear equations", `Unlock criteria: Complete module 2 and pass its quiz`, and a return link — no worked examples.
- Browser smoke check (production preview, port 4190): `/` renders the LMS shell heading; `/dev/student/lessons/module_algebra_1` and `/dev/student/lessons/module_algebra_2` render nothing (blank — routes not mounted).

Remaining action: Await Codex review of this checkpoint.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions

### Review — Accepted

> Accepted `handoff/007-assignment.md`. I reviewed both listed implementation files, the fixture data, and the routes from the app entry point. The source files are untracked, so Git could not establish which lines changed for this assignment.
>
> On the Mac, both TypeScript checks and all 13 Vitest tests passed using read-only invocations. In jsdom, I followed both lesson links from the outline and verified that the ordered examples matched the fixtures, appeared below the explanation, and retained the simulated label. The locked direct URL showed its unlock criteria and a working return link and contained no worked examples. The in-memory Vite build matched `dist` byte for byte. It rendered the LMS shell at `/` and omitted fixture content at both available lesson URLs.
>
> OpenCode separately recorded passing `npm test`, `npm run build`, and live development and production preview smoke checks. Chrome access was unavailable during my review, so the live browser results come from OpenCode.
