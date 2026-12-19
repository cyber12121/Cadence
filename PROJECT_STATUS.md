# Cadence project status

- **2026-12-19 21:16 +05:30 Applied verified `/ui-ux-pro-max` + `/improve-ui` fixes.** No APK built, installed, committed, or pushed.
  - Changed: [style.css](file:///d:/My-Project/Cadence/app/src/main/assets/style.css), [material.js](file:///d:/My-Project/Cadence/app/src/main/assets/material.js), [memory.js](file:///d:/My-Project/Cadence/app/src/main/assets/memory.js), [journal20.js](file:///d:/My-Project/Cadence/app/src/main/assets/journal20.js), [practice21.js](file:///d:/My-Project/Cadence/app/src/main/assets/practice21.js), [grammar.js](file:///d:/My-Project/Cadence/app/src/main/assets/grammar.js), [training.js](file:///d:/My-Project/Cadence/app/src/main/assets/training.js), [app.js](file:///d:/My-Project/Cadence/app/src/main/assets/app.js), [layout_test.py](file:///d:/My-Project/Cadence/tests/layout_test.py).
  - Fixes: `--state-muted-ink` (`#liveIcon.muted` dark contrast `1.53:1` → `7.19:1`, light `9.14:1`); dynamic `--hero-bg`/`--hero-border` synced with `colours.dark` when `deviceAccent` is enabled; `prefers-reduced-motion: reduce` restored to `animation:none!important;transition:none!important` per `MASTER.md:10`; visible `<label for="captionEdit">` in `editAim()`; removed `.liveHelp button:disabled{opacity:.6}` override (inherits `0.5`); raised `.playback` and `.fallbackActions` gaps to `var(--s8)` (keeping compact `320px` override); replaced structural `✓` glyphs with `ic('tick')` (plain status text in `training.js` toast); snapped core icon helper sizes (`ic` default `20`, `btn` `20`, `fold`/`line` chevrons `16`).
  - Verified: `LIVE_ICON_CONTRAST: ALL PASS` (all light/dark `#liveIcon` states ≥ `6.25:1`); `python tests/run_all.py` (**15 passed, 0 failed, 1 skipped** `phone_check.py`, including `layout_test.py` with new `--hero-bg`/`--hero-border` parity assertions).
  - Left deferred (owner decision): RTL (`F-21`), and on-device QA (TalkBack, 200% font scaling, Android 12+ `materialPalette()`).

- **2026-12-19 20:36 +05:30 UI audit, cleanup, and System / Light / Dark theme complete.** No APK built, installed, committed, or pushed.
  - Changed: [partner.js](file:///d:/My-Project/Cadence/app/src/main/assets/partner.js), [material.js](file:///d:/My-Project/Cadence/app/src/main/assets/material.js), [app.js](file:///d:/My-Project/Cadence/app/src/main/assets/app.js), [style.css](file:///d:/My-Project/Cadence/app/src/main/assets/style.css), [MainActivity.java](file:///d:/My-Project/Cadence/app/src/main/java/app/cadence/coach/MainActivity.java), [layout_test.py](file:///d:/My-Project/Cadence/tests/layout_test.py).
  - Added user-facing **Theme (`System` / `Light` / `Dark`)** selector in Settings → Sound and look (`state.prefs.theme`, defaulting to `'system'` for full backup compatibility), synced with Android `SharedPreferences`, status/nav bar appearance, WebView background, and `materialPalette()`.
  - Refined light/dark tokens (`--border`, `--hero-bg`, `--hero-border`, `--chart-track`, `--font`), fixed hardcoded `.startLive b{color:white}` → `var(--on-dark)`, flattened nested borders inside `#daily` and `.why22`, restored crisp card contrast on Practice coach cards in light mode, cleared `.ribbon` overlap with hero CTA and `A1 – C2`, visually separated Progress `.filters` chips from `.segControl`, themed `::selection`/`caret-color`/`scrollbar-color`/`text-underline-offset`, and replaced blanket `prefers-reduced-motion` transition kill with color/opacity transitions.
  - Verified: `python tests/run_all.py` (**15 passed, 0 failed, 1 skipped** `phone_check.py`), final `python tests/layout_test.py` after 2-line ribbon/theme padding tweak (**PASS** across all 7 viewports, 320–1280px light/dark), SDK 36 Java 8 compile with `CadenceHost.java` (**`JAVAC_EXIT:0`**), WCAG contrast script (**`CONTRAST_FAILS=0`**, 48/48 pairs ≥ 4.5:1), `git diff --check` (whitespace clean), and Chrome before/after visual checks.
  - Unverified: on-device Android WebView theme switching, status/nav bar icon polarity, `materialPalette()` on Android 12+, TalkBack, and 200% OS font scaling.

- **2026-12-19 19:04 +05:30 Cadence Live 30.0 (`versionCode 37`, `app.cadence.coach.live`) complete through Waves 1–3, Independent Audit, Fixes & QA.** No APK built, installed, committed, or pushed.
  - All Codex 18:54 findings resolved except informational `coach22.js:247` (`dedupeCoachObservations` unused in UI): fixed `review.js` (`replaceReport22` clears `audioReview23:false`, `correctionPanel` passes `failedSkills`), `memory.js` (`memoryFingerprint` expanded + `cloneProfile()` array isolation), `course.js:183` (`strictMastered` aligned to `wins>=3`), `grammar.js` (`chapterMastery`/`chapterRecurrence` dismissal filtering + `r.id`/`item.id` in `weeklyGrammar`/`rejectUnit`), `LiveSession.java` (sum-of-squares across both 40 ms blocks for true 80 ms RMS), `MainActivity.java:238` (narrowed legacy key AAD catch to `AEADBadTagException`), `tests/ui_test.js:48` (`30\.0`), and `tests/release30_test.js` (7 hollow assertions rebuilt with real schemas).
  - **Verification:**
    - `python tests/run_all.py` (`ANDROID_HOME=D:\My-Project\Cadence\build\sdk22`): all 14 existing suites **PASS** including Chromium `layout_test.py` (`72.42s`, 320–1280px), `audio_test.py` (`5.92s`), `automatic_test.py` (`7.39s`), `coach_test.py` (`4.95s`), `draft_test.py` (`1.75s`), `listening_test.py` (`4.05s`), `live_audio_test.py` (`2.78s`), `storage_test.py` (`5.73s`); `phone_check.py` **SKIP** (no connected device).
    - Post-fix re-run of ALL 7 Node suites: `memory_test.js`, `feedback_test.js`, `grammar_test.js`, `live_test.js`, `ui_test.js`, `test.js`, and `release30_test.js` (`1000-session profile cold=24ms, cached=0ms`) — **7/7 EXIT=0**.
    - SDK 36 Java 8 compile (`javac -source 8 -target 8`, 18 files): **PASS** (`JAVAC_EXIT:0`).
    - `git diff --check`: **PASS** (`DIFF_CHECK_EXIT:0`).
  - **Open Low / Informational items:** `coach22.js:247` (unused `dedupeCoachObservations`), `coach6.js:25` (unused `roleMenu()`), `app.js:1275-1286` (eager full load keeps `state.partialLog` dormant at boot), `Journal.java:171` (`allowCredits:false` export compat), physical-device QA (`phone_check.py`, BT/headset, TalkBack, 200% OS font scaling, real Gemini Live/text calls), and the 4 owner-gated decisions (`DECISION.md` Option 1, `topics23.js`, `murphy.js`/legal, RTL).

- 2026-12-19 18:54 +05:30 Codex quality review on main. Review complete. Only HANDOFF.md and PROJECT_STATUS.md edited by reviewer. Node VM confirmed 79/80 boundary and one saved session after replacement. review.js:276 retains audioReview23 on text replacement, :429 omits failed practice data, coach22.js:247 dedupe helper unused. node tests/release30_test.js failed typed fixture at line 158 during concurrent edits. No build, device or provider validation.

- 2026-12-19 18:54 +05:30 Codex quality review on main. python tests/run_all.py exited 1, 13 pass including layout, UI version failed, phone skipped. In-memory version correction passed 146 UI fixtures. New tests/release30_test.js being edited concurrently, separate run failed. Audio consent explicitly discloses replacement.

- 2026-12-19 18:53 +05:30 Codex quality review on main. Node VM synthetic sessions confirmed ranking weights, stale audioReview23 on text replacement and immediate audio replacement. UI test expects 28.0 vs 30.0. Full suite running.

- 2026-12-19 18:51 +05:30 Codex quality review on main. Existing working tree changes preserved. Starting python tests/run_all.py with ANDROID_HOME=build/sdk22. Device checks unverified.

## Current state

- **Latest update (`build_apk.py` Downloads copy + source ZIP):** Updated [build_apk.py](file:///d:/My-Project/Cadence/build_apk.py) so every completed build atomically copies `Cadence-Live.apk` and a deterministic `Cadence-Live-<version>-source.zip` (excluding `.cadence-signing/`, `CADENCE_SIGNING_DIR`, `.git/`, `build/`, `app/build/`, `.gradle/`, `__pycache__/`, `node_modules/`, `pass.txt`, `.env*`, `local.properties`, `.DS_Store`, `*.p12`, `*.jks`, `*.keystore`, `*.key`, `*.apk`, `*.aab`, `*.zip`, `*.log`) to `Downloads` (or `CADENCE_DOWNLOADS_DIR`), with SHA-256 checksum verification on both copies and a post-zip exclusion assertion. Dry-tested cleanly (`python -m py_compile build_apk.py` exit `0`; `291` files / `9,404,963` B zip in temp dir, zero secrets/build artifacts). No APK build was run.
- **Latest batch (Full OpenRouter removal — Agents J, W, T + coordinator):** Removed all OpenRouter code, UI, routes, endpoints, and API-key slots (`Service.AUDIO`, `Service.FREE`, `openrouter/free`, `freeModels`, `free10`/`setFree10`, `recordingAI`, `allowCredits` toggle, `topicAI`, `advanced-providers`, `D.ready()`), keeping **Google Gemini (`google`)** and **NVIDIA (`nvidia`)** only. Left the 46 grammar topics under Language coach and ESL topics under Conversation coach untouched per user decision. Preserved full backward compatibility for legacy backups (`allowCredits`, `model`, `studio.freeModel`, `reportProvider:'free'`, `reportFallbacks` with `'free'`, and historical `r.provider:'free'` rows rendering as `'Legacy provider'`).
- **Residual OpenRouter scan (`app/`):** Only `Journal.java:171` remains (`head.put("allowCredits",false)` on export, preserving `storage_test.py` and safe downgrades).
- **Latest verification (`python tests/run_all.py` with `ANDROID_HOME=D:\My-Project\Cadence\build\sdk22`):** **PASS** (`RUN_ALL_EXIT:0`, `2m31s`, **14 passed, 0 failed, 1 skipped**):
  - `PASS` (14): `feedback_test.js` (`0.81s`), `grammar_test.js` (`0.49s`), `live_test.js` (`0.97s`), `memory_test.js` (`5.97s`), `test.js` (`0.44s`), `ui_test.js` (`8.34s`), `audio_test.py` (`6.70s`), `automatic_test.py` (`9.53s`), `coach_test.py` (`6.73s`), `draft_test.py` (`2.62s`), `layout_test.py` (`89.59s`), `listening_test.py` (`4.58s`), `live_audio_test.py` (`3.42s`), `storage_test.py` (`7.45s`).
  - `SKIP` (1): `phone_check.py` — requires connected Android device (Redmi Note 7 Pro) via `adb` and pinned APK.
- **Note on APK in `Downloads`:** `C:\Users\panda\Downloads\Cadence-Live.apk` (`8,484,288` B) was built **before** OpenRouter removal; rebuild with `build_apk.py` and copy to `Downloads` if you want an updated APK.
- **Earlier completed batch (Top 10 audit fixes — 5 parallel agents + Bridge wiring):** Completed all non-destructive items from [REVIEW.md](file:///d:/My-Project/Cadence/REVIEW.md) (`F-03` docs, `F-04`, `F-05`, `F-06`, `F-07`, `F-08`, `F-09`, `F-11`, `F-12`, `F-13`, `F-14`, `F-15`, `F-17`, `F-18`, `F-19`, `F-20`, `F-25` flags, `F-26`, `F-27` `VoiceArchive`, `F-28` tests). All fixes remain intact (including `coach22.js:296` inflected recall match, `Coach.java` schemas/retries/`temperature: 0.2`, `LiveSession.java` reconnect token, and `Journal.java`/`AutoBackup.java` AAD fixes).
- **Pending owner decisions (not executed):**
  1. `DECISION.md` Option 1 (delete Gradle/Kotlin/Compose/`surface21.js`).
  2. `topics23.js` sensitive-question cleanup & lazy-loading (`F-02`, `F-27`).
  3. `murphy.js` replacement (`F-01`) & legal/release docs (`F-10`, `F-24`).
  4. RTL strategy (`F-21`): logical CSS vs `android:supportsRtl="false"`.

## Top 10 fixes batch (files changed)

- **Coach Reliability (`Coach.java`, `tests/coach_test.py`):** `temperature: 0.2` on all Google `json == true` calls; typed `responseSchema` builders for `REVIEW`, `GRAMMAR_REVIEW`, `DAY`, `WEEKLY`, `WRITING`, `VOCAB`, `TRANSCRIBE`, `SHADOW`; `MIN_REVIEW_WORDS` (`80`) in `GRAMMAR_REVIEW_INSTRUCTION`; `WEEKLY_INSTRUCTION` command-ignoring text; `WRITING_INSTRUCTION` package-private; `overall_score` set to `JSONObject.NULL`; `readTimeout` `60000` ms non-audio / `180000` ms audio; 1 bounded jittered retry on `502`/`503`/`504` and numeric `Retry-After <= 5s` on `429`.
- **Android Host & Audio (`AndroidManifest.xml`, `MainActivity.java`, `LiveSession.java`, `Take.java`, `VideoPractice.java`, `tests/live_audio_test.py`):** added `fontScale|density|locale|layoutDirection` to `configChanges`; synchronized `stagedVoices`/`dead`; `WeakReference` guard in `protectVoice`; UTF-8 byte length check in `checkpoint()`; API-key AAD `"Cadence/Key/" + prefix` with legacy no-AAD fallback; Keystore unlock failure `Toast`; normalized `ACTION_SEND` MIME + drop toast + 24 KB clipboard cap; `MODE_IN_COMMUNICATION` + API 31+ communication device routing + `ACTION_AUDIO_BECOMING_NOISY`; playback `AudioAttributes` + focus in `MainActivity` & `VideoPractice`; `Take.mic` locking; `LiveSession.refreshToken()` + `liveReconnectToken` command; added `Bridge` getters `writingInstruction()`, `vocabInstruction()`, `weeklyInstruction()`, `shadowInstruction()`.
- **Storage & Backup (`Journal.java`, `AutoBackup.java`, `VoiceArchive.java`, `Archive.java`, `tests/storage_test.py`, `tests/automatic_test.py`):** decimal-safe `parseStamp()` in v1→v2 upgrade; `Journal.lastError()` codes; odd-byte WAV rounding in `VoiceArchive.protect()`; zeroing `VoiceArchive.cached` on `close()`; `AutoBackup` passphrase AAD `"Cadence/AutoBackupPass/1"` with legacy fallback + `parts.length == 2` check; categorized `errorCode` in `status()`; default `keep = 3`; `Archive` overflow guard & buffer release; expanded `loadPage` and `AutoBackup` tests.
- **Frontend & Live Protocol (`coach22.js`, `live.js`, `coaches28.js`, `app.js`, `exams.js`, `coach6.js`, `tests/memory_test.js`, `tests/live_test.js`):** fixed `coach22.js:296` inflected recall match; added `source:'spoken_fallback'` on regex-recovered recaps; fresh `liveReconnectToken` reconnect flow; moved `eslTopic` metadata and `l.word` inside `[UNTRUSTED DATA]` JSON blocks; added exact JSON context preview in `confirmSend()` and guarded coaching prompt previews in `exams.js`, `coach22.js`, `coach6.js`.
- **Build & Docs (`build_apk.py`, `README.md`, `DECISION.md`):** removed unused `--side-by-side` / `--all` flags; deterministic `ZipInfo` timestamps `(1980, 1, 1, 0, 0, 0)`; Windows NTFS ACL comment; fixed `README.md:7` R8 claim (`D8`, no R8/resource shrinking); updated `DECISION.md` APK baseline to `8,484,288` B.

## Earlier state

- Live audio, review and Android integration compiled with JDK 21 and SDK 36. The `python tests/run_all.py` run exited 1 with 13 passed, 1 failed and 1 skipped. All six Node suites and the audio, automatic, coach, draft, listening, live_audio and storage Python suites passed. Both updated feedback and memory suites passed standalone reruns.
- Chrome and Edge failed during Crashpad startup before layout assertions ran. The phone check needs a connected device and matching APK. Physical audio, Android lifecycle and real Gemini requests still need verification.
- Concurrent edits affected prompts and tutor memory. The coordinator guarded missing phrase lists in `memory.js` for older reports. Dismissed corrections are excluded from mistake counts. With memory sharing enabled, the preview may include a dismissed skill tag under `avoidRepeating`.

- Workspace: Cadence Android Java + WebView project (`applicationId app.cadence.coach.live`, `versionCode 36`, `versionName '28.0'`).
- Branch: `main` (no commit, push, or APK build performed).
- Unified learner memory (Steps 1–2) is complete and verified across all 6 Node test suites.

## Unified learner memory (Steps 1–2)

- **Step 1 (Agents A & B):**
  - `app/src/main/assets/course.js` — exported canonical `C.skillTag(value)`, `C.skillKey(value)`, `C.cleanPhrase(value)`, and conservative inflection-aware `C.normalizePhrase(value)`.
  - `app/src/main/assets/memory.js` — added `dismissedKeysFor`, `isDismissedCorrection`, `activeCorrections`, `filteredLog`, `collectDismissedTags`, `reconcileSkills(log, now)`, multi-session stable `computeFocus` (`recurring` → due `brain10` → `last?.focus` → `sound?.practice` / level default), unified `buildBriefSummary`, and persisted `state.journal.memorySnapshot` (`v:1`, no raw transcripts or `brain.notes`, rebuilt in `saveJournal()`, lazily rebuilt in `initJournal()` for old backups, merged when `state.partialLog === true`).
  - `app/src/main/assets/brain10.js` — aligned mastery and `due` suppression/reopening with `reconcileSkills` so `profile()` and `brain10()` share a single source of truth.
  - `app/src/main/assets/path.js` — updated `conciseMemory(p, report)` to emit the compact structured key-value summary (`level`, `goal`, `activeFocus`, `duePhrase` when `!report`, `avoidRepeating`, optional `Prior voice` when `!report`), capped at `<= 560` chars, never including `brain.notes` or raw transcripts.
- **Step 2 (Agent C — `memory-wiring-tests`):**
  - `app/src/main/assets/live.js` — kept `memory` in the trailing `[UNTRUSTED DATA — ...]` JSON block and tightened the `systemInstruction` note for `memory` to reference `level`, `goal`, `activeFocus`, `duePhrase`, `avoidRepeating`, and optional `Prior voice` without reciting the profile or re-drilling `avoidRepeating` skills.
  - `app/src/main/assets/review.js` — clarified `reviewText` header (`Historical hints for planning only (never score or treat avoidRepeating as active mistakes):`), added `cleanDismissedTags`, and updated `excludeCorrections` / `restoreReviewMeta` / `applyAudioReviewMeta` / `dismissCorrection` / `receiveReview` to persist canonical `ai.dismissedTags` when no remaining non-optional correction in that report shares the tag (preserving backward compatibility when absent in old backups).
  - `tests/memory_test.js` — added automated tests covering (1) cross-model tag normalization & `C.skillKey` alignment, (2) multi-session `focus` stability & fallback priority, (3) dismissed correction exclusion across `profile().recurring`, `profile().errors`, `brain10().due`, `profile().focus`, and `conciseMemory` / `avoidRepeating`, (4) inflected/punctuated phrase matching in `C.normalizePhrase`, `normalPhrase()`, and `usageByPhrase()`, and (5) `memorySnapshot` persistence, paginated `state.log` accuracy, old-backup rebuild, privacy (no `brain.notes` / transcripts), and payload budget.
  - `tests/feedback_test.js` — added consent preview and `dismissedTags` backup-restore test.
- **Tests run and results (all exit `0`):**
  - `node tests/memory_test.js` → `PASS` (exit `0`; payload on 4-session fixture: Live `180` chars / ~`45` tokens, Report `119` chars / ~`30` tokens; both `<= 560` chars / `<= 150` tokens).
  - `node tests/feedback_test.js` → `PASS` (exit `0`).
  - `node tests/live_test.js` → `PASS` (exit `0`).
  - `node tests/ui_test.js` → `PASS` (exit `0`).
  - `node tests/test.js` → `PASS` (exit `0`).
  - `node tests/grammar_test.js` → `PASS` (exit `0`).
- **Follow-up noted (unowned file, not edited):**
  - `app/src/main/assets/coach22.js:296` — `r.spoken?.includes(normalPhrase(word))` should be updated to `.some(x => normalPhrase(x) === normalPhrase(word))` so inflected/punctuated `spoken` entries match consistently.
- **Unverified / not run in this step:** Python/Java suites, `layout_test.py`, APK build, on-device tests, live Gemini requests. No commit or push performed.

## Live audio, review reliability and Android integration

- Agent A updated `LiveSession.java` and `live.js`. Voice communication playback uses a bounded 90-second buffer, independent blocking capture/playback workers and native microphone levels. Overflow drops the oldest queued samples.
- Agent B updated `Coach.java`, `review.js`, `tests/feedback_test.js` and `tests/memory_test.js`. Google speaking reviews use a schema and temperature 0.2. Audio uploads stream in blocks. Learner speech below 80 words gets coaching without a level estimate. Reports support correction dismissal and prompt versions.
- Agent C updated `MainActivity.java` and `app.js`. Nine background jobs use a managed pool that drains on destruction. Recording playback prepares asynchronously. Five cue waveforms are cached, and teardown releases active tracks. The bridge escapes line separators, supports modern Back and system bar APIs, and loads journal summaries in groups of 100 before initializing memory. Reports and Progress request the local grammar index on demand. Dismissal and restore hooks are wired.
- The coordinator integrated `Journal.java` and `coach22.js`, and extended `tests/coach_test.py`, `tests/live_audio_test.py`, `tests/live_test.js`, `tests/storage_test.py` and the journal paging test in `tests/memory_test.js`. Legacy data and full backups remain supported.
- Targeted checks passed with `node tests/memory_test.js`, `node tests/feedback_test.js`, `node tests/live_test.js`, `python tests/coach_test.py`, `python tests/live_audio_test.py` and `python tests/storage_test.py`. Full Java source compilation passed using JDK 21, SDK 36 and Java 8 source/target settings with deprecation notices.
- Device and live Gemini checks remain outstanding. No APK build, installation, commit or push.

## Earlier work

- **Task and owner:** Parallel multi-agent batch (`test-fixes`, `manifest-and-docs`, `frontend-perf-ux`, `journal-pagination`, `build-decision-doc`, `today-redesign-plan` + coordinator lazy-load wiring).
- **Files modified / created in this batch:**
  - `tests/audio_test.py`, `tests/automatic_test.py`, `tests/coach_test.py`, `tests/draft_test.py`, `tests/live_audio_test.py`, `tests/storage_test.py` — added `shutil.which('javac')` fallback when `JAVA_HOME` is unset (handles standard `parent.parent/bin` and Windows Oracle `javapath_target_*` layouts).
  - `app/src/main/AndroidManifest.xml` — changed `BackupJob` from `android:exported="true"` to `android:exported="false"` (kept `BIND_JOB_SERVICE`).
  - `README.md` — confirmed already aligned at `28.0` / `versionCode 36` (lines 1, 3, 5, 7 from prior turn).
  - `app/src/main/assets/index.html` — removed synchronous `<script src="murphy.js"></script>`.
  - `app/src/main/assets/grammar.js` — added `murphyUnits()`, `murphyCount()`, `murphyTitle()`, `buildGrammarIndex()`, cached `loadMurphy()` with `role="status"` loading state and `role="alert"` Retry (`retryBook`).
  - `app/src/main/assets/app.js`, `app/src/main/assets/material.js`, `app/src/main/assets/platform10.js` — updated 4 remaining direct `Murphy` references to `murphyCount()` / `murphyTitle()`.
  - `app/src/main/assets/journal20.js`, `app/src/main/assets/style.css` — added accessible `<input type="range" id="scrub20">` playback scrubber (keyboard arrows, tabular timestamps, M3 tokens only, reduced-motion safe) wired to existing `play`/`seek20`/`speed20` bridge commands.
  - `app/src/main/java/app/cadence/coach/Journal.java` — added `synchronized String loadPage(int limit, int offset)` reusing shared `writeRows(...)` decryption/AAD logic (schema, AAD, backup format, and `load()` unchanged).
  - `tests/grammar_test.js`, `tests/memory_test.js`, `tests/ui_test.js`, `tests/feedback_test.js`, `tests/layout_test.py` — explicitly load `murphy.js` before `grammar.js` in synchronous test harnesses after removing it from `index.html`.
  - `DECISION.md` — new build-path decision memo recommending Option 1 (`build_apk.py` only, removing uncompiled Gradle/Compose/Kotlin scaffolding) with APK size breakdown and 8-step migration plan.
  - `PLAN.md` — new Today redesign plan for a single 10–15 min daily loop (`Warm-up → Speak Live → Fix one correction → Recall check`), handler/storage reuse, 5 bounded tasks, and 8 open product questions.
- **Pre-existing/external edits preserved untouched:**
  - `app/src/main/assets/live.js`, `app/src/main/java/app/cadence/coach/Coach.java`, `app/src/main/java/app/cadence/coach/LiveSession.java` (and related edits in `tests/coach_test.py`, `tests/live_audio_test.py`, `tests/live_test.js`).
  - Untracked `AGENTS.md`, `HANDOFF.md`, `PROJECT_STATUS.md`, `tests/run_all.py`.
- **Tests run and results:**
  - Node suites (explicit command):
    - `node tests/live_test.js` → `PASS` (exit `0`)
    - `node tests/ui_test.js` → `PASS` (exit `0`)
    - `node tests/test.js` → `PASS` (exit `0`)
    - `node tests/feedback_test.js` → `PASS` (exit `0`)
    - `node tests/grammar_test.js` → `PASS` (exit `0`)
    - `node tests/memory_test.js` → `PASS` (exit `0`)
  - Python JDK tests with `JAVA_HOME` set and with `JAVA_HOME` unset: `6/6 PASS` (exit `0`); missing both `JAVA_HOME` and `javac` raises `RuntimeError`.
  - Unified runner `python tests/run_all.py` → exit `0` (`2m43s`):
    - `PASS` (14): `feedback_test.js` (`0.69s`), `grammar_test.js` (`0.42s`), `live_test.js` (`0.81s`), `memory_test.js` (`6.61s`), `test.js` (`0.44s`), `ui_test.js` (`7.84s`), `audio_test.py` (`7.03s`), `automatic_test.py` (`8.73s`), `coach_test.py` (`5.14s`), `draft_test.py` (`2.69s`), `layout_test.py` (`100.72s`), `listening_test.py` (`7.56s`), `live_audio_test.py` (`4.19s`), `storage_test.py` (`8.50s`).
    - `SKIP` (1): `phone_check.py` — requires connected Android device (Redmi Note 7 Pro) via `adb` and pinned APK.
    - Helpers ignored: `device.js`, `screens.js`, `render.py`, `run_all.py`.
  - Scratch JVM probe verified `Journal.loadPage` edge cases, ordering, clamping, staging isolation, and AAD mismatch throwing `IllegalStateException`.
- **Unverified / limitations:**
  - Real-device playback scrubber sync: elapsed time while playing is a client-side `250ms` estimate scaled by `rate20` until native `MainActivity.java` pushes periodic `MediaPlayer.getCurrentPosition()` updates.
  - Real-device lazy load of `murphy.js` inside Android WebView (`file:///android_asset/`), `BackupJob` scheduling with `exported="false"`, `Journal.loadPage` inside Android SQLite, and `phone_check.py`.
  - No APK build, commit, or push was run.
- **Next action:**
  - Review `DECISION.md` (approve/reject Option 1 Gradle removal) and answer the 8 open product questions in `PLAN.md`.
  - Consider adding a permanent `loadPage(...)` assertion in `tests/storage_test.py` and a lazy-load test case in `tests/` (plus verifying `#scrub20` in `layout_test.py` on a journal recording fixture).
  - Build and test the `28.0` APK on-device when requested.

## Update after each task

- **Task and owner:** Prompt tightening & determinism (`coach-prompts` + `live-voice-prompt` parallel subagents + coordinator reconciliation).
- **Changed files:**
  - `app/src/main/java/app/cadence/coach/Coach.java` — added `static final int MIN_REVIEW_WORDS=80;` (used in both `REVIEW_INSTRUCTION` and `GRAMMAR_REVIEW_INSTRUCTION`), restructured `VOCAB_RULES`/`VOCAB_INSTRUCTION`/`LEARNING_RULES`/`REVIEW_INSTRUCTION` into bulleted sections (`ROLE`, `SAFETY`, `QUOTES`, `RUBRIC`, `CORRECTIONS & VOCAB`, `LIMITS`) keeping all 42 JSON keys and safety/rubric/quote rules intact, ensured `generationConfig.put("temperature",0.2)` on all `json == true` calls in `googleContent()` (including `transcribeChunk()` which delegates to `googleContent(null,instruction,wav,true)`), and preserved the concurrent `Wav` streaming + `reviewSchema()` changes already present in `Coach.java`. `promptVersion` does not exist in `Coach.java`, so no new field was added.
  - `app/src/main/assets/live.js` — tightened `liveInstructions` and `GeminiLive.connect` `setup.systemInstruction`, moved `scene`/`reference`/`coaching10`/`word`/`memory` into a single trailing `[UNTRUSTED DATA — ...]` JSON block (preserving ESL Q&A, mock exam, role-play, and `pronunciation_note` closing-recap rules), and fixed `adapt` guard from `l.adaptive||!l.check` to `l.adaptive&&!l.check`.
- **Tests run and results:**
  - `node tests/live_test.js` → `PASS` (exit `0`)
  - `node tests/feedback_test.js` → `PASS` (exit `0`)
  - `node tests/memory_test.js` → `PASS` (exit `0`)
  - `node tests/grammar_test.js` → `PASS` (exit `0`)
  - `node tests/ui_test.js` → `PASS` (exit `0`)
  - `python tests/coach_test.py` → `PASS` (exit `0`, after temperature fix; `python3` resolves to the Windows Store stub, so `python` was used with `javac` + `ANDROID_HOME=C:\Users\panda\AppData\Local\Android\Sdk`)
- **Remaining work or risks:**
  - `Live` total `systemInstruction` for normal calls (`adaptive:true`) is 360 words because `partnerInstructions` (`partner.js`, unowned) contributes 168 words; `live.js`-owned prose alone is 167 words (`adaptive:true`) / 134 words (`adaptive:false`).
  - `MIN_REVIEW_WORDS` changed from `30` to `80` in both `REVIEW_INSTRUCTION` and `GRAMMAR_REVIEW_INSTRUCTION` per request; monitor short-turn evaluations.
  - Full `tests/run_all.py`, APK build, and on-device testing were not run.
- **Commit or branch, if applicable:** No commit or push performed.
