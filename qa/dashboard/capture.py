"""Timed smoke tests of synthetic examples on a dedicated CI display."""
import base64
import math
import os
import re
import shutil
import subprocess
import time
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

DEMO = os.environ["DEMO"]
SCREEN = (2400, 1450)
W, H = 1536, 864
BASE = {"agri": "http://127.0.0.1:8501", "workspace": "http://127.0.0.1:3499",
        "zaad": "http://127.0.0.1:3000"}[DEMO]

# Only the pointer is drawn. All product content is rendered by the application.
POINTER = """
if (window === window.top) {
  const cursor = document.createElement('div');
  cursor.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;left:-2px;top:-2px;filter:drop-shadow(0 2px 2px #14283d66)';
  cursor.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2 L19 15 L11 15 L7 23 Z" stroke-linejoin="round" fill="#162237" stroke="white" stroke-width="1.75"/></svg>';
  addEventListener('pointermove', e => {
    if (!cursor.isConnected && document.body) document.body.append(cursor);
    cursor.style.transform = 'translate('+e.clientX+'px,'+e.clientY+'px)';
  }, true);
  addEventListener('pointerdown', e => {
    const ring = document.createElement('div');
    ring.style.cssText = 'position:fixed;z-index:2147483645;pointer-events:none;border:2px solid #00a6b9;background:#3adade35;width:42px;height:42px;box-sizing:border-box;border-radius:100%';
    ring.style.left=(e.clientX-21)+'px'; ring.style.top=(e.clientY-21)+'px';
    document.body.append(ring);
    ring.animate([{transform:'scale(.28)',opacity:1},{transform:'scale(1.35)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>ring.remove();
  }, true);
}
"""


def bounds(page):
    # Detect browser chrome on the empty display BEFORE navigating to an app.
    page.bring_to_front()
    page.set_content('<!doctype html><body style="margin:0;height:100vh;background:#ff00ff"></body>')
    page.wait_for_timeout(2000)
    x, y = SCREEN
    rgb = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-f', 'x11grab', '-draw_mouse', '0',
        '-video_size', f'{x}x{y}', '-i', os.environ['DISPLAY'], '-frames:v',
        '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    def probe(points):
        return [p for p,offset in enumerate(points)
                if rgb[offset]>190 and rgb[offset+1]<60 and rgb[offset+2]>190]
    rows = probe(range(3*(x//2), len(rgb), x*3))
    cols = probe(range(3*x*(y//2), 3*x*(y//2+1), 3))
    center = 3*(x*y//2+x//2)
    print("Display center", rgb[center:center+3].hex(), "rows", len(rows), "cols",len(cols), flush=True)
    top, bottom = min(rows), max(rows)+1
    left, right = min(cols), max(cols)+1
    width, height = (right-left)//2*2, (bottom-top)//2*2
    print("Viewport", width, height, left, top, flush=True)
    assert width >= 1440 and abs(width/height - 16/9) < .015
    return [f'{width}x{height}', f"{os.environ['DISPLAY']}+{left},{top}"]


def start_recorder(geometry):
    size, source = geometry
    return subprocess.Popen([
        "ffmpeg", "-v", "error", "-nostdin", "-y", "-f", "x11grab",
        "-draw_mouse", "0", "-framerate", "30", "-video_size", size, "-i", source,
        "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", "-an", "-r", "30",
        "-frames:v", "1260", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "14",
        "-movflags", "+faststart", f"recording/{DEMO}.mp4"])


class Walk:
    def __init__(self, p):
        self.p = p
        self.xy = (1130, 555)
        p.mouse.move(*self.xy)

    def wait(self, seconds):
        delay = self.start + seconds - time.monotonic()
        if delay > 0:
            self.p.wait_for_timeout(delay * 1000)

    def center(self, item, block='center'):
        item.evaluate("(el,b)=>el.scrollIntoView({behavior:'smooth',block:b})", block)
        self.p.wait_for_timeout(820)

    def goto(self, t, item, click=False, x=.5, y=.5, duration=.92):
        self.wait(t)
        loc = self.p.locator(item).first if isinstance(item, str) else item
        loc.wait_for(state='visible', timeout=5000)
        def target():
            b = loc.bounding_box()
            return (b['x'] + b['width']*x, b['y'] + b['height']*y)
        u, v = target()
        if not (2 < u < W-2 and 3 < v < H-3):
            self.center(loc)
            u, v = target()
        a, b = self.xy
        bend = min(44, .065*math.hypot(u-a, v-b))
        start = time.monotonic()
        while True:
            elapsed = (time.monotonic() - start)/duration
            if elapsed >= 1:
                break
            q = (1-math.cos(math.pi*elapsed))/2
            self.p.mouse.move(a+(u-a)*q, b+(v-b)*q-bend*math.sin(q*math.pi))
            time.sleep(.017)
        self.p.mouse.move(u, v)
        self.xy = u, v
        if click:
            self.p.wait_for_timeout(100)
            self.p.mouse.down()
            self.p.wait_for_timeout(95)
            self.p.mouse.up()
            print("Click", round(time.monotonic()-self.start, 2), round(u), round(v), flush=True)


def workspace(w):
    p, go = w.p, w.goto
    go(.8, ".metric.revenue", x=.67)
    go(3.0, ".funnel div", y=.7)
    go(5.3, ".funnel-profit", duration=1.65)
    go(8.9, 'nav a[href="/deals"]', True)
    go(11, '.page', x=.67, y=.35)
    go(12.65, 'nav a[href="/opportunities"]', True)
    go(14.65, '.opportunity-economics', x=.3)
    go(17, 'nav a[href="/analytics"]', True)
    form = p.locator('.economics')
    form.wait_for()
    w.wait(19.15)
    w.center(form)
    go(20.3, 'input[name="impressions"]', x=.7)
    go(22, 'input[name="conversion"]')
    go(23.8, 'input[name="commission"]')
    go(25.55, '.economics-form button', True)
    result = p.locator('.economics-result')
    expect(result).to_contain_text('185.70')
    w.center(form)
    go(28, '.economics-result .positive', x=.9)
    go(30.7, 'input[name="cpc"]', True)
    p.keyboard.press("Control+a")
    p.keyboard.type('0.15', delay=180)
    go(33.6, '.economics-form button', True)
    expect(result.locator('.negative')).to_contain_text('84.30')
    go(35.9, '.economics-result .negative', x=.93, y=.8)
    go(38.8, '.economics-result > div:nth-child(3)', x=.7, y=.7)


def agri(w):
    p, go = w.p, w.goto
    def module(name):
        return p.locator('[data-testid="stSidebar"]').get_by_text(name, exact=True).first
    go(.85, '.kpi-card', x=.76)
    go(3.2, '.kpi-grid', x=.68)
    go(5.8, '.action-card', x=.69, y=.35)
    crop = p.locator('[data-testid="stMultiSelect"]').nth(1)
    go(8.15, crop, True, y=.71)
    p.keyboard.type("Tomato", delay=135)
    choice = p.get_by_role("option", name=re.compile("Tomato", re.I)).first
    if choice.is_visible():
        go(10.35, choice, True, duration=.59)
    else:
        p.keyboard.press("Enter")
    p.keyboard.press("Escape")
    expect(crop).to_contain_text(re.compile("Tomato", re.I))
    go(12.3, '.action-card', x=.6)
    focus = p.get_by_role("button", name="Focus", exact=True).first
    go(14.6, focus, True, duration=.62)
    go(17.85, module("Planning"), True)
    detail = p.locator(".detail-card").first
    detail.wait_for()
    w.wait(20.05)
    w.center(detail)
    print('Focused on', detail.locator('.panel-title').first.inner_text())
    go(21.1, detail, x=.33, y=.32)
    go(23.6, detail, x=.68, y=.72)
    go(26.85, module("Demand"), True)
    chart = p.locator(".vega-embed canvas, [data-testid='stVegaLiteChart'] canvas, .vega-embed svg").first
    chart.wait_for()
    w.wait(29)
    w.center(chart)
    go(30, chart, x=.28)
    go(31.75, chart, x=.71, duration=1.6)
    go(33.9, module("Operations"), True)
    memo = p.locator("textarea").first
    memo.wait_for()
    w.wait(36.0)
    w.center(memo)
    go(37.25, memo, x=.72, y=.44)
    go(39.4, '.briefing-card', x=.32, y=.68)


def zaad(w):
    p, go = w.p, w.goto
    for t, kind, frac in ((.6,'supplier',.14),(3.25,'dc',.53),(6.0,'branch',.86)):
        loc = p.locator('.tn.kind-'+kind).first
        if loc.is_visible():
            go(t, loc, x=.6)
        else:
            go(t, '.twin-canvas', x=frac)
    choices = ['.twin-area', '.tn.exception:not(.group)', '.tn:not(.group)']
    go(9, next(s for s in choices if p.locator(s).first.is_visible()), True)
    p.locator('.twin-panel.open').wait_for()
    go(11.8, '.twin-panel', x=.79, y=.28)
    go(14.15, '.twin-panel', x=.43, y=.68)
    nav = p.locator('a[href="/insights"]:visible').first
    if nav.is_visible():
        go(16.85, nav, True)
    else:
        w.wait(18)
        p.goto(BASE+'/insights')
    go(20.1, '.ins-grid .ins-card', x=.35, y=.42)
    go(22, '.ins-grid .ins-card', x=.78, y=.44)
    def tab(name):
        return p.get_by_role("tab", name=re.compile(name, re.I)).first
    go(23.9, tab("Demand"), True)
    periods = p.locator('.ins-chips[aria-label="Periods"]')
    periods.wait_for()
    go(26.25, '.ins-grid .ins-card', x=.27, y=.43)
    go(28.45, '.ins-grid .ins-card', x=.75, y=.43, duration=1.7)
    go(31.8, tab("Inventory"), True)
    expect(tab("Inventory")).to_have_attribute('aria-selected','true')
    go(34.2, '.ins-grid .ins-card', x=.3, y=.44)
    go(36.1, '.ins-grid .ins-card', x=.73, y=.43, duration=1.3)
    cards = p.locator('.ins-grid .ins-card')
    if cards.count() > 2:
        w.wait(38.45)
        w.center(cards.nth(2))
        go(39.45, cards.nth(2), x=.37, y=.35)


def prepare(p):
    if DEMO == "workspace":
        response = p.goto(BASE+'/overview')
        print("Overview status", response.status, flush=True)
        assert response.ok
        p.locator('.funnel-profit').wait_for()
        expect(p.locator('.sidebar-foot')).to_contain_text("Demo mode")
    elif DEMO == "agri":
        p.goto(BASE)
        p.locator('.kpi-grid').first.wait_for(timeout=40000)
        p.locator('.action-card').first.wait_for()
    else:
        try:
            seed = Path(os.environ['LOCAL_SEED_PATH']).read_text()
            token = re.search(r'(?m)^\s*token\s+(\S+)', seed)[1]
            p.goto(BASE+'/get-started?mode=key')
            p.locator('input[inputmode="numeric"]').first.fill(token)
            p.locator('button[type=submit]').first.click()
            p.wait_for_url('**/welcome**')
        except Exception:
            raise RuntimeError('Unable to enter the temporary demo workspace') from None
        p.goto(BASE+'/network')
        p.locator('.tn').first.wait_for(timeout=25000)
    p.wait_for_timeout(1700)
    assert not p.locator('input[type=password]:visible, input[inputmode=numeric]:visible').count()


def run(pw):
    browser = pw.chromium.launch(
        executable_path=shutil.which("google-chrome"), headless=False,
        args=["--window-position=0,0", "--disable-gpu", "--force-color-profile=srgb", "--force-device-scale-factor=1.25", "--disable-dev-shm-usage"])
    settings = {}
    if DEMO == "workspace":
        login = os.environ["DASHBOARD_USER"] + ":" + os.environ["DASHBOARD_PASSWORD"]
        settings['extra_http_headers'] = {"Authorization":"Basic "+base64.b64encode(login.encode()).decode()}
    context = browser.new_context(viewport={"width":W,"height":H}, device_scale_factor=1.25,
                                  locale="en-US", timezone_id="UTC", **settings)
    context.route("**/*", lambda route: route.continue_() if
                  urlsplit(route.request.url).hostname=="127.0.0.1" and
                  (DEMO != "workspace" or route.request.url.startswith(BASE+"/")) else route.abort())
    context.add_init_script(POINTER)
    p = context.new_page()
    p.set_default_timeout(11500)
    geometry = bounds(p)
    prepare(p)
    w = Walk(p)
    recorder = start_recorder(geometry)
    w.start = time.monotonic()
    try:
        {"workspace": workspace, "agri": agri, "zaad": zaad}[DEMO](w)
        print("Verified last view at", round(time.monotonic()-w.start, 2), flush=True)
        assert time.monotonic()-w.start < 42
        assert recorder.wait(timeout=20) == 0
    finally:
        if recorder.poll() is None:
            recorder.terminate()
            recorder.wait()
        browser.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        run(pw)
