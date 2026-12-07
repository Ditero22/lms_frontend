---
name: lms-motion
description: Design or review accessible motion and animations in LMS browser screens, including transitions and progress feedback.
---

# Motion

Use motion to explain a state change or preserve context. Keep routine transitions brief and reuse existing style tokens. Use Tailwind transition, transform, and opacity utilities for simple motion. Use motion variants to respect reduced-motion preferences. Consider an animation library when a concrete interaction needs coordination beyond the existing utilities.

Prefer opacity and transform for visual movement. Keep the interface operable during transitions and ensure focus reaches the active dialog or route even when animations are skipped. Honor `prefers-reduced-motion` with static or immediate equivalents. Avoid replaying entrance animations on every query refresh.

Keep save, submission, generation, and deadline states legible without movement. Show a label such as **Saving answer** or **Waiting for course materials**, and announce important state changes where appropriate. Use a percentage when real progress is available.

Check the interaction with keyboard navigation, reduced motion, and a narrow viewport. For example, closing an animated dialog should restore focus to its trigger even with reduced motion enabled.

## Detailed guidance

Read [the playbook](references/interaction-playbook.md) for motion choices, examples, and browser checks.
