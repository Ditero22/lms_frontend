---
name: lms-3d
description: Design, implement, or review 3D illustrations, interactive models, and spatial learning visuals in the LMS web app.
---

# 3D in the LMS

Use 3D when depth, rotation, or spatial relationships help explain the subject. Identify what a learner needs to see or manipulate before choosing how to render it.

| Need | Approach |
|---|---|
| Fixed decorative depth or a static illustration | Use an existing image or simple Tailwind transforms. Give meaningful illustrations an appropriate text alternative. |
| Compare a few fixed viewpoints | Use labeled images or diagrams and ordinary HTML controls. |
| Manipulate a model, rotate a specimen, or inspect geometry | Reuse an existing viewer when available. Add a renderer only when the interaction requires it. |

## Build the interaction

1. Put the explanation, controls, and status in semantic HTML around the viewer. Use Tailwind for layout, focus states, and the fallback. Provide keyboard-accessible controls for essential interactions such as reset, rotate, and zoom. Keep touch targets usable and leave the page scrollable.
2. Provide a static view or equivalent text explanation that covers the learning objective when the renderer is unavailable, loading fails, or the learner prefers a simpler view. Offer an authorized retry when appropriate. The lesson should remain usable while the viewer loads.
3. Start at a predictable camera angle. Honor reduced motion with a stationary view and immediate controls. Make any optional auto-rotation user-controlled. Apply the [motion skill](../lms-motion/SKILL.md) to transitions and feedback.
4. Load the interactive renderer and model assets where needed. Start with bounded texture size and model detail. Render on demand when the scene is static. Pause work off-screen and dispose of render loops, event listeners, textures, and model resources on exit.
5. Keep lesson-specific camera settings and assets in the lesson feature. Put a generic viewer shell in shared components when it has a reusable interface. Use authorized sources for protected assets and preserve source access rules and citation locators.

## Example and verification

For a geometry lesson, let learners rotate a solid, reset it, and compare labeled views. Provide those same labeled views and an explanation as a fallback. Confirm the viewer works at narrow and wide widths, with keyboard and touch, under reduced motion, and when WebGL is unavailable or the asset fails. Navigate away and back to check cleanup. If a renderer is introduced, verify the production build and inspect the effect on loading and interaction.
