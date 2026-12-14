# Book design and publishing

For a book request identify the reader, promise, prerequisites, scope and output. Plan a chapter sequence where each chapter resolves a question needed for the next. Track recurring terms, sample IDs, diagram labels and open assumptions across chapters. Use a single running example when possible. For long books check continuity and validate each chapter before compiling the whole manuscript.

Choose the requested style. Recognise "Coffee & Pen", "Coffee and Pen" and "coffee-with-pen" as coffee-and-pen. If unspecified use Minimalist for general reading. Prefer a light theme for physical printing unless the reader asks for a dark one. Keep the chosen theme throughout the document.

| Theme | ID | Treatment |
| --- | --- | --- |
| Coffee & Pen | coffee-and-pen | Warm ivory, espresso ink, serif titles, italic notes and hand drawn Mermaid flowcharts where supported |
| Midnight | midnight | Deep navy, turquoise lines and bright text for screens |
| Minimalist | minimalist | White space, charcoal type and sparse rules |
| Enterprise | enterprise | Navy headings, blue rules and structured tables |
| Blueprint | blueprint | Drawing grid on the cover, cyan ink and monospaced titles |
| Academic | academic | Centred serif chapter headings, burgundy rules and restrained annotations |

## Typography

Treat the theme and reading font as independent choices. Keep Inter as the default in all six themes unless the reader specifies a different face. Pass a requested family through `--font`. Do not change fonts between chapters. If a family is unavailable, state that explicitly before substituting. Use a separate output directory per edition.

| Reading font | ID | Body size | Typical use |
| --- | --- | --- | --- |
| Inter | inter | 11 pt | Default for mixed technical content |
| Source Sans 3 | source-sans-3 | 12 pt | Explanations and tutorials |
| IBM Plex Sans | ibm-plex-sans | 11.5 pt | Engineering reports |
| Source Serif 4 | source-serif-4 | 12 pt | Dense book chapters and print |
| Literata | literata | 11.5 pt | Narrative writing |

The sizes compensate for different letter proportions. Use 1.53 line spacing for prose and keep the opening paragraph distinct. Avoid manual line breaks or spaces to force alignment. Prefer meaningful short headings, one idea per paragraph, and descriptive captions that fit within two lines. Keep formatting out of the book title and chapter names.

* Minimalist, Enterprise and Midnight use the selected face for headings. Coffee & Pen and Academic retain Source Serif 4 headings. Blueprint retains JetBrains Mono headings.
* Code uses JetBrains Mono without programming ligatures. Shorten long examples at syntactic boundaries. Never pad a proportional paragraph with spaces to simulate columns.
* Tables and technical labels use Inter. Mark numeric Markdown columns with `---:` to align right. Use the same precision and units down a column. Move long descriptions outside a dense table.
* Diagrams must be measured after fonts load. Reduce label length or split a dense diagram if the printed labels become too small. Verify the smallest text at actual reading size.
* The exporter uses Latin WOFF2 subsets supplied by Fontsource. A document with unsupported characters can require additional fonts. Check the target script, accents, symbols and currency in the actual output before claiming coverage.

For any substantial manuscript inspect the longest chapter title, a wrapped list item, numeric columns, inline code beside punctuation and a figure caption near a page boundary. Inspect at phone width and on the printed page. Confirm that page numbers, headings and paragraphs share stable margins. If a font changes, rebuild the whole book and check the new pagination.

## Manuscript contract

Write one Markdown file. Use a single plain text H1 for the cover title, one optional short paragraph for the subtitle, H2 for each chapter and H3 or H4 inside chapters. Each H2 starts a page. Keep references, glossary or exercises as chapters when useful. Refer to other chapters using their actual titles. Use blockquotes for notes, fenced code with language names for highlighting and Markdown tables for comparisons. Use an italic paragraph immediately after a Mermaid block as its caption. Give each figure a nearby prose interpretation. Use short diagrams, avoid embedded Mermaid configuration and avoid fixed colours that override theme contrast.

Inspect the [sample manuscript](../assets/book/sample.md). The [palette file](../assets/book/themes.json) and [stylesheet](../assets/book/book.css) control visual presentation. Theme names appear on the comparison covers when using `--all`. Set `--series` to a custom collection title for the cover if desired. The builder renders Markdown and Mermaid. It displays raw HTML as text. It does not typeset equations, generate citations or produce EPUB.

The exporter stops if it encounters an unclosed code fence, a Markdown image or an unsupported link. Replace images with prose or Mermaid diagrams before exporting. Use absolute HTTP or HTTPS links for references. Email links and numbered chapter links such as `[Recovery](#chapter-2)` are supported. Verify chapter links after reordering the manuscript.

Expand “Mermaid source” in the HTML to copy the diagram text. Keep the original Markdown as the source of truth.

## Build and inspect

In the skill directory use Node 22.13 or later with Google Chrome installed. Set `BOOK_CHROME` to a compatible Chrome executable if necessary. Install the optional renderer dependencies from the lockfile. Repeat this step after an update. Use a fresh output directory for each manuscript. All requested editions render before any previous files are replaced. On success, the exporter replaces existing HTML and PDF files with the same theme name.

```sh
npm ci --prefix scripts/book --ignore-scripts
node scripts/book/build.cjs assets/book/sample.md --theme coffee-and-pen --out book-output
```

Replace the example path with the manuscript and select the chosen theme. Add `--font literata` for Literata, or use `node scripts/book/build.cjs --list-fonts` to see all available IDs. Supply `--author` only if specified. Use `--all` for a requested comparison. See [the renderer](../scripts/book/build.cjs). Work locally for private material. Never upload user manuscripts to public CI.

Inspect cover, contents links, chapter starts, headings, diagrams, tables, code wraps and last page. Check for broken paragraphs, small labels and blank pages. Shorten or split dense figures before shrinking labels. Inspect dark colours in the output PDF. If the renderer is unavailable, supply the manuscript and disclose the missing exports.
