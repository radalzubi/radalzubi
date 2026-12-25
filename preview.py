"""Render a share card from the local masthead and budget graph. Retain earlier PNGs."""
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os
from pathlib import Path
import re
from threading import Thread

from playwright.sync_api import sync_playwright

docs = Path(__file__).resolve().parent / "docs"
with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(docs))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        page = browser.new_page(viewport={"width": 1200, "height": 630}, reduced_motion="reduce")
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.click("#join")
        assert page.locator("#cashEdges path").count() == 6
        page.evaluate("""() => {
          const name = document.querySelector("header div")
          const network = document.querySelector("#network")
          document.body.replaceChildren(name, network)
          network.replaceChildren(network.querySelector("svg"))
        }""")
        # These styles exist only in the capture browser.
        page.add_style_tag(content="""
          body {display:grid; grid-template-columns:485px 1fr; align-items:center;
                height:630px; padding:0 48px 0 66px; background:#101c31; color:white}
          h1 {font:700 132px/.91 Arial; letter-spacing:-.068em; margin:0 0 38px}
          h1:before {height:93px; width:34px; margin:0 26px 0 14px}
          body>div>span {font:600 48px Arial; letter-spacing:-.045em; color:#ff794e}
          #network {padding:0; box-shadow:none}
          #network svg {margin:0; overflow:visible}
          #network path {stroke-width:5}
          #variables circle {stroke-width:3}
          #network text {font-size:24px}
          #network #cashNode text {font-size:19px}
        """)
        image = page.screenshot()
        browser.close()
    server.shutdown()

name = "rad-alzubi-" + sha256(image).hexdigest()[:16] + ".png"
(docs / name).write_bytes(image)
index = docs / "index.html"
source, changes = re.subn(r'(?<=https://radalzubi.github.io/radalzubi/)rad-alzubi-[a-f0-9]{16}\.png', name, index.read_text())
assert changes == 2
index.write_text(source)
print(name)
