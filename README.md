# Cadence Live 30.12

Install **build/Cadence-Live.apk**. This is the single Android release for Cadence Live. If Cadence Live is already installed, make an encrypted backup under Settings and install the update over the existing app. Keep the existing installation in place. Check **Settings** for version 30.12 after updating. The application ID is `app.cadence.coach.live` and the version code is 49. Keep a copy of your backup passphrase outside the app.

## Changes in 30.12

- **Pronunciation and speaking practice:** Offline pronunciation hub with syllable guides, sound-pair practice, acoustic-match estimates and honest audio-evidence limits, guided shadowing, speaking transfer tasks, and the Studio sound games (including Pip).
- **Daily coaching flow:** Daily lessons and a 30-day plan adapt to due grammar and vocabulary, short retries stay open for another attempt, and daily completion counts meaningful participation separately from mastery. Short or assisted attempts are still saved to Progress without claiming completed practice.
- **Evidence-based feedback:** Corrections and levels are checked against the learner's actual words, quoting, uncertainty and style advice are kept distinct, and repeated reports are compared only across comparable modes, levels and skills.
- **Live conversation and retention:** Live sessions use clearer reconnect and pacing rules, drop interrupted partner output, offer offline routes and require consent before optional audio or text checks. Vocabulary and grammar recall moves through spaced stages and needs changed context for retention.
- **Progress and usability:** Shared History search and paging, a simpler Today, Practice, Progress and Settings layout, louder/cleaner accessibility states across 320–1280 px, reduced-motion support, low-storage guards, and deferred backup replacement so the previous local snapshot remains recoverable.
- **Storage and recovery:** Failed recording saves can be retried or explicitly discarded without phantom progress, and daily step links, language memory and older backups restore with validation. Write-only document providers still cannot guarantee atomic external replacement (see `NEXT.md`).

## Changes in 30.0

- **Providers simplified:** OpenRouter and OpenRouter Free have been removed completely; Cadence Live uses **Google Gemini** and **NVIDIA** only. Legacy backups containing OpenRouter settings or historical `free` reports still restore cleanly and display as `Legacy provider`.
- **Unified learner memory:** Canonical ESL skill tags and keys (`C.skillTag` / `C.skillKey`), 8-stage skill lifecycle (`first_observation` → `relapse`, with strict mastery requiring independent evidence across multiple dates and contexts), 5-stage vocabulary lifecycle (`Discovered` → `Mastered`), multi-session stable focus, memoized `profile()`/`brain10()` caching for 10,000-session histories, compact `memorySnapshot` inside `state.journal` with lazy rebuild on old backups, and a compact AI memory payload (`<= 560` chars, never sharing private `brain.notes` or raw transcripts).
- **Consolidated 4-coach feedback & assessment:** Pronunciation, Conversation, Language, and Personal Tutor insights consolidated per review (`review-30.0` / `grammar-30.0` / `audio-30.0` / `shadow-30.0`, `MIN_REVIEW_WORDS = 80`, `temperature: 0.2`, typed Gemini `responseSchema`). Weighted ranking (`30%` recurrence, `25%` impact, `20%` level, `15%` failed practice, `10%` goal), cross-coach deduplication, per-report progressive disclosure (max 3 corrections, 3 vocab expressions, 3 pronunciation notes, 2 Murphy chapters), both **That's not what I said.** and **This suggestion is not helpful.** dismissal buttons, and **Keep original report** vs confirmed **Replace report** without duplicating sessions or vocabulary grades.
- **Grammar & vocabulary loop:** Suggested study bands (`A1–A2`, `B1`, `B2`, `C1`, `C2`) with an honest note that the 145-unit book does not provide complete official C1–C2 coverage; local recurrence/mastery/dismissal chapter ranking (max 2 chapters per session); and an offline 5-step grammar-to-speaking practice loop.
- **Live audio, Android reliability & UI polish:** 7-step pronunciation practice cycle with honest audio-evidence limits, `MODE_IN_COMMUNICATION` / `ACTION_AUDIO_BECOMING_NOISY` / `try-finally` routing cleanup, true 80 ms accumulated RMS windows in `LiveSession.java`, low-storage guards before recording and backups, API-key AAD narrowed legacy fallback (`AEADBadTagException`), `style.css` 320px/200% text-scale overflow fixes and Android 8–11 WebView fallbacks.
- **Build path:** `build_apk.py` builds the signed APK using `D8` (without R8 shrinking or resource shrinking; the Gradle/Compose project remains unshipped pending build-path consolidation).

## Changes in 28.0

Check Settings for version 28.0. Chapter matching runs on the device and remembers dismissed correction and chapter pairs. Progress shows topics supported by multiple sessions over 30 days. Re-evaluate session opens a temporary second opinion after confirmation. Find opens activities and settings, including advanced connections. Practice is streamlined into 4 categories (Speak, Listen and sounds, Grammar and words, Exams and custom) with role-plays & stories reachable directly from Live speaking, secondary call/model/voice options neatly collapsed, and Conversation dedicated to non-adapting ESL topics and Grammar Q&A. Microphone prompts explain why access is needed, and `build_apk.py` builds the signed release APK using `D8` (without R8 shrinking or resource shrinking; the Gradle/Compose project is experimental and unshipped pending build-path consolidation).

## Feedback and controls

- Expand **Getting started → Recommended settings** on Today, or open **Settings → Google AI Studio**. The optional preset uses `gemini-4-live` for Live voice and practice captions, and `gemini-3.1-flash-lite` for recording transcription and text reports. Applying it selects Gemini reports and replaces the four Google choices. Existing fallbacks stay unchanged. Check account access and charges before use. Choosing the preset makes no provider request.
- **Settings → Sounds** and **Haptics** start on and can be switched off separately. The app uses short local tones, system haptics and a motion-sensitive completion notice. Live estimates turns from playback, caption events and microphone energy. Long stretches of speech may trigger a pause suggestion outside checks and mocks. Background sound can affect this hint.
- **Progress since last time** can compare the median of three previous speaking rates in the same mode, show a previous correction matched in this transcript or identify a previously reviewed phrase. Captions and microphone activity are estimates. A phrase match cannot establish mastery.

## Changes in 22.0

- A speaking report leads with one focus, one strength, a minute of practice and the first correction when available. Tap a vocabulary suggestion for its meaning, example, audio and a chance to practise it. Expand **Detailed feedback** for grammar, practice plans and rewrites. **Progress and model details** shows the source of the review.
- The text coach uses the task type to guide feedback. A short answer can produce fewer than three expressions. When an otherwise usable report has none, an on-device list of 62 level-tagged expressions can suggest alternatives for matching phrases. Check whether each alternative fits your intended meaning.
- If suggestions are missing, **Ask for vocabulary** previews a separate request to the selected text model. It sends the level and up to 12,000 characters of learner speech as text after confirmation. It excludes partner turns, audio and tutor memory. Provider charges may apply. New examples leave scores, corrections and existing recall grades in place.
- Open **Practice → Build a skill → Vocabulary bank** to search, filter by due date or progress, reveal a phrase and use it in a sentence. Guided use can count as Applied. Active requires independent use in different contexts on separate days.
- The daily report combines up to ten expressions from its parts and selected sessions, with three shown first. Progress and weekly reviews highlight recurring expressions from a small local list. Repetition can be appropriate.

## Changes in 21.1

Under **Settings → Models and API keys → Google AI Studio**, Cadence now saves four independent model choices.

| Setting | Used for |
| --- | --- |
| Google · Live voice | Two-way Live calls, including captions within the call |
| Live captions for practice | Optional streaming captions during Surprise Me, recorded debates, video practice and other recorded exercises |
| Saved recording transcription | **Transcribe with Gemini** on a recording review, including any audio-based tip |
| Gemini · Text reports | Transcript feedback and daily reports when Gemini is the selected report provider |

On upgrade, the practice caption setting starts with the previous Live voice model. The saved recording setting starts with the previous Google text model if available. Select an audio-capable Gemini model if the field is blank or your previous selection cannot process audio. Later changes and backup restores preserve separate selections. The Google API key stays on the device.

For either transcription setting, use **Choose model → Import models** or enter a model ID. **Test connection → Test with sample** sends a bundled synthetic “Good morning” clip to Google and shows the returned transcript. No microphone input or saved practice data is included. Tests can use paid quota. Check the words and save the model separately.

To stream one take, enable **Gemini Live captions** on the setup screen and confirm the displayed model. To transcribe a recorded take afterwards, choose **Transcribe with Gemini** and confirm **Send recording**. Both prompts include an option to change the model. Otherwise, the recorder uses local captions where supported and enabled. Sound pairs stays offline.

## Changes in 21.0

- **Practice → Skills → Sound pairs** offers 18 contrasts covering vowels and initial and final consonants. Pick a word, listen to both examples and record it once in a quiet place. Leave a small pause on each side. Compare your full take with an earlier kept attempt or play the estimated sound region twice at reduced speed. **Keep audio** retains the take for future playback.
- Scores describe the relative acoustic match between two words. Cadence aligns mel cepstral features against six synthetic references for each word. It gives extra weight to the region where the sounds differ. Low signal, clipping or unclear comparisons can yield a retry prompt. Microphones, accents and background noise affect the result. The score does not grade free speech, certify pronunciation or change your CEFR level.
- **Practice → Skills → Video immersion** opens a video through the Android picker. Play and mark a section or add a matching UTF-8 SRT or WebVTT file up to 2 MB. Loop the section or caption line, hide the words or change the speed. Choose **Shadow** to imitate the speaker or **Summarise** to record a retelling. The player remembers the video during the activity. Reopen the source after restarting. Any visible line used for shadowing can become part of the practice record. The source video and subtitle file stay out of backups and AI requests.
- **Settings → Your data → Back up and restore → Back up with audio** includes history and every kept recording. Save to a new file, use a strong unique passphrase and keep Cadence open until completion. Allow room for both your existing recordings and the restored copies. **Verify a backup** checks the archive without replacing progress. **Restore from backup** shows the history and recording counts before replacement. Keep a verified copy of your current data before confirming.
- The signed SDK build uses the Java and WebView interface. A separate Gradle build contains an experimental Compose renderer. It still needs the local WebView for lesson state and event handling. Full native migration, Android compilation of that renderer and testing on physical devices remain open.

## Changes in 20.0

### Record and read captions

- **Surprise me**, Debate and other recorded exercises use the same recorder. On Android 13 or later, Cadence can feed one microphone stream to the installed on-device English recognizer. Availability depends on the recognition service, support for audio input and installed language data. In **Settings → Keep recordings** you can turn off on-device captions.
- With a Google API key configured, **Gemini Live captions** on a recording setup screen offers an alternative for this take. Read the prompt and confirm before starting. The selected practice caption model receives microphone audio. The app displays input captions and ignores partner output. Pausing stops capture. A failed caption service leaves the local take available, and the next recording reverts to local settings.
- After recording, expand **Transcript** to check or edit it before individual coaching. If captions are unavailable, type or paste your words. You can also approve **Transcribe with Gemini** to send a recording to your selected audio-capable Google model. This processes at most 110 seconds per request, may use quota and can include a pronunciation tip. Timing links are approximate start points, not word-level alignment.
- Choose **Keep audio** on the review screen to replay a recording later. **Settings → Keep recordings** has separate choices for practice recordings and the Live microphone. In a conversation, enable **Record my Live voice** before connecting to keep your side only. Save the conversation from Live review. A Live turn without captions can be recovered as a guided recording when the microphone track is available and between one second and 30 minutes.
- Audio starts as an app-private WAV. Retained recordings are encrypted in the background using AES-GCM with a device key. Existing kept WAVs are migrated. If encryption fails, the private file remains and the app displays a warning. Keep enough free storage for a temporary second copy of the largest recording. Automatic backups and plain JSON cover text and learning data only. Do not uninstall the app to update it.

### Review a day

1. In **Settings → Text reports**, choose the provider, model and optional fallback models. Individual feedback uses **Get a coaching report** and a preview of the content to share.
2. Open **Progress → Speaking journal**. Pick a date, search titles or topics using **Find**, or play any kept take. In its review, **Session options** lets you rename, star or delete audio separately. Speed and jump controls appear during playback.
3. Select the sessions to include. Missing transcripts and flagged sessions are excluded. Check any partial captions before using them. **Review selected** displays the actual payload, provider and fallback order. It includes learner speech, topics, activity labels, assistance flags, level, goal and available time. The daily request excludes microphone files, tutor replies and private memory notes. Only confirm if the preview is appropriate to share.
4. The daily review links exact quotes to sessions and can suggest Murphy units, useful expressions and a new drill. Long selections are reviewed in separate parts. A replacement report for the same date supersedes the earlier one after success. If a request fails, the previous report and saved sessions remain. Up to 366 combined daily reports are kept. Individual sessions have a separate history.
5. New expressions enter spaced revision. A coach drill can occupy an open practice slot today or tomorrow, respecting protected tasks and scheduled corrections. Daily feedback never creates another exam attempt or promotes a level. Editing, flagging or deleting a source retires its combined report. **Start fresh** clears daily reports and the tutor's derived memory.

The app keeps the existing Java and WebView architecture. Device speech recognition, Bluetooth routing, headset echo, real-time caption latency and third-party model support require checks on the target phone. Scores are practice estimates. Cadence does not issue official CEFR certificates.

## Changes in 10.1

- **Practice** keeps Live speaking and Surprise me at the top. Choose **Speak**, **Skills** or **Exams** to narrow the list. **All** brings back every activity.
- Switch between Today, Practice, Progress and Settings to return to your scroll position and expanded sections during the session. Tap the current tab to return to the top.
- The app uses a bottom navigation bar on phones, a side rail from 600 px and two columns for the main dashboards from 840 px. Wide windows show larger navigation labels. Dialogs support keyboard navigation and Escape. Controls have larger touch targets and respect reduced motion.
- On Android 12 and later, enable **Settings → Android colours** to use the device palette. The original Cadence palette remains the default. Both follow light and dark mode.
- The project uses the Material 3 guidance in `.agents/skills/mobile-android-design/SKILL.md` with the existing Android and WebView code. The skill and its lockfile stay outside the APK.

## Changes through 10.0

- **Today → Check your recall** shows a due question for eight common grammar patterns. **Tutor memory → Learning strategy** shows the corrected example, practice technique, Murphy unit and next check. Independent typed answers use local keys. The intervals are 1, 3, 7, 14, 30, 60 and 90 days. A miss restarts the sequence. Questions rotate through eight examples per pattern. The tutor tries contrasting examples, storytelling and teaching the rule, then uses delayed outcomes to favour useful methods. It only attributes outcomes to recorded practice from an earlier day. This is a heuristic.
- A pattern counts as retained after five consecutive correct checks and two later days with distinct, quote-backed examples in different speaking contexts. A new correction reopens it. The model may misinterpret examples. Extra grammar evidence requires a compatible new report. Other topics continue in the mistake notebook. **Memory notes** matches keywords and related topic groups on the phone. Notes are excluded from AI requests. Delete them individually or use Start fresh.
- **Practice → Story practice** offers three four-episode scenarios, including an interview, negotiation and first day at work. Save a short fictional decision to carry it forward. Approve the scene before a call or record offline. Clearing tutor memory starts these story arcs again. **Think in English** offers six unprepared tasks. **Pronunciation studio** has twelve drills, including TH, R/L, stress and rhythm. Keep selected recordings for comparisons.
- **Practice exams → Language benchmark** adds 48 original A1–C2 questions, four per attempt. Exposure is tracked on display. Scores are for practice and never certify a CEFR level. **Progress → Learning report** compares periods using measured microphone activity estimates, recurring corrections, phrase matches, recall, response delay, new objective questions and per-model evidence coverage. Older Live sessions without active speech estimates are excluded from the speech total.
- **Settings → Tutor preferences** lets you set optional teaching instructions for regular calls and transcript reviews, plus the length and target score for pack tests. Teaching instructions are visible separately from memory sharing. Exams keep their fixed marking rules. Restoring a backup leaves custom instructions and automatic model refresh disabled.
- **Connection and device checks** shows permissions, speech readiness, space and provider tests. Automatic discovery is opt-in and refreshes compatible catalogues when the picker opens. Choose a specific OpenRouter `:free` text model or the free router. Prefer OpenRouter Free removes configured report fallbacks and disables paid recording features after confirmation. Live voice still uses Google. No third-party endpoint can be added by a content pack. New provider protocols require app changes. **AI usage** supports daily and monthly attempt limits. These cannot guarantee zero charges.
- The journal migrates inside a SQLite transaction on first open. Profiles, session details and summaries are protected using AES-GCM and a device-wrapped data key. IDs and timestamps remain queryable. Version 20.0 adds encryption for retained recordings. For a large history, allow time and space for the migration. Do not downgrade the database. The older backup format remains readable.
- **Automatic encrypted backup** can now keep copies for the last three or seven active days, in addition to the external file. This is off by default. Local copies use the same passphrase. Reducing retention prunes older points. Stopping automatic backup, clearing data or restoring removes local copies. **Back up and restore → Verify a backup** opens and validates an external backup without replacing your data. Plain JSON cannot prove authenticity. Keep an independent encrypted file before changing devices.

### Install or author a learning pack

Open **Practice → Learning packs**. Try the sample, or choose a downloaded JSON file through the Android file picker. Review the contents, then install. The sample source is [change-of-plan.json](packs/change-of-plan.json). Use UTF-8, a unique title up to 60 characters and up to 100 activities per file. Maximum file size is 256 KB. Up to twelve packs can be installed. Give each item a unique prompt of up to 180 characters and a level from A1 to C2.

| Type | Additional fields |
| --- | --- |
| `scene` | Uses the prompt for a Live or solo scenario |
| `phrase` | `text` contains the expression, up to 100 characters |
| `listen` | `text` contains an Android speech passage, up to 800 characters |
| `quiz` | `options` has 2–4 distinct strings, `key` is a zero-based index, `why` explains the answer |
| `grammar` | Same as quiz, with a Murphy `unit` from 1 to 145 |

Packs use `format` set to `cadence-pack-1`, a `title` and an `items` array. Content is treated as data. No hosted directory or background content download is required. Pack question keys are supplied by their authors. The app retains the last 80 test attempts per pack. Removing a pack clears its attempts and retains saved speaking sessions.

## New in 8.0

- **Today → 30-day plan** starts a repeating calendar programme. Six five-day themes cover storytelling, precision, listening, tone, argument and independent performance. Activities adapt to the current level, phrases and due reviews. The final day opens the monthly assessment. Ticks reflect participation in the current cycle.
- Daily steps can be partial. Open an incomplete step to retry or finish listening questions or self-ratings. For a Live step the app checks elapsed call time, separate learner replies, caption words and, when available, an estimate of speaking time. A 20-minute assignment needs at least 10 minutes of call time, 8 replies and 200 learner words with at least 120 seconds of estimated speech. Without a speech estimate the word requirement rises to 300. Edited captions cannot finish a Live step. Other recording steps need 15% of the planned time in speech, bounded to 20–60 seconds. Solo conversation needs 30%. Participation and level evidence are scored separately.
- **Practice → Listen to my audio** opens the Android document picker. Select a short audio file, listen and record a retelling. The source stays with the chosen provider. Only the learner’s recording can be sent for optional review. Cadence does not judge source accuracy from the retelling alone.
- **Practice exams → Set D** adds 72 keyed questions, six writing assignments and six four-part speaking tasks. The four sets together have 288 keyed items across six levels. **My skill profile → First attempts across sets** summarises the earliest saved result on each set, excluding marked repeats. The questions are original practice material. They have not been externally calibrated.
- **Voice and pace** adds Tutor and Examiner styles. Examiner is neutral practice with corrections at the end. A separate Live check is needed for formal progress evidence. Tutor adapts prompts and encourages a retry subject to the chosen correction mode.
- New reports use rubric 8.0. For new level checks the four language ratings need matching excerpts of at least three words from the learner. Advanced targets require at least three distinct excerpts. A match supports traceability but does not prove the model’s judgement. Previous rubric versions stay in history. **What the coach heard** shows supported quotations, contextual vocabulary notes and a practice button. Flagging an AI session excludes it from learning memory. Flags remain on the device or in user-made backups. This personal build has no remote moderation service.
- **Settings → AI usage** lets you limit monthly Live starts and analysis attempts on this installation. Set a limit for either or both. Limits default to off and reset by calendar month. Tests, previews and catalogue lookups remain separate. Counts are approximate and cannot enforce a provider billing cap. A recording review can use several API requests.
- **Settings → Privacy and data** explains storage and provider use. The app requests sliding-window compression and session resumption for Live calls. After a network interruption with a usable handle it pauses the microphone and attempts up to two reconnections per call. It does not replay missing audio. A backgrounded app or an interruption that takes audio focus ends the call. No automatic background recording occurs.
- Captions and basic session details are periodically checkpointed to an AES-GCM encrypted device file using Android Keystore. It excludes audio, keys, resumption handles, learning summaries and reference notes. Saving, discarding or clearing the data removes the draft. The app discards drafts older than 24 hours when next checked. After restarting, use the recovery card on Today. Recovered captions are guided practice. A crash can lose recent seconds. Ordinary saved progress and optional recordings use the app’s private directory. Use encrypted exports for backups.
- Personal release only. The bundled Murphy material needs distribution rights before publication. The Android project targets API 36. A public release would also need a separate Play App Bundle, policy disclosures, an operational developer reporting channel, device trials and a distribution review.

## Personal learning

- **Today → Your lesson** offers 15, 30, 45 and 60 minutes. The two longer plans add a vocabulary task and include 15 or 20 minutes of conversation. Due expressions without recent use get extra attention. Partial steps show the remaining requirement. Durations are suggestions.
- **Progress → My skill profile** and **Tutor memory** show recent speaking estimates, latest paper marks, due vocabulary and a recommended next activity. The app counts up to five independent rated days at the current level from the last 90 days. Evidence labels describe sample size. A short paper cannot establish a CEFR level.
- **Progress → Weekly review** includes an optional AI plan. Its preview now includes a longer baseline with 90-day practice counts, skill estimates, repeat papers, correction practice and a count of phrases due without recent use. The local engine controls scheduling and marks. No extra AI service is required.
- **Today → Continue this conversation** is available after an ordinary saved Live call. You can also open a saved call from History. Review or edit an excerpt of up to four caption segments. Starting the new call shares the topic and edited excerpt as notes, even with tutor memory off. Saving that new session preserves the notes. A separately approved text report can include them. Calls with this context are assisted practice.
- **Practice → Pronunciation studio** offers eight drills including vowel length, final sounds, stress, linking, thought groups and intonation. Use an installed Android English voice for the example. Record and play back your answer. Keep audio to compare takes. You can ask Gemini Live to listen to a new attempt.
- **Practice → Advanced English · C1–C2** adds six Live scenarios for nuance, synthesis, irony, diplomacy, academic defence and executive briefings.
- **Practice → Practice exams → Monthly assessment** tracks five skills at the selected level for the current calendar month. Open a row to start an unused set or review a result. Opening a paper records the set and skill in tutor memory even if you leave early. Speaking is recorded as seen when you start connecting. When no unused set remains, the app offers the least recently completed set. A fresh profile clears that tracking. Prior versions have saved results only. The recorded monthly speaking benchmark remains separate.
- **Mistake mastery** starts a recall exercise with the example hidden. Opening the correction or linked exercises makes it guided. A missed review prompts a different exercise. Independent success still requires a self-rating.
- For longer level-check transcripts, Cadence compares a bounded sample of hashed five-word sequences locally. Very similar wording across different checks can exclude a later attempt from level suggestions. This heuristic can miss paraphrases and flag genuine repetition. It cannot establish memorisation. Older sessions without an index are skipped until restored from their transcripts. Scores from repeat mock exams remain available for practice.

## Live practice and review

- **Practice → Real-world simulations** has ten Gemini Live activities. In **Live listening**, listen with the partner's captions hidden, retell the message and answer follow-up questions. Revealing captions marks the attempt as assisted. The pronunciation workshop helps you practise emphasis and clarity. Other scenarios include interviews, negotiations and debates.
- **Practice → Practice exams** offers sets A through D at each level from A1 to C2. Switch on **Timed papers** for a five-minute listening paper, four minutes each for reading and Use of English, and five to thirty minutes for writing, depending on the level. When time runs out the app submits your work. Unanswered items count as missed. Empty writing is discarded. Speaking uses suggested timings.
- **Progress → Weekly review** compares two seven-day periods at the selected level. It works locally. For optional coaching, preview the summary and confirm **Send summary**. The selected text provider receives counts, skill estimates, marks and practice priorities. The request excludes recordings, transcripts, personal goals and names. A coach snapshot can guide the next drill for seven days. You can remove it. The model cannot award marks, change levels or set review dates.
- **Speech patterns** uses the learner's transcript and estimated speaking time. With enough evidence it shows pace, repeated words, pauses, filler sounds and typical reply delay. Noise, playback and caption errors affect these estimates. Live audio is not retained.
- **Tutor memory → Phrase reviews → Test recall** lets you type a masked expression. Check the answer, then rate whether you could use it independently. A missed review can reopen a learned phrase. Retention requires independent use across at least three weeks. Mastery requires five successful review stages and matches on three days in three contexts spanning at least thirty days. These labels are practice indicators.

## Conversation styles

Choose a style on the call setup screen or in **Settings → Voice and pace**. Adaptive follows your energy, Friendly uses relaxed conversation, Colleague practises practical decisions and Challenger tests your reasoning. Voice, pace, accent and correction timing are separate choices. These directions guide Gemini Live. Delivery can vary with the model and connection. Live checks and mock exams use neutral instructions.

After an ordinary reply, tap **Repeat slowly** or **Rephrase** for another explanation in the same call. These requests use Live quota. A session with help is labelled as practice. A timed conversation shows how long remains before your goal and lets you finish naturally.

## Adaptive learning in 4.3

**Today → Your lesson → Why these activities?** explains the daily plan. **Progress → Your learning plan** and **Tutor memory → Your learning plan** show focus skills, the next seven days of reviews and a challenge towards the next level. At C2 the emphasis is on maintaining precision and nuance.

- Cadence uses the latest mock of each kind at the selected level, recent independent speaking estimates and quote-checked coaching suggestions. One short paper can suggest practice. It cannot establish proficiency. Recent speaking evidence spans up to five distinct days in the past 90 days. Trends compare the middle ratings from two sets of three rated days at the same level.
- Reading and writing reviews ask you to explain or plan aloud. Listening uses another passage with local answer keys. Use of English targets missed patterns and links to relevant Murphy units where available. Original writing can be revised under Practice exams.
- One targeted practice step can fit into a 15- or 30-minute plan. Due corrections and phrases keep their slots. When the plan is full, a separate three-minute review is optional. Review dates are shown in the app.
- For scheduled progress, speak for at least ten seconds without hints or retries. Rate the recording or answer both listening questions. Successes on due days lead to intervals of 1, 3, 7 and 21 days. A fifth success completes the cycle. A miss restarts practice the next day. Self-ratings are separate from promotion checks.
- The plan is computed locally from saved history. Switching models keeps it. Deleting evidence or resetting tutor memory changes what the planner uses. If memory sharing is enabled, the preview can include the current skill and a recent improvement. The scheduler does not send a separate AI request.

## Written papers

Open **Practice → Practice exams → Written papers**. Choose Set A, B, C or D. A retake of the same set repeats the material.

- Reading includes one short passage and four questions. Use of English offers four multiple-choice gaps in Sets A and C and four typed answers in Sets B and D. The key accepts listed alternatives. Other valid wording may be missed. Both use local answer keys, with explanations after submission.
- Writing includes a word target, live word count and self-review. Submit before leaving to save your work. Revising creates a new attempt. Submitted writing and feedback are included in progress backups.
- Optional writing feedback uses the selected text provider. Preview and approve the task and response before sharing. This request excludes tutor memory and fallback providers. Feedback is qualitative and does not change your practice level.

## Speaking and listening

Open **Practice → Practice exams** or **Progress → Practice exams** and select A1 through C2. Each level has four original mini mocks per skill. These are practice estimates without official Cambridge scoring or level advancement.

- **Speaking** uses Gemini Live for an interview, an individual comparison, a joint decision and a discussion. Use Next part after speaking. Timers are guidance. Finish & review requests audio feedback. Request text feedback separately and save the session to retain the result. Parts answered counts learner captions, not demonstrated proficiency.
- **Listening** uses four fixed offline recordings per set. Set A uses a single speaker, Set B uses dialogues and Sets C and D mix both. All 96 clips use synthetic English voices. Each extract allows two plays. Manually stopping a play uses one of them. Daily listening practice still uses the Android speech engine. Lock each answer before continuing. Submitting saves results locally. Review answers, explanations and transcripts under the selected level. Completed papers are included in progress backups. Leaving mid-paper discards unfinished work.

## Assessment and scheduling from 4.0

Each approved review can suggest a focus using a short learner quote. Cadence checks the quote locally. A recent recommendation at the current level can break a tie between skills for 14 days. Overdue corrections take priority. A matching skill selects a local conversation exercise. The recommendation adds no network request. Listening and grammar use local answer keys.

Progress shows up to three complete independent checks with model information when available. Earlier reports keep their original estimates. The newest complete check for a date or task takes precedence. A below-target result can replace an older success. Incomplete checks stay in history. Estimates are for practice and have not been calibrated against official examinations.

## Voice settings

Open **Settings → Voice and pace** to preview the conversation voice and adjust accent, pace and how long Gemini waits during a pause. Google receives one sample line for a Live preview. It uses quota and keeps your microphone off. The Android voice picker and speed control apply to reading examples. Available voices depend on your phone and model.

From **Today**, expand your lesson to choose 15, 30, 45 or 60 minutes. The 30-minute plan includes four minutes of warm-up, five of correction practice, four of Murphy grammar, ten of conversation, four of listening and three for a fresh challenge. Listening rotates through four passages per level. From **Practice → More ways to practise**, try a negotiation, a story, a change of audience or a listening question. Use a headset or a quiet room for listening. Looking at a passage makes the attempt guided.

**Progress → Speaking and listening** shows recent evidence, a weekly conversation check and the monthly benchmark. A live check asks for an unfamiliar exchange. Choose Finish & review, wait for the listening recap and approve a text report. Missing evidence, assistance or editing a caption excludes the attempt from level suggestions. At C2, keep practising the level. A qualifying live check needs three learner replies, 90 seconds of conversation, sufficient learner words for your current level (35, 45, 60, 80, 100 or 120 from A1 to C2) and six target estimates. The latest three complete checks must meet the target on distinct tasks and days. Argumentation and tone can also appear when the model provides a quote from your response. Neither affects the six required estimates. The estimates guide practice and do not certify proficiency.

Cadence groups phrase matches from later reports and captions. It looks for the exact wording, so a paraphrase can go uncounted and a matching quotation may be counted. Active vocabulary requires two contexts on separate dates without call memory. A match alone cannot prove correct usage.

**Settings → AI usage** counts attempts from this installation for the current calendar month. Your provider has the authoritative quota and billing information. Configured fallback models are listed for approval before sending a text report.


Cadence is an Android speaking coach for A1 to C2 English practice. Use Gemini Live for conversation, captions and pronunciation. You can keep the results private on your phone or ask Gemini, NVIDIA or OpenRouter Free for a text report. You do not need an OpenAI account, a separate transcription model or an OpenRouter key for this workflow.

## Finding your way around

Cadence follows the phone’s light or dark appearance. Start on **Today** with the level check or your next exercise. Expand **Speaking shortcuts** for **Live speaking** and **Surprise me**. Expand **Your 15-minute lesson** to choose a different step. **My learning → Last practice → View all** opens your full history.

In **Practice**, choose a speaking mode, a skill or an assessment. During setup and recording you can scroll the prompt separately from the controls on portrait screens. Google calls show what will be shared before you connect. Turning on tutor memory adds a reminder above Start.

In **Progress**, choose a time period and tap **History** to go straight to its sessions. Expand **Your next level** for a challenge and a drill. **Practice review** holds comparisons and estimates when you have saved sessions. Open **Tutor memory** for goals, reviews and privacy controls.

## Conversation and your own topics

**Practice → Conversation** starts a two-way voice exercise with your Google Live model. Gemini is asked to react to details in your last answer, remember the exchange, answer questions and adapt its vocabulary and prompts to your confidence. Choose **Record solo offline** to record just your side without connecting. Quick response has been removed from the menu. Past recordings remain accessible.

**My own topic** is available in Live speaking, Conversation, Surprise me and Debate. Enter a title or paste up to 2,200 characters of material. Select **I want to summarise** for summary practice. Debate asks you to summarise both sides before defending a position. Select **Use my topic** to return to setup. Use **Edit my topic** to revise it or **Use a suggestion** to go back to built-in prompts.

- In Live speaking and Conversation, **I’ll speak first** lets you introduce a topic by voice, even if you leave both fields blank. Clear it for a Gemini opening question. During summary practice Gemini is asked to let you finish and to coach you on clarity and coverage. Your selected topic and notes go to Google on connection and are shown in the preview before a separate text report.
- In Surprise me and Debate, choose a recording length and optional preparation time. Read the passage before speaking. During recording only the prompt remains visible. These modes stay offline unless you request optional recording feedback, which includes the notes and can cost money.
- Saved sessions and backups include the topic and any notes. Avoid sensitive material. Retries and repeated live scenes retain the topic.

## Murphy grammar

Open **Murphy grammar** from Today, Practice or Progress. All 145 units of your supplied English Grammar in Use material are available offline. Search by number or topic. Select **Theory**, **Exercises**, **Answers** or **Summary**. Use **Check** to compare with the supplied answer key, **Show answers** for examples and **Reset** to try again. Other valid wording may differ from the key. Use the answer explanations for open-ended tasks.

**Mark unit complete** records progress. Cadence keeps the last opened unit and the list of completed units across updates, model changes and backups. In-progress exercise responses remain available while the reader is open. Closing the book clears those responses.

After a session, look for **Grammar practice**. Tap **Study unit** or **Go to exercises**. The reader keeps your report or unsaved conversation open underneath. A local topic matcher prioritises corrections from the report and the coach's focus. Without a matching report it checks a few common patterns in learner captions, then earlier unmastered corrections or a level-based review suggestion. A suggested chapter is a study aid. Caption errors can affect the match. Offline recordings without transcripts receive revision suggestions. The matcher makes no extra AI request and sends no book text to a model.

The APK and source bundle include your supplied study material. Keep them for personal use. The prebuilt murphy.js contains the offline material. To regenerate from the original HTML folder using Python with Beautiful Soup installed, run the command below before building.

```sh
python import_grammar.py "path/to/murphy grammar"
```

## Gemini text reports

Open **Settings → Models and API keys → Text reports → Gemini**. Add your Google AI Studio key if needed. Tap **Choose Gemini model** and import the provider catalogue or type an ID. Pick a text model, test it if desired and tap **Save report model**. Voice and text use the same Google key and separate model selections. Check the API project’s access, quota and charges before testing or sending.

After a call you can switch providers on the review screen. Cadence remembers this choice. Tap **Review for Gemini → See the exact text** and check the destination, model ID and optional memory before tapping **Send to Gemini**. No NVIDIA key is required. This choice applies to live transcript reports. It leaves recorded-audio analysis unchanged.

## Bring feedback from a separate Gemini chat

1. Open **Progress → Import Gemini feedback** or find it under **Tutor memory → Review**. Tap **Copy prompt**. Expand **Read the prompt** to see the exact wording. Paste this optional prompt into Gemini after your conversation.
2. Copy the reply back into Cadence or select Cadence in Android’s share menu if the other app shares plain text. Paste the actual reply if sharing produces a web link. Cadence does not sign in to the chat account, follow links or read the clipboard. The limit is 24,000 characters.
3. Tap **Preview feedback**. Review the original and the suggested learning points. Edit the reply if needed. Plain notes work too. If the practice focus is blank, enter one in your own words. Only check **Gemini heard my voice** if the other chat had access to your audio. Leaving it off keeps any written pronunciation tips in the original text only.
4. **Save and use for practice** adds selected learning points to your profile. Cadence reads the labelled reply on your device. It supports up to ten corrections, eight expressions with examples, a single idea rewritten at five levels, three optional pronunciation targets, a drill and a new conversation. Imported advice comes from the other chat. Check it against what you said before saving. **Save as a note** stores the original text in Progress and leaves tutor memory unchanged.
5. Reopen or delete imports from **Progress → History**. They count separately from timed sessions, streaks, assessment evidence and level scores.

Importing runs locally without an API key. The saved text is included in your backups. If you allow memory sharing, check the summary for imported learning points before a call or report. No raw chat history is automatically attached. Remove private material before saving.

## From a report to practice

Each usable report starts with a focus and a quick drill when one is available. **Your practice plan** opens four steps that count towards Today’s lesson. The two-minute warm-up uses a listening target or a corrected sentence. Spend three minutes on the main correction, four minutes applying an expression and six minutes in a new conversation. Review the scene and choose whether to connect or record solo. Today keeps completed steps and also considers overdue corrections and vocabulary.

**Try saying it this way** shows the first correction, with more available on demand. The grammar coach proposes a topic and Cadence checks it against the corrections before linking to the local Murphy book. The language coach is asked for up to three genuine corrections, three contextual expressions and a rewrite one practice level higher, capped at C2. Older reports can retain additional examples. Short answers may give fewer suggestions. Listen to a rewrite under **Detailed feedback**. Other levels from older reports remain expandable. The example levels do not change your own level.

Open **Tutor memory → Learning patterns** to compare the first and latest examples for up to three recurring topics. Each report counts once per topic. Practice days use your own ratings. Repeated feedback alone cannot prove improvement or mastery.

## Model selection and prompt tests

1. Open **Settings → Models and API keys** and expand a provider. Check the model IDs for Live voice, practice captions, saved recording transcription and text reports.
2. Under the desired role, tap **Choose model → Import models**. The app fetches IDs using that provider's key. Search by ID or display name, or type an ID manually. Google capability labels help separate Live and text generation. The Live voice and text report editors may switch roles when you select an incompatible model. The two transcription editors keep their own role and reject known incompatible choices. Check the heading before saving.
3. Expand **Test connection**. For either transcription role, use **Test with sample** to send a built-in audio clip. For voice calls and text reports, edit **Test prompt** and tap **Send test**. The reply and elapsed time appear in the editor. Where available, text tests also show the provider's returned model identifier. The Live voice test uses a text message and displays the returned voice captions without starting the microphone. Tests send no learning history and do not save a lesson. Test prompts go to the chosen provider and may use quota or cost money. Never enter a key in the test box.
4. Save the selection explicitly. The model ID stays on the device and in backups. The imported list lasts until the app closes or the provider key changes. You can refresh it at any time. A listing cannot guarantee free access, audio support, or a valid coaching report. Incompatible requests can fail. No automatic provider switch occurs.
5. New saved conversations record their requested voice model and, after approval, the selected report model. Older sessions without an ID show **Model not recorded**. Gemini text reports have their own memory preference, initially off.

## Daily practice and assessments

- **Today → Your 15-minute lesson** offers four exercises with suggested durations. Warm up for two minutes with a pronunciation target, work on a due correction for three minutes, practise vocabulary or a skill for four minutes and apply it to a six-minute situation. Your latest feedback, phrases, practice goal and self-ratings shape the exercises. Partial steps are marked on Today. Save a Live call for participation checks. You can finish early and continue later the same day.
- **Tutor memory → Mistake mastery** groups corrections by topic. Record two new examples and rate your attempt after listening back. Three independent successes on separate days earn a self-rated mastery mark. A new correction for the same topic or a **Needs practice** rating reopens it. Attempts with hints or less than five seconds of speech cannot earn a success.
- **Tutor memory → Pronunciation tracker** groups Gemini observations by target word or practice phrase. Compare notes, listen to the example, make a recording and rate how it sounded. Keep the recording if you want to play it back in future sessions. **Check in Gemini Live** includes that target in the next call. The target is visible before connecting and can be removed independently of memory sharing. A new voice note depends on the actual audio and Gemini response. Live audio is never saved.
- **Progress → Monthly assessment** repeats the same two-minute task. Use the follow-up button around halfway through, then answer and ask a question. A qualifying attempt needs 20 seconds of detected speech in total and at least eight seconds of recording on each part. Compare your last qualifying result each calendar month by speech time, long pauses per minute and three self-rated goals. This offline assessment makes no AI request and does not promote you automatically.
- When you include tutor memory, Gemini is asked to bring a previous practice focus or phrase into the conversation when relevant. Voice feedback still depends on what you say in the current call.

## Long-term tutor memory

Cadence Live keeps your profile in its own app storage. If you are moving from the separate original Cadence app, export a backup there before restoring into Cadence Live. Legacy backups do not transfer recordings or API keys. Keep the original installation to retain its recordings.

1. Open **Today → Tutor memory → My speaking goal** and describe what you want to do in English. Choose your practice level from A1 through C2. The timeline includes level changes and practice levels found in older sessions. You can change your level and take a speaking challenge without buying a report.
2. Save a session in **Progress**. Cadence uses saved reports to show strengths, repeated correction topics and a focus for the next practice. Recent Gemini pronunciation observations stay available when saved. See your current streak, best streak and practice-day milestones. Deleting a session removes its evidence from the profile.
3. Open **Phrase reviews** to recall a phrase from a report, use it in a new sentence and listen to an example. Rate your own attempt. Independent recalls schedule another review after 1, 3, 7, 14, 30, 60 and 90 days. **Review tomorrow** resets the phrase to the first interval. Identical phrases share one card.
4. In **Progress**, select the last 7 or 30 days for a weekly or monthly review. When available, it compares practice time to the previous period. Changes in typical skill estimates require at least two usable ratings of medium or high confidence per skill in each period.
5. To personalise future calls and reports, turn on **Include tutor memory** before starting or sending. Check **Preview learning summary** first. Under **Tutor memory → Sharing defaults**, you can opt in separately for Gemini Live calls, Gemini text reports and NVIDIA text reports. All start off. Override each for one session. OpenRouter always starts with sharing off.

Changing a model or API key preserves your history, profile and review dates. Cadence creates the summary and schedules reviews on your phone without an extra model, subscription or AI request. Live calls and reports still use provider quotas. The summary can include your goal, recent levels, examples from feedback, a voice observation and a phrase to review. Earlier transcripts stay out of the automatic learning summary. You can choose to include a short excerpt when continuing a saved call. The coach is instructed to use history for planning and assess only the current session.

**Start a fresh learning profile** clears the personal goal, level timeline, review grades and sharing choices. Earlier sessions stay in Progress but stop informing tutor memory. **Clear all local data** removes local sessions, recordings and API keys too.

## First call

1. Install **build/Cadence-Live.apk** on Android 8 or newer with an up-to-date Android System WebView. It can update a previous Cadence Live installation signed with the same key and coexist with the original Cadence. Keep the original app if you need its recordings. Allow installation from the current source only if needed for this install.
2. Create a dedicated key in [Google AI Studio](https://aistudio.google.com/apikey). To avoid usage fees, use a project on the free tier with billing disabled. Verify your project in [AI Studio Billing](https://aistudio.google.com/billing). A consumer Google subscription alone doesn't establish the billing status of an API project.
3. Under **Settings → Models and API keys → Google AI Studio**, add the Google key. **Test connection** opens the model and prompt editor. The default model is `gemini-4-live`. Only change it to another Live model that supports audio, captions and function calling.
4. Optional for written reports, obtain an [NVIDIA developer key](https://build.nvidia.com/settings/keys). Add it under **NVIDIA**. Its connection test makes one short text request with no session data. Check the terms and quota for your account. This app cannot check or enforce your Google or NVIDIA billing tier. Provider limits and availability can change.
5. On **Today**, tap **Live speaking**. Pick a goal and level, or shuffle the scene. Allow microphone access and use headphones to reduce echo. Gemini asks the first question unless you choose to speak first. Speak naturally and interrupt whenever you like. **Mute** stops microphone input.
6. Tap **Finish & review** when done. The microphone turns off. Wait for Gemini to give a short pronunciation recap. **Skip to review**, the close button, Back, leaving the app or a connection failure can end the session without a recap. Cadence shows any learner captions received before disconnection.

### Pronunciation coaching

Choose a style in Settings or just before a call. Your choice carries over to the next call.

| Mode | What Gemini is asked to do |
| --- | --- |
| Natural (default) | Occasionally demonstrate a clearer pronunciation at a natural pause. |
| Instant | After a clear pronunciation issue, model the word and invite another attempt. |
| At the end | Remain in the role-play and hold feedback for the recap. |

Gemini hears your actual audio. Its observations are qualitative and may be incomplete or wrong. Gemini Live gives qualitative feedback. The separate Sound pairs activity scores isolated words locally. At the recap Gemini can return a main tip and up to two additional targets supported by your audio. Open **More voice tips** to listen to or practise them. If the model skips the structured note, the app tries to recover a clearly labelled spoken recap. Missing audio evidence stays unassessed.

### Review and privacy

- During the call, Google receives microphone audio, scene, goal, level, coaching instructions and any learning summary you chose to include. You can opt in to keeping your own unmuted microphone track. The microphone meter is computed on the phone. Google can process data under its [API terms](https://ai.google.dev/gemini-api/terms). Avoid sensitive conversations.
- **Conversation transcript** shows the captions that arrived, with separate speaker labels. Captions can arrive late or out of order. Tap a caption to correct a misheard word before asking for a report. A temporary encrypted copy can recover recent captions on this device. **Save to Progress** stores text locally without contacting a report provider. **Discard draft** drops it. You can reopen a saved conversation in Progress and request feedback later.
- To get a report, choose a provider and tap its review button. Open **See the exact text** and **See the coaching prompt** before confirming. The expanded report uses the same request and may consume more output tokens. The selected provider receives the level, goal, scene, labelled dialogue, any Gemini note and any learning summary you chose to include, with a standard coaching instruction. No audio, previous transcripts or credentials from another provider are included. Providers may retain trial inputs or replies. Never include private information.
- **Send to NVIDIA** requests a report from the selected NVIDIA model. Nemotron 3 Ultra is the initial NVIDIA selection. **OpenRouter Free** uses `openrouter/free` by default or your selected `:free` model with a zero input/output token price limit. The actual free model may vary. OpenRouter forwards the text to its chosen provider. If you chose fallback models, review their order on the consent screen. On failure Cadence can forward the same text to those providers. Cancelling cannot recall a request already received.
- A successful report saves this conversation to Progress. A failed request leaves the captions available. Keep a local copy before closing the app if you want to retry. Cadence ends very long calls at a transcript limit of 76,000 characters or 1,500 caption segments.
- The text coach suggests more natural phrasing, gives a practice plan and can provide A2 through C2 examples. Only corrections quoting learner speech are retained. With enough evidence, you may see estimates for grammar, vocabulary, organisation and interaction. No text-derived pronunciation or fluency score is shown. Only dedicated live checks with separate audio evidence and a suitable text report can contribute to level suggestions.
- Enter keys only in the native Android prompts. **Remember on this device** encrypts them with Android Keystore. Leave unchecked to keep a key only in memory for this run. Use **Remove key** in Settings to clear it.

## Recorded practice

Use **Find your level** for a short recording or **Surprise me** for a timed topic with optional preparation. During an assessment, tap **Follow-up question** and respond. Play back your answer. **Keep audio** saves a take for later. Otherwise recordings are temporary through review and direct retries. Backgrounding the app pauses recording. For offline daily conversation practice choose **Record solo offline**.

### Optional recorded feedback with OpenRouter

**Allow paid recording feedback & AI topics** is off by default, including after restoring a backup. These functions are separate from the live transcript backup. Enable only if you accept potential charges under **Settings → Models and API keys → OpenRouter**.

- Obtain a dedicated [OpenRouter API key](https://openrouter.ai/settings/keys). Set a credit limit in your provider account. An OpenRouter account is needed for AI use. A Google AI Studio key will not work in this field.
- Open **Settings → OpenRouter → Add API key** and enter it in the Android dialog. **Test key** checks the credential, without sending audio or guaranteeing model availability. Use the checkbox to store the key encrypted with an Android Keystore key or leave it unchecked to retain it only in memory until the app process ends.
- The default model is Google Gemini 3.5 Flash through OpenRouter. To change it, enter an OpenRouter model ID that supports audio input, the Responses API and JSON instructions, then tap **Save model**. Incompatible models may fail to produce a report.
- **Review & send** shows what will leave the phone. Press **Send for feedback** to send your recorded answer, task and relevant context to OpenRouter and the selected model provider. Do not record confidential information. The app does not upload your whole history. Audio longer than 110 seconds is analysed in parts, followed by one combined review. A ten-minute talk uses six audio requests and one review. Cancellation cannot recall a request that already reached a provider.
- **AI topic** requests a fresh question using your level, goal, theme, duration and a random seed. **Shuffle** is local. Turn-by-turn exercises use recorded answers and the device speech engine. Gemini Live works independently of OpenRouter.
- [OpenRouter audio](https://openrouter.ai/docs/guides/overview/multimodal/audio) · [Authentication](https://openrouter.ai/docs/api/reference/authentication) · [Data use](https://openrouter.ai/privacy)
- If a request fails, keep the recording before leaving its report. Check your key, internet, credits and audio model, then open the session in **Progress**. Long responses may take time. A new request can incur new charges.

## Reading your progress

The dashboard summarises sessions, practice time and active days over seven days, thirty days or all time. Open any session for details. Practice time combines saved live call duration, including both speakers, with estimated speech in recordings. The recording audio signal provides a rough estimate of voiced time, with a short hangover after speech. Two seconds of quiet between sound bursts count as a long pause. Noise and quiet speech can distort both. Words per minute uses recorded time. Filler counts cover common hesitation sounds in the transcript. AI can miss words and make incorrect judgements.

AI reports can assess fluency, accuracy, vocabulary, organisation, clarity and interaction. Missing estimates mean more evidence is needed. A regular monologue may have no interaction rating. For optional graded recording feedback, enable the OpenRouter recording option and select **Practice → Level check**. Give an answer, tap the follow-up button, then respond. Aim for 45 seconds of estimated speech or more, with at least eight seconds on each part. Three qualifying checks need distinct prompts on different days, adequate confidence and all six estimates at the next level. Retries and hinted answers cannot qualify. Use **Move to** to accept a level change. You can always choose a level yourself. With paid recording feedback off, use the offline challenge in Progress to guide that choice. These are coaching estimates based on [CEFR speaking descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/table-3-cefr-3.3-common-reference-levels-qualitative-aspects-of-spoken-language-use), not a validated examination or certification.

The notebook groups corrections and schedules reviews. Unrated attempts use the original 1, 3, 7, 14 and 30 day intervals. Self-ratings bring difficult corrections back the next day and schedule successful reviews after 3, 7 and 30 days. The daily plan adjusts practice by the weakest available skill. Completed daily steps track practice participation. Only level checks control suggested promotions.

## Privacy, backups and portability

- Android permissions are microphone and internet. Your device's text-to-speech engine reads examples. Install an English offline voice for local playback.
- An app-private SQLite database stores the profile and sessions. The dashboard loads compact summaries. Full conversations open on demand. Captured mono audio uses about 1.92 MB per minute before encryption. Deleting a session deletes its local take. Clearing app data or uninstalling removes local history.
- **Settings → Your data → Automatic encrypted backup → Set up automatic backup** is optional. Set a passphrase of at least 10 characters and create a dedicated file through the Android document picker. Choose Google Drive if it offers persistent write access, or choose a local folder. Android Keystore protects the saved passphrase on this device. Keep a separate copy of your passphrase for recovery.
- Cadence updates that single encrypted file after changes. It groups nearby saves, schedules pending work with Android and retries unfinished work on app launch. Check the timestamp in Settings or tap **Back up now**. It indicates a successful write to the document provider. Cloud upload timing and availability depend on the provider. This is one-way backup. Only one device should write the file. Keep a separate manual copy before major changes because an interrupted write can damage the destination. Switching it off leaves the file intact.
- For a separate snapshot, open **Settings → Your data → Back up and restore → Encrypted text backup**. Choose a unique passphrase of at least 10 characters and keep it safe. Cadence cannot recover it. Save the .cadence file through the Android picker, locally or to Google Drive if offered.
- **Restore from backup** accepts encrypted files and older Cadence JSON exports, up to 48 MB uncompressed and 50,000 sessions. Review the session count before confirming. **Restore replaces history and all existing local recordings.** Only recordings included in a manual audio backup are restored. The 48 MB limit applies to journal data. Audio has a separate 8 GiB limit. All backup types exclude API keys. Existing API keys remain on the device. Automatic backup, sharing defaults and paid recording feedback are off after restore. Clearing local data also disables automatic backup.
- **Export plain JSON instead** is unencrypted. Anyone with the file can read the profile, transcripts and feedback.
- A fresh source checkout generates a private signing key on its first build. Android cannot install a build with a different signature over the provided APK. If moving to your own build, export progress before uninstalling and restore it afterwards. To transfer recordings from 21.0 or later, use and verify an audio backup before removing the app.

## Developer guide

The Android activity is written in Java. Its sandboxed WebView serves only the bundled HTML, CSS and JavaScript. No remote site is loaded. The activity handles microphone permission, PCM recording, playback, Android speech synthesis, the document picker, key encryption and HTTPS. All learning logic runs on the phone.

- `app/src/main/java/app/cadence/coach/Take.java` handles sample-based timing and WAV capture.
- `LiveSession.java` requests a one-use Google token, streams 16 kHz PCM input and plays 24 kHz replies. `assets/live.js` manages the Gemini WebSocket, interruptions and captions. The WebView can connect only to Google's Live API host. Long-lived API keys stay in native code and go only to the selected provider.
- `Coach.java` handles model discovery and text requests to the fixed Google Gemini and NVIDIA endpoints. The bundled models.js implements the model picker and prompt tests, and legacy OpenRouter settings only remain for backup compatibility. `assets/review.js` builds the live draft, consent preview, report and practice plan.
- `Journal.java` migrates legacy history transactionally and writes changed sessions. `Archive.java` compresses and protects backups with PBKDF2-HMAC-SHA256 and AES-256-GCM.
- `assets/memory.js` derives the learner profile, comparison reports and review queue from saved evidence.
- `AutoBackup.java` and `BackupJob.java` manage the encrypted document and pending writes. `assets/training.js` handles practice, self-review and assessment comparisons.
- `MainActivity.java` hosts the local interface and handles device I/O.
- `app/src/main/assets/course.js` contains the curriculum, review scheduling and level checks.
- `app/src/main/assets/app.js` contains interaction flows, reports and backup validation.
- `style.css` and `index.html` define the interface.

### Build

Set JAVA_HOME to a JDK 17 or 21 directory and ANDROID_HOME to an Android SDK containing platform 36 and build tools 35.0.0. On this Windows workspace, the SDK used for 22.0 is also available with `$env:ANDROID_HOME = (Resolve-Path build/sdk22).Path` in PowerShell. This local SDK contains the compiler tools and Android platform. Use the system SDK for ADB. With Python 3.9 or newer, run the following from this folder.

```sh
python build_apk.py
```

This builds and verifies only `build/Cadence-Live.apk` with application ID `app.cadence.coach.live`. The SDK build uses the Activity host under `app/src/sdk/java`. It checks the signing certificate against the existing release and verifies packaged assets.

The experimental Gradle source set selects `app/src/main/kotlin/app/cadence/coach/CadenceHost.kt`. With JDK 17 or 21, Gradle 8.11.1 and repository access, run `gradle :app:compileDebugKotlin` to check the Android build. The project requires the Android Gradle plugin, Kotlin Compose compiler and AndroidX dependencies. `surface21.js` translates the local lesson state into a presentation tree with opaque event handles. Browser layout checks validate the tree and web controls. They cannot verify the Material renderer or device interactions.

The bundled `phonemes.bin` contains feature vectors. Regeneration is optional. Run `python prepare_phonemes.py` on Windows with the configured English SAPI voices, pywin32, scipy and numpy. Compile `PhonemeScore.java` with `tests/BuildPhones.java` into `build/phones` and run `java -cp build/phones app.cadence.coach.BuildPhones`. This checks a different speaking rate from the training templates, using the same synthetic speakers. Human-speaker validation remains outstanding.

Cadence Live installs alongside the original Cadence and has its own data. To copy progress, export from the old app and restore the compatible backup in Cadence Live. Audio and keys stay in the old app. Keep the old installation if you want to replay its recordings.

Cadence Live uses the private `.cadence-signing` folder inside the project by default. To reuse a previous signing key from a different directory, set `CADENCE_SIGNING_DIR` to that directory before building. Keep both signing files private and back them up separately. Never distribute them with the source.

The script uses javac, D8, aapt2, zipalign and apksigner. Android Studio can alternatively open this Gradle project with Gradle 8.11.1 and its Android plugin dependencies available.

### Tests

```sh
python -u tests/run_all.py
```

The runner discovers and runs every automated Node and Python test under `tests/`. Tests whose tooling is unavailable are reported as skipped (for example `phone_check.py` needs a connected Android device). For a focused run, execute a single file directly, such as `node tests/ui_test.js` or `python tests/storage_test.py`. `ui_test.js` reports 162 screen fixtures. Set `ANDROID_HOME` to the Android SDK with `adb` for device checks.

The listening test needs Node.js and ffmpeg. It checks the source and audio hashes, duration, decoding and levels of all 96 clips. The clips are bundled with the project. Regeneration with prepare_listening.py is optional and requires Windows, the configured SAPI voices, pywin32, Node.js and ffmpeg.

The live tests simulate the voice preview, an assessment with and without audio evidence, the fallback sequence, phrase usage, the listening quiz and restoring a check. The JavaScript tests exercise practice, all pronunciation styles, simulated streaming, tool calls, late events, caption edits, text approval, cancellation, progress and backup validation. UI fixtures exercise 162 screen states, including text imports and Gemini report consent. The feedback test checks labelled replies, example limits, opt-in pronunciation, saving, rollback, restart, provider changes, deletion, privacy, backup validation and practice statistics. Run `python tests/layout_test.py` with Chrome installed or set `CADENCE_BROWSER` to a Chromium executable. The test checks three phone sizes and a subset of screens in four wider windows. It covers touch targets, tab restoration, practice filters, dialog focus, simulated Android colours, scrolling, recording controls, model selection and history links. The memory test covers restart, model changes, opt-in summaries, spaced recall, deletion and profile reset. The automatic backup test exercises the queue and encrypted archive against a simulated document provider using an in-memory key. The storage test runs the Java journal and archive against a host SQLite harness, including migration, rollback, large backups, wrong passphrases and modified files. Python runs the production Java audio loops against simulated devices, including a ten-minute WAV. The coach test uses Gson from the Android SDK command-line tools or the local Gradle distribution as a host JSON shim and intercepts HTTPS in-process. No API key is needed. Run `python tests/render.py --fixtures` to generate a sample screen gallery in `build/screens/gallery.html`. Nothing under tests is bundled in the APK.

The APK passed Android signature and alignment checks. Android share-sheet handoff on a physical phone, microphone performance, Android Keystore and document-provider behaviour, live provider replies, speech engine quality, and CEFR rating accuracy have not been verified. Test a short session before a long talk.
## Guided shadowing preview

Use the existing Android setup above. Open Practice → Pronunciation → Shadowing and select a guided lesson. The three synthetic reference clips were generated with Microsoft Zira Desktop and bundled under `app/src/main/assets/shadowing/` with `lessons.json`. No additional package, server or API key is required.

Choose a speed, optionally turn on Loop, then play A. Tap Record, allow microphone access and tap Stop or wait 30 seconds. Play B to compare. A new successful take replaces the previous one. Leaving the lesson requests deletion of its temporary recording.

Guided lessons use the bundled ZIPA model to check recorded speech offline. Tap a word to inspect sound estimates when available. These estimates can vary with accent and recording quality. The app does not upload guided audio.

Shadowing → Progress shows seven local calendar days of completed takes and recording time. The learner profile retains the last 300 guided attempts (lesson, date and duration only). Tap an entry to practise the lesson again. Clear shadowing history removes these entries after confirmation.
