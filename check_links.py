from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()

    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key == 'id':
                assert value not in self.ids, (page, 'duplicate id', value)
                self.ids.add(value)
            if key not in ('href','src') or not value: continue
            url=urlsplit(value)
            if url.scheme or url.netloc or not url.path: continue
            target=page.parent/url.path
            if target.is_dir(): target=target/'index.html'
            assert target.is_file(), (page,target)
for name in ['','metropolis','hindsight','imprint','trial','tallam','zaad','wasel']:
    page=Path('docs')/name/'index.html'
    Links().feed(page.read_text())

for page in sorted(Path('docs').rglob('*.html')):
    if page.name in ('harbor.html','trip.html'):
        Links().feed(page.read_text())

class Head(HTMLParser):
    fields={}
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='meta': self.fields[a.get('property') or a.get('name')]=a.get('content')
        if tag=='link' and a.get('rel')=='canonical': self.fields['canonical']=a['href']
head=Head()
head.feed(Path('docs/index.html').read_text().split('</head>')[0])
url='https://radalzubi.github.io/radalzubi/'
assert head.fields['og:url']==head.fields['canonical']==url
assert all(head.fields[k] for k in ('og:title','og:description','og:type','description'))
from hashlib import sha256
import struct
import re

image = head.fields['og:image']
assert image == head.fields['twitter:image'] and image.startswith(url)
assert head.fields['twitter:card'] == 'summary_large_image'
assert head.fields['og:image:alt'] and head.fields['og:image:alt'] == head.fields['twitter:image:alt']
assert (head.fields['og:image:width'], head.fields['og:image:height']) == ('1200','630')
name = image[len(url):]
assert re.fullmatch(r'rad-alzubi-[0-9a-f]{16}\.png', name)
for filename in (name, 'lab-preview.png'):
    data = (Path('docs') / filename).read_bytes()
    assert data.startswith(b'\x89PNG\r\n\x1a\n') and struct.unpack('>II', data[16:24]) == (1200, 630)
    if filename == name:
        assert name == 'rad-alzubi-' + sha256(data).hexdigest()[:16] + '.png'

from assets import version_assets
version_assets(check=True)

# The playlist, its transcripts, and the files linked in the READMEs must agree.
page = Path("docs/previews/index.html")
gallery = page.read_text()
Links().feed(gallery)
keys = re.findall(r'<article id="([a-z]+)" data-poster="\1.jpg">', gallery)
assert len(keys) == len(set(keys)) == 9
assert re.findall(r'href="\?project=([a-z]+)#\1" data-clip="\1"', gallery) == keys
for key in keys:
    poster = page.parent / (key + ".jpg")
    assert poster.read_bytes()[:3] == b"\xff\xd8\xff"
    video = page.parent / (key + ".mp4")
    body = video.read_bytes()
    assert body[4:8] == b"ftyp" and 0 < body.find(b"moov") < body.find(b"mdat")
    assert len(body) < 1_000_000, video
    assert f'href="{key}.mp4" download' in gallery

page = Path("docs/previews/examples.html")
examples = page.read_text()
Links().feed(examples)
sections = re.findall(r'<section id="([a-z]+)">', examples)
assert len(set(sections)) == 7
assert re.findall(r'<a href="#([a-z]+)">', examples) == sections
assert 'href="examples.html"' in gallery

# GitHub and the deployed site must offer the same three direct contact links.
profile = Path("README.md").read_text()
home = Path("docs/index.html").read_text()
contact_pattern = r'(?:mailto|tel):[^"\s)<>]+'
contacts = set(re.findall(contact_pattern, home))
assert contacts == set(re.findall(contact_pattern, profile))
assert len([url for url in contacts if url.startswith('mailto:')]) == 2
assert len([url for url in contacts if url.startswith('tel:+1')]) == 1
assert 'href="#contact"' in home and 'id="contact"' in home
