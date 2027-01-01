"""Check the published portfolio from outside GitHub Pages.

Check real documents and media slices. A status code alone cannot distinguish a
stale release, a branded error page and the actual product.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from functools import partial
import sys
from time import monotonic, sleep
from urllib.error import URLError
from urllib.request import Request, urlopen
from http.client import HTTPException
from catalogue import DOCS, SITE, catalogue


def fetch(path, *, start=None, opener=urlopen, attempt=0):
    local = DOCS / (path.split("?")[0] or "index.html")
    size = local.stat().st_size
    headers = {"Accept-Encoding": "identity"}
    if start is None:
        expected = local.read_bytes()
    else:
        with local.open("rb") as f:
            f.seek(start)
            expected = f.read(1024)
        last = start + len(expected) - 1
        headers["Range"] = f"bytes={start}-{last}"
    separator = "&" if "?" in path else "?"
    rev = sha256(expected).hexdigest()[:16]
    url = SITE + path + separator + "release=" + rev + "-" + str(attempt)
    with opener(Request(url, headers=headers), timeout=12) as result:
        if start is not None:
            span = f"bytes {start}-{last}/{size}"
            if result.status != 206 or result.headers.get("Content-Range") != span:
                raise ValueError(f"expected 206 {span}, got {result.status} "
                                 f"{result.headers.get('Content-Range')}")
            if result.headers.get_content_type() != "video/mp4":
                raise ValueError("unexpected video type")
        elif result.status != 200:
            raise ValueError(f"expected HTTP 200, got {result.status}")
        if result.read(len(expected)+1) != expected:
            raise ValueError("served bytes differ from the built file")


def targets():
    for path in ("", "engineering.html", "previews/index.html", "lab.html",
                 "folio.css", "notes.css", "previews/player.js", "previews/examples.html",
                 "cut/index.html", "cut/cut.css", "cut/cut.mjs", "cut/captions.mjs", "cut/wave.mjs"):
        yield path, None
    for folder in ("wasel", "tallam", "zaad", "metropolis", "hindsight", "imprint", "trial"):
        yield folder + "/index.html", None
    for key,row in catalogue().items():
        yield f"cut/media/{key}.mp4", 65536
        yield row["subs"], None
        yield row["print"], None
        yield row["still"], None
        # A nonzero offset checks that seeking works without fetching entire films.
        yield row["movie"], 65536


def check(pair, *, attempt):
    path, offset = pair
    try:
        fetch(path, start=offset, attempt=attempt)
    except (ValueError, OSError, HTTPException, URLError) as err:
        return f"{path or '/'} — {err}"
    return None


def main(wait):
    pending = list(targets())
    count = len(pending)
    attempt = 0
    deadline = monotonic()+wait
    with ThreadPoolExecutor(max_workers=5) as pool:
        while pending:
            # A CDN can cache the previous release while Pages is deploying.
            results = pool.map(partial(check, attempt=attempt), pending)
            errors = {p: msg for p, msg in zip(pending, results) if msg}
            attempt += 1
            print(f"{count-len(errors)}/{count} live checks passed", flush=True)
            if not errors:
                return 0
            print(*list(errors.values())[:4], sep="\n", flush=True)
            if monotonic() >= deadline:
                print(*errors.values(), sep="\n", file=sys.stderr)
                return 1
            pending = list(errors)
            sleep(10)
    return 0


if __name__ == "__main__":
    sys.exit(main(210 if "--wait" in sys.argv else 0))
