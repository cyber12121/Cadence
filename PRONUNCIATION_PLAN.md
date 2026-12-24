# Offline pronunciation

## Implemented in source

ZIPA aligns recorded sounds with dictionary variants. Cadence includes phoneme feedback, syllable playback, stress hints, mouth diagrams, weak-sound drills, pitch and fluency feedback, and history charts. The latest P0 edits target a syllable by dictionary variant and index. Coach plays the whole word. Syllable boundaries are approximate and the estimates have not been independently calibrated.

## Acceptance criteria for the next authorized verification

- For a word with alternate pronunciations, confirm the selected phones survive a standalone retry, a queued retry, history reload and backup restore. A missing target must not become a whole-word score.
- Check missing, inserted and substituted sounds. With weak confidence or missing audio, avoid definitive corrections. Ensure adjacent playback slices are distinct.
- Check short recordings, saved playback and return to the parent exercise. Verify isolated drills do not count as whole-word mastery.
- On device, check offline Piper and Android fallback, capture, pause, silence, backgrounding and playback. Compare pitch, stress and fluency cues to recorded evidence.

See [verification status](PROJECT_STATUS.md) and the [original design](docs/archive/2026-12-24-before-cleanup/PRONUNCIATION_PLAN.md).
