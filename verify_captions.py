"""Exercise the served caption editor in Chrome, including offline file import."""
import os
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


FILMS = Path(__file__).resolve().parent / "docs" / "previews"
BASE = os.getenv("URL", "http://127.0.0.1:8235/")


def download(page, fmt):
    page.select_option("#format", fmt)
    with page.expect_download() as saved:
        page.click("#export")
    file = saved.value
    assert file.suggested_filename.endswith("." + fmt), file.suggested_filename
    return file.path().read_text(encoding="utf-8")


def check_editor(page, touch):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(urljoin(BASE, "cut/index.html"))
    cues = (FILMS / "tallam.vtt").read_text(encoding="utf-8").rstrip().split("\n\n")[1:]
    rows = page.locator("#list button")
    words = page.locator("#words")
    expect(rows).to_have_count(len(cues))
    expect(page.locator("#waveTitle")).to_have_text("Waveform", timeout=30000)
    expect(page.locator("#wave")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    # Wait for an actual decoded frame at cue two, not just an updated clock.
    rows.nth(1).tap() if touch else rows.nth(1).press("Enter")
    original = cues[1].split("\n", 1)[1]
    expect(words).to_have_value(original)
    page.wait_for_function("""() => {
        const v = document.querySelector('#media');
        return !v.seeking && v.readyState >= 2 && Math.abs(v.currentTime - 2.530) < 0.05;
    }""")
    edited = "Read <carefully> & compare.\nقارن الدليلين."
    words.fill(edited)
    page.click("#undo")
    expect(words).to_have_value(original)
    page.click("#redo")
    expect(words).to_have_value(edited)
    page.click("#join")
    expect(rows).to_have_count(len(cues) - 1)
    expect(words).to_have_value(edited + "\n" + cues[2].split("\n", 1)[1])
    page.click("#undo")
    expect(rows).to_have_count(len(cues))
    expect(words).to_have_value(edited)

    for field, value in [("#in", "2.625"), ("#out", "5.750")]:
        page.locator(field).fill(value)
        page.locator(field).blur()
    cues[1] = "00:00:02.625 --> 00:00:05.750\nRead &lt;carefully&gt; &amp; compare.\nقارن الدليلين."
    assert download(page, "vtt") == "WEBVTT\n\n" + "\n\n".join(cues) + "\n"
    srt = []
    for number, cue in enumerate(cues, 1):
        timing, text = cue.split("\n", 1)
        srt.append(f"{number}\n{timing.replace('.', ',')}\n{text}")
    assert download(page, "srt") == "\n\n".join(srt) + "\n"

    # A second video and subtitle file must work together without a server.
    page.context.set_offline(True)
    requests = []
    page.on("request", lambda req: requests.append(req.url) if req.url.startswith(("http:", "https:")) else None)
    with page.expect_file_chooser() as opened:
        page.click("#open")
    local = FILMS / "workspace.vtt"
    opened.value.set_files([local.with_suffix(".mp4"), local])
    page.wait_for_function("""() => {
        const v = document.querySelector('#media');
        return v.currentSrc.startsWith('blob:') && v.videoWidth > 0;
    }""")
    source = local.read_text(encoding="utf-8")
    expect(words).to_have_value(source.split("\n\n")[1].split("\n", 1)[1])
    expect(page.locator("#undo")).to_be_disabled()
    assert download(page, "vtt") == source
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not requests, requests
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
        for width in (320, 1440):
            touch = width == 320
            page = browser.new_page(viewport={"width": width, "height": 850}, has_touch=touch)
            check_editor(page, touch)
            page.close()
            print(width, "caption edits, seek, exports and offline import passed", flush=True)
        page=browser.new_page()
        page.route("**/media/*.mp4*", lambda route: route.abort())
        page.goto(urljoin(BASE, "cut/index.html?film=hindsight"))
        expect(page.locator("#waiting")).to_contain_text("Preview unavailable")
        assert page.locator("#list button").count() > 1
        page.locator("#words").fill("Still editable offline")
        assert "Still editable offline" in download(page, "vtt")
        page.close()
        print("Missing media still permits editing and export", flush=True)
        browser.close()
