"""Install the Pages reading layer after copying the standalone studies."""
from pathlib import Path

def apply():
    for study in ('metropolis/index','metropolis/trip','trial/index','hindsight/index',
                  'imprint/index','tallam/index','wasel/index','zaad/index'):
        path = Path('docs',study+'.html')
        source = path.read_text()
        if '../reading.css' in source:
            continue
        marker = '</head>' if '</head>' in source else '<header class="byline">'
        assert marker in source, path
        layer = '<link rel="stylesheet" href="../reading.css"><script defer src="../reading.js"></script>\n'
        path.write_text(source.replace(marker,layer+marker,1))
