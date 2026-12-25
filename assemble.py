"""Build the Pages package from committed public product trees in sibling clones."""
from pathlib import Path
import json
import subprocess as sp

root='https://radalzubi.github.io/radalzubi/'
revisions={}
for name in ['metropolis','hindsight','imprint','trial']:
    src=Path('..')/name
    def git(*args):
        return sp.check_output(['git',*args],cwd=src)
    sha=git('rev-parse','HEAD').decode().strip()
    revisions[name]=sha
    dest=Path('docs')/name
    dest.mkdir(exist_ok=True)
    for asset in git('ls-tree','--name-only',sha+':lab').decode().splitlines():
        data=git('show',sha+':lab/'+asset)
        if asset in ('index.html','trip.html'):
            s=data.decode()
            if name=='metropolis':
                if not (dest/'shift.html').exists():
                    data=sp.check_output(['python3','-B','portable.py'],cwd=src)
                    (dest/'shift.html').write_bytes(data)
                s=s.replace('https://rad-alzubi.snugcactus.chatgpt.site/metropolis/','shift.html')
            data=s.replace(root+'"','../index.html"').replace(root,'../').encode()
        (dest/asset).write_bytes(data)
    print(name,sha)
Path('docs/revisions.json').write_text(json.dumps(revisions,indent=2)+'\n')

from presentation import apply
apply()
from assets import version_assets
version_assets()
