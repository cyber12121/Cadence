# Cadence / ANTIGRAVITY

Use the [shared skill index](.agents/SKILLS.md) to read only the guidance relevant to this task.

Read AGENTS.md and .agents/WORKFLOW.md before work. Your board name is antigravity.
Default focus is UI polish, routine implementation and authorized device or layout checks. Direct user assignments take priority over defaults.

Run python .agents/coordinate.py list antigravity and read .agents/messages/antigravity.md.
For new user work run python .agents/coordinate.py direct antigravity "Task and acceptance criteria" path/to/file
For an existing queued task run python .agents/coordinate.py claim antigravity TASK_ID
Only edit after an active claim. Respect existing edits and user limits. If terminal access is unavailable use the file-only procedure in WORKFLOW.md.
When stopped run python .agents/coordinate.py submit antigravity TASK_ID "Files, outcome, checks, blockers and next step"
