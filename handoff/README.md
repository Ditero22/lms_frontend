# Codex and OpenCode handoff

Codex owns task scope, decisions, acceptance review, and assignment of the next task. OpenCode implements one approved task at a time and records progress in its task file. The task file is the source of truth across fresh chats and context resets.

## Start or resume in OpenCode

Open this repository in OpenCode, then use this prompt.

> Read handoff/README.md and the active task below. Read only the task's named references and the source files needed for it. Implement the active task within its scope. Update the task file with a checkpoint and verification. When you add a question, run the question command below. When the task is ready for review or needs a broader decision, run the review command. Reread the active task link and follow the recorded decision.

**Active task:** [008 — Show required activities in simulated Algebra lessons](008-assignment.md)

When resuming, read the task's latest checkpoint and inspect the listed files and current worktree before editing. Existing changes may belong to the user or a previous session. Continue from the recorded next step and preserve unrelated work.

## Task sizes and ownership

Each task card names one outcome, its prerequisites, where to start, what it may change, and how to verify it. Codex CLI keeps the initial reading list short and splits work that spans independent outcomes. Each new assignment gets its own card. Codex changes the active link after reviewing the previous result and leaves the completed card as a record.

| Status | Owner | Meaning |
|---|---|---|
| Ready | Codex | OpenCode can start this assignment |
| In progress | OpenCode | Work is underway. Resume from the checkpoint |
| Blocked | OpenCode | A decision or external dependency prevents further in-scope work |
| Ready for review | OpenCode | The scoped changes and verification results are recorded |
| Changes requested | Codex CLI | OpenCode should address the recorded findings and submit for review again |
| Needs user decision | Codex CLI | Pause and surface the decision to the user |
| Accepted | Codex CLI | Codex reviewed the result against the card |

## Checkpoints, questions, and review

- **OpenCode.** Record a checkpoint after the first working change and after each meaningful verified step. Include changed paths, the result of commands actually run, and the smallest remaining action. Keep this short enough for a fresh session to resume quickly.
- **OpenCode.** Add a numbered question when an answer could change scope, workflow behavior, or the API contract. Include the relevant file or evidence, the decision needed, and your recommendation. Continue independent work within the task and mark it blocked if no further work can proceed without the answer.
- **Codex.** Answer in the same card under **Codex decisions**, using the question number. Give the resulting implementation direction. Use a new card for work outside the current task.
- **OpenCode.** On completion, list the changed paths, verification results, remaining limitations, and any simulated or live backend checks. Mark the card ready for review and run the review command.
- **Codex.** Inspect the changes and rerun relevant checks. Record acceptance or a focused correction in the same card. Only Codex assigns the next task.

## Send a question to Codex automatically

When the task card and its named references leave a decision open, OpenCode writes the question under **Questions for Codex** on the active task card. Start each entry on its own line as `**Q1**: Question text` and use the next unused number for follow-ups. Then OpenCode runs this from the repository root:

```sh
python3 handoff/answer-question.py
```

The command sends the task scope and pending question to a read-only GPT-6.2 Sol run at medium reasoning effort. The CLI reads additional files only when needed and records its answer under **Codex decisions**. OpenCode rereads the card after the command returns. Continue within the assigned scope using the decision. If the answer says **Needs coordinator review**, record the blocker, mark the card **Blocked**, and run the review command. This uses the Mac's existing Codex CLI sign-in and requires its usual network access.

The command skips answered question numbers and allows one question review at a time. For a manual answer, put the decision under a heading such as `### Q1` in **Codex decisions**. The question command can be rerun after a timeout or interrupted session.

## Request review and get the next assignment

When the task is **Ready for review** or **Blocked** on a coordinator decision, run:

```sh
python3 handoff/answer-question.py --review
```

The same GPT-6.2 Sol configuration reviews the active task in a separate read-only run. The handoff script records the verdict and updates the active link when Codex accepts the task and produces a next assignment. Read the newest card before continuing. For **Changes requested**, address the recorded findings and mark the same card **Ready for review** again. For **Needs user decision**, pause and surface the decision to the user.

## Recover from a context-limit error

Start a fresh OpenCode session for each new assignment and whenever compaction fails. Open the same repository and use this prompt.

> Read handoff/README.md and the active task card only. Resume from the latest checkpoint and inspect only the source paths that task names. Use the question or review command when needed.

Keep one current checkpoint with changed paths, check results, and the next action. Summarize build or test failures with the first actionable error instead of pasting full logs. Use targeted reads for any extra file and keep old conversations out of the new session. The bridge prints a short result for each request. The task card stores the decision or review.
