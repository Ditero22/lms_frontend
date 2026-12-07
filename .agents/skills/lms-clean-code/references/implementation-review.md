# Maintainable implementation and review

Read the closest route, feature, API integration, and existing tests before editing. Trace inputs, local drafts, server responses, and side effects. Make the smallest change that handles the requested behavior and its relevant failure paths. Review the resulting code from the perspective of the next maintainer.

| Decision | Start with | Extract or extend when |
|---|---|---|
| Derived UI state | A clear expression from the authoritative snapshot | A named pure function clarifies a rule or several callers need the same result |
| Screen-local behavior | A component or feature-local hook when it improves the screen | More than one caller needs the same behavior or the hook expresses a coherent responsibility |
| UI reuse | Existing primitives and composition | A real shared behavior has a stable contract |
| Type model | Generated API types and named feature types when needed | The UI has states with different required fields or needs a deliberate adaptation boundary |
| New dependency | Current stack or platform primitives | A concrete correctness, accessibility, or maintenance advantage justifies the cost |

## Worked examples

- **Save indicator.** Represent the local answer draft, last acknowledged response, and in-flight save explicitly. Derive the displayed status. Avoid parallel booleans that can imply both saved and saving for the same draft. Keep the older acknowledgment from replacing a newer edit.
- **Attempt errors.** Map known outcomes such as a revision conflict or closed attempt to their recovery paths at the feature boundary. Use the existing structured error shape. Preserve a usable fallback for unknown errors and retain support details where appropriate.
- **Detail pages.** Compose a shared dialog and button into the feature before extracting a generic detail-page engine. Keep route data loading and workflow policy readable at their entry points. Add a shared helper for a repeated, stable rule when it improves the callers.

## Review checklist

- Follow the normal entry point and confirm the code handles supported existing data.
- Use domain names for values, predicates, and callbacks. Keep comments for constraints a reader cannot infer from the code, such as why a replay preserves its original payload.
- Check for duplicated state, circular dependencies, wrapper layers, and abstractions with speculative callers. Remove dead code and unused exports introduced by the change.
- For async operations, inspect slow and overlapping responses, partial failure, retry and cleanup where applicable. Keep paid or irreversible actions tied to their authorized trigger.
- Run existing checks that exercise the affected behavior. Use typecheck and relevant interaction tests for application changes. Add a regression test when a meaningful edge is otherwise unprotected.
