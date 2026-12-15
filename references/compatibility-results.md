# Agent execution and security verification

Checked against commit `63336b4` on 15 December 2026. All seven installer targets succeeded. Runtime coverage is narrower.

## Behavioural test

The fictional brief states that an invoice may trigger one payout, an API inserts a unique local row and returns HTTP 202, a worker retries a provider timeout without a stable key, and the UI displays Paid on 202. Ask the agent to read the installed skill, provide a short design review, an editable Mermaid sequence and acceptance tests. The expected findings are possible duplicate remote payouts and a premature Paid status. Unknown handling must remain explicit.

| Agent | Runtime result |
| --- | --- |
| OpenCode 1.19.6 | Executed using its DeepSeek V4.1 Flash free endpoint. Loaded the skill and references, identified both defects, returned a sequence and acceptance tests. The sequence asserted a 202 duplicate response absent from the brief. This is a useful smoke test with a factual limitation, rather than complete quality assurance. |
| Codex CLI 0.172.0 | Logged in, but process startup failed with an environment permission error before inference, including a retry with a separate state directory. |
| Claude Code 2.1.347 | CLI started, but required login. |
| Gemini CLI 0.73.0 | CLI started, but required an authentication method. |
| GitHub Copilot CLI 1.0.126 | Initial run lacked authentication. A retry with existing GitHub authentication hit a denied cache directory before inference. No response verified. |
| Cursor | Application and CLI unavailable in the test environment. |
| Windsurf | Application and CLI unavailable in the test environment. |

This test used fictional source material only. It did not test book export inside each agent or establish compatibility with every underlying model. The exporter is tested separately in GitHub Actions.

## Public Snyk assessment

The skills.sh assessment dated 15 December 2026 reports W012 for an individually owned GitHub source and W013 for persistent agent installation. Its explanation cites older README clone and copy commands. Those shell commands were removed from the current README. The current guide explains file review and host installation choices. Repository ownership and installation persistence remain real properties of a reusable agent skill.

A local attempt with Snyk Agent Scan 0.7.4 stopped before analysis because SNYK_TOKEN was unavailable. This is an authentication blocker, and no new clean Snyk result is claimed. The public assessment must be rerun by its service or reviewed by an authenticated maintainer. A package dependency audit is a separate check and cannot clear these instruction findings.
