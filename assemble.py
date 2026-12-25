"""Run beside the four public clones after testing their main branches."""
from pathlib import Path
import subprocess as sp
import shutil
for name in ['metropolis','hindsight','imprint','trial']:
    src=Path('..')/name
    dest=Path('docs')/name
    dest.mkdir(exist_ok=True)
    for f in (src/'lab').iterdir():
        if f.is_file(): shutil.copyfile(f,dest/f.name)
    page=dest/'index.html'
    s=page.read_text()
    if name=='metropolis':
        if not (dest/'shift.html').exists():
            with (dest/'shift.html').open('wb') as out:
                sp.run(['python3','-B','portable.py'],cwd=src,stdout=out,check=True)
        s=s.replace('https://rad-alzubi.snugcactus.chatgpt.site/metropolis/','shift.html')
    root='https://radalzubi.github.io/radalzubi/'
    s=s.replace(root+'"','../index.html"').replace(root,'../')
    page.write_text(s)
    print(name,sp.check_output(['git','rev-parse','HEAD'],cwd=src,text=True).strip())
