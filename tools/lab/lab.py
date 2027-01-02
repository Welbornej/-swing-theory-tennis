import http.server,threading,functools,time,json,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='app/www'));threading.Thread(target=s.serve_forever,daemon=True).start()
FAKE="window.Native={buzz(){},share:async()=>{},store:{state:async()=>({owned:false,until:9e9}),buy:async()=>({}),restore:async()=>({}),review:async()=>{},changed(){}}};localStorage.promos=JSON.stringify(['%s']);"
with sync_playwright() as p:
    b=p.webkit.launch();print('engine',b.version)
    for n in ('night','clay','world','six','rocket'):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);c.add_init_script(FAKE%n);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto(f'http://127.0.0.1:{s.server_address[1]}/',wait_until='commit')
        t=time.time();k=0
        while time.time()-t<45:
            on=g.evaluate("typeof Intro==='undefined'||Intro.on")
            if g.evaluate("!!document.querySelector('#intro .film>*')") and k<8:g.screenshot(path=f'out/{n}-{k}.png');k+=1
            if not on:break
            time.sleep(.3)
        print(n,g.evaluate("JSON.stringify(Intro.note)+' decoder='+!!window.VideoDecoder+' sound='+Snd.awake"),er[:3],flush=True);c.close()
    b.close()
