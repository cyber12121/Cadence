# Cadence improvement roadmap | 2026-12-22

Scope excludes pronunciation. Phases 1-9 implemented in the existing dirty main workspace. Preserve staged and untracked work. Phase 10 offline regression passed (31 passed, 0 failed, 1 phone skip). Physical-device QA and broader human calibration remain open. See the latest HANDOFF.md and PROJECT_STATUS.md before resuming. Installed releases predate these changes.

## Remaining verification
- Helium logged the full run in build/roadmap-regression.log. The final Live adjustment followed the start of regression. Focused participation, Live, planning and progress checks passed afterward.
- Owner calibration on 2026-12-22 established that a single polite reply and two brief replies both save without completion. The provisional minimum is three replies of two or more words each, totaling at least twelve words. The threshold for a solo recording is eight voiced seconds. Participation alone never establishes mastery.
- For broader human calibration, have independent reviewers label consented, anonymized samples before seeing Cadence feedback. Include short and extended answers, different speaking levels, interruptions, assisted retries, optional rewrites and uncertain captions. Compare learner quotes, error versus style labels, participation and per-skill practice estimates on matching tasks. Record disagreements and resolve them before making accuracy claims. Keep actual learner content out of checkpoints.
- No phone detected. After an authorized build and installation, verify the actual artifact and run python tests/phone_check.py --installed-current with ANDROID_HOME pointing to the SDK containing adb. This navigation smoke test checks the installed version only. Verify offline save/retry, day completion, backup recovery and light/dark layouts using an isolated test profile. No provider calls without approval.
- The Android document provider can truncate its external file on write failure. With local retention enabled, the prior same-day encrypted snapshot remains available until external close succeeds. A write-only provider cannot guarantee atomic external replacement.


## Original scope for phase 1
1. Trace assets/app.js completed() -> day-flow.js save() -> memory.js saveJournal(). Compare review.js saveConversation(). Simulate failed persistence. Prevent phantom progress and loss of recoverable takes. Offer retry or explicit discard. Verify one saved entry after retry, no duplicates and consistent day state.
2. Inspect app.js validateBackup(), restoreConversation(), restoreReviewMeta() and journal20.js. Round-trip daily step links, checks, language memory and older backups. Validate imported fields. Check boot failure recovery without erasing data.
3. Inspect AutoBackup.java snapshot and external overwrite. Simulate failed writes with isolated fixtures. Preserve the previous valid encrypted copy and verify recovery. Preserve existing encryption and compatibility.

## Subsequent phases in order
2. Daily completion based on meaningful participation. Inspect DayFlow.save() single Live turn and three-second recording rules. Separate participation from independent mastery.
3. Verify AI corrections against learner evidence, distinguish style advice, handle uncertainty and compare equivalent assessments.
4. Unify learner memory, personal goals, independent retries and adaptive daily plans.
5. Grammar and vocabulary retention, spaced recall and transfer to new situations.
6. Live conversation pacing, interruptions, reconnect, context, offline fallback and consent.
7. Progress trends and actionable recommendations based on comparable evidence.
8. Simplify Today, Practice, Progress and Settings. Preserve accessibility and privacy previews.
9. Profile startup, history paging, WebView performance, storage and build consistency.
10. Human calibration, Helium regression and Android device verification before release.

Astra handles reasoning, architecture and complex integration. Helium preferred for implementation and regression, Sol fallback when authorized. Keep one writer. Follow AGENTS.md. No live provider use, release actions or changes to app model settings. Checkpoint each phase. Read only relevant excerpts.
