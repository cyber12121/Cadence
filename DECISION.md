# Current engineering decisions

- Cadence Live uses a Java Android host and WebView. Keep the existing app ID and signing identity so updates retain learner data.
- [build_apk.py](build_apk.py) is the release path. [version.json](version.json) owns the version. A Gradle or Compose migration needs a separate plan.
- Keep Sherpa and ONNX Runtime Android compatible across packaged ABIs. The build checks runtime versions. Validate on hardware after native dependency changes.
- Offline pronunciation uses recorded audio. Piper and Android TTS provide examples. Neither supplies evidence of the learner's pronunciation.
- [Agent coordination decisions](.agents/DECISIONS.md) are separate from app architecture.

[Earlier build-path evaluation](docs/archive/2026-12-24-before-cleanup/DECISION.md)
