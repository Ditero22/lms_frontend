# 008 — Show required activities in simulated Algebra lessons

**Status:** Ready

## Assignment from Codex

**Outcome:** Display the existing required activity titles and fixture statuses in lesson order below the worked examples for completed and unlocked Algebra 101 modules.

**Read first:** PLAN.md (Lesson and reader), src/fixtures/data.ts, src/features/student/lessons/lesson-route.tsx

**Allowed implementation files:** src/features/student/lessons/lesson-route.tsx, src/features/student/lessons/lesson-route.test.tsx

**Acceptance checks:**

Run `npm test` and `npm run build`. Open both available lessons from `/dev/student/outline` and verify the activity titles and statuses match the fixtures in lesson order, below the worked examples. Confirm the simulated label is visible and the locked direct URL shows its unlock criteria and return link with no activities. In production preview, verify `/` shows the LMS shell and both available lesson URLs omit fixture activities.

## OpenCode checkpoint

Record changed paths, verification, and the next step.

## Questions for Codex

Start each question on its own line as `**Q1**: Question text`.

## Codex decisions
