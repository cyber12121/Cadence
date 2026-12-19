# Cadence development guide

Cadence is an Android English coach using Java and a WebView. Keep the application ID `app.cadence.coach.live`, saved data, encryption, backup compatibility and consent previews intact. Scores are practice estimates, never official CEFR results. Never infer pronunciation from text. Do not edit `app/src/main/assets/murphy.js` unless the owner explicitly requests original replacement content.

## Work allocation

### Antigravity / Gemini Helium

- Handle focused bug fixes and small or medium feature edits in JS, CSS, Java, XML, Gradle and README.
- Polish UI, spacing, contrast, safe areas, responsive layouts and motion. Use the installed `ui-ux-pro-max` guidance when available. Check Chromium phone and tablet layouts in light and dark modes.
- Run the full verification pipeline when requested. Discover the current JS, Python and Java suites in `tests/`, including `layout_test.py` at 320–1280px where supported.
- Build with `build_apk.py` when requested. Verify the APK signature and hash. Copy to Downloads or install with `adb` only when requested and available.
- Review Git diffs and manage branches, commits and pushes when authorized. Avoid direct pushes to `main` for unfinished work.
- Integrate supplied plans, prompts and content, checking compatibility and tests.

### Codex / GPT Astra 6.3 for deep work

- Handle original grammar content design and replacement of `murphy.js` only with explicit authorization. Avoid copyrighted source text.
- Design major architecture changes such as a hosted authentication proxy and Play Billing.
- Develop and benchmark speaking rubrics and CEFR-aligned practice estimates with honest limitations.
- Plan major multi-file refactors, Gradle app bundle migration and legal document drafts. Flag legal review needs.
- Own complex integration, security and data compatibility review. Use the available model and reasoning level appropriate to the task.

## Efficient handoff

- Read `PROJECT_STATUS.md` and `HANDOFF.md` before starting or resuming work. Follow the checkpoint rules below.
- Read this guide, the task and relevant files only. Avoid reading the bundled grammar dataset in full.
- Give each tool a bounded task and clear acceptance tests. Keep one writer per file at a time. Use separate branches or worktrees for concurrent edits.
- Run targeted tests during edits and the full suite before release. Report exact commands, failures and unverified device behavior.
- Preserve existing handlers, accessibility, reduced motion, privacy confirmations and local storage formats. Do not add network calls without explicit approval.
- Check `git status` before editing. Preserve other tools' changes. Build, install, commit and push only when requested.

## Checkpoints and quota recovery

- At task start, record the goal, branch, current phase, owner and assigned files in `HANDOFF.md`. For parallel work, one coordinator updates both shared files as agents report progress.
- Save a checkpoint after each meaningful change or completed subtask, before long operations and after test runs. A hard usage limit can stop the agent without warning.
- In `PROJECT_STATUS.md`, keep a short timestamped summary of completed work, partial edits, changed files, commands run and results. Distinguish passed, failed, running and unverified checks. Exclude secrets and learner data.
- In `HANDOFF.md`, record remaining work, blockers, any running jobs and the exact next action with the relevant file, function or command. Keep the latest checkpoint at the top and preserve other agents' assignments.
- On a quota, rate or context limit warning, save immediately before starting more work. If pausing, mark the assignment **Paused** and identify any incomplete changes. Never mark unfinished work complete.
- On resume, compare the checkpoint with `git status`, relevant diffs and untracked files. Recover edits made after the last checkpoint, check running jobs and verify uncertain results. Continue from the first unfinished step. Update both files when the task is complete.
