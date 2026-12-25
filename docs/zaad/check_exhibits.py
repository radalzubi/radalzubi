"""Run from profile root with a local Chromium, Python Playwright and Python 3.10+."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os, statistics

class Quiet(SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory='docs'))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    print(browser.version)
    for width in [320,1024]:
        offline=browser.new_page(java_script_enabled=False,viewport={'width':width,'height':900})
        for name, facts in [('tallam',['16 of 24','0 of 24','page 4','different wrong answers']),
                            ('zaad',['48 candidates','4,096 candidates','$1,350','784 to 158 seconds','1,200','plan_id'])]:
            offline.goto(f'http://127.0.0.1:{server.server_port}/{name}/index.html')
            for fact in facts:
                assert fact in offline.inner_text('main'),fact
            assert offline.locator('button:visible,select:visible,input:visible').count()==0
            assert offline.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if name=='zaad':
                assert offline.locator('#coefficients .nonzero').count()==6
            else:
                assert offline.locator('a[href*="policy.test.js#L"]').count()==1
        offline.close()
    for width in [320, 390, 1024, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 900}, has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda e: errors.append(e.message))
        for name in ('tallam', 'zaad'):
            url = f'http://127.0.0.1:{server.server_port}/{name}/index.html'
            page.goto(url)
            assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches && !document.getAnimations().length")
            assert page.evaluate('document.documentElement.scrollWidth') <= width
            page.context.set_offline(True)
            metrics = page.evaluate("name=>{\n    const t=performance.getEntriesByType('navigation')[0];\n    const bytes=[...performance.getEntriesByType('resource'),t].reduce((a,b)=>a+b.decodedBodySize,0);\n    const times=[];\n    for(let i=0;i<35;i++){\n      const start=performance.now();\n      if(name==='tallam') document.querySelectorAll('input[type=radio]')[i%2].click();\n      else {const s=document.querySelector('#risk');s.value=i%2 ? .45 : .5;s.dispatchEvent(new Event('input'))}\n      document.body.offsetHeight;\n      if(i>=5)times.push(performance.now()-start)\n    }\n    return [bytes,t.domContentLoadedEventEnd,times];\n   }", name)
            print(name, width, 'bytes / DOM ready ms / median full update ms', metrics[0], round(metrics[1], 1), round(statistics.median(metrics[2]), 2), flush=True)
            if name == 'tallam':
                assert not page.locator("#moreTallam").evaluate("e=>e.open")
                page.tap("#moreTallam > summary")
                page.tap("#sources > summary")
                assert "16/24" not in page.locator("main").aria_snapshot()
                page.locator("#student summary").press("Enter")
                page.locator(".permitted summary").press("Enter")
                page.locator('#auditOrder').press('Enter')
                assert "16/24" in page.inner_text("#orderResult")
                assert "0/24" in page.inner_text("#orderResult")
                assert page.locator(".orderStrip .solve").count()==16
                page.select_option("#repair","48")
                assert page.inner_text("#orderResult").count("24/24")==2
                assert page.locator(".orderStrip .solve").count()==48
                assert page.locator("#student .citation[open], .permitted .citation[open]").count()==2
                assert "24/24" in page.locator("#batch").aria_snapshot()
                page.tap("#auditOrder")
                assert "24/24" not in page.locator("main").aria_snapshot()
                page.tap("#auditOrder")
                assert page.input_value("#repair")=="48"
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                page.locator('#nextTrace').press('Enter')
                assert page.input_value('#trace')=='1'
                assert page.is_checked('[value=review]')
                assert '56' in page.inner_text('#response')
                page.tap('label:has([value=practice])')
                page.tap('[data-try="42"]')
                assert 'Hint 2' in page.text_content('#stage')
                page.locator('[data-try="48"]').press('Space')
                assert '56' in page.inner_text('#response')
                page.tap('label:has([value=exam])')
                page.tap('[value=rates-4]')
                assert 'Refusal' in page.text_content('#stage')
            else:
                page.locator("#orderStudy > summary").press("Enter")
                assert page.locator("#floor [data-rush][aria-pressed=true]").count()==0
                assert page.is_disabled("#lock")
                for fact in ["27 units short","48 units","48.28%","51.72%","$210 fixed","$51 per case","$9 per unit","$0.80 per unit"]:
                    assert fact in page.inner_text("main"),fact
                scoring=page.locator("#scoring > summary")
                scoring.press("Enter")
                assert "most expensive 10%" in page.inner_text("#scoring")
                assert "probability-weighted" in page.inner_text("#scoring")
                assert "$348.00" not in page.locator("main").aria_snapshot()
                scoring.press("Enter")
                assert page.is_hidden("#settlement")
                assert "$348.00" not in page.inner_text("main")
                main_snapshot=page.locator("main").aria_snapshot()
                for spoiler in ("$348.00","$339.00","48 arrived","$16.02","$3.98 higher"):
                    assert spoiler not in main_snapshot
                # Changing this independent experiment must not reveal either door.
                assert not page.locator("#moreZaad").evaluate("e=>e.open")
                page.locator("#moreZaad > summary").press("Enter")
                page.locator("#priceSignal").press("Enter")
                assert "$3.98 higher" in page.locator("#signalAudit").aria_snapshot()
                assert page.inner_text("#amount")=="5 cases"
                assert "Locked · 7 cases" in page.inner_text("#signalBars")
                page.tap("[data-cases='7']")
                assert "Locked · 7 cases" in page.inner_text("#signalBars")
                page.tap("[data-cases='5']")
                page.tap("#priceSignal")
                assert "$3.98 higher" not in page.locator("main").aria_snapshot()
                assert page.is_hidden("#settlement")
                if width==390:
                    for n in (0,3,4):
                        page.tap(f'[data-rush="{n}"]')
                        assert page.is_hidden("#settlement")
                        page.tap("#lock")
                        for units in [96+12*n,144+12*n]:
                            net=units-123
                            charge=abs(net)*(9 if net<0 else .8)
                            total=210+51*n+charge
                            assert f"${total:.2f}" in page.inner_text("#branchCosts")
                            assert f"${charge:.2f}" in page.inner_text("#branchCosts")
                        page.tap("#lock")
                        assert not page.text_content("#branchCosts")
                page.tap('[data-rush="2"]')
                assert page.is_enabled("#lock")
                assert page.locator("#bayLabels").inner_text().count("Receipt pending")==2
                assert not page.locator("#matched tr").count()
                assert "48 arrived" not in page.locator("#floor").aria_snapshot()
                page.locator("#lock").press("Enter")
                assert page.locator("#floor [data-rush]:disabled").count()==5
                for text in ("48 arrived","45 left","$348.00","48.28%","0 arrived","3 short","$339.00","51.72%"):
                    assert text in page.inner_text("#bayLabels"),text
                for amount in ("$210.00","$102.00","$348.00","$36.00","$339.00","$27.00"):
                    assert amount in page.inner_text("#branchCosts")
                assert "15 short" in page.inner_text("#matched")
                page.select_option("#other","3")
                assert "$408.60" in page.inner_text("#matched")
                page.tap("#lock")
                assert "48 arrived" not in page.locator("#floor").aria_snapshot()
                assert not page.locator("#matched tr").count()
                assert page.is_disabled("#lock")
                for spoiler in ("$348.00","$339.00","48 arrived","45 left","$408.60"):
                    assert spoiler not in page.locator("main").aria_snapshot()
                page.tap("[data-rush='1']")
                page.tap("#lock")
                assert "$396.00" in page.inner_text("#bayLabels")
                assert "45 left" in page.inner_text("#matched")
                page.tap("#priceSignal")
                assert "$3.98 higher" in page.inner_text("#signalResult")
                assert "$6.00 lower" in page.inner_text("#signalResult")
                assert "$16.02" in page.inner_text("#signalBars")
                page.locator("#fee").press("ArrowRight")
                assert "$5.00 lower" in page.inner_text("#signalResult")
                page.tap("#moreZaad > summary")
                page.tap("#nextCase")
                assert page.locator("#moreZaad").evaluate("e=>e.open")
                assert page.inner_text("#signalResult").count("$21.00 higher")==2
                assert page.input_value("#confirmation")=="1"
                assert page.inner_text("#opt")=="6 cases"
                assert "100%" in page.inner_text("#conditional")
                assert "$396.00" in page.inner_text("#bayLabels")
                page.tap("#reset")
                if width<821: page.tap("#settings>summary")
                assert page.locator("#graph .edge").count()==6
                assert "3 connected" in page.inner_text("#counts")
                assert "16 + 16 + 16 = 48" in page.inner_text("#work")
                page.tap("#math > summary")
                recorded = page.inner_text("#timing")
                assert "783.7" in recorded and "157.7" in recorded
                page.tap("#benchmark")
                page.wait_for_function("()=>!document.querySelector('#benchmark').disabled")
                assert "Local median" in page.inner_text("#searchTiming")
                assert page.inner_text("#timing") == recorded
                page.tap("#cashSwitch")
                assert not page.inner_text("#searchTiming")
                assert "no split" in page.inner_text("#work")
                assert page.locator("#graph .edge").count()==12
                assert "1 connected" in page.inner_text("#counts")
                assert "90 of 300" in page.inner_text("#finding")
                assert page.locator("#plans tr").count()==10
                assert page.locator("#coefficients .nonzero").count()==12
                assert "4,096" in page.inner_text("#work")
                page.locator("#limit").press("Home")
                assert "Infeasible" in page.inner_text("#finding")
                page.locator("#limit").press("End")
                assert "300 of 300" in page.inner_text("#finding")
                assert "1 connected" in page.inner_text("#counts")
                assert "4,096" in page.inner_text("#work")
                page.tap("#cashSwitch")
                assert page.locator("#coefficients .nonzero").count()==6
                assert page.is_hidden("#limit")
                page.tap("#cashSwitch")
                assert page.input_value("#limit")=="825"
                page.locator("#limit").press("End")
                assert page.locator("#plans tr").count()==64
                assert not page.evaluate("document.getAnimations().length")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                page.tap('#optimal')
                assert page.inner_text('#score') == '$300.98'
                page.locator('#cases').press('ArrowRight')
                assert page.inner_text('#amount') == '8 cases'
            if page.locator('#share').count():
                if name == 'zaad':
                    assert page.locator('#ledger tr').count() == 0
                    page.tap('[data-cases="5"]')
                    assert page.inner_text('#score') == '$310.28'
                    page.tap('[data-cases="7"]')
                    if width < 821:
                        page.tap('#settings>summary')
                    page.tap('[data-risk="0"]')
                    assert page.inner_text('#score') == '$256.66'
                    page.tap('[data-risk="0.5"]')
                    page.tap('#reveal')
                    assert page.locator('#ledger tr').count() == 9
                    page.tap('[data-row="7"]')
                    assert '$348.00' in page.inner_text('#bill')
                else:
                    page.select_option('#trace', '4')
                    page.tap('#restore')
                    assert 'quote lacks approved support' in page.inner_text('#report')
                    page.tap('label:has([value=exam])')
                page.tap('#share')
                replay = page.input_value('#url')
                assert replay.startswith(url + '#')
                page.context.set_offline(False)
                page.goto(url + '?fresh')
                page.goto(replay)
                if name == 'zaad':
                    assert '$348.00' in page.inner_text('#bill')
                    assert '$5.00 lower' in page.inner_text('#signalResult')
                    assert page.input_value("#fee")=="21"
                    assert page.inner_text('#score') == '$300.98'
                    assert page.locator("#plans tr").count()==64
                    assert "$396.00" in page.inner_text("#bayLabels")
                    assert "45 left" in page.inner_text("#matched")
                    page.tap('#reveal')
                    assert page.locator('#ledger tr').count() == 0
                else:
                    assert page.input_value('#trace') == '4'
                    assert page.input_value("#repair")=="48"
                    assert page.is_visible("#batch")
                    assert page.inner_text("#orderResult").count("24/24")==2
                    assert 'solution locked' in page.inner_text('#report')
                    assert 'Hint 1' in page.text_content('#stage')
            assert not errors, errors
            page.context.set_offline(False)
        page.close()
    browser.close()
server.shutdown()
