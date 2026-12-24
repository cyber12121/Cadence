# Cadence development guide

Use the [shared skill index](.agents/SKILLS.md) to read only the guidance relevant to this task.

## Start here

Read [handoff](HANDOFF.md), [status](PROJECT_STATUS.md) and relevant shared memory MCP entries when available. Check `git status -sb`, active jobs and relevant diffs, including untracked files. Run `python .agents/coordinate.py list`. Open historical documents only for a specific question.

Follow [.agents/WORKFLOW.md](.agents/WORKFLOW.md) for direct assignments, claims, conflicts and reviews. Read-only work needs no claim. One writer per checkout. Parallel work requires explicit authorization, separate branches and worktrees, nonoverlapping paths and clear acceptance criteria. Preserve concurrent changes. Direct assignments take priority over role defaults.

## Responsibilities

- Codex coordinates checkpoints, architecture, integration, security, learner memory, data compatibility, AI feedback, rubrics and benchmarks. Plan major refactors, app bundles, hosted authentication, billing and legal drafts first. Flag legal review.
- [Gemini](GEMINI.md) handles features, research and independent review. [OpenCode](OPENCODE.md) handles bounded fixes, refactoring and regression work. [Antigravity](ANTIGRAVITY.md) handles routine implementation, UI polish, maintenance, Git review, verification and authorized delivery.
- Use the least costly capable model. For UI read [.agents/skills/ui-ux-pro-max/SKILL.md](.agents/skills/ui-ux-pro-max/SKILL.md). Preserve handlers, accessibility, safe areas, reduced motion and storage formats.

## Boundaries

Keep `app.cadence.coach.live`, saved data, encryption, backup compatibility and consent previews intact. Never infer pronunciation from text or present estimates as official CEFR results. Do not edit `app/src/main/assets/murphy.js` without explicit authorization for original replacement content. Avoid copyrighted sources.

Simulate providers. No new network calls, provider or model changes, builds, Downloads copies, installs, commits or pushes without specific authorization. Avoid unfinished pushes to main.

## Continuity and verification

Keep [HANDOFF.md](HANDOFF.md) and [PROJECT_STATUS.md](PROJECT_STATUS.md) under 3 KB each. Replace superseded entries, archive useful history and link instead of duplicating. Update at meaningful milestones, before long operations, on quota warnings and at completion. On interruption confirm the writer stopped, preserve edits and mark paused unless an authorized owner takes over. Keep secrets and learner data out of notes.

The coordinator records owners, paths, blockers, jobs and the next action in the handoff. Record dated evidence, exact commands, failures, skips and outstanding checks in status. Use focused searches and keep logs local. Never scan the full grammar dataset.

Send changed behavior and acceptance criteria to Antigravity through the handoff. Verification stays pending until reported. When authorized, configure the SDK, reproduce failures, fix and rerun focused checks, then run `python -u tests/run_all.py` before release. Separate JS, Python, Java, Chromium layouts (320-1280 px, light and dark) and device results. Escalate larger issues with reproduction steps. Use build_apk.py and verify signature and hash before an authorized ADB install.
