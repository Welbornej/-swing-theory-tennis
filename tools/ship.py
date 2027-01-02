# builds the website (public/) and the app's copy of it (app/www/) from the game. usage: ship.py
import hashlib,json,os,re,shutil,subprocess,sys
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));G=B+'/game';D=B+'/.build/site'
subprocess.run([sys.executable,'-W','ignore',G+'/lab.py'],check=True,stdout=subprocess.DEVNULL);S=json.load(open(B+'/settings.json'));H=S['host']
def page(api,link,app):
    h=open(D+'/index.html').read()
    def sub(a,b,n=1):
        nonlocal h;assert a in h,a[:70];h=h.replace(a,b,n)
    sub('/*API*/null',json.dumps(api));sub("/*WEB*/'all'",json.dumps(S.get('web','all')));sub("/*IOS*/''",json.dumps(S.get('ios','')));sub("/*ANDROID*/''",json.dumps(S.get('android','')));h=re.sub(r"LINK=/\*LINK\*/'[^']*'",'LINK='+link,h,count=1)
    h=re.sub(r'<title>.*?</title>','<title>'+S['name']+'</title>',h,count=1);d='A free tennis game about picking the smart shot. Read your rival, aim at the green, and win the point.'
    extra=f'<meta name="description" content="{d}"><meta name="theme-color" content="#0f7f93"><link rel="icon" href="icon/icon-32.png" type="image/png"><link rel="apple-touch-icon" href="icon/icon-180.png">'
    if app:extra+='<script src="native.js"></script>'
    else:extra+=f'<link rel="manifest" href="app.webmanifest"><meta property="og:title" content="{S["name"]}"><meta property="og:description" content="{d}"><meta property="og:image" content="{H}/icon/share.jpg"><meta property="og:url" content="{H}/"><meta name="twitter:card" content="summary_large_image">'
    h=re.sub(r'<meta name="claude:search"[^>]*>',lambda m:extra,h,count=1)
    if not app:h=h.replace('</body>',"<script>if('serviceWorker'in navigator){const t=setInterval(()=>{if(!window.__roo?.P3())return;clearInterval(t);setTimeout(()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}),12000)},1000)}</script></body>",1) if '</body>' in h else h+"<script>if('serviceWorker'in navigator){const t=setInterval(()=>{if(!window.__roo?.P3())return;clearInterval(t);setTimeout(()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}),12000)},1000)}</script>"
    assert 'claude.ai' not in h.replace('inside Claude','') ,re.findall(r'.{40}claude\.ai.{20}',h)[:3];return h
def fill(o,api,link,app):
    shutil.rmtree(o,ignore_errors=True);shutil.copytree(D,o);open(o+'/index.html','w').write(page(api,link,app));shutil.copytree(B+'/site/icon',o+'/icon',ignore=shutil.ignore_patterns('icon-1024*'))
    for f in('privacy.html','help.html','plain.css'):open(o+'/'+f,'w').write(open(B+'/site/'+f).read().replace("/*API*/''",json.dumps(api)))
o=B+'/public';fill(o,'',"location.origin+'/'",False);shutil.copy(B+'/site/stats.html',o)
# the 3D engine gets a new file name whenever it changes. A phone that kept the last version would otherwise open the new page with the old engine
W='world-'+hashlib.sha256(open(o+'/world.js','rb').read()).hexdigest()[:8]+'.js';shutil.copy(o+'/world.js',o+'/'+W);h=open(o+'/index.html').read()
for a in('href="world.js"',"s.src='world.js'"):assert h.count(a)==1,a;h=h.replace(a,a.replace('world.js',W))
open(o+'/index.html','w').write(h)
json.dump({'name':S['name'],'short_name':S['short'],'id':'/','start_url':'/','display':'standalone','orientation':'portrait','background_color':'#0f7f93','theme_color':'#0f7f93','categories':['games','sports'],'icons':[{'src':f'icon/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in(192,512)]},open(o+'/app.webmanifest','w'))
F=sorted(os.path.relpath(os.path.join(r,f),o) for r,_,fs in os.walk(o) for f in fs);keep=[f for f in F if f not in('index.html','stats.html','world.js') and not f.startswith(('icon/share','m-','c-','v-'))]
v=hashlib.sha256(b''.join(open(o+'/'+f,'rb').read() for f in F)).hexdigest()[:10];open(o+'/sw.js','w').write(open(B+'/site/sw.js').read().replace('/*V*/',v).replace('/*LIST*/[]',json.dumps(['/']+['/'+re.sub(r'\.html$','',f) for f in keep])))
open(o+'/_headers','w').write("/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/life/*\n  Cache-Control: public, max-age=3600\n/img/*\n  Cache-Control: public, max-age=3600\n/stats\n  X-Robots-Tag: noindex\n")
a=B+'/app/www';os.makedirs(B+'/app',exist_ok=True);fill(a,H,json.dumps(H+'/'),True)
# the opening films are only in the app
if os.path.isdir(B+'/app/intro'):shutil.copytree(B+'/app/intro',a+'/intro',dirs_exist_ok=True)
if os.path.exists(B+'/app/native.js'):shutil.copy(B+'/app/native.js',a)
print('version',v,len(F),'files',sum(os.path.getsize(o+'/'+f) for f in F)//1024,'KB')
