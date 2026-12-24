# Build-Path Decision: `build_apk.py` vs. Gradle/Compose

**Status:** Proposed decision (read-only audit; no source, build, or APK changes applied)
**Current baseline:** `applicationId 'app.cadence.coach.live'`, `versionCode 36`, `versionName '28.0'` (`app/build.gradle:12-15`, `app/src/main/assets/app.js:623`), `build/Cadence-Live.apk` (`8,484,288` bytes; `SHA-256: 9c1d69d9684a50c12f36891988e30dfffec9016b972c63b84e86c42337bf2c8b`).
**Recommendation:** **Option 1 — Keep `build_apk.py` as the single build path and remove the uncompiled Gradle/Compose/Kotlin scaffolding.** Re-introduce Gradle only on a dedicated branch if/when Play Store AAB delivery, Play Billing, or a full native Compose rewrite is authorized.

---

## 1. What `CadenceHost.kt` + `surface21.js` actually does vs. `CadenceHost.java`

### Architecture comparison

| Aspect | SDK Java stub (`app/src/sdk/java/app/cadence/coach/CadenceHost.java`, 11 lines) | Gradle Kotlin/Compose host (`app/src/main/kotlin/app/cadence/coach/CadenceHost.kt`, 252 lines + `app/src/main/assets/surface21.js`, 99 lines) |
| --- | --- | --- |
| Base class | `android.app.Activity` (`CadenceHost.java:7`) | `androidx.activity.ComponentActivity` (`CadenceHost.kt:33`) |
| WebView placement | Full-screen visible UI: `container.addView(engine, FrameLayout.LayoutParams(-1,-1))` (`CadenceHost.java:9`) | Hidden 1×1 px headless JS engine: `alpha = 0f`, `isFocusable = false`, `IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS`, touch listener returns `true` (`CadenceHost.kt:46-50`) |
| Visible UI renderer | Android System WebView renders `index.html` + `style.css` + SVG + DOM | Full-screen `ComposeView` rendering Material 3 widgets from a JSON presentation tree (`CadenceHost.kt:55-76, 90-252`) |
| State / event bridge | Direct DOM events + `Device` JS interface (`MainActivity.java:140`) | `Surface21.update(String)` JSON snapshot pushed every 60 ms via `MutationObserver`, `toggle`, and `resize` (`surface21.js:70-98`), deduplicated by `data == last` (`CadenceHost.kt:36-43`); actions return via opaque integer handles to `window.uiAction21(id, value, commit)` (`CadenceHost.kt:51-54`, `surface21.js:6-11, 81-91`) |
| `surface21.js` at runtime | Loaded by `index.html:7`, immediately skipped because `window.Surface21` is undefined (`surface21.js:5`) | Active; owns DOM→JSON tree serialization and handle dispatch |

### Concrete user-visible behavior added by `CadenceHost.kt` + `surface21.js`

1. **Native startup spinner:** Shows a centered Material 3 `CircularProgressIndicator` until the first JSON snapshot arrives (`CadenceHost.kt:71-72`).
2. **Native Material 3 controls & input chrome:** Renders buttons (`Button`, `FilledTonalButton`, `TextButton`, `Surface` with 48 dp min height), `Switch`, `Checkbox`, `OutlinedButton` + `DropdownMenu` for `<select>`, `OutlinedTextField` for `<input>`/`<textarea>`, and `SelectionContainer` on text (`CadenceHost.kt:150-245`). Users get native Compose ripples, scroll physics, IME handling, text-selection handles, and dropdown menus instead of WebView widgets.
3. **Adaptive navigation chrome:** Switches between bottom `NavigationBar` (`maxWidth < 600.dp`) and side `NavigationRail` (`maxWidth >= 600.dp`) with 4 hardcoded icons (`PlayArrow`, `DateRange`, `Settings`, `Home`) (`CadenceHost.kt:103-147`).
4. **Native snackbar & modal dialogs:** Renders toast messages via `Scaffold` + `SnackbarHost` (`CadenceHost.kt:96-98, 113-125`) and modal sheets via Compose `Dialog` (`RoundedCornerShape(24.dp)`, `onDismissRequest = back`) (`CadenceHost.kt:133-137`).
5. **Per-route scroll persistence & scroll-into-view:** Uses `rememberSaveableStateHolder` keyed on `route` (`CadenceHost.kt:95, 126-132`) and `BringIntoViewRequester` when `scrollIntoView` is invoked (`CadenceHost.kt:158-160`, `surface21.js:92-93`).
6. **Responsive width clamping & two-pane split:** Centers content inside `widthIn(max=1080.dp)` (`CadenceHost.kt:129`) and places `panes` side-by-side at `maxWidth >= 730.dp` (`CadenceHost.kt:224-229`).
7. **Full Material You tonal surfaces on Android 12+ (`SDK_INT >= 31`):** Uses `dynamicDarkColorScheme` / `dynamicLightColorScheme` when `state.prefs.deviceAccent` is true (`CadenceHost.kt:61-68`). *(Note: the Java/WebView host also supports dynamic wallpaper accents via `Bridge.materialPalette()` in `MainActivity.java:1012-1027` and `material.js:206-222`, overriding 8 CSS custom properties rather than full Material 3 tonal surfaces.)*

### Shared behavior (no difference between hosts)

Audio recording/playback, TTS, `LiveSession`, `Coach`, `Journal`, `AutoBackup`, `DraftVault`, `VideoPractice`, `CaptionStream`, `PhonemeScore`, permissions, Keystore encryption, and `onPause`/`onResume`/`onBackPressed`/`onDestroy` lifecycle logic all live in `app/src/main/java/app/cadence/coach/` (`MainActivity.java` and 16 sibling Java files) and are identical across both hosts.

### Verified gaps & regressions in the current Compose host

1. **Drops all `<svg>` and `<i>` elements** (`surface21.js:25`): strips the Progress bar chart bars (`app.js:585`, `.graph .bar > i`), the Home hero voice-print ribbon (`app.js:59`, `<svg class="ribbon">`), the Home lesson progress dots (`app.js:97`, `<div class="progress8"><i>`), and every inline `ic(...)` icon (`app.js:20`).
2. **Drops CSS-only layouts added after v21:** `surface21.js:57-66` only recognizes a fixed class allowlist (`hero coach liveStatus scene`, `card group list caption20 panel launchers`, `sessionActions`, `shortcuts practiceChoices filters controls liveControls`, `metrics graph`, `panes`, `line section take20 date20 row`). Newer classes such as `taskGrid28` (2-column grid, `style.css:715`), `voiceHero28`, `more22`, `searchPill`, and `segControl` collapse to plain vertical stacks.
3. **Loses semantic input/tab states:** `surface21.js:35-43` turns `<input type="search">` into a generic single-line `OutlinedTextField`, omits `aria-invalid` validation highlights (`grammar.js:421-422`), and ignores `role="tab"` / segmented control selection styling.
4. **Hardcoded tab icons only:** `TabIcon` (`CadenceHost.kt:139-147`) only maps `practice`, `progress`, `settings`, and fallback `Home`; non-tab buttons lose icons.
5. **Uncompiled and untested on Android:** `README.md:46, 363` explicitly documents that Android compilation and device testing of the Compose renderer remain open. `tests/layout_test.py:295-305, 340` only mocks `window.Surface21` in Chromium and checks `native.body`, `native.route`, and one `lab21` click — it never compiles or executes `CadenceHost.kt`.
6. **Gradle build is missing critical release parity:** `app/build.gradle` (38 lines) has **no** `signingConfigs` block, **no** `androidResources { noCompress += 'mp3' }` (offline playback requires 96 uncompressed MP3s per `build_apk.py:72-74`), **no** `gradlew`/`gradlew.bat` wrapper in the repo root, and **no** asset/cert verification task. System `gradle` on this host is `9.7.1`, whereas `README.md:363, 371` cites `Gradle 8.11.1` (and `app/build.gradle:2-4` pins AGP `8.9.1`, Kotlin `2.1.20`, Compose BOM `2025.06.01`).

---

## 2. Observed APK size baseline (`build/Cadence-Live.apk`)

Measured directly from the existing `build/Cadence-Live.apk` (`8,467,839` bytes / ~8.08 MiB):

| Entry group | Count | Raw bytes | Compressed bytes | Share of APK |
| --- | ---: | ---: | ---: | ---: |
| `assets/listening/*.mp3` (`ZIP_STORED`) | 96 | 7,404,864 | 7,404,864 | 87.4% |
| `assets/other` (`murphy.js` 2,084,499 B; `phonemes.bin` 249,720 B; `topics23.js` 200,616 B; `app.js` 106,246 B; `style.css` 53,436 B; `surface21.js` 5,205 B; etc.) | 35 | 3,248,796 | 933,624 | 11.0% |
| `classes.dex` | 1 | 197,288 | 88,642 | 1.0% |
| `META-INF/` | 3 | 27,504 | 12,206 | 0.1% |
| `AndroidManifest.xml` | 1 | 4,200 | 1,317 | <0.1% |
| `resources.arsc` | 1 | 1,040 | 1,040 | <0.1% |
| `res/` | 1 | 968 | 478 | <0.1% |
| **Total** | **138** | **10,884,660** | **8,442,171** (file: `8,467,839` incl. ZIP headers) | **100%** |

> **Key takeaway:** Audio MP3s dominate **87.4%** of the APK. All Java bytecode (`classes.dex`) is only **1.0%** (`88.6 KB` compressed).
>
> **Updated measurement (current `build/Cadence-Live.apk`):** `8,484,288` bytes (`SHA-256: 9c1d69d9684a50c12f36891988e30dfffec9016b972c63b84e86c42337bf2c8b`), `139` entries — MP3s `96` files / `7,404,864` B stored, `assets/other` `36` files / `3,301,741` B raw / `949,760` B compressed, `classes.dex` `202,584` B raw / `91,839` B compressed. The table above reflects the earlier `8,467,839`-byte (`138`-entry) audit snapshot.

---

## 3. Option comparison

### Summary matrix

| Criterion | Option 1: `build_apk.py` only | Option 2: Gradle only | Option 3: Both + divergence test |
| --- | --- | --- | --- |
| APK size impact | ~0% (saves ~2 KB compressed from removing `surface21.js`; **estimate**) | **2a (WebView host):** ~0% (-20 to -50 KB dex via R8; **estimate**). **2b (Compose host):** **+1.5 to +4.0 MB** dex/resources (**estimate**, unmeasured) | Same as Option 1 for shipped APK; Gradle build remains separate & unshipped unless wired |
| Shrinking / ProGuard | **None today** (`build_apk.py:61` runs `D8`, not `R8`; never reads `proguard-rules.pro`) | Real `R8` + `shrinkResources` (`app/build.gradle:20-22`); requires device smoke tests for `@JavascriptInterface`, Gson, and `BackupJob` | Split reality: Gradle claims R8 while `build_apk.py` ships unshrunk `D8` unless R8 is also wired in `build_apk.py` |
| Effort | **Low** (small cleanup across ~8 files + `tests/run_all.py`) | **Medium–High** (wrapper, `signingConfigs`, `noCompress 'mp3'`, parity checks, Maven deps; **High** if fixing Compose host) | **Medium ongoing** (wrapper + signing + CI divergence check + maintaining two hosts) |
| Risk to installed users | **Lowest** (`build_apk.py:65-70` enforces matching SHA-256 cert against existing `Cadence-Live.apk`, 96 stored MP3s, and asset byte parity) | **High until configured** (`app/build.gradle` currently has no `signingConfigs` or `noCompress 'mp3'`; wrong cert breaks in-place updates; `allowBackup="false"` in `AndroidManifest.xml:6`) | **Medium** (risk of accidentally shipping a Gradle build with different cert/UI/assets) |
| Offline zero-dep build | **Yes** (Python 3.9+, JDK 17+, SDK 36) | **No** (requires AGP, Kotlin, AndroidX, Maven/Google repos) | Only for `build_apk.py` |
| Current test coverage | Directly exercised by `build_apk.py` + `tests/run_all.py` | Never compiled in this repo | Adds a new test to maintain |

### Option 1: Keep `build_apk.py` only; remove Gradle/Compose/Kotlin

- **APK size impact:** Effectively unchanged at **~8.08 MiB**. Removing `surface21.js` removes `5,205` B raw (**~2 KB compressed, estimate**).
- **Shrinking / ProGuard impact:** `build_apk.py:61` invokes `com.android.tools.r8.D8` (desugar + dex only), **not** R8 full-mode shrinking or `shrinkResources`. `app/proguard-rules.pro` is unused today (and its `CadenceHost$Screens` keep rule at lines 9–11 only applies to the Kotlin host). Because `classes.dex` is only `88,642` B compressed (1.0% of the APK), skipping R8 has negligible size cost and eliminates keep-rule regression risk on WebView `@JavascriptInterface` bridges. *(Flag: if `README.md:7` keeps mentioning R8/resource shrinking, that claim must be corrected because shipped APKs never ran R8.)*
- **Effort:** **Low.** Remove `app/build.gradle`, `settings.gradle`, `gradle.properties`, `app/proguard-rules.pro`, `app/src/main/kotlin/`, `app/src/main/assets/surface21.js`, move `CadenceHost.java` (or inline it), replace `build_apk.py:34-37` metadata parsing with a small `app/version.properties` (or constants), clean `MainActivity.java:1218` and `index.html:7`, and drop the mock `Surface21` assertions in `tests/layout_test.py:295-305, 340`.
- **Risk to installed users:** **Lowest.** Keeps `app.cadence.coach.live`, `versionCode 36` (increment strictly for future releases), and `.cadence-signing/personal.p12` + `pass.txt` untouched. `build_apk.py:65-70` already fails hard if the signing certificate digest diverges from an existing `build/Cadence-Live.apk`, and lines `71-77` verify all 96 `ZIP_STORED` MP3s and byte-for-byte asset equality.
- **What `README.md` should say:** Remove the experimental Compose/Gradle paragraphs (`README.md:46, 363, 371`), remove the inaccurate R8/resource-shrinking claim (`README.md:7`), document `build_apk.py` as the sole build path (with `app/version.properties` or equivalent for version metadata), update the SDK note if no longer tied to `build/sdk22` (`README.md:355`), and note that users moving to their own signing key must back up progress + recordings first (`allowBackup="false"`). Keep the honest note about Gson coming from Android SDK cmdline-tools or a local Gradle cache in host tests (`README.md:393`), since that references the test environment rather than the app build.

### Option 2: Keep Gradle only; remove `build_apk.py`

> Two distinct sub-options exist: **(2a) Gradle builds the Java/WebView host** (preserves UI parity, unlocks R8/AAB/Android lint), or **(2b) Gradle ships the experimental Compose host** (requires finishing `surface21.js` + `CadenceHost.kt` to fix the 6 gaps in §1 first).

- **APK size impact:**
  - **2a (Java/WebView host, R8 + `shrinkResources`):** **Estimate: ~8.03–8.06 MiB** (saves roughly 20–50 KB compressed on `classes.dex`; negligible vs. 7.40 MB of uncompressed MP3s).
  - **2b (Compose + Material 3 + Kotlin + `activity-compose`):** **Estimate: ~9.6–12.1 MiB** (+1.5 to +4.0 MB compressed dex, Kotlin runtime, Compose UI/Material 3 resources after R8 — **unmeasured** because Gradle has not been compiled here).
- **Shrinking / ProGuard impact:** Actually executes `minifyEnabled true`, `shrinkResources true`, and `proguard-rules.pro` (`app/build.gradle:20-22`). Requires on-device release verification of `MainActivity$Bridge` (`MainActivity.java:932`), `@JavascriptInterface` methods, `BackupJob` (`AndroidManifest.xml:8`), and (if 2b) `CadenceHost$Screens` (`CadenceHost.kt:36`).
- **Effort:** **Medium for 2a** (add `gradlew`/`gradlew.bat` pinned to Gradle `8.11.1` for AGP `8.9.1`, add `signingConfigs.release` reading `.cadence-signing/personal.p12` + `pass.txt` or `CADENCE_SIGNING_DIR`, add `androidResources { noCompress += 'mp3' }`, add a Gradle verification task replicating the 96-MP3 + byte-for-byte asset + cert-digest checks in `build_apk.py:65-77`, and configure `sourceSets` to pick `app/src/sdk/java` instead of `kotlin`). **High for 2b** (all of 2a plus fixing SVGs, `.graph` bars, `.progress8`, `taskGrid28`, `aria-invalid`, tabs, icons, and full physical-device QA across Android 8–15).
- **Risk to installed users:** **High until properly wired.** Today `app/build.gradle` lacks `signingConfigs` (cannot sign with `.cadence-signing/personal.p12` to update installed `app.cadence.coach.live` in place; mismatch forces uninstall and data loss given `allowBackup="false"` unless user exported backups) and lacks `noCompress 'mp3'` (which can break offline `MediaPlayer` asset playback). Also introduces external Maven/Google dependency resolution and breaks offline self-contained builds.
- **What `README.md` should say:** Replace `python build_apk.py` instructions with `./gradlew assembleRelease` / `gradlew.bat assembleRelease`, document required network access or Gradle offline cache, explicitly document signing setup (`CADENCE_SIGNING_DIR` / `.cadence-signing/personal.p12`), verify and state the actual Gradle wrapper version (replacing `8.11.1` mismatch), and note whether the build uses the WebView host (2a) or verified Compose host (2b).

### Option 3: Keep both `build_apk.py` and Gradle with a divergence-check test

- **APK size impact:** Same as Option 1 for the shipped `build_apk.py` APK (~8.08 MiB). Any separate Gradle build matches Option 2a/2b (**estimates above**).
- **Shrinking / ProGuard impact:** Creates permanent ambiguity: `app/build.gradle` enables R8 + `shrinkResources`, while `build_apk.py` runs `D8` without shrinking. A divergence test would have to enforce identical `applicationId`, `versionCode`, `versionName`, `minSdk`/`targetSdk`, `noCompress 'mp3'`, signing certificate digest, and `@JavascriptInterface` coverage — plus reconcile `D8` vs. `R8` behavior.
- **Effort:** **Medium upfront + permanent maintenance cost.** Requires fixing Gradle (`gradlew`, `signingConfigs`, `noCompress 'mp3'`), writing and maintaining a divergence script (which still cannot run offline without Maven access), and keeping two `CadenceHost` implementations in sync on every UI change (e.g., `coaches28.js` classes that `surface21.js` already missed).
- **Risk to installed users:** **Medium.** Dual build paths risk drift — a future contributor or model could run Gradle expecting a release APK and hit unsigned/wrong-key/compressed-MP3/missing-SVG regressions.
- **What `README.md` should say:** Designate **one** canonical release build (`build_apk.py`), label Gradle strictly non-shipping/experimental, document exact divergence checks and what triggers them, and fix the `README.md:7` R8 statement so it accurately names which build shrinks.

---

## 4. Recommendation

**Choose Option 1: Keep `build_apk.py` as the single build path and remove the uncompiled Gradle/Compose/Kotlin scaffolding.**

Why this is the right choice now:

1. **Zero loss of working product capability.** Every real user feature (audio, TTS, Live speaking, Journal, AutoBackup, encryption, Material You dynamic accents via `Bridge.materialPalette()`) already ships in the Java/WebView host. The Compose host is uncompiled, unverified on device, and currently regresses Progress bar charts, inline icons, hero ribbon, `progress8` dots, `aria-invalid`, tabs, and newer v28 layouts.
2. **Matches the actual safety invariants.** `build_apk.py` is 79 lines, has zero remote dependencies, enforces `app.cadence.coach.live` + `app.js` version alignment, enforces matching signing certificates against `build/Cadence-Live.apk`, enforces 96 `ZIP_STORED` MP3s, and verifies every packaged asset byte-for-byte.
3. **Eliminates silent drift.** Removing `app/build.gradle`, `CadenceHost.kt`, `surface21.js`, and the inaccurate `README.md:7` R8 claim means one host, one version source, one truth for tests and contributors.
4. **Clear future revisit trigger.** Per `AGENTS.md`, Play Store AAB migration, Play Billing, or a full native Compose rewrite are major future architecture changes. If the owner later authorizes one of those, add a **fresh** Gradle build on that branch with `gradlew`, `signingConfigs` pointed at `.cadence-signing/personal.p12`, `noCompress 'mp3'`, CI compilation, and device tests — rather than dragging forward an uncompiled `Surface21` translator.

> **Do not delete:** `.cadence-signing/` (`personal.p12`, `pass.txt`), `build/Cadence-Live.apk`, user-level `~/.gradle`, or any file under `app/src/main/assets/` except `surface21.js`. Do **not** edit `app/src/main/assets/murphy.js` or `app/src/main/assets/topics23.js`.

---

## 5. Step-by-step migration plan (hand-off ready for Option 1)

> Execute only after owner approval of this decision. Keep one writer per file. Run `git status` first and preserve any unrelated uncommitted edits. Do **not** commit, push, or rebuild the APK unless explicitly requested.

### Step 1 — Create a Gradle-free version metadata file
- **Create:** `app/version.properties` containing:
  ```properties
  applicationId=app.cadence.coach.live
  versionCode=36
  versionName=28.0
  ```
- **Acceptance check:** File exists with exact values matching `app/build.gradle:12-15` and `app/src/main/assets/app.js:623`.

### Step 2 — Update `build_apk.py` to stop reading `app/build.gradle` and `app/src/sdk/java`
- **Edit:** `build_apk.py`
  1. Lines `34-37`: Read `app/version.properties` instead of `app/build.gradle` for `package` (`applicationId`), `version_name` (`versionName`), and `version_code` (`versionCode`). Keep lines `38-39` (`package != 'app.cadence.coach.live'` and `app.js` check) unchanged.
  2. Line `60`: Remove `*sorted((src.parent/'sdk'/'java').rglob('*.java'))` once `CadenceHost.java` is moved into `app/src/main/java/app/cadence/coach/` in Step 3.
  3. Keep lines `65-77` (signing-cert digest check, 96 `ZIP_STORED` MP3 check, byte-for-byte asset check) completely unchanged.
- **Acceptance check:** `python -m py_compile build_apk.py` exits `0`; regex/parser dry-run prints `app.cadence.coach.live 28.0 36`.

### Step 3 — Collapse the dual `CadenceHost` into one Java file
- **Move:** `app/src/sdk/java/app/cadence/coach/CadenceHost.java` → `app/src/main/java/app/cadence/coach/CadenceHost.java` (update the class Javadoc to remove the Gradle/Compose reference; keep `attachCadence` identical).
- **Edit:** `app/src/main/java/app/cadence/coach/MainActivity.java:1218` — remove `web.removeJavascriptInterface("Surface21");` (keep `web.removeJavascriptInterface("Device");web.destroy();...`).
- **Delete:** `app/src/sdk/` (empty after move) and `app/src/main/kotlin/` (`CadenceHost.kt`).
- **Acceptance check:** `Select-String -Path app\src\main\java\app\cadence\coach\*.java -Pattern "Surface21"` returns no matches; `CadenceHost.java` compiles cleanly with the rest of `app/src/main/java/`.

### Step 4 — Remove `surface21.js` from assets and `index.html`
- **Edit:** `app/src/main/assets/index.html:7` — remove `<script src="surface21.js"></script>`.
- **Delete:** `app/src/main/assets/surface21.js`.
- **Acceptance check:** `Select-String -Path app\src\main\assets\index.html -Pattern "surface21"` returns no matches.

### Step 5 — Remove Gradle project files
- **Delete:** `app/build.gradle`, `app/proguard-rules.pro`, `settings.gradle`, `gradle.properties`.
- **Do NOT touch:** `.cadence-signing/`, `build/Cadence-Live.apk`, `~/.gradle` (note: `tests/coach_test.py:10-11`, `tests/storage_test.py:11-12`, and `tests/run_all.py:74-77` opportunistically borrow `gson-*.jar` from user Gradle cache when SDK cmdline-tools lacks it — leave those helpers intact).
- **Optional local cleanup (untracked, ignored by `.gitignore`):** ask before deleting repo-local `.gradle/` or `build/compose-deps/` or `build/gradle-home/`.
- **Acceptance check:** `git ls-files` no longer lists any `*.gradle`, `gradle.properties`, `proguard-rules.pro`, `CadenceHost.kt`, `src/sdk`, or `surface21.js`.

### Step 6 — Remove mocked `Surface21` checks from `tests/layout_test.py`
- **Edit:** `tests/layout_test.py`
  1. Remove lines `295-305` (`if(window.Surface21){ ... }`).
  2. Line `340`: change `js = 'window.Device.isNight=()=>'+json.dumps(dark)+';window.Surface21={update(raw){window.ui21=JSON.parse(raw)}};'` to `js = 'window.Device.isNight=()=>'+json.dumps(dark)+';'`.
- **Acceptance check:** `Select-String -Path tests\* -Pattern "Surface21|uiAction21|ui21"` returns no matches.

### Step 7 — Update documentation (`README.md` and `PROJECT_STATUS.md`)
- **Edit:** `README.md`
  1. Line `7`: remove "and release APK builds enable resource shrinking with WebView ProGuard keep rules" and state accurately that `build_apk.py` builds the release APK with `D8` (no R8/resource shrinking).
  2. Line `46`: replace the experimental Gradle/Compose sentence with one line stating Cadence uses the signed SDK Java + WebView build.
  3. Lines `355-371`: update build instructions to reflect `build_apk.py` as the sole build path reading `app/version.properties`; remove the `gradle :app:compileDebugKotlin` and Android Studio `Gradle 8.11.1` paragraphs.
- **Edit:** `PROJECT_STATUS.md` — record the completed cleanup, exact test output, and note that APK rebuild awaits explicit authorization.
- **Acceptance check:** `Select-String -Path README.md -Pattern "compileDebugKotlin|surface21|CadenceHost\.kt|ProGuard|resource shrinking"` returns no stale claims.

### Step 8 — Verify without modifying signing keys or building unless authorized
- Run: `python tests/run_all.py` (expect `14 passed, 0 failed, 1 skipped` — `phone_check.py` skips without device).
- Verify `build_apk.py` syntax + version parsing without signing/replacing APK:
  ```powershell
  python -m py_compile build_apk.py
  ```
- **Only when the owner explicitly requests a release build:** run `python build_apk.py` and confirm it passes the existing SHA-256 signing-cert check against `build/Cadence-Live.apk`, the 96 `ZIP_STORED` MP3 check, and the byte-for-byte asset check. Record the resulting APK size and SHA-256 in `PROJECT_STATUS.md`.
