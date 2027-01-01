"""Reproduce the returning-visitor regression and verify the current Pages build.

Run from a checkout containing c364a60 and eb766b9 with Python Playwright and
Chromium installed. No request interception: Chromium must use its HTTP cache.
"""
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
import mimetypes
import os
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PREFIX = "/radalzubi/"
TARGET = ("metropolis/index.html#scenario=Close+the+Brooklyn+Bridge+at+8am+"
          "for+six+hours&hour=8&plan=1&district=302")


@lru_cache(maxsize=None)
def read_asset(revision, name):
    if revision == "working":
        return (ROOT / "docs" / name).read_bytes()
    return subprocess.check_output(["git", "show", revision + ":docs/" + name], cwd=ROOT)


class Site(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        if not path.startswith(PREFIX) or ".." in path:
            return self.send_error(404)
        name = path[len(PREFIX):] or "index.html"
        revision = self.server.revision
        try:
            data = read_asset(revision, name)
        except (OSError, subprocess.CalledProcessError):
            return self.send_error(404)
        self.server.hits.append((revision, self.path))
        self.send_response(200)
        cache = "public, max-age=31536000, immutable" if name.endswith((".js", ".css")) else "no-cache"
        self.send_header("Cache-Control", cache)
        self.send_header("Content-Type", mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def skyline(page):
    page.wait_for_selector("[data-sky][data-ready]")
    assert page.get_attribute("[data-sky]", "data-ready") in ("WebGL", "Canvas")
    assert page.locator("[data-sky] canvas").first.is_visible()


def open_case(page, home, *, entry=""):
    page.goto(home + entry)
    if page.locator("[data-sky]").count(): skyline(page)
    assert page.get_attribute(".riverAction", "href") == TARGET
    page.click(".riverAction")
    page.wait_for_url(home + TARGET)
    assert page.url == home + TARGET
    skyline(page)


def strip(page):
    return {key: page.text_content("#"+key).strip()
            for key in ("gate", "oneBridge", "riverImpact", "riverPin", "riverFlow")}


def check_bridge(page, home):
    assert page.url == home + TARGET
    skyline(page)
    state = strip(page)
    print("Current bridge", state, flush=True)
    assert page.input_value("#riverTime") == "8"
    assert "CLOSED" in state["gate"].upper()
    assert "Reopen" in state["oneBridge"]
    assert "25,305" in state["riverImpact"]
    assert "CD 302" in state["riverPin"]
    assert state["riverFlow"].startswith("0 crossings") and "baseline" in state["riverFlow"]


def run(server, page):
    home = f"http://127.0.0.1:{server.server_port}{PREFIX}"
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    server.revision = "c364a60"
    page.goto(home)
    page.goto(home+"metropolis/index.html")
    assert page.locator("#district option").count() == 59
    city = PREFIX+"metropolis/city.js"
    assert ("c364a60", city) in server.hits

    server.revision = "eb766b9"
    open_case(page, home)
    stale = strip(page)
    print("Returning visitor", stale, "hour", page.input_value("#riverTime"), flush=True)
    assert ("eb766b9", PREFIX+"metropolis/index.html") in server.hits
    assert ("eb766b9", city) not in server.hits, "Chromium refetched the legacy script"
    assert not any(stale[key] for key in ("gate", "riverImpact", "riverPin", "riverFlow"))
    assert "Reopen" not in stale["oneBridge"]
    print("Reproduced blank strip with cached city.js and new HTML", flush=True)

    server.revision = "working"
    errors.clear()
    open_case(page, home, entry="lab.html")
    check_bridge(page, home)
    assert any(rev == "working" and path.startswith(city+"?v=") for rev, path in server.hits)
    page.reload()
    check_bridge(page, home)
    assert not errors, errors
    print("Cache upgrade and reload passed", flush=True)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), Site) as server:
        server.hits = []
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
                with browser.new_context(reduced_motion="reduce") as context:
                    run(server, context.new_page())
                browser.close()
        finally:
            server.shutdown()
