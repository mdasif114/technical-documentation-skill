"""Check the six sample editions and the SQL book. Requires Poppler."""
import json
from pathlib import Path
import subprocess
import sys

out = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2]
themes = json.loads((root / "assets/book/themes.json").read_text())
reading = sys.argv[2] if len(sys.argv)>2 else "inter"


def pages_of(pdf):
    text = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True)
    return text.rstrip("\n\f").split("\f")


for theme in themes:
    pdf, html = out / (theme + ".pdf"), (out / (theme + ".html")).read_text()
    assert 'id="font-licenses"' in html and "data:font/woff2;base64," in html
    assert "@fontsource/" + reading + " " in html
    assert "<script" not in html and "<figcaption" in html and "Mermaid source" in html, theme
    pages = pages_of(pdf)
    print(theme, len(pages), [len(page.strip()) for page in pages], flush=True)
    for n, text in enumerate(pages):
        assert len(text.strip()) > 35, (theme, n, "blank page")
    fonts = subprocess.check_output(["pdffonts", str(pdf)], text=True)
    names = fonts.lower().replace("-","").replace(" ","")
    assert "type3" not in names, fonts
    assert reading.replace("-","") in names and "jetbrainsmono" in names, fonts
    assert not any(name in names for name in ("liberation","dejavu","arial")), fonts
    assert len(pages) == 4, (theme, "expected cover, contents and two chapters")
    for page, marker in zip(pages, ["The missing receipt", "Contents", "Support note", "CREATE TABLE"]):
        assert marker.lower() in " ".join(page.split()).lower(), (theme,marker)
    assert "Figure 1" in pages[2], theme
    if reading != "inter": continue
    # Ignore PDF timestamps and compare the actual words on each page.
    published = pages_of(root / "samples" / pdf.name)
    assert [page.split() for page in pages] == [page.split() for page in published], (
        theme, "Refresh the sample PDF with --all and the documented author")
    subprocess.run(["pdftoppm","-scale-to","820","-png",str(pdf),str(out/theme)],check=True)


if reading == "inter":
    # The longer lesson has code and tables but no Mermaid figures.
    cinema = out / "cinema"
    source = root / "assets/book/cinema.md"
    subprocess.run(["node", str(root / "scripts/book/build.cjs"), str(source),
                    "--theme", "minimalist", "--out", str(cinema)], check=True)
    pages = pages_of(cinema / "minimalist.pdf")
    chapters = [line[3:] for line in source.read_text().splitlines() if line.startswith("## ")]
    starts = [" ".join(page.split()) for page in pages[2:]]
    for i, title in enumerate(chapters, 1):
        assert any(f"Chapter {i:02} {title}".lower() in page.lower() for page in starts), title
    print("Cinema book:", len(pages), "pages,", len(chapters), "chapters")
