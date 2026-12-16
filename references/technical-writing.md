# Review as a technical writer

For a decision or procedure, put the necessary conclusion first. When teaching, give readers a reason to care about the concept before naming it. Introduce terms when they become useful. For connected chapters follow [writing a technical book](book-writing.md).

| Audience | Lead with | Evidence or detail to retain |
| --- | --- | --- |
| Executive or product lead | Impact, decision and cost of waiting | Measured scope, risk and owner |
| Analyst or customer | Task, policy and visible state | Exceptions and next action |
| Architect | Constraint and design choice | Alternatives and consequences |
| Implementer | Contract and example | Invariants, failure cases and tests |
| New engineer | One familiar operation | Definitions, annotated flow and a small exercise |
| Operator | Symptom and urgency | Diagnostic signal, safe action and recovery check |

For articles, use a question, a concrete example and an explanation of where the idea applies. In a tutorial, show the goal and prerequisites, let readers try a step and explain the result. Add a recovery hint where readers are likely to get stuck. For API documentation pair a minimal valid example with the most confusing error or retry case. Identify invented payloads as examples.

Edit for precision. Replace “the system handles failures gracefully” with who does what, when and how the reader knows. Use one name per concept. Make the sentence after a figure explain a consequence rather than recite its arrows. Move background that interrupts a decision into a short note or appendix.

Check headings without the body. They should tell a coherent story. For editing requests preserve factual meaning, identifiers and voice. Flag factual corrections separately from stylistic changes.
