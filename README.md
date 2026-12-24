# Cadence Live

Cadence is an Android English speaking coach. Use Today for the daily lesson, Practice for focused drills, and Progress to revisit recordings and feedback. Scores are practice estimates, never official CEFR results.

## Speech and privacy

- Pronunciation and guided shadowing use bundled ZIPA for offline sound comparisons. Record in a quiet room, then replay your take and inspect individual words. Weak or incomplete audio can prevent a reliable score.
- For offline examples, open Settings > Voice and feedback > Offline neural voice (Piper). Import a voice ZIP with an ONNX model, tokens.txt and espeak-ng-data. Select the voice and use Test voice. The engine ships with Cadence. Voice packs are separate. Install an offline English Android voice for fallback.
- Live conversation and optional cloud reviews require connectivity. Check the consent preview before sending audio or text. Keep provider keys and learner records private.
- Back up progress before changing devices. Keep the previous installation until restoration is verified. Audio and provider credentials do not transfer with a progress backup. Retain a known-good backup in case an external document provider fails during a write.

## Development

The Java host is in `app/src/main/java/app/cadence/coach`. The WebView loads `app/src/main/assets/index.html`. See [architecture decisions](DECISION.md), [agent instructions](AGENTS.md) and [current verification](PROJECT_STATUS.md).

Use Python 3.10+, JDK 17 or 21 (JAVA_HOME), Android SDK platform 36 and build tools 35.0.0. Set ANDROID_HOME to the SDK. Node.js and ffmpeg are needed for parts of the offline checks. Run focused checks first, then `python -u tests/run_all.py` when authorized. Check skips separately.

For an authorized build use `python build_apk.py`. The script reads [version.json](version.json), signs and verifies `build/Cadence-Live.apk`, and copies the APK and source ZIP to Downloads unless CADENCE_DOWNLOADS_DIR is set. Use --bump only for an approved version increment. Preserve the existing signing key in .cadence-signing or CADENCE_SIGNING_DIR. Inspect the source ZIP for private files before sharing.

## Reference

- [Upcoming work](NEXT.md) and [pronunciation](PRONUNCIATION_PLAN.md)
- [Earlier user guide, feature notes and release history](docs/archive/2026-12-24-before-cleanup/README.md)
- [Archive index](docs/archive/2026-12-24-before-cleanup/INDEX.md)
