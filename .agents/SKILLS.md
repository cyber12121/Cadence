# Cadence shared skills

Read just the matching SKILL.md. All agents may use these files as ordinary Markdown. Follow AGENTS.md and the user scope. Skills grant no extra permissions.

- [cadence-debug-review](skills/cadence-debug-review/SKILL.md) - Trace defects and review submitted changes.
- [cadence-offline-speech](skills/cadence-offline-speech/SKILL.md) - Check ZIPA, Piper and microphone feedback.
- [cadence-release](skills/cadence-release/SKILL.md) - Plan verification and authorized Android releases.
- [cadence-webview](skills/cadence-webview/SKILL.md) - Trace Java and WebView messages and saved state.
- [ui-ux-pro-max](skills/ui-ux-pro-max/SKILL.md) - Design accessible WebView screens and interactions.
- [mobile-android-design](skills/mobile-android-design/SKILL.md) - Review native Android design patterns.
- [playwright](skills/playwright/SKILL.md) - Inspect browser interactions during authorized UI checks.
- [security-best-practices](skills/security-best-practices/SKILL.md) - Review JavaScript or Python security when explicitly requested.

Playwright and security-best-practices come from the OpenAI skills catalog. The Playwright wrapper prefers the local CLI and falls back to offline npm. From PowerShell use `.agents/local/browser-tools/node_modules/.bin/playwright-cli.cmd`. Browser binaries are separate. Use the project layout fixtures for regression coverage and reserve device claims for Android evidence.

## Optional research and memory

Read only on request. The source checkouts live outside Cadence in D:/AgentTools/research. Installation does not authorize experiments, external services or ingestion.

- [OpenEvolve](skills/openevolve/SKILL.md) requires a controlled evaluator and an approved model.
- [Reflexio integration](skills/integrate-reflexio/SKILL.md) provides the upstream developer guide. No automatic capture is enabled.
- [EverOS memory](skills/everos-memory/SKILL.md) requires a configured service. Existing project memory stays unchanged.
