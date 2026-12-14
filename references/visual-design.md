# Make figures readable

Choose the intended reading surface first. Give each figure a title naming system, scope and view. Put the key close to the figure. Prefer short verbs on edges, nouns in nodes and a caption stating the decision or consequence.

Use one primary direction and a stable reading order. Group by ownership instead of technology when explaining handoffs. Label asynchronous delivery, missing evidence and trust boundaries explicitly. Split at a named handoff when labels collide or the reader must zoom. Preserve IDs and colours across related views.

For portable Mermaid, start with the renderer's native theme. Where controlled styling helps, use dark text on light fills with a dark outline. Example roles for flowcharts:

```text
classDef service fill:#DBEAFE,stroke:#1D4ED8,color:#172554
classDef data fill:#DCFCE7,stroke:#15803D,color:#14532D
classDef review fill:#FEF3C7,stroke:#B45309,color:#451A03
classDef failure fill:#FEE2E2,stroke:#B91C1C,color:#450A0A
```

Pair colour with shape and text. Keep default edge and background colours for theme compatibility. Check both light and dark surfaces, grayscale, narrow screens and print when applicable. Use text explaining the important relationship for readers who cannot see the figure.

## Export

* Markdown · use fenced Mermaid with stable identifiers, quoted flowchart labels and simple syntax. Retain the source even when supplying artwork.
* HTML · embed locally rendered, trusted SVG with a title and description. Keep the diagram visible without a network request or script. Offer the editable text in a disclosure element, escape source text and link long sections from a contents list.
* PDF · render figures before pagination. Keep titles, figures and captions together. Prefer vector artwork and inspect the final pages at reading size.
* Slides · give each slide one conclusion. Use editable native shapes or vector diagrams where supported. Put sources and Mermaid text in speaker notes when possible. Inspect the exported slides for overlaps.

If an exporter is unavailable, state which output remains unverified. Never pass raw Mermaid off as an exported figure.
