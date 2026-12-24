---
name: cadence-debug-review
description: "Trace Cadence defects or independently review an agent submission for regressions, evidence gaps and unintended edits."
---

# Debug and review

1. For a submitted ID, read its scope with `python .agents/coordinate.py show TASK_ID`. Check the named checkout and commit. Inspect tracked, staged and untracked changes. Separate unrelated local edits from the submitted patch.
2. Write the shortest trigger, expected outcome, observed outcome and evidence source. For a code-only task trace the relevant route statically and label any unconfirmed behavior.
3. Follow one failing input from the action handler through state, persistence and rendering. Identify the earliest incorrect value. Check cancellation, duplicate events, missing data and resuming after a restart. Compare with a known-good path.
4. For an authorized fix, claim the relevant files and correct the cause. When checks are allowed, reproduce first, then repeat the same check and the nearest adjacent flow. Use synthetic fixtures and simulated providers.
5. For review, report findings by severity with file, line, impact and reproduction. State what was unverified. Return the task for a concrete issue or approve only after independent review. Never approve your own work.
