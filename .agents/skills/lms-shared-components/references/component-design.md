# Shared-first component design

Begin by searching the current shared area and nearby features for the same interaction. Review existing tokens and native HTML behavior. Establish which part of the requested screen can be used across workflows before wiring the view.

| Need | Placement |
|---|---|
| Generic interaction such as a dialog, field label, status message, or button | Shared UI in `src/components` |
| Repeated color, spacing, typography, or motion value | Shared Tailwind theme when the value recurs across components |
| Quiz prompt, publishing rules, or session-specific behavior | Owning feature or session layer |
| Two screens with similar markup and different workflow rules | Share the underlying primitive and compose each screen separately |

## Component contract

- Keep required props narrow and named for intent. Use callbacks for UI events and allow composition through children or explicit regions. Preserve native semantics and forward attributes when useful.
- Decide which behavior the component owns. For example, the shared dialog owns modality and focus behavior. Its caller owns open state, copy, mutation, and workflow outcomes.
- Use complete Tailwind class names in variant maps so the build can detect them. For example, map a pending tone to a literal class string and select it by key.
- Use actual variants from the current app. Introduce options when a caller needs a documented variation. If props mention several feature concepts, extract a smaller primitive.
- Keep the source of truth for controlled values in the caller. Preserve disabled, pending, read-only, validation, keyboard, and focus behavior wherever relevant.

## Worked example — assessment and publishing confirmations

Define a dialog shell with a title, content, actions, dismissal policy, and focus behavior. Use it in a quiz confirmation that renders unanswered counts and current save status. Use the same shell in a publication confirmation that renders the affected course, audience, and revision. Each feature decides whether to disable its action, what data to send, and when to show the server-confirmed outcome. Share a button or status component when its own semantics are common.

## Adoption checklist

1. Check the primitive's current callers, visible variants, focus behavior, and supported props before changing it.
2. Implement or extend the shared primitive for a concrete use case, then compose it through the first real route.
3. Verify accessible names, keyboard behavior, loading, failure, long text, and narrow layout where applicable.
4. Test the actual interaction and existing callers affected by the change. Add a focused regression test when an existing test misses an important shared behavior.
