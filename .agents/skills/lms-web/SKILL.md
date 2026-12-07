---
name: lms-web
description: Build or review LMS_AI browser features for student learning and the administrator console, including web assessments and proctoring.
---

# LMS web

Treat the directory containing the component plan as the project root. Locate the screen and its acceptance criteria in the [web plan](../../../PLAN.md). Use the API contract for authorization, session behavior, and state transitions. Use the technology stack and installed manifests to find the project's browser tooling.

Style screens with Tailwind utilities and shared components. Keep the Tailwind entry and theme setup centralized.

Use the local [project instructions](../../../AGENTS.md), [workflow](../../../docs/WORKFLOW.md), [API contract](../../../docs/API.md), and [stack](../../../docs/TECH_STACK.md). Check generated client types and the implemented API response before wiring a screen. Use documented defaults for presentation, such as the local display timezone. Show a pending or unavailable state where the server has yet to confirm access, grades, or feedback release. If a needed field is missing, trace it to the API contract and record any required contract change there.

Render AI teaching from the returned lesson, approved videos, and versioned citation anchors. When a source becomes inaccessible, show its current access state and offer a return to the outline. Test the actual citation against a known source page when changing the reader.

Use fixtures for the planned contract until the backend release supplies a versioned schema. Then pin that artifact locally and generate client types from it. Use the [production verification skill](../lms-web-release/SKILL.md) when preparing a release.

- For a student action, identify the authoritative response and the states between click and confirmation. For generation, retain the job ID across navigation. For locked modules and stale deep links, render the reason or refreshed outline. Open authorized citations at the supplied locator. Course recommendations enroll a student only after selection.
- For exam changes, distinguish pending edits, acknowledged saves, and submitted receipts. Read deadline, revision, and release state from the API. After a timeout, reconcile the attempt before retrying with its original operation ID. Reopening resumes the active attempt. A retake creates a new one.
- For an administrator action, surface the affected section, material version, assessment policy, or review case. A failed indexing job should offer its recovery action. For proctoring, show permissions before the timer starts, preserve ongoing answer saves, and route events to human review.
- Exercise the changed screen through its actual route with the appropriate role. Check keyboard access, narrow layout, loading, denied access, and the relevant recovery state. For assessment changes, simulate a dropped response and verify the same receipt after refresh. For restricted data, check a stale link after an account switch. Use existing web typecheck and test commands where available.
