# pictures of the real characters in the real courts, for the social pages
import base64,sys,json
from playwright.sync_api import sync_playwright
W,H,S=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3]);JOBS=json.loads(sys.argv[4])   # [name,you,opp,court,shoot]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=S,service_workers='block');p=c.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:200]));p.route('**/api/**',lambda r:r.abort())
    p.goto('http://127.0.0.1:8801/index.html');p.wait_for_function('()=>window.__roo&&window.World?.ready',timeout=120000)
    p.evaluate("async()=>{window.requestAnimationFrame=()=>0;await World.need(['chip','lobbo','nova','ace','hana','dasi']);await new Promise(r=>setTimeout(r,800))}")
    for n,y,o,v,sh in JOBS:
        u=p.evaluate('''async([W,H,S,y,o,v,sh])=>{World.fit(W,H);World.set(v,'day');World.who(y);World.rival(o);await new Promise(r=>setTimeout(r,500));Art.venue?.(v);
          const gl=World.ren().domElement;for(let i=0;i<14;i++)World.draw({view:'home',shoot:sh,st:2.2+i*.03,cheer:.6,still:false,ball:null},3+i*.03,.03);return[gl.toDataURL('image/jpeg',.95),gl.width,gl.height,World.SHOTS]}''',[W,H,S,y,o,v,sh])
        open(f'/home/claude/art/{n}.jpg','wb').write(base64.b64decode(u[0].split(',')[1]));print(n,u[1:],flush=True)
    b.close()
