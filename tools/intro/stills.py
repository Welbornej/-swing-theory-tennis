import sys,io,time
from PIL import Image,ImageDraw
from base import *
from playwright.sync_api import sync_playwright
def run(L,out,cols=10,w=216):
    with sync_playwright() as p:
        b,g,e=open_page(p,450,975,1);g.evaluate("async()=>{window.__held=true;await World.need(['chip','lobbo','nova','ace','hana','dasi']);await new Promise(r=>setTimeout(r,400))}");g.add_script_tag(content=open('crew.js').read());I=[];last=None;t0=time.time()
        for name,pl,js in L:
            try:
                if pl!=last:g.evaluate("a=>Crew.place(...a)",pl);last=pl
                u=g.evaluate("()=>{const{S,sm,L,mix,go,cam,walk,SP,stare,spin,draw,shot,head,nm}=Crew;"+js+"}");im=Image.open(io.BytesIO(base64.b64decode(u))).convert('RGB')
            except Exception as x:print(name,str(x)[:200]);continue
            im=im.resize((w,int(im.height*w/im.width)));ImageDraw.Draw(im).text((3,3),name,fill='#ff0');I.append(im)
        print(len(I),e[:3],round(time.time()-t0));h=I[0].height;W=Image.new('RGB',(cols*(w+2),((len(I)+cols-1)//cols)*(h+2)))
        for i,im in enumerate(I):W.paste(im,(i%cols*(w+2),i//cols*(h+2)))
        W.save(out);b.close()
RD="you:{x:0,y:12.6,face:Math.PI,pose:'ready'},opp:{x:.5,y:-12.4,face:0,pose:'ready'},ball:null"
if __name__=='__main__':
    L=[]
    for v,t in(('beach','gold'),('cliff','gold'),('roof','night'),('neon','night'),('bath','night'),('river','dusk'),('lagoon','gold'),('plaza','dusk'),('melb','day'),('paris','gold'),('wimb','day'),('ny','night')):
        L.append((v+' '+t,['chip','lobbo',v,t],"return draw({"+RD+",cheer:.5,cam:cam(go([[-11,8,19],[0,0,-4],50],[[-11,8,19],[0,0,-4],50],0),{rg:40,am:.002})},1,.03,3)"))
    F=lambda w,az,dy=.05,f=20,d=3.6:"const o={view:'home',cheer:.2,fz:10,you:{x:0,y:10,face:0,em:stare(1),shot:'s'},opp:{x:8,y:10,face:0,em:stare(1),shot:'s'},ball:null};draw(o,1,.03,2);const h=head('you');return draw({...o,cam:cam({w:1,p:[h[0]+%s,h[1]+%s,h[2]+%s],l:[h[0],h[1]-.05,h[2]],f:%s},{rg:1.2,am:.010})},1,.03,3)"%(round(d*__import__('math').sin(az),2),dy,round(d*__import__('math').cos(az),2),f)
    for a,v,t in(('nova','neon','night'),('dasi','river','dusk'),('chip','beach','gold'),('lobbo','cliff','gold'),('ace','roof','night'),('hana','bath','night')):L.append(('face '+a,[a,'chip' if a!='chip' else 'nova',v,t],F(a,.55)))
    L.append(('walk',['chip','lobbo','beach','gold'],"return draw({view:'home',cheer:.3,fz:9,you:{x:-.9,y:9,face:0,em:walk(1.1),shot:'w'},opp:{x:1.0,y:8.6,face:0,em:walk(1.5,5.0,{shades:1}),shot:'w'},ball:null,cam:cam({w:1,p:[0,.55,15.5],l:[0,1.9,9],f:38},{rg:3})},1,.03,3)"))
    L.append(('facing',['chip','lobbo','beach','gold'],"return draw({view:'home',cheer:.3,fz:9,you:{x:-1.1,y:9,face:Math.PI/2-.25,em:stare(1),shot:'w'},opp:{x:1.1,y:9,face:-Math.PI/2+.25,em:stare(1.6),shot:'w'},ball:null,cam:cam({w:1,p:[0,1.5,15.5],l:[0,1.75,9],f:36},{rg:2})},1,.03,3)"))
    for k in range(6):L.append((f'pose{k}',['nova','dasi','neon','night'],f"return draw({{view:'home',shoot:{k},st:2.2,cheer:.5,ball:null}},1,.03,3)"))
    for pr in('weekend','sand'):L.append(('prize '+pr,['chip','ace','ny','night'],f"return draw({{view:'home',prize:'{pr}',shoot:0,st:2,cheer:.5,ball:null,cam:cam({{w:1,p:[.1,1.1,13.4],l:[.02,.95,10.9],f:26}},{{rg:1}})}},1,.03,3)"))
    L.append(('crowd',['chip','lobbo','melb','day'],"return draw({"+RD+",cheer:1,cam:cam({w:1,p:[-3,2.4,-3],l:[-11,2.2,-6],f:42},{rg:8})},1,.03,3)"))
    L.append(('feet',['lobbo','nova','paris','gold'],"return draw({view:'home',cheer:.3,you:{x:0,y:9,face:.5,em:walk(1),shot:'w'},opp:{x:9,y:9,face:0,em:stare(1),shot:'w'},ball:null,cam:cam({w:1,p:[.6,.28,11.6],l:[0,.35,9],f:30},{rg:1.2,am:.01})},1,.03,3)"))
    run(L,'tmp/stills.png')
