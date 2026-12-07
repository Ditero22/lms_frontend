# LMS interaction design

Start with the person's immediate objective, the information they need to act, and the decision they can make next. Give each page a descriptive title, a logical heading order, and a clear primary action. Place deadlines, attempt limits, prerequisites, or affected audiences beside the action they govern.

## Identity, wording, and navigation

| Situation | Visible example | Data behind it |
|---|---|---|
| Open a module | **Fractions practice** | Authorized title and module ID |
| Resume an assessment | **Resume Fractions quiz** | Assessment title and active attempt ID |
| Review earlier results | **Attempt 2 · December 6** | Attempt number and date from the record, with ID for navigation |
| Distinguish duplicate course titles | **Algebra I · Section B** | Authorized course and section labels |
| Find a receipt | **Submitted December 6 at 4:20 PM** | Server acceptance time and durable receipt ID |

Use the learner's timezone and make it explicit where deadlines or receipts can be ambiguous. Display request or receipt references in labeled support details when useful. Use neutral copy for missing titles and unauthorized resources. Keep access checks on bookmarked and copied links. If slugs are supported, treat them as readable route text and preserve stable lookup, collision handling, and existing links.

## Design the states before composing the screen

- **Loading.** Keep stable labels and context. Reserve skeletons for predictable layout and use status text for meaningful waits.
- **Empty.** Explain the state and offer a next action when the user has one. Distinguish no records from no results under the current filter.
- **Pending.** Say what is in progress, such as **Uploading assignment** or **Submitting assignment**. Show an accepted receipt after server acknowledgment.
- **Denied or withdrawn.** Remove private content and give an authorized return destination. Show a prerequisite for a known locked module only when the caller is allowed to see it.
- **Conflict or offline.** Preserve editable input when safe. Identify what was last saved and offer a recovery action that matches the contract.
- **Success.** State the outcome with the affected title and any next action. Preserve the distinction between a submitted assessment and released feedback.

## Worked examples

**Learner resumes on a phone.** Put **Resume Fractions quiz** above secondary dashboard links. Show the effective deadline and any required conditions. On entry, return to the authorized attempt and show saved answers separately from pending edits. For final confirmation, show the unanswered count and the status of outstanding saves. Announce meaningful updates without moving focus away from the answer fields.

**Administrator publishes an update.** Show the course title, affected section, and current and target versions. Use **Publish revision** for the action and display the server-confirmed result. If review is required, keep the held job visible and offer the permitted recovery action.

## Review checklist

- Read headings and controls out of context. Replace raw IDs, ambiguous verbs, and technical status codes with meaningful labels.
- Check keyboard order, visible focus, a screen reader smoke test for dynamic states, text contrast, large text and narrow viewport reflow.
- Follow the happy path and at least one real recovery path per changed workflow. Verify that focus and drafts survive validation errors.
- Confirm role-specific actions, locked and withdrawn routes, and the distinction between simulated and server-confirmed outcomes.
