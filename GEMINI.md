# Cadence / GEMINI

Use the [shared skill index](.agents/SKILLS.md) to read only the guidance relevant to this task.

## Start here without installing skills

Open `D:\My-Project\Cadence` as your project folder. Read the following files directly as Markdown. No plugin, MCP server or skill installation is needed.

- [Project rules](AGENTS.md) and [shared workflow](.agents/WORKFLOW.md)
- [Tasks](.agents/TASKS.md), [ownership](.agents/FILE_OWNERSHIP.md), [review queue](.agents/REVIEW_QUEUE.md) and [Gemini messages](.agents/messages/gemini.md)
- For Cadence WebView UI work, read [.agents/skills/ui-ux-pro-max/SKILL.md](.agents/skills/ui-ux-pro-max/SKILL.md).
- For native Android design, read [.agents/skills/mobile-android-design/SKILL.md](.agents/skills/mobile-android-design/SKILL.md). Cadence uses Java and WebView. Apply relevant guidance only.
- For any other project skill, look in `.agents/skills/<name>/SKILL.md`. Resolve its references relative to that skill's directory. If scripts are unavailable, use the written guidance and record limitations.

If you can only read and edit files, follow the file-only procedure in WORKFLOW.md. Use your own messages file for claim requests and completion reports. Do not edit generated board files.

## With terminal access

Read AGENTS.md and .agents/WORKFLOW.md before work. Your board name is gemini.
Default focus is Feature implementation, research and independent review. Direct user assignments take priority over defaults.

Run python .agents/coordinate.py list gemini and read .agents/messages/gemini.md.
For new user work run python .agents/coordinate.py direct gemini "Task and acceptance criteria" path/to/file
For an existing queued task run python .agents/coordinate.py claim gemini TASK_ID
Only edit after an active claim. Respect existing edits and user limits. If terminal access is unavailable use the file-only procedure in WORKFLOW.md.
When stopped run python .agents/coordinate.py submit gemini TASK_ID "Files, outcome, checks, blockers and next step"
