from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from validate import parse_document


class DocumentTests(unittest.TestCase):
    def parse(self, body):
        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            file = root / "example.md"
            file.write_text(body, encoding="utf-8")
            return list(parse_document(root, file))

    def test_extract_both_fences_and_ignore_sample_links(self):
        body = """[self](example.md#heading)
~~~mermaid
flowchart TD
A --> B
~~~
```text
[not a link](absent)
```
```mermaid
sequenceDiagram
A->>B: Ping
```"""
        self.assertEqual(self.parse(body), [(2, "flowchart TD\nA --> B"),
                                           (9, "sequenceDiagram\nA->>B: Ping")])

    def test_broken_reference(self):
        with self.assertRaisesRegex(ValueError, "invalid local link"):
            self.parse("[missing](missing.md)")

    def test_unclosed_fence(self):
        with self.assertRaisesRegex(ValueError, "unclosed"):
            self.parse("~~~mermaid\nflowchart TD")

    def test_empty_figure(self):
        with self.assertRaisesRegex(ValueError, "empty Mermaid"):
            self.parse("```mermaid\n```")
