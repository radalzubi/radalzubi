"""Check a served package end-to-end. Optional URL points to the hosted root."""
import json
import os
from playwright.sync_api import expect, sync_playwright
from urllib.parse import urljoin, urlsplit


def check_player(page, key):
    """A project switch must update the player, transcript and download together."""
    expect(page.locator("h1")).to_have_text("Rad AlZubi")
    title = page.locator("h2#title")
    expect(title).to_be_visible()
    if key in ("tallam", "trial"):
        expect(title).to_have_text(key.title())
    assert title.inner_text().strip()
    assert page.locator("nav.playlist a[data-clip]").count() == 9
    current = page.locator("nav.playlist [aria-current=true]")
    expect(current).to_have_attribute("data-clip", key)
    assert current.locator("strong").text_content() == title.text_content(), key
    assert page.locator("video").count() == 1
    assert page.locator("#screen video[controls]").count() == 1
    assert page.locator("details#transcript").count() == 1
    assert page.locator(".notes button").count() >= 2
    assert page.locator("a#download").count() == 1
    for control in ("#edit-film", "#retime"):
        href = urlsplit(page.locator(control).evaluate("a => a.href"))
        assert href.path.endswith("/cut/index.html") and href.query == f"film={key}", href
    download = page.locator("a#download").evaluate("a => a.href")
    assert urlsplit(download).path.endswith(f"/previews/{key}.mp4"), (key, download)
    assert page.locator('#contact a[href^="mailto:"]').count() == 2
    assert page.locator('#contact a[href^="tel:"]').count() == 1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), key
    return download


def check_playback(page, key, download, *, touch=False):
    """Decode the selected file and its caption cues before exercising a transcript seek."""
    video = page.locator("#screen video")
    play = page.locator("#screen #play")
    expect(play).to_be_visible()
    play.tap() if touch else play.press("Enter")
    expect(video).to_be_visible()
    page.wait_for_function("""() => {
        const v = document.querySelector('video');
        return v.error || (!v.paused && v.currentTime > 0.1 && v.readyState >= 2);
    }""")
    state = video.evaluate("""v => {
        v.pause();
        return {error: v.error?.message, file: v.currentSrc, width: v.videoWidth,
                height: v.videoHeight, duration: v.duration};
    }""")
    assert not state.get("error"), (key, state)
    # The download can omit the cache-busting query on the streamed file.
    assert urlsplit(state["file"])[:3] == urlsplit(download)[:3], (key, state, download)
    assert (state["width"], state["height"]) == (1920, 1080), (key, state)
    assert 41.95 <= state["duration"] <= 90.05, (key, state)

    # Captions can be off by default. Hidden mode loads cues without changing playback.
    track = video.locator('track[kind="captions"], track[kind="subtitles"]')
    expect(track).to_have_count(1)
    track.evaluate("el => {el.track.mode = 'hidden';}")
    page.wait_for_function("document.querySelector('video track').readyState >= 2")
    cues = track.evaluate("el => Array.from(el.track.cues || [], c => [c.startTime, c.endTime, c.text])")
    assert len(cues) >= 2, (key, cues)
    assert all(0 <= start < end <= state["duration"] + 0.05 and text.strip()
               for start, end, text in cues), (key, cues)
    assert all(a[0] < b[0] for a, b in zip(cues, cues[1:])), (key, cues)

    transcript = page.locator("details#transcript")
    if not transcript.evaluate("el => el.open"):
        transcript.locator("summary").press("Enter")
    jump = page.locator(".notes button").nth(1)
    cue = json.loads(page.text_content("#catalogue"))[key]["cues"][1]
    expect(jump).to_contain_text(cue["text"])
    # Waiting for elapsed time alone would also pass if the button just resumed playback.
    seek = video.evaluate_handle("""v => {
        const result = {};
        v.addEventListener("seeked", () => { result.at = v.currentTime; }, {once:true});
        return result;
    }""")
    jump.tap() if touch else jump.press("Enter")
    print("Seeking", key, cue["start"], video.evaluate("v => [v.currentTime,v.paused,v.seeking,v.seekable.length ? v.seekable.end(0) : null]"), flush=True)
    page.wait_for_function("""result => {
        const v = document.querySelector('video');
        return result.at > 0.5 && !v.paused && v.readyState >= 2;
    }""", arg=seek)
    at = seek.json_value()["at"]
    assert abs(at - cue["start"]) < 0.75, (key, cue, at)
    seek.dispose()
    video.evaluate("v => v.pause()")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), key
    print("Playback, captions and timeline", key, flush=True)


base = os.getenv("URL", "http://127.0.0.1:8235/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    # A reader without scripts should still get a concrete worked case.
    reader=browser.new_page(java_script_enabled=False,viewport=dict(width=320,height=850))
    for path,term in [("", "Rad AlZubi"), ("previews/", "Rad AlZubi"), ("lab.html","What I’ve built"),
                      ("metropolis/","13,030"),("metropolis/trip.html","12:02:30"),
                      ("hindsight/","114"),("imprint/","41"),("trial/","$800"),
                      ("tallam/","16"),("zaad/","4,096"),("wasel/","0.725"),
                      ("engineering.html", "Every request returned 200"),
                      ("previews/examples.html","Order 7 cases")]:
        reader.goto(urljoin(base,path if path.endswith(".html") else path+"index.html"))
        assert term in " ".join(reader.inner_text("body").split()), path
        if path in ("", "previews/"):
            assert reader.locator('noscript a[href$=".mp4"]').count() == 9
            assert reader.locator('noscript a[href$=".vtt"]').count() == 9
        assert reader.evaluate("document.documentElement.scrollWidth<=innerWidth"),path
    reader.close()
    for width in (320, 390, 1024, 1440):
        page = browser.new_page(viewport=dict(width=width,height=900),
                                has_touch=True,reduced_motion="reduce")
        page.set_default_timeout(12000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        def visit(name):
            path = name if name.endswith(".html") else name + "/index.html" if name else "index.html"
            page.goto(urljoin(base, path))
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),name
            assert not errors, errors
            if name and not name.endswith(".html"):
                assert page.locator('a[href="../index.html"]').count()
        visit("")
        check_player(page, "tallam")
        if width == 1440:
            # Exercise the public query links used in the project READMEs.
            keys = page.locator(".playlist a[data-clip]").evaluate_all("links => links.map(a => a.dataset.clip)")
            for key in keys:
                page.goto(urljoin(base, f"?project={key}#screen"))
                check_playback(page, key, check_player(page, key))
                assert not errors, (key, errors)
        expect(page.get_by_role("link", name="Engineering notes", exact=True)).to_be_visible()
        visit("engineering.html")
        expect(page.locator("article")).to_have_count(5)
        for anchor in ("captions", "reports", "booking", "publishing", "teaching"):
            page.locator(f'.index a[href="#{anchor}"]').press("Enter")
            assert urlsplit(page.url).fragment == anchor
            case = page.locator(f"article#{anchor}")
            assert case.locator('.refs a[href^="https://github.com/"]').count() >= 2
        for summary in page.locator("article summary").all():
            summary.press("Enter")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        visit("previews")
        check_player(page, "tallam")
        page.locator('[data-clip="trial"]').press("Enter")
        trial = check_player(page, "trial")
        if width == 320:
            check_playback(page, "trial", trial, touch=True)
        page.locator("a.additional").press("Enter")
        expect(page.locator("h1")).to_have_text("Seven engineering examples")
        assert page.locator("main section").count() == 7
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.select_option("#risk", "0")
        expect(page.locator("#cases")).to_have_text("Order 4 cases")
        distance = page.get_by_role("slider", name="Platinum distance")
        distance.press("End")
        expect(page.locator("#winner")).to_have_text("Only Silver qualifies")
        page.select_option("#period", label="December 2025")
        expect(page.locator("#closer")).to_have_text("Median closer by 0.100 pp")
        assert page.get_attribute("#release", "href").endswith("/USDL-26-0042.source.json")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        visit("tallam")
        assert page.locator(".audit pre").first.evaluate(
            "el => getComputedStyle(el).backgroundColor") == "rgb(16, 28, 49)"
        visit("lab.html")
        assert " ".join(page.inner_text("h1").split()) == "Rad AlZubi"
        page.locator('button[data-mode="near"]').press("Enter")
        expect(page.locator("#decision")).to_contain_text("Silver gets the first offer")
        expect(page.locator("#dispatch")).to_have_attribute("data-rule", "near")
        page.tap('button[data-mode="score"]')
        expect(page.locator("#decision")).to_contain_text("0.725 to 0.685")
        expect(page.locator("#dispatch")).to_have_attribute("data-rule", "score")
        answer = page.inner_text("#answer")
        assert "56 cartons" in answer
        for policy, verdict in [("review","Allowed."), ("practice","Too early.")]:
            page.tap('button[data-course="' + policy + '"]')
            expect(page.locator("#ruling")).to_contain_text(verdict)
            assert page.inner_text("#answer") == answer
        expect(page.locator('a[href="#contact"]')).to_be_visible()
        assert page.locator('#contact a[href^="mailto:"]').count() == 2
        assert page.locator('#contact a[href^="tel:"]').count() == 1
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        assert page.locator("canvas, #conveyor").count()==0
        assert page.locator(".products article").count()==3
        assert page.locator(".projects article").count()==4
        assert page.locator('.products article a[href*="ZAAD_RELEASE_LEDGER"]').count()==1
        assert page.inner_text("blockquote") == "“Can you walk me through the last time this went wrong?”"
        assert page.locator("#islands path").count() == 6
        for shared, work, plans in [(True, "4,096", "10"), (False, "48", "64")]:
            page.locator("#join").press("Enter")
            expect(page.locator("#stats")).to_contain_text(work+" combinations checked")
            expect(page.locator("#reason")).to_contain_text(plans+" plans")
            assert page.locator("#cashEdges path").count() == (6 if shared else 0)
            assert page.get_attribute("#join", "aria-pressed") == str(shared).lower()
        for origin, selector in [("", ".minor"), ("zaad", '.contents a[href="#timing"]')]:
            if origin:
                visit(origin)
            page.locator(selector).press("Enter")
            page.wait_for_url("**/zaad/index.html#timing", wait_until="load")
            target = page.locator("section.measured:target")
            expect(target.locator("h2")).to_be_in_viewport()
            expect(target).to_contain_text("783.7")
            assert not page.locator("#math").evaluate("e=>e.open")
            assert page.locator("#timing").count() == 1
        visit("lab.html")
        page.locator('.story').press("Enter")
        expect(page.locator("#departures tr:first-child")).to_contain_text("#100")
        assert page.locator("#departures tr:first-child td").all_inner_texts()[:5]==["121","14","14","107","4"]
        page.select_option("#limit","30")
        expect(page.locator("#patience")).to_contain_text("552")
        page.tap("#reset")
        expect(page.locator("#location")).to_contain_text("#104")
        page.tap(".byline a")
        page.wait_for_url(urljoin(base, "index.html"))
        check_player(page, "tallam")
        visit("lab.html")
        page.tap(".riverAction")
        page.wait_for_url("**/metropolis/index.html#**")
        expect(page.locator("#riverImpact")).to_contain_text("25,305")
        assert page.input_value("#scenario").endswith("six hours")
        assert "25,305" in page.inner_text("#riverImpact")
        page.tap("#recovery")
        assert page.input_value("#hour")=="14" and "OPEN" in page.inner_text("#gate")
        page.tap("#followTrip")
        expect(page.locator("#load")).to_contain_text("107 still waiting")
        page.tap("#choose")
        assert "12:17:30" in page.inner_text("#outcome")
        assert "rider 874" in page.inner_text("#handoff")
        page.tap("#audit")
        assert page.locator("#exchanges tr").count()==13
        page.tap("#when")
        assert "12:41:30" in page.inner_text("#outcome")
        page.locator("#seats").fill("17")
        assert page.locator("#dayRows .wins").all_inner_texts()==["12:37:00","12:41:30","12:37:00"]
        page.locator("#seats").fill("14")
        page.tap("#edge")
        assert "12:19:30" in page.inner_text("#now")
        page.tap("#edge")
        assert "12:53:30" in page.inner_text("#outcome")
        page.tap("#bulletin")
        expect(page.locator("#arrival")).to_have_text("13:49:30")
        page.tap("#most")
        assert "41 of 41" in page.inner_text("#recipientsCost")
        assert page.locator("#proof b").all_inner_texts()==["41","12"]
        assert "29 and 41" in page.inner_text("#bounds")
        page.locator("#safe").press("Enter")
        assert "No delays" in page.inner_text("#bounds")
        assert page.input_value("#recipients")=="12"
        page.tap("#return")
        expect(page.locator("#outcome")).to_contain_text("12:53:30")
        page.tap("#back")
        expect(page.locator("#riverTime")).to_have_value("14")
        visit("lab.html")
        for case, anchor in (("wasel","dispatch-code"), ("zaad","retry-test"), ("tallam","conflict-check")):
            expect(page.locator(f'a[href="{case}/index.html#{anchor}"]')).to_be_visible()
        page.tap('a[href="wasel/index.html"]')
        page.wait_for_url("**/wasel/index.html", wait_until="load")
        assert "if (!updatedRows?.length) continue;" in page.inner_text("#dispatch-code + pre")
        expect(page.locator("tfoot")).to_contain_text("0.725")
        for trace, who, statuses in [
            ("rollback","Silver","1 pending"), ("expire","Silver","1 expired · 1 pending"),
            ("fifth","Ride cancelled","4 declined · 1 expired · 0 pending"), ("commit","Gold","1 pending")
        ]:
            button = page.locator(f'#replay [data-trace="{trace}"]')
            button.press("Enter") if width >= 1024 else button.tap()
            expect(page.locator("#owner")).to_contain_text(who)
            expect(page.locator("#rows")).to_have_text(statuses)
            expect(button).to_have_attribute("aria-pressed", "true")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        # Recompute contributions independently with decimal inputs.
        from decimal import Decimal as D
        for col,distance,radius,tier in [(2,"1.4",7,"0.4"),(3,"3",10,"0.7")]:
            terms=[(1-D(distance)/radius)*D(".35"),D(tier)*D(".25"),
                   D(".8")*D(".15"),D(15)/30*D(".10"),(D("4.6")-1)/4*D(".15")]
            cells=page.locator(f"tbody tr td:nth-child({col})").all_inner_texts()
            assert list(map(D,cells[1:]))==terms
            assert D(page.inner_text(f"tfoot td:nth-child({col})"))==sum(terms)
        assert ".eq('status', 'pending')" in page.inner_text("#dispatch-code + pre")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.locator('a[href*="/Wasel-MVP/blob/f46dff1"]').count()>=10
        visit("metropolis")
        assert not page.locator("#city").evaluate("el=>el.open")
        page.tap("#city > summary")
        assert "302 → 103 → 101" in page.inner_text("#route")
        assert "6.3 mph" in page.text_content("#bus")
        assert page.locator("#district option").count()==59
        page.tap("#settings > summary")
        page.tap("#flip")
        expect(page.locator("#flipped")).to_contain_text("No switch", timeout=30000)
        page.locator("#hour").press("End")
        assert page.input_value("#hour")=="71"
        page.select_option("#district","105")
        assert "trips served" in page.inner_text("#local")
        page.tap("#challenge")
        assert "2.33" in page.inner_text("#ranking")
        physical_flow = page.inner_text("#local")
        page.locator("#penalty").press("End")
        assert physical_flow == page.inner_text("#local")
        assert "add" in page.inner_text("#ranking")
        page.fill("#scenario","50,000 jobs in Midtown and close JFK")
        page.locator("#run").press("Enter")
        assert "105" in page.inner_text("#parsed") and "Unsupported" in page.inner_text("#parsed")
        visit("hindsight")
        assert page.is_visible("#caseStudy") and page.locator("#julyTrace a").count()==3
        page.tap("#openReplay")
        page.wait_for_selector("#expand")
        assert page.is_hidden("#history")
        assert "+114,000" in page.inner_text("#number")
        page.locator("#expand").press("Enter")
        assert "+89,000" in page.inner_text("#number")
        page.tap("#hold")
        assert "+144,000" in page.inner_text("#number")
        assert "Expand → Hold → Expand" in page.inner_text("#revisionNow")
        assert "13" in page.inner_text("#delta")
        assert page.locator("#editions a").count()==3
        assert "The recommendation changed twice" in page.inner_text("#revisionTitle")
        assert page.locator("#groups button").count()==4
        page.tap('[data-group="neither"]')
        assert "+78,000" in page.inner_text("#number")
        page.select_option("#scope","full")
        assert page.locator("#grid i").count()==550
        page.tap("#counts > summary")
        page.tap("#ledger summary")
        expect(page.locator("#rows tr")).to_have_count(550)
        page.tap("#sources > summary")
        page.tap("#changeCalendar")
        page.wait_for_url("**/index.html?calendar=v2")
        expect(page.locator("#number")).to_have_text("0")
        expect(page.locator("#blindDate a")).to_have_text("USDL-11-1277")
        page.tap("#hold")
        expect(page.locator("#number")).to_have_text("+57,000")
        page.locator("#hold").press("Enter")
        expect(page.locator("#number")).to_have_text("+104,000")
        visit("imprint")
        page.tap("#experiment > summary")
        assert page.locator("#matrix span").count()==42
        assert "32 kept" in page.text_content("#counts")
        page.locator("#pallet").press("ArrowUp")
        assert "33 kept" in page.text_content("#counts")
        page.locator("#pallet").press("ArrowDown")
        page.tap("#lessonSettings > summary")
        page.fill("#tolerance","4")
        page.get_by_role("button",name="Pay now").tap()
        page.get_by_role("button",name="Hold",exact=True).tap()
        assert "5 of 42" in page.inner_text("#space")
        assert "Net receipts +0 through +4" in page.inner_text("#space")
        assert "Add 4 units" in page.inner_text("#rule")
        assert page.locator("#matrix .out").count()==37
        page.get_by_role("button", name="Contradict answer 2").tap()
        assert "No supported policy" in page.inner_text("#conflict")
        assert page.is_hidden("#probe")
        page.tap("#undo")
        page.get_by_role("button", name="Use saved answers").tap()
        page.get_by_role("button", name="Price changed").tap()
        assert "REVIEW" in page.inner_text("#result")
        page.get_by_role("button", name="At limit", exact=True).tap()
        assert "CLEAR" in page.inner_text("#result")
        page.tap("#flip")
        assert "HOLD" in page.inner_text("#result")
        workflow = json.loads(page.text_content("#json"))
        assert workflow["schema"]=="workflow.v2" and workflow["tolerance"]==4
        assert workflow["policy"]=="three_way" and len(workflow["examples"])==2
        page.tap("#approve")
        page.tap("#send")
        page.wait_for_selector("#cohorts button")
        assert "net receipts +4" in page.inner_text("#source")
        assert json.loads(page.text_content("#json"))==workflow
        assert "net receipts +4" in page.inner_text("#workerCase")
        page.tap("#openWorker")
        stored = None
        for button, phase in (("kill", "lost"), ("retryChanged", "blocked"),
                              ("retryForeign", "denied"), ("retrySame", "deduplicated")):
            page.tap("#"+button)
            expect(page.locator("#ledger")).to_have_attribute("data-phase", phase)
            assert "Live Web Worker" in page.text_content("#execution")
            assert page.text_content("#writeCount")=="1 write"
            effects = json.loads(page.text_content("#effects"))
            if phase=="lost":
                stored = effects["stored"]
                assert stored["tenant"]==workflow["tenant"]
            assert effects["stored"]==stored
            assert (effects["lastAttempt"]==stored)==(phase in ("lost","deduplicated"))
        page.tap("#allowanceTest > summary")
        page.tap("#small")
        assert "42, so hold" in page.inner_text("#limits")
        visit("trial")
        page.tap("#experiment > summary")
        assert page.is_checked("#crashRace") and page.input_value("#arrival")=="simultaneous"
        page.tap("#raceSettings > summary")
        page.select_option("#arrival","B")
        page.check("#crashRace")
        ledger=page.locator("#reserveLedger")
        for selector, phase, count in [("race","reserved","32"),("retryWinner","replayed","32"),
                                      ("receiveMore","received","32"),("reconcile","reconciled","64")]:
            page.tap("#"+selector)
            expect(ledger).to_have_attribute("data-phase",phase)
            expect(ledger).to_have_attribute("data-winner","B")
            expect(ledger).to_have_attribute("data-reserved",count)
        page.tap("#holdout > summary")
        page.tap("#find")
        assert "south" in page.inner_text("#trace")
        before = page.inner_text("#summary")
        page.tap("#comparisonSettings > summary")
        page.fill("#hold","22")
        assert before != page.inner_text("#summary")
        page.tap("#guard")
        assert page.locator("#cohorts button.review").count()>0
        page.tap("#rollback")
        assert "rolled back" in page.inner_text("#summary")
        assert not page.is_checked("#guard")
        assert page.locator("#cohorts button.review").count()==0
        page.tap("#undoRollback")
        assert page.is_checked("#guard")
        page.tap("details:has(> #next) > summary")
        for expected in ["SQLite recorded", "dropped after commit", "Found CLEAR", "no second write"]:
            page.tap("#next")
            assert expected in page.inner_text("#log")
        page.tap("#isolate")
        assert "Denied" in page.inner_text("#log")
        visit("imprint")
        page.tap("#experiment > summary")
        assert "Pay the whole" not in page.inner_text("body")
        page.tap("#actions button:first-child")
        assert "All 42" in page.inner_text("#candidates")
        assert page.input_value("#arrived")=="95" and page.input_value("#bill")=="96"
        assert "$25" in page.inner_text("#money")
        page.tap("#actions button:first-child")
        page.tap("#hunt")
        assert "96 arrived − 1 returned" in page.inner_text("#witness")
        page.tap("#repair")
        assert "0 mismatches / 556,101" in page.inner_text("#tally")
        repaired=json.loads(page.text_content("#json"))
        page.tap("#approve")
        page.tap("#send")
        page.wait_for_selector("#diagnose")
        assert json.loads(page.text_content("#json"))==repaired
        page.tap("#diagnose")
        assert "south / h01" in page.inner_text("#failure")
        page.tap("#recheck")
        assert "8 fixed" in page.inner_text("#delta")
        # The only new evidence is the visitor's answer to each suggested bill.
        visit("imprint")
        page.tap("#experiment > summary")
        page.tap("#lessonSettings > summary")
        page.fill("#tolerance","4")
        for _ in range(2):
            page.tap("#actions button:first-child")
        assert "37 of 42" in page.inner_text("#why")
        for length,billed,answer in [(2,100,1),(3,101,2)]:
            page.tap("#actions button:last-child")
            assert page.input_value("#arrived")=="96"
            assert page.input_value("#bill")==str(billed)
            assert page.locator("#history > div").count()==length
            page.tap(f"#actions button:nth-child({answer})")
        assert "1 / 42" in page.inner_text("#survive")
        taught=json.loads(page.text_content("#json"))
        page.tap("#approve")
        page.tap("#send")
        page.wait_for_selector("#diagnose")
        page.tap("#diagnose")
        assert "identify this rule alone" in page.inner_text("#specificity")
        assert json.loads(page.text_content("#json"))==taught
        visit("tallam")
        page.tap("#moreTallam > summary")
        page.tap("#auditOrder")
        assert "16/24" in page.inner_text("#orderResult")
        assert "0/24" in page.inner_text("#orderResult")
        page.tap('[data-try="42"]')
        assert "Hint 2" in page.text_content("#stage")
        page.tap('[data-try="48"]')
        assert "56" in page.inner_text("#response")
        page.tap("#sources > summary")
        page.tap('[value="rates-5"]')
        assert "56" not in page.locator("#student").aria_snapshot()
        assert "Hint 2" in page.text_content("#stage")
        page.tap("#compare")
        assert page.locator("#results tr").count()==12
        assert page.locator("#results .changed").count()==2
        assert "3 → 5" in page.inner_text("#summary")
        visit("zaad")
        page.tap("#orderStudy > summary")
        assert "48 arrived" not in page.locator("#floor").aria_snapshot()
        assert page.is_disabled("#lock")
        page.tap('[data-rush="2"]')
        page.tap("#lock")
        assert "45 left" in page.inner_text("#bayLabels")
        assert "3 short" in page.inner_text("#bayLabels")
        assert "$300.98" in page.inner_text("#matched")
        page.tap("#moreZaad > summary")
        page.tap("#priceSignal")
        assert "$3.98 higher" in page.inner_text("#signalResult")
        assert "$6.00 lower" in page.inner_text("#signalResult")
        assert page.locator("#graph .edge").count()==6
        page.tap("#cashSwitch")
        assert page.locator("#graph .edge").count()==12
        assert "10 feasible plans" in page.text_content("#counts")
        assert page.locator("#ledger tr").count()==0
        page.tap('[data-cases="7"]')
        assert page.inner_text("#score")=="$300.98"
        page.tap("#reveal")
        assert page.locator("#ledger tr").count()==9
        assert not errors,errors
        print(width,"six interactive flows and Wasel passed",flush=True)
        page.close()
