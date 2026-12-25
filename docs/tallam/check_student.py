"""Exercise the Tallam public trace replay using Chromium over loopback."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory="docs"))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"))
    for width in [320,390,1024,1440]:
        page=browser.new_page(viewport={"width":width,"height":900},has_touch=True,reduced_motion="reduce")
        page.set_default_timeout(5000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(e.message))
        page.goto(f"http://127.0.0.1:{server.server_port}/tallam/index.html")
        page.context.set_offline(True)
        def fits():
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), page.evaluate(
                "[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth).map(e=>[e.tagName,e.id,e.className,e.getBoundingClientRect().right])")
        fits()
        page.tap('[data-try="42"]')
        assert "1 distinct wrong · duplicate ignored" in page.inner_text("#log")
        page.locator("#student summary").press("Enter")
        quote="Divide the total duration by the interval length."
        assert page.inner_text("#student mark")==quote
        assert quote in page.locator("#student").aria_snapshot()
        page.tap('[value="rates-4"]')
        for target in ["#student",".permitted"]:
            snapshot=page.locator(target).aria_snapshot()
            assert quote not in snapshot and "workbook" not in snapshot and "Refusal" in snapshot
            assert not page.locator(target+" a").count()
        page.tap('[value="rates-4"]')
        page.select_option("#threshold","1")
        assert "56" in page.inner_text("#response")
        page.select_option("#trace","3")
        assert page.locator(".turn .pass").count()==2
        page.tap("#restore")
        assert page.locator(".turn .pass").count()==1
        assert "repeated value ignored" in page.inner_text("#report")
        fits()
        page.tap("#compare")
        assert page.locator("#results tr").count()==12
        assert page.locator("#results tr.changed").count()==2
        assert "3 → 5" in page.inner_text("#summary")
        fits()
        page.locator("#results tr.changed button").last.press("Enter")
        assert page.input_value("#threshold")=="1"
        assert page.input_value("#trace")=="3"
        assert page.locator(".turn .pass").count()==2
        page.tap('[value="rates-5"]')
        for target in ["#student",".permitted"]:
            snapshot=page.locator(target).last.aria_snapshot()
            assert "56" not in snapshot and "p. 5" not in snapshot and "Hint 2" in snapshot
        assert not errors,errors
        print(width,"passed",flush=True)
        page.close()
    browser.close()
server.shutdown()
