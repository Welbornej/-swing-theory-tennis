# every shot for the ten opening promos. (name, [you, rival, court, time], seconds, javascript that draws the picture at t seconds, u from 0 to 1)
from math import *
RD="you:{x:0,y:12.6,face:Math.PI,pose:'ready'},opp:{x:.5,y:-12.4,face:0,pose:'ready'},ball:null"
S=[]
def air(n,pl,secs,a,b,f0=52,f1=46,cheer=.4):S.append((n,pl,secs,"return draw({%s,cheer:%s,cam:cam(go([%s,%s,%s],[%s,%s,%s],u),{rg:40,am:.0015,vg:.5})},t,1/30,t?1:4)"%(RD,cheer,a[0],a[1],f0,b[0],b[1],f1)))
A=([-12,11,20],[0,0,-6]);B=([-6.5,3.2,15],[0,.6,-6]);A2=([12,11,20],[0,0,-6]);B2=([6.5,3.2,15],[0,.6,-6])
def face(n,pl,secs,az0,az1,d0,d1,f=27,em="stare(t)",dy=.02,ex=""):
    # a slow push on one face. az is how far round, d how far away
    S.append((n,pl,secs,"const o={view:'home',cheer:.15,fz:10,you:{x:0,y:10,face:0,em:%s,shot:'s'},opp:{x:9,y:10,face:0,em:stare(1),shot:'s'},ball:null,%s};if(!window.__h||window.__hn!=='%s'){draw(o,0,1/30,4);__h=head('you');__hn='%s'}const h=__h,k=sm(0,1,u)*.5+u*.5,a=L(%s,%s,k),d=L(%s,%s,k);return draw({...o,cam:cam({w:1,p:[h[0]+Math.sin(a)*d,h[1]+%s,h[2]+Math.cos(a)*d],l:[h[0],h[1]-.06,h[2]],f:%s},{rg:1.3,am:.011,vg:.55})},t)"%(em,ex,n,n,az0,az1,d0,d1,dy,f)))
def pose(n,pl,secs,k,a,b,prize='null',cheer=.7):S.append((n,pl,secs,"return draw({view:'home',shoot:%d,st:1.6+t,cheer:%s,%sball:null,cam:cam(go([%s,%s,%s],[%s,%s,%s],u),{rg:2.4,am:.007,vg:.5})},t,1/30,t?1:4)"%(k,cheer,"" if prize=='null' else "prize:'%s',"%prize,*a,*b)))
def emo(n,pl,secs,em,a,b,t0=0,win=1,x=0,sp=1,cheer=None):S.append((n,pl,secs,"return draw({view:'home',cheer:%s,fz:9,you:{x:%s,y:9,face:0,mo:null,pose:'%s',emote:'%s',et:%s+t*%s,mvk:.35},opp:{x:12,y:9,face:0,em:stare(1),shot:'s'},ball:null,cam:cam(go([%s,%s,%s],[%s,%s,%s],u),{rg:2.2,am:.008,vg:.5})},t,1/30,t?1:4)"%((1 if win else .2) if cheer is None else cheer,x,'joy' if win else 'slump',em,t0,sp,*a,*b)))
def raw(n,pl,secs,js):S.append((n,pl,secs,js))
NK=['nova','dasi','neon','night'];CL=['chip','lobbo','beach','gold'];AR=['ace','chip','roof','night'];MB=['hana','chip','bath','night'];KR=['dasi','ace','river','dusk'];LC=['lobbo','nova','paris','gold'];CW=['chip','hana','wimb','day'];PN=['nova','ace','ny','night']
# two people seen whole, far enough back to fit a tall phone
TWO=([0,1.35,21.8],[0,3.05,10],42);TWOb=([0,1.15,20.0],[0,2.95,10],42)
# 1 night session
air('n_air',NK,1.7,A,B);face('n_nova',NK,1.3,.75,.35,5.2,4.4);face('n_kay',['dasi','nova','neon','night'],1.3,-.75,-.35,5.2,4.4);pose('n_pose',NK,2.05,0,TWO,TWOb,'weekend')
# 2 beach
air('c_air',CL,1.2,A2,B2);raw('c_walk',CL,1.9,"const v=SP(4.2);return draw({view:'home',cheer:.3,fz:9,you:{x:-.95,y:8+v*t,face:0,em:walk(t+.3,4.2),shot:'w'},opp:{x:1.0,y:7.9+v*t,face:0,em:walk(t+.75,4.2,{shades:1}),shot:'w'},ball:null,cam:cam(go([[0,.5,16.2],[0,1.95,8],44],[[0,.5,16.2],[0,2.0,10],44],u),{rg:3.2,am:.008})},t,1/30,t?1:4)")
face('c_chip',CL,.8,.6,.45,4.9,4.5);face('c_lobbo',['lobbo','chip','beach','gold'],.8,-.6,-.45,4.7,4.3)
raw('c_face',CL,1.3,"return draw({view:'home',cheer:.3,fz:9,you:{x:L(-1.35,-.95,u),y:9,face:Math.PI/2-.2,em:stare(t,{brow:.9}),shot:'w'},opp:{x:L(1.35,.95,u),y:9,face:-Math.PI/2+.2,em:stare(t+.6,{brow:.9,eyes:.6}),shot:'w'},ball:null,cam:cam(go([[0,1.5,19],[0,1.8,9],38],[[0,1.5,16.6],[0,1.9,9],38],u),{rg:2.4})},t,1/30,t?1:4)")
# the sweat: one drop, all the way down
face('c_sweat',['lobbo','chip','beach','gold'],1.3,-.30,-.22,4.3,3.7,27,"stare(t,{brow:lerp_(t),eyes:L(.8,1.35,sm(.35,.7,t)),mood:t>.55?'oh':'set',gazeX:.35*sm(.2,.5,t),fx:[['drop',-.27,2.17-.34*Math.max(0,t-.25),.43,.052*sm(0,.25,t),'#bfeaff',0]]})".replace('lerp_(t)','L(.7,-.7,sm(.3,.6,t))'))
pose('c_pose',CL,2.05,2,TWO,TWOb,'sand')
# 3 rocket
air('r_air',AR,1.2,A,B);face('r_eyes',AR,.8,.35,.15,4.4,3.9);emo('r_boom',AR,1.2,'boom',([0,1.2,16],[0,1.9,9],42),([0,1.0,15],[0,2.0,9],42),t0=.9);emo('r_pose',AR,2.2,'launch',([0,1.0,18.5],[0,3.1,9],42),([0,.8,17.6],[0,3.5,9],44),t0=0)
raw('r_hand',AR,.8,"return draw({view:'home',cheer:.2,fz:9,you:{x:0,y:9,face:.3,em:spin(t),shot:'w'},opp:{x:12,y:9,face:0,em:stare(1),shot:'s'},ball:null,cam:cam(go([[1.3,1.5,12.8],[0,1.7,9.3],34],[[.9,1.5,12.5],[0,1.75,9.3],32],u),{rg:1.4,am:.01})},t,1/30,t?1:4)")
# 4 sorry
air('s_air',MB,1.9,A2,([5,2.4,13],[0,1,-4]));emo('s_bow',MB,1.9,'sorrybow',([.4,1.3,16.6],[0,1.75,9],38),([.2,1.3,15.6],[0,1.75,9],38),cheer=.1);face('s_eyes',MB,1.3,.28,.10,4.5,3.4,27,"stare(t,{eyes:t<.45?.02:L(.02,1.05,sm(.45,.6,t)),brow:L(0,.9,sm(.5,.7,t)),mood:'set',blink:0})",ex="");emo('s_pose',MB,2.2,'twoknocks',([.3,1.25,16.4],[0,2.5,9],40),([.1,1.25,15.5],[0,2.45,9],40))
# 5 again
air('k_air',KR,1.3,A,B);emo('k_push',KR,1.2,'pushups',([-.2,.7,15.4],[-.75,.9,9],40),([-.6,.55,14.6],[-.75,.85,9],40),t0=.6);emo('k_eight',KR,1.0,'eightcount',([0,1.2,15.5],[0,1.6,9],38),([0,1.2,14.8],[0,1.6,9],38),t0=.5);emo('k_head',KR,1.0,'headspin',([0,1.0,15],[0,1.2,9],38),([0,.9,14.3],[0,1.2,9],38),t0=1.1);emo('k_bar',KR,1.0,'barbell',([-2,1,14.6],[0,1.5,9],38),([-1.6,1,14],[0,1.5,9],38),t0=.9);face('k_face',KR,1.2,-.5,-.25,4.7,4.0);emo('k_pose',KR,2.2,'fromthetop',([.3,1.25,16.8],[0,2.7,9],40),([.1,1.25,15.9],[0,2.65,9],40))
# 6 clay
air('y_air',LC,1.4,A2,B2);raw('y_feet',LC,1.1,"const v=SP(4.2);return draw({view:'home',cheer:.3,you:{x:-.2,y:8.2+v*t,face:.1,em:walk(t+.2,4.2),shot:'w'},opp:{x:9,y:9,face:0,em:stare(1),shot:'w'},ball:null,cam:cam(go([[.8,.25,13],[0,.5,9],34],[[.5,.25,12.8],[0,.6,9.6],34],u),{rg:1.5,am:.01})},t,1/30,t?1:4)")
emo('y_hide',LC,1.7,'hide',([0,1.1,15.5],[0,1.4,9],38),([0,1.1,14.3],[0,1.4,9],38),win=0,t0=.2);pose('y_pose',LC,2.05,0,TWO,TWOb,'weekend')
# 7 quiet please
air('q_air',CW,1.4,A,B,cheer=.05);raw('q_crowd',CW,.9,"return draw({%s,cheer:.02,cam:cam(go([[-2,2.6,-2],[-11,2.6,-5],38],[[-2.4,2.6,-2.6],[-11,2.6,-5.6],38],u),{rg:9})},t,1/30,t?1:4)"%RD);face('q_miko',['hana','chip','wimb','day'],1.4,.45,.25,4.7,4.1);emo('q_guitar',CW,1.2,'guitar',([0,.9,15.6],[0,1.9,9],42),([0,.8,14.6],[0,1.8,9],42),t0=1.2);raw('q_wild',CW,1.0,"return draw({%s,cheer:1,cam:cam(go([[-2.4,2.4,-2.4],[-11,2.9,-5.4],42],[[-2.9,2.5,-2.8],[-11,2.9,-5.8],38],u),{rg:9})},t,1/30,t?1:6)"%RD);emo('q_pose',CW,2.2,'encore',([0,1.0,18.6],[0,3.3,9],42),([0,1.0,17.8],[0,3.25,9],42))
# 8 match point
face('p_eyes',PN,1.5,.30,.12,4.3,3.3,25,"stare(t,{blink:0})");face('p_eyes2',['ace','nova','ny','night'],.9,-.30,-.15,4.3,3.7,25,"stare(t,{blink:0})")
raw('p_ball',PN,1.4,"const d=.62,h=Math.abs(Math.cos(Math.PI*(t/d+.0)))*.95+.16;return draw({%s,cheer:.1,ball:[.4,10.6,h],spin:60,cam:cam(go([[1.2,.35,13.4],[.35,.85,10.5],34],[[.9,.35,12.9],[.4,.8,10.5],34],u),{rg:1.1,am:.012})},t,1/30,t?1:4)"%RD.replace(',ball:null',''))
raw('p_cup',PN,2.2,"return draw({view:'home',prize:'weekend',shoot:0,st:1.6+t,cheer:.6,ball:null,cam:cam(go([[1.5,1.0,18],[.02,2.5,10.9],38],[[-.4,1.1,20.5],[.02,2.95,10.9],42],u),{rg:1.8,am:.009})},t,1/30,t?1:4)")
# 9 the ball isn't: the same ball in the same place while the world changes behind it
for i,(v,tm) in enumerate((('beach','day'),('paris','gold'),('neon','night'),('wimb','day'),('cliff','gold'),('ny','night'),('bath','day'),('lagoon','gold'),('roof','night'),('melb','day'),('plaza','dusk'),('river','dusk'))):
    raw('w_%02d'%i,['chip','nova',v,tm],.55,"return draw({you:{x:0,y:30,face:Math.PI,pose:'ready'},opp:{x:30,y:-12.4,face:0,pose:'ready'},cheer:.4,ball:[0,8,1.9],spin:120,trail:[],cam:cam(go([[-.28+%s,1.62,10.25],[0,2.02,8],34],[[.10+%s,1.66,10.1],[0,2.02,8],34],u),{rg:1.0,am:.011,vg:.5})},%s+t,1/30,t?1:4)"%(.04*(i%3),.04*(i%3),i*.5))
# 10 six
for i,(w,v,tm) in enumerate((('chip','beach','day'),('lobbo','cliff','gold'),('nova','neon','night'),('ace','roof','gold'),('hana','bath','night'),('dasi','river','dusk'))):face('x_'+w,[w,'nova' if w!='nova' else 'chip',v,tm],2.6,.35 if i%2 else -.35,.12 if i%2 else -.12,5.0,4.4,25)
pose('x_pose',['chip','hana','beach','gold'],2.05,0,TWO,TWOb,'weekend')
pose('w_pose',['chip','nova','melb','day'],2.05,0,TWO,TWOb,'weekend')
