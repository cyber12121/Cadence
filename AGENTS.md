# Cadence development guide

Cadence is an Android English coach using Java and a WebView. Keep the application ID `app.cadence.coach.live`, saved data, encryption, backup compatibility and consent previews intact. Scores are practice estimates, never official CEFR results. Never infer pronunciation from text. Do not edit `app/src/main/assets/murphy.js` unless the owner explicitly requests original replacement content.

## Ownership
- One writer by default. Parallelize only on explicit request, with separate branches/worktrees, fresh contexts, goals, paths, constraints, interfaces and acceptance criteria. Agents summarize edits, checks and blockers. One coordinator owns both checkpoints.
- Choose the least costly capable development model and effort. Never change Cadence provider/model settings without specific approval.
- Codex/Astra owns architecture, complex integration, AI feedback, learner memory, security, data compatibility, speaking rubrics and benchmarks. Plan major refactors, Gradle app bundles, hosted authentication, Play Billing and legal drafts (flag legal review). Only write original grammar material with authorization. Avoid copyrighted sources.
- Helium owns routine fixes, small/medium features, supplied content/plan integration, UI polish, maintenance, Git review and authorized delivery. Use ui-ux-pro-max for UI. Preserve handlers, accessibility, reduced motion, safe areas and local storage formats.
- No new network calls without explicit approval. Simulate providers unless authorized. Build, copy to Downloads, install, commit or push only on request. Avoid direct pushes of unfinished work to main. Use build_apk.py, verify signature/hash and install via adb if available.

## Continuity
- Start with latest PROJECT_STATUS.md, HANDOFF.md and shared memory MCP. Check git status before editing. On resume compare diffs, untracked files and running jobs, preserve concurrent changes, verify uncertain results and continue from the first unfinished step.
- Use shared memory MCP (C:\Users\panda\.shared-memory\cadence\memory.jsonl) across Codex, Antigravity, Claude Code and Gemini CLI. Record relevant facts, decisions, bugs, handoffs and results briefly. Keep secrets and learner data out of memory and checkpoints.
- Start HANDOFF.md with goal, branch, phase, owner and files. Keep newest first, preserve assignments, list blockers, running jobs and exact next action. In PROJECT_STATUS.md timestamp changes, partial edits, files, commands and outcomes (passed, failed, running or unverified).
- Update both after meaningful changes, subtasks and tests, before long operations, at natural breaks, immediately on quota/context warnings and at completion. On rate limit confirm writer stopped, preserve edits and transfer to an authorized available owner. Record owner, files, last success, pending checks and next step. Mark Paused if nobody can continue.
- Search with rg, read narrow excerpts, batch independent work, bound tool tasks and output, keep long logs local. Avoid reading the full grammar dataset. Check recent results before repeating work.

## Verification
After integration Codex hands Helium changed behavior, acceptance criteria and checks in HANDOFF.md. Testing stays pending until Helium reports. From latest main workspace handoff, configure local Android SDK, run focused checks then python -u tests/run_all.py before release. Cover JS, Python, Java and Chromium phone/tablet layouts at 320-1280px in light/dark where supported. Separate syntax, compilation and runtime results. Log exact commands, failures, skips and outstanding device checks in both files. Reproduce, fix and rerun focused regressions. Escalate larger issues to Codex with reproduction steps.
