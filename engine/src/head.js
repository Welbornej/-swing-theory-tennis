// Faces. A sphere pushed into a skull, then hair, beard and hats built as shells around it.
import * as T from 'three';
import{S,lerp,sm,gs,C,mixc,paint,flatUV,put,join,ball,cap,loft}from'./geo.js';
const R=.25;
export function skull(u,c){
  const x=u.x,y=u.y,z=u.z,f=Math.max(0,z),ax=Math.abs(x),low=sm(.15,-1,y);
  let px=x*R*.9*(c.w??1),py=y*R*1.1*(c.h??1),pz=z*R*.97;
  px*=1-(c.taper??.24)*low;pz*=1-low*(z<0?.2:.04);if(z<0&&y>-.2)pz*=1.07;
  const j=c.jaw??0;px*=1+j*gs(y,-.52,.24);
  pz+=(c.chin??.022)*gs(y,-.8,.2)*gs(x,0,.42)*f;py-=(c.chinDrop??.008)*gs(x,0,.4)*sm(-.6,-1,y);
  const ch=gs(ax,.52,.24)*gs(y,-.3,.25)*f;px+=Math.sign(x)*(c.cheek??.016)*ch;pz+=(c.cheek??.016)*.9*ch;
  pz-=.018*gs(ax,.37,.16)*gs(y,.1,.13)*f;pz+=(c.brow??.006)*gs(y,.33,.1)*gs(x,0,.5)*f;
  return new T.Vector3(px,py,pz);
}
const grid=(c,w,h,fn)=>{const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,u=new T.Vector3;for(let i=0;i<p.count;i++){u.fromBufferAttribute(p,i).normalize();const q=skull(u,c),o=fn?fn(u,q):0;q.addScaledVector(u,o);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();
  const N=g.attributes.normal,n=w+1;for(let i=0;i<=h;i++){const a=i*n,b=a+w,v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}return flatUV(g)};
export function onFace(c,x,y,e=0){const u=new T.Vector3(x/.9,y/1.1,.22).normalize();let q=skull(u,c);for(let i=0;i<9;i++){u.x+=(x-q.x)*3;u.y+=(y-q.y)*3;u.normalize();q=skull(u,c)}return q.addScaledVector(u,e)}
// flat shape laid on the face: outline from top(x), bottom(x)
function decal(c,x0,x1,top,bot,col,e,n=14,m=4){const P=[],I=[];for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),a=top(x),b=bot(x);for(let j=0;j<=m;j++){const q=onFace(c,x,lerp(b,a,j/m),e);P.push(q.x,q.y,q.z)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return flatUV(paint(g,col))}
const strip=(c,pts,r,col,e=.002)=>{const k=new T.CatmullRomCurve3(pts.map(p=>onFace(c,p[0],p[1],e)));return flatUV(paint(new T.TubeGeometry(k,18,r,7,false),col))};
const noise=(x,y,z)=>Math.sin(x*3.1+1.3*Math.sin(y*2.7))*Math.sin(y*3.7+1.1*Math.sin(z*3.3))*Math.sin(z*2.9+1.7*Math.sin(x*2.3));
function hair(c){
  const st=c.hair;if(!st||st==='bald')return[];const col=C(c.hairCol),lo=mixc(c.hairCol,'#120a10',.35),hi=mixc(c.hairCol,'#ffe9c4',.22),L=[];
  const line=u=>{                                // where the hairline sits: 1 is hair, 0 is skin
    const ang=Math.atan2(Math.abs(u.x),u.z),side=sm(.75,1.15,ang),front=u.y-(c.hairline??.52)-.1*gs(Math.abs(u.x),.33,.16)*(c.peak??1);
    const burn=sm(.02,.1,u.y+(c.burns??.12))*sm(.95,1.2,ang)+0,back=u.z<.05?sm(c.nape??-.62,(c.nape??-.62)+.12,u.y):0;
    return S(Math.max(sm(-.03,.05,front),burn*sm(.98,1.12,ang),back*sm(1.35,1.6,ang)));
  };
  const vol=(u,m)=>{const a=Math.atan2(u.x,u.z);let v;
    if(st==='curly')v=.045+.03*Math.max(0,u.y)+.016*noise(u.x*4.4,u.y*4.4,u.z*4.4);
    else if(st==='afro')v=(c.puff||.105)+.015*noise(u.x*6,u.y*6,u.z*6);
    else if(st==='swept')v=.016+.075*sm(.35,.95,u.y)*sm(-.7,.7,u.z+u.y*.4)+.02*Math.max(0,u.y)+.007*Math.sin(u.x*34+u.z*6)*sm(.2,.7,u.y);
    else if(st==='slick')v=.014+.016*sm(.25,.9,u.y)+.022*sm(.1,-.5,u.y)*sm(.1,-.5,u.z)+.0055*Math.sin(u.x*58)*sm(.05,.5,u.y)+.03*sm(.2,-.8,u.z)*Math.max(0,.6-Math.abs(u.y-.25));
    else if(st==='short')v=.026+.02*Math.max(0,u.y)+.004*Math.sin(a*26+u.y*9);
    else if(st==='crop')v=.013;
    else if(st==='flat'){const q=skull(u,c);v=u.y>.5?S((.338-q.y)/Math.max(.3,u.y),.018,.085):.018}
    else if(st==='waves'||st==='mane')v=(c.puff||.055)+.012*Math.sin(a*13+u.y*7)+.012*noise(u.x*3.4,u.y*3.4,u.z*3.4)+.02*Math.max(0,u.y);
    else if(st==='mohawk')v=.009;
    else if(st==='spikes')v=.03+.012*Math.max(0,u.y);
    else if(st==='bob')v=.05+.018*Math.max(0,-u.y)+.005*Math.sin(a*22);
    else if(['long','pony','bun','twin','buns'].includes(st))v=.03+.008*Math.sin(a*20+u.y*3)+(st==='long'?.02:0);
    else v=.03;if(c.hat==='band'||c.hat==='visor'||c.hat==='tinyvisor')v*=1-.8*gs(u.y*.275-.158-.0388*u.z,0,.021);if(['cap','sun','boater','beret','pirate','beanie','bucket','fedora'].includes(c.hat))v*=1-.92*sm(.28,.5,u.y);return m*v-(1-m)*.02};
  const g=grid(c,c.lo?36:60,c.lo?26:44,(u)=>vol(u,line(u)));paint(g,(x,y,z)=>{const a=Math.atan2(x,z),s=.5+.5*Math.sin(a*(st==='curly'||st==='afro'?9:24)+y*(st==='curly'?60:14)+(st==='swept'?x*120:st==='slick'?x*230:0));const k=lo.clone().lerp(col,.35+.65*s);return k.lerp(hi,.35*sm(.1,.28,y)*s)});L.push(g);
  if(st==='pony'||st==='long'||st==='bob'){const n=st==='pony';L.push(put(loft(n?[[.02,.02,.02,0,0,2,c.hairCol],[0,.05,.05,0,-.03,2,c.hairCol],[-.08,.062,.055,0,-.06,2,c.hairCol],[-.2,.052,.045,0,-.055,2,c.hairCol],[-.32,.03,.028,0,-.03,2,c.hairCol],[-.39,.004,.004,0,0,2,c.hairCol]]:[[.02,.2,.06,0,0,2.4,c.hairCol],[-.12,.215,.075,0,-.01,2.4,c.hairCol],[st==='bob'?-.17:-.26,.19,.06,0,0,2.4,c.hairCol],[st==='bob'?-.2:-.37,.1,.02,0,.01,2.4,c.hairCol]],18,4),0,n?.09:-.06,n?-.27:-.15))}
  const sh=(f=60)=>(x,y,z)=>lo.clone().lerp(col,.35+.65*(.5+.5*Math.sin(x*f+z*f+y*9))).lerp(hi,.25*(.5+.5*Math.sin(y*17+x*30)));
  if(st==='twin')for(const s of[-1,1]){const l=c.lock||.46;L.push(put(paint(loft([[.03,.02,.02,0,0,2,'#fff'],[0,.06,.06,0,0,2,'#fff'],[-l*.25,.088,.082,.05*s,0,2,'#fff'],[-l*.6,.078,.07,.075*s,.01,2,'#fff'],[-l*.85,.045,.04,.05*s,.02,2,'#fff'],[-l,.004,.004,.02*s,.03,2,'#fff']],16,4),sh(70)),s*.225,.17,-.05,0,0,s*.35),put(flatUV(paint(new T.TorusGeometry(.052,.02,8,18),c.tie||'#ffffff')),s*.215,.165,-.05,0,Math.PI/2,0))}
  if(st==='buns')for(const s of[-1,1])L.push(put(ball(.108,sh(80),18,14),s*.165,.275,-.03,0,0,0,[1,.95,1]),put(flatUV(paint(new T.TorusGeometry(.075,.018,8,20),c.tie||'#ffffff')),s*.138,.215,-.025,Math.PI/2-.1,s*.62,0));
  if(st==='waves'||st==='mane'){const l=c.lock||.46,P=c.puff||.055,k=st==='mane'?1.25:1,W=y=>1+.13*Math.sin(y*22);
    L.push(put(paint(loft(Array.from({length:12},(_,i)=>{const u=i/11,y=.10-u*(l+.10);return[y,(.235+P*.7)*(1-.35*u*u)*W(y)*(c.w??1),(.10*k)*(1-.5*u),0,0,2.6,'#fff']}),30,2),sh()),0,-.04,-.135,.03));
    for(const s of[-1,1])L.push(put(paint(loft(Array.from({length:13},(_,i)=>{const u=i/12,y=.12-u*(l+.02),e=u>.86?(1-u)/.14:1;return[y,.062*k*W(y+s*.03)*(.35+.65*Math.min(1,u*4))*Math.max(.06,e),.056*k*Math.max(.06,e)*(.4+.6*Math.min(1,u*4)),s*.018*Math.sin(u*13),.07*u+.01*Math.sin(u*11),2,'#fff']}),14,2),sh(90)),s*(.215+P*.45)*(c.w??1),0,.035,0,0,s*.04))}
  if(st==='mullet'||c.mullet)L.push(put(paint(loft(Array.from({length:9},(_,i)=>{const u=i/8,y=.02-u*.36;return[y,.20*(1-.35*u)*(1+.08*Math.sin(y*40)),.075*(1-.45*u),0,-.01-.02*u,2.4,'#fff']}),24,2),sh()),0,-.05,-.165));
  const pk=(x,y,z,r,h,rx,rz)=>L.push(put(paint(new T.ConeGeometry(r,h,9),(a,b)=>lo.clone().lerp(col,S(.45+b*4)).lerp(hi,S(b*3))),x,y,z,rx,0,rz));
  if(st==='spikes')for(let i=0;i<17;i++){const a=i*2.4,q=Math.sqrt((i+.3)/17),x=.19*q*Math.sin(a),z=.17*q*Math.cos(a)-.01;if(z>.13)continue;pk(x,.27-.16*q*q+.02,z,.062,.17,z*2.2+.1,-x*3.2)}
  if(st==='mohawk')for(let i=0;i<11;i++){const t=i/10,a=lerp(.95,-1.9,t);for(const z of[-1,0,1])pk(z*.022,.27*Math.cos(a)+.05,.245*Math.sin(a),.052,.24+.10*Math.sin(t*Math.PI)-.05*Math.abs(z),a,-z*.30)}
  if(st==='bun')L.push(c.topBun?put(ball(.105,(x,y)=>lo.clone().lerp(col,.5+.5*Math.sin(y*80))),0,.355,-.05,0,0,0,[1.05,.88,1]):put(ball(.082,(x,y)=>lo.clone().lerp(col,.5+.5*Math.sin(y*90))),0,.2,-.19));
  return L;
}
function beard(c){if(!c.beard)return[];const col=C(c.beardCol||c.hairCol),lo=mixc(c.beardCol||c.hairCol,'#160a08',.3),full=c.beard==='full';
  const g=grid(c,c.lo?34:64,c.lo?26:48,u=>{const ang=Math.atan2(Math.abs(u.x),u.z),f=sm(1.75,1.45,ang),edge=lerp(-.38,.06,sm(.42,1.25,ang)),m=f*sm(edge+.06,edge-.05,u.y)*(1-.96*gs(u.x,0,.2)*gs(u.y,-.46,.062)),mu=gs(Math.abs(u.x),.13,.12)*gs(u.y,-.335,.05)*sm(1,.8,ang);const k=S(Math.max(m,mu*1.25));return k*(full?.024+.012*sm(-.5,-.95,u.y)+.003*Math.sin(u.x*60+u.y*20):.006)-(1-k)*.02});
  return[paint(g,(x,y,z)=>lo.clone().lerp(col,.5+.5*Math.sin(x*140+y*60)))]}
function stache(c){                         // a handlebar, waxed up at the ends
  if(!c.stache)return[];const col=C(c.stacheCol||c.hairCol),lo=mixc(c.stacheCol||c.hairCol,'#2a1206',.35),L=[];
  for(const s of[-1,1]){const pts=[[0,-.082,.262],[.035,-.086,.27],[.075,-.104,.256],[.115,-.112,.226],[.15,-.092,.204],[.168,-.058,.2],[.156,-.034,.206]].map(p=>new T.Vector3(p[0]*s,p[1],p[2])),k=new T.CatmullRomCurve3(pts),N=26,g=new T.TubeGeometry(k,N,1,12,false),P=g.attributes.position,v=new T.Vector3,q=new T.Vector3;
    for(let i=0;i<=N;i++){const t=i/N,r=(.0305*Math.pow(Math.sin(Math.min(1,t*1.9+.32)*Math.PI*.5),.8)*(1-sm(.42,1,t)*.8));k.getPointAt(t,q);for(let j=0;j<=12;j++){const n=i*13+j;v.fromBufferAttribute(P,n).sub(q).multiplyScalar(r*(1+.09*Math.sin(j*2.1+t*30)));P.setXYZ(n,q.x+v.x,q.y+v.y*1.12,q.z+v.z*.85)}}
    g.computeVertexNormals();if(s<0){}L.push(flatUV(paint(g,(x,y,z)=>lo.clone().lerp(col,.5+.5*Math.sin(x*190+y*120)))))}
  return L;
}
export function hat(kind,a,b){
  const L=[],crown=(r,h,col,p=2.2)=>loft([[0,r,r*1.06,0,0,2,col],[h*.55,r*.98,r*1.03,0,0,p,col],[h*.9,r*.72,r*.78,0,0,2,col],[h,.004,.004,0,0,2,col]],26,5);
  if(kind==='cap'){L.push(put(crown(.25,.17,a),0,.075,-.01,-.06));L.push(put(loft([[0,.002,.002,0,0,2,b],[0,.17,.15,0,0,2.2,b],[.012,.175,.155,0,0,2.2,b],[.016,.002,.002,0,0,2,b]],24,3),0,.085,.215,.2));L.push(put(ball(.018,b),0,.245,-.02))}
  if(kind==='sun'){L.push(put(crown(.25,.19,a,2.6),0,.08,-.01,-.05));L.push(put(loft([[0,.2,.21,0,0,2,b],[.055,.258,.27,0,0,2,b]],26,2),0,.082,-.01,-.05));L.push(put(loft([[.03,.24,.25,0,0,2,a],[.015,.34,.35,0,0,2,a],[-.012,.42,.43,0,0,2,a],[-.004,.42,.43,0,0,2,a],[.03,.33,.34,0,0,2,a],[.045,.24,.25,0,0,2,a]],32,3),0,.075,-.01,-.05))}
  if(kind==='boater'){L.push(put(loft([[0,.245,.26,0,0,2,a],[.12,.24,.255,0,0,2,a],[.125,.22,.235,0,0,2,a],[.128,.003,.003,0,0,2,a]],28,2),0,.1,-.01,-.05));L.push(put(loft([[.005,.252,.267,0,0,2,b],[.055,.251,.266,0,0,2,b]],28,1),0,.1,-.01,-.05));L.push(put(loft([[0,.2,.21,0,0,2,a],[-.004,.385,.4,0,0,2,a],[.01,.385,.4,0,0,2,a],[.014,.2,.21,0,0,2,a]],32,2),0,.1,-.01,-.05))}
  if(kind==='beret'){L.push(put(loft([[0,.23,.245,0,0,2,a],[.03,.3,.3,.02,-.02,2,a],[.075,.29,.29,.03,-.02,2,a],[.11,.17,.17,.03,-.02,2,a],[.118,.003,.003,.02,-.02,2,a]],28,4),0,.1,-.01,-.1,0,-.1));L.push(put(cap(.008,.03,a),.02,.23,-.03))}
  if(kind==='pirate'){L.push(put(loft([[-.02,.245,.262,0,0,2,a],[.0,.30,.27,0,0,2,a],[.05,.40,.215,0,0,2.2,a],[.12,.355,.165,0,0,2.2,a],[.20,.20,.115,0,0,2,a],[.245,.07,.06,0,0,2,a],[.25,.002,.002,0,0,2,a]],34,4),0,.105,-.005,-.10));L.push(put(loft([[-.024,.250,.268,0,0,2,'#f2c14e'],[-.004,.292,.274,0,0,2,'#f2c14e'],[.003,.290,.272,0,0,2,'#f2c14e']],34,2),0,.105,-.005,-.10));L.push(put(ball(.058,'#d6ee2e',16,12),0,.215,.175,-.1,0,0,[1,1,.4]));for(const s of[-1,1])L.push(put(cap(.008,.17,b),0,.21,.186,0,0,s*.95))}
  if(kind==='beanie'){L.push(put(paint(loft([[-.02,.246,.264,0,0,2,'#fff'],[.0,.262,.28,0,0,2,'#fff'],[.055,.262,.28,0,0,2,'#fff'],[.07,.248,.266,0,0,2,'#fff'],[.16,.215,.235,0,-.02,2,'#fff'],[.23,.12,.14,0,-.045,2,'#fff'],[.25,.01,.01,0,-.055,2,'#fff']],36,4),(x,y,z)=>mixc(y<.06?b:a,'#000000',.10+.10*Math.sin(Math.atan2(x,z)*30))),0,.10,-.01,-.12))}
  if(kind==='bucket'){L.push(put(paint(loft([[0,.25,.268,0,0,2,'#fff'],[.13,.225,.24,0,0,2.2,'#fff'],[.165,.20,.215,0,0,2.2,'#fff'],[.172,.004,.004,0,0,2,'#fff']],30,4),(x,y,z)=>mixc(a,b,.25+.25*Math.sin(x*70)*Math.sin(z*70+y*50))),0,.09,-.01,-.08),put(paint(loft([[.02,.245,.262,0,0,2,'#fff'],[-.075,.355,.372,0,0,2,'#fff'],[-.082,.350,.368,0,0,2,'#fff'],[-.02,.262,.28,0,0,2,'#fff'],[.01,.235,.25,0,0,2,'#fff']].reverse(),34,3),(x,y,z)=>mixc(a,b,.25+.25*Math.sin(x*70)*Math.sin(z*70+y*50))),0,.09,-.01,-.08))}
  if(kind==='fedora'){L.push(put(loft([[0,.242,.262,0,0,2,a],[.13,.218,.24,0,0,2.1,a],[.215,.165,.215,0,0,2.1,a],[.232,.11,.18,0,0,2,a],[.195,.035,.10,0,0,2,a],[.19,.002,.002,0,0,2,a]],30,4),0,.10,-.01,-.10));L.push(put(loft([[.004,.249,.269,0,0,2,b],[.055,.242,.262,0,0,2,b]],30,1),0,.10,-.01,-.10));L.push(put(loft([[.0,.23,.25,0,0,2,a],[-.016,.318,.352,0,.012,2,a],[.004,.326,.36,0,.012,2,a],[.02,.24,.26,0,0,2,a]],36,3),0,.10,-.01,-.10))}
  if(kind==='tinyvisor'){L.push(put(loft([[-.02,.234,.254,0,0,2,a],[-.017,.246,.266,0,0,2,a],[.017,.238,.258,0,0,2,a],[.02,.226,.246,0,0,2,a]],34,2),0,.158,-.012,-.16,0,0,[.97,1,.97]));L.push(put(loft([[0,.002,.002,0,0,2,b],[0,.092,.075,0,0,2.4,b],[.012,.096,.079,0,0,2.4,b],[.016,.002,.002,0,0,2,b]],22,3),0,.172,.3,.12,0,0,[1.25,1,1.15]))}
  if(kind==='band'||kind==='visor'){L.push(put(loft([[-.026,.232,.252,0,0,2,a],[-.022,.245,.265,0,0,2,a],[.022,.236,.256,0,0,2,a],[.026,.224,.244,0,0,2,a]],34,2),0,.158,-.012,-.16,0,0,[.97,1,.97]));if(kind==='visor')L.push(put(loft([[0,.002,.002,0,0,2,a],[0,.17,.15,0,0,2.2,a],[.014,.175,.155,0,0,2.2,a],[.018,.002,.002,0,0,2,a]],24,3),0,.1,.21,.18));if(kind==='band'&&b)for(const s of[-1,1])L.push(put(loft([[0,.018,.006,0,0,2,a],[-.1,.024,.006,0,-.03,2,a],[-.17,.02,.005,0,-.05,2,a]],8,3),s*.022,.13,-.27,.15,0,s*.22))}
  return L;
}
// headsets, funny glasses, bows and earrings
const shape=(pts,d,col)=>{const s=new T.Shape;pts(s);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:2,curveSegments:14});return flatUV(paint(g,col))},heartS=r=>s=>{s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.1,-r*.9,r*1.35,0,r*.55);s.bezierCurveTo(r*.9,r*1.35,r*1.7,r*.1,0,-r)},starS=r=>s=>{for(let i=0;i<10;i++){const a=i/10*6.28319,q=i%2?r*.52:r*1.12;i?s.lineTo(Math.sin(a)*q,Math.cos(a)*q):s.moveTo(0,q)}s.closePath()};
function gear(c){
  const L=[],tb=(P,r,col,n=20)=>flatUV(paint(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n,r,7),col)),w=c.w??1,G=c.gear||{};
  if(G.headset){const[a,b,cat]=G.headset;L.push(put(flatUV(paint(new T.TorusGeometry(.278,.022,9,36,Math.PI),a)),0,.02,-.01,0,0,0,[w,1.06,1.5]));for(const s of[-1,1]){L.push(put(flatUV(paint(new T.CylinderGeometry(.088,.088,.055,22),a)),s*.272*w,-.005,-.005,0,0,Math.PI/2),put(flatUV(paint(new T.TorusGeometry(.066,.013,8,24),b)),s*.303*w,-.005,-.005,0,Math.PI/2,0));if(cat)L.push(put(flatUV(paint(new T.ConeGeometry(.066,.13,4),a)),s*.15,.325,0,0,Math.PI/4,-s*.32,[1,1,.55]),put(flatUV(paint(new T.ConeGeometry(.038,.085,4),b)),s*.15,.318,.024,0,Math.PI/4,-s*.32,[1,1,.5]))}L.push(tb([[-.27*w,-.05,.03],[-.24*w,-.12,.13],[-.15,-.145,.235],[-.085,-.145,.272]],.0085,a),ball(.022,b,10,8).translate(-.08,-.144,.276))}
  if(G.mic){L.push(tb([[-.232*w,.01,.02],[-.225*w,-.06,.10],[-.165,-.10,.20],[-.095,-.118,.258]],.0065,G.mic),ball(.019,'#17131c',10,8).translate(-.088,-.119,.264),tb([[-.23*w,-.02,-.02],[-.245*w,.05,.0],[-.232*w,.03,.03]],.008,G.mic))}
  const sp=G.specs;if(sp){const[k,a,b]=sp,fr=b||a;for(const s of[-1,1]){if(k==='heart')L.push(put(shape(heartS(.066),.012,a),s*.088,.022,.236,0,s*.2,0));if(k==='star')L.push(put(shape(starS(.078),.012,a),s*.092,.026,.236,0,s*.2,0));if(k==='round'){L.push(put(flatUV(paint(new T.CylinderGeometry(.062,.062,.010,24),a)),s*.086,.024,.245,Math.PI/2,0,-s*.2),put(flatUV(paint(new T.TorusGeometry(.064,.008,8,26),fr)),s*.086,.024,.248,0,s*.2,0))}if(k==='big'){L.push(put(flatUV(paint(new T.SphereGeometry(.082,20,14),a)),s*.092,.018,.222,0,s*.24,0,[1.08,.98,.34]))}L.push(tb([[s*.14,.04,.225],[s*.205*w,.045,.12],[s*.235*w,.03,-.01]],.007,fr))}if(k!=='visor')L.push(put(cap(.0075,.035,fr),0,.042,.258,0,0,Math.PI/2));
    if(k==='visor'){const g=new T.SphereGeometry(.27,34,8,Math.PI/2-1.12,2.24,1.24,.50);L.push(put(flatUV(paint(g,(x,y,z)=>mixc(a,b,S(.5+x*2.2+y*3)))),0,.008,-.004,0,0,0,[.98*w,1,1.12]),...[.262*1.0].flatMap(()=>[1.24,1.74].map(t=>put(flatUV(paint(new T.TorusGeometry(.27*Math.sin(t),.009,7,40,2.3),'#20242f')),0,.008+.27*Math.cos(t),-.004,Math.PI/2,0,Math.PI/2-1.15,[1.12,.98*w,1]))));for(const s of[-1,1])L.push(put(cap(.012,.12,'#20242f'),s*.236*w,.035,.03,Math.PI/2))}}
  if(G.up){for(const s of[-1,1])L.push(put(flatUV(paint(new T.SphereGeometry(.072,18,12),G.up)),s*.094,.262,.198,-.62,s*.24,0,[1.22,1.02,.40]));L.push(put(cap(.009,.05,'#e0aa2c'),0,.275,.222,0,0,Math.PI/2))}
  if(G.bow){for(const s of[-1,1])L.push(put(ball(.09,(x,y)=>mixc(G.bow,'#000000',.10+.10*Math.sin(y*60)),14,10),s*.10,.30,-.10,0,0,s*.45,[1.25,.72,.5]),put(loft([[0,.03,.012,0,0,2,G.bow],[-.18,.05,.012,0,-.02,2,G.bow]].reverse(),8,2),s*.05,.27,-.14,.2,0,s*.35));L.push(ball(.038,G.bow,10,8).translate(0,.30,-.08))}
  if(G.hoops)for(const s of[-1,1])L.push(put(flatUV(paint(new T.TorusGeometry(.038,.0065,7,22),G.hoops)),s*.232*w,-.095,.0,0,s*.5,0));
  if(G.stud)L.push(ball(.012,G.stud,8,6).translate(.238*w,-.05,.0));
  if(G.disguise){for(const s of[-1,1])L.push(put(flatUV(paint(new T.TorusGeometry(.074,.013,9,28),'#17131c')),s*.09,.026,.252,0,s*.2,0));L.push(put(cap(.012,.03,'#17131c'),0,.04,.268,0,0,Math.PI/2),put(ball(.06,'#f0a58c',16,12),0,-.045,.285,0,0,0,[.85,1.05,1]));for(const s of[-1,1])L.push(put(loft([[-.075,.004,.004,0,0,2,'#1b1512'],[-.04,.026,.02,0,0,2,'#1b1512'],[0,.030,.024,0,0,2,'#1b1512'],[.03,.01,.01,0,0,2,'#1b1512']],10,4),s*.045,-.112,.262,0,0,s*-1.25),put(cap(.014,.07,'#1b1512'),s*.095,.125,.235,0,0,Math.PI/2+s*.18))}
  return L}
export const eyeGeo=(iris,r=.064)=>{const A=[0,.27,.271,.4,.56,.561,.9,1.4,2.2],K=['#0c0a12','#0c0a12',iris,mixc(iris,'#ffffff',.28),mixc(iris,'#10131f',.45),'#fbfbff','#fbfbff','#eef0f8','#d9d2dc'],P=[],Q=[],I=[],n=22;A.forEach((a,i)=>{const c=K[i].isColor?K[i]:C(K[i]);for(let j=0;j<n;j++){const b=j/n*6.28319;P.push(Math.sin(a)*Math.cos(b)*r,Math.sin(a)*Math.sin(b)*r,Math.cos(a)*r);Q.push(c.r,c.g,c.b)}});for(let i=0;i<A.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,a+n,b,b,a+n,b+n)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Q,3));g.setIndex(I);const N=new Float32Array(P.length);for(let i=0;i<P.length;i++)N[i]=P[i]/r;g.setAttribute('normal',new T.BufferAttribute(N,3));return flatUV(g)};
export const EYE={x:.083,y:.026,z:.172,r:.064};
const lidGeo=(skin,lash)=>{const r=EYE.r*1.075,g=new T.SphereGeometry(r,20,12,0,Math.PI*2,0,Math.PI/2);put(g,0,0,0,0,0,0);paint(g,(x,y,z)=>y<r*.07?C(lash):C(skin));return flatUV(g)};   // dome, opened by turning it back
export function face(c){                          // returns static head plus the parts that move
  const sk=C(c.skin),blush=mixc(c.skin,c.blush||'#e0523f',.32),dark=mixc(c.skin,'#5a1f1c',.38),lip=mixc(c.skin,c.lips||'#b5463f',c.lips?.5:.1),L=[];
  const h=grid(c,c.lo?28:56,c.lo?22:42);paint(h,(x,y,z)=>{const ch=gs(Math.abs(x),.125,.045)*gs(y,-.055,.04)*(z>0?1:0),n=gs(x,0,.05)*gs(y,-.03,.05)*(z>.1?1:0);return sk.clone().lerp(blush,.62*ch+.3*n)});L.push(h);
  const nw=c.nose??1;L.push(put(ball(.036*nw,()=>sk.clone().lerp(blush,.45),18,14),0,-.038,.262,0,0,0,[1,.86,.95]));for(const s of[-1,1])L.push(put(ball(.021*nw,()=>sk.clone().lerp(blush,.35)),s*.028*nw,-.045,.246));L.push(put(loft([[.075,.013,.012,0,0,2,c.skin],[.03,.017,.02,0,.012,2,c.skin],[-.03,.026*nw,.03,0,.022,2,c.skin]],12,4),0,0,.232));
  for(const s of[-1,1]){L.push(put(ball(.055,(x,y,z)=>sk.clone().lerp(blush,.35),16,14),s*(.226*(c.w??1)),-.005,-.012,0,s*.35,s*-.12,[.42,1.05,.72]));L.push(put(ball(.03,()=>sk.clone().lerp(dark,.55)),s*(.238*(c.w??1)),0,.012,0,s*.5,0,[.35,1.1,.7]))}
  L.push(strip(c,[[-.028,-.152],[0,-.158],[.028,-.152]],.0085,lip,.001));
  L.push(...hair(c),...beard(c),...stache(c));if(c.hat)L.push(...hat(c.hat,c.hatA||'#fff',c.hatB||'#1d63bd'));
  if(c.shades){for(const s of[-1,1])L.push(put(flatUV(paint(new T.SphereGeometry(.062,18,12),'#15161f')),s*.082,.028,.215,0,s*.25,0,[1.12,.86,.36]));L.push(put(cap(.007,.04,'#15161f'),0,.04,.248,0,0,Math.PI/2))}
  L.push(...gear(c));
  if(c.monocle){L.push(put(flatUV(paint(new T.TorusGeometry(.072,.0085,9,28),'#e0aa2c')),.084,.026,.24,0,.2,0));for(let i=0;i<9;i++)L.push(put(ball(.0055,'#e0aa2c',6,4),.158+.012*Math.sin(i*.4),.0-.026*i,.205-.006*i))}
  if(c.patch){L.push(put(flatUV(paint(new T.SphereGeometry(.07,18,12),'#17131c')),-.084,.024,.218,0,-.25,0,[1.05,1,.4]));L.push(strip(c,[[-.03,.075],[.05,.115],[.13,.12],[.19,.10]],.007,'#17131c',.012),strip(c,[[-.13,.07],[-.17,.10],[-.2,.12]],.007,'#17131c',.012))}
  if(c.glasses){for(const s of[-1,1])L.push(put(flatUV(paint(new T.TorusGeometry(.066,.0065,8,26),'#2a2230')),s*.084,.026,.238,0,s*.22,0));L.push(put(cap(.006,.026,'#2a2230'),0,.034,.254,0,0,Math.PI/2))}
  const bc=mixc(c.browCol||c.hairCol||'#40291c','#1a0d0a',.25),bw=c.browW??1,brow=()=>{const g=loft([[-.046,.002,.002,0,0,2,bc],[-.036,.0095*bw,.008,-.002,0,2,bc],[-.005,.0115*bw,.009,-.007,.004,2,bc],[.025,.0095*bw,.008,-.007,.002,2,bc],[.05,.003,.003,.002,-.008,2,bc]],10,4);return put(g,0,0,0,0,0,-Math.PI/2)};
  const mouths={
    smile:()=>[strip(c,[[-.068,-.098],[-.045,-.114],[0,-.123],[.045,-.114],[.068,-.098]],.0052,dark)],
    set:()=>[strip(c,[[-.046,-.115],[0,-.113],[.046,-.116]],.0052,dark)],
    sad:()=>[strip(c,[[-.05,-.128],[-.025,-.115],[0,-.112],[.025,-.115],[.05,-.128]],.0055,dark)],
    grit:()=>{const t=x=>-.094-.25*x*x*4,b=x=>-.135+.3*x*x*4;return[decal(c,-.062,.062,x=>t(x)+.006,x=>b(x)-.006,mixc('#5a1420','#200810',.4),.0035),decal(c,-.054,.054,t,b,'#ffffff',.006),...[-.036,-.018,0,.018,.036].map(x=>strip(c,[[x,t(x)-.002],[x,b(x)+.002]],.0012,'#c9c3cf',.0065)),strip(c,[[-.052,-.115],[0,-.116],[.052,-.115]],.0014,'#b9b2c2',.0068)]},
    joy:()=>{const w=.078,t=x=>-.088+.35*x*x*1.5,b=x=>-.09-.082*Math.sqrt(Math.max(0,1-(x/w)**2));return[decal(c,-w,w,x=>t(x)+.007,x=>b(x)-.007,dark,.002,20),decal(c,-w*.96,w*.96,t,b,'#4a0f1c',.0045,20,6),decal(c,-w*.78,w*.78,t,x=>t(x)-.022,'#ffffff',.0075,16,2),decal(c,-.042,.042,x=>-.148+.0-3*x*x,x=>b(x)+.006,'#e2647a',.0068,12,3)]},
    oh:()=>{const w=.034,t=x=>-.118+.04*Math.sqrt(Math.max(0,1-(x/w)**2)),b=x=>-.118-.044*Math.sqrt(Math.max(0,1-(x/w)**2));return[decal(c,-w*1.15,w*1.15,x=>t(x/1.15)+.005,x=>b(x/1.15)-.005,dark,.002,16),decal(c,-w,w,t,b,'#4a0f1c',.0045,16)]}};
  const bp=s=>onFace(c,s*.088,.105,.007);
  return{base:L,brow,bp,mouths,lid:()=>lidGeo(mixc(c.skin,'#8a3a30',.13),mixc(c.hairCol||'#40291c','#0c0608',.7)),dark};
}
export function fullHead(c,mood='smile'){          // everything in one mesh, for people who aren't close to the camera
  const f=face(c),L=[...f.base,...f.mouths[mood]()];
  for(const s of[-1,1]){if(!c.shades){L.push(put(eyeGeo(c.eye||'#5b3a22'),s*EYE.x,EYE.y,EYE.z,0,s*.1,0));L.push(put(f.lid(),s*EYE.x,EYE.y,EYE.z,-.5,s*.1,0));L.push(put(ball(.009,'#ffffff',8,6),s*EYE.x+.018,EYE.y+.022,EYE.z+EYE.r*.86))}const p=f.bp(s);L.push(put(f.brow(),p.x,p.y,p.z,0,s*.42,0,[s,1,1]))}
  return join(L.map(g=>{if(g.index&&0)return g;return g}));
}
