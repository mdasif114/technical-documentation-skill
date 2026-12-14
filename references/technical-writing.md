# Review as a technical writer

Choose the reader's next action and put the necessary conclusion first. Carry one example through the document. Introduce terms at the moment they become useful.

| Audience | Lead with | Evidence or detail to retain |
| --- | --- | --- |
| Executive or product lead | Impact, decision and cost of waiting | Measured scope, risk and owner |
| Analyst or customer | Task, policy and visible state | Exceptions and next action |
| Architect | Constraint and design choice | Alternatives and consequences |
| Implementer | Contract and example | Invariants, failure cases and tests |
| New engineer | One familiar operation | Definitions, annotated flow and a small exercise |
| Operator | Symptom and urgency | Diagnostic signal, safe action and recovery check |

For articles use a question, a concrete example, a complication, the explanation and its limits. For tutorials give prerequisites, a runnable step, expected result and one recovery path. For API documentation pair a minimal valid example with the most confusing error or retry case. Identify invented payloads as examples.

Edit for precision. Replace “the system handles failures gracefully” with who does what, when and how the reader knows. Use one name per concept. Make the sentence after a figure explain a consequence rather than recite its arrows. Move background that interrupts a decision into a short note or appendix.

Check headings without the body. They should tell a coherent story. For editing requests preserve factual meaning, identifiers and voice. Flag factual corrections separately from stylistic changes.
