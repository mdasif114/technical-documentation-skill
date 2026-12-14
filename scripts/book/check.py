"""Integration check for the six sample editions. Requires Poppler."""
import json
from pathlib import Path
import subprocess
import sys

out = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2]
themes = json.loads((root / "assets/book/themes.json").read_text())
for theme in themes:
    pdf, html = out / (theme + ".pdf"), (out / (theme + ".html")).read_text()
    assert "<script" not in html and "<figcaption" in html and "Mermaid source" in html, theme
    pages = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True).rstrip("\n\f").split("\f")
    print(theme, len(pages), [len(page.strip()) for page in pages], flush=True)
    for n, text in enumerate(pages):
        assert len(text.strip()) > 35, (theme, n, "blank page")
    assert len(pages) == 4, (theme, "expected cover, contents and two chapters")
    for page, marker in zip(pages, ["The missing receipt", "Contents", "Support note", "CREATE TABLE"]):
        assert marker.lower() in " ".join(page.split()).lower(), (theme,marker)
    assert "Figure 1" in pages[2], theme
    subprocess.run(["pdftoppm","-scale-to","820","-png",str(pdf),str(out/theme)],check=True)
