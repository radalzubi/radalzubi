"""Render the Wasel dispatch diagram for sharing. Retain previously published PNGs."""
from hashlib import sha256
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parent
docs = root / "docs"
image = subprocess.check_output(["node", "artwork/card.cjs"], cwd=root)
assert image.startswith(b"\x89PNG\r\n\x1a\n")
name = "rad-alzubi-" + sha256(image).hexdigest()[:16] + ".png"
index = docs / "index.html"
source, changes = re.subn(r'(?<=https://radalzubi.github.io/radalzubi/)rad-alzubi-[a-f0-9]{16}\.png', name, index.read_text())
assert changes == 2
(docs / name).write_bytes(image)
index.write_text(source)
print(name)
