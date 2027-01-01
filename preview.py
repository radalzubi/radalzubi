"""Build the project film share card and refresh both public entry points."""
from hashlib import sha256
from pathlib import Path
from subprocess import check_output, check_call
import sys

root = Path(__file__).resolve().parent
docs = root / "docs"
image = check_output(["node", "artwork/card.cjs"], cwd=root)
assert image.startswith(b"\x89PNG\r\n\x1a\n")
name = "rad-alzubi-" + sha256(image).hexdigest()[:16] + ".png"
(docs / name).write_bytes(image)
(docs / "share.txt").write_text(name + "\n")
check_call([sys.executable, "-B", "catalogue.py"], cwd=root)
print(name)
