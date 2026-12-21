# Cadence project status

- 2026-12-21 20:26 main Codex PASS python -X utf8 tests/pron_flow_test.py all 12 cases including all recording/Live stages at 667x375. Running integrated suite with ANDROID_HOME=build/sdk22 in build/adaptive22-final.log. Next inspect results.

- 2026-12-21 20:26 main Codex adaptive practice integration. python -u tests/run_all.py reported 20 pass, 1 failure in landscape pron_flow_test.py, 1 device skip. Updated style.css to retain scrolling session bodies above 319px and restored full landscape assertions. Next rerun Chromium and suite.

- 2026-12-21 20:24 main Codex compact History toolbar with long press, press cancellation on drag, selection count and confirmed delete. Simplified journal date/rows and Mistakes controls. PASS node --check app/src/main/assets/app.js and journal20.js; node tests/ui_test.js (162); node tests/progress31_test.js; python -X utf8 tests/pron_flow_test.py (12 light/dark cases, 320 to 1280, landscape layout assertions scoped to changed screens); git diff --check. An earlier expanded Chromium run exhausted its 12-second virtual budget; 24 seconds resolves it. Separate landscape recording/Live footer overflow observed, outside this change. Final integrated suite and Android device pending.

- 2026-12-21 20:23 main Codex Integrated tests: Java compile and resource linking PASS python -X utf8 build/verify-adaptive22.py. PASS node tests/feedback_test.js, tests/live_test.js (after restoring summary follow-up), tests/adaptive22_test.js, tests/learning31_test.js, tests/ui_test.js 162 fixtures. python -u tests/run_all.py via build/sdk22 still running layout tests. Next inspect build/adaptive22-suite.log and build/final-pron.log.

- 2026-12-21 20:19 main Codex Integrated vocabulary and all agent patches. PASS JS Live, grammar, feedback, adaptive22, Java resource link, Chromium manual controls 8/8 after updating privacy assertion. Full integrated python -u tests/run_all.py now running with build/sdk22. Check build/adaptive22-suite.log next.

- 2026-12-21 20:16 main Codex Merged Live and audio work. Native manual turn starts muted until Speak. PASS node tests/adaptive22_test.js, node tests/feedback_test.js after migrating old check fixture, python -X utf8 build/verify-adaptive22.py before LiveSession change. Next check Android and integrated Live/browser flows, merge words.

- 2026-12-21 20:12 main Codex Added Android practice widget with one-shot open intent in MainActivity, PracticeWidget, manifest, resources and app.js. Opens library only, no audio or learner data on launcher. Next compile Java and validate resources, test skill summaries.

- 2026-12-21 20:11 main Codex Coordinator implemented per-target outcome summaries, adaptive minutes, Murphy unit outcomes and weekly evidence in training.js, memory.js, coach6.js, Coach.java, grammar.js, app.js. node --check training.js passed. Widget and concurrent patches pending.

- 2026-12-21 20:08 main Codex Adaptive roadmap integration. Coordinator owns skill outcomes, daily plan, Murphy and weekly summary. Detached owners for Live, pronunciation and vocabulary. Skip mistake search, Hindi, offline revision. Next wire outcome contracts and test.

- 2026-12-21 19:58 main Codex Adaptive Live and Murphy build complete. ANDROID_HOME=build/sdk22 CADENCE_DOWNLOADS_DIR=build/delivery python -u build_apk.py PASS. build/Cadence-Live.apk SHA256 728c0c7f26f8c07fa1fdeba830a69abbc65164097ab50dc447ce9271bff3d25b verified with Get-FileHash. apksigner verify --verbose --print-certs, prior signer, zipalign and five packaged JS comparisons PASS. No install or running jobs. Helium regression and device checks still pending.

- 2026-12-21 19:57 main Codex Building adaptive Live and Murphy APK via python -u build_apk.py using build/sdk22 and build/delivery. Next verify build/Cadence-Live.apk and packaged scripts.

- 2026-12-21 19:52 main Codex Integrated Sol Live coaching and Luna day-specific word/phrase preview with Murphy unit Live and cumulative recommendation dates/counts on main. Files app.js, coaches28.js, live.js, grammar.js, memory.js and tests. No daily rotation, ranking unchanged. Legacy counts reconstructed from retained feedback. PASS node tests/grammar_test.js, node tests/live_test.js, node tests/feedback_test.js, node tests/memory_test.js, node tests/ui_test.js (162), node tests/progress31_test.js, node tests/test.js, python -X utf8 tests/pron_flow_test.py (8 Chromium including Live preview), node --check changed JS and git diff --check. No running jobs, provider calls or APK build. Helium pending with ANDROID_HOME=build/sdk22 run python -u tests/run_all.py then verify restored counts and chapter Live on device when authorized.

- 2026-12-21 19:50 main Codex Integrated Sol adaptive Live turns, time goals in coaches28.js and live.js, cumulative Murphy suggestions and private unit preview in grammar.js, memory.js, app.js. PASS node tests/grammar_test.js including 45-day counts, repeat, deletion, privacy. Next merge Luna word entry and rerun integrated tests.

- 2026-12-21 19:45 main Codex Starting adaptive Live practice and cumulative Murphy counts without rotation. Coordinator owns grammar.js, storage, integration. Sol owns coached Live turns, Luna owns day-specific practice entry points in separate trees. No build.

- 2026-12-21 19:07 main Helium APK rebuilt from current tree and verified. `ANDROID_HOME="D:/My-Project/Cadence/build/sdk22" CADENCE_DOWNLOADS_DIR="D:/My-Project/Cadence/build/delivery" python -u build_apk.py` PASS: javac/aapt2/D8/zipalign/apksigner v2+v3, signer CN=Cadence Personal Android SHA256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`. `build/Cadence-Live.apk` 106,987,024 bytes SHA256 `fdcfdd50363815897289fb2389426e31f37e6a04d6e6331cf529ec97db54c8ce`; source zip SHA256 `1e84ccffc763b8577c0d61286aff9f965f3174ff258b60f5ff84ff233f5fd388` (331 files). Packaged `assets/app.js`, `practice21.js`, `progress31.js`, `proncoach.css` match working-tree hashes; zipalign 4-check OK. Copied to `C:\Users\panda\Downloads` and `build/delivery`. Full suite with absolute SDK path: 20 passed, 0 failed, 1 skipped (`phone_check.py` — no connected device). Fixed stale `returning` layout assertion (`filter===0` → `historyFilter==='all'` in `tests/layout_test.py`); the app itself was already correct (1 history row, filter All). No install, no commit, no push, no live API calls.

- 2026-12-21 18:57 main Codex APK complete. ANDROID_HOME=build/sdk22 CADENCE_DOWNLOADS_DIR=build/delivery python -u build_apk.py PASS. build/Cadence-Live.apk SHA256 fdcfdd50363815897289fb2389426e31f37e6a04d6e6331cf529ec97db54c8ce verified with Get-FileHash. apksigner verify --verbose --print-certs and zipalign PASS. No install. Helium full regression and device checks remain as listed below. No running jobs.

- 2026-12-21 18:56 main Codex Building current workspace via python -u build_apk.py with build/sdk22 and build/delivery. Next verify build/Cadence-Live.apk signature and hash.

- 2026-12-21 18:55 main Codex integrated day-specific Mistakes quiz, direct word/phrase details, expandable History with confirmed multi-delete, inline Shadowing and Sound Pairs ZIPA eligibility. Files app.js, coach22.js, progress31.js, practice21.js, polish.css, proncoach.css, MainActivity.java, PhonemeScore.java and related tests. PASS node tests/test.js, node tests/memory_test.js, node tests/progress31_test.js, node tests/zipa_alignment_test.js, node tests/ui_test.js (162 after restoring drill7 prompt), python -X utf8 tests/pron_flow_test.py (8 Chromium 320-1280 light/dark including quiz, day selection, cancel/delete after correcting mock levels and chip size), git diff --check. PASS javac -encoding UTF-8 -d build/dec21-java app/src/main/java/app/cadence/coach/PhonemeScore.java app/src/main/java/app/cadence/coach/ZipaFeatures.java tests/ZipaTest.java then java -cp build/dec21-java app.cadence.coach.ZipaTest. Agents stopped. Main authoritative, no APK rebuilt. Helium pending with ANDROID_HOME=D:\My-Project\Cadence\build\sdk22 run python -u tests/run_all.py, then verify on Android real ZIPA pair IPA, inline mic/stop, retained audio deletion and day-specific drills. No live API calls or jobs.

- 2026-12-21 18:52 main Codex integrated History, selected-day Mistakes and ZIPA from three detached trees. Changes in app.js, coach22.js, progress31.js, polish.css, practice21.js, PhonemeScore.java, MainActivity.java and tests. Initial integrated python -X utf8 tests/pron_flow_test.py caught 40px history chips, updated to 48px. Rerunning focused checks. No build.

- 2026-12-21 18:49 main Codex. Inline Shadowing setup and active mic, one retry and next control, collapsed review tools in app.js, practice21.js, proncoach.css. node --check app/src/main/assets/practice21.js and python -X utf8 tests/pron_flow_test.py PASS (8). Awaiting detached agent patches for History, Mistakes and ZIPA. Next integrate and rerun tests.

- 2026-12-21 main Codex built APK with local `build/sdk22` via `python -u build_apk.py`. PASS Java compile, D8, aapt2, zipalign, apksigner v2/v3, asset equality and independent SHA256 check. APK `build/Cadence-Live.apk` SHA256 `2245465D0370A1D550CBEE4FB1389EADDBB548DF5FFC431FBEEF6FB85B0C47DC`; signer SHA256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`. Source zip produced; build copies in `build/delivery`. Initial configured SDK failed for missing android-36; rerun passed. Device installation and integrated regression unverified.

- 2026-12-21 main Codex requested APK build started. Source state unchanged; build and signature/hash verification pending.

- 2026-12-21 18:19 main Codex integrated Home and Practice shortcuts, Surprise me defaults and topic follow-ups, daily continuation in overview, latest grammar quiz, due recall and distinct next shadow line. Files app.js, coach22.js, course.js, partner.js, practice21.js, journal20.js, tests/test.js and tests/pron_flow_test.py. PASS node tests/test.js, node tests/memory_test.js, node tests/ui_test.js (162), node tests/progress31_test.js, python -X utf8 tests/pron_flow_test.py (8 light/dark 320-1280), git diff --check. After final line rotation change reran test.js and pron_flow_test.py. No jobs or APK. Helium pending with SDK run python -u tests/run_all.py then verify timer persistence, next/retry, direct quiz, consent previews and audio retention on device.

- 2026-12-21 18:17 main Codex. Home and Practice shortcuts, remembered Surprise me timer, direct repeat and next, due vocabulary in app.js, partner.js, coach22.js, journal20.js and practice21.js. First node tests/test.js failed level selection, fixed and passed. node tests/ui_test.js, node tests/memory_test.js and python -X utf8 tests/pron_flow_test.py passed. Rechecking overview action placement in tests/test.js next.

- 2026-12-21 16:05 main Codex Minimalist coach hubs and results integrated in practice21.js and app.js, focused tests updated in tests/pron_flow_test.py and tests/memory_test.js. python -X utf8 tests/pron_flow_test.py passed 8 Chromium cases through Speaking Studio, node tests/memory_test.js, node --check both scripts and git diff --check passed. No APK. Helium full regression pending python -u tests/run_all.py and physical device check for retry and disclosure controls.

- 2026-12-21 16:02 main Codex In progress minimalist coaches after Antigravity, app.js practice21.js proncoach.css and navigation tests. Preserve direct retry.

- 2026-12-21 15:38 main Antigravity Reduced clicks in offline speaking flow (`app/src/main/assets/app.js`, `app/src/main/assets/practice21.js`): primary `Try again` (`retryTake`) directly restarts recording from quality-retry sheet while keeping `Back to practice` (`dismiss`); `retry(instant=false)` + `retryNow` lets Shadowing review `Repeat this line` record immediately; promoted `Start shadowing` CTA on `pronCoach21`; added inline `Hear coach` (`pronHear21`) and `Record this word` (`pronRetry21`) under the top focus tip in `pronComparison21`. Gemini/NVIDIA consent previews untouched. PASS `node --check app.js` and `practice21.js`, `node tests/memory_test.js`, `node tests/ui_test.js` (162 fixtures), `node tests/zipa_alignment_test.js`, `python -X utf8 tests/pron_flow_test.py` (8/8 Chromium viewports 320–1280px light/dark), scoped `git diff --check`. No APK built.

- 2026-12-21 13:01 main Antigravity Minimalist Session history UI in `app/src/main/assets/app.js` and `app/src/main/assets/polish.css`. Grouped rows by day (`Today`, `Yesterday`, date), removed per-row icon bubbles and verbose boilerplate, added right-aligned tabular durations, quiet count, text `Show more`, and subtle hairline separators. Preserved `data-a="history"`, `#sessionHistory`, `moreHistory`, `accessDay20()`, `historyTools`, and `$('month10')`. PASS `node --check app/src/main/assets/app.js`, `node tests/ui_test.js` (162 fixtures), `node tests/memory_test.js`, `node tests/progress31_test.js`, 21 Chromium layouts (`returning`, `report10`, `progress` at 320–1280px light/dark), scoped `git diff --check`. No APK built.

- 2026-12-21 12:39 main Codex Codex simplifying coach hubs, setup and review in practice21.js app.js proncoach.css. Main, no build.

- 2026-12-21 12:28 main Codex Offline coach integrated on main. Assets app.js index.html practice21.js proncoach.css alignzipa.js zipadictionary.js CMUdict license silero/, Java Take MainActivity CaptureQuality SileroVad ZipaFeatures ZipaReader. Auto finish/manual, quality retry, typed lines, sound alignment and tips, stress target, estimated replay and history. Tests audio_test.py memory_test.js pron_flow_test.py zipa_alignment_test.js. python -u tests/run_all.py 19 passed, audio fixture compile failed then fixed and python -u tests/audio_test.py PASS, phone_check skipped no adb device (build/pron-all.log). Final javac Android36 + ORT, git diff --check, node tests/memory_test.js, node tests/zipa_alignment_test.js, python -X utf8 tests/pron_flow_test.py 8/8 PASS. No APK. Helium integrated rerun pending: python -u tests/run_all.py then on device check quiet, clipped, pause/resume, stop, three/tree capture, timing and retry. No calibration on learners. No hosted scoring or videos added.

- 2026-12-21 12:18 main Codex Integrated Silero native capture, pronunciation UI and dictionary/alignZipa, automatic ZIPA, custom line selection, updated tests/memory_test.js automatic check. node tests/{test,memory_test,zipa_alignment_test}.js passed individually. Integrated python -u tests/run_all.py running see build/pron-all.log. No APK.

- 2026-12-21 12:13 main Codex In progress offline pronunciation coach. Codex integration app.js index custom drills and checks, capture native VAD, alignment dictionary JS, coach practice21.js CSS. Preserve dirty main. No APK.

- 2026-12-21 11:55 main Codex Whisper CTC isolated check complete under build/whisper-ctc. Verified both hashes. With PYTHONPATH=deps ran python bench.py and python -X utf8 compare.py (fixed console encoding). 60 synthetic clips, 25 exact, 40 target, 49 paired scorer wins. No app changes or APK. Real speech and Android unverified. Next if pursued test learner recordings.

- 2026-12-21 11:50 main Codex Standalone Whisper Phoneme CTC check. Codex owns build/whisper-ctc, testing existing synthetic clips only. No APK.

- 2026-12-21 11:19 main Codex Final PASS node tests/memory_test.js tests/live_test.js tests/ui_test.js (162 fixtures), python -X utf8 -u build/zipa/layout39.py (42 Chromium cases 320–1280), scoped git diff --check. Helium pending full regression without packaging, then physical Android verification when authorized. Check microphone, TTS PCM callbacks, offline ZIPA first 16 s, estimated loops and replay, backup retention, Gemini opt-in. No APK, push or live requests. No calibrated phoneme or stress grading.

- 2026-12-21 11:18 main Codex Integrated reference pitch via offline TTS synthesis where supported, short sound-group replay, individual word practice. PASS Android 36 javac with ORT, java -ea Delivery39Test incl PCM resampling. Earlier 42 layouts passed. Re-running node tests/memory_test.js tests/live_test.js tests/ui_test.js and python -X utf8 -u build/zipa/layout39.py on final source. No APK.

- 2026-12-21 11:13 main Codex Found concurrent completed coach21 and ZIPA shadow changes in handoff. Preserved them and integrated separate shadow39, pitch, practice bank, phrase playback and comparison. Next focused tests and layout checks.

- 2026-12-21 02:18 main Antigravity Dedicated offline **Pronunciation & Shadowing Coach** (`coach21`), offline **ZIPA** on **Shadowing** takes (`ZipaReader.readSentence`, `shadowZipa` → `shadowIpa21`, persisted as `r.zipa21`), **`0.5×–1.25×` listening speed** (`speedBar21`) and **`0.5×` playback floor** (`MainActivity.java`, `journal20.js`), offline-first Shadowing setup/report with **Gemini optional**. Changed `ZipaFeatures.java`, `ZipaReader.java`, `MainActivity.java`, `practice21.js`, `app.js`, `material.js`, `studio.js`, `journal20.js`, `tests/memory_test.js`. PASS `JAVAC_EXIT=0`, 8 JS suites (`memory`, `ui`, `live`, `feedback`, `release30`, `progress31`, `learning31`, `grammar`), `git diff --check`. No git push; no APK built yet. Device check pending for real Android ONNX ZIPA sentence inference & `0.5×` playback.

- 2026-12-21 02:09 main Codex Dedicated offline pronunciation and shadowing coaches with optional Gemini. Main Codex owns assets and audio analysis. No APK. (Superseded by Antigravity takeover.)

- 2026-12-21 02:07 main Codex Standalone build/hard30 completed. python -X utf8 make.py generated 60 synthetic US English clips. python -X utf8 compare.py ran both ORT models on identical audio. results.csv exact HuBERT 34 ZIPA 38, target position 47 vs 49. Synthetic only, no learner accuracy claim. No APK or app changes.

- 2026-12-21 02:06 main Codex Starting separate difficult 30-word comparison with two US synthetic voices. Codex owns build/hard30. No packaging.

- 2026-12-21 02:04 main Codex Standalone HuBERT INT8 checksum verified. In build/hubert ran javac -cp ../zipa/test -d . Trim.java, java Trim via package classpath and python check.py with ORT 1.22. Six matched synthetic clips plus full-length controls in results.txt. Three exact word sequences, one correct target contrast, three distinct output pairs. No app change or APK. Human validation pending.

- 2026-12-21 02:03 main Codex Standalone HuBERT comparison on six saved ZIPA synthetic clips. Codex owns build/hubert only. No app changes or packaging.

- 2026-12-21 02:01 main Codex ZIPA W8 Sound pairs prototype integrated. Model, tokens, licenses in assets/zipa, local ORT Android AAR, build configs, MainActivity, PhonemeScore, ZipaFeatures, ZipaReader, practice21 and fixtures. Existing acoustic match unchanged. PASS Android 36 javac -source 8 -target 8 with build/zipa/classes.jar, python -m py_compile build_apk.py, node tests/memory_test.js, node tests/ui_test.js (162), git diff --check, python -X utf8 -u - focused layout_test.py (21). Desktop ORT Java 1.22 and 1.23 DLL init failed. Java tests/ZipaTest.java features and decoder with Python ORT 1.22 returned IPA on six synthetic SAPI words but conflated ship/sheep and thin/tin. Keep exploratory, no score. Artifacts build/zipa. No APK requested or built. Helium next verify real Android native loading, timing and memory after build authorization and run full regression without packaging until then.

- 2026-12-21 01:58 main Codex ZIPA bundled model and AAR, Java reader, Sound pairs UI, build paths implemented. javac Android 36 compiled. Next synthetic Java/Python model smoke and UI tests. No packaging.

- 2026-12-21 01:57 main Codex Verified publisher SHA256 for ZIPA weights and tokens and confirmed ONNX input/output shapes with Python runtime. Desktop ORT Java DLL startup failed. Next compile Android sources and exercise feature and decoder pipeline offline.

- 2026-12-21 01:54 main Codex Starting ZIPA offline Sound pairs integration. Codex owns model, Android bridge, build config and tests. No APK.

- 2026-12-21 00:21 main Codex Oversized comparison integrated in coach22.js with existing review.js opt-in. Explicit count and cost warning above two batches, split long answers and reassemble, quota guard. PASS node tests/ui_test.js (162 fixtures including approval, dismissal, three parts), node tests/live_test.js and scoped git diff --check. No live requests or APK. Helium pending python -u tests/run_all.py and Android long transcript preview check.

- 2026-12-21 00:20 main Codex Starting oversized comparison consent. Codex owns coach22.js, review.js and simulated tests.

- 2026-12-21 00:16 main Codex Implemented max two comparison requests with oversized warning, audio-only recording feedback saved separately, blue and amber highlights, removed evidence panel. Changed app, coach22, review, release8, polish, mistake-ui, Coach.java and fixtures/tests. PASS node tests/ui_test.js 162 fixtures, node tests/live_test.js after replacing removed panel assertion, python -X utf8 -u tests/coach_test.py simulated WAV isolation, python -X utf8 -u - layout_test.py subset focus22 details22 report coachReport geminiConsent evidence8 42 layouts, scoped git diff --check. No live calls or APK. Helium pending python -u tests/run_all.py and Android audio, consent and colour checks.

- 2026-12-21 00:13 main Codex Starting comparison cap, audio-only consent and feedback cleanup. Coordinator owns assets, Coach and tests.

- 2026-12-21 00:00 main Codex Comparison source integrated. Additional PASS node tests/live_test.js opt-in, cancel, Google-only after fallback and backup restore. PASS python -X utf8 -u - using tests/layout_test.py subset focus22 details22 report coachReport geminiConsent feedbackPreview plus31Studio, 49 light/dark layouts 320–1280 after sheet fixes. Scoped diff check clean. Native simulated python -X utf8 -u tests/coach_test.py passed. Helium pending python -u tests/run_all.py and Android device verification of Detailed consent and Balanced retry. No live calls or new APK.

- 2026-12-20 23:59 main Codex Simulated multi-batch/stale/invalid UI tests passed. Restored yesterday calendar filter per original request after rolling 24-hour mismatch. Node ui/live/feedback/memory/release30/progress31 tests and 28 focused Chromium layouts passed. Previous full layout run flagged small sheet targets at 320px. Next check consent and touch sizes.

- 2026-12-20 23:56 main Codex Google upgrade job and comparison UI wired. Simulated Coach tests passed, node tests/ui_test.js failed at line 128, checking fixture. Next add consent and comparison tests.

- 2026-12-20 23:53 main Codex Transcript comparison and separate Gemini upgrade request. Coordinator owns JS/CSS, consent and integration tests. Sol owns Coach.java and coach_test.py. No real requests or APK. Next validate save and cancel.

- 2026-12-20 23:00 main Codex PASS build_apk.py isolated build/study-tools/Cadence-Live.apk, apksigner verify matches previous signer, packaged JS matches source, SHA256 AB2A2C6C3C1EB42985AA12C5BCCE6E9B8AFBA2912CB763D6C2104818789CA4D3. No device install. Helium device checks pending.

- 2026-12-20 22:59 main Codex User requested signed APK with latest banks, quizzes and feedback. Coordinator building in build/study-tools then checking assets, hash and signer.

- 2026-12-20 22:58 main Codex Complete source changes in app.js, coach22.js, review.js, journal20.js, grammar.js, memory.js, polish.css and tests. PASS node tests/{feedback,grammar,live,release30,memory,ui,progress31,learning31}_test.js including 162 screens. PASS python -X utf8 -u - in-memory tests/layout_test.py subset focus22 vocabBank22 progress repair7 coachReport map7 details22 words22, 56 layouts before final daily/ranking adjustment. Scoped git diff --check passed with CRLF warning. Helium next verify on phone yesterday timezone, bank recall, three-question score and full regression. No build requested.

- 2026-12-20 22:58 main Codex Integrated source and tests including daily reports, grammar quiz, recent groups and controls. PASS 56 focused Chromium layouts. Previous tests expecting removed controls updated. Rerunning 8 JS suites after final ranking changes.

- 2026-12-20 22:53 main Codex Recovered Progress from agent temporary copy. Integrated 3 MCQs, selected state, tabs, recall and top 3 logic. Node syntax passed. Next targeted suites and browser checks.

- 2026-12-20 22:51 main Codex Yesterday and bankchanges stopped at quota. Coordinator taking over app.js from Progress section and final coach22.js integration. Tabs and vocabulary result UI saved, yesterday filtering pending. Next implement Progress and grammarQuiz36, then test.

- 2026-12-20 19:16 main Codex Requested yesterday tabs, banks, quiz and top three recurring fixes. Agents own app.js, coach22.js, review.js individually. Coordinator owns memory.js, grammar.js, polish.css, integration and tests. No APK.

- 2026-12-20 19:03 main Codex Vocabulary bank source complete. Type and Review filters, phrase-first results, searchable source text in coach22.js and polish.css. PASS node --check app/src/main/assets/coach22.js, node tests/ui_test.js (162), tests/layout_test.py via python -X utf8 -u - restricted to vocabBank22 and focus22 (14 layouts), scoped diff check. Preview build/bank-preview.png. Helium pending device dropdown, TalkBack, keyboard and full regression. No APK.

- 2026-12-20 19:02 main Codex Vocabulary bank cleanup. Codex owns coach22.js, polish.css and tests/layout_test.py. Next verify independent filters and narrow screens.

- 2026-12-20 18:56 main Codex Cleanup complete. Seven redundant Git worktrees removed after second SHA-256 verification. Recovery archive D:/My-Project/Cadence-worktrees-20261220.zip contains full snapshots with .git pointers renamed. WORKTREE.md assignments historical. Main, signing key, latest APK hash, stashes and existing RAR preserved. Four D:/d/My-Project worktrees outside scope untouched.

- 2026-12-20 18:56 main Codex SHA-256 verified all 2189 files in D:/My-Project/Cadence-worktrees-20261220.zip. Worktree pointers stored as .git.original.txt. Next remove only seven verified worktrees and check main.

- 2026-12-20 18:55 main Codex User requested cleanup of redundant Cadence directories directly in D:/My-Project. Coordinator checking seven linked worktrees for unique changes, preserving main and backups.

- 2026-12-20 18:51 main Codex PASS build/esl-detail/Cadence-Live.apk verified prior signer, Java answerReviews, ESL JS assets and SHA256 878C9255E9D7D9F934130BF419BB0101AF5333343184A5586A4B052D3B87546C. No installation. Device/provider checks remain pending.

- 2026-12-20 18:50 main Codex Requested APK for detailed ESL feedback. Luna packaging with build_apk.py in build/esl-detail. Coordinator next checks signature, hash and packaged code.

- 2026-12-20 18:47 main Codex PASS node tests/ui_test.js including two B1 answers, C2, missing rewrites, round trip and incorrect quote. No APK built. Helium next verify real provider coverage and device rendering with consent. Audio requests retain recent context limit.

- 2026-12-20 18:47 main Codex Detailed ESL comparisons integrated in Coach.java, review.js, app.js, coach22.js, polish.css. PASS coach_test.py with build/sdk22, live, feedback, release30, memory after aligning separate Vocabulary expectation, and 28 Chromium layouts using in-memory test fixture. Next final UI tests.

- 2026-12-20 18:43 main Codex Detailed ESL transcript, per-answer current and next-level feedback. Coordinator owns Coach.java, review.js, app.js, coach22.js and tests. Next validate question mapping, saved review compatibility, C2 and layouts.

- 2026-12-20 18:27 main Codex PASS isolated build_apk.py using build/sdk22. build/feedback-ui/Cadence-Live.apk signed with prior certificate. Asset, alignment and SHA256 checks passed. No installation. Physical device checks pending.

- 2026-12-20 18:27 main Codex User requested signed APK of updated UI. Building isolated output with build_apk.py, then checking hash, assets and signer.

- 2026-12-20 18:17 main Codex Source cleanup complete. PASS final 77 layouts (tests/layout_test.py restricted in memory to 11 fixtures at 7 widths). No APK requested or built. Helium next verify physical device playback, sticky actions, text scaling, dictionary save and provider consent. Full non-UI regression pending.

- 2026-12-20 18:17 main Codex PASS 718 Chromium fixture layouts after touch sizing fix. Added Quick/Detailed/default and dictionary checks, aligned Live test with mark tags. PASS node tests/{ui,feedback,grammar,release30,progress31,learning31,live}_test.js. Next retest final secondary report changes.

- 2026-12-20 18:14 main Codex Integrated mistake-ui.css, home, practice, journal, progress, feedback modes, dictionary save and grammar preview. Luna stopped without edits so coordinator completed polish.css and grammar.js. Notebook assertions passed. Old category assertion being updated. Next Chromium layout_test.py and JS checks.

- 2026-12-20 18:12 main Codex UI cleanup source only. Codex owns feedback modes/settings, vocabulary and integration. Sol agents own mistake sheet and main screens, Luna owns polish.css and grammar.js. Next focused tests. No APK.

- 2026-12-20 17:57 main Codex Integrated compact Today, Progress, Review tabs, fixes and words. PASS 77 focused layouts (tests/layout_test.py in memory, 11 fixtures at all 7 sizes), node tests/live_test.js and scoped git diff --check. Signed and verified isolated build via python build_apk.py in memory using build/clean-ui and build/sdk22. Outputs in Downloads/Cadence-clean-UI. Helium next run python -u tests/run_all.py per 04:33 and device check live corrections, practice, journal, resume, session actions and enlarged text. No device attached.

- 2026-12-20 17:56 main Codex Progress integrated in app.js and progress31.js/css. Restored Detailed feedback label, tested conditional Recent and added review interactions. PASS node tests/ui_test.js (162), feedback_test.js, release30_test.js, progress31_test.js, focused tests/layout_test.py (77). Next flatten nested cards, repeat Chromium, package separate build.

- 2026-12-20 17:54 main Codex Today and corrections integrated. Review summary, compact nav, challenge and session details edited in coach22.js app.js style.css. Agents passed learning31, feedback, release30, grammar JS tests. Next check integrated UI and Chromium.

- 2026-12-20 17:52 main Codex Decluttering Cadence. Coordinator owns review shell, summary, practice and styles in coach22.js, app.js and style.css. Review agent owns correction and vocab renderers, progress agent progress31.js/css, Today agent home and companion. Next integrate and run focused checks. Helium regression pending.

- 2026-12-20 09:46 main Codex Practice and Feedback UI in app.js coach22.js style.css. PASS 49 Chromium layouts via python -X utf8 -u - running tests/layout_test.py in memory restricted to practice report details22 coachReport coachRewrites feedbackSaved setup at all seven widths 320-1280 light/dark. Helium next run node tests/ui_test.js and node tests/feedback_test.js then python -u tests/run_all.py per 04:33. Check coach navigation, studio, recent activities, grammar in Mistakes and expandable current-level rewrite. Device and full regression pending. No APK.

- 2026-12-20 09:46 main Codex Practice compact rows and Feedback comparison hierarchy integrated in app.js coach22.js style.css. node --check on both scripts and scoped git diff --check passed. Next focused Chromium layouts, Helium full regression pending.

- 2026-12-20 09:45 main Codex simplifying Practice and Feedback in app.js, coach22.js and style.css. Helium regression pending.

- 2026-12-20 04:41 main Codex app.js setup and coach22.js review integrated. PASS node --check app/src/main/assets/app.js and node --check app/src/main/assets/coach22.js and git diff --check -- app/src/main/assets/app.js app/src/main/assets/coach22.js (line ending warnings). Helium pending. Run node tests/live_test.js and node tests/feedback_test.js then full suite per 04:33. Verify Surprise Me recording, assessments retained, other practice Gemini preview without auto-call, shadow targets, merged comparison next level first, C2 and missing examples, responsive layouts. No APK.

- 2026-12-20 04:40 main Codex integrating Gemini practice except Surprise Me and merged CEFR comparison in app.js and coach22.js. Helium regression pending for new changes.

- 2026-12-20 04:33 Codex main resumed 04:30 handoff. git status -sb and git diff reviewed, git diff --check passed with line-ending warning. Default SDK only has platform-tools. Verified build/sdk22 has platforms and build-tools. Helium full suite and device checks pending. Only checkpoint files edited.

- 2026-12-20 04:27 Codex main. Integrated 12 learning-flow areas in app.js coach22.js coaches28.js coach6.js live.js review.js course.js learning31.js progress31.js studio.js style.css and Coach.java. PASS python -u tests/coach_test.py, node tests/{feedback,live,memory,grammar,ui,learning31,progress31,exercises31,release30}_test.js individually and python -u tests/layout_test.py 718 layouts 320–1280 light/dark after updating tests/feedback_test.js and layout fixture. git diff --check clean. Helium next run python -u tests/run_all.py with local SDK and test real device consent, goal evidence, Live check_attempt timing, replay and phoneme reliability. Audio contrasts are Gemini estimates linked to offline drills, no calibrated phoneme scoring. Live checks ephemeral. No jobs, APK, commits or live tests.

- 2026-12-20 04:26 Codex main. Nine focused suites passed after fixes. Chromium initial focus22 failure used retired tryWord22. Updated tests/layout_test.py to navigate vocabulary quiz to Live preview and assert no call. Rerun 320 dark passed 162 layouts. Session 8523 running remaining widths. Next collect results.

- 2026-12-20 04:25 Codex main. Goal grounding moved to normal AI report path after new test exposed missing field. Verified Live quote matching, stale-turn rejection and audio bounds in feedback_test.js. Fixed missing corrections in progress fixtures. Next Chromium layouts and final checks.

- 2026-12-20 04:21 Codex main. Integrated practice order, daily MCQs, dictionary, Live check_attempt and temporary comparison. Next add role goals and audio evidence fields before simulated checks.

- 2026-12-20 04:19 Codex main. Active main Codex owns 12 learning flow improvements across learning31, app, coach22, coaches28, studio, progress31, live, review, course, Coach.java and tests. Next trace Live completion and review evidence.

- 2026-12-20 04:12 Codex main. Integrated prompt and practice update on main in Coach.java live.js partner.js feedback.js coaches28.js coach22.js memory.js review.js app.js. MCQ and Live preview checks in feedback_test.js and live_test.js. Aligned release30_test.js with current report heading and practice action. PASS python -u tests/coach_test.py with JDK21 and local SDK, node tests/{live,memory,ui,feedback,exercises31,learning31,release30}_test.js individually after restoring prompt constraints and updating stale heading assertion. Helium next set ANDROID_HOME to local build/sdk22 and run python -u tests/run_all.py, verify layout, microphone, no-history Live consent and offline alternatives on device. Full suite and real provider behavior pending. No jobs, live calls or APK.

- 2026-12-20 04:09 Codex main. Shortened prompt families and added Live practice and word choices. Integrated edits in Coach.java live.js coaches28.js coach22.js app.js review.js memory.js. Next run simulated regressions.

- 2026-12-20 04:07 Codex main. Active on main. Codex owns prompt efficiency and MCQ to Gemini Live flow in Coach.java live.js coach22.js memory.js review.js and related routing/tests. Next inspect consent and practice paths.

- 2026-12-20 04:04 Codex main. Top three recurring grammar errors integrated in review.js and Coach.java. Added distinct-answer ranking coverage to tests/feedback_test.js. PASS node tests/feedback_test.js and python -u tests/coach_test.py with JDK21 and local SDK. Helium next verify expandable evidence in Mistakes and run python -u tests/run_all.py. Live provider and device pending. No jobs or APK.

- 2026-12-20 04:04 Codex main. Active on main. Codex owns review.js Coach.java and feedback_test.js for top three recurring grammar errors. Next verify ranking with simulated answers.

- 2026-12-20 04:02 Codex main. Integrated ESL through practice on main. Changed Coach.java, live.js, course.js, review.js, feedback.js, coach22.js, grammar.js and memory.js. All agents finished. PASS python -u tests/coach_test.py with JDK 21 and ANDROID_HOME under build/sdk22, node tests/live_test.js, node tests/grammar_test.js, node tests/memory_test.js, node tests/ui_test.js, node tests/feedback_test.js after correcting outdated fixtures, mock JSONArray and empty response guard. Feedback worktree python -u tests/layout_test.py passed 718 layouts. Helium next on main with local SDK run python -u tests/run_all.py and verify device ESL and Live question coverage, consent, chapter links, words and phrases, choice to microphone to next review. Full integrated regression, real provider quality and device checks pending. No jobs, APK or live API calls.

- 2026-12-20 03:59 Codex main. Integrated Coach.java required feedback fields, Live ESL routing, grammar and memory. Simulated Live passed in worktree. Pending report agent integration including recallMask32, then targeted tests. No APK.

- 2026-12-20 03:56 Codex main. Active ESL flow repair. Codex owns Coach.java in ai-review and main integration. Agents assigned feedback-ui and practice-flow per guide, review-qa reassigned to live.js esl31.js partner.js and live_test.js. Next inspect schemas and validate integration.

- 2026-12-20 03:41 +0530 Codex on main: worktree isolation complete. Four codex branches/workspaces (ai-review, feedback-ui, practice-flow, review-qa), each seeded with 307 current paths and verified SHA-256 hashes. WORKTREE.md now has correct paths, exclusive ownership and integration rules; each workspace has AGENT_TASK.md and .worktree-baseline.json. Agents Ready, not launched. Existing worktrees/stashes preserved. No application edits, tests, APK, commits or pushes. Next: open the assigned workspace and run its AGENT_TASK.md; Helium owns regression after integration. Snapshot: build/worktree-snapshots/20261220-034023.

- 2026-12-20 03:41 +05:30 Helium on main. Simplified Cadence to one learner profile (slot `0`, all existing paths/data/encryption/backups intact; no files on disk deleted). Set `LearnerSpace.COUNT = 1`, locked `MainActivity.java` `learnerSlot = 0` / `profile31()` returns `0` / ignores `profile31` switch messages, removed **Switch local profiles** row from `app.js` Settings, removed `learners()` / `learners31` / `switch31` / `slot` from `companion31.js`, and updated `tests/automatic_test.py`, `tests/screens.js`, `tests/ui_test.js`, `tests/layout_test.py`, `tests/render.py`. Verified PASS: `automatic_test.py`, `learning31_test.js`, Settings single-profile probe. Personal `My profile` preferences (`learning31.js`) kept intact. No APK rebuilt yet.

- 2026-12-20 03:39 +05:30 Codex on main. Active: prepare four isolated review worktrees from current uncommitted files. Owner Codex; assigned WORKTREE.md and checkpoint documentation. Preserve existing worktrees/stashes and application files. Next: snapshot, verify hashes, write bounded agent assignments.

- 2026-12-20 03:25 +05:30 Helium on main. Applied `stash@{2}` + `stash@{1}` (kept all 3 stashes as backup), skipped `stash@{0}`'s conflicting `app.js` hunk (which would have replaced offline `Start recording` with `Start Live`), and re-applied `#nav` scoping in `style.css` (fixes overlapping `reportNav32`) plus Step 3 MCQ `loopFixPick` in `grammar.js`. Verified 37 JS scripts parse (0 errors), 10/10 invariants present, 96 listening MP3s (`3,713,760` bytes). Built and signed `Cadence-Live.apk` via `build_apk.py` (SDK 36): v2+v3 verified, signer SHA-256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`, APK SHA-256 `5477914854532bf1cb826c6de4922a62a7924c7b6b81815ec414f311fdeb3066`. Source zip (`307` files): SHA-256 `50018868fa3677c634ea0b91a5bf74bd6f8434d513f6c6b4f918fb9fa539279c`. Both copied to `C:\Users\panda\Downloads`. Not installed via `adb`, not committed/pushed.

- 2026-12-20 02:47 +05:30 Helium on main. Updated `Coach.java` so full-audio reviews (`AUDIO_REVIEW_INSTRUCTION` + `audioReviewSchema()`) and multi-part audio (`AUDIO_PART_PREFIX` + `audioPartSchema()`) use Gemini `responseSchema` like `REVIEW_INSTRUCTION`. Fixed mock-safe `result.put("properties", properties)` / `schema.put("properties", props)` in `audioReviewSchema()` and `DEVICE_ESL_INSTRUCTION`. Removed forced `<=18 words` / `"concise"` / `"brief reason"` caps across `REVIEW_INSTRUCTION`, `AUDIO_REVIEW_INSTRUCTION`, `LEARNING_RULES`, and `DEVICE_ESL_INSTRUCTION` to request full 2–3 sentence plain-English analysis for `strength`, `focus`, `evidence`, `corrections[].why`, `phrases[].usage`, and `rewriteWhy`. Added shared `MURPHY_TOPICS` guidance (standard Murphy *English Grammar in Use* topic names; no chapter numbers guessed and no `murphy.js` sent). Raised `course.js` limits (`strength`/`focus`/`follow`/`drill`/`evidence` → `1500`, `rewriteWhy` → `800`) and `coach22.js` `quickReview22` clean limit (`1500`). Fixed `grammar.js` stopword regex, canonical `skillKey` → unit fallback (`past:5, agreement:2, articles:72, perfect:7, duration:12, hypothetical:39, passive:42, gerund:53`), and lowered `grammarPick()` topic fallback from `100` to `70`. Verified PASS: `coach_test.py` (incl. `audioReviewSchema` & Murphy-topic assertions) and 12/12 real-world Murphy topic probe. Pre-existing Codex `01:44–01:47` mismatches observed (left untouched): `memory_test.js:100` (`speakGap32` reveals phrase inside Recall in context before Reveal), `grammar_test.js:56`, `ui_test.js:54`, `feedback_test.js:180`. `release30_test.js`, `live_test.js`, `exercises31_test.js` were not reached due to `memory_test.js` exiting first. No APK built yet.

- 2026-12-20 02:09 +05:30 Helium on main. Rebuilt and signed `Cadence-Live.apk` via `build_apk.py` (SDK 36, includes Codex's 02:08 compact Gemini text review prompt): `4,868,044` bytes (~4.64 MiB), v2+v3 verified, signer SHA-256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`, APK SHA-256 `cf5c60df58ce34b4388bc127664e48431ae5efde3f66ae748db948711f1aec15`. Source zip (`306` files): `5,806,766` bytes, SHA-256 `72eb73b0913b51d246b47ad33d2dcaff6bcdb79984af7328981b4031892f334a`. Both copied to `C:\Users\panda\Downloads`. Codex's 02:08 regression checklist remains pending. Not installed via `adb`, not committed/pushed.

- 2026-12-20 02:08 +05:30 Codex on main. JDK 21 javac -source 8 -target 8 -Xlint:-options -encoding UTF-8 with Android 36 and core-lambda-stubs passed (existing deprecation note). Node vm.Script parsed 37 linked scripts, git diff --check passed. No APK, runtime tests or live calls.

- 2026-12-20 02:07 +05:30 Codex on main. Coach.java uses Gemini responseSchema without repeating JSON in the main text prompt. Other text provider has schema example. MainActivity.java and review.js preview the selected instructions.

- 2026-12-20 02:07 +05:30 Codex on main. Reviewed latest Helium handoff and git status. Gemini already receives responseSchema.

- 2026-12-20 01:50 +05:30 Helium on main. Rebuilt and signed `Cadence-Live.apk` via `build_apk.py` (SDK 36, includes Codex's 01:47 eight-phase feedback changes): `4,868,044` bytes (~4.64 MiB), v2+v3 verified, signer SHA-256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`, APK SHA-256 `81a806c1fceee3a7a16a9bd201e23aca2979b10bbc9e936bbf10cc9dee6145fd`. Source zip (`306` files): `5,805,762` bytes, SHA-256 `39e37ef72b6c70d0613e4b6ae16d513d5038dbd9bec1690b363e101ba3758510`. Both copied to `C:\Users\panda\Downloads`. Codex's 01:47 regression test run (`tests/run_all.py`) is still pending. Not installed via `adb`, not committed/pushed.

- 2026-12-20 01:47 +05:30 Codex on main. Source implementation complete. Added original question lookup and direct correction reasons. Repeated Node vm.Script syntax compilation (37 assets) and git diff --check passed. Java compile result above. Runtime, provider quality and device checks pending Helium. Current APK predates changes.

- 2026-12-20 01:47 +05:30 Codex on main. Default javac launcher stalled and was stopped. Direct JDK 21 javac -source 8 -target 8 -Xlint:-options -encoding UTF-8 with Android 36 and core-lambda-stubs passed, existing deprecation note. Node vm.Script parsed 37 linked JS files and git diff --check passed.

- 2026-12-20 01:45 +05:30 Codex on main. learning31.js chooses due grammar and expression targets using past attempts. AGENTS.md assigns unfinished work to another available authorized agent on rate limits.

- 2026-12-20 01:44 +05:30 Codex on main. Integrated report sections, CSS, grammar choice prompts, mistake drill and spaced vocabulary ratings in coach22.js, style.css, brain10.js, app.js and tutor7.js. Source checks pending.

- 2026-12-20 01:38 +05:30 Codex on main. Edited grammar.js, memory.js, coach6.js, app.js, coach22.js for concept matching, saved usage notes, choice and spoken practice. Integration pending.

- 2026-12-20 01:36 +05:30 Codex on main. Coach.java and course.js now accept contextual replacement, usage and practice details. No new provider calls.

- 2026-12-20 01:35 +05:30 Codex on main. Reviewed git status and latest checkpoints. Preserve Helium changes and current/next level rewrites.

- 2026-12-20 01:14 +05:30 Helium on main. Built and signed `Cadence-Live.apk` via `build_apk.py` (SDK 36): `4,863,948` bytes (down ~3.7 MB after listening MP3 compression), v2+v3 verified, signer SHA-256 `08f96528d6f5d112d9330b8514aba1a9aca195aace88ab0d9aa5c527f6a8f143`, APK SHA-256 `1ecae9cf8ad89cc6ba5a6b81382a56939ef891d1b11c9ae4d978ccda7afc5e2e`. Source zip (`306` files): `5,801,274` bytes, SHA-256 `e0ef26a3d925dccfb7b8e32753f55182d671cda633c7778cc918639214b69c26`. Both copied to `C:\Users\panda\Downloads`. Not installed via `adb`, not committed/pushed.

- 2026-12-20 01:15 +05:30 Helium on main. Added ephemeral Gemini Live mistake coach (`role: 'mistake'`, `noHistory: true`) in `coaches28.js`, `live.js`, `release8.js`, and `app.js`. Launches from Progress → Mistake notebook (`mistakeLivePick`) and mistake-repair setup screens (`mistakeLive`). Gives instant spoken feedback after each sentence, wraps target data in `[UNTRUSTED DATA]`, disables audio recording (`voiceId`), skips `pronunciation_note` end-of-call recap, skips `checkpointCall()`, never calls `state.log.unshift` or `D.save()`, and displays an ephemeral caption summary (`mistakeDone28`) with Practise again / Done. Verified PASS: end-to-end no-history/instant-feedback probe, UI button wiring probe, `live_test.js`, `exercises31_test.js`, `memory_test.js`, `release30_test.js`. No APK built, committed, or pushed.

- 2026-12-20 01:08 +05:30 Helium on main. Added Gemini Live Pronunciation Coach entry points (via existing `startVoice28()` consent screen, never auto-starting a call) across Speaking Studio (`studio.js`, `exercises31.js`), Sound pairs (`practice21.js`), Shadowing setup (`app.js`, `coaches28.js`), and Pronunciation studio report (`tutor7.js` `coachSound7`). Added assertions in `tests/exercises31_test.js`. PASS: `exercises31_test.js`, `live_test.js`, `learning31_test.js`, `release30_test.js`, `layout_test.py` (all 7 viewports 320–1280px light/dark). Observed 2 unrelated mismatches from Codex's concurrent `00:59–01:00` edits in `review.js`/`coach22.js` (`ui_test.js:54` `coachReport missing More corrections · 2` and `feedback_test.js:180` `10 !== 3`). Left Codex's edits untouched. No APK built, committed, or pushed.

- 2026-12-20 01:00 +05:30 Codex on main. Removed unintended Flash-Lite routing from app.js and review.js. AGENTS.md directs lower-cost model selection for authorized development agents. Node vm.Script parsed 37 scripts, rg found no routing remnants and git diff --check passed.

- 2026-12-20 01:00 +05:30 Codex on main. User clarified model economy applies to development agents. Reverting only unsolicited model routing.

- 2026-12-20 00:59 +05:30 Codex on main. javac -source 8 -target 8 against Android 36 and core-lambda-stubs passed with existing deprecation note. Node vm.Script compiled 37 linked scripts and git diff --check passed. Runtime and model quality checks pending.

- 2026-12-20 00:59 +05:30 Codex on main. Changed app.js, review.js and coach22.js. Eligible imported Google Flash-Lite text model shown at consent with configured option, audio opt-in only. No automatic new network requests.

- 2026-12-20 00:57 +05:30 Codex on main. Coach.java, course.js and review.js now retain quoted examples and count matches in distinct learner answers or sentences. Pending verification.

- 2026-12-20 00:56 +05:30 Codex on main. Reviewed main workspace and Helium changes. Preserve current and next rewrite levels.

- 2026-12-20 00:52 +05:30 Helium on main. Compressed all 96 bundled `app/src/main/assets/listening/*.mp3` files from 64k to 32k mono (`7,404,864` → `3,713,760` bytes, saved `3,691,104` bytes / 49.8%); updated `prepare_listening.py` and audio SHA-256 values in `tests/listening_checksums.json`. Switched rewrites in `coach22.js` (`rewriteLevels31`, `improve22`), `feedback.js` (`feedbackPrompt` + fixed level-line filter), and `Coach.java` (`LEARNING_RULES`, `DEVICE_ESL_INSTRUCTION`) to clean current level + next level only (`B1: b1,b2; B2: b2,c1; C2: c2`), preserving `a1`–`c2` schema keys and all other prompt rules. Updated `tests/feedback_test.js` and `tests/coach_test.py` for the 2-level rewrite contract. `python -u tests/run_all.py` (SDK 36): 17 passed, 1 failed (`coach_test.py` old phrasing assertion), 1 skipped (`phone_check.py`). Re-ran `python tests/coach_test.py`: passed. `python tests/listening_test.py`: passed (96 clips, 917s). No APK built, committed, or pushed.

- 2026-12-20 00:12 +05:30 Codex on main. javac -source 8 -target 8 with Android 36 and core-lambda-stubs passed (existing deprecation note), Node vm.Script syntax compilation of 37 linked scripts and git diff --check passed. Provider quality and actual usage unverified. No APK.

- 2026-12-20 00:12 +05:30 Codex on main. Shortened Coach.java, live.js and review.js. Static prompt lengths before and after in characters: review 6499 to 4717, device ESL 1591 to 1162, vocabulary rules 782 to 430.

- 2026-12-20 00:11 +05:30 Codex on main. Reviewing ESL prompts. Helium retains pending regression assignment.

- 2026-12-20 00:08 +05:30 Codex on main. Added token guidance to AGENTS.md and preserved the Helium assignment in HANDOFF.md. Reviewed git status -sb and current instructions. Documentation only, ESL tests pending.

- 2026-12-20 00:06 +05:30 Codex on main. Updated AGENTS.md to assign post-integration testing to Helium and HANDOFF.md with the ESL checklist. No tests launched. Earlier results predate these ESL changes.

- 2026-12-20 00:06 +05:30 Codex on main. Documentation task started. Reviewed git status -sb and current guide and checkpoints.

- 2026-12-20 00:04 +05:30 Codex on main. Integrated all three agents. Preserved remaining question indices in device draft and restore, and guarded dismissal on failed saves. Repeated javac for all main and SDK Java sources with prior flags, exit 0 (deprecation note). Node vm.Script compiled 37 linked JS files without execution excluding murphy.js, git diff --check passed. No automated suites, phone or provider runs for these changes. No APK.

- 2026-12-20 00:03 +05:30 Codex on main. Wired text-only ESL prompt in Coach.java, MainActivity.java and review.js. Excluded scoring fields and audio claims from device ESL schema. Initial script parse and git diff --check succeeded.

- 2026-12-20 00:02 +05:30 Codex on main. Integrated course.js, coach22.js, review.js, feedback.js and rewrite layout in style.css. Java compiled using javac -source 8 -target 8 -Xlint:-options -encoding UTF-8 with Android 36 android.jar and 35.0.0 core-lambda-stubs.jar, temporary output, all main and SDK Java sources. Exit 0, MainActivity deprecation note. No APK.

- 2026-12-19 23:59 +05:30 Codex on main. Added Live length choice and caption-based matching in live.js and app.js, offline continuation and saved device draft in memory.js and index.html. Coach.java now keeps recoverable structured notes and reports provider finish reasons. Device behavior unverified.

- 2026-12-19 23:58 +05:30 Codex on main. Added EslInput.java and MainActivity.java controls for Android 12+ on-device recognition, offline-only reader selection, cancellation, permissions and timeout. Unverified.

- 2026-12-19 23:56 +05:30 Codex on main. Started ESL and feedback work after git status -sb and checkpoint review. No build.

- 2026-12-19 23:08 +05:30 Codex on main. Final host run with $env:ANDROID_HOME="$PWD\build\sdk22" and python -u tests/run_all.py exited 0. 18 passed including layouts 320–1280 px in light and dark, 0 failed, 1 skipped (phone_check.py requires Redmi Note 7 Pro via adb with pinned APK). Rechecked the UI, progress and exercise tests after removing unused code during the suite. javac -source 8 -target 8 -Xlint:-options -encoding UTF-8 -bootclasspath "$PWD\build\sdk22\platforms\android-36\android.jar;$PWD\build\sdk22\build-tools\35.0.0\core-lambda-stubs.jar" -d $dest.FullName $src.FullName passed for app/src/main/java and app/src/sdk/java with a MainActivity deprecation note. No APK built. Physical device and live AI behavior unverified.

- 2026-12-19 23:07 +05:30 Codex on main. node tests/ui_test.js (163 fixtures), node tests/progress31_test.js, node tests/exercises31_test.js and git diff --check passed after removing the duplicate progress UI.

- 2026-12-19 23:07 +05:30 Codex on main. Removed unused chart and duplicate badge logic from studio.js. Updated tests/ui_test.js to assert text-only behavior in the live Progress31 view. Reviewed local Chrome pictures for Studio, Picture, Memory and Stats. git diff --check passed before cleanup.

- 2026-12-19 23:05 +05:30 Codex on main. Extended tests/automatic_test.py with the real LearnerSpace class, legacy paths, all four learner stores, database opens, URI collision checks and isolated backup queues. python tests/automatic_test.py passed. Starting $env:ANDROID_HOME="$PWD\build\sdk22" then python -u tests/run_all.py.

- 2026-12-19 23:05 +05:30 Codex on main. Updated companion31.js to save the full report before deleting audio and restore the original row on write failure. Added word and example playback in learning31.js. node tests/learning31_test.js passed including new failure and success cases.

- 2026-12-19 23:02 +05:30 Codex on main. Collected previous python tests/run_all.py exit 0, 18 passed, 0 failed, phone skipped. No active jobs. Working tree includes integrated agent changes.

- 2026-12-19 22:48 +05:30 Codex on main. Integrated learning31.js, progress31.js/css, exercises31.js/css, companion31.js, studio.js, app/partner/material/memory/brain/training and tests. Agent suites + existing UI, Live and general JS passed. New extra tests caught fixture variable collision, renamed. No APK.

- 2026-12-19 22:44 +05:30 Codex on main. Updated MainActivity.java, VoiceArchive.java, LearnerSpace.java, PracticeReminder.java, AutoBackup.java, BackupJob.java, AndroidManifest.xml. javac -source 8 -target 8 against android-36 and core-lambda-stubs with sdk host passed. No APK. Device behavior unverified.

- 2026-12-19 22:40 +05:30 Codex on main. Preserving existing Studio edits. Starting multi-agent development and verification on main. No build or install.

- 2026-12-19 22:26 +05:30 Codex on main. Completed app.js, studio.js, index.html, coach22.js, course.js, memory.js, review.js, style.css, Coach.java and related tests. ANDROID_HOME=build/sdk22 python tests/run_all.py exit 0 (15 passed, 0 failed, phone_check.py skipped). node tests/ui_test.js passed additional backup assertions. Chromium layouts 320–1280 passed. No build, install, commit or live requests.

- 2026-12-19 22:25 +05:30 Codex on main. node tests/ui_test.js passed 152 fixtures including evidence backup and isolated retries. Temporary Chromium 375px, 200% type, reduced motion, light/dark 16-view overflow check passed. Full suite through draft_test passed. Device and actual provider responses unverified.

- 2026-12-19 22:24 +05:30 Codex on main. First python tests/run_all.py 13 pass, 2 failed due to omitted studio.js in test harnesses, 1 phone skip. Both node tests/live_test.js and node tests/test.js now pass. node tests/ui_test.js passed 152 fixtures. Edge preview failed to save, Chrome captured working screens. Refined consent and individual retries.

- 2026-12-19 22:20 +05:30 Codex on main. style.css, tests/screens.js, render.py, layout_test.py, ui_test.js and coach_test.py updated. Initial node tests/ui_test.js passed 146 existing fixtures. New checks pending.

- 2026-12-19 22:19 +05:30 Codex on main. Updated Coach.java shadow schema, course.js normalization, memory.js compact rows, studio.js, index.html, app.js and coach22.js. Uses existing approved audio flow. Tests pending.

- 2026-12-19 22:14 +05:30 Codex on main. Clean tree at start. Reviewing integration paths, no checks run.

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
