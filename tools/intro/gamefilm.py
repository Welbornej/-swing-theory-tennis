# films real points: serves seen from down by the baseline, and every player's star shot with the game's own camera. gamefilm.py [names]
import sys,time,os
from base import *
from film import pipe
from playwright.sync_api import sync_playwright
# name: who serves or hits, rival, court, time, star?, game point (the big camera)?, seconds
G=dict(g_nova=('nova','dasi','neon',0,0,2.1,'night'),z_nova=('nova','dasi','neon',1,1,2.5,'night'),g_ace=('ace','chip','roof',0,0,2.1,'night'),z_ace=('ace','chip','roof',1,1,2.5,'night'),z_hana=('hana','chip','bath',1,1,2.5,'night'),
 g_point=('nova','ace','ny',0,0,2.1,'night'),z_dasi=('dasi','ace','river',1,1,2.5,'dusk'),z_chip=('chip','lobbo','beach',1,1,2.5,'gold'),z_lobbo=('lobbo','nova','paris',1,1,2.5,'gold'),z_point=('nova','ace','ny',1,1,2.5,'night'),g_kay=('dasi','ace','river',0,0,2.1,'dusk'))
JS="""window.Game=(()=>{const R=__roo;let real=World.draw,mode='',t0=0,rec=false,last=null;
World.draw=(o,T,dt)=>{last=[o,T,dt];if(!rec)return;if(mode==='serve'){const y=o.you,u=Crew.S(t0/2.4),e=u*u*(3-2*u),s=-Math.sign(y.x)||1;o={...o,cam:{w:1,p:[y.x+s*Crew.L(2.1,1.2,e),Crew.L(.9,.45,e),y.y-Crew.L(5.4,6.2,e)],l:[y.x+.1,Crew.L(1.75,2.45,e),y.y],f:Crew.L(40,48,e),rg:2.4,am:.008,bar:0,vg:.5}}}else if(o.cam)o.cam={...o.cam,bar:0,vg:.5};
  o.map=o.fan=o.glow=o.mark=null;real(o,T,dt)};
const bot=()=>{const g=R.g;if((g.phase==='in'||g.phase==='aim')&&!g.pick&&g.t>(g.phase==='aim'?.5:.15)&&g.opts?.length){const o=[...g.opts].sort((a,b)=>b.win-a.win)[0];R.aimAt(o.tx,o.ty);R.swing(o.spin||'top')}if(g.phase==='out'&&g.need&&!g.pos)R.choose(R.headed(0,-90))};
return{start(me,riv,ven,star,gp,seed,tm){rec=false;let z=seed*7919+1;Math.random=()=>{z=(z*16807)%2147483647;return z/2147483647};Art.fit=()=>World.fit(450,975);R.st.who=me;R.newMatch('set',{riv,ven,lvl:1,foe:850,stop:true,sig:star?5:0,games:[0,0],pts:gp?[3,1]:[1,1],n:star?3:2,seed,first:0,stats:{good:0,n:0},help:0,run:0,c1:0,up:0});World.fit(450,975);World.size?.(1);window.__tm=tm;mode=star?'star':'serve';
  for(let i=0;i<1500;i++){bot();if(Art.time!==tm)Art.set(null,tm);__step(33.3);const g=R.g;if(star){if(g.sig&&(g.phase==='in'&&g.hitIn<.22||g.phase==='out'||g.phase==='fin'))break;if(['after','result','final'].includes(g.phase))return'no star'}else if(g.phase==='aim'&&g.tossT!=null)break}
  const g=R.g;t0=0;rec=true;World.fit(450,975);const E=World.ren().domElement;return[g.phase,E.width+'x'+E.height,!!g.sig,g.sp?.res?.end||g.sp?.res?.he&&'back'||'']},
 frame(slow){bot();__step(33.3*slow);t0+=.0333;const g=R.g;return[World.ren().domElement.toDataURL('image/jpeg',.95).slice(23),g.phase,+g.t.toFixed(2)]}}})()"""
with sync_playwright() as p:
    b,g,e=open_page(p);g.evaluate("async()=>{window.__held=true;await World.need(['chip','lobbo','nova','ace','hana','dasi']);await new Promise(r=>setTimeout(r,400))}");g.add_script_tag(content=open('crew.js').read());g.evaluate('World.pace=()=>{}');g.evaluate(JS)
    for n,(me,riv,ven,star,gp,secs,tm) in G.items():
        if sys.argv[1:] and n not in sys.argv[1:] or os.path.exists(f'raw/{n}.mp4'):continue
        t0=time.time()
        for seed in range(3,60):
            r=g.evaluate("a=>Game.start(...a)",[me,riv,ven,star,gp,seed,tm])
            if r!='no star' and(not star or r[3] in('winner','')):break
        ff=None;ph=[];peek=os.environ.get('PEEK');k=0
        for i in range(round(secs*30)):
            slow=.62 if not star else 1
            u,a,t=g.evaluate("s=>Game.frame(s)",slow);ph.append(a)
            if peek:
                if i%8==0:open(f'tmp/pk_{n}_{k:02d}.jpg','wb').write(base64.b64decode(u));k+=1
                continue
            if ff is None:ff=pipe(f'raw/tmp_{n}.mp4',810,1755)
            ff.stdin.write(base64.b64decode(u))
        if ff:ff.stdin.close();ff.wait();os.rename(f'raw/tmp_{n}.mp4',f'raw/{n}.mp4')
        print(n,seed,r,[(x,ph.index(x)) for x in dict.fromkeys(ph)],round(time.time()-t0),'s',e[:1],flush=True)
    b.close()
