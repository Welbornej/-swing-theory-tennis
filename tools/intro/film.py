import sys,time,os
from base import *
from playwright.sync_api import sync_playwright
import shots
want=sys.argv[1:];L=[q for q in shots.S if (not want or any(q[0].startswith(w) for w in want)) and not os.path.exists(f'raw/{q[0]}.mp4')]
def pipe(f,w,h):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','13','-vf',f'scale=810:1755:flags=lanczos,crop={w//2*2}:{h//2*2}:0:0','-pix_fmt','yuv420p',f],stdin=subprocess.PIPE)
if __name__=='__main__':
    with sync_playwright() as p:
        b,g,e=open_page(p);g.evaluate("async()=>{window.__held=true;await World.need(['chip','lobbo','nova','ace','hana','dasi']);await new Promise(r=>setTimeout(r,400))}");g.add_script_tag(content=open('crew.js').read());last=None
        for n,pl,secs,js in L:
            t0=time.time();
            if pl!=last:g.evaluate("a=>Crew.place(...a)",pl);last=pl
            g.evaluate("js=>{window.__shot=new Function('t','u','const{S,sm,L,mix,go,cam,walk,SP,stare,spin,draw,shot,head,nm}=Crew;'+js)}",js);N=round(secs*30);ff=None
            try:
                for i in range(N):
                    u=base64.b64decode(g.evaluate("([t,u])=>__shot(t,u)",[i/30,i/(N-1)]))
                    if ff is None:ff=pipe(f'raw/tmp_{n}.mp4',810,1755)
                    ff.stdin.write(u)
                ff.stdin.close();ff.wait();os.rename(f'raw/tmp_{n}.mp4',f'raw/{n}.mp4');print(n,N,'frames',round(time.time()-t0),'s',e[:1],flush=True)
            except Exception as x:print(n,'FAILED',str(x)[:200],flush=True);last=None
        b.close()
