// The three courts you win: a beach, a skyscraper roof and a mountain terrace over the sea. No stadium, just the place.
// Each one gets the helpers from world.js, adds its own ground, scenery and spectators, and returns what moves.
import * as T from 'three';
import{S,lerp,sm,C,mixc,rng,paint,flatUV,put,join,ball as orb,cap,loft,canvas}from'./geo.js';
const{sin,cos,abs,PI,floor,max,min,hypot}=Math,TAU=PI*2;
export const FARSKY={beach:1,roof:1,cliff:1};
/* ---------- the far sky, with its own horizon ---------- */
// painted on a card 150 units away. y0 is the height of its bottom edge
export const SKY={w:420,h:170,y0:-32,z:-150},skyOf=k=>k==='roof'||k==='neon'?{w:420,h:215,y0:-77,z:-150}:SKY;
export function farSky(g,w,h,v,k,tm){
  const N=tm==='night',dk=N||tm==='dusk',[a,b]=v.sky[tm],Z=skyOf(k),Y=y=>h-(y-Z.y0)/Z.h*h,hz=Y(2.2),R=rng(31),G=g.createLinearGradient(0,Y(95),0,hz);G.addColorStop(0,a);G.addColorStop(1,b);g.fillStyle=G;g.fillRect(0,0,w,hz+2);
  const circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},puff=(x,y,r,c)=>{g.fillStyle=c;for(const[p,q,s]of[[-1.5,.15,.62],[-.7,-.25,.85],[.15,-.45,1],[1,-.1,.78],[1.7,.2,.5]]){g.beginPath();g.ellipse(x+p*r,y+q*r,r*s,r*s*.72,0,0,7);g.fill()}g.fillRect(x-r*1.9,y+r*.18,r*3.9,r*.42)};
  if(N)for(let i=0;i<160;i++){g.globalAlpha=.25+R()*.7;circ(R()*w,R()*hz*.85,.7+R()*1.2,'#fff')}g.globalAlpha=1;
  const sx=w*(k==='cliff'?.40:.60),sy={day:Y(74),late:Y(50),gold:Y(28),dusk:Y(9),night:Y(56)}[tm],r=h*.045;
  if(N){circ(sx,sy,r,'#fdf6d8');circ(sx+r*.42,sy-r*.22,r*.86,mix2(a,b,.35))}else{const q=g.createRadialGradient(sx,sy,2,sx,sy,h*.34);q.addColorStop(0,'rgba(255,246,200,.95)');q.addColorStop(.22,'rgba(255,232,160,.42)');q.addColorStop(1,'rgba(255,232,160,0)');g.fillStyle=q;g.fillRect(0,0,w,hz);circ(sx,sy,r,tm==='day'?'#fff6c4':tm==='dusk'?'#ffb27a':'#ffe39a')}
  const cl=N?'rgba(140,146,214,.20)':dk?'rgba(255,196,190,.42)':tm==='gold'?'rgba(255,236,218,.8)':'rgba(255,255,255,.92)';for(const[x,y,q]of[[.40,30,.030],[.555,22,.020],[.63,37,.034],[.47,46,.026],[.70,24,.024],[.31,24,.026],[.52,62,.034]])puff(w*x,Y(y),h*q,cl);
  if(k==='roof'||k==='neon'){                                 // more city, out to the horizon
    for(const[q,c]of[[0,mix2(b,dk?'#141b48':'#5d79ad',.42)],[1,mix2(b,dk?'#0d1238':'#42609a',.62)]])for(let x=-10;x<w;){const bw=w*(.008+R()*.012),t=q?6+R()*15:12+R()*24;g.fillStyle=c;g.fillRect(x,Y(t),bw,h);if(R()<.2)g.fillRect(x+bw*.45,Y(t+6),bw*.1,20);if(dk||tm==='gold'){g.fillStyle=N?'#ffd98a':'#ffe3a6';for(let a=x+2;a<x+bw-2;a+=4)for(let j=Y(t)+4;j<h;j+=6)if(R()<(dk?.36:.10))g.fillRect(a,j,1.7,2.3)}x+=bw+R()*2}
  }else{                                          // open water, and a few islands
    const s=v.sea[N?2:dk?1:0],W2=g.createLinearGradient(0,hz,0,h);W2.addColorStop(0,mix2(s[0],b,.45));W2.addColorStop(.35,s[0]);W2.addColorStop(1,s[1]);g.fillStyle=W2;g.fillRect(0,hz,w,h-hz);
    const isl=(x,rx,t,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(w*(x-rx),hz+1);for(let i=0;i<=18;i++){const u=i/18;g.lineTo(w*(x-rx+2*rx*u),hz-(Y(0)-Y(t))*Math.pow(sin(u*PI),.8)*(.72+.28*sin(u*9+x*40)))}g.lineTo(w*(x+rx),hz+1);g.fill()};
    const f=mix2(b,N?'#1a2150':'#5c80ad',.5),n=mix2(b,N?'#121840':'#4a7a88',.68);if(k==='cliff'){isl(.56,.07,9,f);isl(.47,.045,5,n);isl(.655,.04,6,n)}else{isl(.43,.055,7,f);isl(.60,.03,4,n)}
    g.globalAlpha=N?.35:.6;g.fillStyle=N?'#dfe6ff':'#fff6d6';for(let i=0;i<70;i++){const y=hz+3+R()*R()*(h-hz),q=(y-hz)/(h-hz);g.fillRect(sx+(R()-.5)*w*(.02+.10*q)-6,y,5+22*q*R(),1+2*q)}g.globalAlpha=1}
}
export const mix2=(a,b,t)=>'#'+mixc(a,b,t).getHexString();
/* ---------- parts ---------- */
export const box=(a,b,c,x,y,z,col,ry=0)=>flatUV(paint(put(new T.BoxGeometry(a,b,c),x,y,z,0,ry,0),col));
export const cone=(r,h,n,x,y,z,col,ry=0)=>flatUV(paint(put(new T.ConeGeometry(r,h,n),x,y,z,0,ry,0),col));
export function palm(x,z,h,R,night){                      // a curved trunk and nine drooping leaves
  const L=[],bend=(R()-.5)*1.6,tk=C(night?'#5a4a5c':'#9a7350'),t2=C(night?'#483a52':'#7f5b3c'),P=[];for(let i=0;i<=6;i++){const u=i/6;P.push(new T.Vector3(x+bend*u*u,h*u,z+.3*sin(u*2)))}
  const cu=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(cu,14,.17,8),p=g.attributes.position;for(let i=0;i<=14;i++){const u=i/14,c=cu.getPointAt(u),k=(1.25-.55*u)*(i%2?1.12:.94);for(let j=0;j<=8;j++){const n=i*9+j;p.setXYZ(n,c.x+(p.getX(n)-c.x)*k,p.getY(n),c.z+(p.getZ(n)-c.z)*k)}}L.push(flatUV(paint(g,(a,b)=>floor(b*3.2)%2?tk:t2)));
  const top=P.at(-1),G=night?['#1d4a40','#275c4c','#1a4238']:['#3f9b4e','#5bb558','#2f8446'];for(let i=0;i<10;i++){const a=i/10*TAU+R()*.5,len=2.3+R()*.8,dr=.55+R()*.55,Q=[],I=[],K=[],c=C(G[i%3]),c2=mixc(G[i%3],'#0e3a2a',.35),n=8;for(let j=0;j<=n;j++){const u=j/n,r=len*u,y=.55*sin(u*2.0)-dr*2.1*u*u,w=.42*sin(PI*min(1,u*.92+.06))*(1+.18*(j%2)),cx=top.x+cos(a)*r,cz=top.z+sin(a)*r;for(const s of[-1,0,1]){Q.push(cx-sin(a)*w*s,top.y+y-(s?.17*w/.42:0),cz+cos(a)*w*s);const q=s?c2:c;K.push(q.r,q.g,q.b)}if(j<n)for(const s of[0,1]){const b=j*3+s;I.push(b,b+3,b+1,b+1,b+3,b+4)}}
    const f=new T.BufferGeometry;f.setAttribute('position',new T.Float32BufferAttribute(Q,3));f.setAttribute('color',new T.Float32BufferAttribute(K,3));f.setIndex(I);f.computeVertexNormals();L.push(flatUV(f))}
  for(let i=0;i<4;i++)L.push(put(orb(.17,night?'#4a3a40':'#8a5a34',8,6),top.x+cos(i*1.6)*.26,top.y-.16,top.z+sin(i*1.6)*.26));return L}
export function parasol(x,z,a,b,h=2.2,r=1.45){const L=[put(cap(.045,h,'#fff',6),x,h/2,z)],g=new T.ConeGeometry(r,.62,24,2,true);put(g,x,h+.12,z,.05,0,.06);const A=C(a),B=C(b);L.push(flatUV(paint(g,(p,q,s)=>floor(((Math.atan2(p-x,s-z)/TAU+1)%1)*8)%2?A:B)),put(orb(.07,'#fff',8,6),x,h+.46,z));return L}
export const gull=()=>{const g=new T.Group,m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:T.DoubleSide}),b=new T.Mesh(put(new T.SphereGeometry(.13,8,6),0,0,0,0,0,0,[.8,.7,2.1]),m),w=[-1,1].map(s=>{const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute([0,0,.16,0,0,-.16,s*.75,.10,-.02,s*.75,.10,.10,s*1.25,-.05,-.12,s*.75,.10,-.02],3));q.setIndex([0,1,2,0,2,3,3,2,4]);q.computeVertexNormals();const x=new T.Mesh(q,m);g.add(x);return x});g.add(b);g.w=w;return g};
export const flock=(G,n,cx,cy,cz,rx,rz,sp)=>{const L=Array.from({length:n},()=>{const b=gull();G.add(b);return b});return t=>L.forEach((b,i)=>{const a=t*sp+i*1.9;b.position.set(cx+cos(a)*rx*(1+.2*sin(i*3)),cy+sin(t*.7+i*2)*.5+i*.45,cz+sin(a)*rz);b.rotation.set(0,-a+(sp>0?0:PI),sp>0?-.25:.25);const f=sin(t*7+i*2)*.55*(.35+.65*(sin(t*.8+i)>0));b.w[0].rotation.z=-f;b.w[1].rotation.z=f})};
// sea with painted waves that slide slowly
export function sea(G,v,w,d,y,z0,dk){const s=v.sea[dk],R=rng(9),t=canvas(1024,1024,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,s[1]);q.addColorStop(.62,s[0]);q.addColorStop(1,s[2]);g.fillStyle=q;g.fillRect(0,0,W,H);for(let i=0;i<900;i++){const y=R()*H,u=y/H,x=R()*W,l=6+34*u*R();g.globalAlpha=.10+.30*R()*u;g.strokeStyle=R()<.62?'#ffffff':s[1];g.lineWidth=1+2.2*u;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y-3-3*u,x+l,y);g.stroke()}g.globalAlpha=1});t.wrapS=T.RepeatWrapping;t.repeat.set(max(1,w/d*.8),1);
  const m=new T.Mesh(put(new T.PlaneGeometry(w,d),0,y,z0-d/2,-PI/2),new T.MeshStandardMaterial({map:t,roughness:.34,metalness:.05,envMapIntensity:.6}));m.userData.own=1;G.add(m);return q=>{t.offset.x=.012*sin(q*.23)+q*.0016}}
export function sail(x,y,z,s,a,b){const L=[put(loft([[0,.9,.24,0,0,2,a],[.32,1.25,.36,0,0,2,a],[.36,1.2,.33,0,0,2,'#ffffff'],[.37,.02,.02,0,0,2,'#ffffff']],16,2),0,0,0),put(cap(.035,3.1,'#8a6242',6),.05,1.9,0)],tri=(p,c)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([...p,...p],3));g.setIndex([0,1,2,5,4,3]);g.computeVertexNormals();return flatUV(paint(g,c))};L.push(tri([.12,.62,0,1.15,.62,.12,.12,3.35,0],b),tri([-.04,.62,0,-.04,2.9,0,-.95,.62,.10],'#ffffff'));const g=join(L);g.scale(s,s,s);return{g,x,y,z}}
export const sign=(H,v,o)=>canvas(2048,128*H,(c,w,h)=>{o.bg(c,w,h);c.font=`400 ${h*.60}px "Passion One","Arial Black",sans-serif`;c.textAlign='center';c.textBaseline='middle';for(const f of o.at||[.17,.5,.83]){if(o.edge){c.lineWidth=h*.12;c.lineJoin='round';c.strokeStyle=o.edge;c.strokeText(v.words,w*f,h*.55)}c.fillStyle=o.ink||'#fff';c.fillText(v.words,w*f,h*.55)}});
