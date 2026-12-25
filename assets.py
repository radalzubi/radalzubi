"""Version every local runtime asset without moving it out of its offline directory."""
import hashlib
import re
from pathlib import Path
from urllib.parse import urlsplit

REF = re.compile(r'''(<(?:script|link|img|source)\b[^>]*?\s(?:src|href)=)(["'])([^"']+)\2''',re.I)
ROOT=Path(__file__).resolve().parent/'docs'

def versioned(page):
    def replace(match):
        prefix,quote,ref=match.groups()
        u=urlsplit(ref)
        if u.netloc or u.scheme or not u.path:
            return match[0]
        asset=(page.parent/u.path).resolve()
        if not asset.is_relative_to(ROOT) or not asset.is_file():
            raise ValueError((page,ref))
        if u.query and not re.fullmatch('v=[0-9a-f]+',u.query):
            raise ValueError(('Unrecognized asset query',page,ref))
        digest=hashlib.sha256(asset.read_bytes()).hexdigest()[:20]
        return prefix+quote+u._replace(query='v='+digest).geturl()+quote
    return REF.sub(replace,page.read_text())

def version_assets(check=False):
    for page in sorted(ROOT.rglob('*.html')):
        new=versioned(page)
        if new!=page.read_text():
            if check:
                raise ValueError(f'Run python3 assets.py to refresh stale references in {page}')
            page.write_text(new)

if __name__=='__main__':
    version_assets()
