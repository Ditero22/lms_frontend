---
name: lms-icons
description: Choose, build, or review accessible icons and icon buttons for LMS navigation, controls, and statuses.
---

# Icons in the LMS interface

Use icons from a consistent set for interface actions, navigation, and statuses. Use a book icon beside **Course outline**, a lock beside **Locked**, and an appropriate alert icon beside a recovery message. Keep emoji out of application-authored controls, headings, status labels, and decorative UI. Preserve emoji in learner submissions, course titles, and other authored content when they are part of the content.

## Choose and apply icons

- Check shared components and installed dependencies first. Reuse the existing icon set and established size, stroke, alignment, and color conventions. If the app needs a set and one is absent, choose one for the feature and import only the icons used. Keep common icon button behavior in the shared component area.
- Pair icons with visible text for important actions, unfamiliar symbols, and status messages. Use Tailwind for sizing, color, spacing, and focus. Keep disabled and active states understandable through semantics and text as well as color.
- Hide decorative icons from assistive technology when adjacent text conveys the same meaning. Give icon-only buttons and links a purpose-specific accessible name such as **Close citation viewer**. Keep native button or link semantics and visible keyboard focus. Use tooltips as supplemental help.
- Keep placement consistent across repeated actions. A lock icon does not explain a prerequisite by itself. Display the authorized reason, such as **Complete Fractions practice to unlock**, wherever the learner needs it.

## Review checklist

- Check compact and wide layouts for clipping, alignment, and tap targets.
- Tab through controls and confirm an icon-only control is announced by its purpose.
- Verify that important actions and statuses remain clear without relying on color or glyph recognition.
- Check that the rendered interface uses the shared icon set and preserves user-authored text.
