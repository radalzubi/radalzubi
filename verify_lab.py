"""Check a served package end-to-end. Optional URL points to the hosted root."""
import os
from playwright.sync_api import sync_playwright
from urllib.parse import urljoin

base = os.getenv("URL", "http://127.0.0.1:8235/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    for width in (320, 390, 1024, 1440):
        page = browser.new_page(viewport=dict(width=width,height=900),
                                has_touch=True,reduced_motion="reduce")
        page.set_default_timeout(12000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        def visit(name):
            page.goto(urljoin(base,name+"/index.html" if name else "index.html"))
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),name
            assert not errors, errors
            if name:
                assert page.locator('a[href="../index.html"]').count()
        visit("")
        assert page.locator(".list a").count()==6
        page.tap("#beltControl")
        assert page.get_attribute("#beltControl","aria-pressed")=="true"
        visit("metropolis")
        assert "302 → 103 → 101" in page.inner_text("#route")
        assert "6.3 mph" in page.text_content("#bus")
        page.tap("#flip")
        assert "95%" in page.inner_text("#flipped")
        page.fill("#scenario","50,000 jobs in Midtown and close JFK")
        page.locator("#run").press("Enter")
        assert "105" in page.inner_text("#parsed") and "Unsupported" in page.inner_text("#parsed")
        visit("hindsight")
        assert page.is_hidden("#history")
        page.locator("#expand").press("Enter")
        page.tap("#next")
        page.tap("#next")
        assert "+78,000" in page.inner_text("#number")
        page.select_option("#issue","2024-11-01")
        assert "+159,000" in page.inner_text("#number")
        page.tap("#boundary")
        assert page.input_value("#threshold")=="159000"
        assert "Hold" in page.inner_text("#decision")
        visit("imprint")
        page.fill("#tolerance","4")
        page.get_by_role("button",name="Pay now").tap()
        page.get_by_role("button",name="Hold",exact=True).tap()
        assert "5 of 42" in page.inner_text("#rule")
        page.tap("#approve")
        page.tap("#send")
        page.wait_for_selector("#cohorts button")
        assert "net receipts +4" in page.inner_text("#source")
        page.tap("#small")
        assert "42 → hold" in page.inner_text("#limits")
        visit("trial")
        page.tap("#find")
        assert "south" in page.inner_text("#trace")
        page.tap("#rollback")
        assert "rolled back" in page.inner_text("#summary")
        visit("tallam")
        page.tap('[data-try="42"]')
        assert "Hint 2" in page.text_content("#stage")
        page.tap('[data-try="48"]')
        assert "56" in page.inner_text("#response")
        visit("zaad")
        assert page.locator("#ledger tr").count()==0
        page.tap('[data-cases="7"]')
        assert page.inner_text("#score")=="$300.98"
        page.tap("#reveal")
        assert page.locator("#ledger tr").count()==9
        assert not errors,errors
        print(width,"six interactive flows passed",flush=True)
        page.close()
