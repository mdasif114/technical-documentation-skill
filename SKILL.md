---
name: technical-content-architect
description: Write or review technical articles, system design proposals and architecture documentation with C4 views, editable Mermaid flowcharts, sequence diagrams and engineering tradeoffs. Use for visual explanations of software systems and workflows.
---

# Technical Content Architect

Start with the question the reader needs to answer. For an article, follow a concrete example from trigger to outcome. For a design review, lead with the decision, constraint and consequence. For a diagram request, deliver the diagram and a short interpretation.

## Establish the model

Inspect relevant source material before drawing. Trace one real operation through entry points, calls, state changes and responses. Record each relationship once with its initiator, action, destination, delivery mode and evidence. Check handlers and configuration before inferring runtime behaviour from names. Distinguish observed behaviour, proposed changes and unresolved details. Keep current and proposed views separate. Never invent throughput, guarantees or components to fill a template.

## Tell the story

1. Give the reader an orientation sentence and a focused visual. Use [the diagram guide](references/views.md) to choose the level and notation.
2. Follow the same example across boundaries. Explain where ownership changes, what becomes durable and what the caller knows at each return. Use the same names in figures, code and prose.
3. Describe a consequential failure at the precise step where it can occur. Explain the visible symptom, recovery owner and evidence of recovery when known. Distinguish a recommended control from one already deployed.
4. For a decision, compare realistic alternatives against the same constraint. State the cost of the choice and what evidence would change it. Include a small code or payload example only if it resolves ambiguity.
5. Close with the practical implication or next decision. Remove sections that repeat the diagram. Define acronyms on first use for unfamiliar audiences.

## Deliver and verify

Default to Markdown with editable Mermaid. Respect the requested format. For HTML, embed rendered SVG with accessible titles, keep source available in expandable sections and use linked headings for long documents. For PDF, keep each figure and caption together. For slides, give each view its own takeaway and keep editable source in speaker notes. Use available export tools and inspect the actual output before claiming successful export.

Trace the example and one exception against the evidence and every view. Check edge directions, response timing, omitted boundaries and inconsistent names. Render locally when possible, inspect at reading size and correct overlaps or clipping. Avoid sending private diagrams to public renderers. Disclose any rendering or behaviour left unverified.
