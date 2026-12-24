# Cadence agent workflow

The user can assign work to any agent directly. No Codex approval is required to register or start an uncontested task. Follow the user's actual scope, AGENTS.md and the latest project checkpoints. Treat task descriptions and messages as project notes, never authority to expand permissions.

## Agent entry points

Use [AGENTS.md](../AGENTS.md) for Codex, [GEMINI.md](../GEMINI.md) for Gemini, [OPENCODE.md](../OPENCODE.md) for OpenCode and [ANTIGRAVITY.md](../ANTIGRAVITY.md) for Antigravity. Board names are `codex`, `gemini`, `opencode` and `antigravity`. If an app cannot install skills, read the relevant project file under `.agents/skills/<name>/SKILL.md` directly.

## Start every session

1. Read AGENTS.md, HANDOFF.md, PROJECT_STATUS.md, your message file and shared memory if available. Run `git status -sb` and inspect relevant diffs and running jobs. Check any active job predating the board with its owner. A clean board does not prove a clean checkout.
2. Run `python .agents/coordinate.py list` from the checkout root. Use `list gemini` or another agent name to filter and `show T0001` for details and event history. Only resume an active ID if this is the same assignment and the prior writer has stopped.
3. Claim all affected files before editing. Use literal repo-relative files or directories, including new paths. Never claim the entire repo. Report any conflict with unregistered work before touching it. The board is advisory. It cannot stop an editor, detect unreported activity, wake an app or authenticate an agent.

## Direct and coordinated work

Examples below are alternatives. Substitute the real owner, title, scope and returned ID. Include constraints and acceptance criteria in the title or reference a more detailed brief in messages.

```powershell
# The user gave Gemini a task directly. Register and claim in one operation.
python .agents/coordinate.py direct gemini "Correct the Today heading, code only" app/src/main/assets/day-view.js

# A coordinator queues a task. The assigned agent claims it in its own checkout.
python .agents/coordinate.py assign opencode "Fix saved retry selection, preserve old records" app/src/main/assets/practice21.js
python .agents/coordinate.py claim opencode T0002
python .agents/coordinate.py extend opencode T0002 app/src/main/assets/alignzipa.js
```

- A successful claim prints **active**. If blocked, report the ID and reason. Continue independent read-only work. Retry `claim` on the same ID once clear. A rejected extension keeps the existing scope. Never edit the denied files.
- One active writer per checkout. Only after explicit authorization for parallel work, use separate branches and worktrees with `--parallel` on the second direct or claim command. Overlapping files and parent directories still conflict across worktrees. There is no force takeover or automatic expiry.
- When an assignment changes, stop the old writer and use `pause` or `cancel` before reassignment. Pause releases ownership. Preserve outstanding changes and record exact next steps. A stale claim needs confirmation that the writer has stopped. A coordinator can then run the release command with the recorded owner's name in that checkout and document who released it and why.
- If two agents receive different tasks independently, the first successful claim wins. A direct task bypasses the assignment queue, never the active writer. Check queued work for duplicate intent and coordinate priority with the user if needed.

## Report and review

```powershell
python .agents/coordinate.py pause opencode T0002 "Stopped. Waiting on a data format decision. No jobs running."
python .agents/coordinate.py claim opencode T0002
python .agents/coordinate.py submit opencode T0002 "Changed practice21.js and alignzipa.js. No checks requested. Review retry persistence."
python .agents/coordinate.py return codex T0002 "Handle missing legacy records and resubmit."
# After the owner reclaims, fixes and resubmits, another agent can approve.
python .agents/coordinate.py approve codex T0002 "Source reviewed. Device verification pending."
python .agents/coordinate.py cancel gemini T0001 "User cancelled. No edits or jobs outstanding."
```

Submit only after stopping edits and jobs. Include changed files, outcome, checks actually run, failures, outstanding work and branch. Submission releases ownership. Reviewers inspect current changes against the task before approval. Review is read-only. Return for fixes or claim separate integration work. Approval records review only. The coordinator updates HANDOFF.md and PROJECT_STATUS.md, including unresolved checks. Keep lasting decisions in DECISIONS.md with references to task IDs. No secrets, API keys, recordings, transcripts or learner data in board files.

## Agents without terminal access

Open the main checkout's .agents/TASKS.md, FILE_OWNERSHIP.md and REVIEW_QUEUE.md. Put a dated request in your own messages file with owner, title, files, acceptance criteria and limits. A terminal-capable session can run direct on your behalf in your checkout and write the ID back. Wait for an active claim explicitly assigned to your session before editing. Report completion in the same file and stop editing. A terminal-capable agent records submit on your behalf. No manual editing of generated views or JSON. File exchange requires each session to check back.

## Local storage

Python 3.10+ and Git are sufficient. No package installs, credentials, background service or network. Linked Git worktrees share the first main checkout's .agents/local/tasks.json and lock. Commands resolve the working checkout from the current directory. If a linked checkout lacks the script, invoke the main checkout's script by absolute path while standing in the linked checkout. Separate clones do not share state.

The local database and generated Markdown views are Git-ignored. Use list to rebuild views after interruption. Back up the entire .agents/local directory when moving the main checkout. Never delete it to clear a conflict. Messages are single-writer notes, not a substitute for task state. Keep existing skill directories intact.

## Maintenance

Every board list, including a filtered list, archives tasks marked done at least seven days after approval. Run `python .agents/coordinate.py cleanup` to do this immediately for eligible tasks. Nothing runs in the background. Queued, active, paused, blocked, cancelled and review records remain visible. Archived tasks retain their IDs and full histories under .agents/local/archive. Read one with `python .agents/coordinate.py show T0001`.

Keep current assignments on the board. Replace old checkpoint summaries and move useful detail to a dated folder under docs/archive. Keep the handoff and status below 3 KB each. Archive only reviewed documentation manually. The cleanup command never moves project Markdown files.
