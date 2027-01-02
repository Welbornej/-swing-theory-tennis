import http.server,threading,functools,base64,subprocess
ROOT='/home/claude/film/pub'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_POST(s):s.send_response(503);s.end_headers()
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
INIT='''(()=>{let q=[];const R=window.requestAnimationFrame.bind(window);window.__held=false;window.requestAnimationFrame=f=>window.__held?(q.push(f),q.length):R(f);window.__vt=0;window.__step=ms=>{__vt+=ms;const L=q.splice(0);for(const f of L)f(__vt)};localStorage.setItem('roosMe','');
localStorage.setItem('roos',JSON.stringify({taught:true,spun:1,coached:true,step:0,anon:1,wins:6,moved:9,stars:{lobbo:3,nova:3,chip:3,ace:3,hana:3,dasi:3},elo:{r:1100,f:.5,n:140},days:2,lvS:0,mute:true}))})();'''
ALL=['chip','lobbo','nova','ace','hana','dasi']
def open_page(p,w=450,h=975,s=2):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,is_mobile=True,has_touch=True,service_workers='block');c.add_init_script(INIT)
    g=c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.goto(f'http://127.0.0.1:{serve()}/',wait_until='domcontentloaded')
    g.wait_for_function('window.__roo&&window.World&&World.ready',timeout=180000);return b,g,errs
