"""Validate the repository and optionally render each Mermaid figure locally."""
import argparse
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

import yaml

NAME = "technical-documentation-skill"
ROOT = Path(__file__).resolve().parents[1]
FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
CODE_SPAN = re.compile(r"(?<!`)(`+)(?!`).+?(?<!`)\1(?!`)")
LINK = re.compile(
    r"""\[[^\]]*\]\(\s*(<[^>]+>|(?:[^\s()]|\([^()]*\))+)"""
    r"""(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)"""
)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def parse_document(root, file):
    """Check links in prose, yield fenced diagrams, and ignore links in code."""
    fence = None
    for line_no, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
        if fence:
            if re.fullmatch(r" {0,3}" + re.escape(fence[0]) + "{%d,}" % len(fence), line.rstrip()):
                if language == "mermaid":
                    diagram = "\n".join(body).strip()
                    require(diagram, f"{file}:{start} empty Mermaid block")
                    yield start, diagram
                fence = None
            else:
                body.append(line)
            continue
        match = FENCE.match(line)
        if match and not (match[1].startswith("`") and "`" in match[2]):
            fence = match[1]
            info = match[2].split()
            language = info[0].lower() if info else ""
            start, body = line_no, []
            continue
        for href in LINK.findall(CODE_SPAN.sub("", line)):
            href = href.removeprefix("<").removesuffix(">")
            url = urlsplit(href)
            if url.scheme or not url.path:
                continue
            target = (file.parent / unquote(url.path)).resolve()
            require(target.is_relative_to(root) and target.exists(),
                    f"{file}:{line_no} invalid local link {href}")
    require(fence is None, f"{file} unclosed code fence")


def render(diagram, directory):
    source, output = directory / "input.mmd", directory / "out.svg"
    source.write_text(diagram, encoding="utf-8")
    subprocess.run(["mmdc", "-i", str(source), "-o", str(output)],
                   check=True, timeout=90)
    svg = ET.parse(output).getroot()
    require(svg.tag.split("}")[-1] == "svg" and len(svg) > 0, "Empty SVG")


def validate(root, draw=False):
    root = root.resolve()
    for path in ["SKILL.md", "README.md", "LICENSE", "agents/openai.yaml",
                 "references/views.md", "references/quality-review.md"]:
        require((root / path).is_file(), f"Missing {path}")
    for path in ("examples", "references", "assets/templates", "assets/book"):
        require(any((root / path).glob("*.md")), f"No Markdown in {path}")
    skill = (root / "SKILL.md").read_text(encoding="utf-8")
    front = re.match(r"\A---\n(.+?)\n---\n", skill, re.S)
    require(front, "Missing YAML frontmatter")
    meta = yaml.safe_load(front.group(1))
    require(meta["name"] == NAME, "Skill name mismatch")
    require(isinstance(meta["description"], str) and
            0 < len(meta["description"].strip()) <= 1024, "Invalid description")
    ui = yaml.safe_load((root / "agents/openai.yaml").read_text(encoding="utf-8"))["interface"]
    require(ui["display_name"] and ui["short_description"], "Missing interface metadata")
    require("$" + NAME in ui["default_prompt"], "Codex invocation mismatch")
    readme = (root / "README.md").read_text(encoding="utf-8")
    command = f"npx skills add mdasif114/{NAME}"
    require(f"\n{command}\n" in readme, "Missing portable installation command")
    docs = [root / "README.md", root / "SKILL.md"]
    for folder in ("examples", "references", "assets/templates", "assets/book"):
        docs.extend(sorted((root / folder).rglob("*.md")))
    count = 0
    for doc in docs:
        diagrams = list(parse_document(root, doc))
        if doc.parent == root / "examples":
            require(diagrams, f"{doc} needs a worked diagram")
        for line, diagram in diagrams:
            count += 1
            if draw:
                print(f"Rendering {doc.relative_to(root)}:{line}", flush=True)
                with tempfile.TemporaryDirectory() as tmp:
                    render(diagram, Path(tmp))
    print(f"Checked {len(docs)} Markdown files and found {count} diagrams. Rendered: {draw}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", action="store_true", help="Require Mermaid CLI (mmdc)")
    validate(ROOT, parser.parse_args().render)
