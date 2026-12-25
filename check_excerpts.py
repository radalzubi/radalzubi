"""Optional online check of the numbered walkthroughs against pinned public revisions."""
from html import unescape
from pathlib import Path
import re
import textwrap
from urllib.request import urlopen

sources = {
    "wasel": ("Wasel-MVP", "f46dff19a3e70957ac2f4c295f235e0d2c174d9c", "backend/src/dispatch/engine.ts", 4),
    "zaad": ("harvestmind", "de0cca97b0cab838631fef21b95a52a072943c74", "zaad/full/frontier.py", 2),
}
for case, (project, revision, file, count) in sources.items():
    source = f"radalzubi/{project}/{revision}/{file}"
    with urlopen("https://raw.githubusercontent.com/" + source, timeout=20) as response:
        lines = response.read().decode().splitlines()
    page = Path("docs", case, "index.html").read_text()
    blocks = re.findall(r'<figure class="listing">(.*?)</figure>', page, re.S)
    assert len(blocks) == count, case
    for block in blocks:
        first, last = map(int, re.search(r'#L(\d+)-L(\d+)', block).groups())
        assert f'https://github.com/radalzubi/{project}/blob/{revision}/{file}#L{first}-L{last}"' in block
        assert f'data-start="{first}"' in block
        excerpt = unescape(re.search(r'<code>(.*?)</code>', block, re.S).group(1))
        assert excerpt == textwrap.dedent("\n".join(lines[first - 1:last])), (source, first)
        print(project, file, first, last, "matched")
