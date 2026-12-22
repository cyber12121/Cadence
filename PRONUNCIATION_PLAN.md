# Cadence pronunciation and shadowing redesign

Planning only · 21 December 2026 · main

## Parallel agent runbook

Use **one coordinator and three simultaneous workers**, then hand the integrated result to Helium. These are development model recommendations only. Leave Cadence provider and model settings unchanged. The screen and skill requirements below apply to every assignment.

| Owner | Recommended model and effort | Exclusive files | Deliverable |
|---|---|---|---|
| Coordinator | GPT-6.3 Astra high (gpt-6.3-astra) | app.js, practice21.js, index.html, material.js, path.js, studio.js, both checkpoints and this plan | Map routes, wire handlers, remove duplicate entries and speed controls, integrate and review data compatibility. |
| A · Interface | Gemini Helium if available, otherwise GPT-6.2 Sol medium (gpt-6.2-sol) | new pron-view.js and existing proncoach.css | Render all six screen groups, including the shared dock, feedback sheet, quiz and video variants. Use UI/UX Pro Max and the nine screenshots. |
| B · Practice logic | GPT-6.2 Sol high (gpt-6.2-sol) | new pron-session.js and tests/pron_session_test.js | Implement assessment, retry, daily queue, progress and resume as pure functions. Test duplicate actions, cancelled retries, incomplete evidence and restored sessions. |
| C · Regression coverage | GPT-6 Luna medium (gpt-6-luna) | tests/pron_flow_test.py and new tests/pron_routes_test.js | Extend existing coverage for all skill routes, Back, playback, cancellation, accessibility and responsive layouts. Preserve selected-day Live tests. |
| Final QA after integration | Gemini Helium | Integrated workspace, test execution and report only | Run focused checks then the full suite. Return exact commands, failures, skips and remaining device checks to the coordinator. |

Asset filenames are relative to app/src/main/assets. If Helium is unavailable, Sol can run preliminary checks. Keep Helium sign-off pending until reported. Escalate uncertain audio interpretation, consent or storage changes to the coordinator. No agent may change the scoring engine to produce a desired visual result.

### Before launching workers

1. Coordinator checks both checkpoints, git status -sb, git diff, git diff --cached and git worktree list. Record the actual baseline and unresolved Live regression. The planning snapshot includes uncommitted app.js, staged style.css and modified tests/pron_flow_test.py. Starting from HEAD alone would lose those changes.
2. Create three fresh detached worktrees from the same HEAD with unique suffixes pron-view, pron-session and pron-qa. Overlay a verified copy of current tracked changes and relevant untracked project files, including this plan. Exclude secrets and build outputs. Compare file hashes against main, record the baseline outside the repo and leave existing worktrees and stashes untouched. No commits required.
3. Confirm existing audio and consent callbacks and freeze the contract below. Provide each worker a fresh context with its row, worktree path, baseline, relevant screen references and acceptance checks. Give A access to the actual screenshots. Only the coordinator edits shared files or changes interfaces.

### Shared contract for parallel development

- B exposes window.PronSession with initial(context), reduce(state, event) and view(state). Context includes the caller, skill, ordered targets and optional saved progress. Each event carries a type and itemId. Capture callbacks also carry attemptId. Ignore stale callbacks and repeated accepts. Keep raw audio, provider calls and persistence outside this module.
- A exposes window.PronView.render(model) returning escaped HTML rooted at .pronSession with data-screen. Model fields are screen, skill, itemId, prompt, cue, progress, phase, canReplay, evidence, items and tip. Screens are hub, assessment, strengths, focus, practice and free. Phases are ready, recording, checking, review and error. Missing evidence means no score or diagnosis.
- Use existing delegated data-a and data-v conventions. Shared actions are pronStart, pronCoach, pronYou, pronRecord, pronStop, pronDiscard, pronAccept, pronTip, pronCloseTip, pronNext and pronDone. Coordinator maps them to existing handlers and session events. Use stable item IDs, never raw learner text in action values. C targets these actions and screen states instead of styling classes.
- Coordinator loads both modules before app.js, adapts the existing audio callbacks, validates evidence and owns all saves. Keep original consent previews. Use simulated fixtures for ready, recording, checking, valid review, unavailable evidence and error so A and C can work before integration.

### Launch, merge and stop conditions

1. Start A, B and C together. Coordinator works on navigation and adapters in main. Each worker stays within its files and reports changed paths, checks, known failures and the exact next step. C may report expected pre-integration failures separately.
2. Wait for each writer to stop. Review only its changes relative to the verified starting snapshot. Integrate B, then A, finish coordinator wiring, then integrate C. Never overwrite newer edits with a whole worktree copy. Check script order, action collisions and scoped diffs.
3. Run node tests/pron_session_test.js, node tests/pron_routes_test.js and python -X utf8 tests/pron_flow_test.py on the integrated tree. Hand off to Helium for the full matrix below. Return failures to the file owner for a focused fix and rerun. Coordinator records results in both checkpoints. Do not build, install, commit, push or call a live provider without a separate request.

## One way in

Practice → Pronunciation → Today’s plan, Free practice, Shadowing or All skills. Show one recommended activity with Continue, then the three alternatives as compact rows. Keep history behind a labelled icon. First visit offers a short optional assessment. Returning learners see their next unfinished set. Never block direct practice on assessment completion.

Remove the separate Shadowing button from practice() in app.js and the duplicate Shadowing coach row in material.js under listen. Keep coach21 as the hub and shadow39 as its child. Keep old links, course assignments, Studio shortcuts and history IDs working. Back from a normal shadowing session returns through Shadowing to Pronunciation. A lesson opened from history or a daily plan returns to its caller with position intact. Preserve the existing selected-day Live round.

## Screen sequence and visual specification

Use the nine supplied BoldVoice screens as the layout reference. The base APK and decompiled assets contain identical index.android.bundle bytes. Labels confirm the screens and error categories. The order below is proposed for Cadence. No live BoldVoice session or scoring algorithm was verified. Use Cadence artwork, voice and original prompts.

1. **Assessment** (8, 6). A thin progress strip across the top, centred title, compact coach card with audio, one large left-aligned sentence at mid-screen and a bottom microphone. Propose five short sentences covering varied sounds and stress. During recording show Stop and Discard. During checking prevent duplicate taps. After capture show Your recording, tap mic to redo, and a checkmark to accept. Only accepted lines advance. Finish with See results. Preserve the last accepted take on failed retry.
2. **Strengths → Focus areas** (4, 5, 2). Green then indigo header glow, stacked navy cards, sticky Continue. Each card has a playable target, optional estimate, one sentence of guidance and underlined example chips from accepted takes. Tapping a chip opens that word and returns to the same card. Show up to three priorities, with further detail on demand. Skip empty groups. Without enough evidence show Listen and compare and let the learner choose a focus.
3. **Today’s plan** (3). Day selector, brief coach note and vertical progress markers. Collapse finished assessment to one row. Expand the current Challenge words card with a single Continue button. Build a short set from supported focus words, then reuse them in a shadowing sentence. Example for a chosen TH target — thin → three → Thursday → “Three friends meet on Thursday.” Resume at the first unfinished item. Keep other skills available.
4. **Practice and retry** (1). Close and progress above a short coach cue. Centre one word or phrase. After analysis show a semicircle estimate if supported, the marked target, tappable sound groups and Coach tip. Keep Coach and You playback side by side above the large gradient mic, with Next at right. Disable You until a take exists. Recording again stays on the same item. Next advances once. Done returns to the set summary. Compare only equivalent attempts on the same target and scale, e.g. 26% → 85% is +59 percentage points.
5. **Coach tip** (7). A dismissible bottom sheet explains one issue, offers Your take and Coach playback, a mouth-position cue, See all sounds and Try again. Use missing, extra or substituted sound labels only with reliable alignment. Otherwise highlight the practice target neutrally. Never invent a “you said” spelling. Closing preserves the take and focus.
6. **Free practice** (9). Large type/paste field, explicit Paste action, history and mic. Disable start for blank input. Preview sentence breaks for passages and practise one line at a time. Keep text editable. Reuse the same retry screen.

Dark theme starting values are #12131B background, #222638 cards, white text, muted lavender secondary text and an orange-to-pink mic and Continue gradient. Use 16–20 dp gutters, 20 dp card corners, 24–28 sp sentences, 36–44 sp words and an 88–96 dp mic. Match the hierarchy in light mode. Allow long text to scroll clear of the dock, keyboard and safe areas. Provide 48 dp touch targets, labelled controls, visible focus, non-colour markers, reduced motion and 4.5:1 body text contrast. Hide global navigation during exercises.

## Apply across every pronunciation skill

| Activity | Adaptation inside the shared layout |
|---|---|
| Own words, passages, challenge words and individual sound lessons | Mark the active word and open sound detail on tap. Preserve line position. |
| Mouth and tongue guide, sound pairs | Show one articulation cue or two playable contrast words. Record the selected target. |
| Word stress, connected speech and intonation practice | Mark intended strong syllables, phrase breaks or pitch direction as examples. Show measured differences only when supported. |
| Shadowing, own sentence and local video | Choose line or clip → hear model → repeat → compare → retry or next. Replay the selected clip as Coach. Stop playback before recording. Keep video summary separate. |
| Tongue twisters | Practise clarity one phrase at a time. Remove speed goals and timers from the exercise UI. |
| Sound match and Odd sound out | Keep listen-and-choose answers, then offer Say it using the same recorder. A quiz answer never becomes a pronunciation score. |
| Optional Live pronunciation | Keep consent preview and live turn controls. Use the same cue and completion layout. Offer replay only where audio is available. |

Remove 1×, speed menus, secondary settings, unrelated speaking metrics, duplicate playback rows and expanded technical details from these exercises and reviews. Keep natural playback at 1× even after a prior speed selection. Keep necessary stop, discard, permission, privacy and exit actions. Leave general listening, speaking, exams, video summary and global speed settings alone.

## Delivery and acceptance

1. Map all entry points in app.js, material.js, practice21.js, studio.js and path.js. Reuse existing mode IDs, encrypted history and backup formats. Verify old saved sessions and Back before changing recording.
2. Build the shared layout in practice21.js and scoped style.css. Replace the speed pill, pairSpeed, playTools39 speed section and inline cycleRate21 controls in app.js. Scope playback changes to pronunciation. Connect each activity above and preserve its existing recording and playback handlers.
3. Add the assessment, results, daily queue and tip sheet. Reuse ZIPA audio alignment where supported. Current phoneme feedback is partial and uncalibrated. Gate granular percentages, pitch curves and diagnoses on validated audio evidence. Text alone cannot establish pronunciation. Treat all scores as practice estimates. No new network requests, provider changes or automatic uploads.
4. Helium should extend tests/pron_flow_test.py and relevant UI and audio tests. Check every route, denied mic, silence, interrupted playback, missing audio, retries, app resume, old history, consent cancellation and unchanged listening speed. Verify light and dark at 320–1280 px, landscape and large text. Run python -u tests/run_all.py with ANDROID_HOME pointing at build/sdk22. Track the earlier incomplete Live regression separately. Verify microphone, clip boundaries and audio focus on Android before release.

Ready when every pronunciation activity is reachable, Shadowing has one home, each accepted item advances exactly once, and unsupported feedback never appears as a measured result.
