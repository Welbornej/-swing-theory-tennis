# builds the lab from the same source as the game: python3 lab.py
import os,re,shutil,subprocess,sys
R=os.path.dirname(os.path.realpath(__file__));D=os.path.dirname(R)+'/.build/lab';G=os.path.dirname(R)+'/.build/site'
subprocess.run([sys.executable,R+'/build.py'],check=True,stdout=subprocess.DEVNULL)
rd=lambda f:open(R+'/'+f).read()
h=open(G+'/index.html').read()
def sub(a,b,n=1):
    global h;assert h.count(a)>=1,a[:80];h=h.replace(a,b,n)
sub('/*LAB*/false','/*LAB*/true')
strip=lambda s:re.sub(r"typeof module!=='undefined'\?require\([^)]*\):",'',re.sub(r'if\(typeof module[^\n]*','',s))
eng='function LabEngine(){\n'+'\n'.join(strip(rd(f)) for f in['tune.js','phys.js','sim.js','elo.js','match.js'])+'\nreturn{M:Match,S:Sim,P:Phys,TUNE,TUNE0}}\n'
i=h.rindex("<script>",0,h.index("const $=id=>document"));h=h[:i]+'<script>\n'+(eng+rd('lab_jobs.js')+rd('lab.js')).replace('</script','<\\/script')+'\n</script>\n'+h[i:]
h=re.sub(r'<title>.*?</title>','<title>Break Point Lab</title>',h,1);h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="claude:search" content="Private tuning tool for the tennis game Break Point. Play points, see the numbers behind every shot, change how the game plays, run robot players, and save setups and notes Claude can read.">',h,1)
h=re.sub(r'<link rel="preload" as="image"[^>]*>\n?','',h,1);h=re.sub(r'<h1 id="title">.*?</h1>','<h1 id="title">Break Point Lab</h1><span id="labwho"></span>',h,1);h=re.sub(r'<img id="poster"[^>]*>','<img id="poster" src="data:," alt="" hidden>',h,1)
sub('<div id="clock"></div>','<div id="clock"></div><div id="labsay" role="status"></div>')
j=h.index('<p id="hint"');j=h.index('</div>',j)+6;h=h[:j]+'\n  <div id="labbar"></div>'+h[j:]
k=h.index('<aside id="side"');k2=h.index('</aside>',k)+8;h=h[:k]+'<aside id="side" hidden></aside>\n<div id="lab"><div id="labtabs" role="tablist"></div><div id="labwrap"><div id="labin"></div><p id="labfoot"></p></div></div>'+h[k2:]
m=h.index('</main>');h=h[:m]+'<style>\n'+rd('lab.css')+'</style>\n'+h[m:]
h=h.replace('data-ph="home"','data-ph="play"',1)
shutil.rmtree(D,ignore_errors=True);shutil.copytree(G,D,ignore=shutil.ignore_patterns('img','music.mp3','dance.mp3'));open(D+'/index.html','w').write(h);print('lab',len(h),sorted(os.listdir(D)))
