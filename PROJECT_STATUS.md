# Cadence status

## 2026-12-24 08:37 IST | main

- **T0008**. Moved both Autoresearch skills, global junctions and clean source checkouts outside discovery paths to D:\AgentTools\removed-T0008 and C:\Users\panda\removed-skills-T0008. Eleven shared skills remain.

- **T0006**. Five research and memory guides added. All 13 SKILL.md files validated and matched across project and global paths. Sources in D:/AgentTools/research. OpenEvolve 0.4.1 pip check and CLI --help passed. Windows Radeon lacks NVIDIA CUDA and Apple MLX. No Reflexio or EverOS services, data capture, overnight jobs or provider calls enabled.

- **T0005 shared skills**. Added four Cadence guides plus OpenAI Playwright and security-best-practices in .agents/skills. Linked .agents/SKILLS.md from all four agent guides. quick_validate.py passed for all eight skills. Local playwright-cli.cmd --version returned 0.1.27. Browser and device execution unverified.

Source version 30.33 (70). HEAD at cleanup was 150917f, six commits ahead of the local origin/main reference. No APK is verified against the current working tree.

- **T0004 documentation and coordination**. Nine originals preserved in the [archive](docs/archive/2026-12-24-before-cleanup/INDEX.md). Updated .agents/coordinate.py and .agents/WORKFLOW.md. `python .agents/coordinate.py cleanup` archived zero eligible tasks. `python .agents/coordinate.py list codex` succeeded. Isolated Python checks passed for the seven-day cutoff, preservation of open tasks, archive retrieval, repeat cleanup and ID allocation. Local links resolved. Both checkpoints are below 3 KB.
- **T0003 agent setup**. Gemini skill paths exist. `python .agents/coordinate.py list antigravity` succeeded. Independent review and cross-worktree concurrency verification remain pending.
- **T0002 UI and README**. OpenCode reported pron_flow_test.py (12/12) and layout_test.py passing in an isolated export with the 150917f fixes. Earlier suite result was 41 passed, 2 failed and 1 skipped. No integrated rerun reported.
- **Pronunciation P0**. Source edits only. No build, installation or runtime checks for those edits. Last recorded device blocker was unavailable ADB. When authorized, check the installed version with `python tests/phone_check.py --installed-current` and measure startup with `python tests/cold_start_bench.py --runs 5`.

[Earlier verification log](docs/archive/2026-12-24-before-cleanup/PROJECT_STATUS.md)
