// Chip's Cove: sand court, blue tape, palms, umbrellas and the sea. Big simple shapes, like the picture
import * as T from 'three';
import{S,lerp,sm,C,mixc,rng,paint,flatUV,put,join,ball as orb,cap,loft,canvas}from'./geo.js';
import{box,cone,sea,sail,flock,mix2}from'./places.js';
const{sin,cos,abs,PI,min,max}=Math,TAU=PI*2;
const disc=(r,h,x,y,z,c,n=24,r2=r)=>flatUV(paint(put(new T.CylinderGeometry(r2,r,h,n),x,y,z),c));
const strip=(P,W,N,c)=>{const n=P.length,v=[],nn=[],I=[];P.forEach((p,i)=>{for(const s of[-1,0,1]){const w=W[i];v.push(p[0]+N[i][0]*s*w,p[1]-(s?.30*w:0),p[2]+N[i][2]*s*w)}});for(let i=0;i<n-1;i++)for(let k=0;k<2;k++){const a=i*3+k;I.push(a,a+3,a+1,a+1,a+3,a+4)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(I);g.computeVertexNormals();return flatUV(paint(g,c))};
// a leaning trunk with rings, a full crown of folded leaves, and coconuts
function palm3(x,z,H,lean,R,dye){
  const L=[],K=[],n=12;let px=x,pz=z;for(let i=0;i<n;i++){const u=(i+.5)/n,cx=x+lean*Math.pow(u,1.7),dy=H/n,dx=lean*1.7*Math.pow(u,.7)/n;L.push(put(disc(.21-.075*u+.035,dy*1.04,0,0,0,dye(i%2?'#a8794c':'#94683f'),12,.21-.075*u),cx,H*u,z,0,0,-Math.atan2(dx,dy)))}
  const tx=x+lean,ty=H,m=11;for(let q=0;q<m*2-4;q++){const lo=q>=m,a=(lo?q-m+.5:q)/(lo?m-4:m)*TAU+.25*R(),Ln=(lo?1.7:2.35)+.45*R(),D=[cos(a),0,sin(a)],Nn=[-sin(a),0,cos(a)],P=[],W=[];for(let i=0;i<=9;i++){const s=i/9;P.push([tx+D[0]*s*Ln,ty+((lo?1.1:.72)*s-(lo?1.0:1.62)*s*s)*Ln*.78,z+D[2]*s*Ln]);W.push(.33*Math.pow(sin(PI*min(1,s*.94+.06)),.7))}K.push(strip(P,W,P.map(()=>Nn),dye(q%3===0?'#5cc46c':q%3===1?'#2fa55c':'#43b565')))}
  for(let i=0;i<4;i++)L.push(put(orb(.13,dye('#7a4d2c'),9,7),tx+.17*cos(i*1.7),ty-.12,z+.17*sin(i*1.7)));return[L,K]}
const brolly=(x,z,a,b,r=1.35,h=2.35,t=.12)=>{const g=new T.ConeGeometry(r,.62,16,1,true),A=C(a),B=C(b);const p=g.toNonIndexed();p.computeVertexNormals();paint(p,(X,Y,Z)=>A);const c=p.attributes.color,q=p.attributes.position;for(let i=0;i<q.count;i+=3){const k=Math.floor(((Math.atan2(q.getX(i)+q.getX(i+1)+q.getX(i+2),q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/TAU+1)%1)*8+.001)%2?A:B;for(let j=0;j<3;j++)c.setXYZ(i+j,k.r,k.g,k.b)}return[put(flatUV(p),x,h,z,t,0,t*.6),put(cap(.035,h,'#ffffff',6),x,h/2,z,t*.5,0,t*.3),put(orb(.07,'#ffffff',8,6),x-t*.18,h+.33,z+t*.3)]};
const lounge=(c,c2='#ffffff')=>[box(.72,.09,1.35,0,.34,.24,c),put(box(.72,.09,.82,0,0,0,c),0,.60,-.68,.85),put(box(.60,.13,.24,0,0,0,c2),0,.88,-.86,.85),...[-1,1].flatMap(s=>[box(.06,.32,.06,s*.31,.16,.78,'#ffffff'),box(.06,.32,.06,s*.31,.16,-.32,'#ffffff')])];
const board=(x,z,c,c2,h=2.3,ry=0,tilt=.1)=>{const g=new T.SphereGeometry(1,18,14);g.scale(.29,h/2,.055);paint(g,(a,b)=>C(abs(a)<.035?'#ffffff':abs(b-.28)<.20?c2:c));return put(flatUV(g),x,h*.45,z,0,ry,tilt)};
const at=(L,x,z,ry=0,k=1,y=0)=>L.map(g=>put(g,x,y,z,0,ry,0,k));
export function cove(X){
  const{g,v,N,dk,add,crowd,std}=X,R=rng(8),A=[],LF=[],F=[],M=[],dye=c=>N?mix2(c,'#1a2350',.42):dk?mix2(c,'#6a4a80',.15):c;
  const sand=canvas(512,512,(c,w,h)=>{c.fillStyle=dye(v.sur);c.fillRect(0,0,w,h);for(let i=0;i<26;i++){c.globalAlpha=.16;c.strokeStyle=i%2?'#fff3d2':'#d8ac68';c.lineWidth=3+R()*5;const y=R()*h;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=16)c.lineTo(x,y+7*sin(x/w*TAU*2+i));c.stroke()}for(let i=0;i<900;i++){c.globalAlpha=.10;c.fillStyle=R()<.6?'#fff6dc':'#b98a4c';c.fillRect(R()*w,R()*h,2,2)}});sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.repeat.set(16,9);
  add(put(new T.PlaneGeometry(190,72),0,-.04,14,-PI/2),std({map:sand,roughness:.95}),false);
  M.push(sea(g,v,260,125,-.12,-23.2,dk));
  // wet sand and two lines of foam that slide in and out
  const shore=(z,w,c,y,o)=>{const n=90,p=[],I=[];for(let i=0;i<=n;i++){const x=-60+120*i/n,q=.35*sin(x*.31+z)+.22*sin(x*.83+1);p.push(x,y,z+q-w,x,y,z+q+(o?w*(.6+.4*sin(x*1.9)):w))}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(I);G.computeVertexNormals();const m=std({color:dye(c),roughness:o?.9:.55});X.own(m);return add(G,m,false)};
  shore(-22.4,1.5,'#d9b377',-.030,0);const f1=shore(-23.4,.34,'#ffffff',.0,1),f2=shore(-25.6,.22,'#e8fbff',-.04,1);M.push(t=>{f1.position.z=.38*sin(t*.55);f2.position.z=.5*sin(t*.55+1.2)});
  const tree=(...a)=>{const[l,k]=palm3(...a,R,dye);A.push(...l);LF.push(...k)};
  for(const[x,z,h,l]of[[-7.4,-19.6,6.2,1.5],[-9.9,-20.6,5.0,-1.0],[8.0,-19.8,6.6,-1.5],[11.2,-20.4,5.2,1.1],[-14.5,-19.4,6.2,1.2],[16.0,-19.2,6.4,-1.1],[-10.2,-9.0,5.4,-1.2],[10.6,-6.2,5.8,1.3],[-11.6,3.8,5.6,-1.0],[12.0,6.0,5.4,.9]])tree(x,z,h,l);
  // umbrellas, loungers, towels, and the people on them
  const PAL=[['#ff6f59','#ffffff'],['#ffd23f','#ffffff'],['#19b5c9','#ffffff'],['#ff8fb0','#ffffff'],['#5a8fe0','#ffffff']];
  [[-4.6,-18.4,1],[3.9,-18.6,0],[-.6,-19.6,2],[-12.6,-17.4,3],[13.4,-17.0,4],[-7.9,-12.6,0],[8.3,-12.2,1],[-8.1,-3.6,2],[8.2,-1.4,3],[-8.3,5.4,1],[8.6,8.0,0],[-8.8,12.4,4]].forEach(([x,z,c],i)=>{const[a,b]=PAL[c].map(dye),s=x<0?1:-1;A.push(...brolly(x,z,a,b,1.3,2.3,.10*s));if(abs(x)>6)A.push(...at(lounge(a),x+s*-.95,z+.2,s*.55+PI*0,.95),...(i%2?at(lounge('#ffffff',a),x+s*-2.0,z+.7,s*.5,.95):[]));else A.push(box(.95,.03,1.7,x+.9,.0,z+.5,a,.2),box(.95,.032,.3,x+.9,.002,z+.1,'#ffffff',.2))});
  for(let i=0;i<13;i++){const x=-7.4+i*1.22;if(abs(x+4.6)>.6&&abs(x-3.9)>.6)F.push([x,0,-17.9-(i%3)*.5,(R()-.5)*.8])}for(const[x,z,r]of[[-9.3,-11.6,1.2],[9.6,-11.2,-1.2],[-9.6,-2.4,1.4],[9.5,.0,-1.4],[-9.8,6.6,1.5]])F.push([x,0,z,r]);
  // boards for hire on a rack
  [['#ff6f59','#ffd23f'],['#19b5c9','#ffffff'],['#ffd23f','#ff6f59'],['#ff8fb0','#5a8fe0'],['#64c27a','#ffffff']].forEach(([a,b],i)=>A.push(board(6.0+i*.62,-19.3,dye(a),dye(b),2.35-.12*(i%3),.1,-.06+.03*i)));A.push(box(3.3,.08,.10,7.2,.62,-19.15,dye('#a8794c')),box(3.3,.08,.10,7.2,1.35,-19.15,dye('#a8794c')));
  // the beach bar, thatched
  {const x=-3.2,z=-21.0,t=dye('#d9a75a'),w=dye('#a8794c');A.push(box(3.2,1.0,.9,x,.5,z+.5,w),box(3.5,.10,1.15,x,1.05,z+.5,dye('#e0b07a')));for(let i=0;i<8;i++)A.push(box(.34,.86,.05,x-1.4+i*.4,.5,z+.98,i%2?dye('#ff8a6a'):dye('#fff4e0')));for(const a of[-1,1])for(const b of[-1,1])A.push(put(cap(.07,2.3,w,7),x+a*1.55,1.2,z+.3+b*.75));for(let i=0;i<4;i++)A.push(disc(2.55-i*.52,.40,x,2.42+i*.30,z+.3,i%2?t:dye('#c8944a'),18,2.05-i*.50));for(const[a,c]of[[-.9,'#ff6f59'],[-.3,'#ffd23f'],[.4,'#64c27a'],[1.0,'#ff8fb0']])A.push(put(orb(.13,dye(c),9,7),x+a,1.22,z+.75))}
  // sandcastle, ball, cooler, a crab
  A.push(...at([disc(.75,.34,0,.17,0,dye('#e8bd78'),18,.66),...[[-.42,-.3],[.42,-.3],[-.42,.35],[.42,.35]].flatMap(([a,b])=>[disc(.20,.62,a,.5,b,dye('#e3b56c'),12,.17),cone(.22,.24,12,a,.93,b,dye('#dba95e'))]),disc(.28,.8,0,.62,0,dye('#e8bd78'),14,.24),cone(.30,.32,14,0,1.18,0,dye('#dba95e')),put(cap(.012,.36,'#ffffff',4),0,1.46,0),box(.22,.13,.015,.11,1.55,0,dye('#ff6f59'))],7.7,3.2,.4,1.05));
  A.push(...at([box(.8,.46,.5,0,.25,0,dye('#19b5c9')),box(.84,.13,.54,0,.53,0,'#ffffff')],-7.4,8.6,.7));
  {const b=new T.Mesh(flatUV(paint(new T.SphereGeometry(.36,20,14),(a,b_,c)=>C(['#ff6f59','#ffffff','#ffd23f','#ffffff','#19b5c9','#ffffff'][Math.floor(((Math.atan2(a,c)/TAU+1)%1)*6)%6]))),X.mat);b.castShadow=true;b.userData.own=1;g.add(b);M.push(t=>{const u=t*.55;b.position.set(-7.6+.35*sin(u),.36+.10*abs(sin(t*1.8)),-7.0);b.rotation.set(0,u*.6,-1.0*sin(u))})}
  add(join(A),std({vertexColors:true,roughness:.78}));const lm=std({vertexColors:true,roughness:.62,side:T.DoubleSide});X.own(lm);const lf=add(join(LF),lm);M.push(t=>{lf.position.x=.05*sin(t*.9);lf.rotation.z=.0035*sin(t*.9)});
  crowd(F,'beach',g);
  const Bt=[sail(-6,-.1,-52,1.3,'#ff6f59','#ffffff'),sail(9,-.1,-70,1.7,'#ffffff','#ffd23f')].map(b=>{const o=new T.Mesh(b.g,X.mat);o.userData.own=1;g.add(o);return[o,b]});M.push(t=>Bt.forEach(([o,b],i)=>{o.position.set(b.x+6*sin(t*.04+i*2),b.y+.06*sin(t+i),b.z);o.rotation.set(0,cos(t*.04+i*2)>0?0:PI,.05*sin(t*.8+i))}));
  M.push(flock(g,3,0,4.8,-30,10,4,.22));
  return M}
