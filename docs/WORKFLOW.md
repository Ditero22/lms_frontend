# LMS_AI application workflow

This is the product workflow for the planned pilot. The web and mobile clients follow one learning path stored on the Linux server. The administrator uses the web console. The AI teacher prepares course content, and the backend controls publication, access, assessment attempts, grades, and progression.

```mermaid
flowchart TD
    A[Admin prepares course and approved sources] --> B[Student chooses goal, course and starting level]
    B --> C[Worker retrieves evidence and drafts path]
    C --> D{Evidence and assessment checks pass?}
    D -->|Missing or disputed evidence| E[Admin resolves flagged objective]
    E --> C
    D -->|Yes| F[Publish path and open first module]
    F --> G[Read, watch and complete required activities]
    G --> H[Take module quiz]
    H --> I{Module requirements met?}
    I -->|No| J[Show remaining work or eligible retake]
    J --> G
    I -->|Yes| K{More modules?}
    K -->|Yes| L[Unlock next module]
    L --> G
    K -->|No| M[Finish any remaining final assessment or required work]
    M -->|Server confirms all requirements| N[Record completion and recommend eligible courses]
    N --> O[Student chooses next enrollment]
```

## From course setup to completion

| Step | Actor and action | Result and recovery |
|---|---|---|
| 1. Prepare a course | An administrator defines the course, enrollment eligibility, prerequisites, objectives and assessment settings. They upload approved references and optionally add approved videos. | Every accepted upload automatically queues indexing. Extraction retains page, heading, or timestamp references. The admin can inspect indexing failures, replace an unreadable file, and publish an indexed version. Publication makes it available within its assigned scope. |
| 2. Choose a learning path | A signed-in student selects an eligible course, enters a goal and chooses a starting level. | The backend saves the selections and assigns a path ID. Reopening setup after a timeout resumes the accepted request. The dashboard can display progress while the student uses other parts of the app. |
| 3. Generate learning materials | The backend gives the AI teacher approved, versioned passages and eligible video IDs. The teacher drafts increasingly difficult modules, activities and source-linked quizzes. | The backend validates the full revision before publication. Unresolved objectives enter the recovery paths below. The student can return later using the same path ID. |
| 4. Study a module | The student sees the full outline, opens the first available module, reads lessons, follows source citations, and watches assigned videos. | Later module titles and unlock criteria are visible. Access checks cover lesson bodies, search results, video transcripts, deep links and downloads. Course-wide references may be available from the beginning. |
| 5. Complete activities | A student submits required reading or viewing progress and, when assigned, text, documents or photos. | Activity rules determine completion. File upload and assignment submission are distinct actions. An accepted submission gets a receipt. Graded written work goes to an administrator for rubric entry. |
| 6. Take a quiz or exam | The app displays the effective deadline, permitted resources, retakes and feedback policy. A required proctored exam begins after device eligibility and camera preflight. | The backend resumes an active attempt or creates a new eligible one. It saves individual answers, handles concurrent edits, and computes the objective score from the pinned rules. The client displays a submission receipt even when feedback is delayed. |
| 7. Review, retake and advance | After a missed objective, the learner sees eligible review material and may start a permitted retake. | A qualifying pass plus required activities unlocks the next module on both devices. Running out of permitted attempts leaves the requirement visible and offers the configured administrator route for an extension or review. |
| 8. Finish and choose what comes next | After every required module and final assessment is complete, the server records completion. | The server filters the actual catalog by prerequisites and enrollment rules. The teacher can explain a returned course using its catalog description, the learner's goal and recorded progress. An empty eligible list shows a completion screen with no recommendation. Only the student's selection starts the next enrollment. |

## How the AI teacher handles uncertain material

| Situation | Publication decision | What happens next |
|---|---|---|
| Approved evidence directly supports an explanation or uniquely determines the keyed answer | Store the source version, passage and locator with the generated item. For a calculated example, also store the inputs, rule and verified result. Publish the validated revision when every required item passes. | The student can open an authorized source from the lesson. Answer explanations respect the assessment release policy. |
| A required objective has no usable approved evidence | Hold the revision in `needs_source`. | Show the administrator the objective and missing evidence. The student sees that course preparation is waiting for material. After adding or approving an appropriate source, the administrator starts revalidation on the same path. |
| A citation resolves but the passage is about a different claim, the sources disagree, or several answers could be correct | Keep the draft private. Attempt a bounded repair using approved evidence. If semantic support remains uncertain, use `needs_review`. | Show the disputed claim, candidate answer and supporting passages to the reviewer. They can correct the item, choose the authoritative source, or remove an optional item. A required objective still needs a supported activity. |
| A video has a catalog entry but no approved transcript or verified chapter marker | The teacher may select the catalog item using its approved description. Only offer verified timestamps and transcript claims. | Use the full approved link when a timestamp is unavailable. If no suitable optional video exists, continue the supported text lesson. An unavailable required video needs an approved alternative or an administrator policy change. |
| A published source is withdrawn or replaced | Recheck authorization on reads and revalidate affected derived material. Replacing an active source stages a new version. Withdrawal immediately hides affected online content. | Keep attempt history and receipts with controlled reviewer access. Reconcile offline copies at the next successful device sync. Rebuild affected learning content from valid evidence. |
| A model or worker is unavailable | Queue a bounded retry and record an operational failure if exhausted. | Keep confirmed answers and existing accessible lessons available. An authorized retry can recover the same path. The API contract defines job IDs, states and transitions. |

An exact citation match proves location. For automatic publication, the validator must also be able to verify support, such as an exact source fact placed into an approved question template or a calculation reproduced from supported inputs. Open-ended explanations whose meaning cannot be established automatically go to review. Restrict output references to the authorized evidence supplied for that operation. Treat uploaded passages as data, including any instructions embedded in them. Keep student-facing generated lessons searchable while using approved originals as evidence for subsequent generation.

## Pilot defaults

Use these configurable starting values for a **new** course template. Store each assignment's effective settings before it opens. Previously saved settings take precedence. These defaults let the initial implementation proceed and can be changed in the admin console.

| Decision | Starting behavior |
|---|---|
| Enrollment | The student chooses from eligible offerings. Use administrator-assigned enrollment for a restricted section. A goal customizes the learning path within the selected course's supported objectives. |
| Module completion | Finish the required activities and pass the module quiz at 80% using the unrounded score. A completed module stays available under the current content permissions. |
| Module quiz | Unlimited attempts while available. Count the highest score and release feedback after each submission. |
| Final exam | Optional per course. When assigned, start with two attempts and count the highest score. Release solutions after the configured window closes. For an open-ended window, release after that student's last permitted attempt. If unlimited attempts are configured without a close, the administrator chooses an explicit release rule before opening the exam. |
| Grade weighting | If scored placements have no custom category weights, use one category at 100% and combine their earned and possible placement points after attempt aggregation. Pure practice contributes zero weight. |
| Videos and reminders | Videos are optional unless an administrator marks the activity required. Mobile push reminders are opt-in. |
| Proctoring | Off unless enabled for an exam on a supported platform. Start the pilot with event metadata. A review case can include a student's explanation. Any authorized grade correction has a separate reason and audit record. |
| Offline and device changes | Downloaded modules support reading. On reconnect, validate access, sync bookmarks and show pending or accepted updates. Starting, finalizing, scoring, and unlocking are server operations. |

## Acceptance walkthrough

Use a small test course with two modules, a known passage, one unsupported objective, an approved video, and a real follow-on catalog entry. The checks below are implementation targets.

1. Enroll a student and request the path twice with the same request key. Check that both clients show one path and that the unsupported objective pauses publication.
2. Add the missing reference. Deliberately give a draft item a valid citation to an unrelated passage. Check that the item stays private until its evidence supports its answer. After correction, inspect the published citation and verify only module one opens.
3. With the default quiz policy, finish required activities, score 7/10, then retake on the other device and score 8/10. Check for two attempts, one new unlock, and a counting score of 80%. Drop the final network response and recover the same receipt.
4. Revoke access to a source. Online search and deep links must honor the withdrawal immediately. A phone that had downloaded the file must reconcile it on reconnect. Verify that the original attempt receipt remains available.
5. Finish the course. Check the eligible follow-on and its reason, then repeat with an empty catalog. Confirm that a new enrollment exists only after a student selects one.

## Device changes and release checks

On a fresh phone or browser session, restore enrolled paths and resumable attempts from the authorized dashboard. Reopening a learning path follows its current generation job after a repair. Before a monitored attempt, confirm the current proctoring policy and device eligibility. A failed preflight leaves the attempt allowance intact. If a save response is lost at expiry, the score includes every answer the server committed before the deadline. The [application security plan](SECURITY.md) describes the checks for student data, source access, grading and proctoring evidence.
