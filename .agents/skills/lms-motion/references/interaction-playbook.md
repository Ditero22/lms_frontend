# Motion and interaction feedback

| Interaction | Default | Reduced-motion behavior |
|---|---|---|
| Hover, press, focus | Immediate focus indication and subtle visual state changes | Keep focus and state styling visible |
| Menu or dialog | Short opacity transition with synchronous keyboard and focus behavior | Display or dismiss immediately |
| Disclosure | Keep the trigger and content in reading order. Animate only when movement clarifies the relationship | Expand or collapse immediately |
| Loading or generation | Persistent status text. Show determinate progress only when reported | Use the same text with a static indicator |
| Save failure, timing warning, or revoked access | Update controls and status immediately | Use the same immediate feedback |
| Route navigation | Preserve scroll or move focus according to the route's purpose | Apply the same navigation behavior |

Start around 120–200 ms for routine transitions if the project has no motion tokens. Treat this as a starting point and test the interaction. Animate explicit properties with utilities such as `transition-opacity duration-150 motion-reduce:transition-none`. Apply decorative movement through `motion-safe:` and keep focus styles active regardless of the motion preference. Avoid full-page entrance effects, repeated flashes, continuous decorative motion on study screens, and movement that disrupts reading or measuring time. Use browser performance tooling when animation causes visible jank.

## Worked examples

- **Answer autosave.** Keep the input responsive and focus stable. Show **Saving answer** followed by **Answer saved** only after acknowledgment. Reserve space for both states. If a save fails, keep the draft in view and expose the recovery action. Avoid announcing every successful keystroke-triggered save. Announce the failure where the student can act on it.
- **Submission dialog.** Put focus on a sensible control when it opens. Keep focus inside while modal, honor Escape when dismissal is available, and restore focus to the opener when it closes. A pending submission stays pending even if the dialog exits. If the trigger disappears after success, move focus to the receipt heading. Verify all paths with motion disabled.
- **Generation progress.** Keep the dashboard usable while the job runs. A refresh with the same status should preserve the current presentation. When the server reports a review hold, switch to explanatory text and the authorized next action.

## Review checklist

- Toggle the OS reduced-motion setting and check that content and controls remain available immediately.
- Test keyboard-only open, close, and rapid toggle. Exercise pointer and touch at a narrow width.
- Trigger a slow response, an error, state changes in quick succession, and navigation during an animation. Verify that no action relies on an animation completion event.
- Check that indicators communicate meaning through text or semantics. Check that timers, errors, and feedback remain readable at large text sizes.
