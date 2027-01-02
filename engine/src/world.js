// The 3D stadium with human players. Draws the same game state the kangaroo court does.
import * as T from 'three';
import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';
import{S,lerp,sm,C,mixc,rng,paint,flatUV,put,join,ball as orb,cap,loft,soft,canvas,redraw,RIM}from'./geo.js';
import{hat}from'./head.js';
import{LIFE,load as body3,HOOK}from'./life.js';
import{Person,mats,MAT,kitMat}from'./person.js';
import{SLIDE,Plan,STROKE,stroke,sweet,shift}from'./motion.js';
import{CHIP,LOBBO,CAST,CROWD,PLAYERS}from'./cast.js';
import{EMOTE,META,SHOOT}from'./emotes.js';import{META2}from'./emotes2.js';import'./props2.js';Object.assign(META,META2);
import{FX}from'./fx.js';
import{BENCH,body,lay,hold,Props,BZ,crown}from'./bench.js';
import{club}from'./side.js';
import{prize,PRIZES}from'./prizes.js';import{farSky,skyOf}from'./places.js';import{ALT,FAR}from'./places2.js';import{ALT3,FAR3}from'./places3.js';
const V3=T.Vector3,D=5.485,Q=4.115,L=11.885,X=6.4;
// height and width of each player next to the others. Chip's the tall one, Lobbo's short and solid
Object.assign(ALT,ALT3);Object.assign(FAR,FAR3);
const TOPS={chip:2.57,ace:2.62,nova:2.44,lobbo:2.41,hana:2.22,dasi:2.28},SIZE={chip:[1.10,1.06],ace:[1.0,1.02],nova:[.925,.955],lobbo:[.915,.99],hana:[.895,.955],dasi:[.930,.955]};
// how big each kind of person is drawn. In a match they get smaller as you climb (size), and so does the net. On the bench and on the home screen they're always full size
const FULL=[1.5,1.8,1.34,1.16];let[SY,SO,SN,SK]=FULL,KZ=1,playK=1;
const sized=k=>{if(k===KZ)return;KZ=k;[SY,SO,SN,SK]=FULL.map(v=>v*k);if(hud.net)hud.net.scale.y=k},size=k=>{playK=k;sized(k)};
let A,gl,ren,cv,scene,cam,W=0,H=0,ven,time,env,cast,ready=false,quality=1.6,rt,post,hud={},tick=0;
const U={t:{value:0},cheer:{value:0},ball:{value:new V3(0,1,0)},night:{value:0}};
const base={pos:new V3,look:new V3,fov:30},NEAR=.15;
const LIGHT={
 day:{sun:'#fff0d2',si:2.7,dir:[-9,17,11],sky:'#cfe8ff',gr:'#8f8a86',hi:.95,ex:1.0,env:.3,rim:'#d6ecff',rk:.36},
 late:{sun:'#ffe3b0',si:2.75,dir:[-12,13,9],sky:'#cfe2ff',gr:'#94867c',hi:.85,ex:1.0,env:.28,rim:'#ffe6bd',rk:.42},
 gold:{sun:'#ffc783',si:2.8,dir:[-14,9.5,7],sky:'#c8d2f4',gr:'#9a7e74',hi:.78,ex:1.0,env:.26,rim:'#ffd193',rk:.58},
 dusk:{sun:'#ffd9c4',si:1.9,dir:[-7,17,11],sky:'#a9a6e6',gr:'#6d5a7c',hi:.95,ex:1.02,env:.24,rim:'#ffb4a6',rk:.6},
 night:{sun:'#eaf1ff',si:2.35,dir:[-6,19,10],sky:'#8f9fe0',gr:'#40456e',hi:.72,ex:1.05,env:.22,rim:'#a8c2ff',rk:.62}};
/* ---------- textures ---------- */
function courtTex(v0,k){let v=v0;const time=v.fix||clock0();
  const w=Math.min(2048,ren.capabilities.maxTextureSize),s=w/24,h=Math.round(36*s),R=rng(77);
  return canvas(w,h,g=>{const x=a=>(a+12)*s,y=b=>(b+19)*s,box=(a,b,c,d,col)=>{g.fillStyle=col;g.fillRect(x(a),y(b),(c-a)*s,(d-b)*s)};
    if(k==='paris')v={...v,sur:'#b9654a',court:'#c26a4b',alt:'#bb6546',alt2:'#b05f45'};g.fillStyle=v.sur;g.fillRect(0,0,w,h);
    if(k==='wimb')for(let i=0;i<12;i++)if(i%2)box(-12,-19+i*3,12,-16+i*3,v.alt2);
    if(k==='mural'){const c=[['#ff4f9a',-8.6,-9.6,3.3],['#ffd23f',8.7,-12.6,3.1],['#19c3d6',8.2,1.4,3.7],['#ff7a2f',-8.4,4.4,3.5],['#7a4be0',-8.8,-16.2,2.7],['#46c08a',8.3,12,3.5],['#7a4be0',9,-5.4,2.4],['#ffd23f',-8.1,13.4,3.4],['#ff4f9a',0,14.6,2.3]];g.globalAlpha=.92;for(const[q,a,b,e]of c){g.fillStyle=q;g.beginPath();g.arc(x(a),y(b),e*s,0,7);g.fill()}g.lineWidth=.55*s;for(const[q,a,b,e]of c.slice(0,6)){g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(x(a),y(b),e*.62*s,0,7);g.stroke()}g.globalAlpha=1}
    if(k==='grid'){g.lineWidth=.05*s;for(let i=0;i<=24;i++){g.strokeStyle=i%4?'rgba(138,92,255,.34)':'rgba(255,63,180,.55)';g.beginPath();g.moveTo(x(i-12),0);g.lineTo(x(i-12),h);g.stroke()}for(let i=0;i<=36;i++){g.strokeStyle=i%4?'rgba(138,92,255,.34)':'rgba(255,63,180,.55)';g.beginPath();g.moveTo(0,y(i-19));g.lineTo(w,y(i-19));g.stroke()}}
    // a seam of tiles round the bathhouse court, and a floor counted off in eights by the river
    if(k==='tile'){const m=(q,t)=>'#'+mixc(v.sur,q,t).getHexString();for(let b=-19;b<17;b+=1.5)for(let a=-12;a<12;a+=1.5){g.fillStyle=m(R()<.5?'#ffffff':'#6a7a8a',.05+.13*R());g.fillRect(x(a)+2,y(b)+2,1.5*s-4,1.5*s-4)}}
    if(k==='count'){const m=(q,t)=>'#'+mixc(v.sur,q,t).getHexString();for(let i=0;i<9;i++)box(-12,-19+i*4,12,-17+i*4,m('#ffffff',.05));g.fillStyle=m('#ffffff',.5);g.textAlign='center';g.textBaseline='middle';g.font=`400 ${1.5*s}px "Passion One","Arial Black",sans-serif`;for(const q of[-7.0,7.0])for(let i=0;i<8;i++)g.fillText(String(i+1),x(q),y(-9.8+i*2.8))}
    if(k==='cobble'){const m=(q,t)=>'#'+mixc(v.sur,q,t).getHexString();g.fillStyle=m('#4a3a28',.35);g.fillRect(0,0,w,h);const u=1.6;for(let b=-1;b<24;b++)for(let a=-1;a<9;a++)for(let q=0;q<5;q++){const n=5+q*2;for(let i=0;i<n;i++){const t=Math.PI*(i+.5)/n,X0=(a+(b%2)*.5)*3.2-12+1.6,Y0=b*u-19+u,e=.28+q*.34;g.save();g.translate(x(X0+Math.cos(t)*e),y(Y0-Math.sin(t)*e));g.rotate(-t);g.fillStyle=m(R()<.5?'#fff6e0':'#8a7050',.34*R());g.fillRect(-.14*s,-.13*s,.28*s,.26*s);g.restore()}}}
    if(k==='deck'){for(let i=0;i<60;i++){const a=i*.4-12;box(a,-19,a+.385,17,'#'+mixc(v.sur,i%3?'#fff1d8':'#7a4f2c',.06+.16*R()).getHexString());for(let j=0;j<4;j++){g.globalAlpha=.35;box(a,-19+R()*36,a+.385,-19+R()*.03,'#6b4526');const z=-19+j*9+R()*8;box(a,z,a+.385,z+.05,'#6b4526');g.globalAlpha=1}}}
    if(k==='flag'){for(let i=0;i<30;i++)for(let j=0;j<44;j++)box(-12+i*.8+(j%2)*.4+.025,-19+j*.82+.025,-12+i*.8+(j%2)*.4+.775,-19+j*.82+.795,'#'+mixc(v.sur,R()<.5?'#ffffff':v.alt2,.35*R()).getHexString())}
    box(-D,-L,D,L,v.lane||'#'+mixc(v.court,v.sur,.62).getHexString());box(-Q,-L,Q,L,v.court);if(k==='wimb')for(let i=0;i<8;i++)if(i%2)box(-Q+i*1.029,-L,-Q+(i+1)*1.029,L,v.alt);
    const n=k==='wimb'?26000:9000;for(let i=0;i<n;i++){const a=R()*w,b=R()*h;g.globalAlpha=k==='wimb'?.10:.05;g.fillStyle=R()<.5?'#fff':'#0a1430';if(k==='wimb')g.fillRect(a,b,1.6,5+R()*7);else g.fillRect(a,b,1.6+R()*2,1.6+R()*2)}g.globalAlpha=1;
    if(k==='paris'){for(let i=0;i<170;i++){g.globalAlpha=.12;g.strokeStyle=R()<.55?'#f3b083':'#8f3d1a';g.lineWidth=2+R()*6;const a=R()*w,b=R()*h,l=(R()-.5)*2.6*s;g.beginPath();g.moveTo(a,b);g.lineTo(a+l,b+R()*12);g.stroke()}g.lineCap='round';for(const z of[-12.4,12.5])for(let i=0;i<16;i++){g.globalAlpha=.16;g.strokeStyle='#f2b48c';g.lineWidth=(.1+R()*.16)*s;const a=x((R()+R()-1)*4.6),b=y(z+(R()-.5)*1.4);g.beginPath();g.moveTo(a,b);g.lineTo(a+(R()-.5)*2.4*s,b+R()*8);g.stroke()}g.globalAlpha=1}
    if(k==='beach'){for(let i=0;i<60;i++){g.globalAlpha=.13;g.strokeStyle=i%2?'#fff0cc':'#a87a42';g.lineWidth=(.05+R()*.12)*s;const b=R()*h;g.beginPath();g.moveTo(0,b);for(let a=0;a<=w;a+=w/16)g.lineTo(a,b+.18*s*Math.sin(a/w*18+i));g.stroke()}for(let i=0;i<420;i++){g.globalAlpha=.16;g.fillStyle='#8f6535';const a=x((R()+R()-1)*9),b=y((R()<.5?-1:1)*(6+R()*8));g.beginPath();g.ellipse(a,b,.07*s,.13*s,R()*3,0,7);g.fill()}g.globalAlpha=1}
    if(k==='cliff'){for(let i=0;i<120;i++){g.globalAlpha=.11;g.strokeStyle=R()<.55?'#ffd0a6':'#8f3d1a';g.lineWidth=2+R()*6;const a=R()*w,b=R()*h,l=(R()-.5)*2.6*s;g.beginPath();g.moveTo(a,b);g.lineTo(a+l,b+R()*12);g.stroke()}g.globalAlpha=1}
    if(k==='wimb')for(const z of[-12.3,12.4])for(let i=0;i<150;i++){g.globalAlpha=.07;g.fillStyle='#dcc07a';g.beginPath();g.ellipse(x((R()+R()+R()-1.5)*3.6),y(z+(R()-.5)*1.9),(.3+R()*.5)*s,(.14+R()*.2)*s,R(),0,7);g.fill()}
    if(k==='melb'||k==='ny'||k==='roof')for(let i=0;i<70;i++){g.globalAlpha=.09;g.strokeStyle='#0b1a44';g.lineWidth=2+R()*4;const a=x(-5+R()*10),b=y((R()<.5?-1:1)*(9.6+R()*3.6)),l=(.2+R()*.7)*s;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+l*.5,b+6*(R()-.5),a+l,b);g.stroke()}
    g.globalAlpha=1;const ln=v.line||(k==='paris'?'#fff2e6':'#ffffff'),q=k==='beach'?.075:.055,t=(a,b,c,d)=>box(a,b,c,d,ln);
    for(const e of[-D,-Q,Q,D])t(e-q,-L,e+q,L);for(const e of[-L,L])t(-D-q,e-.075,D+q,e+.075);for(const e of[-X,X])t(-Q,e-q,Q,e+q);t(-q,-X,q,X);t(-q,-L,q,-L+.32);t(-q,L-.32,q,L);
    if(!v.free){const e=g.createLinearGradient(0,0,0,3.4*s);e.addColorStop(0,'rgba(8,14,40,.42)');e.addColorStop(1,'rgba(8,14,40,0)');g.fillStyle=e;g.fillRect(0,0,w,3.4*s)}
    const N=k==='ny'||time==='night'||time==='dusk';
    if(v.free){}else if(!N){const sx=time==='day'?-7.6:time==='late'?-6.4:-4.8;g.fillStyle=time==='day'?'rgba(10,22,70,.2)':'rgba(24,20,74,.24)';g.filter='blur(6px)';g.beginPath();g.moveTo(0,0);g.lineTo(x(sx-1),0);g.lineTo(x(sx+5),h);g.lineTo(0,h);g.fill();g.filter='none'}
    else{const r=g.createRadialGradient(w/2,h*.52,s*2,w/2,h*.52,s*17);r.addColorStop(0,'rgba(255,250,225,.1)');r.addColorStop(.55,'rgba(255,250,225,0)');r.addColorStop(1,'rgba(6,10,44,.4)');g.fillStyle=r;g.fillRect(0,0,w,h)}
  });
}
const std=(o)=>soft(new T.MeshStandardMaterial({roughness:.85,...o}));
const mesh=(g,m,p,cast=true,rec=true)=>{const x=new T.Mesh(g,m);x.castShadow=cast;x.receiveShadow=rec;p.add(x);return x};
const boxG=(a,b,c,x,y,z,col)=>flatUV(paint(put(new T.BoxGeometry(a,b,c),x,y,z),col));
/* ---------- the crowd: one drawing call for each of three kinds of fan ---------- */
function fanGeo(kind){
  const P=[],add=(g,part,head=0,up=null)=>{const n=g.attributes.position.count,a=new Float32Array(n).fill(part),h=new Float32Array(n).fill(head),u=new Float32Array(n*3);const q=up||g;for(let i=0;i<n*3;i++)u[i]=q.attributes.position.array[i];g.setAttribute('part',new T.BufferAttribute(a,1));g.setAttribute('isHead',new T.BufferAttribute(h,1));g.setAttribute('up',new T.BufferAttribute(u,3));g.deleteAttribute('uv');if(g.attributes.color)g.deleteAttribute('color');P.push(g)};
  const lf=(k,s=8,b=1)=>loft(k.map(r=>[...r,0,0,2.2,'#fff']),s,b);
  add(lf([[0,.2,.15],[.2,.2,.15],[.42,.235,.15],[.52,.17,.12],[.57,.07,.07]]),1);
  add(lf([[.52,.055,.055],[.66,.055,.055]],7,1),0);
  const hd=new T.SphereGeometry(.2,11,8);put(hd,0,.83,.01,0,0,0,[.92,1.1,.95]);add(hd,0,1);
  const ns=put(new T.SphereGeometry(.03,5,3),0,.8,.2);add(ns,0,1);for(const s of[-1,1])add(put(new T.SphereGeometry(.026,5,3),s*.072,.855,.172,0,0,0,[1,1.25,.6]),4,1);add(put(new T.TorusGeometry(.055,.009,3,5,Math.PI),0,.765,.176,.1,0,Math.PI),5,1);
  if(kind==='long'){const h=new T.SphereGeometry(.222,11,6,0,6.2832,0,1.75);put(h,0,.85,-.022,-.42);add(h,2,1);add(put(lf([[0,.2,.075],[-.22,.205,.08],[-.36,.15,.05]],9,2),0,.86,-.12),2,1)}
  else{const h=new T.SphereGeometry(.216,11,6,0,6.2832,0,1.5);put(h,0,.855,-.02,-.4);add(h,2,1)}
  if(kind==='hat'){add(put(lf([[0,.215,.222],[.07,.2,.21],[.12,.1,.1],[.125,.002,.002]],12,2),0,.93,-.01,-.1),3,1);add(put(lf([[0,.2,.2],[-.012,.34,.35],[.004,.34,.35],[.012,.2,.2]],14,1),0,.935,-.005,-.1),3,1)}
  for(const s of[-1,1]){const mk=(a,b,c)=>{const cu=new T.QuadraticBezierCurve3(new V3(...a),new V3(...b),new V3(...c));return new T.TubeGeometry(cu,4,.055,5,false)};const r=mk([s*.2,.46,0],[s*.33,.2,.04],[s*.15,.1,.24]),u=mk([s*.2,.46,0],[s*.42,.6,.05],[s*.33,.98,.06]);const n=r.attributes.position.count,pt=new Float32Array(n);add(r,1,0,u);const q=P.at(-1).attributes.part;for(let i=0;i<n;i++)q.setX(i,Math.floor(i/6)>=2?0:1);
    const h1=put(new T.SphereGeometry(.058,5,4),s*.15,.1,.25),h2=put(new T.SphereGeometry(.058,5,4),s*.335,1.02,.06);add(h1,0,0,h2)}
  // merge by hand: attributes differ from the shared helper
  for(const g of P){const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(!(Math.hypot(N.getX(i),N.getY(i),N.getZ(i))>1e-3))N.setXYZ(i,0,1,0)}
  let n=0,m=0;for(const g of P){n+=g.attributes.position.count;m+=g.index.count}const o=new T.BufferGeometry,I=new Uint16Array(m);for(const[k,z]of[['position',3],['normal',3],['up',3],['part',1],['isHead',1]]){const a=new Float32Array(n*z);let f=0;for(const g of P){a.set(g.attributes[k].array,f);f+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,z))}let f=0,b=0;for(const g of P){for(let i=0;i<g.index.count;i++)I[f++]=g.index.getX(i)+b;b+=g.attributes.position.count}o.setIndex(new T.BufferAttribute(I,1));return o;
}
let fanMat;const fanG={};
function crowdMat(){const m=new T.MeshStandardMaterial({roughness:.8});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uCheer:U.cheer,uBall:U.ball,uRim:RIM});
  s.vertexShader=`attribute vec3 up;attribute float part;attribute float isHead;attribute vec3 iSkin;attribute vec3 iTop;attribute vec3 iHair;attribute vec3 iHat;attribute vec3 iMisc;uniform float uT;uniform float uCheer;uniform vec3 uBall;varying vec3 vC;\nvec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}\nfloat hA(){vec3 w=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;return clamp(atan(uBall.x-w.x,uBall.z-w.z)-iMisc.y,-.9,.9)*.85;}\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;if(isHead>.5)objectNormal.xz=turn(objectNormal.xz,hA());')
   .replace('#include <begin_vertex>',`float on=smoothstep(iMisc.z-.12,iMisc.z+.12,uCheer);float ph=iMisc.x*6.283;vec3 transformed=mix(position,up,on*(.72+.28*sin(uT*9.+ph)));if(isHead>.5)transformed.xz=turn(transformed.xz,hA());transformed.y+=on*abs(sin(uT*7.5+ph))*.2+sin(uT*1.3+ph)*.008;transformed.x+=sin(uT*.7+ph)*.012*transformed.y;
     vC=part<.5?iSkin:part<1.5?iTop:part<2.5?iHair:part<3.5?iHat:part<4.5?vec3(.02,.016,.02):vec3(.3,.05,.05);vC*=mix(.62,1.,smoothstep(0.,.55,position.y));`);
  s.fragmentShader='varying vec3 vC;uniform vec3 uRim;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vC;').replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.4);outgoingLight+=uRim*f*.5*(.3+diffuseColor.rgb);if(!(dot(outgoingLight,vec3(1.))>=0.&&dot(outgoingLight,vec3(1.))<200.))outgoingLight=diffuseColor.rgb*.6;}\n#include <opaque_fragment>`)};return m}
function crowd(list,k,parent){
  const pal=CROWD[k],R=rng(19),by={short:[],long:[],hat:[]};for(const p of list){const u=R();by[u<pal.hat?'hat':u<pal.hat+(1-pal.hat)*.52?'short':'long'].push(p)}
  for(const kind in by){const l=by[kind];if(!l.length)continue;const g=(fanG[kind]??=fanGeo(kind)).clone(),n=l.length,m=new T.InstancedMesh(g,fanMat,n),mt=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,A3=()=>new Float32Array(n*3),sk=A3(),tp=A3(),hr=A3(),ht=A3(),ms=A3(),pk=a=>a[Math.floor(R()*a.length)],w=(a,i,c)=>{a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b};
    l.forEach((p,i)=>{const s=1.16+R()*.16;e.set(0,p[3]||0,0);q.setFromEuler(e);mt.compose(new V3(p[0]+(R()-.5)*.14,p[1]-(R()*.08),p[2]),q,new V3(s,s,s));m.setMatrixAt(i,mt);w(sk,i,C(pk(CROWD.skin)));w(tp,i,C(pk(pal.tops)));w(hr,i,C(pk(CROWD.hair)));w(ht,i,C(pk(pal.hats)));ms[i*3]=R();ms[i*3+1]=p[3]||0;ms[i*3+2]=.12+R()*.75});
    for(const[a,b]of[['iSkin',sk],['iTop',tp],['iHair',hr],['iHat',ht],['iMisc',ms]])g.setAttribute(a,new T.InstancedBufferAttribute(b,3));m.frustumCulled=false;m.receiveShadow=false;parent.add(m)}
}
/* ---------- the stadium ---------- */
function build(k,tm){
  tm=A.V[k].fix||tm;
  if(env&&env.k===k&&env.tm===tm)return;if(env){scene.remove(env.g);for(const m of env.mats||[]){m.map?.dispose();m.emissiveMap?.dispose();m.dispose()}env.g.traverse(o=>{if(o.isMesh&&!o.userData.keep){o.geometry.dispose();if(o.material.map&&o.userData.own){o.material.map.dispose();o.material.dispose()}}})}
  const v=A.V[k];scene.background=C(v.sky?.[tm]?.[0]||'#6aa8d8');const g=new T.Group,sg=new T.Group,N=k==='ny'||tm==='night'||tm==='dusk',Lt=LIGHT[k==='ny'&&tm!=='dusk'?'night':tm];const oldK=env?.k;env={g,k,tm,sg};g.add(sg);sg.visible=W/H>1.05;scene.add(g);
  const add=(ge,m,c=true,r=true)=>{const x=mesh(ge,m,g,c,r);x.userData.own=1;return x};
  // light
  const sun=hud.sun,hm=hud.hemi;sun.color.set(Lt.sun);sun.intensity=Lt.si;sun.position.set(...Lt.dir).multiplyScalar(2.2);sun.position.z+=-2;sun.target.position.set(0,0,-2);hm.color.set(Lt.sky);hm.groundColor.set(mixc(Lt.gr,v.court,.35));hm.intensity=Lt.hi;scene.environmentIntensity=Lt.env;RIM.value.set(Lt.rim).multiplyScalar(Lt.rk);post.uniforms.ex.value=Lt.ex;U.night.value=N?1:0;
  hud.tape.material.color.set(k==='beach'?'#ffd23f':'#ffffff');const court=add(put(new T.PlaneGeometry(24,36),0,0,-1,-Math.PI/2),std({map:courtTex(v,v.tex||k),roughness:(v.tex||k)==='wimb'?.95:v.rough??.82}),false);court.position.y=0;
  if(!ALT[k])add(put(new T.PlaneGeometry(260,260),0,-.03,-20,-Math.PI/2),std({color:mixc(v.sur,'#0b1230',.25)}),false);
  if(ALT[k]){                                  // no stadium here, just the place itself
    env.moves=ALT[k]({asp:()=>W/H,g,v,k,N,dk:tm==='night'?2:tm==='dusk'?1:0,add,crowd,std,mat:MAT.shoe,own(m){env.mats=[...(env.mats||[]),m]}});const Q=skyOf(k),sk=canvas(1680,Math.round(4*Q.h),(c,w,h)=>{farSky(c,w,h,v,k,tm);FAR[k]?.(c,w,h,v,y=>h-(y-Q.y0)/Q.h*h,tm)});add(put(new T.PlaneGeometry(Q.w,Q.h),0,Q.y0+Q.h/2,Q.z),new T.MeshBasicMaterial({map:sk,toneMapped:false}),false,false);
    // the painted sky carries on all the way round, for cameras that turn away from the far end
    {const r=Math.hypot(Q.w/2,Q.z)+6,n=Math.max(2,2*Math.round(Math.PI*r/Q.w)),k2=(2*Math.PI*r/n)/Q.w,cy=new T.CylinderGeometry(r,r,Q.h*k2,64,1,true),uv=cy.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*n+.5);env.sky=add(put(cy,0,Q.y0*k2+Q.h*k2/2,0),new T.MeshBasicMaterial({map:sk,toneMapped:false,side:T.BackSide}),false,false);sk.wrapS=T.MirroredRepeatWrapping;sk.needsUpdate=true}
    if(oldK!==k)people(v,k);return}
  // back wall with the name on it
  const hgt=2.5,wt=canvas(2048,128,(c,w,h)=>{c.fillStyle=v.wall;c.fillRect(0,0,w,h);const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.1)');gr.addColorStop(1,'rgba(0,0,20,.25)');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle=v.trim;c.fillRect(0,0,w,9);c.font='400 82px "Passion One","Arial Black",sans-serif';c.textAlign='center';c.fillStyle='#fff';for(const f of[.17,.5,.83])c.fillText(v.words,w*f,h*.74);for(const f of[.335,.665])A.motif(c,w*f,h*.55,30,v)});
  add(put(new T.PlaneGeometry(40,hgt),0,hgt/2,-18.5),std({map:wt,roughness:.6}),false);
  // stands
  const F2=[],B2=[];const rows=8,st=mixc(v.seat,'#0b1030',N?.45:.12),st2=mixc(v.seat,'#0b1030',N?.6:.34),B=[],F=[];
  for(let i=0;i<rows;i++){const y=hgt+i*.82,z=-19-i*1.12;B.push(boxG(64,.82,1.12,0,y-.41+.0,z-.56,()=>i%2?st:st2));for(let x=-24+(i%2)*.56;x<24.5;x+=1.12)if(((x*31+i*17)%13+13)%13>.9)F.push([x,y-.06,z-.42,0])}
  B.push(boxG(64,.5,.5,0,hgt+rows*.82+.1,-19-rows*1.12-.2,mixc(v.trim,'#ffffff',.05)),boxG(64,3.2,.4,0,hgt+rows*.82-1.4,-19-rows*1.12-.5,C(v.wall)));
  for(const s of[-1,1]){for(let i=0;i<8;i++){const y=1.25+i*.72,x=s*(13+i*1.08);B2.push(boxG(1.08,.72,37,x+s*.54,y-.36,-.4,()=>i%2?st:st2));for(let z=-17.6+(i%2)*.55;z<17;z+=1.12)if(((z*29+i*13)%11+11)%11>.9)F2.push([x+s*.4,y-.06,z,-s*Math.PI/2])}
    B2.push(boxG(.3,1.28,37,s*12.75,.64,-.4,C(v.wall)),boxG(.36,.12,37,s*12.75,1.3,-.4,C(v.trim)))}
  add(join(B),std({vertexColors:true}),false);crowd(F,k,g);{const x=mesh(join(B2),std({vertexColors:true}),sg,false,true);x.userData.own=1}crowd(F2,k,sg);
  // sky and skyline
  const sk=canvas(1600,640,(c,w,h)=>A.sky(c,w,h,k,tm));add(put(new T.PlaneGeometry(150,60),0,30-3,-62),new T.MeshBasicMaterial({map:sk,toneMapped:false}),false,false);
  props(g,v,k,N);if(oldK!==k)people(v,k);
}
function props(g,v,k,N){
  const P=[],w='#f6f7fb';
  for(const s of[-1,1]){const x=s*9.1,z=5.2;P.push(put(cap(.045,2.5,w),x,1.3,z));const cone=new T.ConeGeometry(1.55,.62,32,3,true);put(cone,x,2.72,z,.06*s,0,.06);const p=cone.attributes.position,cc=[C(v.trim),C('#ffffff')];P.push(flatUV(paint(cone,(a,b,c)=>cc[Math.floor(((Math.atan2(a-x,c-z)/6.28319+1)%1)*10)%2])));P.push(orb(.07,w));put(P.at(-1),x,3.06,z);
    P.push(boxG(1.5,.1,.55,x+s*.0,.52,z+.75,w),boxG(1.5,.55,.08,x,.88,z+1.02,w),boxG(.08,.5,.5,x-.66,.26,z+.75,w),boxG(.08,.5,.5,x+.66,.26,z+.75,w),boxG(.42,.62,.09,x+.25,.92,z+.99,v.trim),boxG(.72,.46,.42,x-1.25*s,.23,z+.55,v.wall),boxG(.74,.1,.44,x-1.25*s,.44,z+.55,'#ffffff'),put(cap(.16,.6,v.trim),x+.3,.17,z+.05,0,.3,Math.PI/2))}
  // umpire's chair
  const ux=-7.7,uz=-.1,q=mixc(v.wall,'#ffffff',.05);for(const a of[-1,1])for(const b of[-1,1])P.push(put(cap(.05,2.05,w),ux+a*.42,1.05,uz+b*.42,b*-.09,0,a*.09));for(const y of[.45,.95,1.45])P.push(put(cap(.035,.8,w),ux+.4,y,uz,Math.PI/2));P.push(boxG(1,.1,.95,ux,2.1,uz,q),boxG(.08,.75,.85,ux-.45,2.5,uz,q),boxG(1.2,.07,1.2,ux,4.72,uz,v.trim),put(cap(.03,2.5,w),ux-.5,3.4,uz-.45));
  if(k==='wimb'){const R=rng(4);for(let i=0;i<150;i++){const x=-13+i*.175+R()*.1;P.push(put(orb(.24+R()*.16,['#2f7d3f','#3f9150','#276b36'][i%3],7,5),x,.2+R()*.32,-18.1+R()*.2))}for(let i=0;i<190;i++)P.push(put(orb(.1+R()*.08,['#c08fd8','#8f72cc','#f0b4cc','#ffffff'][Math.floor(R()*4)],6,5),-13+R()*26,.38+R()*.42,-17.92+R()*.18))}
  else for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(10.2+i*.9);P.push(put(loft([[0,.24,.24,0,0,2,v.wall],[.42,.3,.3,0,0,2,v.wall]],14,2),x,0,-17.6),put(orb(.4,k==='paris'?'#4d8a4a':'#3f8f5c',9,7),x,.68,-17.6),put(orb(.27,k==='ny'?'#ff7a45':v.trim,8,6),x+.1,.92,-17.5))}
  const m=mesh(join(P),MAT.shoe,g);m.userData.keep=0;
  if(N&&!ALT[k]){const lm=new T.MeshBasicMaterial({color:'#fffbe6'}),gp=[];for(const s of[-1,1])for(let i=0;i<5;i++)for(let j=0;j<2;j++)gp.push(put(new T.CircleGeometry(.34,14),s*13+(i-2)*.86,13.4+j*.86,-31));const l=mesh(join(gp.map(x=>{x.deleteAttribute('uv');return flatUV(paint(x,'#fff'))})),lm,g,false,false);lm.color.multiplyScalar(3.2);const pl=[];for(const s of[-1,1])pl.push(boxG(.35,14,.35,s*13,6.5,-31.4,'#2b335e'),boxG(5,2.1,.3,s*13,13.8,-31.4,'#2b335e'));mesh(join(pl),MAT.shoe,g,false,false)}
}
const LOUD={style:'loud',n:null,skinV:'#c98357'},KIT={
 melb:{you:{high:1,sockBand:'#0f7f8c',short:'#ffffff',trim:'#0f7f8c'},opp:{...LOUD,a:'#f0436a',b:'#ffd84d',c:'#fff4e0',t:'#1fa89a',leaf:'#c22550',short:'#fff4e0',trim:'#1fa89a'}},
 paris:{you:{high:1,sockBand:'#d9412e',short:'#2456b0',trim:'#ffffff'},opp:{...LOUD,a:'#1f3f78',b:'#ffb93d',c:'#f6e6cf',t:'#e2603c',leaf:'#3d66ab',short:'#f6e6cf',trim:'#e2603c'}},
 wimb:{you:{high:1,b:'#cfe3d6',sockBand:'#2f8a55',short:'#ffffff',trim:'#2f8a55'},opp:{...LOUD,a:'#ffffff',b:'#c9a9e6',c:'#a9d6b8',t:'#8f62bd',leaf:'#ebe2f5',short:'#ffffff',trim:'#8f62bd'}},
 beach:{you:{high:1,sockBand:'#ff6f59',short:'#ff6f59',trim:'#ffffff'},opp:{...LOUD,a:'#19b5c9',b:'#ffd23f',c:'#ffffff',t:'#ff6f59',leaf:'#0f8a9c',short:'#ffd23f',trim:'#ff6f59'}},
 roof:{you:{high:1,sockBand:'#ff4f9a',short:'#2a2f6e',trim:'#ff4f9a'},opp:{...LOUD,a:'#5b35c9',b:'#ff4f9a',c:'#ffd23f',t:'#19c3d6',leaf:'#3a1f96',short:'#ffffff',trim:'#ff4f9a'}},
 cliff:{you:{high:1,sockBand:'#2f6fc0',short:'#2f6fc0',trim:'#ffffff'},opp:{...LOUD,a:'#ffffff',b:'#ffd92e',c:'#2f6fc0',t:'#2f6fc0',leaf:'#5fa04e',short:'#2f6fc0',trim:'#ffd92e'}},
 lagoon:{you:{high:1,sockBand:'#ff8a4a',short:'#14708c',trim:'#ff8a4a'},opp:{...LOUD,a:'#ff8a4a',b:'#fff0c4',c:'#38b8b0',t:'#14708c',leaf:'#d8642a',short:'#fff0c4',trim:'#14708c'}},
 bath:{you:{high:1,sockBand:'#4fb79c',short:'#ffffff',trim:'#2a4f9a'},opp:{...LOUD,a:'#2a4f9a',b:'#ffffff',c:'#8fd0c0',t:'#c0503a',leaf:'#1d3a78',short:'#ffffff',trim:'#2a4f9a'}},
 river:{you:{high:1,sockBand:'#ff6f9f',short:'#ffffff',trim:'#5a4a8a'},opp:{...LOUD,a:'#5a4a8a',b:'#ffb9c8',c:'#ffffff',t:'#3fae7a',leaf:'#3f3270',short:'#ffffff',trim:'#ff6f9f'}},
 neon:{you:{high:1,sockBand:'#36e4ff',short:'#1b1c4a',trim:'#36e4ff'},opp:{...LOUD,a:'#1b1c4a',b:'#ff3fb4',c:'#36e4ff',t:'#ffe14a',leaf:'#4a2ab0',short:'#ff3fb4',trim:'#ffe14a'}},
 plaza:{you:{high:1,sockBand:'#c8322b',short:'#ffffff',trim:'#2f7d6a'},opp:{...LOUD,a:'#c8322b',b:'#ffd23f',c:'#fff4e0',t:'#2f7d6a',leaf:'#8f1f22',short:'#fff4e0',trim:'#2f7d6a'}},
 ny:{you:{high:1,sockBand:'#ffd400',short:'#141c42',trim:'#ffd400',sock:'#ffffff'},opp:{...LOUD,a:'#ff6a3d',b:'#ffe14d',c:'#ffffff',t:'#5b35c9',leaf:'#d63f7a',short:'#1d2347',trim:'#ffe14d'}}};
const JK={melb:{trouser:true,short:'#24386e'},paris:{trouser:true,short:'#2b3f73'},wimb:{long:true,trouser:true,short:'#f3ead6',sl:'#2d4a8c'},ny:{trouser:true,short:'#1a2147'},beach:{short:'#1d63bd'},roof:{trouser:true,short:'#2a2f6e'},cliff:{trouser:true,short:'#f6efe0'}},HC={melb:['#f4dca6','#1d63bd'],paris:['#2b3f73','#2b3f73'],wimb:['#f2dfa8','#2d4a8c'],ny:['#ff7a45','#1a2147'],beach:['#f4dca6','#ff6f59'],roof:['#2a2f6e','#ff4f9a'],cliff:['#f7e6ba','#2f6fc0']},KC={melb:['#1d63bd','#ffd23f'],paris:['#d9412e','#d9412e'],wimb:['#27407c','#6d3f98'],ny:['#2f5fb8','#ff7a45'],beach:['#ff6f59','#ffd23f'],roof:['#ff4f9a','#ffffff'],cliff:['#2f6fc0','#ffd92e']};
function people(v,k){
  if(cast)for(const p of cast.all){scene.remove(p.root);p.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
  const ky={...v.you,...(KIT[k].you||{}),racket:v.you.t==='#ffffff'?'#24408c':v.you.t,racket2:v.trim},ko={...v.opp,...(KIT[k].opp||{}),racket:'#23283f',racket2:v.trim};if(k==='wimb')ky.racket='#2f8a55',ko.racket='#6d3f98';
  const base={chip:{...CHIP,hatA:'#ffffff',hatB:'#ffffff'},lobbo:LOBBO},man=(id,kit)=>{const L=id+'S',b=base[id]||PLAYERS[id].look;return new Person(LIFE[L]?{...b,life:L,tall:SIZE[id][0],wide:SIZE[id][1],cool:0}:b,base[id]?kit:PLAYERS[id].kit,{hero:1,racket:1})},you=man(whoId,ky),opp=man(rivId,ko),jk={...v.judge?.kit,...JK[k]},hc=HC[k],kc=KC[k],J=[1,5,8,4],Kd=[2,3,6,4];
  const free=!!v.free,judges=free?[]:J.map((c,i)=>new Person({...CAST[c],hat:v.judge.hat,hatA:hc[0],hatB:hc[1]},jk,{mood:'set'})),kids=free?[]:Kd.map((c,i)=>new Person({...CAST[c],hat:i%2||k==='paris'?v.kid.hat:'cap',hatA:kc[0],hatB:kc[1]},{...v.kid.kit,short:k==='ny'?'#1a2147':v.kid.kit.b==='#fff'?'#27407c':v.kid.kit.b},{mood:'smile'})),ump=free?null:new Person({...CAST[0],hat:v.judge.hat,hatA:hc[0],hatB:hc[1]},jk,{mood:'set'});
  cast={you,opp,judges,kids,ump,all:[you,opp,...judges,...kids,...(ump?[ump]:[])],ghosts:null,ko};for(const p of cast.all)scene.add(p.root);
}
let whoId='chip',rivId='lobbo';const has3=id=>!!LIFE[id+'S'],need=ids=>Promise.all(ids.map(id=>has3(id)?0:body3('life/',id+'S'))),redo=()=>{if(env&&cast)people(A.V[env.k],env.k)};
function who(id){if(id===whoId)return;whoId=id;if(!ready)return;has3(id)?redo():need([id]).then(()=>whoId===id&&redo(),()=>{})}
function rival(id){if(id===rivId)return;rivId=id;if(!ready)return;has3(id)?redo():need([id]).then(()=>rivId===id&&redo(),()=>{})}
/* ---------- things that stay between venues ---------- */
function fixed(){
  const sun=new T.DirectionalLight('#fff',2.6);sun.castShadow=true;const m=quality>1.3?2048:1024;sun.shadow.mapSize.set(m,m);Object.assign(sun.shadow.camera,{left:-13,right:13,top:17,bottom:-17,near:4,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3.2;const hemi=new T.HemisphereLight('#fff','#888',.9);scene.add(sun,sun.target,hemi);hud.sun=sun;hud.hemi=hemi;
  // net
  const nt=canvas(128,128,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.strokeStyle='#fff';g.lineWidth=11;g.strokeRect(0,0,w,w)});nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.repeat.set(76,Math.round(6*NK));nt.colorSpace=T.NoColorSpace;
  hud.netM=new T.Mesh(new T.PlaneGeometry(12.1,.96,110,5),new T.MeshStandardMaterial({color:'#e9ecf6',alphaMap:nt,transparent:true,side:T.DoubleSide,roughness:.9,depthWrite:false}));hud.netB=new T.Mesh(new T.PlaneGeometry(12.1,.96,110,1),new T.MeshBasicMaterial({color:'#0c1030',transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));
  hud.tape=new T.Mesh(new T.BoxGeometry(12.1,TP,.08,110,1,1),soft(new T.MeshStandardMaterial({color:'#fff',roughness:.8})));hud.tape.castShadow=true;hud.netM.renderOrder=3;hud.netB.renderOrder=2;hud.netS=new T.Mesh(new T.PlaneGeometry(12.1,.95*NK),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
  const n=new T.Group;n.add(hud.netM,hud.netB,hud.tape);const p=[];for(const s of[-1,1])p.push(put(cap(.085,1.08*NK-.05,'#25305c'),s*6.08,.54*NK,0),put(orb(.115,'#ffffff',10,8),s*6.08,1.08*NK+.09,0));p.push(boxG(.09,.9*NK,.05,0,.45*NK,0,'#ffffff'));const pm=new T.Mesh(join(p),MAT.shoe);pm.castShadow=true;n.add(pm);scene.add(n);hud.net=n;n.scale.y=KZ;netShape(0,0,0);
  // ball
  const bt=canvas(256,128,(g,w,h)=>{g.fillStyle='#d6ee2e';g.fillRect(0,0,w,h);const R=rng(2);for(let i=0;i<2600;i++){g.fillStyle=R()<.5?'rgba(255,255,170,.35)':'rgba(120,150,0,.22)';g.fillRect(R()*w,R()*h,2,1.4)}g.strokeStyle='#ffffff';g.lineWidth=6.5;g.beginPath();for(let i=0;i<=80;i++){const a=i/80*6.28319,y=h/2+Math.sin(a*2)*h*.27;i?g.lineTo(i/80*w,y):g.moveTo(0,y)}g.stroke()});
  hud.ball=new T.Mesh(new T.SphereGeometry(1,28,20),soft(new T.MeshStandardMaterial({map:bt,roughness:.75,emissive:'#b8d400',emissiveIntensity:.16})));hud.ball.castShadow=true;scene.add(hud.ball);
  const blob=canvas(64,64,(g,w)=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(6,10,40,.75)');r.addColorStop(.5,'rgba(6,10,40,.36)');r.addColorStop(1,'rgba(6,10,40,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
  hud.blobM=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});hud.blobs=Array.from({length:13},()=>{const m=new T.Mesh(put(new T.PlaneGeometry(1,1),0,.012,0,-Math.PI/2),hud.blobM);m.renderOrder=1;scene.add(m);return m});
  // trail, floor marks
  const tg=new T.BufferGeometry;tg.setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3));tg.setAttribute('color',new T.BufferAttribute(new Float32Array(24*4),4));const ti=[];for(let i=0;i<11;i++)ti.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ti);hud.trail=new T.Mesh(tg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));hud.trail.frustumCulled=false;hud.trail.renderOrder=4;scene.add(hud.trail);
  hud.swish=[0,1].map(()=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(SWN*6),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(new Float32Array(SWN*8),4).setUsage(T.DynamicDrawUsage));const I=[];for(let i=0;i<SWN-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);const m=new T.Mesh(g,hud.trail.material);m.frustumCulled=false;m.renderOrder=5;m.visible=false;scene.add(m);return m});
  {const n=SKN,g=new T.BufferGeometry,I=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*9),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*12),4).setUsage(T.DynamicDrawUsage));for(let i=0;i<n-1;i++)for(const k of[0,1]){const a=i*3+k;I.push(a,a+1,a+3,a+1,a+4,a+3)}g.setIndex(I);hud.streak=new T.Mesh(g,hud.trail.material);hud.streak.frustumCulled=false;hud.streak.renderOrder=4;hud.streak.visible=false;scene.add(hud.streak)}
  const wg=tg.clone();hud.wake=new T.Mesh(wg,hud.trail.material);hud.wake.frustumCulled=false;hud.wake.renderOrder=2;scene.add(hud.wake);
  hud.mark=new T.Mesh(put(new T.CircleGeometry(.2,20),0,.014,0,-Math.PI/2,0,0,[1,1,.62]),new T.MeshBasicMaterial({color:'#123',transparent:true,opacity:.5,depthWrite:false}));hud.mark.visible=false;scene.add(hud.mark);
  // painted on the court under everybody: the glow at your feet, the safe map on his side, and the angles you have
  const flat=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m},fade=(o={})=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,...o});
  {const t=canvas(128,128,x=>{const g=x.createRadialGradient(64,64,8,64,64,63);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.62,'rgba(255,255,255,.34)');g.addColorStop(.74,'rgba(255,255,255,1)');g.addColorStop(.84,'rgba(255,255,255,1)');g.addColorStop(.87,'rgba(12,24,60,.62)');g.addColorStop(.93,'rgba(12,24,60,.42)');g.addColorStop(1,'rgba(12,24,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
   hud.glow=flat(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),fade({map:t}));hud.glow.position.y=.017;hud.glow.renderOrder=3}
  {const t=canvas(256,256,x=>{x.translate(128,128);for(const[w,c]of[[15,'rgba(12,24,60,.55)'],[8.5,'#ffffff']]){x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';for(let i=0;i<4;i++){x.beginPath();x.arc(0,0,112,i*Math.PI/2+.22,i*Math.PI/2+1.35);x.stroke()}}});
   hud.lockR=flat(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),fade({map:t}));hud.lockR.renderOrder=3}
  hud.map=flat(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),fade({map:mapPic(null,66,78)}));hud.map.position.y=.012;hud.map.renderOrder=1;
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(33),3));g.setIndex([0,1,2,3,4,5,3,5,6,7,8,9,7,9,10]);g.addGroup(0,3,0);g.addGroup(3,12,1);hud.fan=flat(g,[fade({color:'#ffffff',side:T.DoubleSide}),fade({color:'#ffffff',side:T.DoubleSide})]);hud.fan.position.y=.015;hud.fan.renderOrder=2}
  const N=90,dg=new T.BufferGeometry;hud.dust=Array.from({length:N},()=>({l:0}));const dm=new T.InstancedMesh(new T.SphereGeometry(1,7,6),new T.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.55,roughness:1,depthWrite:false}),N);dm.frustumCulled=false;dm.count=0;hud.dustM=dm;scene.add(dm);
  hud.fxs=new FX(scene);hud.props=new Props(scene,MAT.shoe);
  {// the cup: a gold trophy with a tennis ball in it, and a stand
    const g='#ffc93a',hi='#ffe58a',L=[],pr=[[0,.09],[.115,.09],[.12,.115],[.06,.145],[.036,.19],[.034,.235],[.056,.255],[.036,.28],[.06,.315],[.135,.375],[.185,.46],[.205,.56],[.212,.64],[.226,.652],[.222,.668],[.198,.668],[.19,.56],[.15,.44],[.0,.40]].map(p=>new T.Vector2(...p));
    L.push(flatUV(paint(new T.LatheGeometry(pr,40),(x,y)=>C(y>.62?hi:g))));for(const s of[-1,1])L.push(put(flatUV(paint(new T.TorusGeometry(.105,.017,10,26,Math.PI*1.12),g)),s*.205,.53,0,0,0,s>0?-Math.PI*.56:Math.PI*.44,[1,1.15,1]));for(let i=0;i<9;i++){const a=(i-4)*.16;L.push(put(orb(.0085,hi,8,6),Math.sin(a)*.203,.50,Math.cos(a)*.203))}
    const cup=hud.cup=new T.Group,m1=new T.Mesh(join(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.5,envMapIntensity:2.4,emissive:'#b87400',emissiveIntensity:.42})),m2=new T.Mesh(join([put(cap(.001,.001,'#1c2140'),0,-1,0),flatUV(paint(new T.CylinderGeometry(.125,.15,.10,32),'#1c2140')).translate(0,.05,0)]),MAT.eye),b=new T.Mesh(new T.SphereGeometry(.15,24,16),hud.ball.material);b.position.y=.70;for(const m of[m1,m2,b]){m.castShadow=true;m.frustumCulled=false;cup.add(m)}cup.visible=false;scene.add(cup);
    const st=hud.stand=new T.Mesh(join([flatUV(paint(new T.CylinderGeometry(.46,.52,.62,40),'#ffffff')).translate(0,.31,0),flatUV(paint(new T.CylinderGeometry(.50,.50,.07,40),'#ffd23f')).translate(0,.645,0),flatUV(paint(new T.CylinderGeometry(.55,.57,.09,40),'#ffd23f')).translate(0,.045,0)]),MAT.shoe);st.castShadow=st.receiveShadow=true;st.visible=false;scene.add(st)}
  hud.spark=new T.Mesh(new T.ShapeGeometry((()=>{const s=new T.Shape;for(let i=0;i<20;i++){const r=i%2?.42:1,a=i*.31416;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0)}return s})()),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,depthWrite:false,side:T.DoubleSide}));hud.spark.visible=false;hud.spark.renderOrder=6;scene.add(hud.spark);
}
// the same height the ball has to clear (phys.js). The tape sits just under it
const NK=1.5,TP=.15,sag=x=>NK*(1.08-.13*(1-Math.pow(Math.abs(x)/6.05,1.6)))-TP/2;
function netShape(rip,x0,t){const A1=rip?rip*Math.cos(t*26):0,f=x=>A1*Math.exp(-Math.pow((x-x0)/.75,2));
  for(const m of[hud.netM,hud.netB]){const p=m.geometry.attributes.position,r=m.geometry.parameters.heightSegments,c=111;for(let j=0;j<=r;j++)for(let i=0;i<c;i++){const x=-6.05+i*.11,k=1-j/r,h=sag(x);p.setXYZ(j*c+i,x,.03+(h-.03)*k+f(x)*.22*k,f(x)*.9*k)}p.needsUpdate=true}
  const p=hud.tape.geometry.attributes.position;hud.tape0??=p.array.slice();const b=hud.tape0;for(let i=0;i<p.count;i++){const x=b[i*3];p.setXYZ(i,x,b[i*3+1]+sag(x)+f(x)*.22,b[i*3+2]+f(x)*.9)}p.needsUpdate=true}
/* ---------- focus blur, tone and vignette ---------- */
function makePost(){
  const m=new T.ShaderMaterial({uniforms:{c:{value:null},d:{value:null},near:{value:.1},far:{value:200},foc:{value:40},rng:{value:20},amt:{value:0},asp:{value:1},ex:{value:1},vig:{value:.25},bar:{value:0},flash:{value:0},taps:{value:28}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D c;uniform sampler2D d;uniform float near,far,foc,rng,amt,asp,ex,vig,bar,flash,taps;
    float dist(vec2 p){float z=texture2D(d,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
    float coc(float z){return clamp((abs(z-foc)-rng)/(rng*1.6+.35*foc),0.,1.);}
    vec3 neutral(vec3 k){float s=.8-.04,ds=.15,x=min(k.r,min(k.g,k.b)),o=x<.08?x-6.25*x*x:.04;k-=o;float p=max(k.r,max(k.g,k.b));if(p<s)return k;float q=1.-s,np=1.-q*q/(p+q-s);k*=np/p;float g=1.-1./(ds*(p-np)+1.);return mix(k,vec3(np),g);}
    vec3 px(vec2 p){vec3 t=texture2D(c,p).rgb;if(!(dot(t,vec3(1.))>=0.&&dot(t,vec3(1.))<200.))t=texture2D(c,p+vec2(.012,.004)).rgb;if(!(dot(t,vec3(1.))>=0.&&dot(t,vec3(1.))<200.))return vec3(.2);return clamp(t,vec3(0.),vec3(30.));}
    void main(){vec3 col=px(u);
      float z0=dist(u),r0=coc(z0)*amt;if(amt>.001&&(r0>.0006||foc-rng>2.)){vec3 s=col;float w=1.,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(float i=1.;i<=taps;i++){float a=i*2.39996+jt*6.28318,r=sqrt((i-.5*jt)/taps)*amt;vec2 p=u+vec2(cos(a)/asp,sin(a))*r;float zs=dist(p),rs=coc(zs)*amt;if(zs>z0+.3)rs=min(rs,r0*1.6);float k=smoothstep(r-.0025,r+.0015,max(rs,min(r0,rs+r0*.6)));vec3 t=min(px(p),vec3(3.));s+=t*k;w+=k;}col=s/w;}
      float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,1.03)*ex;vec2 q=u-.5;col*=1.-vig*smoothstep(.32,.95,length(q*vec2(1.,1.08))*1.35);col=neutral(max(col,0.));col+=flash;
      col=mix(col*12.92,1.055*pow(max(col,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,col));
      if(u.y<bar||u.y>1.-bar)col=vec3(.035,.06,.17);gl_FragColor=vec4(col,1.);}`});
  const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;const s=new T.Scene;s.add(q);m.scene=s;m.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);return m;
}
function render(focus,range,amt,vig=.25,bar=0,taps=28){
  cam.updateMatrixWorld();if(plainer>2){ren.setRenderTarget(null);ren.render(scene,cam);return}const u=post.uniforms;u.near.value=cam.near;u.far.value=cam.far;u.foc.value=focus;u.rng.value=range;u.amt.value=amt;u.vig.value=vig;u.bar.value=bar;u.taps.value=taps;ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);u.c.value=rt.texture;u.d.value=rt.depthTexture;ren.render(post.scene,post.cam);
}
/* ---------- camera ---------- */
const PV=new V3;
function aimCam(pos,look,fov){cam.position.copy(pos);cam.fov=fov;cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();if(cast)for(const p of[cast.you,cast.opp])if(p.life){const d=cam.position.distanceTo(_lp.setFromMatrixPosition(p.root.matrixWorld)),px=2*p.root.scale.y/(2*Math.tan(fov/114.592)*d)*H*quality;p.life.lod(px>620?0:1)}}
const _lp=new V3;
// finds the tightest view from a spot that still shows everything it must: the near edge, both sides and the top
function frameOf(pos,bot,side,top,room=0){const roof=1-2*room/H;let lo=8,hi=75;const look=new V3;for(let i=0;i<28;i++){const f=(lo+hi)/2;let a=-60,b=20;for(let j=0;j<26;j++){const m=(a+b)/2;look.set(0,0,m);aimCam(pos,look,f);PV.copy(bot).project(cam);PV.y>-.995?b=m:a=m}let ok=true;for(const q of side){PV.copy(q).project(cam);if(Math.abs(PV.x)>1)ok=false}PV.copy(top).project(cam);if(ok&&PV.y<=roof)hi=f;else lo=f}return{pos,look:look.clone(),fov:hi}}
// far enough back and up to place a ball anywhere on his side. At the net it comes down and in, with his whole side still in view
const close0={pos:new V3,look:new V3,fov:30},base1={pos:new V3,look:new V3,fov:30},close1={pos:new V3,look:new V3,fov:30};
/* The everyday view sits low behind your player, like tennis on TV or lower. His side is a thin strip from here, so a press finds the best spot near your thumb (thumb() in game.js).
   side: how far out of the middle you still see at your own baseline. The camera slides over with you (follow), so the corners can be out of the picture.
   On a big point it's one step lower (base1, close1), and it stays there for the whole point, so nothing swoops while you play. [up, back] at the baseline, then at the net */
const VIEW={low:[[7.6,23.6],[7.6,15.4]],big:[[6.2,23],[6.4,14.8]],side:3.4,follow:.36};
function frameCourt(){const r=W/H,tall=r<1.15,k=S((1.15-r)/.55),q=(x,y,z)=>new V3(x,y,z);
  for(const[n,a,b]of[['low',base,close0],['big',base1,close1]]){const[[u,z],[cu,cz]]=VIEW[n];
    Object.assign(a,tall?frameOf(q(0,u*lerp(.78,1,k),z+1.2*(1-k)),q(0,0,lerp(15.2,14.9,k)),[q(lerp(5.9,VIEW.side,k),0,12.3),q(5.9,0,-L)],q(0,3.45,-15.4),k*34):frameOf(q(0,u*.9,z+1),q(0,0,15.2),[q(8,0,12.5)],q(0,5.4,-20)));
    Object.assign(b,tall?frameOf(q(0,cu*lerp(.8,1,k),cz+.8*(1-k)),q(0,0,lerp(5.6,5.8,k)),[q(5.0,0,1.5),q(5.9,0,-L)],q(0,3.2,-14.2),k*30):frameOf(q(0,cu*.9,cz+1.2),q(0,0,6),[q(7.4,0,2)],q(0,4.2,-17)))}
}
// a few phones can't draw into the smooth, deep kind of picture this starts with, and show black instead. So the first frames get looked at, and it steps down to a plainer kind until there's something to see
let plainer=0,looked=0;
function look1(){if(looked>2)return;const x=ren.getContext(),p=new Uint8Array(4),w=ren.domElement.width,h=ren.domElement.height;let s=0;for(const[a,b]of[[.2,.3],[.5,.15],[.8,.3],[.5,.6],[.3,.85],[.7,.9]]){x.readPixels(Math.floor(a*w),Math.floor(b*h),1,1,x.RGBA,x.UNSIGNED_BYTE,p);s+=p[0]+p[1]+p[2]}if(s<24&&plainer<3){plainer++;looked=0;fit(W,H,true)}else looked++}
let fitKey='';function fit(w,h,again){const key=[w,h,quality].join();if(key===fitKey&&!again)return;fitKey=key;W=w;H=h;const pr=Math.min(quality,devicePixelRatio||1);ren.setPixelRatio(1);ren.setSize(Math.round(w*pr),Math.round(h*pr),false);rt?.dispose();rt=new T.WebGLRenderTarget(Math.round(w*pr),Math.round(h*pr),{type:plainer>1?T.UnsignedByteType:T.HalfFloatType,samples:plainer?0:4,depthTexture:new T.DepthTexture(Math.round(w*pr),Math.round(h*pr))});post.uniforms.asp.value=w/h;cam.aspect=w/h;frameCourt();if(env)env.sg.visible=w/h>1.05}
function clock0(){return time}
function set(k,tm){ven=k||ven;time=tm||time;if(W&&ready){const was=env;build(ven,time);if(env!==was){single();warm()}}}
const P=(x,y,z=0)=>{PV.set(x,z,y).project(cam);const p=[W/2+PV.x*W/2,H/2-PV.y*H/2,0],q=new V3(x+1,z,y).project(cam);p[2]=(q.x-PV.x)*W/2;return p};
const ray=new T.Raycaster,PL=new T.Plane(new V3(0,1,0),0),unP=(sx,sy)=>{ray.setFromCamera(new T.Vector2(sx/W*2-1,1-sy/H*2),cam);const o=new V3;return ray.ray.intersectPlane(PL,o)?[o.x,o.z]:null};
/* ---------- per frame ---------- */
const drift=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
let bi=0;const blobAt=(x,z,s,y=0)=>{const m=hud.blobs[bi++];if(!m)return;const k=s/(1+y*.5);m.visible=true;m.position.set(x,0,z);m.scale.set(k,1,k*.72)};
// what the ball leaves behind: bright down the middle, nothing at the edges, thinner and fainter the older it is, and quieter up close
const SKN=30;function streak(L,col){
  const M=hud.streak,g=M.geometry.attributes,n=L.length,K=C(col),e=new V3,s=new V3,d=new V3,h=new V3(...L[n-1]),far=S((cam.position.distanceTo(h)-5)/16,.42,1),kink=i=>i>0&&i<n-1&&L[i][1]<L[i-1][1]&&L[i][1]<L[i+1][1],at=q=>{const x=S(q,0,n-1.001),i=Math.floor(x),u=x-i,b=L[i],c=L[i+1],a=kink(i)||!i?b:L[i-1],z=kink(i+1)||i+2>=n?c:L[i+2];return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-z[k])*u*u+(3*b[k]-a[k]-3*c[k]+z[k])*u*u*u))};
  M.visible=true;for(let i=0;i<SKN;i++){const u=i/(SKN-1),q=at(u*(n-1)),a=at(u*(n-1)-.35),b=at(u*(n-1)+.35);d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);e.copy(cam.position).sub(PV.set(...q));s.crossVectors(d,e).normalize().multiplyScalar(.19*Math.pow(u,.75));const al=Math.pow(u,1.5)*far;for(let k=-1;k<2;k++){const j=i*3+k+1;g.position.setXYZ(j,q[0]+s.x*k,q[1]+s.y*k,q[2]+s.z*k);g.color.setXYZW(j,K.r,K.g,K.b,k?0:al)}}g.position.needsUpdate=g.color.needsUpdate=true}
function strip(mesh,pts,w,col,al){                // camera-facing ribbon
  const p=mesh.geometry.attributes.position,c=mesh.geometry.attributes.color,n=Math.min(12,pts.length);mesh.visible=n>2;if(n<3)return;const e=new V3,s=new V3,d=new V3,K=C(col);
  for(let i=0;i<12;i++){const q=pts[Math.min(i,n-1)],o=pts[Math.min(i+1,n-1)],r=pts[Math.max(0,Math.min(i,n-1)-1)];d.set(o[0]-r[0],o[1]-r[1],o[2]-r[2]);e.copy(cam.position).sub(PV.set(...q));s.crossVectors(d,e).normalize().multiplyScalar(w*(i/n));p.setXYZ(i*2,q[0]+s.x,q[1]+s.y,q[2]+s.z);p.setXYZ(i*2+1,q[0]-s.x,q[1]-s.y,q[2]-s.z);const a=i<n?al*(i/n)**1.3:0;c.setXYZW(i*2,K.r,K.g,K.b,a);c.setXYZW(i*2+1,K.r,K.g,K.b,a)}p.needsUpdate=c.needsUpdate=true}
const puff=(x,y,z,n,col,sp=1,r=.1)=>{hud.dustM.material.color.set(col);for(let i=0,k=0;i<hud.dust.length&&k<n;i++)if(hud.dust[i].l<=0){const a=Math.random()*6.28,v=sp*(.5+Math.random());hud.dust[i]={l:1,x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vy:.5*sp+Math.random()*sp,r:r*(.6+Math.random()*.8)};k++}};
const _dm=new T.Matrix4;let dustT=0;
function dust(dt){let n=0;for(const d of hud.dust){if(d.l<=0)continue;d.l-=dt*2.1;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y=Math.max(.02,d.y+d.vy*dt);d.vx*=.95;d.vz*=.95;d.vy-=1.6*dt;const s=d.r*(1.9-d.l*.9)*S(d.l*2.4);if(d.l>0){_dm.makeScale(s,s,s).setPosition(d.x,d.y,d.z);hud.dustM.setMatrixAt(n++,_dm)}}hud.dustM.count=n;hud.dustM.instanceMatrix.needsUpdate=true}
const LB=new V3;
const ST={};
function settle(key,o,dt){if(o.mo||o.pose)return o;const s=ST[key]??={x:o.x,y:o.y,ox:0,oy:0};const jx=o.x-s.x,jy=o.y-s.y;if(hud.fresh||Math.hypot(jx,jy)>3.4){s.ox=s.oy=0}else if(Math.hypot(jx,jy)>.32){s.ox-=jx;s.oy-=jy}s.x=o.x;s.y=o.y;const k=Math.exp(-dt*7);s.ox*=k;s.oy*=k;return{...o,x:o.x+s.ox,y:o.y+s.oy}}
const GB=.13;                                     // the drawn ball is bigger than a real one, so this is how high its middle sits when it's on the ground
const actor=w=>{const me=w==='you',p=cast[w],s=me?SY:SO;return{p,me,s,face:me?Math.PI:0,w:s*(p.c.wide||1),h:s*(p.c.tall||1)}};
const bodyOut=(q,v)=>{const c=Math.cos(q.face),s=Math.sin(q.face);return[(v[0]*c+v[2]*s)*q.w,(-v[0]*s+v[2]*c)*q.w,v[1]*q.h-GB]};
// where the strings meet the ball, measured from the player's own spot on the court: [across, along, height]
const spot=(w,id,f=0)=>bodyOut(actor(w),sweet(id,f,actor(w).p.sx));
const palm=(w,id,f)=>{const P=stroke(id,f,actor(w).p.sx);return bodyOut(actor(w),[P.L[0],P.L[1]+.09,P.L[2]+.02])};
const go=(w,id,f)=>shift(id,f)*actor(w).s*(w==='you'?-1:1);
let planN=0;const still_={};
const out=(w,v)=>bodyOut(actor(w),v),up=(w,z)=>(z+GB)/actor(w).h;
function serveFeet(w,A){const q=actor(w),g=n=>{const r=STROKE.serve[n][0],c=Math.cos(q.face),s=Math.sin(q.face);return[A[0]+(r[1]*c+r[3]*s)*q.w,A[1]+(-r[1]*s+r[3]*c)*q.w,q.face+r[4]]};return{R:g('R'),L:g('L')}}
// a frozen moment for the tape
function still(w,A,id,f){const key=[w,A.map(v=>v.toFixed(2)),id,ven,whoId,rivId].join();const pl=still_[key]??=plan(w,{at:()=>A,T:2,feet:null,hit:f==null?null:{id,t:2,at:A}});return{plan:pl,tau:f==null?0:2+f,st:f==null?[]:[{id,f}]}}
function plan(w,o){const q=actor(w),l=q.p.last,pl=new Plan({...o,face:o.face??q.face,s:q.w,feet:o.feet===null||!l||l.cut?null:l.feet});pl.id=++planN;return pl}
const _bv=new V3;
// a sliding shoe leaves a line on the court. It fades over a few seconds. Clay shows it best
const CLAY={paris:['#f6c3a0','#eab18c'],beach:['#9c6f38','#ecd2a2']},SKN2=160,_sm=new T.Matrix4,_sq=new T.Quaternion,_sv=new V3,_ss=new V3,UPV=new V3(0,1,0);
function skids(){if(hud.skid)return hud.skid;const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),SKN2);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(SKN2*3),3);
  const al=new T.InstancedBufferAttribute(new Float32Array(SKN2),1);g.setAttribute('al',al);m.material.onBeforeCompile=q=>{q.vertexShader='attribute float al;varying float vAl;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAl=al;');q.fragmentShader='varying float vAl;\n'+q.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vAl;\n#include <opaque_fragment>')};m.frustumCulled=false;m.renderOrder=1;scene.add(m);return hud.skid={m,al,L:Array.from({length:SKN2},()=>({l:0})),i:0,g}}
function skidAt(a,b,k){const K=skids(),d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.004)return;const i=K.i=(K.i+1)%SKN2;_sq.setFromAxisAngle(UPV,Math.atan2(b.x-a.x,b.y-a.y));_sm.compose(_sv.set((a.x+b.x)/2,.012,(a.y+b.y)/2),_sq,_ss.set(.12*(.6+.4*k),1,d+.002));K.m.setMatrixAt(i,_sm);K.m.instanceMatrix.needsUpdate=true;K.L[i].l=1;K.L[i].k=k*(CLAY[ven]?.56:.17);const c=C(CLAY[ven]?CLAY[ven][0]:'#101830');K.m.instanceColor.setXYZ(i,c.r,c.g,c.b);K.m.instanceColor.needsUpdate=true}
function skidFade(dt){const K=hud.skid;if(!K)return;let any=false;for(let i=0;i<SKN2;i++){const q=K.L[i];if(q.l>0){q.l=Math.max(0,q.l-dt/5);any=true}K.al.setX(i,(q.k||0)*Math.min(1,q.l*2.2))}K.al.needsUpdate=true;K.m.visible=any}
function player(p,o,T0,me,b,dt){
  const m=o.mo,q=actor(me?'you':'opp'),xy=m.plan.at(m.tau);p.place(xy[0],0,xy[1],q.s,q.face);p.root.updateMatrixWorld();
  {const s=m.st?.[0],f=s?.f??null;if(f!=null&&p.fWas!=null&&f<p.fWas-.12)p.nth=(p.nth||0)+1;p.fWas=f}        // the same stroke twice in a row is still a new swing
  const tau=m.tau;p.play({...m,t:T0,dt,ball:b,gaze:m.gaze?_bv.set(m.gaze[0],m.gaze[2]+GB,m.gaze[1]):null,touch:m.touch?new V3(m.touch[0],m.touch[2]+GB,m.touch[1]):null,fix:m.fix?[m.fix[0],m.fix[2],m.fix[1]]:null,key:(m.ep||'')+(m.idle||'')+(m.st||[]).map(s=>s.id).join()+'#'+p.nth,melt:(m.st?.[0]?.f>-.2&&m.st[0].f<.1)?.085:.2,fresh:hud.fresh||p.last?.cut,brow:o.brow,eyes:o.eyes});
  const f=n=>{const u=m.plan.foot(n,tau);return[u.x,u.y,u.yaw]};p.last={feet:{R:f('R'),L:f('L')},x:xy[0],y:xy[1]};
  for(const n of'RL'){const u=m.plan.foot(n,tau),L=p.skid??={};if(u.slide&&u.h<.02&&u.v*q.w>1.1&&tau>(L[n]?.t??-9)-.5){const b=L[n];if(b&&Math.hypot(u.x-b.x,u.y-b.y)<.5&&tau>b.t){skidAt(b,u,u.w>.5?1:.55);if(CLAY[ven]&&Math.random()<dt*(u.w>.5?26:12))puff(u.x,.05,u.y,u.w>.5?3:2,CLAY[ven][1],.6,.062)}L[n]={x:u.x,y:u.y,t:tau}}else if(!u.slide)L[n]=null}
  p.mood(o.mood||(p.act>.5?'grit':Math.hypot(...m.plan.vel(tau))>4?'oh':'set'));blobAt(xy[0],xy[1],1.5*q.s,m.hop>-.13&&m.hop<.15?.25:0);o.x=xy[0];o.y=xy[1];
  swish(me?0:1,p,m,q);
}
// the racket leaves a pale sweep in the air when it's moving fast
const SW=[[],[]],SWN=48;
function swish(i,p,m,q){const L=SW[i],s=m.st?.find(s=>s.f>-.22&&s.f<.30),J=p.J;if(hud.fresh)L.length=0;
  if(s&&J.rd){p.root.updateMatrixWorld();const a=p.world(J.R.clone().addScaledVector(J.rd,.72)),b=p.world(J.R.clone().addScaledVector(J.rd,.40)),e=L.at(-1),f=e?a.distanceTo(e[0]):0;if(!e||f>.02)L.push([a,b,1,f]);if(L.length>14)L.shift()}else if(L.length)L.shift();
  const M3=hud.swish[i],g=M3.geometry.attributes,n=L.length;M3.visible=n>2;if(n<3)return;for(let k=0;k<SWN;k++){const q=k/(SWN-1)*(n-1),i0=Math.min(n-2,Math.floor(q)),u=q-i0,A0=L[Math.max(0,i0-1)],B0=L[i0],C0=L[i0+1],D0=L[Math.min(n-1,i0+2)],cr=(j,x)=>{const a=A0[j][x],b=B0[j][x],c=C0[j][x],d=D0[j][x];return.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)},v=S((lerp(B0[3],C0[3],u)-.10)/.35)*Math.pow(q/(n-1),1.5)*.62;g.position.setXYZ(k*2,cr(0,'x'),cr(0,'y'),cr(0,'z'));g.position.setXYZ(k*2+1,cr(1,'x'),cr(1,'y'),cr(1,'z'));g.color.setXYZW(k*2,1,1,1,v);g.color.setXYZW(k*2+1,1,1,1,v*.25)}g.position.needsUpdate=g.color.needsUpdate=true}
function hero(p,o,T0,me,b,dt=.016){                        // o is the game's own description of a player
  if(o.mo)return player(p,o,T0,me,b,dt);SW[me?0:1].length=0;hud.swish[me?0:1].visible=false;p.last=null;
  const em=o.em?o.em:o.emote&&EMOTE[o.emote]?EMOTE[o.emote](Math.max(0,o.et||0)):null;p.em=em;
  const s=(me?SY:SO)*(o.k||1),yaw=o.face??(me?Math.PI:0),flip=me?1:-1,sd=o.side??(me?1:-1);
  p.place(o.x,0,o.y,s,yaw);p.root.updateMatrixWorld();
  const hand=(me?sd>0:sd<0)?'fh':'bh',dir=(o.dir||0)*(me?-1:1);let lx=0,ly=0,gx=0;
  if(b&&!(o.pose&&o.pose!=='ready')){const dx=b.x-o.x,dz=b.z-o.y;let a=drift(Math.atan2(dx,dz),yaw);lx=S(a,-1.1,1.1)*.8;ly=S(-(b.y-1.9*s)/(Math.hypot(dx,dz)+.6),-.7,.35)*.8;gx=S(a-lx,-.4,.4)}
  const q={...o,pose:o.pose,dir,hand,t:T0,lookX:o.lookX??lx,lookY:o.lookY??ly,gazeX:gx,ball:b,dt,key:o.pose||'ready',fresh:hud.fresh};
  if(em)return emote(p,o,em,q,s,yaw,me);
  if(o.pose&&!['ready','reach','slump'].includes(o.pose)&&o.lookX==null||o.pose==='slump'){q.lookX=q.lookY=0}
  p.pose(q);p.mood(o.mood||({joy:'joy',roar:'joy',strut:'joy',flex:'joy',slump:'sad',tantrum:'grit',despair:'oh',proud:'smile',hips:'smile'}[o.pose]||null)||(o.swing!=null&&o.swing>.2?'grit':(o.run||0)>.55?'oh':'set'));
  blobAt(o.x,o.y,1.5*s*(o.pose==='reach'?1.5:1),(o.hop||0));
}
function emote(p,o,e,q,s,yaw,me){
  const mk=o.mvk??1,mx=(e.mv?.[0]||0)*mk,mz=(e.mv?.[1]||0)*mk,c=Math.cos(yaw),n=Math.sin(yaw),x=o.x+(mx*c+mz*n)*s,z=o.y+(-mx*n+mz*c)*s,r=p.root;
  p.place(x,(e.up||0)*s,z,s,yaw+(e.spin||0));if(e.tip)r.rotation.x=e.tip;if(e.sq)r.scale.set(r.scale.x*e.sq[0],r.scale.y*e.sq[1],r.scale.z*e.sq[2]);r.updateMatrixWorld();
  p.pose({...q,pose:'emote',em:e,key:'emote '+(o.emote||o.shot),lookX:0,lookY:0,gazeX:e.gazeX||0,hop:e.hop||0,rs:e.rs,brow:e.brow??0,browUp:e.browUp||0,eyes:e.eyes??1,blink:e.blink,tilt:e.tilt||0,melt:o.shot!=null?.22:.28});p.mood(e.mood||'smile');
  const lie=Math.abs(e.tip||0)/1.5708,mvd=!e.fxabs&&(e.tip||e.mv);if(e.hide)r.visible=false;else if((e.up||0)>-.2)blobAt(x,z,(1.5+Math.min(1,lie)*.9)*s,(e.hop||0)*.7+(e.up>.5?(e.up-.5)*.7:0));if(e.pr?.length){r.updateMatrixWorld();hold(hud.props,e.pr,p,o.x,o.y,yaw,s,e.hide)}if(e.fx?.length)hud.emfx.push([e.fx,o.x+(mvd?(mx*c+mz*n)*s:0),o.y+(mvd?(-mx*n+mz*c)*s:0),yaw+(e.spin||0)*(e.tip||e.turnfx?1:0),s]);
}
function servant(o,p,scale=1){}
const _ax=new V3,_dq=new T.Quaternion,_pb=new V3;
// spins the right way for topspin or slice, and squashes for an instant when it lands
function ballAt(b,r,w=14,dt){hud.ball.visible=!!b;if(!b)return;const d=_ax.subVectors(b,_pb),fl=Math.hypot(d.x,d.z);if(fl>1e-4&&fl<3){_ax.set(d.z/fl,0,-d.x/fl);_dq.setFromAxisAngle(_ax,S(w*.16,-34,34)*dt);hud.ball.quaternion.premultiply(_dq)}_pb.copy(b);const q=S((GB+.05-b.y)/.05);hud.ball.position.set(b.x,b.y-.02*q,b.z);hud.ball.scale.set(r*(1+.10*q),r*(1-.16*q),r*(1+.10*q))}
let wakeP=[],lastT=0,shake=0;
function officials(o,T0,b){
  if(!cast.ump)return;                            // nobody keeps score on a beach
  const off=o.off||{},J=cast.judges;A.judges.forEach((j,i)=>{const p=J[i],on=off.call&&off.at===i,yw=j.x<0?.55:-.55;p.place(j.x*1.08,0,j.y,SN,on?0:yw);p.pose({pose:on?(off.call==='out'?(j.x<0?'out':'outL'):'safe'):'knees',t:T0+i*2,lookX:on?0:S(Math.atan2(b.x-j.x,b.z-j.y)-yw,-.9,.9),lookY:0,tilt:0});blobAt(j.x*1.08,j.y,1.5*SN)});
  const Kp=[[-6.9,.45],[6.9,.45],[-3.3,-17.2],[3.3,-17.2]];Kp.forEach(([x,z],i)=>{const p=cast.kids[i];let pose=i>1?'behind':'knees',run=0,dir=0,yw=i>1?0:x<0?1.2:-1.2;if(off.joy)pose=i>1?'joy':pose;if(i<2&&off.fetch!=null&&i===off.kid){const f=off.fetch,q=f<.5?f*2:2-f*2;x=lerp(x,off.fx||0,q*q*(3-2*q));pose='ready';run=f>0&&f<1?.9:0;dir=f<.5?1:-1;yw=0}p.place(x,0,z,SK,yw);p.pose({pose,run,dir,ph:T0*13,t:T0+i,move:1,hop:pose==='joy'?Math.abs(Math.sin(T0*6+i)):0,lookX:run?0:S(Math.atan2(b.x-x,b.z-z)-yw,-.9,.9)*.8});blobAt(x,z,1.3*SK)});
  const u=cast.ump;u.place(-7.62,2.12-.5*1.2+.03,-.1,1.2,1.25);u.pose({pose:'sit',t:T0,lookX:S(Math.atan2(b.x+7.7,b.z)-1.25,-.9,.9)});
}
// one showpiece per player. P is where the ball has been: [x, y, z, seconds ago, number]
const hsh=(i,k)=>Math.abs(Math.sin(i*12.9898+k*78.233)*43758.5453)%1;
const _mr=new V3,_mu=new V3,_mf=new V3;
const SIGFX={
  chip(P,L,b,t,c){        // a wave runs up the court under the ball. The water itself is waveMesh, this is the spray
    for(const[x,y,z,a,i]of P){const u=a/.7,h=1.02*Math.pow(Math.sin(Math.min(1,u*1.02)*3.1416),.75);for(const s of[-1,1]){const w=s*(.30+1.45*u+.6*Math.min(1.2,h)+.12*hsh(i,s+2));if((i+s)%2)L.push(['ball',x+w,.05+h*(.92+.18*hsh(i,s+5)),y+.3*(hsh(i,3)-.5),(.05+.07*hsh(i,s+6))*(1-u*.6),'#ffffff',0]);if(i%3===0)L.push(['ball',x+w*1.25,.1+h*1.15+.6*u*(hsh(i,s+7)),y+.5*(hsh(i,9)-.5),.045*(1-u*.5),'#c9f6ff',0])}}
    if(b)for(let i=0;i<5;i++)L.push(['glow',b.x+Math.cos(t*16+i*1.257)*.30,b.y+Math.sin(t*16+i*1.257)*.30,b.z,.045,'#c9f6ff',0]);const u=t/.5;if(c&&u<1)for(let i=0;i<34;i++){const a=i*2.399,e=1-(1-u)**3,d=.2+(1.0+1.1*hsh(i,6))*e;L.push([i%3?'ball':'drop',c[0]+Math.cos(a)*d,Math.max(.08,c[2]+Math.sin(a)*d*.7+.5*e-1.5*u*u),c[1]+(hsh(i,5)-.5)*1.2*e,(.03+.07*hsh(i,4))*(1-u),i%3?'#ffffff':'#4fdcf2',0])}},
  lobbo(P,L,b,t,c){       // the ball is the moon now
    for(const[x,y,z,a,i]of P){const u=a/.7;L.push(['star',x+(hsh(i,1)-.5)*.75*u*2,z+(hsh(i,2)-.5)*.7-.5*u*u,y,.24*(1-u)*(.55+.7*hsh(i,4)),i%3?'#ffd23f':'#fff8d8',t*5+i])}
    if(b){const m=S(.22+t*5),R=_mr.setFromMatrixColumn(cam.matrixWorld,0),U=_mu.setFromMatrixColumn(cam.matrixWorld,1),F=_mf.setFromMatrixColumn(cam.matrixWorld,2);if(m>.3)L.push(['glow',b.x,b.y,b.z,.46*m,'#fff2b8',0,1]);if(m>.3)for(const[q,w,r]of[[-.17,.16,.10],[.19,.05,.13],[-.03,-.2,.085],[.10,.27,.06]]){const f=.40;L.push(['ball',b.x+(R.x*q+U.x*w+F.x*f)*m,b.y+(R.y*q+U.y*w+F.y*f)*m,b.z+(R.z*q+U.z*w+F.z*f)*m,r*m,'#e6c971',0,1])}for(let i=0;i<4;i++)L.push(['star',b.x+Math.cos(t*2.6+i*1.571)*.85,b.y+Math.sin(t*2.6+i*1.571)*.85,b.z,.13,'#fff8d8',t*4])}ringOf(L,c,t,'star',['#ffd23f','#fff8d8'],14,.30)},
  nova(P,L,b,t,c){        // the band comes back on
    for(const[x,y,z,a,i]of P){const u=a/.7,q=['#ff5fb4','#36e4ff','#ffe14a','#ffffff'][i%4];if(i%4===1)L.push(['note',x+(hsh(i,1)-.5)*.8,z+.25+1.0*u,y,.30*(1-u*u),['#ff5fb4','#36e4ff','#ffe14a'][(i>>2)%3],Math.sin(t*8+i)*.4]);else L.push(['chip',x+(hsh(i,2)-.5)*1.5*u,z+.5*u-1.5*u*u,y+(hsh(i,3)-.5)*.6,.10*(1-u*.7),q,t*9+i])}
    if(b)for(let i=0;i<6;i++)L.push(['glow',b.x+Math.cos(t*13+i*1.047)*.34,b.y+Math.sin(t*13+i*1.047)*.34,b.z,.07,i%2?'#ff5fb4':'#36e4ff',0]);ringOf(L,c,t,'chip',['#ff5fb4','#36e4ff','#ffe14a'],18,.13)},
  ace(P,L,b,t,c,h=9){     // a launch: a big flame that burns down on the way. The bounce puts it out, and only thin smoke follows the ball from there, so you can see it land
    const lit=1-S((t-h)/.13);
    for(const[x,y,z,a,i]of P){const born=t-a,o=hsh(i,1)-.5,o2=hsh(i,2)-.5;
      if(born>h){const u=a/.6;if(i%3||u>=1||a<.03)continue;L.push(['smoke',x+o*.16*u,z+.03+.22*u,y+o2*.16*u,(.07+.20*u)*(1-u*u*.5),'#f2f4fa',0]);continue}
      const p=S(born/h),k=1.6-1.1*p,u=a/(.62-.26*p);if(a<.024)continue;
      if(u<.40){const r=(.33*S(u*14+.25)-.62*u*u)*k*lit;L.push(['glow',x+o*.55*u*k,z+o2*.55*u*k,y,r*(.8+.4*hsh(i,6)),u<.045?'#fff3b0':u<.12?'#ffd23f':u<.26?(i%3?'#ffa52e':'#ff8424'):i%3?'#ff7a28':'#f2481f',0])}
      else if(u<1&&lit>.02&&i%2){const r=(.12+.46*u)*(1-u*u)*k;L.push(['ball',x+o*.7*u,z+.25*u,y+o2*.6*u,r*lit,u<.50?'#ff8a3a':u<.60?'#ffd9b8':'#f2f3f8',0])}
      if(lit<1&&i%3===0){const v=a/.7;L.push(['smoke',x+o*.7*v,z+.10+.30*v,y+o2*.6*v,(.12+.26*v)*(1-v*v)*(1-lit),'#f2f4fa',0])}}
    if(t<.46){const u=t/.46;for(let i=0;i<20;i++){const a=i*2.399,r=.10+1.0*u*hsh(i,3);L.push(['glow',c[0]+Math.cos(a)*r,Math.max(.12,c[2]+Math.sin(a)*r*.7),c[1]+.15+1.0*u*hsh(i,5),(.44-.44*u)*(.6+.7*hsh(i,4))*S(.28+t*8),i%3?'#ffb52e':'#fff3b0',0])}}
    ringOf(L,c,t,'ball',['#ffffff','#e4e7f2'],22,.42*S(.25+t*8))}};
// everything bursts outward from where the racket met it
function ringOf(L,c,t,k,cs,n,r){const u=t/.55;if(!c||u>=1)return;const e=1-(1-u)**3;for(let i=0;i<n;i++){const a=i/n*6.2832+hsh(i,9)*.3,d=.25+(1.3+.6*hsh(i,6))*e;L.push([k,c[0]+Math.cos(a)*d,Math.max(.1,c[2]*(1-u*.6)+Math.sin(i*2.4)*.25*e),c[1]+Math.sin(a)*d*.75,r*(1-u)*(.6+.6*hsh(i,4)),cs[i%cs.length],a+t*6])}}
// Riptide up close: two walls of water that part behind the ball and curl over
const WN=30,WM=8;
function waveMesh(q){
  const on=q?.who==='chip'&&q.P.length>2;if(hud.wave&&!on){hud.wave.visible=false;return}
  if(!hud.wave){const g=new T.BufferGeometry,n=2*WN*WM;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));const I=[];for(let s=0;s<2;s++)for(let i=0;i<WN-1;i++)for(let j=0;j<WM-1;j++){const a=s*WN*WM+i*WM+j;I.push(a,a+1,a+WM,a+1,a+WM+1,a+WM)}g.setIndex(I);hud.wave=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:0,side:T.DoubleSide,transparent:true,opacity:.93}));hud.wave.frustumCulled=false;hud.wave.castShadow=true;scene.add(hud.wave);if(!on){hud.wave.visible=false;return}}
  const g=hud.wave.geometry,P=g.attributes.position,K=g.attributes.color,L=q.P,m=L.length,col=new T.Color,A0=C('#0a78c8'),A1=C('#22c3ea'),A2=C('#ffffff'),pr=[[.0,0],[.02,.30],[.04,.58],[.12,.82],[.27,.97],[.44,1.0],[.58,.90],[.64,.74]];
  for(let s=0;s<2;s++)for(let i=0;i<WN;i++){const f=i/(WN-1)*(m-1),k=Math.min(m-2,Math.floor(f)),w=f-k,p=L[k],r=L[k+1],x=lerp(p[0],r[0],w),z=lerp(p[1],r[1],w),a=lerp(p[3],r[3],w),dx=p[0]-r[0],dz=p[1]-r[1],n=Math.hypot(dx,dz)||1,nx=-dz/n,nz=dx/n,sg=s?1:-1,u=S(a/.7),h=1.02*Math.pow(Math.sin(Math.min(1,u*1.02)*Math.PI),.75)*(1+.12*Math.sin(f*1.9+q.t*14+s*2)),o0=.30+1.45*u,sk=.5+.5*Math.sin(f*7.3+s*3);
    for(let j=0;j<WM;j++){const[a0,b0]=pr[j],e=sg*(o0+a0*(.7+.9*u)*Math.min(1.2,h)),v=(s*WN+i)*WM+j;P.setXYZ(v,x+nx*e,.02+h*b0,z+nz*e);const t=j/(WM-1),foam=S((t-.52)/.16)*(.75+.25*Math.sin(f*5+j));col.copy(A0).lerp(A1,S(t*1.7+.22*sk)).lerp(A2,Math.max(foam,j>1&&sk>.8?.55*(sk-.8)*5:0));K.setXYZ(v,col.r,col.g,col.b)}}
  P.needsUpdate=K.needsUpdate=true;g.computeVertexNormals();const fade=1-S((q.t-q.h+.02)/.26);hud.wave.material.opacity=.93*fade;hud.wave.castShadow=fade>.5;hud.wave.visible=fade>.02}
// a soft light round the ball in the player's own color
const HALO={chip:'#35e0ee',lobbo:'#ffd23f',nova:'#ff5fb4',ace:'#ff9a3c'};
function haloAt(q,b){if(!hud.halo){const t=canvas(128,128,(c,w)=>{const r=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,.85)');r.addColorStop(.25,'rgba(255,255,255,.36)');r.addColorStop(.5,'rgba(255,255,255,.11)');r.addColorStop(.75,'rgba(255,255,255,.025)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,w,w)});hud.halo=new T.Sprite(new T.SpriteMaterial({map:t,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));scene.add(hud.halo)}
  hud.halo.visible=!!(q&&b);if(!hud.halo.visible)return;hud.halo.material.color.set(HALO[q.who]);hud.halo.position.copy(b);hud.halo.material.opacity=(q.who==='lobbo'?.55:1)*S(.3+q.t*6);hud.halo.scale.setScalar((q.who==='lobbo'?2.9:2.1)*(1+.08*Math.sin(q.t*40)))}
const sigFx=(q,b)=>{const L=[];SIGFX[q.who]?.(q.P,L,b,q.t,q.c,q.h);return L};
const show=(on,...l)=>{for(const x of l)x.visible=on};
function reset(){bi=0;for(const m of hud.blobs)m.visible=false;hud.mark.visible=false;hud.trail.visible=hud.streak.visible=hud.wake.visible=false;for(const m of hud.swish)m.visible=false;hud.spark.visible=false;cast.you.root.visible=cast.opp.root.visible=true;for(const p of cast.all)p.root.visible=true;if(cast.ghosts)for(const p of cast.ghosts)p.root.visible=false;hud.net.visible=true}
// which trophy is out: a tournament's own one, or the plain gold cup
const cupOf=k=>{if(!PRIZES.includes(k))return hud.cup;const L=hud.prizes??={};if(!L[k]){L[k]=prize(k,hud.ball.material);L[k].visible=false;scene.add(L[k])}return L[k]};
// the shot map's pictures, one for each size, refilled for every new map
const mapPics={};function mapPic(C,w,h){let t=mapPics[w+'x'+h];if(!t){t=mapPics[w+'x'+h]=new T.DataTexture(new Uint8Array(w*h*4),w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter}if(C)t.image.data.set(C);t.needsUpdate=true;return t}
/* Breaks happen at the side of the court, by the net post, looking across it. The bench scenes are built facing the camera, so the place turns round them instead:
   SPOT is where the bench stands on the real court, somewhere clear of carts, lamps and hammocks, and the camera ends up on the court, looking at the sideline with the seats behind it.
   In a short, wide picture (the break screen on a phone) the camera looks a little lower, so the sideline is in it.
   set is another place to sit: 'hard', 'clay' or 'green' are club courts with a canopy over the bench (side.js) */
const SPOT={all:[-7.2,-3.4],neon:[6.9,6.6],beach:[7.2,-4.6],plaza:[7.2,3.4],lagoon:[7.2,3.4]},clubs={};
function aside(on,set){const q=on&&!set,[X,Y]=SPOT[env.k]||SPOT.all,e=Math.sign(X);for(const g of[env.g,hud.net]){g.rotation.y=q?e*Math.PI/2:0;g.position.set(q?-e*Y:0,0,q?BZ+Math.abs(X):0);g.visible=!(on&&set)}if(on&&set&&!clubs[set])scene.add(clubs[set]=club(set,MAT.shoe,std));for(const k in clubs)clubs[k].visible=on&&k===set;
  for(const p of[...cast.judges||[],...cast.kids||[]])p.root.visible=!on;if(cast.ump){cast.ump.root.visible=!on||q&&e<0;if(q&&e<0){cast.ump.place(.1+Y,2.12-.5*1.2+.03,BZ-X-7.62,1.2,1.2-Math.PI/2);cast.ump.pose({pose:'sit',t:U.t.value,lookX:0})}}}
function draw(o,T0,dt=.016){
  if(!ready)return;sized(o.bench||o.view==='home'||o.cut==='rv'?1:playK);reset();hud.emfx=[];hud.cup.visible=hud.stand.visible=false;for(const k in hud.prizes)hud.prizes[k].visible=false;
  const sh=o.shoot!=null?SHOOT[o.shoot%SHOOT.length](o.st||0):null;if(sh){o.you={x:-1.32,y:10.1,face:.10,em:sh.y,shot:o.shoot};o.opp={x:1.40,y:9.35,face:-.10,em:sh.o,shot:o.shoot}}let bs=null;
  if(o.bench){const B=BENCH[o.bench.k],t=o.bench.t%B.len,KO=.86;bs=B.f(t,body(cast.you,SY),body(cast.opp,SO*KO),o.bench.n);bs.B=B;const at=(a,x)=>({x:a?a[0]:x,y:BZ+(a?a[1]:0),pose:'bench',shot:'b'+o.bench.k});o.you={...at(bs.yAt,-.95),face:bs.yAt?0:.10,em:bs.y};o.opp={...at(bs.oAt,.95),face:bs.oAt?0:-.10,em:bs.o,k:KO}}else hud.props.begin();
  if(o.view==='home'&&o.opp)o.opp={...o.opp,k:(o.opp.k||1)*.89};      // in pictures together, everybody is drawn to the same scale
  U.t.value=T0;if(env.moves)for(const f of env.moves)f(o.still?0:T0);U.cheer.value=o.cheer||0;ren.info.reset();hud.fresh=o.cut!==hud.cut;if(hud.fresh){hud.cut=o.cut;wakeP=[]}if(o.opp)o.opp=settle('opp',o.opp,dt);if(o.you)o.you=settle('you',o.you,dt);
  // ball
  let b=null;if(o.ball)b=LB.set(o.ball[0],o.ball[2]+GB,o.ball[1]);
  const look=b?b.clone():new V3(0,1,0);U.ball.value.lerp(look,.35);
  if(o.opp)hero(cast.opp,o.opp,T0,false,b,dt);else cast.opp.root.visible=false;
  if(o.you)hero(cast.you,o.you,T0+3,true,b,dt);else cast.you.root.visible=false;
  if(bs)lay(hud.props,bs,cast,bs.none?[]:[...(o.bench.set?[]:[['bench',0,0,[0,0,0],0,1]]),['racket',0,0,[-2.02,.02,.30],[-.42,.1,-.10],1.05],['racket',0,0,[2.04,.02,.30],[-.42,-.1,.10],1.12]]);
  if(sh){const c=sh.cup,g=cupOf(o.prize);g.visible=true;g.rotation.set(0,c.turn||0,c.tilt||0);
    if(c.floor){hud.stand.visible=true;hud.stand.position.set(c.floor[0],0,c.floor[2]);g.position.set(c.floor[0],.68,c.floor[2]);g.scale.setScalar(1.55);blobAt(c.floor[0],c.floor[2],1.7)}
    else{const p=c.on==='y'?cast.you:cast.opp;p.root.updateMatrixWorld();const w=p.world(new V3(...c.p));g.position.copy(w);g.scale.setScalar(p.root.scale.y*.98)}
    // cameras going off in the stands
    const L=[];for(let i=0;i<7;i++){const q=T0*1.7+i*3.7,n=Math.floor(q),f=q-n,h=Math.abs(Math.sin(n*12.9898+i*78.233)*43758.5453)%1,h2=Math.abs(Math.sin(n*39.346+i*11.135)*24634.6345)%1;if(f<.16&&!o.still)L.push(['star',-8+16*h,3.2+4.4*h2,-19-4*h2,.75*(1-f/.16)+.2,'#ffffff',h*6])}hud.emfx.push([L,0,0,0,1])}
  // a posed picture of a miss: the ball sits right on the rim, on the side that's easiest to see
  if(o.rim&&o.opp&&cast.opp.rkT){const p=cast.opp,k=p.rkT;p.root.updateMatrixWorld(true);const m=k.localToWorld(new V3(0,.385,0)),s=k.getWorldScale(new V3).x,bd=new V3(o.opp.x,m.y,o.opp.y),out=m.clone().sub(bd).setY(0).normalize().multiplyScalar(.8).add(new V3(0,.75,.25));let best=null,v=-9;for(let i=0;i<48;i++){const a=i/48*6.2832,e=k.localToWorld(new V3(Math.cos(a)*.176,.385+Math.sin(a)*.208,0)),d=e.clone().sub(m).normalize(),q=d.dot(out);if(q>v&&Math.sin(a)>-.35){v=q;best=[e,d]}}
    b=best[0].clone().addScaledVector(best[1],.155*.80);hud.rim=[p.head.localToWorld(new V3(0,crown(p.c)+.05,0)),b.clone(),m,out];const c=best[0].clone().addScaledVector(best[1],.34);hud.emfx.push([[['star',c.x,c.y,c.z-.16,.52,'#fff3a0',.3],['star',c.x,c.y,c.z-.22,.72,'#ff9a2e',.75],...[0,1,2,3,4,5].map(i=>['glow',c.x+Math.cos(i*1.05+.4)*.62,c.y+Math.sin(i*1.05+.4)*.62,c.z-.1,.05,'#fff3a0',0])],0,0,0,1])}
  if(!bs)officials(o,T0,b||look);aside(!!bs,o.bench?.set);
  ballAt(b,.155,o.spin,dt,o.ball);if(b)blobAt(b.x,b.z,.62,b.y*.5);
  if(o.trail&&o.trail.length>2&&b)streak(o.trail.map(q=>[q[0],q[2]+GB,q[1]]),A.trailCol||'#f2ff6a');
  if(o.sig){const e=[sigFx(o.sig,b),0,0,0,1];e.sig=1;hud.emfx.push(e)}
  // locked in: a turning ring and rising sparks around whoever it is, and the edges of the picture go dark
  {const q=o.lock,p=q&&(q.me?o.you:o.opp),m=hud.lockR;m.visible=!!p&&q.a>.01;if(m.visible){const k=q.still?0:T0,c=q.me?['#fffbd0','#e6f034']:['#ffd2bd','#ff5a34'],r=q.me?1.5:1.75;m.position.set(p.x,.021,p.y-.05);m.rotation.y=k*.9;m.scale.set(r*2.35,1,r*2.35);m.material.color.set(c[1]);m.material.opacity=q.a*(.8+.2*Math.sin(k*5));
    const L=[],z=o.cam?.w>.2?.55:1;for(let i=0;i<(q.still?0:z<1?8:16);i++){const u=(k*(.45+.25*hsh(i,2))+hsh(i,7))%1,a=i*2.399+k*.6;L.push(['glow',p.x+Math.cos(a)*r,.08+3.4*u*(.55+.45*hsh(i,5)),p.y+Math.sin(a)*r*.8,(.09+.10*hsh(i,3))*(1-u)*Math.min(1,u*8)*q.a*z,c[i%2],0])}hud.emfx.push([L,0,0,0,1])}}
  // a streak on the court behind him shows which way and how fast he's going
  if(o.opp){const x=o.opp.x,z=o.opp.y+.1;if(!wakeP.length||Math.hypot(x-wakeP.at(-1)[0],z-wakeP.at(-1)[2])>.09){wakeP.push([x,.02,z]);if(wakeP.length>12)wakeP.shift()}else if(wakeP.length>1&&tick%3===0)wakeP.shift();if(o.wake!==false&&((o.opp.run||0)>.12||o.opp.mo&&Math.hypot(...o.opp.mo.plan.vel(o.opp.mo.tau))>1.2))strip(hud.wake,wakeP,.5,'#ffffff',.55)}
  {const q=o.glow,m=hud.glow;m.visible=!!q;if(q){const z=2.35*(q.p?1+.07*Math.sin(T0*9):1);m.position.x=q.x;m.position.z=q.y-.05;m.scale.set(z,1,z*.92);m.material.color.set(q.c);m.material.opacity=q.a*.95}}
  {const q=o.map,m=hud.map;m.visible=!!q&&q.a>.01;if(m.visible){if(hud.mapKey!==q.key){hud.mapKey=q.key;m.material.map=mapPic(q.C,q.w,q.h)}
    m.position.x=(q.x0+q.x1)/2;m.position.z=-(q.y0+q.y1)/2;m.scale.set(q.x1-q.x0,1,q.y1-q.y0);m.material.opacity=q.a}}
  {const q=o.fan,m=hud.fan;m.visible=!!q&&q.a>.01;if(m.visible){const P=m.geometry.attributes.position,end=a=>{const s=Math.sin(a),c=Math.cos(a);let t=(q.y+11.885)/c;if(Math.abs(s)>1e-3){const u=((s>0?4.115:-4.115)-q.x)/s;if(u>q.y/c)t=Math.min(t,u)}return[q.x+s*t,q.y-c*t]},L=end(q.lo),R=end(q.hi),v=[[q.x,q.y],L,R];
    for(const e of[L,R]){const dx=e[0]-q.x,dy=e[1]-q.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*.045,ny=dx/l*.045;v.push([q.x+nx,q.y+ny],[q.x-nx,q.y-ny],[e[0]-nx*1.8,e[1]-ny*1.8],[e[0]+nx*1.8,e[1]+ny*1.8])}
    v.forEach((p,i)=>P.setXYZ(i,p[0],0,p[1]));P.needsUpdate=true;m.material[0].opacity=.09*q.a;m.material[1].opacity=.55*q.a}}
  if(o.mark){hud.mark.visible=true;hud.mark.material.color.set(A.v.mark);hud.mark.position.set(o.mark[0],0,o.mark[1])}
  if(o.ghosts?.length){cast.ghosts??=Array.from({length:4},()=>{const p=new Person({...LOBBO,lo:1},cast.ko,{mat:MAT.ghost,racket:1});scene.add(p.root);cast.all.push(p);return p});o.ghosts.slice(0,4).forEach((q,i)=>{const p=cast.ghosts[i];p.root.visible=true;p.place(q.x,0,q.y,SO,0);p.pose({run:q.run,dir:q.dir,ph:q.ph,t:1})})}
  netShape((o.ripple||0)*.2,o.ripX||0,T0);
  // camera
  {const n=o.you&&!o.fin?S((8.6-o.you.y)/4.6):hud.nt||0,e=n*n*(3-2*n);hud.nt=hud.fresh||hud.nt==null?e:lerp(hud.nt,e,1-Math.exp(-dt*2.4))}
  const nt=hud.nt,B0=o.low?base1:base,C0=o.low?close1:close0,pos=B0.pos.clone().lerp(C0.pos,nt),lk=B0.look.clone().lerp(C0.look,nt);let roll=0,side3=false,fov=lerp(B0.fov,C0.fov,nt),foc=pos.length(),rg=24,am=.0045,vg=.24,bar=0;
  if(o.view==='home'){const a=o.still?0:Math.sin(T0*.22);const f=W/H,far=f>1.15?16.9:f>.8?17.7:18.9;pos.set(a*1.0,1.25,far);lk.set(0,f>1.15?1.92:f>.8?1.98:2.15,8);fov=f>1.15?28:f>.8?29.5:31;if(sh){const up=o.logo?1:0;fov=(f>1.15?29:f>.9?33:f>.75?36:39)+up*3;lk.y=(f>1.15?1.98+up*.62:2.12+up*.44);if(!up){const top=id=>(TOPS[id]||2.5)*SIZE[id][0],h=S(Math.max(1.5*top(whoId),1.53*top(rivId))-3.55,0,.9);fov+=h*10;lk.y+=h*.40}if(!up&&sh.cup.on==='y'){lk.y+=.42;fov+=3.5}}foc=pos.z-(o.fz??10.9);rg=1.7;am=.011;vg=.34}
  else if(bs){const f=W/H,tall=(w,s)=>(TOPS[w]||2.5)*SIZE[w][0]*s+.16,top=Math.max(bs.B.top||(bs.none||bs.yAt&&!bs.oAt?3.55:3.25),bs.none||bs.yAt?tall(whoId,SY):0,bs.none||bs.oAt?tall(rivId,SO*.86):0),dn=o.bench.set?0:.3*S((f-.8)/.25),hh=(top+.12)/2+dn*(whoId==='chip'||rivId==='chip'?1.65:1.25),hw=typeof bs.wide==='number'?bs.wide:bs.wide?2.75:2.32,d=9.4,a=(o.still?0:Math.sin(T0*.25)*.35)+(o.bench.ax||0);pos.set(a,o.bench.set?2.75:1.75,BZ+d);lk.set(0,hh-.12-2*dn,BZ);fov=2*Math.atan(Math.max(hh,hw/f)/d)*57.2958;foc=d;rg=2.3;am=.0085;vg=.30}
  else if(o.view==='cheer'){const e=1-Math.pow(1-S(o.vt/.9),3),y0=o.star==='opp'?o.opp:o.you,sp=o.star==='opp'?cast.opp:cast.you,y={x:y0.x+(sp.em&&!sp.em.tip&&sp.em.mv?(sp.root.position.x-y0.x)*.7:0),y:y0.y},big=(o.star==='opp'?1.14:1.05)*Math.max(1,.35+.65*((o.star==='opp'?cast.opp:cast.you).c.tall||1))*KZ,nar=W/H<.9,a=lerp(-.45,.1,e)+Math.sin(o.vt*.7)*.06,d=lerp(nar?13:11,nar?7.7:6.6,e)*big;pos.set(y.x+Math.sin(a)*d,lerp(3.6,1.7,e)*KZ,y.y+Math.cos(a)*d);lk.set(y.x*.96,lerp(1.8,nar?1.95:2.2,e)*big,y.y);fov=nar?38:33;foc=pos.distanceTo(new V3(y.x,1.6,y.y));rg=1.6;am=.012*e+.003;vg=.36}
  else if(o.fin){                                // push in on wherever the point is being decided
    const F=o.fin,w=F.w,q=new V3(F.at[0],Math.max(.1,F.at[2]),F.at[1]),to=new V3(q.x+Math.sin(F.az)*F.d,q.y+F.h,q.z+Math.cos(F.az)*F.d);to.y=Math.max(.75,to.y);pos.lerp(to,w);pos.y+=Math.sin(w*Math.PI)*1.2;lk.lerp(q,S(w*1.25));fov=lerp(fov,W/H<.9?42:36,w);foc=lerp(foc,pos.distanceTo(q),S(w*1.6));rg=lerp(24,1.5,S(w*1.1));am=lerp(.0045,.0125,w);vg=lerp(.24,.42,w);bar=.05*w;side3=Math.abs(F.az)>.6&&w>.3}
  else if(o.zoom?.at){const z=o.zoom,q=new V3(z.at[0],z.at[2]||.4,z.at[1]),k=1-1/z.k;lk.lerp(q,Math.min(1,k*1.9));pos.lerp(q,k*.86);pos.y=Math.max(3.2,lerp(pos.y,q.y+pos.distanceTo(q)*.34,k));foc=pos.distanceTo(q);rg=lerp(24,5,S(k*2));am=lerp(.0045,.009,S(k*2))}
  else{const f=o.you&&o.follow!==false?S(o.you.x,-5.5,5.5)*(W/H<1?VIEW.follow:.20):0;hud.fx=lerp(hud.fx||0,f,1-Math.exp(-dt*3.7));pos.x+=hud.fx*1.7;lk.x+=hud.fx*.55;foc=pos.distanceTo(new V3(0,0,-2));
    // as a point is decided the camera leans a little towards the ball. It never leaves the view you play from
    if(o.lean?.w>0){const e=o.lean,q=new V3(e.at[0],.6,e.at[1]);pos.lerp(q,e.p*e.w);lk.lerp(q,e.l*e.w)}}
  // a camera set by hand, for showing how the ball flies. w is how far it has swung round to it
  if(o.cam?.w>0){const c=o.cam,w=S(c.w),e=w*w*(3-2*w),l=new V3(...c.l);pos.lerp(new V3(...c.p),e);pos.y+=Math.sin(e*Math.PI)*.8;lk.lerp(l,e);fov=lerp(fov,c.f,e);foc=lerp(foc,pos.distanceTo(l),e);rg=lerp(rg,c.rg||9,e);if(c.am!=null)am=lerp(am,c.am,e);if(c.bar!=null)bar=lerp(bar,c.bar,e);if(c.vg!=null)vg=lerp(vg,c.vg,e);roll=(c.r||0)*e;if(e>.25)side3=true}
  if(o.lock)vg=lerp(vg,.62,o.lock.a);
  if(o.view==='cheer'){if(hud.star!==o.star||!hud.from){hud.star=o.star;hud.from=hud.last}if(hud.from&&o.vt<.8){const q=S(o.vt/.8),e=q*q*(3-2*q),f=hud.from;pos.lerpVectors(f.pos,pos.clone(),e);pos.y+=Math.sin(e*Math.PI)*S(f.pos.distanceTo(pos)/10)*2.4;lk.lerpVectors(f.lk,lk.clone(),e);fov=lerp(f.fov,fov,e);foc=pos.distanceTo(lk)}}else{hud.from=null;hud.star=null}
  hud.last={pos:pos.clone(),lk:lk.clone(),fov};env.sg.visible=!!bs||W/H>1.05||side3||(o.view==='cheer'&&o.vt<.5&&hud.side3);if(o.view!=='cheer')hud.side3=side3;
  if(o.view==='cheer'&&o.star==='opp'&&pos.z>-1&&o.vt<8)hud.net.visible=false;      // nothing between you and Lobbo's big moment
  if(o.view==='cheer'||o.cut==='rv'){const e=(o.star==='opp'?cast.opp:cast.you).em;hud.low=lerp(hud.low||0,e?.low||0,1-Math.exp(-dt*5));if(hud.low>.01){lk.y-=hud.low*(W/H<.9?.95:1.45)*KZ;pos.y-=hud.low*.25*KZ}hud.high=lerp(hud.high||0,e?.high||0,1-Math.exp(-dt*7));if(hud.high>.01){lk.y+=hud.high*1.05*KZ;pos.y+=hud.high*.30*KZ}{const q=o.star==='opp'?o.opp:o.you,R=META[q?.emote]?.room||0,s0=(o.star==='opp'?cast.opp:cast.you).root.scale.y/((e?.sq?.[1])||1),hw=Math.tan(fov/114.592)*pos.distanceTo(lk)*W/H/s0,w=Math.max(0,R/hw-1);hud.wide=lerp(hud.wide||0,w,o.vt<.1||hud.fresh?1:1-Math.exp(-dt*6));if(hud.wide>.01)fov=Math.min(66,2*Math.atan(Math.tan(fov/114.592)*(1+hud.wide))*57.296)}if(e?.shake&&!o.still)o.shake=Math.max(o.shake||0,e.shake)}else hud.low=hud.high=hud.wide=0;
  if(o.shake){pos.x+=(Math.random()-.5)*o.shake;pos.y+=(Math.random()-.5)*o.shake}
  if(o.dbg||window.World.dbg){const d=window.World.dbg,q=cast[d.w].last,c=q?[q.x,q.y]:[0,0];pos.set(c[0]+d.p[0],d.p[1],c[1]+d.p[2]);lk.set(c[0]+(d.l?.[0]||0),d.l?.[1]??1.5,c[1]+(d.l?.[2]||0));fov=d.f||30;am=0}
  // the posed picture has its own camera: from the side the ball is on, just far enough back to fit the hair, the shirt, the racket and the ball
  if(o.rim&&o.opp){const[top,ba,mid]=hud.rim,az=.42*Math.sign(ba.x-top.x||1),X=q=>q.x*Math.cos(az)-q.z*Math.sin(az),e=.34*KZ,xs=[X(top)-.62*KZ,X(top)+.62*KZ,X(ba)-e,X(ba)+e,X(mid)-.1,X(mid)+.1],ys=[top.y+.12,top.y-1.5*KZ,ba.y-e,ba.y+e,mid.y-.40*KZ],x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),hs=Math.max(x1-x0,y1-y0)/2*1.04;
    fov=30;const d=hs/(Math.tan(fov/114.592)*Math.min(.8*W/H,.9)),z=(top.z+ba.z)/2,zr=(top.x+ba.x)/2*Math.sin(az)+z*Math.cos(az),cx=(x0+x1)/2;lk.set(cx*Math.cos(az)+zr*Math.sin(az),(y0+y1)/2,-cx*Math.sin(az)+zr*Math.cos(az));pos.set(lk.x+Math.sin(az)*d,lk.y,lk.z+Math.cos(az)*d);hud.net.visible=false;env.sg.visible=true;foc=d;rg=2.2;am=.010;vg=.30;bar=0;
    // nobody in the seats gets to stand in front of the lens
    const dir=lk.clone().sub(pos).normalize(),dep=q=>q.clone().sub(pos).dot(dir);cam.near=S(Math.min(dep(top)-1.1,dep(ba)-.8,dep(mid)-.8,pos.y/Math.tan(fov/114.592)*.96),.1,60)}
  const nr=cam.near;aimCam(pos,lk,fov);if(roll){cam.rotateZ(roll);cam.updateMatrixWorld()}hud.fxs.begin();for(const q of hud.emfx){if(q.sig&&o.cam?.w>.3)for(const e of q[0]){if(e[7])continue;const d=Math.hypot(e[1]-cam.position.x,e[2]-cam.position.y,e[3]-cam.position.z);e[4]*=S((d-.8)/4.6,.08,1)}hud.fxs.add(...q,cam)}waveMesh(o.sig);haloAt(o.sig,b);hud.fxs.end();skidFade(dt);dust(dt);shade();render(foc,rg,am,vg,bar,o.still||o.rim?28:o.view||bs?(o.brisk?11:18):am>.006?16:10);if(nr!==NEAR){cam.near=NEAR;cam.updateProjectionMatrix()}look1();tick++;sized(playK);
}
// two takes of the same court: 0 is what's on the screen, 1 is a video being made behind it. Each remembers what carries over from one frame to the next
// (marks, dust, the racket's sweep, how each player was moving), so neither shows up in the other. take(0,true) also forgets the second one
const KH=['cut','nt','fx','last','from','star','side3','low','high','wide'],KP=['mx','sway','eye','last','nth','fWas','skid','em'],KL=['st','rq','wr','gv','wl','sf'],KN=['x','z','vx','vz','t','tw','ln'],takes={};let takeN=0,swapped=false;
const some=(o,k)=>Object.fromEntries(k.map(n=>[n,o[n]])),skidOf=K=>K&&{L:K.L,i:K.i,m:K.m.instanceMatrix.array.slice(),c:K.m.instanceColor.array.slice()};
const keepTake=()=>({hud:some(hud,KH),dust:hud.dust,skid:skidOf(hud.skid),st:{...ST},sw:[...SW],wakeP,pb:_pb.clone(),bq:hud.ball.quaternion.clone(),ub:U.ball.value.clone(),who:['you','opp'].map(k=>{const p=cast[k];return{p:some(p,KP),life:p.life&&some(p.life,KL),chain:p.chain&&some(p.chain,KN)}})});
function putTake(s){const none=()=>({l:0});Object.assign(hud,s?s.hud:some({},KH));hud.dust=s?s.dust:hud.dust.map(none);const K=hud.skid;if(K){K.L=s?.skid?s.skid.L:K.L.map(none);K.i=s?.skid?s.skid.i:0;if(s?.skid){K.m.instanceMatrix.array.set(s.skid.m);K.m.instanceColor.array.set(s.skid.c)}K.m.instanceMatrix.needsUpdate=K.m.instanceColor.needsUpdate=true}
  for(const k in ST)delete ST[k];Object.assign(ST,s?.st);SW[0]=s?s.sw[0]:[];SW[1]=s?s.sw[1]:[];wakeP=s?s.wakeP:[];if(s){_pb.copy(s.pb);hud.ball.quaternion.copy(s.bq);U.ball.value.copy(s.ub)}
  ['you','opp'].forEach((k,i)=>{const p=cast[k],o=s?.who[i];Object.assign(p,o?o.p:some({},KP));if(p.life)Object.assign(p.life,o?.life||some({},KL));if(p.chain&&o?.chain)Object.assign(p.chain,o.chain)})}
function take(n,drop){if(!ready)return;if(n!==takeN){takes[takeN]=keepTake();putTake(takes[n]);takeN=n;swapped=true}if(drop)delete takes[1]}
// see-through things with two sides used to be drawn twice, and set up again both times, every frame
function single(){scene.traverse(x=>{for(const m of[x.material].flat())if(m?.transparent&&m.side===T.DoubleSide)m.forceSinglePass=true})}
/* The first time a phone draws a new kind of thing it stops to prepare it, which showed up as a hitch at the first slide, the first map or the first cup.
   So everything hidden is shown for one picture, into a corner nobody sees */
function warm(){const L=[],N=[];scene.traverse(x=>{L.push([x,x.visible,x.frustumCulled]);x.visible=true;x.frustumCulled=false;if(x.isInstancedMesh&&!x.count){N.push(x);x.count=1}});
  try{ren.setRenderTarget(rt);rt.scissorTest=true;rt.scissor.set(0,0,2,2);ren.render(scene,cam);rt.scissorTest=false;ren.setRenderTarget(null);render(20,2,.01,.25,0,4)}catch(e){console.warn(e)}finally{rt.scissorTest=false;rt.scissor.set(0,0,rt.width,rt.height);ren.setRenderTarget(null)}for(const[x,v,f]of L){x.visible=v;x.frustumCulled=f}for(const x of N)x.count=0}
const breath=()=>new Promise(r=>setTimeout(r,0));
const sky0=()=>{const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(new RoomEnvironment,.04).texture;pm.dispose()};
// built in small steps with a pause between each, so the page stays responsive while it loads
async function start(art,canvasEl,w,h,k,tm){
  if(ready)return;A=art;gl=canvasEl;const small=Math.min(screen.width,screen.height)<500;quality=small?1.8:1.75;eased();
  if(!ren){ren=new T.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.NoToneMapping;ren.autoClear=true;ren.info.autoReset=false}
  HOOK.kitMat=kitMat;await Promise.allSettled([need([whoId]),need([rivId])]);
  scene=new T.Scene;scene.background=C('#6aa8d8');cam=new T.PerspectiveCamera(30,1,NEAR,430);env=null;await breath();
  sky0();await breath();mats();fanMat=crowdMat();post=makePost();fixed();await breath();
  fit(w,h);await breath();ven=k;time=tm;build(k,tm);await breath();
  waveMesh(null);haloAt(null,null);skids();single();ren.setRenderTarget(rt);try{await Promise.race([ren.compileAsync(scene,cam),new Promise(r=>setTimeout(r,5000))])}finally{ren.setRenderTarget(null)}warm();await breath();
  ready=true;{const L=['chip','lobbo','nova','ace','hana','dasi'];(async()=>{await new Promise(r=>setTimeout(r,2500));for(const id of L)await need([id]).catch(()=>{})})()}
}
// the phone took the graphics away for a moment and gave them back
function revive(){redraw();sky0();fit(W,H,true);setTimeout(redraw,700)}
// draws less when the phone can't keep up: a little fewer pixels, then fewer again, then the shadows every other frame. Low Power Mode caps every page at 30,
// so a steady 30 that doesn't get faster with fewer pixels is as fast as it goes, and it gets its sharp picture back.
// Two things say it's behind: the average, and how many frames come late, because a few long ones are what you feel. A change waits for a break in play (rest) unless it's really struggling
const EASE=[[1,1],[.86,1],[.74,1],[.64,1],[.64,2]],TOP=EASE.length-1,at30=m=>m>31&&m<35.6;let slow=0,late=0,seen=0,lv=0,q0=0,from=null,held=0,first=0,want=-1,hl=0,gave=false,climb=1500,tried=false;
function ease(n){lv=n;want=-1;quality=n?Math.max(.85,q0*EASE[n][0]):q0;seen=0;late=0;fit(W,H);try{localStorage.stEase=n+','+Date.now()}catch{}}
// a phone that needed help last time starts one step short of where it ended up
function eased(){try{const[n,t]=(localStorage.stEase||'').split(',').map(Number);if(n>1&&Date.now()-t<6048e5){q0=quality;lv=Math.min(TOP,n-1);quality=Math.max(.85,q0*EASE[lv][0])}}catch{}}
function pace(ms,rest=true){if(!ready||ms>400)return;q0||=quality;if(want>=0&&rest)return ease(want);slow=seen++?lerp(slow,Math.min(ms,60),.04):ms;late=lerp(late,ms>25?1:0,seen<40?0:.015);
  if(seen<90||want>=0)return;const bad=slow>18.6||late>.09,go=n=>{if(rest||slow>27)ease(n);else want=n};
  if(held){if(seen>240&&bad&&slow>held*(gave?1.25:1.1)||bad&&!gave&&late>Math.max(.12,hl*2.2)){if(tried){climb*=2;tried=false}held=first=0;from=null;seen=0}        // it was fine and now it isn't: a warm phone slows down
    else if(lv&&!gave&&seen>climb&&slow<17.3&&late<.03){held=first=0;from=null;tried=true;go(lv-1)}return}        // smooth for a good while: try one step sharper
  if(tried&&bad&&lv<TOP){climb*=3;tried=false;return go(lv+1)}
  first||=slow;const hold=()=>{held=slow;hl=late};
  if(from){const f=from;from=null;if(at30(f.ms)&&slow>28){hold();gave=true;return go(f.lv)}}
  if(!bad)return hold();
  if(lv<TOP){from={lv,ms:slow};return go(at30(slow)&&lv<2?3:slow>24?Math.min(TOP,lv+2):lv+1)}
  hold();if(slow>first*.94){gave=true;go(0)}}                                                       // nothing helped, so it wasn't the picture
const shade=()=>{const n=EASE[lv][1];ren.shadowMap.autoUpdate=n<2;if(n>1&&(tick%n===0||hud.fresh||swapped))ren.shadowMap.needsUpdate=true;swapped=false};
const headAt=w=>{const p=w==='y'?cast.you:cast.opp,q=p.head.localToWorld(new V3(0,crown(p.c)+.05,0));return P(q.x,q.z,q.y)};
if(typeof window!=='undefined')window.__BENCH=BENCH;
const SCENES=Object.fromEntries(Object.entries(BENCH).map(([k,b])=>[k,{len:b.len,say:b.say,flash:b.flash}]));
window.World={slide:k=>SLIDE[k],who,rival,need,loaded:(...a)=>a.every(has3),headAt,SCENES,EMOTES:META,SHOTS:SHOOT.length,start,revive,fit,set,draw,take,P,unP,pace,get ready(){return ready},get info(){return{...ren.info.render,mem:ren.info.memory}},ren:()=>ren,get q(){return quality},get ease(){return lv},get plain(){return plainer},set plain(v){plainer=v;looked=0;fit(W,H,true)},shot:()=>gl.toDataURL('image/jpeg',.86),size,get SY(){return SY},get SO(){return SO},spot,palm,go,plan,out,up,still,serveFeet,poof(x,y,n=9,sp=1){puff(x,.08,y,n,A.v.puff||'#ffffff',sp,.07)},get cast(){return cast},get cam(){return cam},get ball(){return hud.ball}};
