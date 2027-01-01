// The side of a club court, where people sit: a bench under a canopy beside the net, the next court right behind it, then the windscreen and the pines.
// Everything is measured from the bench scenes' own spot: the bench is at z 9.5 facing +z, which is the court being played on. The camera stands on that court.
import * as T from 'three';
import{C,mixc,paint,flatUV,put,join,ball as orb,cap,loft,canvas,rng}from'./geo.js';
const box=(a,b,c,x,y,z,col,rx=0,ry=0,rz=0)=>flatUV(paint(put(new T.BoxGeometry(a,b,c),x,y,z,rx,ry,rz),col));
export const LOOKS={
 hard:{court:'#2c62b8',sur:'#3a8a63',roof:'#1f4fb0',trim:'#ffffff',post:'#1d2a4d'},
 clay:{court:'#c8653c',sur:'#b65631',roof:'#1f7a55',trim:'#ffffff',post:'#1f3a30'},
 green:{court:'#3f9a5c',sur:'#2f7d6a',roof:'#d8323c',trim:'#ffffff',post:'#26324a'}};
// the net of the next court is in line with ours, a little to the left of the bench
const NX=-3.1,Z1=5.3,W1=10.97,ALLEY=1.37,HALF=11.885,SRV=6.4,OUR=11.7;
function floor(v){return canvas(2048,2048,(g,w,h)=>{           // 44 m by 44 m, seen from above: x -22 to 22, z -20 to 24
  const X=x=>(x+22)/44*w,Z=z=>(z+20)/44*h,k=w/44,R=(x0,z0,x1,z1,c)=>{g.fillStyle=c;g.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k)},L=.085,hl=(z,a,b)=>R(a,z-L/2,b,z+L/2,'#ffffff'),vl=(x,a,b)=>R(x-L/2,a,x+L/2,b,'#ffffff');
  g.fillStyle=v.sur;g.fillRect(0,0,w,h);const q=rng(5);for(let i=0;i<9000;i++){g.fillStyle=q()<.5?'rgba(255,255,255,.035)':'rgba(0,0,30,.035)';g.fillRect(q()*w,q()*h,3,3)}
  for(const[z0,s]of[[Z1-W1,1],[OUR,1]]){const z1=z0+W1;R(NX-HALF,z0,NX+HALF,z1,v.court);hl(z0,NX-HALF,NX+HALF);hl(z1,NX-HALF,NX+HALF);hl(z0+ALLEY,NX-HALF,NX+HALF);hl(z1-ALLEY,NX-HALF,NX+HALF);hl((z0+z1)/2,NX-SRV,NX+SRV);for(const d of[-1,1]){vl(NX+d*HALF,z0,z1);vl(NX+d*SRV,z0+ALLEY,z1-ALLEY)}}})}
function roof(v){                                               // a ridge along the bench, four sides, and a scalloped edge with a white hem
  const P=[],hx=2.75,z0=7.75,z1=10.95,y=3.86,r=4.72,zc=(z0+z1)/2,rx=1.35,face=(a,b,c,d,col)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return flatUV(paint(g,col))},c=C(v.roof),dk=mixc(v.roof,'#050a20',.28);
  const A=[-hx,y,z1],B=[hx,y,z1],D=[hx,y,z0],E=[-hx,y,z0],F=[-rx,r,zc],G=[rx,r,zc];P.push(face(A,B,G,F,c),face(B,D,G,G,mixc(v.roof,'#050a20',.12)),face(D,E,F,G,dk),face(E,A,F,F,mixc(v.roof,'#050a20',.12)),face(E,D,B,A,mixc(v.roof,'#050a20',.55)));
  const edge=(p,q,n,lift)=>{for(let i=0;i<n;i++){const s=new T.Shape,w=1/n;s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,-.20);s.absarc(w/2,-.20,w/2*.999,0,-Math.PI,true);s.lineTo(0,0);}const len=Math.hypot(q[0]-p[0],q[2]-p[2]),sw=len/n,an=Math.atan2(-(q[2]-p[2]),q[0]-p[0]);for(let i=0;i<n;i++){for(const[col,d,o]of[[v.trim,.055,0],[c,0,.012]]){const s=new T.Shape;s.moveTo(-sw/2,.02);s.lineTo(sw/2,.02);s.lineTo(sw/2,-.20-d);s.absarc(0,-.20-d,sw/2,0,-Math.PI,true);s.lineTo(-sw/2,.02);const g=new T.ShapeGeometry(s,6);const t=(i+.5)/n;const nx=Math.sin(an),nz=Math.cos(an);P.push(flatUV(paint(put(g,p[0]+(q[0]-p[0])*t+nx*(o+lift),p[1],p[2]+(q[2]-p[2])*t+nz*(o+lift),0,an,0),col)))}}};
  edge(A,B,15,.01);edge(B,D,9,.01);edge(E,A,9,.01);edge(D,E,15,.01);
  for(const x of[-2.45,2.45])for(const z of[8.05,10.75])P.push(box(.15,3.9,.15,x,1.95,z,v.post));for(const z of[8.05,10.75])P.push(box(5.0,.12,.10,0,3.82,z,v.post));for(const x of[-2.45,2.45])P.push(box(.10,.12,2.8,x,3.82,9.4,v.post));return P}
function pine(x,z,h,k,q){const P=[put(loft([[0,.24*k,.24*k,0,0,2,'#6b4a33'],[h*.5,.17*k,.17*k,.10,0,2,'#7a563b'],[h,.07*k,.07*k,.05,0,2,'#7a563b']],8,2),x,0,z)];   // tall and bare at the bottom, like the ones behind Carolina courts
  for(let i=0;i<9;i++){const u=i/8,y=h*(.50+.52*u),r=(1-u)*1.55*k+.5*k,a=q()*6.28;P.push(put(orb(1,['#2f6b46','#3a7d50','#285c3c','#468a58'][i%4],9,6),x+Math.cos(a)*r*.55,y,z+Math.sin(a)*r*.45,0,q(),0,[r*1.05,.50*k+.2,r*.9]))}return P}
// builds it once for each look. mat is the plain vertex-coloured material everything in the game uses
export function club(name,mat,std){
  const v=LOOKS[name]||LOOKS.hard,G=new T.Group,add=(g,m,c=true,r=true)=>{const x=new T.Mesh(g,m);x.castShadow=c;x.receiveShadow=r;G.add(x);return x},q=rng(11);
  add(put(new T.PlaneGeometry(44,44),0,.001,2,-Math.PI/2),std({map:floor(v),roughness:.85}),false);add(put(new T.PlaneGeometry(300,200),0,-.04,-60,-Math.PI/2),std({color:'#5f9a5a',roughness:1}),false);
  const P=roof(v);
  // a water cooler with a sleeve of cups, balls and a towel left on the end of the bench, a basket and a can
  P.push(cyl(.27,.27,.62,2.02,.98,8.75,'#1f63c4'),cyl(.285,.285,.10,2.02,1.34,8.75,'#ffffff'),cyl(.07,.07,.06,2.02,1.42,8.75,'#ffffff'),box(.10,.07,.12,2.02,.80,9.05,'#ffffff'),cyl(.055,.055,.60,1.66,1.02,8.80,'#eef2fa'),box(.62,.66,.50,2.02,.33,8.75,'#39457c'));
  P.push(cyl(.16,.16,.02,-2.22,.02,10.25,'#2b3354'));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<2;k++)P.push(orb(.085,'#d6ee2e',10,8).translate(-2.48+i*.15+q()*.03,.42+k*.13,10.0+j*.15+q()*.03));
  for(let i=0;i<5;i++){const a=i/4;P.push(box(.018,.44,.018,-2.57+a*.66,.50,9.91,'#c9d2e6'),box(.018,.44,.018,-2.57+a*.66,.50,10.57,'#c9d2e6'),box(.018,.44,.018,-2.57,.50,9.91+a*.66,'#c9d2e6'),box(.018,.44,.018,-1.91,.50,9.91+a*.66,'#c9d2e6'))}for(const y of[.28,.50,.72])P.push(box(.69,.022,.022,-2.24,y,9.91,'#c9d2e6'),box(.69,.022,.022,-2.24,y,10.57,'#c9d2e6'),box(.022,.022,.69,-2.57,y,10.24,'#c9d2e6'),box(.022,.022,.69,-1.91,y,10.24,'#c9d2e6'));
  // a plank bench with no back, so you can see the next court through it
  for(let i=0;i<3;i++)P.push(box(4.3,.10,.235,0,.605,9.5-.27+i*.255,['#a4532f','#b35d36','#9a4c2a'][i]));for(const x of[-1.55,1.55])P.push(box(.13,.56,.56,x,.28,9.48,v.post),box(.34,.05,.74,x,.03,9.48,v.post));P.push(box(3.1,.09,.09,0,.20,9.48,v.post));
  // the next court's net, end on
  for(const z of[Z1+.6,Z1-W1-.6])P.push(put(cap(.085,1.45,v.post),NX,.80,z));P.push(box(.05,.12,W1+1.2,NX,1.52,Z1-W1/2,'#ffffff'));
  // the far fence: posts, rails and a windscreen
  const FZ=Z1-W1-4.6;for(let x=-24;x<=24;x+=3)P.push(put(cap(.055,4.7,'#22352f'),x,2.35,FZ));for(const y of[.12,2.9,4.72])P.push(box(48,.07,.07,0,y,FZ,'#22352f'));
  for(let i=0;i<30;i++){const x=-25+i*1.75+q()*1.3,z=FZ-3.2-q()*11;P.push(...pine(x,z,8.5+q()*5.5,.95+q()*.5,q))}for(let i=0;i<34;i++)P.push(put(orb(1,['#3f7f4c','#4a8f58','#35713f'][i%3],9,6),-25+i*1.5+q(),.7,FZ-1.5-q()*1.4,0,0,0,[1.25,1.0+q()*.9,1.0]));
  add(join(P),mat);
  const lk=canvas(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.strokeStyle='#31463f';g.lineWidth=9;for(const d of[-1,1])for(let i=-1;i<3;i++){g.beginPath();g.moveTo(i*w/1,d>0?0:w);g.lineTo(i*w+w,d>0?w:0);g.stroke()}});lk.wrapS=lk.wrapT=T.RepeatWrapping;lk.repeat.set(48/.34,1.85/.34);
  add(put(new T.PlaneGeometry(48,1.85),0,3.80,FZ),new T.MeshBasicMaterial({map:lk,transparent:true,opacity:.75,side:T.DoubleSide}),false,false);
  const ws=canvas(2048,128,(g,w,h)=>{g.fillStyle='#1e5a45';g.fillRect(0,0,w,h);const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'rgba(255,255,255,.07)');s.addColorStop(1,'rgba(0,0,20,.22)');g.fillStyle=s;g.fillRect(0,0,w,h);g.font='400 78px "Passion One","Arial Black",sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.92)';for(const f of[.26,.58,.90])g.fillText('SWING THEORY',w*f,h*.72)});
  add(put(new T.PlaneGeometry(48,2.75),0,1.50,FZ+.07),std({map:ws,roughness:.8}),false);
  const nt=canvas(128,128,(g,w)=>{g.clearRect(0,0,w,w);g.strokeStyle='rgba(20,26,50,.9)';g.lineWidth=9;g.strokeRect(0,0,w,w)});nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.repeat.set(74,9);add(put(new T.PlaneGeometry(W1+1.2,1.44),NX,.76,Z1-W1/2,0,Math.PI/2),new T.MeshBasicMaterial({map:nt,transparent:true,side:T.DoubleSide}),false,false);
  const sk=canvas(1024,512,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#4f9fe0');s.addColorStop(.7,'#a9d8f5');s.addColorStop(1,'#e4f4fb');g.fillStyle=s;g.fillRect(0,0,w,h);const u=rng(8);g.fillStyle='rgba(255,255,255,.95)';for(const[x,y,z]of[[.30,.30,1],[.58,.17,.8],[.74,.40,1.1],[.43,.48,.7],[.15,.52,.9],[.90,.24,.8]])for(let i=0;i<9;i++){g.beginPath();g.ellipse(x*w+(i-4)*15*z,y*h-Math.sin(i/8*3.14)*16*z,(20+u()*9)*z,(13+u()*6)*z,0,0,7);g.fill()}});
  add(put(new T.PlaneGeometry(150,75),0,30,-62),new T.MeshBasicMaterial({map:sk,toneMapped:false}),false,false);
  return G}
function cyl(a,b,h,x,y,z,c,n=18){return flatUV(paint(put(new T.CylinderGeometry(a,b,h,n),x,y,z),c))}
