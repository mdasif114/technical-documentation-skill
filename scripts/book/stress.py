"""Exercise long titles, wide identifiers, monetary columns and paged contents."""
import subprocess
import tempfile
from pathlib import Path
from xml.etree import ElementTree as ET

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    md = folder / 'long.md'
    chapters = []
    for i in range(1, 13):
        chapters.append(f"""
## Recovery {i} when the provider accepts the first request but confirmation arrives after the customer retries

Look up `payment_{i}` before **authorising** a new operation. Check the original *receipt*.

### Verify the provider entry

| Reference | Amount |
| --- | ---: |
| {'A' * 65} | €1.15 |
| Payment {i} | €789.20 |

```text
reference = {'B' * 109}
```

EndMarker{i:02}.
""")
    md.write_text('# A practical guide to diagnosing uncertain payment outcomes in distributed software systems\n\nExamples for on call engineers\n' + ''.join(chapters))
    subprocess.run(['node',str(Path(__file__).with_name('build.cjs')),str(md),
                    '--theme','blueprint','--out',tmp],check=True)
    data = subprocess.check_output(['pdftotext','-bbox',str(folder/'blueprint.pdf'),'-'])
    pages = ET.fromstring(data).findall('.//{*}page')
    assert len(pages)>=14
    checked_tables = 0
    for page in pages:
        words = page.findall('.//{*}word')
        assert len(words)>5, "Sparse or blank page"
        for word in words:
            assert float(word.get('xMin'))>54 and float(word.get('xMax'))<542, word.text
        amounts=[float(w.get('xMax')) for w in words if w.text in ('€1.15','€789.20')]
        if amounts:
            checked_tables += 1
            assert len(amounts)==2 and abs(amounts[0]-amounts[1])<1.5, amounts
    assert checked_tables == 12, (checked_tables, "expected 12 sets of amounts")
    for i in range(1,13):
        assert f'EndMarker{i:02}.' in data.decode()
    print('Long manuscript passed:', len(pages),'pages')
