---
name: lms-ui-ux
description: Design or review LMS UI and UX for navigation, readable labels, accessibility, and actionable screen states.
---

# Ui ux

Lead with the user’s current task and use course, module, source, or assessment titles in headings, links, and breadcrumbs. For example, use **Open Fractions practice** and **Attempt 2** as visible labels. Keep the server-provided identifiers in data and route parameters. When a route needs a human-readable slug, use one supported by the contract and preserve stable identity, authorization, and existing deep links. Use a neutral label such as **Course unavailable** when a title is unavailable to the caller.

Pair statuses with a clear next action where one exists. For example, show **Waiting for instructor review** while a generation job is held, and offer **Back to course outline** when a module becomes inaccessible. Use confirmed server outcomes for grades, progress, and receipts.

Use Tailwind utilities for responsive layout, visible focus, and state styling. Keep semantic HTML and status text as the basis for accessibility.

Review the screen at mobile and desktop widths, with keyboard navigation and visible focus. Check accessible names, status announcements, and the applicable loading, empty, denied, and retry states.

## Detailed guidance

Read [the playbook](references/experience-playbook.md) for labels, screen states, and learner and administrator examples.
