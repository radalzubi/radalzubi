"""Render the portfolio and standalone film index from one set of projects and captions."""
import json
from hashlib import sha256
from html import escape
from pathlib import Path
import re
from assets import version_assets

DOCS = Path(__file__).resolve().parent / 'docs'
GIT = 'https://github.com/radalzubi/'
SITE = 'https://radalzubi.github.io/radalzubi/'
PROJECTS = [
    ('tallam', 'Tallam', 'Course tutor', '#d1f879', 'Learning software',
     'I co-founded Tallam and built its course controls in Next.js and TypeScript. Professors choose the readings the tutor can cite and when a student can see a solution.',
     'Why did the plants grow taller?', 'A student checks a claim against page two, then changes one variable at a time. The second half switches to the public classroom demo.',
     [('Open Tallam', 'https://tallamlms.com/'), ('Try the tutor rules', 'tallam/index.html#student'), ('Evaluation code', GIT+'tutor-evals')]),
    ('zaad', 'ZAAD', 'Purchasing software', '#ff9464', 'Supply chains',
     'I built the Next.js workspace and FastAPI backend for three distributors. When a saved report crashed the page after sign-in, every API request had succeeded.',
     'A shipment falls short.', 'Trace a supplier delay through the network. The dashboard uses sample orders so you can see the shortage without exposing customer records.',
     [('Open ZAAD', 'https://zaadsupply.com/'), ('Read the incident', 'engineering.html#reports'), ('Benchmark', 'zaad/index.html#timing'), ('Code', GIT+'harvestmind')]),
    ('wasel', 'Wasel', 'Bilingual apps', '#ffcf70', 'Ride hailing',
     'I built two React Native apps in Arabic and English. When two requests race for the same rider, PostgreSQL admits one trip and my TypeScript API returns a conflict for the other.',
     'The nearest driver loses.', 'An annotated replay of the ranking formula and four PostgreSQL transactions. No live rides are booked.',
     [('Race two workers', 'wasel/index.html#replay'), ('Booking race', 'engineering.html#booking'), ('Ranking formula', 'wasel/index.html#ranking'), ('Code', GIT+'Wasel-MVP')]),
    ('metropolis', 'Metropolis', 'NYC transit', '#a4ceff', 'Simulation',
     'I modeled two New York transit disruptions. At Bedford Avenue, a shorter wait limit gets one rider to work earlier while 82 more abandon their trips.',
     'One train. Fourteen open seats.', 'Compare a bridge closure with an L train shutdown, then follow one commuter. The passenger outcomes are simulated.',
     [('Run the simulation', 'metropolis/index.html'), ('Follow one rider', 'metropolis/trip.html'), ('Code', GIT+'metropolis')]),
    ('hindsight', 'Hindsight', 'Economic data', '#bcafff', 'Time series',
     'I rebuilt the July 2024 jobs report as it appeared on three release dates. The hiring decision stays attached to the numbers the team actually saw.',
     'One month, three job counts.', 'Replay the first estimate and two revisions. The payroll data is public. The hiring threshold is hypothetical.',
     [('Replay the revisions', 'hindsight/index.html?replay=1'), ('Code', GIT+'hindsight')]),
    ('imprint', 'Imprint', 'Invoice rules', '#ffb8d6', 'Rule inference',
     'I wrote a solver that learns a buyer’s payment rule from examples. Two decisions narrow 42 possible rules to five. A contradictory answer eliminates all five.',
     'Which invoice gets paid?', 'Move a pallet and use the next delivery to separate rules that agree on everything seen so far.',
     [('Change the delivery', 'imprint/index.html#experiment'), ('Code', GIT+'imprint')]),
    ('trial', 'Trial', 'Crash recovery', '#a3e7e5', 'Transaction safety',
     'I built a replay tool for invoice policies. A worker can crash after claiming a delivery and retry safely. The same rule still fails eight cases for a second customer.',
     'Two invoices, one delivery.', 'Follow the claim through a crash, recovery and rollback using sample invoices.',
     [('Reproduce the crash', 'trial/index.html#reserveLedger'), ('Compare customers', 'trial/index.html#holdout'), ('Code', GIT+'trial')]),
    ('workspace', 'Workspace Signal', 'Publishing tools', '#ffe382', 'Publishing',
     'I built a Next.js dashboard, a FastAPI service and background workers for a publishing queue. Editors can compare deals before approving a post.',
     'What is a click worth?', 'This recording caught a form bug. The $0.15 input reset to zero while the loss stayed on screen. The fix keeps the cost with the result.',
     [('Follow a failed request', 'engineering.html#publishing'), ('Form fix', GIT+'workspace-signal/pull/15'), ('Worker race', GIT+'workspace-signal/blob/4b87092299566b5867fb6a408e9051c96d78e44e/tests/test_publication_delivery.py#L135-L205')]),
    ('agri', 'Agri-AI', 'Produce supply', '#84e2b6', 'Demand planning',
     'I matched the names buyers use for the same crop. A season with 97.5% coverage still leaves a 320-pound tomato shortage in week 24 of the sample plan.',
     'The missing tomatoes.', 'Compare weekly orders with expected harvests. Extra supply in a later week can’t cover this delivery.',
     [('Run the sample plan', GIT+'Agri-AI#try-an-eight-week-produce-plan'), ('Code', GIT+'Agri-AI')]),
]

# Start with the product, the public web stack, and the mobile/API implementation.
ORDER = ('tallam', 'workspace', 'wasel', 'zaad', 'metropolis', 'hindsight', 'imprint', 'trial', 'agri')

def catalogue():
    out={}
    for key,name,topic,color,field,copy,headline,scene,links in PROJECTS:
        def url(path):
            digest=sha256((DOCS/path).read_bytes()).hexdigest()[:14]
            return path+'?v='+digest
        out[key]=dict(name=name,topic=topic,color=color,field=field,copy=copy,headline=headline,
                      scene=scene,links=links,duration='1:24' if key=='tallam' else '0:42',
                      print=url('prints/'+key+'.webp'),movie=url('previews/'+key+'.mp4'),
                      still=url('previews/'+key+'.jpg'),subs=url('previews/'+key+'.vtt'),
                      cues=json.loads((DOCS/'previews'/(key+'.json')).read_text()))
    return {key: out[key] for key in ORDER}

def render(data, gallery):
    root='../' if gallery else ''
    films='' if gallery else 'previews/'
    first=data['tallam']
    label='Project films' if gallery else 'Selected work'
    title='Rad AlZubi · '+('Project films' if gallery else 'Full-stack software engineer')
    desc='Edit a film’s captions in your browser, follow a tutor’s citation or see how I tracked down a crash in a React application.'
    alt='Rad AlZubi, full-stack software engineer. An engraved plant from Tallam’s garden experiment.'
    og=(DOCS/'share.txt').read_text().strip()
    here=SITE+('previews/' if gallery else '')
    index=[]
    alternative=[]
    for i,(k,row) in enumerate(data.items(),1):
        current=' aria-current="true"' if i==1 else ''
        index.append(f'''<a href="?project={k}#screen" data-clip="{k}"{current}>
<span class="thumb" style="background:{row['color']}"><img src="{root}prints/{k}-small.webp" alt="" width="48" height="48"></span>
<span class="work"><strong>{row['name']}</strong><span>{row['topic']}</span></span><span class="runtime">{row['duration']}</span></a>''')
        alternative.append(f'<li><a href="{films}{k}.mp4">{row["name"]} film</a> · <a href="{films}{k}.vtt">Captions</a></li>')
    intro=''.join(f'<a href="{u if u.startswith("https:") else root+u}">{a}</a>' for a,u in first['links'])
    return f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{here}"><meta property="og:url" content="{here}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}{og}"><meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}{og}"><meta name="twitter:image:alt" content="{alt}">
<link rel="icon" href="{root}icon.svg">
<link rel="preload" href="{root}type/sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{root}type/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}folio.css">
<script defer src="{films}player.js"></script>
<noscript><style>.playlist,#play,#transcript,.stepper{{display:none!important}}.studio{{display:block!important}}</style></noscript>
</head>
<body id="top" data-prefix="{root}">
<a href="#screen" class="skip">Skip to film</a>
<header class="mast">
<div class="identity"><h1><a href="{root}index.html">Rad AlZubi</a></h1><span>Full-stack software engineer</span></div>
<nav aria-label="Main"><a href="{root}engineering.html">Engineering notes</a><a href="{root}cut/index.html">Caption desk</a><a href="{GIT[:-1]}" class="out">GitHub</a><a href="#contact">Contact</a></nav>
</header>
<main>
<noscript><h2>Project videos</h2><ul>{"".join(alternative)}</ul></noscript>
<div class="studio" id="built">
<div class="shelf">
<div class="eyeline">{label}<span>09</span></div>
<nav class="playlist" aria-label="Select a project">{"".join(index)}</nav>
</div>
<section id="screen" aria-labelledby="title" tabindex="-1" data-active="tallam">
<div class="stage">
<div class="poster">
<img id="engraving" src="{root}prints/tallam.webp" width="1120" height="1120" alt="" fetchpriority="high">
<span class="edition" id="edition">01 / 09</span>
<div class="coverline"><span id="coverTitle">Tallam</span><span id="headline">{first['headline']}</span></div>
<button id="play" type="button" aria-label="Play Tallam"><span class="playmark"></span><span>Play film</span><span id="time">1:24</span></button>
</div>
<video controls playsinline hidden preload="none" aria-label="Tallam"></video>
</div>
<div class="caption"><div class="projecthead"><h2 id="title" aria-live="polite">Tallam</h2><span id="field">{first['field']}</span>
<div class="stepper"><button type="button" aria-label="Previous project" id="prev"></button><button type="button" aria-label="Next project" id="next"></button></div></div>
<p id="copy">{first['copy']}</p><nav id="links" aria-label="Project links">{intro}</nav>
</div>
<details id="transcript">
<summary>Film notes &amp; transcript</summary>
<p id="scene"></p><ol class="notes"></ol>
<a id="download" href="{films}tallam.mp4" download>Download MP4</a> &ensp; <a id="retime" href="{root}cut/index.html?film=tallam">Edit this film’s captions →</a></details>
</section></div>
<section class="bio incident" aria-labelledby="incident-title">
<h2 id="incident-title">Caption desk</h2>
<div><h3><a href="{root}cut/index.html">Where does the sentence end?</a></h3>
<p>I made a subtitle editor for these nine films. Loop a line, drag its edge on the waveform and export a new track. You can also open your own video. It stays in your browser.</p>
<a class="more" id="edit-film" href="{root}cut/index.html?film=tallam">Edit the Tallam captions →</a></div>
</section>
<nav class="further" id="studies" aria-label="Experiments">
<a href="{root}engineering.html#reports">How I fixed a production crash</a>
<a href="{root}lab.html#dispatch">Interactive demos</a>
<a href="{films}examples.html" class="additional">Seven worked examples</a>
<a href="{GIT}radalzubi/blob/main/LAB.md" class="out">Reproduce the results</a>
</nav>
<section class="bio" id="about">
<h2>About</h2><div><blockquote>“Can you walk me through the last time this went wrong?”</blockquote>
<p>It’s my favorite question to ask a user. After talking with 30+ professors, I built a tutor that can show students the exact page behind an answer. The professor decides when the tutor has to stop at a hint.</p>
<p>I graduated from Purdue in industrial engineering in December 2026. I build web and mobile software with React, TypeScript, Python and PostgreSQL. I’m looking for full-stack and forward deployed engineering roles in New York City.</p></div>
</section>
<section class="bio" id="contact"><h2>Contact</h2><address>
<a href="mailto:rad.alzubi2005@gmail.com"><span>Personal</span>rad.alzubi2005@gmail.com</a>
<a href="mailto:alzubi@purdue.edu"><span>Purdue</span>alzubi@purdue.edu</a>
<a href="tel:+13129002705"><span>Phone</span>(312) 900-2705</a>
<a class="out" href="https://www.linkedin.com/in/rad-alzubi/"><span>LinkedIn</span>Rad AlZubi</a>
</address></section>
</main>
<footer><a href="https://rad-alzubi.snugcactus.chatgpt.site/" class="out">Original portfolio and demos</a><a href="#top">Back to top ↑</a></footer>
<script type="application/json" id="catalogue">{json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',chr(92)+'u003c')}</script>
</body></html>
'''

if __name__=='__main__':
    data=catalogue()
    for gallery,file in [(False,'index.html'),(True,'previews/index.html')]:
        (DOCS/file).write_text(render(data,gallery))
    # Keep subtitles available immediately, even if the video is still in flight.
    editor=DOCS/'cut/index.html'
    tracks={}
    for k,row in data.items():
        clip='media/'+k+'.mp4'
        digest=sha256((editor.parent/clip).read_bytes()).hexdigest()[:14]
        tracks[k]=dict(title=row['name'],duration=84000 if k=='tallam' else 42000,
                       media=clip+'?v='+digest, poster='../'+row['still'],
                       track=(DOCS/'previews'/(k+'.vtt')).read_text())
    payload=json.dumps(tracks, ensure_ascii=False, separators=(',',':')).replace('<',chr(92)+'u003c')
    pattern=r'(<script id="tracks" type="application/json">).*?(</script>)'
    editor.write_text(re.sub(pattern,lambda m:m[1]+payload+m[2],editor.read_text(),flags=re.S))
    version_assets()
