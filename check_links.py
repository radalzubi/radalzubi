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
assert head.fields['og:image']==url+'lab-preview.png'
import struct
assert struct.unpack('>II',Path('docs/lab-preview.png').read_bytes()[16:24])==(1200,630)

from assets import version_assets
version_assets(check=True)
