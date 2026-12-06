# LMS_AI · Shared API plan

This proposed HTTP contract covers both clients and the Linux backend. The web app uses the relative base `/api/v1` on its HTTPS origin. The native app calls the same host over the network. RAG runs behind the API. During implementation, publish the versioned OpenAPI export and derive both TypeScript clients from that artifact. Use the [security baseline](SECURITY.md) when implementing sessions, authorization, uploads and proctoring.

## Contract conventions

- Prefix routes with `/api/v1`. Use stable opaque IDs, ISO 8601 UTC timestamps, and cursor pagination for lists. Clients display times in the student's timezone.
- Authenticate students and administrators. Use secure HTTP-only cookies with CSRF protection for browser sessions and revocable tokens stored in the mobile OS keychain or keystore for the native app. Only server-side services call model, indexing, and scoring workers.
- Resolve access on every request. Enrollment, ownership, publication, module prerequisites, exam rules, and release dates also apply to search results, video transcripts, file downloads, and deep links.
- Return a structured error with `code`, `message`, and `request_id`. Keep stable codes for cases such as `module_locked`, `attempt_limit_reached`, and `revision_conflict`. Use 401 for expired authentication, 403 for denied actions, and 409 for conflicting state. Hide the existence of resources outside a caller's scope.
- Require an idempotency key on retriable commands that create jobs, attempts, or submissions. Scope the key to the user and action. Replays with the same body return the original result. Return a conflict if the same key is reused with different input.

## Client integration decisions

All route examples below are relative to the API base. Include the base exactly once. On sign-in and fresh installation, fetch the authenticated dashboard. It includes the learner’s enrolled path IDs, their current generation job and active revision IDs when present, and resumable assessment assignment/attempt IDs with effective deadlines. Returning clients refresh this snapshot after a network interruption or account switch. Resolve a stored path to its current job before polling, including after an administrator starts a replacement job.

**Browser sessions.** The planned web contract issues a session-bound CSRF token during session bootstrap and exposes a fresh token to the same-origin authenticated client on session restoration. Send it as `X-CSRF-Token` on cookie-authenticated mutations. Protect the login flow against cross-origin submissions using server-side origin checking. Rotate the token on session rotation. On expiry, reauthenticate and reload the resource before replaying an eligible operation.

**Native sessions.** Use the API-issued access token in the Authorization bearer header. The planned mobile contract uses `POST /sessions/refresh` with the device's refresh token. Rotate the refresh token on success, persist the replacement in OS secure storage, and serialize refresh per session. After an ambiguous refresh or expired/revoked credentials, require sign-in when the session cannot be recovered. Reauthorize pending actions under the original account before resuming.

**Proctored starts.** The assignment preview returns supported clients and preflight requirements. Include the current policy revision and a preflight acknowledgment in a proctored start request. The server checks platform support, required fields, current policy and eligibility before allocating an attempt. A failed or stale preflight returns 409 `preflight_required` with an allowed next action and uses zero attempts. A client report is an observation and cannot prove exam integrity.

**Replay and conflicts.** Reuse the original key and original payload after an uncertain response. After a confirmed revision conflict, fetch accepted answers and reconfirm edits. A changed payload is a new command and gets a new key. At expiry, all timely committed answers count, including those whose HTTP response never reached the student.

## Student workflow

| User action | Proposed HTTP contract | Client-visible result |
|---|---|---|
| Sign in and restore a session | `POST /sessions`, `GET /me`, `DELETE /sessions/current` | Identity, role, and authorized actions. |
| Choose a goal and course | `GET /catalog`, `POST /learning-paths` with course ID, goal, and starting level | Return 202 with a path and generation job ID. Apply the course's enrollment policy before granting access. |
| Follow generation | `GET /jobs/{id}`, `GET /learning-paths/{id}` | Show the authorized generation state and next action defined below. Follow a replacement job on the same path. Open a revision only after publication and a current access check. |
| View the outline and open a lesson | `GET /learning-paths/{id}/modules`, `GET /modules/{id}` | Outline entries include title, order, difficulty, state, and unlock conditions. Return lesson content, permitted source links, and videos for accessible modules. |
| Watch and search | `GET /modules/{id}/activities`, `GET /learning-paths/{id}/search?q=…` | Return approved videos with viewing guidance and optional timestamps. Search returns accessible excerpts, document version, and a page, section, or transcript timestamp. |
| Record progress | `PUT /activities/{id}/progress`, `PUT /modules/{id}/bookmark` | Accept permitted reading or viewing events and sync position. Server evaluates completion from required activities and qualifying scores. Return changed module states. |
| Submit an assignment | `POST /uploads`, then `POST /assignments/{id}/submissions` referencing completed upload IDs or entered text | Validate ownership, deadline, file readiness, and revision policy. Return the accepted submission ID, revision, and server timestamp as a receipt. |
| Take an assessment | `GET /assessment-assignments/{id}`, `POST /assessment-assignments/{id}/attempts`, `GET /attempts/{id}`, `PUT /attempts/{id}/responses/{item_id}`, `POST /attempts/{id}/submit` | Preview the effective conditions, eligibility or resume action. A started attempt returns state, deadline, saved responses and revisions. Release scores and explanations according to the pinned assignment policy. |
| See results and review | `GET /me/grades`, `GET /attempts/{id}/feedback` | Show released attempt scores, counting rule, course total, and targeted review activities linked to authorized materials. |
| Continue after completion | `GET /learning-paths/{id}/recommendations` | Return eligible catalog courses with reasons grounded in the student's goal and progress. Enrollment starts only when the student selects a course. |
| Check the dashboard | `GET /me/dashboard`, `GET /me/notifications` | Return next unlocked activity, deadlines, missing work, receipts, results, announcements, and review items. |

## Administrator operations

| Area | Proposed routes and responsibilities |
|---|---|
| Courses and enrollment | Manage `/admin/users`, `/admin/courses`, `/admin/sections`, and `/admin/enrollments`. Configure the AI teacher, approved references, course prerequisites, and completion criteria. |
| Upload and index | `POST /admin/courses/{id}/materials` registers an uploaded file and queues indexing. Inspect its version and job status. Provide replace, unpublish, and retry actions. Keep unpublished material out of student downloads and search. |
| Video library | Manage `/admin/courses/{id}/videos` with an approved YouTube URL or private upload, title, topics, and optional authorized transcript. Bind to activities with timestamp and required/optional settings. |
| Assessments and assignments | Manage question bank, reusable assessment versions, assessment assignments, written assignments, release settings, rubrics, accommodations, and section-specific attempts policies. Editing published content creates a new version. |
| Scoring and disputes | Enter rubric points, review calculation details, and record authorized corrections with reason and actor. Preserve original responses, inputs, and scores for audit. |
| Proctoring | Student endpoints create an authorized attempt-scoped session and receive deduplicated event batches. Admin endpoints expose a restricted timeline, student explanations, and review decisions. A flag alone never changes a grade. |
| Reports and communication | Query completion, bottlenecks, missing work, and question-level outcomes by course or section. Publish announcements to enrolled students. |

## Generation outcomes and recovery

On an accepted setup, return 202 with the stable `path_id` and `job_id`. An authorized `GET /jobs/{id}` returns 200 for every recorded state, including a blocked or failed job. Return `kind`, `state`, `updated_at`, optional `reason_code` and a role-appropriate `next_action`. For a generation job, include the path ID throughout and its newly published `revision_id` only in `ready`. Do not expose draft lesson text, hidden source titles, prompts, answer keys or validation traces to students. Source indexing readiness is a separate resource status.

| Generation job state | Meaning and next action |
| --- | --- |
| `queued` | Setup or an authorized recovery has committed. Show waiting status and poll with backoff. |
| `running` | The worker is retrieving, drafting or validating. A client can leave and resume using its path ID. |
| `ready` | The completed, validated revision and its publication record committed atomically. Fetch the current authorized outline. A historical successful job does not confer current access. |
| `needs_source` | An objective or answer lacks usable approved evidence. Return `insufficient_evidence` and show students that the course is waiting on material. An administrator can inspect affected objectives, add, correct or approve a source, and request a new run. |
| `needs_review` | Sources conflict, an item has an ambiguous key, or bounded validation attempts still yield invalid content. Return a reason such as `conflicting_evidence`, `ambiguous_key` or `validation_failed`. An administrator inspects the cited passages, resolves the issue and requests revalidation. |
| `failed` | A technical fault exhausted bounded retries. Return `generation_failed` and the available retry action. Keep setup and prior attempts recoverable. |

On authorized remediation, `POST /admin/learning-paths/{id}/generation-jobs` references the prior job, records changed inputs and returns a new job ID under the same path ID. Apply idempotency and reject a conflicting duplicate active run with 409. Polling and reconnecting never enqueue another run. The path summary returns `current_job_id` and a nullable `active_revision_id`. While a first build is unfinished, its outline remains unavailable. A previous published revision can remain available during a rebuild, subject to current source and access checks. For a known owned path awaiting initial publication, opening its modules returns 409 `path_not_ready` with the job reference.

For authorized lesson blocks, search results and released feedback, return a citation with a stable source version, a passage ID and a typed locator such as PDF page, DOCX heading/paragraph, or approved transcript time range. Return an authorized excerpt or content link appropriate for that learner. An empty search result returns 200 and an empty result list. For a known lesson or assessment temporarily withheld after source withdrawal, return 409 `content_under_review` for the unavailable action and a refresh action. Continue returning 404 for resources outside the actor's scope. Do not disclose a revoked passage through an error, manifest or cached redirect.

## Rules shared by all clients

1. **Unlocking.** For the proposed default, the next module opens once required activities are complete and the student has passed the current module quiz. The highest achieved passing attempt satisfies this prerequisite even if another attempt later counts toward the grade. Recompute and persist the unlock once under concurrency. Offline progress stays pending until the server confirms it.
2. **Assessment reuse.** The reusable assessment definition holds the questions. A section assignment holds its dates, grading and feedback policies. An attempt pins the version, effective rules, student accommodations, question selection, and order. Keep answers and explanations out of student payloads until authorized for release.
3. **Resume and retake.** Reopening an active attempt resumes it. Concurrent starts must resolve to at most one active attempt for that student and assignment. Starting a fresh attempt checks the window and remaining attempts in one transaction. The server returns the effective deadline including any accommodation and applicable closing time. At expiry, finalize the last answers committed by the server once. An explicitly authorized extension changes the effective deadline with an audit record.
4. **Autosave and submission.** Each save carries the expected revision of the item response. A successful save returns its new revision and the revision of the attempt's response set. Different items can save independently. A stale edit on the same item returns a conflict. Final submit supplies the observed response-set revision. If another device changed an answer, show the current state before finalizing. Final submission freezes accepted answers, computes objective scores, evaluates progression, and returns a durable receipt. Duplicate finalization, including a race with expiry, returns the canonical receipt.
5. **References and unlocking.** Course-level reference material may be available throughout the course. Material assigned exclusively to a locked module inherits that module's restrictions. Use these permissions when retrieving passages for lessons, remediation, and student search. Keep instructor-only keys out of the student index.
6. **Eligibility preview.** Return effective dates, duration, accommodation, permitted references, proctor requirements, attempt limits and usage, counting rule, required pass threshold, release policy, and any resumable attempt with each authorized assessment placement. Evaluate start/retake on the server at request time. A blocked prerequisite, closed window, exhausted allowance, or assessment withheld for review must not consume an attempt. Use server-provided conditions and the published settings for this placement. A class-level default applies only when compiling effective settings. A subsequent edit to the template cannot change a live attempt's pinned rules.

## Payload and failure examples

A successful answer save might return the following fields. Identifiers and timestamps are illustrative.

```json
{
  "attempt_id": "attempt_105",
  "item_id": "item_07",
  "response_revision": 3,
  "response_set_revision": 12,
  "saved_at": "2026-12-06T08:20:15Z"
}
```

Submit with the observed `response_set_revision` and an `Idempotency-Key` header. A finalized attempt returns `attempt_id`, `receipt_id`, `finalized_at`, and `finalization_reason` such as `student_submit` or `deadline_elapsed`. A receipt confirms finalization immediately, including when feedback is scheduled for later. Expose score and explanation fields only when the applicable release rules allow them.

| Event | Contract | Expected client behavior |
|---|---|---|
| Access was revoked | 403 for a known, previously accessible action or 404 for an out-of-scope object. | Evict protected views and refresh the authorized manifest. |
| Answer changed on another device | 409 with `revision_conflict` and the current revision. | Fetch the affected item, preserve the local draft, and let the student resolve the difference. |
| Save arrives after deadline | Return `attempt_closed` and an authorized attempt reference. | Fetch the final receipt and identify changes that never received acknowledgment. |
| Connection drops after a create or submit | Replaying the original command returns its accepted result after reauthorization. | Reuse the same key and payload. After app restart, fetch the active attempt or last receipt before starting another action. |
| Generation worker temporarily unavailable | Keep accepted work queued or retry transient work within the job budget. Surface `failed` when the technical retry budget is exhausted. | Keep the original path ID, back off polling, and show its last confirmed state. |

## Mobile sync, files, and notifications

| Purpose | Proposed endpoints | Guarantees |
|---|---|---|
| Offline reading | `GET /me/download-manifest`, `GET /materials/{version_id}/content` | Return the full current set of authorized downloadable reading versions or scoped excerpts, their checksums, and the account-scoped manifest revision. Exclude withheld derivatives, locked fragments, protected assessment material and restricted originals. At successful full sync, purge managed entries absent from the manifest and replace changed files after verifying checksums. An interrupted fetch or failed sync cannot stand in for a complete manifest. Enforce current access again on download. Offline copies reflect the last successful sync. |
| Attachments | `POST /uploads`, `GET /uploads/{id}`, `GET /assignments/{id}/submissions` | Return an upload ID, readiness, byte size, and file type. Only an accepted submission referencing ready attachments receives a dated receipt. An interrupted upload can restart independently of submission. |
| Notifications | `PUT /me/devices/{installation_id}`, `DELETE /me/devices/{installation_id}`, `PUT /me/notification-preferences` | Bind a push registration to the authenticated account, refresh it when the token rotates, and revoke on logout. A notification opens a route that rechecks access. |
| Review of proctoring events | `POST /attempts/{id}/proctor-events`, `POST /attempts/{id}/explanations`, `GET /admin/proctor-cases/{id}` | Scope events to the attempt and deduplicate by session and event ID. Preserve device event time and server receipt time. Keep recording failure separate from answer-save failure. |

## Contract evolution and compatibility

Treat these routes as a planning baseline. Once implemented, the versioned OpenAPI export owns exact field definitions. Make additive fields optional for older clients, keep stable error codes, and provide a fallback display for unfamiliar enum values. Introduce incompatible wire changes through a new version and a migration period long enough for the supported mobile releases. Check the exported schema and both generated clients in CI.

Use a small shared fixture set from implementation onward. Include two students and sections, a multi-page source, a disabled reference, one timed assignment, one released quiz, and an attempt already submitted. Contract checks must exercise access, lifecycle, retry semantics, and released versus unreleased data through the normal API.

## End-to-end release checks

- Upload a small source document. Follow it from processing to ready, generate a learning path, and open the cited page from an unlocked lesson on both clients.
- Withhold evidence for a required objective, then add it and repeat on the same path. Verify `needs_source`, a single replacement job and `ready` only after successful publication. Repeat with conflicting evidence to verify `needs_review` and a technical outage to verify `failed` after bounded retries. Confirm student responses reveal no administrator-only source details.
- Withdraw a supporting source after publication and sync both clients. Verify search, dependent lessons, assessment starts, released feedback and downloads obey current restrictions. Verify an existing receipt and previously accepted answers remain intact.
- Enroll two students with different goals. Verify that each receives their own path and progress, and that a guessed module ID or cached search link cannot reveal a locked lesson.
- Fail a quiz and verify the next module stays locked. Pass a permitted retake on a phone, reopen the path on the web, and verify one new unlock, both attempts, and the configured grade.
- Interrupt an answer save and final submission, then reconnect from another device. Verify the saved revision, server-enforced deadline, one final receipt, and one score.
- Reuse an exam across two sections with different windows. Update its questions and verify completed attempts retain their original version. Check explanation visibility before and after release.
- Complete a course and verify recommendations explain their fit. Confirm enrollment in a recommended course requires a student action.
