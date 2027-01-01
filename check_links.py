"""Check the static Pages package, both player entry points and public contact links."""
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
from urllib.parse import parse_qs, urlsplit

from assets import version_assets
from catalogue import catalogue

DOCS = Path("docs").resolve()
PREVIEWS = DOCS / "previews"
FILMS = {"tallam", "wasel", "zaad", "trial", "metropolis", "imprint", "hindsight", "agri", "workspace"}


class Links(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.page = page
        self.ids = set()
        self.fields = {}
        self.targets = set()
        self.clips = []
        self.catalogue = None
        self.in_catalogue = False
        self.feed(page.read_text())
        self.close()

    def handle_data(self, text):
        if self.in_catalogue:
            self.catalogue = json.loads(text)

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_catalogue = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and a.get("id") == "catalogue":
            self.in_catalogue = True
        if "id" in a:
            assert a["id"] not in self.ids, (self.page, "duplicate id", a["id"])
            self.ids.add(a["id"])
        if tag == "meta":
            self.fields[a.get("property") or a.get("name")] = a.get("content")
        if tag == "link" and a.get("rel") == "canonical":
            self.fields["canonical"] = a["href"]
        if tag == "a" and "data-clip" in a:
            key = a["data-clip"]
            link = urlsplit(a["href"])
            assert not (link.netloc or link.scheme or link.path), (self.page, a)
            assert parse_qs(link.query) == {"project": [key]} and link.fragment == "screen", a
            self.clips.append(key)
        for attr in ("href", "src", "poster"):
            link = urlsplit(a.get(attr) or "")
            if link.scheme or link.netloc or not link.path:
                continue
            target = (self.page.parent / link.path).resolve()
            if target.is_dir():
                target /= "index.html"
            assert target.is_relative_to(DOCS) and target.is_file(), (self.page, target)
            self.targets.add(target)


def check_film(key, row):
    poster = PREVIEWS / (key + ".jpg")
    with poster.open("rb") as file:
        assert file.read(3) == b"\xff\xd8\xff", poster
    captions = PREVIEWS / (key + ".vtt")
    text = captions.read_text(encoding="utf-8-sig")
    assert text.startswith("WEBVTT") and " --> " in text, captions
    # Caption lines can split in the middle of hyphenated terms. Ignore sound labels.
    speech = "".join(line for line in text.splitlines()[1:] if "-->" not in line and not line.startswith("["))
    transcript = "".join(cue["text"] for cue in row["cues"])
    assert speech.split() and "".join(speech.split()) == "".join(transcript.split()), captions
    minutes, seconds = map(int, row["duration"].split(":"))
    duration = minutes * 60 + seconds
    assert 42 <= duration <= 90, (key, duration)
    previous = 0
    for cue in row["cues"]:
        assert previous <= cue["start"] < cue["end"] <= duration and cue["text"].strip(), (key, cue)
        previous = cue["end"]

    # Check the actual box boundaries. A byte search can match text inside the video.
    video = PREVIEWS / (key + ".mp4")
    size = video.stat().st_size
    assert 0 < size < 22_000_000, (video, size)
    boxes = []
    with video.open("rb") as file:
        while file.tell() < size:
            length, kind = struct.unpack(">I4s", file.read(8))
            assert 8 <= length <= size - file.tell() + 8, (video, kind, length)
            boxes.append(kind)
            file.seek(length - 8, 1)
    assert boxes[0] == b"ftyp" and boxes.index(b"moov") < boxes.index(b"mdat"), video

    # Chrome independently checks playback and captions in verify_lab.py.
    if shutil.which("ffprobe"):
        meta = json.loads(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height:format=duration",
            "-of", "json", str(video),
        ]))
        streams = meta["streams"]
        assert sorted(s["codec_name"] for s in streams) == ["aac", "h264"], (video, streams)
        frame = next(s for s in streams if s["codec_name"] == "h264")
        assert (frame["width"], frame["height"]) == (1920, 1080), (video, frame)
        assert abs(float(meta["format"]["duration"]) - duration) <= 0.05, (video, meta["format"])


pages = {p: Links(p) for p in sorted(DOCS.rglob("*.html"))}
home = pages[DOCS / "index.html"]
gallery = pages[PREVIEWS / "index.html"]
assert len(home.clips) == len(FILMS) and set(home.clips) == FILMS, home.clips
# Match the JSON representation, including tuples serialized as arrays.
expected = json.loads(json.dumps(catalogue()))
assert gallery.clips == home.clips == list(expected), gallery.clips
for player in (home, gallery):
    assert player.catalogue == expected, f"Run python3 catalogue.py to refresh {player.page}"
    assert {"screen", "contact", "title", "play", "download", "transcript"} <= player.ids, player.page
    assert PREVIEWS / "examples.html" in player.targets, player.page
assert DOCS / "index.html" in gallery.targets
assert DOCS / "lab.html" in pages
for key, row in expected.items():
    check_film(key, row)
    for _, href in row["links"]:
        link = urlsplit(href)
        if not link.netloc:
            target = DOCS / link.path
            assert target in pages and (not link.fragment or link.fragment in pages[target].ids), (key, href)

head = home.fields
url = "https://radalzubi.github.io/radalzubi/"
assert head["og:url"] == head["canonical"] == url
assert all(head[k] for k in ("og:title", "og:description", "og:type", "description"))
image = head["og:image"]
assert image == head["twitter:image"] and image.startswith(url)
assert head["twitter:card"] == "summary_large_image"
assert head["og:image:alt"] and head["og:image:alt"] == head["twitter:image:alt"]
assert (head["og:image:width"], head["og:image:height"]) == ("1200", "630")
name = image[len(url):]
assert re.fullmatch(r"rad-alzubi-[0-9a-f]{16}\.png", name)
for filename in (name, "lab-preview.png"):
    data = (DOCS / filename).read_bytes()
    assert data.startswith(b"\x89PNG\r\n\x1a\n") and struct.unpack(">II", data[16:24]) == (1200, 630)
    if filename == name:
        assert name == "rad-alzubi-" + sha256(data).hexdigest()[:16] + ".png"

version_assets(check=True)
examples = (PREVIEWS / "examples.html").read_text()
sections = re.findall(r'<section id="([a-z]+)">', examples)
assert len(set(sections)) == 7
assert re.findall(r'<a href="#([a-z]+)">', examples) == sections

# GitHub and both public entry points must offer the same direct contact links.
profile = Path("README.md").read_text()
contact_pattern = r'(?:mailto|tel):[^"\s)<>]+'
contacts = set(re.findall(contact_pattern, profile))
assert len([url for url in contacts if url.startswith("mailto:")]) == 2
assert len([url for url in contacts if url.startswith("tel:+1")]) == 1
for player in (home, gallery):
    assert set(re.findall(contact_pattern, player.page.read_text())) == contacts, player.page
