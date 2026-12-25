from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

class Links(HTMLParser):
    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key not in ('href','src') or not value: continue
            url=urlsplit(value)
            if url.scheme or url.netloc or not url.path: continue
            target=page.parent/url.path
            if target.is_dir(): target=target/'index.html'
            assert target.is_file(), (page,target)
for name in ['','metropolis','hindsight','imprint','trial','tallam','zaad']:
    page=Path('docs')/name/'index.html'
    Links().feed(page.read_text())
