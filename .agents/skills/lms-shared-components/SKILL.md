---
name: lms-shared-components
description: Build or review reusable LMS components and shared UI primitives before composing feature screens.
---

# Shared components

Check shared UI in `src/components` and existing Tailwind theme tokens before adding a component. Keep utility classes with the component and reuse common variants through its props. Reuse an existing primitive where it fits. If the task needs a generally reusable control or layout primitive, implement its shared API first and compose it into the feature. Keep workflow-specific composition within its feature until a shared interface is clear.

For example, put an accessible dialog shell and its focus behavior in shared UI. Keep a submission dialog’s unanswered count, save state, and API calls in the assessment feature. Pass content and event callbacks into the shell. Use variants for established visual differences and composition for different content.

Exercise the component through its first actual screen. Check keyboard behavior, focus, responsive layout, and the states exposed by its props. When changing an existing component, check its current callers for regressions.

## Detailed guidance

Read [the playbook](references/component-design.md) for shared-first decisions, component contracts, and safe adoption.
