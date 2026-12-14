# Book design and publishing

For a book request identify the reader, promise, prerequisites, scope and output. Plan a chapter sequence where each chapter resolves a question needed for the next. Track recurring terms, sample IDs, diagram labels and open assumptions across chapters. Use a single running example when possible. For long books check continuity and validate each chapter before compiling the whole manuscript.

Choose the requested style. Recognise "Coffee & Pen", "Coffee and Pen" and "coffee-with-pen" as coffee-and-pen. If unspecified use Minimalist for general reading. Prefer a light theme for physical printing unless the reader asks for a dark one. Keep the chosen theme throughout the document.

| Theme | ID | Treatment |
| --- | --- | --- |
| Coffee & Pen | coffee-and-pen | Warm ivory, espresso ink, serif prose, italic notes and hand drawn Mermaid flowcharts where supported |
| Midnight | midnight | Deep navy, turquoise lines and bright text for screens |
| Minimalist | minimalist | White space, charcoal type and sparse rules |
| Enterprise | enterprise | Navy headings, blue rules and structured tables |
| Blueprint | blueprint | Drawing grid on the cover, cyan ink and monospaced titles |
| Academic | academic | Centred chapter headings, serif text, burgundy rules and restrained annotations |

## Manuscript contract

Write one Markdown file. Use a single plain text H1 for the cover title, one short paragraph for the subtitle, H2 for each chapter and H3 or H4 inside chapters. Each H2 starts a page. Keep references, glossary or exercises as chapters when useful. Refer to other chapters using their actual titles. Use blockquotes for notes, fenced code with language names for highlighting and Markdown tables for comparisons. Use an italic paragraph immediately after a Mermaid block as its caption. Give each figure a nearby prose interpretation. Use short diagrams, avoid embedded Mermaid configuration and avoid fixed colours that override theme contrast.

Inspect the [sample manuscript](../assets/book/sample.md). The [palette file](../assets/book/themes.json) and [stylesheet](../assets/book/book.css) control visual presentation. Theme names appear on the comparison covers when using --all. Set --series to a custom collection title for the cover if desired. The builder renders local Markdown and Mermaid, not arbitrary HTML, image files, mathematical typesetting, automatic citations or EPUB. Use absolute web links for references. The HTML has editable Mermaid text in disclosure panels. Keep the original Markdown as the source of truth.

## Build and inspect

In the skill directory use Node 22.13 or later with Google Chrome installed. Set BOOK_CHROME to a compatible Chrome executable if necessary. Install the optional renderer dependencies once. Use a fresh output directory for each manuscript since the filenames follow the theme.

```sh
npm install --prefix scripts/book --ignore-scripts
node scripts/book/build.cjs assets/book/sample.md --theme coffee-and-pen --out book-output
```

Replace the example path with the manuscript and select the chosen ID. Supply --author only if specified. Use --all for a requested comparison. See [the renderer](../scripts/book/build.cjs). Work locally for private material. Never upload user manuscripts to public CI.

Inspect cover, contents links, chapter starts, headings, diagrams, tables, code wraps and last page. Check for broken paragraphs, small labels and blank pages. Shorten or split dense figures before shrinking labels. Inspect dark colours in the output PDF. If the renderer is unavailable, supply the manuscript and disclose the missing exports.
