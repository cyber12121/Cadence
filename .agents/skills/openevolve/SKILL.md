---
name: openevolve
description: "Use OpenEvolve for explicitly requested bounded code optimization experiments with an isolated evaluator."
---

# openevolve

Local source: D:/AgentTools/research/openevolve

[Upstream snapshot](https://github.com/algorithmicsuperintelligence/openevolve/tree/fd12748fd00085eaa2b7b23077e7b41518d76072)

On this machine the isolated CLI is D:/AgentTools/research/openevolve-env/Scripts/openevolve-run.exe. Inspect its --help and the pinned README for arguments. Read examples/function_minimization before designing an evaluator.

Define a trusted, deterministic evaluator with correctness checks, fixed inputs, resource caps and a baseline. Copy only the approved candidate into a disposable sandbox without secrets or access to the live checkout. Generated code is untrusted. A Python environment alone is not a sandbox. Confirm the model endpoint, allowed data, iteration count, runtime and cost before running. Never assume a paid provider or that a configured endpoint is local. Keep held-out checks separate. Report baseline, best verified result and regressions. Review candidate changes before any integration.
