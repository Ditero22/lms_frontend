# LMS_AI web application plan

The Linux server hosts the student and administrator web application and the LMS backend on one HTTPS origin. Students can open that address in a browser on a computer or phone. Staff use the responsive administrator console there. The installable mobile app is a separate client of the same API.

[Project instructions](AGENTS.md) · [Application workflow](docs/WORKFLOW.md) · [Technology stack](docs/TECH_STACK.md) · [File architecture](docs/ARCHITECTURE.md) · [API contract](docs/API.md)

## Build, hosting, and code boundaries

- Build a React and TypeScript application with Vite. Use React Router for nested routes, login return paths, role-aware navigation, and meaningful module and attempt URLs. Use TanStack Query with types derived from the backend OpenAPI schema.
- Develop the standalone frontend on the Mac with the development server proxying relative API requests to the Linux backend. Produce static web assets and deploy them to the Linux server. The reverse proxy serves the web build at `/` and forwards `/api/v1` to the backend. A production browser uses relative URLs.
- Scope the single-page navigation fallback to web routes. Refreshing a lesson URL should load the app. A missing API route should return the API error, and missing media or JavaScript should retain its normal failure status. Set immutable caching for fingerprinted public assets and revalidate the HTML entry point. Roll back a release by switching to the previous known-good web build.
- Organize code by feature inside the web workspace. Keep shared API bindings, error mapping, route guards, and the session provider separate from student screens, the admin console, and native code. Use component tests for state and interaction, browser tests for complete workflows, and API contract checks to catch drift.
- Implement the first slice end to end before building the remaining screens. One student account and one admin account should demonstrate source upload, indexing, course setup, generation, lesson access, and quiz completion behind the same deployed origin.

## Student application

| Screen | Required behavior |
|---|---|
| Home and notifications | Show the next unlocked activity or active attempt, then upcoming deadlines, missing work, receipts, released grades, announcements, and assigned review. Deep links recheck permission and enrollment. |
| Learning setup | Collect a goal, eligible course, and starting level. Confirm the selection and submit with an idempotency key. Persist the accepted path and job IDs. Students can navigate away and return to the same path. Read the returned generation status and authorized next action as described below. |
| Course outline | Read the published outline for the student's path version and display its module titles, difficulty, and completion rules in the returned order. Show permitted metadata for locked modules. Refresh the outline after the server confirms required activities or an assessment result. Completed modules remain available for review. |
| Lesson and reader | Present AI-generated explanations, worked examples, required activities, and practice. Open approved references at the cited PDF page or document section. Restore bookmarks and reading position after viewing a source. |
| Search and video | Search the current path using backend-authorized results. Jump to a passage or transcript timestamp. Show the AI teacher's viewing guidance on approved YouTube links and protected uploaded videos, with optional/required status and available captions. If playback fails, show retry and preserve activity state. |
| Assignments | Present due dates, formats, rubric, and revision rules. Support entered text or attachments. Distinguish uploading a file from submitting it. Show the receipt, revision, and server acceptance time. |
| Exams and gradebook | Display accommodations, allowed materials, remaining attempts, timing, feedback release, and the grade aggregation rule. After release, display the server-computed score and review items. Show all attempt records and their contribution to the course grade. |
| Course completion | After the server confirms course completion, show its recorded requirements and any eligible recommendations it returns with reasons. If the eligible list is empty, show an empty state. The student chooses the next enrollment. |

### Generation status and source recovery

Render `queued` and `running` as background work and keep the dashboard usable. For `needs_source` or `needs_review`, explain that the course is waiting for material or administrator review. Staff inspect the specific source gap or review finding, resolve it, and resume work on the same path. For `failed`, show the recovery action returned for the caller. On `ready`, fetch the published path version, its current outline, and its accessible activity. Reserve the **Course complete** message for server-confirmed learner completion.

Build each lesson, quiz, and link from released response data. A citation must point to a returned, authorized source version and locator. Missing or invalid evidence belongs in the source or review workflow. Keep unvalidated items out of the lesson and never substitute a placeholder citation or an automatically invented quiz. Store source IDs and locators so the reader can obtain fresh authorized access when a private URL expires.

## Administrator console

| Workspace | Workflow and outcome |
|---|---|
| Users, courses, and sections | Create or select a course, assign its AI teacher and approved references, set prerequisites, and enroll users by section. Reuse course definitions for a new term while preserving earlier learners' records. |
| Library and indexing | Upload a PDF or Word module, see progress, inspect the extracted references and original, then publish. Show the source version's indexing state and any authorized recovery action. A successfully indexed reference still follows its publication policy. On replacement, identify the current and pending versions. Withdraw access when the server confirms unpublishing. |
| Videos and learning paths | Manage approved YouTube URLs and private uploads, captions, authorized transcripts, topics, and timestamps. Inspect a generated path's goals, modules, increasing difficulty, and cited sources. Open held generation jobs from the same workspace. Show the affected path and missing reference or review finding. Allow source repair or a review decision with the applicable recovery action. Surface version scope and affected learners before publishing a change. |
| Assessment library and assignments | Inspect reusable questions, source passages, keys, and rubrics. Assign a pinned assessment version to sections with independent dates, timers, accommodations, retakes, feedback release, allowed references, proctoring settings, and score aggregation. Preview the policy students will see. |
| Grades and disputes | Enter rubric marks on subjective assignments, inspect a computed grade and its inputs, follow an attempt back to its versioned key and reference, and submit authorized corrections with a reason. Show an acknowledgement after each successful change. |
| Reports, announcements, and events | Filter completion, stalled learners, missing work, and frequently missed questions by course or section. Confirm the intended announcement audience before publishing. Review proctoring events, student explanations, and the recorded decision separately from grade calculations. |

## Session, accessibility, and cached data

1. Restore identity and capabilities on page load. Use the server's secure HTTP-only session cookie and CSRF protection on mutations. Restrict the admin workspace in navigation and on direct URL visits. All authorized content still comes from the backend.
2. Key private queries by the user and course/path/attempt as appropriate. On logout, account change, or withdrawn access, cancel in-flight queries and clear affected state, including open readers, upload references, and media object URLs. Recheck privileges on focus, reconnect, and protected deep links. Prevent protected responses from entering persistent public caches.
3. Update dependent queries when the server accepts a mutation. For example, accepting a quiz submission refreshes the attempt, gradebook, outline, and dashboard. Preserve visible loading, stale, pending, empty, released, inaccessible, and retry states. If a route becomes locked or withdrawn, close the private content and offer the current outline.
4. Provide keyboard navigation, visible focus, properly labeled forms, headings, status text as well as color, readable contrast, captions where available, and large-text layouts. Announce important save errors and timer warnings to assistive technology. Format dates with an explicit time zone.
5. Use stable, authorized IDs for links and return paths. Keep private passages, answers, keys, tokens, and sensitive proctoring information out of browser analytics and public URLs. Offer in-app notifications and guard notification destinations.

## Exams and connectivity

- Before timing starts, show the attempt policy and run any required web camera preflight. Explain the capture state; offer recovery when permission is denied or a camera disconnects. Release the camera on exit. Send deduplicated events scoped to the attempt. The administrator reviews flags and student explanations.
- Resume the active attempt before offering a retake. Use the server's deadline and saved question order. Recheck on tab visibility changes, reconnect, or resuming on a second device. Clearly distinguish locally pending edits from acknowledged answers.
- Autosave each answer with its expected item revision. On conflict, fetch the latest accepted answer and present a resolution. Show the unanswered-item count and outstanding saves before final confirmation. Submit against the attempt's expected response-set revision with a stable idempotency key. A stale set requires reloading and reconfirmation. If the receipt response is lost, retrieve the accepted outcome before retrying.
- Display the server's expiry, grading, and release outcomes. A new retake receives a fresh attempt record and does not overwrite earlier answers. Show accessible review links when released and refresh the module lock after a qualifying score.
- Use the [end-to-end workflow](docs/WORKFLOW.md) for product behavior and the [shared API contract](docs/API.md) for payloads, authorization, revisions, and error handling. The native app handles native downloads, on-device sync, push delivery, distribution, and camera lifecycle.

## Skills and delivery checks

The web team needs TypeScript and React component design, React Router, typed HTTP clients, browser session and cache handling, file/media integration, accessible form design, and same-origin static-site deployment. Test screen states and interactions with React Testing Library and integration flows with Playwright against a seeded backend.

| Increment | Acceptance checks |
|---|---|
| 1. Deployed shell | Open and refresh a protected deep link on the Linux host, sign in, and return to the intended screen. Confirm an expired session asks for login. A student cannot open an administrator screen or reuse admin data after account switching. |
| 2. Personalized course | Upload and index a source as admin. Create a path as student, reload during generation, then open the correct page and video. Repeat with missing evidence. Leave the waiting screen, resolve the source or review task as admin, and reopen the same learner path. Confirm a real citation opens and the path is ready to start. Validate restricted search, private media, module locks, and source withdrawal. |
| 3. Assessment loop | Fail and retake a quiz, pass, and verify the next module unlocks on web and phone. Exercise a conflict between two tabs, a lost final response, a timed-out attempt, an interrupted camera, and feedback before and after release. Check a reused assessment in two sections has independent policy. |
| 4. Class workflow | Submit an assignment and revision, recover the recorded receipt, apply rubric points, and verify the weighted grade. Check filters and target audience in reports and announcements. Finish the path and select a justified recommendation. |
| 5. Release pilot | Run keyboard and screen-reader checks, small-screen and high-zoom layouts, targeted Safari/Chromium/Firefox flows, private-file cache checks, and a web rollback on staging. Validate the served frontend and API together under the deployment origin. |

## First Mac checkout and production handoff

1. Start from the local plan, instructions, skills and documents. This revision contains planning material. When scaffolding the app, add its dependency manifest, lockfile and actual run/test commands to this checkout.
2. Build the first student flow with explicit fixture data until the server release supplies its schema. Keep fixture mode a development-only choice. An unavailable live service should show a recoverable failure.
3. Store the released OpenAPI artifact or a verified copy in the client project and record the backend release and schema digest. Generate TypeScript types locally. Use a same-origin HTTPS development proxy on the Mac. Configure its upstream with the Linux HTTPS origin; preserve the API prefix. Exercise secure cookies and CSRF over HTTPS before session integration is marked complete.
4. Sign in on a fresh installation, restore enrolled paths and active attempts from the dashboard, and follow each path’s current job. During regeneration, open a previous active revision only if the server authorizes it. After a timeout replay the identical submission. After a confirmed conflict and a changed submission, use a fresh key.
5. Verify this component's release controls against the target backend and record what ran with fixtures, on the Mac and on real devices. [Production skill](.agents/skills/lms-web-release/SKILL.md) · [Security plan](docs/SECURITY.md)
