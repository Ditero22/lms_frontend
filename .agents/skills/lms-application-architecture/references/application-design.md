# Application design and boundary review

Treat [the plan](../../../../PLAN.md) as the component plan and the [API document](../../../../docs/API.md) as the design contract. Check the pinned backend schema when integrating a release. Record mismatches as integration issues and keep fixture measurements labeled simulated.

## Boundary map

| Area | Owns | Dependency direction |
|---|---|---|
| Application entry and routes | Providers, route composition, session restoration, return navigation | Composes shared facilities and student/admin features |
| Authentication and session | Identity restoration, session lifecycle, CSRF integration, cleanup | Uses API transport and coordinates private state cleanup |
| Feature | Use-case orchestration, screen states, scoped query and mutation policies | Uses shared UI, relevant API types, and session context |
| Shared UI and styles | Reusable presentation, accessibility behavior, Tailwind theme tokens and the global Tailwind entry | Uses platform and other shared UI |
| API integration | Typed transport, generated bindings, structured failures | Depends on contract and transport, with no feature rendering |
| Linux backend | Authorization, enrollment, generation, scoring, receipts, module unlocking | Serves authoritative state and validates every operation |

Use query cache for remote snapshots, URL state for shareable navigation and filters, and component or feature state for UI interactions and drafts. Scope private cache entries by identity and resource. Cancel obsolete fetches and clear private state on logout or account changes. Verify late responses cannot repopulate a cleared view. Handle mutations from a single owner per workflow and express dependencies through targeted invalidation.

## Worked walkthrough — resume, save, submit, refresh

1. **Route and session.** Enter from a dashboard action or a deep link. Resolve the browser identity, establish authorized access, and load the existing attempt. Use the effective server deadline, saved question order, and pinned assessment rules. Refresh relevant data on resume or reconnect.
2. **Feature and API.** Keep the unsaved draft and its save status in the assessment workflow. Send the expected item revision with each save. On acknowledgment, reconcile the saved answer and returned revisions without clearing a newer draft. Distinct items can save independently. Handle concurrent acknowledgments so finalization uses the current response-set revision.
3. **Conflict.** If the same item changed elsewhere, fetch the accepted version, retain the local draft, and let the learner resolve the difference. Offer final confirmation using the reconciled state.
4. **Finalize.** Submit with the observed response-set revision and a stable idempotency key. With an uncertain response, retrieve the authoritative outcome. Replay only after reauthorization with the same key and payload when eligible. After confirmed conflict, reload and reconfirm. At expiry, recover the canonical server result.
5. **Refresh.** Display the receipt after acceptance. Refresh the attempt, dashboard, outline, and gradebook as applicable. Show scores and feedback when released and the next module when authorized. Use the returned state to determine navigation.

## Worked walkthrough — publish reference material

Keep upload, indexing, review, and publication as separate states in the library feature. A completed upload supplies the object being indexed. A successful index supplies reviewable material. A publication response establishes the authorized version. Recheck affected learners' manifests and private readers on withdrawal or version changes. Preserve the link between a citation and its authorized source version and locator.

## Review checklist

- Name the feature entry point, minimum useful slice, state owners, API dependencies, and impacted roles.
- Trace direct URL, refresh, account switch, slow network, retry, and one concurrency or revision edge where applicable.
- Verify the Vite proxy and one-origin HTTPS production model when changing transport or deployment. Keep browser calls relative to the API base.
- Record the verified schema version or digest when using a release artifact. State which checks used fixtures and which exercised a real backend. For deployment and security verification use the [release skill](../../lms-web-release/SKILL.md).
