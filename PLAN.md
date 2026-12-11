# AI EduDtro web delivery

The [workspace implementation plan](../IMPLEMENTATION_PLAN.md) owns product scope. This checkout implements the web experience with React, TypeScript, Vite and Tailwind. The [workflow](docs/WORKFLOW.md) and [component map](docs/ARCHITECTURE.md) are the local references for a standalone checkout.

## Design contract

Keep Home, Learn, Practice, Classroom and About in the workspace header. Place related secondary destinations in Profile. My learnings sits directly above Sign out in the profile menu and includes Courses, Study sets, Progress and Daily challenges. Course context starts after selection. Preserve Learn > Overview as one page with the existing order of title, progress, resume action, introduction, expandable modules and final. Use the original green AI EduDtro identity. The catalog uses horizontal shelves and searchable titles. Home hosts the robot.

Place course assessment progress beside the question on desktop and above it on phones. Keep the daily challenge calendar beside the activity on desktop. On phones, use one course menu and stack the calendar below the challenge. Use readable course and topic names, visible selected states, text alongside status color and skeletons for asynchronous regions.

## Verification

Exercise published enrollment and custom-course compatibility, course and classroom deep links, keyboard navigation, saved progress, module locks, one-item assessments, theme changes and account boundaries. Check the [verification guide](../TESTING.md) and record results in [implementation progress](../IMPLEMENTATION_PROGRESS.md). The numbered fixture handoffs are historical.
