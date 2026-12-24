---
name: cadence-webview
description: "Use for Cadence Java and WebView integration, bridge messages, lifecycle bugs, state persistence or backup compatibility."
---

# Android WebView integration

Start at `app/src/main/assets/index.html` for script order. Search for the actual action name in the assets and under `app/src/main/java/app/cadence/coach`. Trace the caller, payload, Java dispatch, callback and consuming screen before editing.

- Compare both sides of each message. Check types, size limits, missing fields and IDs. Keep BridgeGuard.java and MainActivity.java consistent. Expose only the capability needed. Keep raw learner text out of HTML attributes and logs.
- Map lifecycle events including background, cancel, rotation and late callbacks. Bind responses to the correct take or session. Release mic, player and audio focus on every exit. Keep blocking work off the UI thread.
- For persisted fields follow creation, compact-row hydration, retry, import, export and deletion. Preserve existing encrypted records. Handle absent fields in older backups. Keep consent previews accurate.
- When authorized, choose tests/storage_test.py, tests/phase1_autobackup_test.py or tests/layout_test.py by affected behavior. A browser fixture cannot establish native bridge or device correctness.
