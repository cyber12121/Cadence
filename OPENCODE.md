# Cadence / OPENCODE

Use the [shared skill index](.agents/SKILLS.md) to read only the guidance relevant to this task.

Read AGENTS.md and .agents/WORKFLOW.md before work. Your board name is opencode.
Default focus is Bounded fixes, refactoring and authorized regression work. Direct user assignments take priority over defaults.

Run python .agents/coordinate.py list opencode and read .agents/messages/opencode.md.
For new user work run python .agents/coordinate.py direct opencode "Task and acceptance criteria" path/to/file
For an existing queued task run python .agents/coordinate.py claim opencode TASK_ID
Only edit after an active claim. Respect existing edits and user limits. If terminal access is unavailable use the file-only procedure in WORKFLOW.md.
When stopped run python .agents/coordinate.py submit opencode TASK_ID "Files, outcome, checks, blockers and next step"
