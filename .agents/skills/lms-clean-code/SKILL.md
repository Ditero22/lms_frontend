---
name: lms-clean-code
description: Implement or review LMS React and TypeScript changes for readability, proportionate design, and maintainability.
---

# Clean code

Start at the current entry point and make the smallest complete change that handles the documented workflow. Use names that communicate intent, such as `activeAttempt`, `savedAnswerRevision`, and `canPublishSource`. Derive display state from authoritative inputs when possible and keep local state for actual drafts and interactions.

Use Tailwind utility classes for styling. Move recurring UI behavior and styling into the appropriate shared component. Keep class variants statically detectable by writing complete class names.

Use an existing abstraction when it fits. Extract a helper when it clarifies an invariant or handles a repeated rule. Prefer ordinary React components, typed functions, and shared UI composition for current requirements. Introduce dependencies, wrappers, or new extension points when a concrete use case justifies their cost.

For submissions, preserve existing handling of retries, conflicts, and accepted receipts. For other changes, check affected callers, older supported data shapes, and relevant failure states. Run the existing checks that cover the change and add a targeted regression test when an important case lacks coverage.

## Detailed guidance

Read [the playbook](references/implementation-review.md) for implementation decisions, concrete refactors, and review criteria.
