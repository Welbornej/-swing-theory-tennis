// What they get up to between games. Every scene is worked out from the time alone and loops.
// y is you (left of the picture), o is Lobbo. Hands are in a seated body's own directions: right hand -x, toward the camera +z.
// props: [kind, who, anchor, offset, turn, size]. who 0 means the spot is measured from the middle of the bench
import * as T from 'three';
import{S,lerp,sm,C,mixc,paint,flatUV,put,join,ball as orb,cap,loft,canvas}from'./geo.js';
const{sin,cos,abs,PI,floor,max,min,exp}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),fr=x=>x-floor(x),on=(a,b,t,e=.25)=>sm(a,a+e,t)*(1-sm(b-e,b,t)),nz=i=>fr(sin(i*12.9898)*43758.5453);
export const SEAT=.66,BZ=9.5;
const HIDE={p:[0,-9,0],d:[0,1,0],n:[0,0,1]};
/* ---------- things to hold ---------- */
const box=(a,b,c,x,y,z,col,rx=0,ry=0,rz=0)=>flatUV(paint(put(new T.BoxGeometry(a,b,c),x,y,z,rx,ry,rz),col)),cyl=(a,b,h,x,y,z,col,n=20)=>flatUV(paint(put(new T.CylinderGeometry(a,b,h,n),x,y,z),col));
const arc=(pts,r,col,n=16,m=8)=>flatUV(paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,m,false),col));
export const MK={
 bench(){const L=[],w='#d59a5b',d='#b87d42',m='#39457c';for(let i=0;i<3;i++)L.push(box(4.0,.09,.24,0,SEAT-.045,-.27+i*.27,i%2?d:w));for(let i=0;i<2;i++)L.push(box(4.0,.24,.08,0,1.08+i*.30,-.47-i*.03,i%2?w:d));for(const s of[-1.65,1.65]){L.push(box(.10,.62,.10,s,.31,.24,m),box(.10,1.45,.10,s,.72,-.42,m,-.05),box(.10,.09,.78,s,.56,-.08,m))}return join(L)},
 racket(){const L=[put(flatUV(paint(new T.TorusGeometry(.20,.022,8,34),'#39457c')),0,.86,0,0,0,0,[1,1.25,1]),put(cap(.026,.34,'#1b1d2b'),0,.18,0),put(cap(.018,.2,'#39457c'),0,.5,0)];for(let i=-4;i<5;i++){L.push(box(.006,.44*Math.sqrt(1-(i/5)**2),.004,i*.042,.86,0,'#f4f7ff'),box(.37*Math.sqrt(1-(i/5)**2),.006,.004,0,.86+i*.05,0,'#f4f7ff'))}return join(L)},
 banana(){return join([arc([[0,-.20,0],[.03,-.08,0],[.03,.05,0],[-.01,.14,0]],.042,'#ffd92e'),arc([[-.005,.12,0],[-.03,.19,0],[-.06,.25,0]],.034,'#fff6d2',8),orb(.034,'#fff6d2',10,8).translate(-.06,.25,0),...[0,1,2,3].map(i=>put(loft([[0,.03,.008,0,0,2,'#ffe45c'],[-.09,.032,.008,0,.035,2,'#ffd92e'],[-.17,.012,.006,0,.03,2,'#e8bd1a']].reverse(),8,3),-.005+cos(i*TAU/4)*.038,.13,sin(i*TAU/4)*.038,0,-i*TAU/4+PI/2,0)),put(cap(.018,.03,'#8a6a1a',6),0,-.22,0)])},
 peel(){return join([0,1,2,3].map(i=>put(loft([[0,.012,.012,0,0,2,'#ffe45c'],[.12,.045,.012,0,.02,2,'#ffd92e'],[.26,.01,.008,0,.10,2,'#e8bd1a']],8,3),0,.05,0,PI/2-.35,i*TAU/4,0)))},
 fork(){return join([put(cap(.012,.22,'#dfe5f2',6),0,-.05,0),box(.07,.02,.012,0,.09,0,'#dfe5f2'),...[-1,0,1].map(i=>put(cap(.006,.06,'#dfe5f2',5),i*.028,.13,0))])},
 noodle(){const L=[];for(let i=0;i<7;i++)L.push(put(flatUV(paint(new T.TorusGeometry(.052+.008*sin(i*2),.013,6,16),i%2?'#ffe08a':'#ffd066')),0,(i-3)*.017,0,PI/2+.2*sin(i*3),.25*cos(i*2),0));return join(L)},
 plate(){const L=[put(loft([[0,.2,.2,0,0,2,'#ffffff'],[.03,.36,.36,0,0,2,'#ffffff'],[.055,.39,.39,0,0,2,'#2f6fc0'],[.06,.37,.37,0,0,2,'#ffffff'],[.03,.02,.02,0,0,2,'#ffffff']],28,3),0,0,0)];for(let i=0;i<34;i++){const a=i*2.4,r=.27*Math.sqrt(nz(i));L.push(put(flatUV(paint(new T.TorusGeometry(.07+.05*nz(i+9),.015,5,14),i%3?'#ffd97a':'#ffe7a6')),cos(a)*r,.08+.14*(1-r/.3),sin(a)*r,PI/2+.5*sin(i),.5*cos(i*3),0))}L.push(put(orb(.15,'#d8402c',12,8),0,.22,0,0,0,0,[1,.42,1]));for(const[x,z]of[[-.05,.05],[.07,.02],[0,-.07]])L.push(put(orb(.055,'#7a3a22',10,8),x,.28,z));L.push(put(orb(.03,'#4f9a4a',6,5),.03,.33,.05,0,0,.5,[1.6,.4,1]));return join(L)},
 cup(){return join([put(loft([[0,.045,.045,0,0,2,'#ffffff'],[.03,.075,.075,0,0,2,'#ffffff'],[.09,.095,.095,0,0,2,'#ff8fb0'],[.10,.097,.097,0,0,2,'#ffffff'],[.085,.085,.085,0,0,2,'#b9743a'],[.08,.005,.005,0,0,2,'#b9743a']],20,2),0,-.05,0),put(flatUV(paint(new T.TorusGeometry(.034,.010,7,16),'#ffffff')),.105,.0,0)])},
 pot(){return join([put(loft([[0,.13,.13,0,0,2,'#ffffff'],[.10,.22,.22,0,0,2,'#ffffff'],[.13,.225,.225,0,0,2,'#ff8fb0'],[.17,.222,.222,0,0,2,'#ffffff'],[.28,.13,.13,0,0,2,'#ffffff'],[.31,.10,.10,0,0,2,'#ff8fb0'],[.34,.02,.02,0,0,2,'#ff8fb0']],24,3),0,0,0),orb(.03,'#ff8fb0',8,6).translate(0,.37,0),arc([[-.18,.09,0],[-.29,.14,0],[-.34,.27,0]],.028,'#ffffff',10),arc([[.18,.22,0],[.31,.22,0],[.31,.08,0],[.19,.07,0]],.018,'#ffffff',14)])},
 stool(){return join([cyl(.30,.30,.07,0,.62,0,'#d59a5b',24),...[0,1,2].map(i=>put(cap(.03,.56,'#b87d42',6),cos(i*2.09)*.2,.31,sin(i*2.09)*.2,sin(i*2.09)*-.12,0,cos(i*2.09)*.12))])},
 cone(){return join([put(flatUV(paint(new T.ConeGeometry(.088,.27,16),(x,y,z)=>C(floor((Math.atan2(x,z)*2.6+y*22))%2?'#e0a45c':'#c98842'))),0,-.12,0,PI,0,0),cyl(.092,.088,.03,0,.02,0,'#e0a45c',16)])},
 scoop1(){return join([orb(.105,'#ff9ac0',16,12),put(orb(.108,'#ff7fae',14,6),0,-.03,0,0,0,0,[1.05,.5,1.05])])},scoop2(){return join([orb(.105,'#fff2c9',16,12),put(orb(.108,'#ffe39a',14,6),0,-.03,0,0,0,0,[1.05,.5,1.05])])},scoop3(){return join([orb(.105,'#9be0c4',16,12),put(orb(.108,'#79cfae',14,6),0,-.03,0,0,0,0,[1.05,.5,1.05]),orb(.032,'#d8323c',8,6).translate(0,.12,0)])},
 bucket(){return join([put(loft([[0,.30,.30,0,0,2,'#e8475f'],[.40,.40,.40,0,0,2,'#e8475f'],[.42,.43,.43,0,0,2,'#ffffff'],[.45,.43,.43,0,0,2,'#ffffff'],[.40,.385,.385,0,0,2,'#79cdf7'],[.38,.01,.01,0,0,2,'#a9e4ff']],26,2),0,0,0),...Array.from({length:14},(_,i)=>orb(.035+.03*nz(i),'#ffffff',7,5).translate(cos(i*1.7)*.30*nz(i+3),.40,sin(i*1.7)*.30))])},
 duck(){return join([put(orb(.11,'#ffd92e',14,10),0,.06,0,0,0,0,[1,.75,1.25]),orb(.075,'#ffd92e',12,9).translate(0,.18,.07),put(orb(.035,'#ff8a2f',8,6),0,.17,.15,0,0,0,[1.2,.5,1]),orb(.012,'#10142a',6,5).translate(-.03,.20,.135),orb(.012,'#10142a',6,5).translate(.03,.20,.135),put(flatUV(paint(new T.ConeGeometry(.04,.09,8),'#ffd92e')),0,.10,-.14,-.9)])},
 cards(){return join([-2,-1,0,1,2].map(i=>join([box(.14,.21,.006,0,.12,i*.004,'#ffffff'),box(.115,.185,.006,0,.12,i*.004+.004,i%2?'#d8323c':'#2f6fc0')]).applyMatrix4(new T.Matrix4().makeRotationZ(-i*.24))))},
 phone(){return join([box(.15,.28,.018,0,0,0,'#161a2e'),box(.13,.25,.004,0,0,.011,'#7fd2ff'),orb(.014,'#3a4168',8,6).translate(-.045,.105,-.012)])},
 bird(){return join([put(orb(.13,'#9aa6c4',14,10),0,.16,0,.25,0,0,[.85,.9,1.35]),orb(.075,'#6f7ca6',12,9).translate(0,.31,.11),put(flatUV(paint(new T.ConeGeometry(.02,.07,7),'#ffb347')),0,.30,.205,PI/2),orb(.013,'#10142a',6,5).translate(-.05,.33,.155),orb(.013,'#10142a',6,5).translate(.05,.33,.155),put(orb(.09,'#7d89ad',10,8),0,.17,-.17,.4,0,0,[.7,.3,1.4]),...[-1,1].map(s=>put(orb(.085,'#7d89ad',10,8),s*.10,.17,-.02,.2,0,0,[.35,.7,1.4])),...[-1,1].map(s=>put(cap(.011,.09,'#ff8a5c',5),s*.04,.04,.02))])},
 needles(){return join([-1,1].map(s=>put(join([cap(.010,.38,'#ffd92e',6),orb(.026,'#e8475f',8,6).translate(0,-.2,0)]),s*.02,.02,0,0,0,s*.75)))},
 yarn(){const L=[orb(.14,'#e5307f',14,10)];for(let i=0;i<9;i++)L.push(put(flatUV(paint(new T.TorusGeometry(.136,.013,6,26),i%2?'#ff5fa8':'#c42a78')),0,0,0,i*.7,i*1.1,0));return join(L)},
 rod(){return join([put(cap(.022,.3,'#6b4026',6),0,0,0),arc([[0,.12,0],[0,.7,.02],[0,1.2,.12],[0,1.55,.36]],.011,'#e0aa2c',14,6),put(flatUV(paint(new T.TorusGeometry(.045,.018,8,14),'#39457c')),.03,.06,0,0,PI/2,0)])},
 float(){return join([put(orb(.05,'#ffffff',10,8),0,0,0),put(new T.SphereGeometry(.052,10,8,0,TAU,0,PI/2),0,0,0)].map((g,i)=>i?flatUV(paint(g,'#e8322c')):g))},
 boot(){return join([put(loft([[0,.075,.15,0,.05,2.4,'#8a4b2a'],[.07,.072,.13,0,.03,2.2,'#9a5a34'],[.12,.066,.075,0,-.03,2,'#9a5a34'],[.30,.075,.08,0,-.04,2,'#a8683e'],[.31,.06,.065,0,-.04,2,'#4a2a1c'],[.28,.01,.01,0,-.04,2,'#2a1810']],18,3),0,-.2,0),box(.17,.03,.34,0,-.205,.05,'#4a2a1c')])},
 fish(){return join([put(orb(.13,'#ff8a3c',16,10),0,0,0,0,0,0,[.5,1.5,.9]),put(flatUV(paint(new T.ConeGeometry(.12,.18,8),'#ff6a2f')),0,-.24,0,0,0,0,[.3,1,1]),orb(.022,'#ffffff',8,6).translate(-.055,.10,.06),orb(.022,'#ffffff',8,6).translate(.055,.10,.06),orb(.012,'#10142a',6,5).translate(-.066,.10,.068),orb(.012,'#10142a',6,5).translate(.066,.10,.068)])},
 bee(){return join([put(new T.SphereGeometry(.085,14,10),0,0,0,0,0,0,[.85,.85,1.35])].map(g=>flatUV(paint(g,(x,y,z)=>C(floor((z+.12)*22)%2?'#1b1d2b':'#ffd21f')))).concat([orb(.05,'#1b1d2b',10,8).translate(0,.02,.11),...[-1,1].map(s=>put(orb(.075,'#eaf6ff',10,6),s*.08,.09,-.01,0,0,s*.5,[1.1,.12,.7]))]))},
 bottle(){return join([cyl(.055,.055,.20,0,0,0,'#7fd2ff',14),cyl(.056,.056,.06,0,.0,0,'#ffffff',14),cyl(.022,.05,.05,0,.125,0,'#7fd2ff',12),cyl(.024,.024,.03,0,.165,0,'#e8475f',10)])},
 drink(){return join([put(loft([[0,.05,.05,0,0,2,'#ffb347'],[.18,.075,.075,0,0,2,'#ff7a5c'],[.20,.078,.078,0,0,2,'#ffe9b0'],[.19,.005,.005,0,0,2,'#ffcf6a']],16,2),0,-.08,0),put(cap(.008,.20,'#ffffff',5),.03,.16,0,0,0,-.25),put(flatUV(paint(new T.ConeGeometry(.09,.05,10),'#ff5fa8')),-.05,.21,.02,.2,0,.3)])},
 crumb(){return orb(.022,'#ffe3a6',6,5)},ball(){return join([orb(.085,'#d6ee2e',16,12),put(flatUV(paint(new T.TorusGeometry(.080,.007,5,26),'#ffffff')),0,0,.02)])},
 towel(){return join([put(loft([[-.10,.27,.29,0,0,2,'#ffffff'],[.0,.285,.30,0,0,2,'#ffffff'],[.03,.284,.30,0,0,2,'#ff8fb0'],[.06,.28,.295,0,0,2,'#ffffff'],[.16,.19,.21,0,-.01,2,'#ffffff'],[.21,.02,.02,0,-.01,2,'#ffffff']],24,4),0,.12,-.01),...[-1,1].map(s=>put(loft([[0,.03,.13,0,0,2.2,'#ffffff'],[-.34,.03,.14,s*.03,.02,2.2,'#ffffff'],[-.38,.03,.14,s*.03,.02,2.2,'#ff8fb0'],[-.42,.028,.13,s*.03,.02,2.2,'#ffffff']].reverse(),12,2),s*.27,.10,-.01))])},
 string(){return flatUV(paint(new T.CylinderGeometry(.006,.006,1,5).translate(0,-.5,0),'#f4f7ff'))},
 wrap(){return join([put(flatUV(paint(new T.TorusGeometry(.135,.065,10,26),(x,y)=>C(['#e5307f','#ffd23f','#19b5c9','#ffffff'][floor((Math.atan2(y,x)/TAU+1)%1*12)%4]))),0,0,0,PI/2,0,0,[1,1,1])])},
 knit(){return flatUV(paint(new T.BoxGeometry(.30,1,.035,1,14,1).translate(0,-.5,0),(x,y)=>C(['#e5307f','#ffd23f','#19b5c9','#ffffff'][((floor(-y*7.0)%4)+4)%4])))}
};
export const TEX={
 paper:()=>[join2(new T.PlaneGeometry(.46,.62).translate(-.235,0,0),new T.PlaneGeometry(.46,.62).translate(.235,0,0)),canvas(512,340,(g,w,h)=>{g.fillStyle='#f6f1e2';g.fillRect(0,0,w,h);g.fillStyle='#1b2038';g.textAlign='center';g.font='400 46px "Passion One",sans-serif';g.fillText('THE DAILY LOB',w*.25,48);g.fillRect(16,58,w/2-32,4);g.font='400 34px "Passion One",sans-serif';g.fillText('LOBBO: "I LET',w*.25,98);g.fillText('HIM WIN"',w*.25,130);g.fillStyle='#9fb4d0';g.fillRect(24,146,w/2-48,92);g.fillStyle='#c98357';g.beginPath();g.arc(w*.25,196,26,0,7);g.fill();g.fillStyle='#a9b2c4';g.beginPath();g.arc(w*.25,186,27,PI,0);g.fill();g.fillStyle='#8d92a6';for(let i=0;i<6;i++)g.fillRect(24,250+i*14,w/2-48-(i%3)*22,5);g.fillStyle='#1b2038';g.font='400 34px "Passion One",sans-serif';g.fillText('GULL STEALS',w*.75,56);g.fillText('MATCH BALL',w*.75,90);g.fillStyle='#8d92a6';for(let i=0;i<15;i++)g.fillRect(w/2+24,112+i*14,w/2-48-(i%4)*18,5);g.fillStyle='#d8d0ba';g.fillRect(w/2-2,0,4,h)}),1],
 table:()=>[new T.CylinderGeometry(.62,.70,.62,28,1,true).translate(0,.31,0),canvas(512,64,(g,w,h)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#e8475f':'#ffffff';g.fillRect(i*16,j*16,16,16)}}),0],
 top:()=>[new T.CircleGeometry(.62,28).rotateX(-PI/2).translate(0,.625,0),canvas(128,128,(g,w,h)=>{for(let i=0;i<10;i++)for(let j=0;j<10;j++){g.fillStyle=(i+j)%2?'#e8475f':'#ffffff';g.fillRect(i*12.8,j*12.8,13,13)}}),0]};
function join2(a,b){const u=a.attributes.uv,v=b.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*.5);for(let i=0;i<v.count;i++)v.setX(i,.5+v.getX(i)*.5);const w=[1,1,1];paint(a,'#fff');paint(b,'#fff');return join([a,b])}
export class Props{
  constructor(scene,mat){this.s=scene;this.mat=mat;this.p={};this.n={};this.used=new Set}
  make(k){if(k==='gum'){return new T.Mesh(new T.SphereGeometry(1,28,20),this.gm??=new T.MeshStandardMaterial({color:'#ff7fb4',roughness:.12,transparent:true,opacity:.78,envMapIntensity:2.2}))}
    if(k==='dome')return new T.Mesh(new T.SphereGeometry(.42,28,20),this.dm??=new T.MeshStandardMaterial({color:'#bfeaff',roughness:.06,transparent:true,opacity:.26,envMapIntensity:3,depthWrite:false}));
    if(TEX[k]){const c=this['t'+k]??=(([g,map,two])=>[g,two===2?new T.MeshBasicMaterial({map,transparent:true,alphaTest:.4,side:T.DoubleSide,toneMapped:false}):new T.MeshStandardMaterial({map,roughness:.85,side:two?T.DoubleSide:T.FrontSide})])(TEX[k]());return new T.Mesh(...c)}
    return new T.Mesh(this['g'+k]??=MK[k](),this.mat)}
  begin(){for(const k in this.n){this.n[k]=0;for(const m of this.p[k])m.visible=false}}
  get(k){const L=this.p[k]??=[],i=this.n[k]=(this.n[k]??0);this.n[k]++;let m=L[i];if(!m){m=L[i]=this.make(k);m.castShadow=k!=='gum'&&k!=='string'&&k!=='dome'&&!(TEX[k]&&m.material.transparent);m.receiveShadow=true;m.frustumCulled=false;this.s.add(m)}m.visible=true;return m}
}
/* ---------- poses ---------- */
// how this particular body sits on a bench: the small ones dangle their feet
export const body=(p,s)=>{const h=s*(p.c.tall||1),hip=SEAT/h+.10,py=hip-.10;return{h,w:s*(p.c.wide||1),py,dy:py-.40,f:max(0,hip-.55),up:.40-py}};
const sit=(a,q={},x={})=>{const P={py:a.py,lean:.03,open:0,rd:[0,1,0],...q};for(const[k,v]of[['R',q.R||[-.17,.56,.33]],['L',q.L||[.17,.56,.33]]])P[k]=[v[0],v[1]+a.dy,v[2]];const F=(v,d)=>v?[v[0],max(a.f*(x.dg??1),v[1]),v[2]]:d;P.fR=F(q.fR,[-.15,a.f,.44]);P.fL=F(q.fL,[.15,a.f,.44]);return{rk:HIDE,mood:'smile',...x,P}};
const stand=(q={},x={})=>({rk:HIDE,mood:'smile',...x,P:{py:.85,lean:.02,open:0,rd:[0,1,0],R:[-.36,.92,.12],L:[.36,.92,.12],fR:[-.17,0,0],fL:[.17,0,0],...q}});
const lap={R:[-.17,.56,.33],L:[.17,.56,.33]},notes=(t,x=0)=>[0,1].map(i=>{const u=fr(t*.5+i/2);return['note',x+(i?.42:-.40)+.06*sin(t*5+i),1.75+.6*u,.2,.10*sm(0,.2,u)*(1-sm(.75,1,u)),i?'#ffe04a':'#ffffff',.2*sin(t*4+i)]});
const zs=(t,x,k=1)=>[0,1,2].map(i=>{const s=fr(t*.42+i/3);return['zed',x+.30*s+.05*sin(s*9),1.62+.75*s,.2,k*(.08+.10*s)*(1-sm(.8,1,s)),'#ffffff',.2*sin(s*7)]});
const pop=(t,n=10,r=.8,c='#ff9ac8')=>t<0||t>.5?[]:Array.from({length:n},(_,i)=>{const a=i*TAU/n;return['star',cos(a)*r*(.3+t*2),1.35+sin(a)*r*(.3+t*2),.35,.10*(1-t*2),c,a+t*5]});
/* ---------- the scenes ---------- */
// t is seconds into the scene, Y and O describe the two bodies. say is [from, to, who, words]
export const BENCH={
 banana:{len:8.4,say:[[.8,2.7,'o','Nom nom nom.'],[3.1,5.0,'y','Hmmph.'],[5.8,7.8,'o','Mmmm!']],f(t,Y,O){
   const ch=on(.2,4.8,t),b=ch*max(0,sin(t*2.6)),th=on(5.1,6.0,t,.3),pk=on(2.6,5.4,t),s=t-5.55,fly=s>0&&s<1.1,H=mix([-.18,.82,.40],[-.05,1.10,.36],b);
   return{y:sit(Y,{R:mix([-.25,.90,.40],[-.25,.66,.42],pk),L:mix([.25,.90,.40],[.25,.66,.42],pk),hy:.62*pk,hp:lerp(.22,0,pk),lean:.0},{mood:'set',brow:lerp(.1,-.5,pk),browUp:pk*.8}),
     o:sit(O,{R:mix(H,[-.40,1.42,-.10],th),L:[.18,.56,.33],hy:-.18,hp:-.05-.1*b},{mood:b>.6?'oh':'joy',brow:-.2}),
     p:[['paper','y','M',[0,0,.05],[-.35-.25*pk,0,0],1.22],...(t<5.55?[['banana','o','R',[0,.16,.02],[0,0,.15],1.15]]:[]),...(fly?[['peel',0,0,[.70-.9*s,1.95+2.2*s-4.9*s*s*.6,-.35-.2*s],[s*7,s*5,0],1.3]]:s>=1.1?[['peel',0,0,[-.29,.02,-.6],[0,1,0],1.3]]:[]),['bottle',0,0,[-1.85,SEAT+.10,.0],[0,0,0],1.2]]}}},
 pasta:{len:8.6,say:[[.6,2.6,'o','Slurrrp!'],[3.2,5.2,'y','Ahem.'],[5.9,8.0,'o','Mmmph!']],f(t,Y,O){
   const u=(t*.46)%1,tw=on(0,.42,u,.08),up=on(.42,.98,u,.18),H=mix([-.20+.035*cos(t*13)*tw,.80+.02*sin(t*13)*tw,.62],[-.05,1.13,.38],up),lk=on(3,5.3,t);
   return{y:sit(Y,{R:[-.22,.74+.03*sin(t*2),.36],hy:.62*lk+.4,hp:.05,lean:.05,...{}},{mood:lk>.5?'oh':'set',browUp:lk,brow:-.3}),
     o:sit(O,{R:H,L:[.32,.80,.52],lean:.10+.05*tw,hp:lerp(.32,-.02,up),hy:-.25*on(5.8,8.2,t)},{mood:up>.5?'oh':'joy',eyes:up>.5?.3:1}),
     p:[['table',0,0,[.98,0,1.22],[0,0,0],1],['top',0,0,[.98,0,1.22],[0,0,0],1],['plate',0,0,[.98,.63,1.10],[0,0,0],1.05],['fork','o','R',[.03,-.07,.10],[2.5-1.0*up,0,-.3],1.25],...(u>.2?[['noodle','o','R',[.06+.0*up,lerp(-.24,-.12,up),lerp(.22,.06,up)],[.4,t*9*tw,0],1.2*sm(.2,.42,u)*(1-sm(.80,.88,u))]]:[]),['bottle','y','R',[0,.10,.02],[0,0,.1],1.2]]}}},
 nap:{len:9,say:[[2.4,4.0,'o','Zzzz... snrrk'],[6.2,7.6,'o','GAH!'],[7.7,8.9,'y','Hrmph.']],f(t,Y,O){
   const w=on(6.15,8.9,t,.12),k=1-w,b=sin(t*1.5)*.02,j=t>6.15?exp(-(t-6.15)*5)*abs(sin((t-6.15)*16)):0;
   return{y:sit(Y,{...lap,py:Y.py,lean:.04+b,roll:-.20*k,px:.05*k,tilt:0,hp:.30*k,hy:.1*k,fR:[-.2,0,.62],fL:[.2,0,.70]},{mood:w>.5?'set':'smile',eyes:lerp(.02,1.15,w),brow:-.2,tilt:-.18*k,fx:w>.3?[]:zs(t,-.1)}),
     o:sit(O,{...lap,py:O.py+.10*j,lean:-.02+b,roll:.20*k,px:-.05*k,hp:lerp(-.32,-.05,w),R:mix([-.17,.56,.33],[-.66,1.30,.22],w),fR:[-.28,0,.70],fL:[.28,0,.62]},{mood:w>.5?'oh':fr(t*.75)<.5?'oh':'smile',eyes:lerp(.02,1.4,w),brow:lerp(-.2,.8,w),tilt:.10*k,fx:w>.3?[]:zs(t+1.2,.1,1.2)}),
     p:[['towel','y','H',[0,.05,0],[0,0,0],1]]}}},
 gum:{len:9.2,top:4.3,say:[[.5,2.0,'y','Mmf mmf.'],[4.2,6.2,'o','Wheeeee!'],[7.6,9.0,'y','Hup!']],f(t,Y,O){
   const r=.05+.50*sm(1.0,3.6,t),P0=6.7,fl=sm(3.0,4.4,t),alt=t<P0?1.05*fl+.07*sin(t*2.6)*fl:max(0,(1.05+.07*sin(P0*2.6))-7*(t-P0)**2),land=P0+.39,sq=t>land?exp(-(t-land)*7)*abs(sin((t-land)*13)):0,up=t<P0&&t>3.0,q=t<P0?r:0,a=alt/Y.h,kick=fl*(t<P0?1:0);
   return{y:sit(Y,{py:Y.py+a-.06*sq,R:mix([-.17,.56,.33],[-.52,.98,.06],S(a*1.6)),L:mix([.17,.56,.33],[.52,.98,.06],S(a*1.6)),fR:[-.15,a+.0,.36+.22*sin(t*5)*kick],fL:[.15,a+.0,.36-.22*sin(t*5)*kick],hp:-.14*fl,px:.12*sin(t*1.1)*fl*(t<P0?1:0)},{mood:t>P0?t>land+.3?'joy':'oh':'set',eyes:up?1.25:t>P0?1.35:1,browUp:up?.8:.2,dg:1,fx:pop(t-P0).map(q=>[q[0],q[1],q[2]+a*.5,...q.slice(3)])}),
     o:sit(O,{R:mix([-.18,.56,.33],[-.40,1.55+.05*sin(t*9),.20],on(3.6,6.9,t)),hy:-.50*sm(2,3,t),hp:-.55*S(alt)},{mood:up?'joy':t>P0&&t<land+.6?'oh':'smile',browUp:S(alt)}),
     p:q>.02?[['gum','y','H',[0,-.105,.25+q*.92],[0,0,0],q]]:[]}}},
 duck:{len:8.4,say:[[.8,2.8,'o','Quack quack.'],[3.3,5.0,'y','Huh?'],[5.6,7.8,'o','Quaaack.']],f(t,Y,O){
   const w=sin(t*2.4),sp=on(2.6,3.4,t)+on(7.6,8.4,t),lk=on(3,5.2,t);
   return{y:sit(Y,{R:[-.20,.70,.36],hy:.55*sm(.6,1,t),hp:.16,lean:.06+.08*lk},{mood:lk>.5?'oh':'set',brow:-.3,browUp:.7*lk}),
     o:sit(O,{R:mix([-.42,.98,.30],[-.12,1.10,.36],sp),L:[.46,.80,.02],lean:-.16,hp:.06,fR:[-.13,.26+.05*max(0,w),.58],fL:[.13,.26+.05*max(0,-w),.58],hy:-.12},{shades:1,mood:'joy'}),
     p:[['bucket',0,0,[.98,0,.92],[0,0,0],1.05],['duck',0,0,[.98+.14*sin(t*.9),.44+.015*sin(t*3),1.10],[.06*sin(t*3),.5*sin(t*.7),.08*sin(t*2.2)],1.1],['drink','o','R',[0,.12,.03],[0,0,.08],1.35],['bottle','y','R',[0,.10,.02],[0,0,.1],1.2]]}}},
 juggle:{len:8.2,top:3.7,say:[[.6,2.3,'o','Hup hup hup!'],[3.0,4.6,'y','Boing.'],[6.4,8.0,'o','Ooof!']],f(t,Y,O){
   const N=5,p=.36,L=[],w=t*TAU/(2*p),bn=6.0,B=t-bn;for(let i=0;i<N;i++){const q=t/p+i,n=floor(q),j=((n%N)+N)%N,u=fr(q);void j;const g=(q%N)/N,sd=floor((t/p+i)/N)%2?1:-1,h=g<.12?0:(g-.12)/.88;if(i===2&&t>5.1&&t<bn+1.4)continue;L.push(['ball',0,0,[-1.25+sd*lerp(-.46,.46,g<.12?0:h),1.62+(g<.12?-.06*sin(g/.12*PI):1.72*4*h*(1-h)),.95],[t*5+i,i,0],1])}
   if(t>5.1&&t<bn+1.4){const f=S((t-5.1)/(bn-5.1));L.push(['ball',0,0,B<0?[lerp(-1.1,.98,f),lerp(1.5,2.42,f)+1.6*4*f*(1-f)*.45,lerp(.86,.1,f)]:[.98+.9*B,max(.09,2.42+1.6*B-4.9*B*B),.1+.8*B],[t*6,0,0],1])}
   const hit=B>0?exp(-B*4):0,a=sin(w),st=on(-1,4.8,t);
   return{yAt:[-1.25,.35],y:stand({R:[-.33,1.0+.07*a,.42],L:[.33,1.0-.07*a,.42],open:1,hp:-.36+.05*sin(w),hy:.35*sm(5.4,6,t),py:.84+.012*a},{mood:t>bn?'oh':'joy',browUp:.4}),
     o:sit(O,{R:mix([-.10+.07*sin(t*13)*st,.92,.40],[-.12,1.45,.12],S(B*5)),L:mix([.10-.07*sin(t*13)*st,.92,.40],[.17,.56,.33],S(B*5)),py:O.py-.06*hit,hy:-.5*(1-S(B*5)),hp:lerp(-.18,.12,S(B*5))},{mood:B>0?'oh':'joy',eyes:B>0&&B<1.2?.15:1,brow:B>0?-.8:0,fx:B>0?Array.from({length:4},(_,i)=>['star',.34*cos(t*5+i*1.57),1.66,.20*sin(t*5+i*1.57),.075*(1-S(B-1.2)),'#ffe04a',t*3+i]):[]}),p:L}}},
 cards:{len:8.6,say:[[.7,2.2,'o','Hmmmm.'],[2.9,4.6,'y','Tsk tsk.'],[5.6,7.8,'o','Eeheehee.']],f(t,Y,O){
   const pk=on(3.6,5.6,t,.4),no=on(2.7,4.2,t),sl=on(5.2,6.4,t);
   return{y:sit(Y,{R:[-.12,.86,.40],L:mix([.17,.60,.34],[.08,.92,.38],.4+.3*sin(t*3)),hy:lerp(.10,.55,no),hp:.16,lean:.04,tw:-.12},{mood:'set',brow:lerp(.4,-.5,no),browUp:no,gazeX:.25*(1-no)}),
     o:sit(O,{R:[-.14,.86,.40],L:mix([.20,.58,.33],[.30,1.18,.42],sl),px:-.16*pk,roll:.20*pk,hy:-.75*pk-.1,hp:.12,lean:.05+.10*pk},{mood:pk>.5?'oh':'smile',eyes:pk>.5?1.3:1,gazeX:-.35*pk,browUp:.8*pk}),
     p:[['cards','y','R',[.02,.02,.05],[-.25,.35,0],1.35],['cards','o','R',[.02,.02,.05],[-.25,-.25,0],1.35],['stool',0,0,[0,0,.95],[0,0,0],1],['cards',0,0,[-.02,.67,.98],[-PI/2,0,.3],.8]]}}},
 tea:{len:8.4,say:[[.6,2.6,'y','Sssip.'],[3.2,4.8,'o','Sluuurp.'],[5.6,7.8,'y','Aaaah.']],f(t,Y,O){
   const a=on(1.2,2.4,t),b=on(4.9,6.4,t),c=on(2.4,4.2,t)+on(6.8,8.2,t);
   return{y:sit(Y,{L:mix([.16,.84,.42],[.05,1.10,.38],a),R:[-.12,.70,.36],hy:.35,lean:-.02,hp:-.06*a},{mood:'smile',eyes:a>.6?.2:1,browUp:.5}),
     o:sit(O,{R:mix([-.16,.84,.42],[-.05,1.12,.38],c),L:[.14,.70,.36],hy:-.35,lean:-.03,hp:-.10*c},{mood:c>.5?'smile':'joy',eyes:c>.6?.1:1,brow:-.3}),
     p:[['cup','y','L',[-.06,.10,.09],[.15,PI,0],1.75],['cup','o','R',[.06,.10,.09],[.15,0,0],1.75],['stool',0,0,[0,0,.85],[0,0,0],1],['pot',0,0,[0,.67+.02*abs(sin(t*9))*b,.85],[0,PI*0,0],1.0]]}}},
 scarf:{len:9,say:[[.8,2.6,'o','Hmm hmm hmm.'],[3.4,5.2,'y','Pfffft, phew.'],[6.2,8.4,'o','Hmm hmm HMM.']],f(t,Y,O){
   const k=sin(t*11),L=[['needles','o','M',[0,.06,.05],[0,0,.12*k],1.3],['yarn',0,0,[1.98+.05*sin(t*5),.14,.75],[t*2.2,0,t],1],['wrap','y','H',[0,-.30,0],[.1,0,0],1.05]];
   const sw=on(3.2,5.4,t);
   return{scarf:1,y:sit(Y,{R:mix([-.17,.56,.33],[-.12,1.20,.36],.5+.5*sin(t*1.7)),L:[.17,.56,.33],hy:.50*sw,hp:.05},{mood:sw>.5?'oh':'set',brow:-.7,eyes:sw>.5?1.2:.8,neck:1,fx:[['drop',.24,1.50-.35*fr(t*.6),.20,.05,'#9fdcff',0]]}),
     o:sit(O,{R:[-.13+.02*k,.84+.02*k,.42],L:[.13+.02*k,.84-.02*k,.42],hp:.22-.2*on(6,8.6,t),hy:-.4*on(.6,2.8,t)-.4*on(6,8.6,t)},{mood:'joy',eyes:.9,brow:-.3}),p:L}}},
 birds:{len:8.8,say:[[1.0,2.6,'y','Shhhh.'],[3.1,4.6,'o','Eeeep!'],[5.2,7.6,'y','Coo, coo.']],f(t,Y,O){
   const th=max(0,sin(t*2.1)),L=[];for(let i=0;i<5;i++){const x=-1.55+i*.52+.15*sin(t*.5+i*2),pk=sin(t*(5+i*.6)+i*2)>.2?1:0,z=1.35+.35*(i%2)+.10*sin(t*.8+i);L.push(['bird',0,0,[x,0,z],[.62*pk*abs(sin(t*9+i)),.8*sin(t*.6+i*2.2),0],1.05])}
   for(let i=0;i<7;i++){const u=fr(t*.67+i/7*.35);if(u<.6){const s=u/.6;L.push(['crumb',0,0,[-1.05+.10*i+.5*s*(i%3-1)*.4,1.15+.8*s-1.95*s*s,.7+.9*s],[0,0,0],1])}}
   const fl=S(t/.8),ry=.4*sin(t*1.3);L.push(['bird','o','H',[.0,lerp(1.1,.235,sm(0,1,fl)),-.02],[0,ry,.05*sin(t*8)*(1-fl)],1.15]);
   return{y:sit(Y,{R:mix([-.22,.74,.36],[-.30,1.02,.52],th),L:[.14,.68,.34],open:0,hp:.22-.2*on(5,7.8,t),hy:.10+.5*on(.8,3,t)+.5*on(5,7.8,t)},{mood:'joy',browUp:.4}),
     o:sit(O,{...lap,lean:.0,hp:-.03},{mood:fl>.9?'grit':'oh',eyes:1.35,gazeX:.3*sin(t*1.7),browUp:.9,brow:-.6,blink:0}),p:L}}},
 fishing:{len:9,say:[[.8,2.6,'y','Hmph.'],[4.6,6.0,'o','WAAAAH!'],[6.6,8.6,'y','Bleugh.']],f(t,Y,O){
   const bt=on(3.6,4.6,t,.1),up=sm(4.5,5.0,t),wb=sin(t*7)*exp(-max(0,t-5)*.8),yb=lerp(.46-.05*bt*abs(sin(t*18)),1.15,up);
   return{y:sit(Y,{...lap,hy:.45+.1*sin(t),hp:lerp(.18,-.10,up),lean:.06,fR:[-.15,.0,.44],fL:[.15,.16*up+.03*max(0,sin(t*6))*up,.60]},{mood:up>.5?t>6.4?'sad':'oh':'set',browUp:up,brow:-.4*up}),
     o:sit(O,{py:O.py+.03*up*abs(sin(t*9)),R:mix([-.24,.80,.44],[-.26,1.10,.42],up),L:mix([-.05,.70,.40],[-.12,.98,.38],up),lean:lerp(.10,-.08,up),hy:-.30,hp:lerp(.2,-.05,up)},{mood:up>.4?'joy':bt>.4?'oh':'set',eyes:up>.4?1.2:.9,brow:bt>.4?.8:0}),
     p:[['bucket',0,0,[.12,0,1.40],[0,0,0],1.05],['rod','o','R',[0,.04,.03],[lerp(.62,.16,up)+.03*sin(t*30)*bt,0,lerp(.30,.34,up)],.80],['string','tip',yb,0,0,1],...(up>.02?[['boot','tip',0,[.06*wb*up,yb-.02,0],[0,t*1.6,.2*wb],1.15]]:[['float','tip',0,[0,yb,0],[0,0,0],1.1]])]}}},
 cone:{len:8.8,say:[[.7,2.4,'o','Ooooh.'],[4.6,6.2,'o','Aaack!'],[6.6,8.6,'y','Mmm, brrr.']],f(t,Y,O){
   const lk=on(.3,2.8,t)*max(0,sin(t*4)),tl=sm(2.9,3.7,t),D=3.75,s=t-D,fly=S(s/.62),hd=[-.92,2.44,.02],H0=mix([-.20,.86,.42],[-.34,1.18,.30],tl),L=[['cone','o','R',[0,.20,.03],[0,0,.55*tl],1.5],...(t<D+.02?[['scoop1','o','R',[0-.10*tl,.33,.03],[0,0,.5*tl],1.4],['scoop2','o','R',[-.17*tl,.48,.03],[0,0,.5*tl],1.35],['scoop3','o','R',[-.26*tl,.62,.03],[0,0,.5*tl],1.3]]:[])];
   if(s>=0){const F=[.32,2.42,.30];['scoop1','scoop2','scoop3'].forEach((k,i)=>{const u=S((s-i*.10)/.62);if(u<1)L.push([k,0,0,[lerp(F[0],hd[0],u),lerp(F[1]+i*.12,hd[1]+i*.17,u)+.5*4*u*(1-u),lerp(F[2],hd[2],u)],[u*3,0,u*4],1.35]);else L.push([k,'y','T',[0,.02+i*.115,-.02],[0,0,.04*sin(t*3+i)],1.02])})}
   const sad=sm(4.5,5.1,t),dr=t>5.2?[['drop',-.18,1.52-.4*fr(t*.5),.24,.055,'#ff9ac0',0],['drop',.16,1.55-.45*fr(t*.5+.4),.23,.05,'#9be0c4',0]]:[];
   return{y:sit(Y,{...lap,hy:.30*(1-S(fly*3)),hp:s>.6?-.02:.0,py:Y.py-.04*(s>.6?exp(-(s-.6)*7):0)},{mood:s>.55?t>6.4?'sad':'oh':'set',eyes:s>.55?t>6.4?.6:1.35:1,brow:-.6*fly,browUp:fly*.6,blink:0,fx:dr}),
     o:sit(O,{R:mix(H0,[-.18,.94,.40],sad),L:[.2,.60,.33],hy:-.10-.3*sad*sin(t*2.2),hp:lerp(-.05,.12,sad)*(1-lk)},{mood:lk>.4?'oh':sad>.5?'sad':'joy',eyes:sad>.5?1.25:lk>.4?.4:1,brow:-.8*sad}),p:L}}},
 bee:{len:8.8,say:[[.5,2.4,'o','AAAAAAH!'],[3.4,5.2,'y','Bzzz?'],[6.0,8.0,'o','EEEEEEK!']],f(t,Y,O){
   const w=t*2.45,A=[2.05,1.05],pos=a=>[A[0]*sin(a),A[1]*cos(a)+.25],p=pos(w),d=[cos(w)*A[0],-sin(w)*A[1]],yaw=Math.atan2(d[0],d[1]),q=t*15,b=pos(w-.50),bt=t*9;
   const lk=S(sin(w)*.9+.1);
   return{oAt:p,yAt:[-.1,0],wide:1,y:sit(Y,{R:mix([-.20,.74,.38],[-.06,1.12,.38],on(1.2,2.6,t)+on(5.4,6.6,t)),hy:.75*p[0]/2*(p[1]>0?1:.35),hp:.0},{mood:'set',eyes:.8,browUp:.4}),
     o:{rk:HIDE,mood:'oh',eyes:1.4,brow:-.9,browUp:.6,spin:yaw,turnfx:1,P:{py:.80+.05*abs(sin(q)),lean:.34,hp:-.12,hy:.5*sin(t*7),R:[-.34+.08*sin(t*19),1.78+.10*sin(t*17),.10],L:[.34+.08*sin(t*18),1.78-.10*sin(t*16),.10],open:1,fR:[-.12,max(0,sin(q))*.30,cos(q)*.40],fL:[.12,max(0,-sin(q))*.30,-cos(q)*.40],fpR:.6*max(0,sin(q)),fpL:.6*max(0,-sin(q))}},
     p:[['bee',0,0,[b[0]+.10*sin(bt),1.85+.14*sin(bt*1.7),b[1]],[0,Math.atan2(cos(w-.5)*A[0],-sin(w-.5)*A[1]),.3*sin(bt*3)],1.35],['bottle','y','R',[0,.10,.02],[0,0,.1],1.2]]}}},
 selfie:{len:8.2,flash:[2.35,5.65],say:[[.4,2.0,'y','Cheeeese!'],[2.9,4.2,'o','Awww.'],[6.1,7.9,'o','AWWWW.']],f(t,Y,O){
   const pz=on(.5,2.9,t)+on(4.2,6.2,t),bl=(t>2.2&&t<2.75||t>5.5&&t<6.05)?1:0;
   return{y:sit(Y,{L:mix([.20,.80,.44],[.66,1.08,.60],pz),R:mix([-.17,.56,.33],[-.40,1.36,.28],pz),px:.10*pz,roll:-.10*pz,hy:.14*pz+.35*(1-pz),hp:lerp(.18,-.10,pz),open:0},{mood:pz>.4?'joy':'set',browUp:.3*pz}),
     o:sit(O,{px:-.20*pz,roll:.16*pz,hy:-.20*pz-.45*(1-pz),hp:lerp(.18,-.08,pz),L:mix([.17,.56,.33],[.52,1.55,.18],pz),R:[-.17,.60,.33]},{mood:bl?'smile':pz>.4?'joy':'sad',blink:bl||undefined,eyes:bl?.02:1.1,brow:pz>.4?-.2:-.7}),
     p:[['phone','y','L',[0,.12,.06],[.2,PI+.1*0,.0],1.25]]}}},
 dance:{len:8,say:[[.3,1.9,'y','Boom boom tss!'],[4.4,6.2,'o','Huff, puff, wheeze.']],f(t,Y,O){
   const B=2.1,b=t*B,s=sin(b*PI),h=abs(sin(b*PI)),n=floor(b/4)%2,u=n?1:0,tr=sm(.86,1,fr(b/8))*TAU,q=(m,v)=>stand({py:.82+.03*h,px:.10*s*m,roll:-.09*s*m,tw:.20*s*m,hyaw:.25*s*m,lean:.02,hp:-.06,R:u?[-.50,1.62+.25*max(0,s),.18]:[-.40,1.0+.16*s,.30],L:u?[.50,1.62+.25*max(0,-s),.18]:[.40,1.0-.16*s,.30],fR:[-.20,.10*max(0,s),.04],fL:[.20,.10*max(0,-s),.04],fpR:.4*max(0,s)||undefined,fpL:.4*max(0,-s)||undefined},{mood:'joy',spin:tr*m,browUp:.4,fx:v?notes(t):[]});
   return{none:1,yAt:[-.95,.4],oAt:[.95,.4],y:q(1,1),o:q(-1,1),p:[]}}}
};
/* ---------- and then they just rest ----------
   One scene is enough. After it nobody says a word: they sit side by side and drift from one quiet thing to the next, always through the same easy way of sitting.
   Each thing is (k how far into it, u seconds since it began, t the clock, out the hand away from the other one). Hands come back as [that hand, the other one] */
const EASY=[[.17,.56,.33],[.17,.56,.33]],BPM=124/60,SPAN=6,to=(a,b,k)=>mix(a,b,S(k)*S(k)*(3-2*S(k)));
const QUIET={
 // nods along with the song that's playing, and a foot keeps time
 vibe(k,u,t){const b=abs(sin(t*PI*BPM)),s=sin(t*PI*BPM/2);return{h:[[.17,.56+.05*k*b,.33],[.17,.56+.05*k*(1-b),.33]],q:{hp:.02+.13*k*b,roll:.05*k*s,tw:.05*k*s,foot:.07*k*b},x:{eyes:lerp(1,.2,k),mood:'smile',fx:k>.5?notes(t).map(n=>[...n.slice(0,4),n[4]*.8,...n.slice(5)]):[]}}},
 // heel up on the bench, and a good tight bow
 laces(k,u){const w=sin(u*6)*.03*k,pull=on(3.4,4.1,u,.2);return{h:[to(EASY[0],[.17+.10*pull,.60+.06*pull+w,.50],k),to(EASY[1],[.03+.12*pull,.60+.06*pull-w,.50],k)],q:{lean:.02+.34*k,hp:.02+.34*k,up:.27*k},x:{mood:'set',brow:-.15*k}}},
 // takes the bottle off the bench, has a long drink, puts it back
 drink(k,u,t,y){const g=sm(.3,.9,u)*(1-sm(5.0,5.5,u)),c=on(.9,5.0,u,.5),m=on(1.7,3.7,u,.45),T=[.47,.62,.10];return{h:[to(to(EASY[0],T,g),to([.24,.72,.40],[.06,1.10,.37],m),c),EASY[1]],q:{hp:.02-.26*m,lean:.02-.05*m},x:{eyes:lerp(1,.35,m),mood:'smile'},p:c>.05?[['bottle',0,[0,.09,.02],[-2.1*m,0,0],1.2]]:null}},
 // scrolls for a bit, and something is a little bit funny
 phone(k,u,t){const g=sm(.1,.6,u)*(1-sm(5.2,5.8,u)),c=on(.55,5.3,u,.45),ha=on(3.0,4.4,u);return{h:[to(to(EASY[0],[.27,.50,.08],g),[.10,.84,.42],c),to(EASY[1],[.02+.03*sin(u*2.1),.86+.03*sin(u*4.2),.46],c)],q:{hp:.02+.34*c,lean:.02+.05*c},x:{mood:ha>.5?'joy':'smile',browUp:.5*ha},p:c>.12?[['phone',0,[0,.11,.05],[.45,PI,0],1.1]]:null}},
 // straightens the strings, the way they all do
 strings(k,u){const c=k,f=.05*sin(u*3.1);return{h:[to(EASY[0],[.03,.54,.42],c),to(EASY[1],[.05+f,.82+.05*sin(u*1.7),.46],c)],q:{hp:.02+.24*c,lean:.02+.04*c},x:{mood:'set'},p:c>.3?[['racket',0,[0,-.13,.02],[.22,0,0],[.86*c,.86*c,.86*c]]]:null}},
 // leans back and looks at the sky
 breathe(k,u,t){return{h:[to(EASY[0],[.46,.66,.02],k),to(EASY[1],[.40,.66,.02],k)],q:{lean:.02-.15*k+.015*sin(t*1.6),hp:.02-.26*k},x:{eyes:lerp(1,.45,k),mood:'smile',browUp:.3*k}}}
};
const WAYS=[['drink laces vibe phone breathe','phone drink vibe strings laces'],['phone vibe strings drink laces','drink vibe laces breathe phone'],['laces drink vibe strings phone','strings phone vibe laces drink'],['vibe phone drink laces strings','vibe breathe phone drink laces']].map(w=>w.map(s=>s.split(' ')));
// not one of the scenes that get dealt (enumerable: false), so whoever lists them never finds it
Object.defineProperty(BENCH,'rest',{value:{len:1e9,say:[],f(t,Y,O,n=0){
  const W=WAYS[((n|0)%WAYS.length+WAYS.length)%WAYS.length],p=[],one=(w,B,L,t1)=>{const out=w==='y'?'R':'L',inn=w==='y'?'L':'R',s=w==='y'?-1:1,i=floor(max(0,t1)/SPAN),u=t1<0?0:t1-i*SPAN,a=L[i%L.length],r=QUIET[a](on(.15,SPAN-.25,u,.7),u,t,w==='y');
    const{foot=0,up=0,...q}=r.q,P={...q,hy:(q.hy||0)+s*-.12*sin(t*.37+(w==='y'?0:2)),[out]:[s*r.h[0][0],r.h[0][1],r.h[0][2]],[inn]:[-s*r.h[1][0],r.h[1][1],r.h[1][2]]},F=w==='y'?'fR':'fL';
    if(up)P[F]=[s*lerp(.15,.13,up/.27),B.f+up,lerp(.44,.50,up/.27)];else if(foot)P[F]=[s*.15,B.f+foot*.6,.44];
    for(const[k,,o,rr,z]of r.p||[])p.push([k,w,out,[s*o[0]||0,o[1],o[2]],rr,z]);
    if(!(a==='drink'&&r.p))p.push(['bottle',0,0,[s*1.66,SEAT+.13,.16],[0,0,0],1.2]);return sit(B,P,{brow:0,...r.x})};
  return{y:one('y',Y,W[0],t-.6),o:one('o',O,W[1],t-2.4),p}}},enumerable:false});
export const NAMES=Object.keys(BENCH);
export const crown=c=>c.hat==='pirate'?.38:c.topBun?.44:c.hair==='afro'?.43:c.hair==='mohawk'?.50:c.hair==='mane'?.36:c.hat==='fedora'?.34:c.hat==='bucket'?.33:c.hair==='flat'?.34:c.gear?.headset?.35:c.hat==='boater'?.26:c.hair==='swept'?.35:.30;
const _e=new T.Euler,_q=new T.Quaternion,_v=new T.Vector3,_m=new T.Vector3;
// put every prop where the scene wants it, once both bodies are posed
export function lay(props,sc,cast,extra){
  props.begin();const all=[...sc.p,...extra];
  if(sc.scarf){                                  // the finished end sags across the bench and goes round your neck
    const J=cast.opp.J,a=cast.opp.root.localToWorld(new T.Vector3().copy(J.R).add(J.L).multiplyScalar(.5)),b=cast.you.head.localToWorld(new T.Vector3(.03,-.33,.17)),P=[];a.y-=.04;a.z+=.04;const cu=new T.CatmullRomCurve3([a,new T.Vector3(lerp(a.x,b.x,.26),.93,BZ+.72),new T.Vector3(lerp(a.x,b.x,.52),.76,BZ+.64),new T.Vector3(lerp(a.x,b.x,.80),lerp(.8,b.y,.30),BZ+.62),b]);for(let i=0;i<=9;i++)P.push(cu.getPoint(i/9));
    for(let i=0;i<9;i++){const p=P[i],q=P[i+1];all.push(['knit',0,0,[p.x,p.y,p.z-BZ],[0,0,Math.atan2(q.x-p.x,-(q.y-p.y))],[1,Math.hypot(q.x-p.x,q.y-p.y)*1.08,1]])}}
  for(const[k,w,a,o,r,s]of all){const m=props.get(k),R=r||[0,0,0];_q.setFromEuler(_e.set(R[0],R[1],R[2],'XYZ'));
    if(w==='tip'){const R0=props.p.rod[0],q=R0.localToWorld(_v.set(0,1.55,.36));if(k==='string'){m.position.copy(q);m.quaternion.identity();m.scale.set(1,max(.05,q.y-a),1);continue}m.position.set(q.x+o[0],o[1],q.z+o[2]);m.quaternion.copy(_q)}
    else if(!w)m.position.set(o[0],o[1],o[2]+BZ),m.quaternion.copy(_q);
    else{const p=w==='y'?cast.you:cast.opp,J=p.J,sy=p.root.scale.y;
      if(a==='H'||a==='T'){m.position.copy(p.head.localToWorld(_v.set(o[0],o[1]+(a==='T'?crown(p.c):0),o[2])));p.head.getWorldQuaternion(m.quaternion);m.quaternion.multiply(_q)}
      else{const h=a==='M'?_v.copy(J.R).add(J.L).multiplyScalar(.5):_v.copy(a==='L'?J.L:J.R);m.position.copy(p.root.localToWorld(h));m.position.add(_m.set(o[0],o[1],o[2]).applyQuaternion(p.root.quaternion));m.quaternion.copy(p.root.quaternion).multiply(_q)}
      void sy}
    typeof s==='number'?m.scale.setScalar(s):m.scale.set(...s);if(k==='rod')m.updateMatrixWorld()}
}

export function hold(props,L,p,x,z,yaw,s,gone){const c=Math.cos(yaw),n=Math.sin(yaw);for(const[k,a,o,r,q=1]of L){if(gone&&a)continue;const m=props.get(k);_q.setFromEuler(_e.set(...(r||[0,0,0]),'YXZ'));
  if(!a){m.position.set(x+(o[0]*c+o[2]*n)*s,o[1]*s,z+(-o[0]*n+o[2]*c)*s);m.quaternion.setFromAxisAngle(_v.set(0,1,0),yaw).multiply(_q)}
  else if(a==='H'||a==='T'){m.position.copy(p.head.localToWorld(_v.set(o[0],o[1]+(a==='T'?crown(p.c):0),o[2])));p.head.getWorldQuaternion(m.quaternion);m.quaternion.multiply(_q)}
  else{const J=p.J;if(a==='B')_v.set(...o);else(a==='M'?_v.copy(J.R).add(J.L).multiplyScalar(.5):_v.copy(a==='L'?J.L:J.R)).add(_m.set(...o));m.position.copy(p.root.localToWorld(_v));m.quaternion.copy(p.root.quaternion).multiply(_q)}
  const w=s*1.08;typeof q==='number'?m.scale.setScalar(q*w):m.scale.set(q[0]*w,q[1]*w,q[2]*w)}}
