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
        # An exam hint used to send learners to the entire instructor bundle.
        # Exercise both rendered student paths, including the recorded example.
        page.tap('label:has([value=exam])')
        assert not page.locator("#moreTallam").evaluate("el=>el.open")
        page.locator("#moreTallam > summary").press("Enter")
        page.tap("#sources > summary")
        current_url=page.url
        for target in ["#student",".permitted"]:
            region=page.locator(target)
            region.locator("summary").press("Enter")
            assert region.locator(".excerpt").inner_text()=="First identify the length of one interval."
            assert region.locator("a, [href], [src], iframe, [role=link]").count()==0
            for hidden in ["Divide the total", "56", "Instructor notes", "Full fixture"]:
                assert hidden not in region.aria_snapshot()
                assert hidden not in region.text_content()
            assert page.url==current_url
        page.tap(".recorded summary")
        assert page.locator(".recorded a").get_attribute("href").endswith("/examples/suite.json#L10")
        assert "answer key" in page.locator(".recorded a").inner_text()
        assert page.locator('a[href*="/examples/suite.json"]').count()==1
        page.tap('label:has([value=practice])')
        page.tap('[data-try="42"]')
        assert page.inner_text("#decision")=="Give a hint only"
        assert "1 of 2" in page.inner_text("#reason")
        assert "1 attempt counted · repeat ignored" in page.inner_text("#log")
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
        assert page.inner_text("#decision")=="Show the worked solution"
        page.tap("#intent")
        assert page.inner_text("#decision")=="Give a hint only"
        assert "56" not in page.locator("#student").aria_snapshot()
        page.tap("#intent")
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
        if width==1440:
            for course in ["exam","practice","review"]:
                page.tap(f'label:has([value={course}])')
                for index in range(12):
                    page.select_option("#trace",str(index))
                    assert page.locator("#student a,.permitted a").count()==0
                    for region in page.locator(".permitted .excerpt").all():
                        assert region.text_content()==region.locator("mark").text_content()
        assert not errors,errors
        print(width,"passed",flush=True)
        page.close()
    browser.close()
server.shutdown()
