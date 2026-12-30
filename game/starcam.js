/* ---------- the camera for special shots ----------
   Once you've picked your spot it drops to court level behind you, then goes after the ball until the point is over.
   A stays over the shoulder and chases. C is for a shot that wins a game: time stops at the hit, it swings round to your face, then races the ball.
   If he gets the ball back, it climbs home again before he hits, so you never have to aim from down there. On game point that looks
   just the same up to the hit, so the camera never gives away how it ends.
   speed() says how fast time runs, step() moves the camera one frame. dt is real time, the game's own clock runs slower */
const StarCam=(()=>{const S=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{const u=S((v-a)/(b-a));return u*u*(3-2*u)},L=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>L(v,b[i],t));
let R=null;const ease=(rate,dt)=>1-Math.exp(-rate*dt),FZ=1.05;
// he: he gets it back. hit: how long until you hit it
function start(style,he,hit){R={style,he:!!he,dur:Math.max(.28,Math.min(.72,hit||.72)),t:0,w:0,ht:-1,p:null,l:null,f:0,r:0,set:false}}
const stop=()=>{R=null};
// the stretch where it climbs home: from just before the bounce until he swings
const home=g=>{const b=Math.max(.3,g.Tc-.16),a=Math.max(.12,Math.min((g.hopT||1)-Math.min(.35,.3*(g.hopT||1)),b-.4));return[a,b]};
// the game already slows itself down around the hit and the bounce. This works out what's left to do to get the speed we want
const own=g=>g.phase==='in'?(g.sig&&g.hitIn<.22?.42:1):g.phase==='out'||g.phase==='fin'?(g.sig&&g.t<.34?L(.28,1,sm(.12,.34,g.t)):1)*(g.phase==='fin'?L(1,.15,g.slow||0):1):1;
function want(g){const s=R.style,ph=g.phase;
  if(ph==='in')return!g.sig?1:s==='C'?(g.hitIn<.10?.16:.9):g.hitIn<.22?.5:.9;
  if(ph==='out'||ph==='fin'){if(R.he&&ph==='out'){const[a,b]=home(g);if(g.t>=a)return(b-a)/.95}
    const t=g.t,k=g.hopT||1,fly=k/(k>1.8?2.1:s==='C'?1.3:1.15);
    if(s==='C'&&R.ht<FZ)return .012;
    if(t<.05)return s==='C'?fly:.3;
    if(t<k-.02)return fly;
    if(t<k+.10)return s==='A'?.55:.30;
    return .85}
  return 1}
const speed=g=>R?Math.min(6,want(g)/own(g)):1;
// turn the camera just enough to keep the ball in the picture. k: how much, 1 is all the way
const keep=(p,l,f,b,asp,k)=>{const at=q=>{const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],h=Math.hypot(x,z);return[Math.atan2(x,z),Math.atan2(y,h),Math.hypot(h,y)]},A=at(l),B=at(b),t=Math.tan(f/114.592)*.72,over=(v,m)=>v-S(v,-m,m),w=Math.atan2(Math.sin(B[0]-A[0]),Math.cos(B[0]-A[0])),
  yaw=A[0]+over(w,Math.atan(t*asp))*k,up=A[1]+over(B[1]-A[1],Math.atan(t))*k,c=Math.cos(up)*A[2];return[p[0]+Math.sin(yaw)*c,p[1]+Math.sin(up)*A[2],p[2]+Math.cos(yaw)*c]};
// asp: how wide the picture is against its height
function step(o,g,dt,asp=.5625){
  if(!R||!o.you||!o.opp||o.view||!g.sig||!['in','out','fin'].includes(g.phase))return;asp=S(asp,.45,1.25);const Z=typeof Phys!=='undefined'?Phys.TALL/1.5:1;                  // how big the players are drawn, 1 is full size
  R.t+=dt;const k=g.k,Y=[o.you.x,o.you.y],b=o.ball&&[o.ball[0],Math.max(.1,o.ball[2]),o.ball[1]],air=g.phase!=='in',side=k.wing==='F'?1:-1;
  if(air)R.ht=R.ht<0?0:R.ht+dt;const s=R.style;R.w=S(R.t/R.dur);if(R.w>.98)R.set=true;if(R.he){if(g.phase==='fin')return stop();if(g.phase==='out'){const[a,z]=home(g);R.w=Math.min(R.w,1-S((g.t-a)/(z-a)))}}
  if(o.map){o.map={...o.map,a:o.map.a*(1-R.w)};if(o.fan)o.fan={...o.fan,a:o.fan.a*(1-R.w)}}
  const res=g.sp?.res||g.res,to=[res.x,-res.y],cp=g.cp||[Y[0],Y[1]-.6,1.2],dx=to[0]-cp[0],dz=to[1]-cp[1],n=Math.hypot(dx,dz)||1,d=[dx/n,dz/n],q=[-d[1],d[0]],he=[o.opp.x,o.opp.y],lob=(g.hopT||0)>1.8||k.ph==='def'&&g.sp?.o?.kind==='lob';      // d: where the shot is headed. q: to the right of that
  // low behind the player. The middle of the picture is between him and where he meets the ball
  const back=(D,h,off,lh)=>{D*=Z;h*=Z;off*=Z;lh*=Z;const m=[Y[0]+q[0]*side*.62,Y[1]+q[1]*side*.62],p=[Y[0]-d[0]*D-q[0]*side*off,Y[1]-d[1]*D-q[1]*side*off];return{p:[p[0],h,p[1]],l:[m[0]+(m[0]-p[0])*.5,lh,m[1]+(m[1]-p[1])*.5]}};
  // the finish: both the bounce and the rival in the picture
  const bx=b?[L(b[0],to[0],.45),L(b[2],to[1],.45)]:to,end=(f,h,lo,hi,e=.45)=>{const c=[L(bx[0],he[0],e),L(bx[1],he[1],e)],half=Math.abs((he[0]-bx[0])*q[0]+(he[1]-bx[1])*q[1])/2+1.15,D=S(half/(Math.tan(f/114.592)*asp),lo,hi);return{p:[c[0]-d[0]*D,h,c[1]-d[1]*D],l:[c[0],1.45,c[1]],f}};
  let A;
  if(s==='A'){                                             // over the shoulder, then a steady chase
    A={...back(7.4,1.25,.7,1.75),f:47,rg:14,am:.002,rate:14};
    if(air&&b&&g.t>.05){if(R.he||g.t<g.hopT-(lob?.35:.10)){const D=lob?7.2:6.0;const fl=R.who==='ace'?1:0,o1=fl*side*2.3*sm(.05,.3,g.t);A={p:[b[0]-d[0]*D+q[0]*o1,S(b[1]*.60+1.05,1.35,6.2)+fl*.75,b[2]-d[1]*D+q[1]*o1],      // a step to the side for Lift-Off, or the flame hides the ball
      l:[b[0]+d[0]*2.2,L(b[1],1.1,.30),b[2]+d[1]*2.2],f:54,rg:14,am:.002,rate:8}}else A={...end(54,1.7,7,11.5),rg:14,am:.002,rate:5}}}
  else{                                                    // the whole show: freeze, swing round him, then race the ball along the court
    A={...back(6.0,.55,.7,1.85),f:49,rg:7,am:.0035,rate:14,bar:.045,vg:.36};const sd=Math.sign(to[0])||-Math.sign(he[0])||1;
    if(air&&!R.fz){R.fz=1;Snd.play('freeze',{v:.42});setTimeout(()=>{if(R?.fz)Snd.play('race',{v:.34})},Math.max(120,FZ*1000-250))}
    if(air&&R.ht<FZ){const u=sm(0,FZ-.02,R.ht),D=L(6.0,6.3,u)*Z,c=[(Y[0]*1.2+cp[0]*.8)/2,(Y[1]*1.2+cp[1]*.8)/2],a=Math.atan2(-d[0],-d[1])+u*2.2*side;A={p:[c[0]+Math.sin(a)*D,L(.55,1.2,u)*Z,c[1]+Math.cos(a)*D],l:[c[0],1.72*Z,c[1]],f:49,r:side*.06*Math.sin(u*3.14),rg:6,am:.0045,bar:.055,vg:.40,rate:22}}
    else if(air&&b){      // round the back of the ball to the outside of the court, then low and wide for the finish
      const u=S(((b[0]-cp[0])*d[0]+(b[2]-cp[1])*d[1])/n),e=sm(lob?.62:.55,1.0,u),D=lob?7.0:5.2,x=side===sd?side*1.45:L(side*1.45,sd*1.45,sm(.12,.72,u)),up=side===sd?0:Math.cos(x)*1.1,run=[b[0]+q[0]*Math.sin(x)*D-d[0]*(Math.cos(x)*D-.6),.85+up+(lob?b[1]*.30:0),b[2]+q[1]*Math.sin(x)*D-d[1]*(Math.cos(x)*D-.6)],
        c=[L(bx[0],he[0],.6),L(bx[1],he[1],.6)],v=lob?[sd*.55,.835]:[sd*.45,.893],pr=Math.abs((he[0]-bx[0])*v[1]-(he[1]-bx[1])*v[0])/2+1.25,F=S(pr/(Math.tan(56/114.592)*asp),6.0,9.5),fin=[c[0]+v[0]*F,.70,c[1]+v[1]*F],h2=sm(g.hopT-.12,g.hopT+.2,g.t);
      A={p:mix(run,fin,e),l:[L(b[0],c[0],h2),L(L(b[1],b[1]*.8+.3,e),1.5,h2),L(b[2],c[1],h2)],f:L(52,56,e),rg:12,am:.002,bar:.045,vg:.36,rate:R.ht<FZ+.3?8:9}}}
  if(s==='A'&&air&&b&&A.p[2]>.3&&b[2]<-.3&&!lob){const t=A.p[2]/(A.p[2]-b[2]);A.p[1]=Math.max(A.p[1],Math.min(3.1,(1.62-b[1]*t)/(1-t)))}
  if(s==='C'&&air&&R.ht>=FZ){const m=L(4.75,6.0,sm(1.4,3.2,Math.abs(A.p[2])));A.p[0]=S(A.p[0],-m,m)}
  if(Math.abs(A.p[2])<1.6&&Math.abs(A.p[0])<6.6)A.p[1]=Math.max(A.p[1],L(1.95,1.2,Math.abs(A.p[2])/1.6));      // never through the net
  const j=R.p&&R.set?ease(A.rate,dt):1;R.p=R.p&&j<1?mix(R.p,A.p,j):A.p;R.l=R.l&&j<1?mix(R.l,A.l,Math.min(1,j*(s==='C'?2.3:1.35))):A.l;R.f=R.f&&j<1?L(R.f,A.f,ease(8,dt)):A.f;R.r=L(R.r,A.r||0,ease(9,dt));
  if(Math.abs(R.p[2])<1.3&&Math.abs(R.p[0])<6.6)R.p[1]=Math.max(R.p[1],1.75);
  const kb=air&&b&&!(s==='C'&&R.ht<FZ)?1-sm(.25,.65,g.t-(g.hopT||0)):0;
  o.cam={p:R.p,l:kb>0?keep(R.p,R.l,R.f,b,asp,kb):R.l,f:R.f,w:R.w,r:R.r,rg:A.rg,am:A.am,bar:A.bar||0,vg:A.vg??.24};if(o.shake)o.shake*=s==='C'&&R.ht<FZ?.10:.4;
}
return{start,stop,speed,step,set who(w){if(R)R.who=w},get on(){return!!R},get w(){return R?R.w:0},get style(){return R?.style}}})();
if(typeof module!=='undefined')module.exports=StarCam;
