---
name: cadence-release
description: "Use for Cadence regression planning, release readiness, authorized APK builds and device checks."
---

# Verification and release

1. Identify the checkout, commit, dirty files and version.json. Confirm authorized steps separately. If only reviewing readiness, report gaps without building, installing or contacting providers.
2. For authorized checks use focused fixtures first, then python -u tests/run_all.py. Separate syntax, compilation, browser layouts, phone and provider evidence. Include skips, failure logs and the exact source revision. Report stale evidence after edits.
3. Before an authorized build inspect build_apk.py, SDK settings, existing signing identity and output destinations. The script can copy APK and source ZIP to Downloads. If delivery is outside scope, use a dedicated local CADENCE_DOWNLOADS_DIR. Preserve version unless a bump was requested. Do not expose keys or learner data.
4. Verify application ID app.cadence.coach.live, version, signature, signing identity, zip alignment and SHA256. Inspect source ZIP contents for private settings, local board data and credentials before any authorized sharing.
5. Only when installation is requested, identify the intended device and use a data-preserving update. Never uninstall or clear data to resolve a mismatch. Confirm the installed version and separately report any authorized smoke checks. Record pending checks in the handoff.
