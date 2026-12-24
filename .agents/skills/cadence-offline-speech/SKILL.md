---
name: cadence-offline-speech
description: "Use for ZIPA alignment, syllable scoring, Piper, shadowing, pitch or microphone quality in Cadence."
---

# Offline speech

Separate the reference, learner recording and acoustic evidence. Read only the relevant stage.

- Capture and timing use Take.java, CaptureQuality.java, ZipaReader.java and Delivery39.java. Check sample rate, milliseconds, clipping, silence, cancellation and audio ownership. Verify actual units before slicing.
- Trace alignment through alignzipa.js and practice21.js. Keep the matched dictionary variant and syllable index stable. Display hints are not pronunciation targets. A missing or truncated take, an unknown reference or weak evidence must not become a confident diagnosis. Keep isolated attempts separate from whole-word mastery.
- For playback inspect PiperTts.java and MainActivity.java. Distinguish engine availability, a selected installed voice and successful audible output. Keep offline fallback local. Verify the learner slice and the full coach word have distinct labels.
- For authorized checks start with node tests/zipa_alignment_test.js, node tests/phase8_piper_tts_test.js or python tests/pron_flow_test.py as appropriate. Use local fixtures. Report what still needs microphone, speaker or headset verification. Never infer pronunciation from captions.
