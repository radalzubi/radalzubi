"""Exercise Tallam’s public course demo with an empty browser context. Capture only the page viewport."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import shutil
import subprocess as sp
import sys
from threading import Thread
from time import monotonic, sleep
from playwright.sync_api import sync_playwright, expect
import stories


class LocalSite(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass


class Camera:
    def __init__(self, page, base):
        self.page=page
        self.page.set_default_timeout(6500)
        self.base=base
        self.pos=(270,220)
        self.errors=[]
        self.log=[]
        self.page.on('pageerror',lambda e:self.errors.append(str(e)))
        self.page.add_init_script(path='qa/pointer.js')
        self.page.context.route('**/*',lambda route:route.continue_() if route.request.url.startswith((base,'https://www.tallamlms.com/')) else route.abort())

    def frame(self):
        # Calibrate the exact content rectangle before loading the demo; never capture OS chrome.
        self.page.bring_to_front()
        self.page.evaluate("document.documentElement.style.background=document.body.style.background='rgb(27,211,173)'")
        for attempt in range(5):
            sleep(.52)
            pix=sp.check_output(['ffmpeg','-loglevel','error','-f','x11grab','-video_size','2520x1600','-i',os.environ['DISPLAY'],'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
            rows=[pix[y*2520*3:(y+1)*2520*3] for y in range(1600)]
            color=rows[490][3000:3003]
            print('Calibrating frame',attempt,tuple(color))
            if any(abs(a-b)>8 for a,b in zip(color,[27,211,173])):continue
            key=color*90
            active=[y for y,row in enumerate(rows) if key in row]
            if len(active)>810:break
        else:
            raise RuntimeError('No clean content viewport')
        top=active[0]
        mid=rows[active[len(active)//2]]
        left=mid.index(key)//3
        right=mid.rindex(key)//3+90
        height=active[-1]-top+1
        width=right-left
        iw,ih=self.page.evaluate('[innerWidth,innerHeight]')
        print("window",left,top,width,height,"CSS",iw,ih)
        assert width>=1440 and height>=810
        cw=min(width, height*16//9)//16*16
        ch=cw*9//16
        self.w,self.h=iw,min(ih, ch*ih/height)
        self.region=(left+(width-cw)//2,top,cw,ch)

    def goto(self,path):
        self.page.goto(self.base+path,wait_until='load')
        self.page.evaluate("document.fonts.ready")
        self.page.mouse.move(*self.pos)
        assert self.page.evaluate("document.visibilityState") == "visible"

    def start(self,project):
        self.project=project
        left,top,w,h=self.region
        self.ff=sp.Popen(['ffmpeg','-nostdin','-loglevel','error','-y','-f','x11grab',
            '-framerate','30','-draw_mouse','0','-video_size',f'{w}x{h}',
            '-i',f'{os.environ["DISPLAY"]}+{left},{top}',
            '-an','-vf','scale=1920:1080:flags=lanczos,format=yuv420p,fps=30',
            '-t','42','-c:v','libx264','-threads','2','-preset','veryfast','-crf','15',
            '-movflags','+faststart','-progress','pipe:1','-stats_period','0.10',f'captures/{project}.mp4'],
            stdout=sp.PIPE,text=True)
        line=self.ff.stdout.readline()
        assert line.startswith('frame='),line
        Thread(target=self.ff.stdout.read,daemon=True).start()
        self.start_time=monotonic()
        self.mark('First frame')

    def end(self):
        assert self.ff.wait(timeout=60)==0
        assert not self.errors, self.errors
        assert self.log[-1][0]<41.85
        Path(f'captures/{self.project}.json').write_text(json.dumps(self.log,indent=2))

    def now(self):
        return monotonic()-self.start_time

    def mark(self,action):
        event=[round(self.now(),2),action]
        print(event)
        self.log.append(event)

    def at(self,t):
        if self.now()<t:
            self.page.wait_for_timeout(int(1000*(t-self.now())))

    def loc(self,target):
        return self.page.locator(target).first if isinstance(target,str) else target

    def check(self,target,text):
        expect(self.loc(target)).to_contain_text(text)
        self.mark(text)

    def glide(self,point,duration):
        x,y=self.pos
        dx,dy=point[0]-x,point[1]-y
        start=monotonic()
        while True:
            t=min(1,(monotonic()-start)/duration)
            f=t*t*(3-2*t)
            curl=math.sin(math.pi*f)*min(28,math.hypot(dx,dy)*.10)
            self.page.mouse.move(x+dx*f,y+dy*f+curl)
            if t>=1:break
            sleep(.014)
        self.pos=point

    def scroll(self,t,target,top=.16,secs=1.08):
        self.at(t)
        self.loc(target).evaluate("""(node,args)=>new Promise(done=>{
          const [y,ms]=args, initial=scrollY, start=performance.now();
          const dest=Math.min(document.documentElement.scrollHeight-innerHeight,
                  Math.max(0,initial+node.getBoundingClientRect().top-y));
          function tick(now) {
            const t=Math.max(0,Math.min(1,(now-start)/ms));
            scrollTo(0,initial+(dest-initial)*t*t*(3-2*t));
            if(t===1)done();else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        })""",[self.h*top,secs*1000])
        self.mark('Scroll '+str(target))

    def focus(self,t,target,off=(.50,.53),secs=.75):
        self.at(t)
        el=self.loc(target)
        el.wait_for(state='visible')
        def spot():
            b=el.bounding_box()
            return (b['x']+off[0]*b['width'],b['y']+off[1]*b['height'])
        point=spot()
        if point[1]<10 or point[1]>self.h-15:
            self.scroll(0,target,.33,.66)
            point=spot()
        self.glide(point,secs)
        self.mark('Point '+str(target))
        return el

    def click(self,t,target):
        el=self.focus(t,target)
        el.click()
        self.mark('Click '+str(target))

    def select(self,t,target,value):
        el=self.focus(t,target)
        el.focus()
        el.select_option(value)
        self.mark('Selected '+str(value))

    def drag(self,t,target,extent):
        el=self.focus(t,target,off=(.5,.65))
        x,y=self.pos
        self.page.mouse.down()
        self.glide((x,y-extent*el.bounding_box()['height']),1.04)
        self.page.mouse.up()
        self.mark('Drag '+target)


def main(project):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(LocalSite,directory='docs')) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),headless=False,
                args=['--force-device-scale-factor=1.25','--window-position=0,0','--window-size=1536,997',
                      '--no-first-run','--disable-background-networking','--hide-scrollbars'])
            ctx=browser.new_context(no_viewport=True,locale='en-US',timezone_id='America/New_York')
            p=ctx.new_page()
            cam=Camera(p,'https://tallamlms.com/')
            cam.frame()
            getattr(stories,project)(cam)
            cam.end()
        except Exception:
            if 'p' in locals(): p.screenshot(path='captures/failure.png')
            if 'cam' in locals() and hasattr(cam,'ff') and cam.ff.poll() is None: cam.ff.terminate()
            raise
        finally:
            server.shutdown()
            if 'browser' in locals():browser.close()


if __name__=='__main__':
    main(sys.argv[1])
