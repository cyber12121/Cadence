# Cadence development guide

Cadence is an Android English coach using Java and a WebView. Keep the application ID `app.cadence.coach.live`, saved data, encryption, backup compatibility and consent previews intact. Scores are practice estimates, never official CEFR results. Never infer pronunciation from text. Do not edit `app/src/main/assets/murphy.js` unless the owner explicitly requests original replacement content.

## Work allocation

### Antigravity / Gemini Helium

- Handle focused bug fixes and small or medium feature edits in JS, CSS, Java, XML, Gradle and README.
- Polish UI, spacing, contrast, safe areas, responsive layouts and motion. Use the installed `ui-ux-pro-max` guidance when available. Check Chromium phone and tablet layouts in light and dark modes.
- Own regression testing after Codex or other agents finish integrating changes. Start from the latest handoff in the main workspace. Run focused checks for the changed behavior, then `python -u tests/run_all.py` with the local Android SDK configured. Include JS, Python, Java and Chromium layout coverage at 320–1280px in light and dark modes where supported.
- Record exact commands, failures, skips and remaining device checks in both checkpoint files. Reproduce failures, fix focused regressions and rerun affected checks. Report larger integration problems to Codex with reproduction steps. Use simulated provider responses unless live API use is authorized.
- Build with `build_apk.py` when requested. Verify the APK signature and hash. Copy to Downloads or install with `adb` only when requested and available.
- Review Git diffs and manage branches, commits and pushes when authorized. Avoid direct pushes to `main` for unfinished work.
- Integrate supplied plans, prompts and content, checking compatibility and tests.

### Codex / GPT Astra 6.3 for deep work

- Handle original grammar content design and replacement of `murphy.js` only with explicit authorization. Avoid copyrighted source text.
- Design major architecture changes such as a hosted authentication proxy and Play Billing.
- Develop and benchmark speaking rubrics and CEFR-aligned practice estimates with honest limitations.
- Plan major multi-file refactors, Gradle app bundle migration and legal document drafts. Flag legal review needs.
- Own complex integration, security and data compatibility review. Use the available model and reasoning level appropriate to the task.
- After integration, hand testing to Helium in `HANDOFF.md` with the changed behavior, acceptance criteria and any checks already run. Mark testing pending until Helium reports results for the integrated changes.

## Token use

- For authorized coding agents, choose the lowest cost available model and reasoning effort that can handle each task reliably. Reserve more capable models for complex work. This preference applies to development only. Change Cadence provider or model settings only when the owner specifically requests it.

- Keep one owner by default. When parallel work is explicitly requested, split substantial independent tasks and give each agent a fresh context with its goal, relevant paths, constraints, interfaces and acceptance criteria. Request a brief summary of changed files, checks and blockers.
- Codex handles architecture, complex AI feedback, learner memory and integration. Route routine UI work, small features, maintenance, testing and focused fixes to Helium. Check the latest results before repeating work.
- Start with the latest relevant entries in both checkpoint files. Use `rg` to locate functions, read narrow excerpts and expand only when dependencies or failures require more context.
- Batch independent reads and related edits. Limit terminal output to summaries, relevant errors and nearby lines. Keep long logs local and reference their paths when needed.
- Keep checkpoints short. Record changes since the previous entry and point to existing checklists. At a natural break in a long conversation, leave enough context to resume in a fresh chat.

## Efficient handoff

- Read `PROJECT_STATUS.md` and `HANDOFF.md` before starting or resuming work. Follow the checkpoint rules below.
- Read this guide, the task and relevant files only. Avoid reading the bundled grammar dataset in full.
- Give each tool a bounded task and clear acceptance tests. Keep one writer per file at a time. Use separate branches or worktrees for concurrent edits.
- Helium owns targeted testing and the full suite before release. Keep compilation, syntax checks and runtime test results separate.
- Preserve existing handlers, accessibility, reduced motion, privacy confirmations and local storage formats. Do not add network calls without explicit approval.
- Check `git status` before editing. Preserve other tools' changes. Build, install, commit and push only when requested.

## Checkpoints and quota recovery

- If an agent reaches a rate limit, the active coordinator should transfer its unfinished work to another available, authorized agent. Confirm the prior writer has stopped, preserve partial edits and record the new owner, files, last successful step, pending checks and exact next action in HANDOFF.md. Use the least costly capable agent. If no coordinator or agent can continue, leave the task marked **Paused** for the next session.

- At task start, record the goal, branch, current phase, owner and assigned files in `HANDOFF.md`. For parallel work, one coordinator updates both shared files as agents report progress.
- Save a checkpoint after each meaningful change or completed subtask, before long operations and after test runs. A hard usage limit can stop the agent without warning.
- In `PROJECT_STATUS.md`, keep a short timestamped summary of completed work, partial edits, changed files, commands run and results. Distinguish passed, failed, running and unverified checks. Exclude secrets and learner data.
- In `HANDOFF.md`, record remaining work, blockers, any running jobs and the exact next action with the relevant file, function or command. Keep the latest checkpoint at the top and preserve other agents' assignments.
- On a quota, rate or context limit warning, save immediately before starting more work. If pausing, mark the assignment **Paused** and identify any incomplete changes. Never mark unfinished work complete.
- On resume, compare the checkpoint with `git status`, relevant diffs and untracked files. Recover edits made after the last checkpoint, check running jobs and verify uncertain results. Continue from the first unfinished step. Update both files when the task is complete.
