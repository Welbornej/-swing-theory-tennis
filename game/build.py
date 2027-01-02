# puts the page together: python3 build.py. Edits go in page.html and the .js files, never in dist/
import base64,os,re,shutil,sys
R=os.path.dirname(os.path.realpath(__file__));D=os.path.dirname(R)+'/.build/site';shutil.rmtree(D+'/img',ignore_errors=True);[os.remove(D+'/'+f) for f in (os.listdir(D) if os.path.isdir(D) else []) if f.endswith('.mp3')];os.makedirs(D+'/img',exist_ok=True)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
js='\n'.join(f'<script>\n{open(R+"/"+f).read().replace("</script","<\\/script")}\n</script>' for f in['tune.js','phys.js','sim.js','elo.js','match.js','talk.js','folks.js','coach.js','tour.js','gate.js','cups.js','drills.js','art.js','cine.js','starcam.js','sound.js','mp4.js','replay.js','intro.js','game.js'])
js=js.replace('/*MODES*/',open(R+'/modes.js').read()).replace('/*SHOP*/',open(R+'/shop.js').read()+open(R+'/card.js').read()+open(R+'/level.js').read()+open(R+'/mixer.js').read()).replace('/*BANK*/{}',open(R+'/drills.json').read());js=js.replace('/*VO*/{}',open(R+'/voices.json').read()).replace('/*SX*/{}',open(R+'/sfx.json').read()).replace('/*CR*/{}',open(R+'/crowd.json').read()).replace('/*MO*/{}',open(R+'/more.json').read()).replace('/*TK*/{}',open(R+'/talk.json').read()).replace('/*LN*/{}',open(R+'/lines.json').read());home=open(R+'/home.html').read() if os.path.exists(R+'/home.html') else ''
h=open(R+'/page.html').read().replace('{{PASSION}}',b(R+'/fonts/passion.woff2')).replace('{{FIGTREE}}',b(R+'/fonts/figtree.woff2')).replace('{{HOME}}',home).replace('{{JS}}',js)
open(D+'/index.html','w').write(h);shutil.copy(R+'/world.js',D+'/world.js');[shutil.copy(R+'/'+q,D+'/'+q) for q in sorted(f for f in os.listdir(R) if f.endswith('.mp3'))]
for k in['melb.jpg','paris.jpg','wimb.jpg','ny.jpg','beach.jpg','roof.jpg','cliff.jpg','lagoon.jpg','neon.jpg','plaza.jpg','bath.jpg','river.jpg','home.jpg']+[f'p-{w}.png' for w in['chip','lobbo','nova','ace','hana','dasi']]+[f't-{w}.png' for w in['sand','moon','neon','roof','grand','week']]:
    if os.path.exists(f'{R}/img/{k}'):shutil.copy(f'{R}/img/{k}',f'{D}/img/{k}')
shutil.rmtree(D+'/life',ignore_errors=True);shutil.copytree(R+'/life',D+'/life')
import gzip;print('index',len(h),'gz',len(gzip.compress(h.encode())),'world gz',len(gzip.compress(open(D+'/world.js','rb').read())))
