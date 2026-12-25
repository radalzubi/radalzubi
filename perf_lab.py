#!/usr/bin/env python3
"""Compare a Git snapshot of the lab to one docs directory in headless Chromium.

    python perf_lab.py --out /tmp/lab-before.json
    python perf_lab.py /workspace/radalzubi/docs --out /tmp/lab-comparison.json
    python perf_lab.py /workspace/radalzubi/docs --current-only --width 390 --height 844

Needs Chromium and Python Playwright. The local server is plain HTTP without compression.
Fresh isolated browser contexts discard HTTP caches, cookies and service workers per visit.
"""
from argparse import ArgumentParser
from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
from statistics import median
import subprocess
import tarfile
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def archive(repo, revision, folder):
    sha = git(repo, "rev-parse", "--verify", revision+"^{commit}").decode().strip()
    target = folder / "snapshot.tar"
    with target.open("wb") as out:
        subprocess.run(["git", "-C", str(repo), "archive", sha, "docs"], stdout=out, check=True)
    with tarfile.open(target) as source:
        source.extractall(folder, filter="data")
    return folder / "docs", sha


class Handler(SimpleHTTPRequestHandler):
    # Chrome requests favicon.ico on pages without an explicit icon.
    def do_GET(self):
        if self.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
        else:
            super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


@contextmanager
def serve(folder):
    assert (folder / "index.html").is_file() and (folder / "metropolis/index.html").is_file(), folder
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(folder))) as server:
        thread = Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()
            thread.join()


OBSERVER = """
(() => {
  const selector=SELECTOR_VALUE;
  const seen=window.__labTiming={};
  const isReady=node=>node && !['false','0','no'].includes(node.getAttribute('data-ready'));
  function collect(){
    if (!seen.marker) {
      const el=[...document.querySelectorAll(selector)].find(isReady);
      if(el) {
        seen.marker=performance.now();
        seen.markerNode=el.localName+(el.id?'#'+el.id:'');
      }
    }
    if (!seen.nonBelt) {
      const el=[...document.querySelectorAll('[data-ready]:not(#beltControl)')].find(isReady);
      if(el) {
        seen.nonBelt=performance.now();
        seen.nonBeltNode=el.localName+(el.id?'#'+el.id:'');
      }
    }
    if (!seen.skyline) {
      const el=document.querySelector('[data-sky][data-ready]');
      if(isReady(el)){
        seen.skyline=performance.now();
        seen.renderer=el.dataset.ready;
      }
    }
    if(!seen.model && document.getElementById('impact')?.textContent.trim() &&
       document.querySelector('#map path')){
      seen.model=performance.now();
    }
  }
  const observer=new MutationObserver(collect);
  observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-ready']});
  addEventListener('load',collect,{once:true});
})();
"""

READ = """
() => {
  const nav=performance.getEntriesByType('navigation')[0];
  const resources=[nav,...performance.getEntriesByType('resource')].filter(
      e=>e.name.startsWith(location.origin+'/'));
  const total=k=>resources.reduce((sum,r)=>sum+r[k],0);
  const m=window.__labTiming;
  return {
    fcp_ms:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
    load_ms:nav.loadEventEnd,
    dom_ms:nav.domContentLoadedEventEnd,
    ready_ms:m.marker??null, ready_node:m.markerNode??null,
    non_belt_ready_ms:m.nonBelt??null, non_belt_node:m.nonBeltNode??null,
    skyline_ready_ms:m.skyline??null, renderer:m.renderer??null,
    impact_and_map_ms:m.model??null,
    requests:resources.length,
    transfer_bytes:total('transferSize'), body_bytes:total('encodedBodySize'),
    assets:resources.map(r=>[new URL(r.name).pathname,r.encodedBodySize]),
  }
}
"""

METRICS = ("fcp_ms", "load_ms", "dom_ms", "ready_ms", "non_belt_ready_ms",
           "skyline_ready_ms", "impact_and_map_ms", "requests", "transfer_bytes", "body_bytes")


def one(browser, root, route, opts):
    context = browser.new_context(viewport={"width":opts.width,"height":opts.height},
                                  service_workers="block",device_scale_factor=1)
    try:
        page=context.new_page()
        page.set_default_timeout(opts.timeout)
        page.add_init_script(script=OBSERVER.replace("SELECTOR_VALUE",json.dumps(opts.selector)))
        failures=[]
        page.on("pageerror",lambda error:failures.append(str(error)))
        page.on("response",lambda res:failures.append(f"{res.status} {res.url}") if res.status>=400 else None)
        page.on("requestfailed",lambda req:failures.append(f"{req.failure} {req.url}"))
        page.goto(root+route,wait_until="load")
        page.wait_for_function("performance.getEntriesByName('first-contentful-paint').length>0")
        if route.startswith("/metropolis"):
            page.wait_for_function("!!window.__labTiming.model")
        if page.locator("[data-sky]").count():
            page.wait_for_function("!!window.__labTiming.skyline")
        page.wait_for_timeout(opts.settle_ms)
        data=page.evaluate(READ)
        if failures:
            raise RuntimeError(failures)
        return data
    finally:
        context.close()


def summarize(rows):
    def stats(k):
        vals=[r[k] for r in rows if r[k] is not None]
        if not vals:
            return None
        return {name:round(fn(vals),2) for name,fn in (("median",median),("min",min),("max",max))} | {"count":len(vals)}
    return {k:stats(k) for k in METRICS}


def run(opts):
    started=datetime.now(timezone.utc).isoformat()
    with TemporaryDirectory(prefix="rad-lab-perf-",dir="/tmp") as d, ExitStack() as stack:
        docs={}
        if not opts.current_only:
            folder,sha=archive(opts.repo,opts.before,Path(d))
            docs["before"]=folder
        else:
            sha=None
        if opts.docs:
            # Freeze the working copy so concurrent docs builds cannot mix revisions.
            docs["after"]=Path(d)/"current"
            shutil.copytree(opts.docs.resolve(),docs["after"])
        urls={k:stack.enter_context(serve(f)) for k,f in docs.items()}
        pw=stack.enter_context(sync_playwright())
        browser=pw.chromium.launch(executable_path=opts.chrome,headless=True)
        stack.callback(browser.close)
        report={"utc":started,"before":sha,"after":str(opts.docs) if opts.docs else None,
                "browser":browser.version,"viewport":[opts.width,opts.height],"warmups":opts.warmups,
                "runs":opts.runs,"settle_ms":opts.settle_ms,"selector":opts.selector,
                "measurement":"Chromium Performance API, fresh context per visit, local uncompressed HTTP, no cache or service worker. All times ms since navigation. transferSize includes synthetic header overhead. Readiness markers record DOM mutation timing, not frame presentation.",
                "results":{}}
        for route in ["/index.html","/metropolis/index.html"]:
            visits={k:[] for k in docs}
            for i in range(-opts.warmups, opts.runs):
                order=list(docs)
                if i%2: order.reverse()
                for k in order:
                    result=one(browser,urls[k],route,opts)
                    if i>=0:
                        visits[k].append(result)
                        print(route,k,i+1,"FCP/load/marker/skyline/model",*(result[m] for m in
                              ["fcp_ms","load_ms","ready_ms","skyline_ready_ms","impact_and_map_ms"]),flush=True)
            for k,rows in visits.items():
                stats=summarize(rows)
                paths={p for sample in rows for p,_ in sample["assets"]}
                checksums={p:sha256((docs[k]/p.lstrip("/")).read_bytes()).hexdigest()
                           for p in sorted(paths) if (docs[k]/p.lstrip("/")).is_file()}
                report["results"].setdefault(route,{})[k]={"stats":stats,"asset_sha256":checksums,"samples":rows}
                print(route,k,"medians",json.dumps({m:s["median"] if s else None for m,s in stats.items()}),flush=True)
        if opts.out:
            opts.out.write_text(json.dumps(report,indent=2)+"\n")
        return report


if __name__=="__main__":
    p=ArgumentParser(description=__doc__)
    p.add_argument("docs",nargs="?",type=Path)
    p.add_argument("--repo",type=Path,default=Path(__file__).resolve().parent)
    p.add_argument("--before",default="c364a60")
    p.add_argument("--current-only",action="store_true")
    p.add_argument("--out",type=Path)
    p.add_argument("--width",type=int,default=1440)
    p.add_argument("--height",type=int,default=900)
    p.add_argument("--warmups",type=int,default=1)
    p.add_argument("--runs",type=int,default=5)
    p.add_argument("--timeout",type=int,default=60000)
    p.add_argument("--settle-ms",type=int,default=1250)
    p.add_argument("--selector",default="[data-ready]")
    p.add_argument("--chrome",default=shutil.which("chromium"))
    options=p.parse_args()
    if options.runs<1 or options.warmups<0 or (options.current_only and not options.docs):
        p.error("Supply at least one run and a docs directory for --current-only")
    run(options)
