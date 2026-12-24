# Independent review worktrees

Main contains current uncommitted application changes and remains the integration workspace. These new worktrees receive a verified snapshot of those files. Older worktrees and stashes are preserved; do not reapply them blindly.

| Assignment | Directory under D:\My-Project | Branch | Exclusive ownership |
|---|---|---|---|
| AI review / Codex | Cadence-ai-review | codex/ai-review | Coach.java, MainActivity.java |
| Feedback UI / Helium | Cadence-feedback-ui | codex/feedback-ui | review.js, coach22.js, feedback.js, course.js, style.css |
| Practice flow / Helium | Cadence-practice-flow | codex/practice-flow | grammar.js, memory.js, brain10.js, coach6.js, learning31.js, tutor7.js |
| Regression / Helium | Cadence-review-qa | codex/review-qa | tests/ only |

Java files are under app/src/main/java/app/cadence/coach; JS/CSS under app/src/main/assets. Unlisted application files are frozen until assigned. Never edit murphy.js.

## Starting an agent

Open its assigned directory as the workspace. Read AGENTS.md, the latest HANDOFF.md and PROJECT_STATUS.md entries, then AGENT_TASK.md. Check git status. Work only in that directory and ownership list. Worktrees prepare independent agents; creating them does not launch an agent.

Use the lowest cost capable development model available. Helium owns routine UI, practice fixes and regression testing; Codex owns complex prompt integration. Do not change Cadence's configured models.

Each worktree has .worktree-baseline.json recording SHA-256 hashes of copied starting files. Original snapshots are retained under main's build/worktree-snapshots. Compare against this snapshot, not just HEAD, to distinguish new edits from inherited changes.

## Integration rules

- One writer per file. Request cross-owner changes through the coordinator. Never edit other worktrees or main.
- Preserve existing changes, data formats, consent and accessibility. No live APIs, APK builds, installation, commits or pushes for this assignment.
- Maintain local checkpoints. The coordinator alone updates main's shared checkpoints.
- Return changed files, a patch relative to the snapshot, exact commands/results and remaining checks.
- Before integration, compare each destination file to its baseline. Reconcile main's intervening changes explicitly; never overwrite with a whole worktree.
- Branches contain inherited uncommitted edits: a Git merge alone cannot transfer them. Integrate reviewed patches; commit only when authorized.
- Refresh QA from integrated files before the final suite. Initial snapshot tests do not verify later changes.
- AGENT_TASK.md, baseline manifests and local checkpoints are task documents, not application changes to integrate.
- Do not remove old worktrees, branches or stashes during setup.
