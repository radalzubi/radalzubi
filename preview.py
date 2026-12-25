"""Capture the actual public homepage above the fold. No external images."""
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='docs'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=b.new_page(viewport={'width':1600,'height':840},device_scale_factor=0.75,reduced_motion='reduce')
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('.products article').last.wait_for()
    page.screenshot(path='docs/lab-preview.png')
server.shutdown()
