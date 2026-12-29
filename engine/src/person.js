// Cartoon people. One rig, many looks. Feet at 0,0,0, facing +z, about 2 units tall. Right hand is on -x.
import * as T from 'three';
import{S,lerp,sm,gs,C,mixc,paint,flatUV,put,join,ball,cap,loft,soft,canvas}from'./geo.js';
import{face,fullHead,eyeGeo,EYE,hat}from'./head.js';
import{stroke,STROKE}from'./motion.js';
import{LIFE,Life}from'./life.js';import{GRIP}from'./grip.js';
const V3=T.Vector3,v=(x=0,y=0,z=0)=>new V3(x,y,z);
export const MAT={};
export function mats(){
  MAT.skin=soft(new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:0}),1);
  MAT.gold=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.65,envMapIntensity:2.2,emissive:'#6b4300',emissiveIntensity:.35});
  MAT.shade=new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.35,envMapIntensity:3});
  MAT.eye=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:0,envMapIntensity:1.2});
  MAT.ghost=new T.MeshBasicMaterial({color:'#dfeaff',transparent:true,opacity:.2,depthWrite:false});
  MAT.shoe=soft(new T.MeshStandardMaterial({vertexColors:true,roughness:.42}));
  MAT.frame=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.1});
  MAT.string=new T.MeshStandardMaterial({color:'#fdfdf2',transparent:true,roughness:.6,side:T.DoubleSide,alphaMap:canvas(256,256,(g,w)=>{g.fillStyle='#1c1c1c';g.fillRect(0,0,w,w);g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<=16;i++){const p=i*w/16;g.beginPath();g.moveTo(p,0);g.lineTo(p,w);g.moveTo(0,p);g.lineTo(w,p);g.stroke()}}),depthWrite:false});
}
const shirtTex={};
// more outfits. u .5 is the middle of the chest, 0 and 1 the middle of the back
const poly=(g,F,c,P)=>{g.fillStyle=c;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(F(x),F(y)):g.moveTo(F(x),F(y)));g.closePath();g.fill()},say=(g,F,t,x,y,s,c,sx=.62)=>{g.save();g.translate(F(x),F(y));g.scale(sx,1);g.font=`400 ${F(s)}px "Passion One","Arial Black",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,0);g.restore()},lines=(g,F,c,q,L)=>{g.strokeStyle=c;g.lineWidth=F(q);for(const P of L){g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(F(x),F(y)):g.moveTo(F(x),F(y)));g.stroke()}},disc2=(g,F,c,x,y,r,sx=.62)=>{g.fillStyle=c;g.beginPath();g.ellipse(F(x),F(y),F(r*sx),F(r),0,0,7);g.fill()};
const spots=(g,w,h,a,b,n=70,s=5)=>{const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const x=(i%10+r())/10*w,y=(Math.floor(i/10)+r())/(n/10)*h,q=13+r()*11;for(const o of[-w,0,w]){g.strokeStyle=a;g.lineWidth=9;g.setLineDash([q*1.5,q*.7]);g.beginPath();g.ellipse(x+o,y,q*.7,q,r(),0,7);g.stroke();g.setLineDash([]);g.fillStyle=b;g.beginPath();g.ellipse(x+o,y,q*.42,q*.62,0,0,7);g.fill()}}};
const PRINT={
 flight(g,w,h,k,F,col){lines(g,F,'rgba(80,30,10,.45)',.008,[[[.5,0],[.5,1]],[[.40,.16],[.40,.96]],[[.60,.16],[.60,.96]],[[0,.55],[1,.55]]]);lines(g,F,'#f4f0e4',.012,[[[.5,.02],[.5,.95]]]);disc2(g,F,'#ffffff',.42,.27,.085);disc2(g,F,k.b,.42,.27,.068);poly(g,F,'#ffffff',[[.42,.21],[.431,.26],[.431,.30],[.443,.325],[.397,.325],[.409,.30],[.409,.26]]);col('#ffffff',.545,.22,.085,.07);col(k.t,.552,.235,.071,.04);say(g,F,'LAUNCHPAD',0,.32,.10,'#ffffff',.5);say(g,F,'LAUNCHPAD',1,.32,.10,'#ffffff',.5);disc2(g,F,'#ffffff',0,.6,.13);disc2(g,F,'#ffffff',1,.6,.13);disc2(g,F,k.b,0,.6,.10);disc2(g,F,k.b,1,.6,.10)},
 plain(g,w,h,k,F){if(k.txt)say(g,F,k.txt,.5,.52,k.ts||.2,k.tc||'#fff',.56);if(k.back){say(g,F,k.back,0,.36,.14,k.tc||'#fff',.5);say(g,F,k.back,1,.36,.14,k.tc||'#fff',.5)}},
 turtle(g,w,h,k,F,col){for(let i=0;i<60;i++){g.globalAlpha=.10;col('#ffffff',i/60,0,.006,1)}g.globalAlpha=1},
 check(g,w,h,k,F,col){for(let i=0;i<22;i++){g.globalAlpha=.55;col(k.b,i/22,0,.012,1);col(k.b,0,i/22,1,.012);g.globalAlpha=1}lines(g,F,'rgba(255,255,255,.9)',.022,[[[.5,0],[.5,1]]]);for(const y of[.2,.36,.52,.68,.84])disc2(g,F,k.t,.5,y,.012)},
 sequin(g,w,h,k,F,col){let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let j=0;j<34;j++)for(let i=0;i<44;i++){g.globalAlpha=.25+.75*r();g.fillStyle=[k.b,'#ffffff',k.a,k.c||k.b][Math.floor(r()*4)];g.beginPath();g.ellipse((i+(j%2)*.5)/44*w,(j+.5)/34*h,4.4,5.4,0,0,7);g.fill()}g.globalAlpha=1;if(k.skin)poly(g,F,k.skin,[[.40,0],[.60,0],[.54,.20],[.5,.235],[.46,.20]])},
 varsity(g,w,h,k,F,col){lines(g,F,'rgba(0,0,0,.35)',.007,[[[.5,0],[.5,1]]]);for(const y of[.2,.36,.52,.68,.84])disc2(g,F,'#ffffff',.512,y,.017);say(g,F,k.txt||'K',.60,.47,.27,'#ffffff',.62);say(g,F,k.txt||'K',.598,.467,.22,k.b,.62);say(g,F,k.back||'ENCORE',0,.34,.17,k.b,.5);say(g,F,k.back||'ENCORE',1,.34,.17,k.b,.5);col(k.b,0,.90,1,.02);col('#ffffff',0,.93,1,.02)},
 holo(g,w,h,k,F){const q=g.createLinearGradient(0,0,w,h);['#ff9ae0','#9ad4ff','#c8ffd8','#fff0a8','#ff9ae0','#b79aff','#9af0ff'].forEach((c,i)=>q.addColorStop(i/6,c));g.fillStyle=q;g.fillRect(0,0,w,h);g.globalAlpha=.5;lines(g,F,'#ffffff',.02,[0,1,2,3,4,5].map(i=>[[i*.22-.3,0],[i*.22+.15,1]]));g.globalAlpha=1;if(k.skin)poly(g,F,k.skin,[[.41,0],[.59,0],[.5,.2]])},
 ombre(g,w,h,k,F){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,k.a);q.addColorStop(.5,k.b);q.addColorStop(1,k.c||k.a);g.fillStyle=q;g.fillRect(0,0,w,h);if(k.heart){g.save();g.translate(F(.5),F(.52));g.scale(1.1,1.6);g.fillStyle=k.heart;g.beginPath();g.moveTo(0,34);g.bezierCurveTo(-58,-8,-34,-46,0,-18);g.bezierCurveTo(34,-46,58,-8,0,34);g.fill();g.restore()}if(k.txt)say(g,F,k.txt,.5,.50,k.ts||.16,k.tc||'#fff',.5);if(k.skin)poly(g,F,k.skin,[[.42,0],[.58,0],[.5,.16]])},
 dye(g,w,h,k,F){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<60;i++){const x=r()*w,y=r()*h,q=40+r()*70;for(const o of[-w,0,w]){const G=g.createRadialGradient(x+o,y,2,x+o,y,q);G.addColorStop(0,[k.b,k.c,'#ffffff'][i%3]);G.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=.65;g.fillStyle=G;g.fillRect(x+o-q,y-q,q*2,q*2)}}g.globalAlpha=1;if(k.txt)say(g,F,k.txt,.5,.52,k.ts||.17,k.tc||'#fff',.5)},
 leopard(g,w,h,k,F){spots(g,w,h,k.b,k.c||'#b9743a');if(k.skin)poly(g,F,k.skin,[[.43,0],[.57,0],[.5,.34]])},
 tank(g,w,h,k,F,col){col(k.skin,0,0,1,1);const c=k.a;for(const o of[0,.5,1]){const d=o===.5?.26:.18;poly(g,F,c,[[o-.095,0],[o-.052,0],[o-.043,d*.7],[o,d],[o+.043,d*.7],[o+.052,0],[o+.095,0],[o+.115,.26],[o+.17,.46],[o+.26,.56],[o+.26,1.01],[o-.26,1.01],[o-.26,.56],[o-.17,.46],[o-.115,.26]])}if(k.txt)say(g,F,k.txt,.5,.48,k.ts||.17,k.tc||'#fff',.56);if(k.zig)for(let j=0;j<4;j++)lines(g,F,k.b,.03,[Array.from({length:41},(_,i)=>[i/40,.62+j*.10+(i%2?.035:-.035)])])},
 leo(g,w,h,k,F,col){for(let i=0;i<8;i++)col(k.b,0,.1+i*.125,1,.062);for(const o of[0,.5,1]){poly(g,F,k.skin,[[o-.055,-.01],[o+.055,-.01],[o+.05,.20],[o+.03,.29],[o,.32],[o-.03,.29],[o-.05,.20]])}for(const o of[.25,.75])poly(g,F,k.skin,[[o-.13,-.01],[o+.13,-.01],[o+.10,.26],[o,.36],[o-.10,.26]])},
 leather(g,w,h,k,F,col){poly(g,F,k.tee||'#f4f4f4',[[.40,0],[.60,0],[.585,1],[.415,1]]);if(k.txt)say(g,F,k.txt,.5,.54,k.ts||.115,k.tc||'#d8322c',.5);if(k.skin)poly(g,F,k.skin,[[.45,0],[.55,0],[.5,.12]]);for(const s of[-1,1]){poly(g,F,k.b,[[.5+s*.098,0],[.5+s*.19,0],[.5+s*.165,.30],[.5+s*.094,.42]]);lines(g,F,'#d9dde8',.010,[[[.5+s*.098,.0],[.5+s*.086,1]]]);lines(g,F,'#d9dde8',.008,[[[.5+s*.12,.62],[.5+s*.20,.55]]]);if(k.stud)for(let i=0;i<7;i++)disc2(g,F,'#eef1f8',.5+s*(.172-.004*i),.03+i*.045,.013)}if(k.back){say(g,F,k.back,0,.4,.17,'#ffffff',.5);say(g,F,k.back,1,.4,.17,'#ffffff',.5)}},
 gamer(g,w,h,k,F,col){for(let j=0;j<4;j++)lines(g,F,j%2?k.b:k.c||k.b,.030,[[[.18,.10+j*.17],[.5,.40+j*.17],[.82,.10+j*.17]],[[-.32,.10+j*.17],[0,.40+j*.17],[.32,.10+j*.17]],[[.68,.10+j*.17],[1,.40+j*.17],[1.32,.10+j*.17]]]);say(g,F,k.txt||'GG',.5,.55,k.ts||.24,'#ffffff',.6)},
 hoodie(g,w,h,k,F,col){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.roundRect(F(.38),F(.62),F(.24),F(.26),30);g.fill();lines(g,F,'rgba(0,0,0,.25)',.007,[[[.38,.86],[.41,.64],[.59,.64],[.62,.86]]]);if(k.txt)say(g,F,k.txt,.5,.50,k.ts||.16,k.tc||'#fff',.5)},
 tux(g,w,h,k,F,col){poly(g,F,'#ffffff',[[.435,0],[.565,0],[.51,.66],[.49,.66]]);for(const y of[.2,.33,.46])disc2(g,F,'#15161f',.5,y,.012);for(const s of[-1,1])poly(g,F,k.b,[[.5+s*.062,0],[.5+s*.13,0],[.5+s*.115,.26],[.5+s*.012,.66]]);lines(g,F,'rgba(0,0,0,.35)',.006,[[[.5,.66],[.5,1]]]);disc2(g,F,k.t,.512,.75,.016);poly(g,F,'#d8322c',[[.60,.30],[.64,.24],[.65,.32],[.625,.36]]);col('rgba(0,0,0,.2)',.60,.35,.055,.012)},
 trench(g,w,h,k,F,col){poly(g,F,k.tee||'#ffffff',[[.45,0],[.55,0],[.5,.26]]);for(const s of[-1,1]){poly(g,F,k.b,[[.5+s*.05,0],[.5+s*.15,0],[.5+s*.14,.22],[.5+s*.02,.34]]);for(const y of[.45,.62,.86])disc2(g,F,'#5a3a22',.5+s*.055,y,.021)}lines(g,F,'rgba(60,30,10,.4)',.007,[[[.48,.3],[.48,1]]])}
};
export function kitMat(k){                        // shirt front, back number, collar. u .5 is the chest
  const key=JSON.stringify(k);if(shirtTex[key])return shirtTex[key];
  const t=canvas(512,512,(g,w,h)=>{const F=f=>f*w,col=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(F(x),F(y),F(a),F(b))};col(k.a,0,0,1,1);
    const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'rgba(255,255,255,.12)');grd.addColorStop(.5,'rgba(255,255,255,0)');grd.addColorStop(1,'rgba(20,20,60,.14)');
    if(k.style==='hoops')for(let i=0;i<5;i++)col(k.b,0,.16+i*.165,1,.075);
    else if(k.style==='sash'){g.fillStyle=k.b;for(const o of[0,1]){g.beginPath();g.moveTo(F(.28+o*.5),F(.12));g.lineTo(F(.4+o*.5),F(.12));g.lineTo(F(.72+o*.5),F(1));g.lineTo(F(.56+o*.5),F(1));g.fill()}}
    else if(k.style==='sashL')poly(g,F,k.b,[[.40,0],[.475,0],[.685,1.01],[.575,1.01]]);
    else if(k.style==='sequinL'){let q=9;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let j=0;j<62;j++)for(let i=0;i<80;i++){g.globalAlpha=.35+.65*r();g.fillStyle=[k.b,'#ffffff',k.a,k.c][Math.floor(r()*4)];g.beginPath();g.ellipse((i+(j%2)*.5)/80*w,(j+.5)/62*h,2.7,3.6,0,0,7);g.fill()}g.globalAlpha=1}
    else if(k.style==='blazer'){col(k.b,0,0,1,1);g.fillStyle='#ffffff';g.beginPath();g.moveTo(F(.44),0);g.lineTo(F(.56),0);g.lineTo(F(.505),F(.55));g.lineTo(F(.495),F(.55));g.fill();g.fillStyle=k.t;g.beginPath();g.moveTo(F(.49),F(.05));g.lineTo(F(.51),F(.05));g.lineTo(F(.514),F(.4));g.lineTo(F(.5),F(.48));g.lineTo(F(.486),F(.4));g.fill();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=3;g.beginPath();g.moveTo(F(.44),0);g.lineTo(F(.495),F(.56));g.lineTo(F(.495),h);g.moveTo(F(.56),0);g.lineTo(F(.505),F(.56));g.stroke();g.fillStyle='#ffd76a';for(const y of[.62,.74,.86]){g.beginPath();g.arc(F(.51),F(y),6,0,7);g.fill()}}
    else if(k.style==='loud'||k.style==='loudL'){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,C3=[k.b,k.c,k.t],fl=(x,y,q,col,mid)=>{g.save();g.translate(x,y);g.rotate(r()*6);g.fillStyle=col;for(let i=0;i<5;i++){g.rotate(1.2566);g.beginPath();g.ellipse(0,-q*.62,q*.42,q*.6,0,0,7);g.fill()}g.fillStyle=mid;g.beginPath();g.arc(0,0,q*.26,0,7);g.fill();g.restore()},leaf=(x,y,q)=>{g.save();g.translate(x,y);g.rotate(r()*6);g.fillStyle=k.leaf||k.t;for(let i=-2;i<3;i++){g.beginPath();g.ellipse(i*q*.3,0,q*.13,q*.75,i*.5,0,7);g.fill()}g.restore()};
      for(let i=0;i<30;i++)leaf(r()*w,r()*h,30+r()*16);for(let i=0;i<30;i++){const x=(i%6+.5+(Math.floor(i/6)%2)*.5)/6*w+(r()-.5)*24,y=(Math.floor(i/6)+.5)/5*h+(r()-.5)*26,q=30+r()*13,cc=C3[i%2];for(const o of[-w,0,w])fl(x+o,y,q,cc,C3[(i+1)%2])}
      if(k.style==='loudL'){g.strokeStyle='rgba(20,20,50,.28)';g.lineWidth=4;g.beginPath();g.moveTo(F(.5),0);g.lineTo(F(.5),h);g.stroke();g.fillStyle='#fff';for(const y of[.32,.48,.64,.80]){g.beginPath();g.arc(F(.505),F(y),7,0,7);g.fill()}}else{      g.fillStyle=k.skinV||'#c98357';g.beginPath();g.moveTo(F(.425),0);g.lineTo(F(.575),0);g.lineTo(F(.5),F(.4));g.fill();g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<26;i++){g.fillRect(F(.47+r()*.06),F(.05+r()*.2),2,9)}
      g.fillStyle=k.a;g.strokeStyle='rgba(20,20,50,.35)';g.lineWidth=4;for(const q of[-1,1]){g.beginPath();g.moveTo(F(.5+q*.07),0);g.lineTo(F(.5+q*.15),0);g.lineTo(F(.5+q*.14),F(.17));g.lineTo(F(.5+q*.045),F(.2));g.closePath();g.fill();g.stroke()}g.beginPath();g.moveTo(F(.5),F(.4));g.lineTo(F(.5),h);g.stroke();g.fillStyle='#fff';for(const y of[.5,.66,.82]){g.beginPath();g.arc(F(.505),F(y),8,0,7);g.fill()}}}
    else if(k.style==='plaid'){g.globalAlpha=.42;for(let i=0;i<8;i++){col(k.b,i/8+.02,0,.055,1);col(k.b,0,i/8+.02,1,.055)}g.globalAlpha=.75;for(let i=0;i<8;i++){col('#ffd76a',i/8+.095,0,.008,1);col('#ffd76a',0,i/8+.095,1,.008)}g.globalAlpha=1}
    else if(k.style==='disco'){g.lineCap='butt';for(let i=0;i<8;i++)for(const[o,c,q]of[[0,k.b,.034],[.036,k.c,.026],[.064,'#ff4f9a',.02]]){g.strokeStyle=c;g.lineWidth=F(q);g.beginPath();for(let j=0;j<=24;j++){const y=j/24,x=i/8+o+.035*Math.sin(y*11);j?g.lineTo(F(x),F(y)):g.moveTo(F(x),F(y))}g.stroke()}g.fillStyle=k.skinV||'#7a4c32';g.beginPath();g.moveTo(F(.42),0);g.lineTo(F(.58),0);g.lineTo(F(.5),F(.46));g.fill();g.fillStyle='#ffcc33';for(let i=0;i<9;i++){const u=i/8*2-1;g.beginPath();g.arc(F(.5+u*.055),F(.28-.2*u*u),7,0,7);g.fill()}g.beginPath();g.arc(F(.5),F(.31),15,0,7);g.fill()}
    else if(k.style==='apron'){g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<60;i++){g.beginPath();g.arc((i%10+.5*(Math.floor(i/10)%2))/10*w,(Math.floor(i/10)+.5)/6*h,7,0,7);g.fill()}g.fillStyle=k.b;g.beginPath();g.roundRect(F(.36),F(.2),F(.28),F(.9),26);g.fill();for(const q of[-1,1]){g.save();g.translate(F(.5+q*.115),0);col(k.b,-.5/w*w*0-.013,0,.026,.3);g.restore()}g.fillStyle='#e8475f';g.save();g.translate(F(.5),F(.52));g.scale(1.15,1.15);g.beginPath();g.moveTo(0,34);g.bezierCurveTo(-58,-8,-34,-46,0,-18);g.bezierCurveTo(34,-46,58,-8,0,34);g.fill();g.restore()}
    else if(PRINT[k.style])PRINT[k.style](g,w,h,k,F,col);
    else if(k.style==='bar'){col(k.b,0,.36,1,.13);col(k.t,0,.345,1,.018);col(k.t,0,.487,1,.018)}
    else{col(k.b,.22,.1,.045,1);col(k.b,.735,.1,.045,1)}
    if(k.style!=='loud'&&k.style!=='loudL'&&!k.nocollar)col(k.t,0,0,1,.045);if(!k.nohem)col(k.style==='loud'||k.style==='loudL'?k.a:k.t,0,.965,1,.035);
    if(k.n){g.font=`400 ${F(.34)}px "Passion One","Arial Black",sans-serif`;g.textAlign='center';for(const x of[0,1]){g.save();g.translate(F(x),F(.66));g.scale(.62,1);g.lineWidth=12;g.strokeStyle=k.a;g.strokeText(k.num||'1',0,0);g.fillStyle=k.n;g.fillText(k.num||'1',0,0);g.restore()}}
    g.fillStyle=grd;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h-4,4,4)});t.flipY=true;t.wrapS=T.RepeatWrapping;
  return shirtTex[key]=soft(new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.82}));
}
/* ---------- arms and legs: four bending tubes in one mesh ---------- */
const SEG=11,LEG=.465,LIFT=.13,THIN=.87;
const armSpec=(k,c,m)=>{if(k.bare){const sk=c.skin,f=c.fem?.86:1,w=k.band||k.t,q=m>1.3?1:0,d=.074*f*(q?1.18*Math.sqrt(m):1);return[[0,.002,sk],[.008,d*.5,sk],[.035,d*.86,sk],[.09,d*1.02,sk],[.16,d,sk],[.23,d*.88,sk],[.31,(q?.082:.062)*m*f,sk],[.37,(q?.086:.059)*m*f,sk],[.43,(q?.074:.056)*m*f,sk],[.50,.052*f*(q?1.15:1),sk],[.57,.058*m*f,sk],[.63,(q?.070:.058)*m*f,sk],[.70,(q?.060:.053)*m*f,sk],[.78,.047*f*(q?1.15:1),sk],[.83,.041*f,sk],[.831,.05*f,w],[.92,.05*f,w],[.921,.04*f,sk],[.96,.04*f,sk],[1,.04*f,sk]].slice(0,20)}const s=k.sl||k.a,t=k.t,sk=c.skin,w=k.band||k.t,f=c.fem?.86:1;return[[0,.002,s],[.006,.034,s],[.022,.058,s],[.05,.077*(c.fem?.93:1),s],[.12,.094*(c.fem?.88:1),s],[.26,.09,s],[.345,.096,s],[.346,.097,t],[.385,.098,t],[.386,.066*f,mixc(sk,'#5a2418',.3)],[.4,.058*m*f,sk],[.46,.056*m*f,sk],[.52,.05*f,sk],[.6,.057*m*f,sk],[.7,.053*m*f,sk],[.83,.041*f,sk],[.831,.05*f,w],[.92,.05*f,w],[.921,.04*f,sk],[1,.04*f,sk]]};
const legSpec=(k,c,m)=>{if(k.skirt)return[[0,.08,c.skin],[.1,.098*m,c.skin],[.3,.092*m,c.skin],[.46,.074*m,c.skin],[.53,.068,c.skin],[.6,.074*m,c.skin],[.68,.074*m,c.skin],[.78,.06,c.skin],[.8,.058,c.skin],[.801,.066,k.sock||'#fff'],[.86,.062,k.sock||'#fff'],[.95,.057,k.sock||'#fff'],[1,.053,k.sock||'#fff']];const s=k.short||k.t,sk=c.skin,f=c.fem?.92:1,K=k.sock||'#fff',B=k.sockBand||k.t;if(k.high)return[[0,.09,s],[.06,.125,s],[.2,.13,s],[.34,.135,s],[.35,.137,k.trim||s],[.37,.137,k.trim||s],[.371,.1,mixc(sk,'#5a2418',.35)],[.385,.084*m*f,sk],[.46,.072*m*f,sk],[.53,.069*f,sk],[.555,.072*f,sk],[.556,.083*f,B],[.585,.086*f,B],[.586,.086*f,K],[.6,.087*f,K],[.601,.087*f,B],[.625,.087*f,B],[.626,.087*f,K],[.7,.083*f,K],[.8,.067*f,K],[.93,.06*f,K],[1,.055*f,K]];return[[0,.09,s],[.06,.125,s],[.2,.13,s],[.38,.137,s],[.39,.139,k.trim||s],[.41,.139,k.trim||s],[.411,.1,mixc(sk,'#5a2418',.35)],[.425,.088*m*f,sk],[.48,.076*m*f,sk],[.53,.07*f,sk],[.6,.08*m*f,sk],[.68,.082*m*f,sk],[.78,.063*f,sk],[.8,.06*f,sk],[.801,.068*f,k.sock||'#fff'],[.86,.064*f,k.sock||'#fff'],[.95,.058*f,k.sock||'#fff'],[1,.054*f,k.sock||'#fff']]};
const trousers=(k,c)=>{const s=k.short||k.t;if(k.flare)return[[0,.09,s],[.06,.122,s],[.2,.118,s],[.4,.098,s],[.5,.086,s],[.62,.082,s],[.75,.098,s],[.88,.13,s],[.965,.158,s],[.97,.150,k.trim||s],[.975,.05,'#222'],[.98,.05,'#222'],[.985,.05,'#222'],[.988,.05,'#222'],[.99,.05,'#222'],[.992,.05,'#222'],[.995,.05,'#222'],[1,.05,'#222']];if(k.cargo)return[[0,.09,s],[.06,.135,s],[.2,.145,s],[.4,.135,s],[.5,.128,s],[.65,.126,s],[.78,.122,s],[.86,.115,s],[.93,.085,s],[.95,.075,k.trim||s],[.97,.072,k.trim||s],[.971,.05,'#222'],[.98,.05,'#222'],[.985,.05,'#222'],[.99,.05,'#222'],[.993,.05,'#222'],[.996,.05,'#222'],[1,.05,'#222']];return[[0,.09,s],[.06,.125,s],[.2,.125,s],[.4,.11,s],[.5,.1,s],[.65,.096,s],[.8,.088,s],[.95,.086,s],[.97,.084,s],[.971,.05,'#222'],[.98,.05,'#222'],[.985,.05,'#222'],[.988,.05,'#222'],[.99,.05,'#222'],[.992,.05,'#222'],[.995,.05,'#222'],[.998,.05,'#222'],[1,.05,'#222']]};
const longSleeve=(k,c)=>{const s=k.sl||k.b;return[[0,.06,s],[.03,.09,s],[.12,.094,s],[.26,.085,s],[.4,.075,s],[.5,.07,s],[.6,.068,s],[.7,.064,s],[.8,.06,s],[.9,.058,s],[.92,.058,s],[.921,.05,'#fff'],[.945,.05,'#fff'],[.946,.04,c.skin],[.95,.04,c.skin],[.96,.04,c.skin],[.98,.04,c.skin],[1,.04,c.skin]]};
class Limbs{
  constructor(specs){this.sp=specs;let n=0;for(const s of specs)n+=s.length*(SEG+1);const P=this.p=new Float32Array(n*3),N=this.n=new Float32Array(n*3),K=new Float32Array(n*3),U=new Float32Array(n*2).fill(.002),I=[];let b=0,q=0;
    for(const s of specs){for(let i=0;i<s.length;i++){const c=s[i][2].isColor?s[i][2]:C(s[i][2]);for(let j=0;j<=SEG;j++){K[q*3]=c.r;K[q*3+1]=c.g;K[q*3+2]=c.b;q++}}for(let i=0;i<s.length-1;i++)for(let j=0;j<SEG;j++){const a=b+i*(SEG+1)+j,d=a+SEG+1;I.push(a,d,a+1,a+1,d,d+1)}b+=s.length*(SEG+1)}
    const g=this.g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I)}
  set(i,A,E,H,hint){                             // A shoulder, E elbow, H hand
    let o=0;for(let q=0;q<i;q++)o+=this.sp[q].length*(SEG+1);const s=this.sp[i],P=this.p,N=this.n,d1=_a.subVectors(E,A),l1=d1.length(),d2=_b.subVectors(H,E),l2=d2.length(),L=l1+l2,te=l1/L,w=.13;d1.divideScalar(l1||1);d2.divideScalar(l2||1);
    const ax=_c.crossVectors(d1,d2);if(ax.lengthSq()<1e-4)ax.crossVectors(d1,hint);if(ax.lengthSq()<1e-6)ax.set(1,0,0);ax.normalize();
    for(let r=0;r<s.length;r++){const t=s[r][0],tt=t<.5?t/.5*te:te+(t-.5)/.5*(1-te);let k=S((tt-(te-w))/(2*w));const tan=_d,pos=_e;
      if(k<=0){pos.copy(A).addScaledVector(d1,tt*L);tan.copy(d1)}else if(k>=1){pos.copy(H).addScaledVector(d2,-(1-tt)*L);tan.copy(d2)}
      else{const a=_f.copy(E).addScaledVector(d1,-w*L),b=_g.copy(E).addScaledVector(d2,w*L);pos.set(0,0,0).addScaledVector(a,(1-k)*(1-k)).addScaledVector(E,2*k*(1-k)).addScaledVector(b,k*k);tan.copy(d1).multiplyScalar(1-k).addScaledVector(d2,k).normalize()}
      const bx=_h.crossVectors(ax,tan).normalize(),rad=s[r][1]*THIN,dr=r<s.length-1?(s[r+1][1]*THIN-rad)/Math.max(.03,s[r+1][0]-t):0;
      for(let j=0;j<=SEG;j++){const a=j/SEG*6.28319,ca=Math.cos(a),sa=Math.sin(a),nx=ax.x*ca+bx.x*sa,ny=ax.y*ca+bx.y*sa,nz=ax.z*ca+bx.z*sa,m=o*3;P[m]=pos.x+nx*rad;P[m+1]=pos.y+ny*rad;P[m+2]=pos.z+nz*rad;const q=S(-dr*.6,-.7,.7);N[m]=nx+tan.x*q;N[m+1]=ny+tan.y*q;N[m+2]=nz+tan.z*q;o++}}
  }
  done(){this.g.attributes.position.needsUpdate=true;this.g.attributes.normal.needsUpdate=true}
}
const _a=v(),_b=v(),_c=v(),_d=v(),_e=v(),_f=v(),_g=v(),_h=v(),_i=v(),_j=v(),_k=v(),_m=new T.Matrix4,_q=new T.Quaternion;
function hand(c,open){const sk=c.skin,d=mixc(sk,'#8a3a2a',.2),L=[];           // fingers point +y, palm faces +z
  if(open){L.push(put(ball(.052,sk,14,10),0,.03,0,0,0,0,[.95,1.05,.55]));for(let i=0;i<4;i++)L.push(put(cap(.0165,.055-.008*Math.abs(i-1.3),sk),-.036+i*.024,.105-.007*Math.abs(i-1.4),0,.12,0,(1.4-i)*.07));L.push(put(cap(.0175,.035,sk),.058,.045,.012,0,0,-.75))}
  else{L.push(put(ball(.056,sk,16,12),0,.02,0,0,0,0,[1,1,.86]));for(let i=0;i<4;i++)L.push(put(cap(.0185,.03,i%2?sk:mixc(sk,'#8a3a2a',.06)),-.004,-.022+i*.0285,.043,0,0,1.5+.06*(i-1.5)));L.push(put(cap(.02,.032,d),-.03,.05,.05,.3,0,.9))}
  return join(L)}
function shoe(k,small){const a=k.shoe||'#ffffff',b=k.t,L=[];
  L.push(put(loft([[0,.052,.115,0,.03,2.6,'#ffffff'],[.03,.06,.128,0,.032,2.6,'#ffffff'],[.034,.056,.124,0,.032,2.6,a],[.07,.053,.108,0,.02,2.4,a],[.1,.048,.07,0,-.02,2.2,a],[.135,.048,.054,0,-.045,2,a],[.137,.04,.045,0,-.045,2,b]],20,4),0,-.075,0));
  for(const s of[-1,1])L.push(put(cap(.008,.05,b),s*.055,-.015,.01,0,0,s*.35));
  return join(L)}
// two pieces, so it can fold when somebody has had enough
const BREAK=.115;
function racketGrip(col){return join([put(cap(.021,.2,'#1b1d2b'),0,.03,0),put(ball(.027,'#1b1d2b',10,8),0,-.085,0,0,0,0,[1,.6,1])])}
function racketHead(col,accent){const L=[],hoop=new T.TorusGeometry(.155,.0165,9,40),up=(g,...a)=>L.push(put(g,...a));up(flatUV(paint(hoop,(x,y)=>y>.05?C(accent):C(col))),0,.5-BREAK,0,0,0,0,[1,1.22,1]);for(const s of[-1,1])up(cap(.0115,.17,col),s*.044,.235-BREAK,0,0,0,-s*.38);up(cap(.011,.1,col),0,.332-BREAK,0,0,0,Math.PI/2);return join(L)}
// strings that have let go
const sprung=()=>join(Array.from({length:7},(_,i)=>{const a=i*.9+.4,r=.15,c=[];for(let k=0;k<=9;k++){const u=k/9,q=r*(1-u*.75);c.push(new T.Vector3(Math.cos(a+u*1.4)*q,.5-BREAK+Math.sin(a+u*1.4)*q*1.2,Math.sin(u*7+i)*.055*u+.05*u))}return flatUV(paint(new T.TubeGeometry(new T.CatmullRomCurve3(c),14,.0045,5),'#fdfdf2'))}));
const strings=()=>{const g=new T.CircleGeometry(.152,30);return put(g,0,.5-BREAK,0,0,0,0,[1,1.22,1])};
/* ---------- key poses ---------- */
const BASE={px:0,py:.79,pz:0,hyaw:0,lean:.2,roll:0,tw:0,R:[-.25,.86,.36],L:[.1,.98,.42],rd:[.72,.5,.32],rn:[.2,0,1],fR:[-.27,.0,.03],fL:[.27,0,.03],hy:0,hp:0,open:0,two:0};
const K=(t,o)=>({t,...BASE,...o});
const POSE={
 knees:K(0,{py:.62,lean:.85,R:[-.24,.62,.24],L:[.24,.62,.24],fR:[-.28,0,.02],fL:[.28,0,.02],hp:-.72,open:1}),
 out:K(0,{py:.82,lean:.05,R:[-.94,1.5,.05],L:[.26,.72,.02],hy:.5,open:1}),outL:K(0,{py:.82,lean:.05,L:[.94,1.5,.05],R:[-.26,.72,.02],hy:-.5,open:1}),
 safe:K(0,{py:.76,lean:.28,R:[-.36,.86,.5],L:[.36,.86,.5],open:1,flat:1}),
 behind:K(0,{py:.86,lean:0,R:[-.1,.9,-.2],L:[.1,.9,-.2],fR:[-.13,0,0],fL:[.13,0,0]}),
 sit:K(0,{py:.52,lean:.02,R:[-.2,.66,.42],L:[.2,.66,.42],fR:[-.15,.1,.5],fL:[.15,.1,.5]}),
 slump:K(0,{py:.72,lean:.68,R:[-.25,.68,.26],L:[.25,.68,.26],rd:[-.45,-.55,.45],hp:-.42,fR:[-.27,0,0],fL:[.27,0,0]}),
 stand:K(0,{py:.86,lean:.02,R:[-.32,.82,.06],L:[.32,.82,.06],rd:[-.15,-.95,.2],fR:[-.15,0,0],fL:[.15,0,0]})};
const NUM=['px','py','pz','hyaw','lean','roll','tw','hy','hp','open','two'],VEC=['R','L','rd','rn','fR','fL'];
const mixP=(a,b,t,o={})=>{for(const k of NUM)o[k]=lerp(a[k],b[k],t);for(const k of VEC)o[k]=[0,1,2].map(i=>lerp(a[k][i],b[k][i],t));o.flat=t>.5?b.flat:a.flat;return o};
/* ---------- the bits that stick out: hoods, bow ties, vests, belts ---------- */
function trims(k,c,W,w){
  const A=[],P=[],X=k.ex||{},tb=(Q,r,col,n=18)=>flatUV(paint(new T.TubeGeometry(new T.CatmullRomCurve3(Q.map(p=>new T.Vector3(...p))),n,r,7),col));
  if(X.hood){A.push(put(flatUV(paint(new T.TorusGeometry(.128,.058,10,26),X.hood)),0,.468,-.045,Math.PI/2-.42,0,0,[1.12,1,1]),put(ball(.13,X.hood,16,12),0,.38,-.155,0,0,0,[1.05,.95,.5]));for(const s of[-1,1])A.push(tb([[s*.05,.42,.105],[s*.055,.34,.15],[s*.05,.24,.158]],.008,'#ffffff'),ball(.013,'#ffffff',8,6).translate(s*.05,.235,.16))}
  if(X.bow){for(const s of[-1,1])A.push(put(flatUV(paint(new T.ConeGeometry(.042,.085,10),X.bow)),s*.045,.435,.108,0,0,s*Math.PI/2,[1,1,.55]));A.push(ball(.02,X.bow,8,6).translate(0,.435,.115))}
  if(X.roll)A.push(put(flatUV(paint(new T.TorusGeometry(.088,.034,10,24),X.roll)),0,.485,.002,Math.PI/2,0,0),put(flatUV(paint(new T.TorusGeometry(.084,.03,10,24),X.roll)),0,.515,.004,Math.PI/2,0,0));
  if(X.puffer){const[a,b]=X.puffer,L=[];for(let i=0;i<=20;i++){const y=lerp(-.13,.44,i/20),t=y<.1?.19*lerp(w,(w+W)/2,S((y+.14)/.24)):lerp(.19*(w+W)/2,.215*W,S((y-.1)/.26))*(y>.38?1-(y-.38)*2.2:1),z=(y<.1?.146:.158)*(y>.38?1-(y-.38)*2.6:1),q=.016+.018*Math.abs(Math.sin(i*Math.PI/4));L.push([y,t+q,z+q,0,.004,2.4,'#fff'])}const g=loft(L,40,1);A.push(paint(g,(x,y,z)=>mixc(a,'#000000',.34*Math.pow(1-Math.abs(Math.sin((y+.13)/.57*Math.PI*5)),3))));A.push(tb(L.filter((_,i)=>i%2===0&&i<19).map(q=>[0,q[0],q[2]+.006]),.009,b||'#d9dde8',30));A.push(put(flatUV(paint(new T.TorusGeometry(.112,.04,9,24),b||a)),0,.462,-.012,Math.PI/2-.12,0,0,[1.1,1,1]))}
  if(X.lanyard){const n0=A.length,dz=X.puffer?.045:0;A.push(tb([[-.07,.44,.085],[-.05,.32,.165],[0,.17,.172],[.05,.32,.165],[.07,.44,.085]],.008,X.lanyard),put(paint(new T.BoxGeometry(.105,.13,.012),'#ffffff'),0,.10,.166,.04),put(paint(new T.BoxGeometry(.105,.036,.014),X.lanyard),0,.147,.166,.04),ball(.022,'#c98357',8,6).translate(-.022,.098,.174));for(const q of A.slice(n0))q.translate(0,0,dz);A.forEach(flatIf)}
  if(X.belt){const[a,b]=X.belt;A.push(loft([[-.03,.178*w+.018,.142*w+.018,0,0,2.3,a],[-.028,.178*w+.024,.142*w+.024,0,0,2.3,a],[.022,.174*w+.024,.138*w+.024,0,0,2.3,a],[.024,.174*w+.016,.138*w+.016,0,0,2.3,a]],30,1),put(flatUV(paint(new T.BoxGeometry(.075,.075,.02),b)),0,-.004,.142*w+.028))}
  if(X.collar)A.push(put(loft([[0,.118,.105,0,0,2,X.collar],[.045,.15,.132,0,-.012,2,X.collar],[.05,.142,.124,0,-.012,2,X.collar],[.01,.105,.09,0,0,2,X.collar]],26,2),0,.445,-.01));
  if(X.pads)for(const s of[-1,1])for(let i=0;i<5;i++)A.push(put(flatUV(paint(new T.ConeGeometry(.018,.06,7),'#e6eaf4')),s*(.13+.026*i)*W,.475-.014*i-.006*i*i*.5,-.01+.02*(i%2),0,0,-s*(.25+.16*i)));
  if(X.fanny){P.push(put(ball(.09,X.fanny,16,12),0,.05,.155,0,0,0,[1.35,.8,.6]),put(paint(new T.BoxGeometry(.15,.01,.01),'#ffffff'),0,.075,.208));P.forEach(flatIf);P.push(loft([[.03,.186*w,.146*w,0,0,2.3,X.fanny],[.065,.183*w,.144*w,0,0,2.3,X.fanny]],26,1))}
  if(X.scarf)A.push(put(flatUV(paint(new T.TorusGeometry(.098,.04,10,24),X.scarf)),0,.475,.0,Math.PI/2,0,0),put(loft([[0,.045,.018,0,0,2.4,X.scarf],[-.28,.06,.016,0,.0,2.4,X.scarf]].reverse(),12,3),.05,.45,.135,-.12,0,.08));
  if(X.boa)for(let i=0;i<54;i++){const u=i/53*2-1,a=u*2.5;A.push(put(ball(.050+.012*Math.sin(i*2.7),i%2?X.boa:mixc(X.boa,'#ffffff',.25),9,7),Math.sin(a)*.15*W+(Math.abs(u)>.8?Math.sign(u)*.02:0),.46-Math.max(0,Math.abs(u)-.55)*1.05,Math.cos(a)*-.12+.0+Math.max(0,Math.abs(u)-.55)*.30))}
  if(X.gem)A.push(tb([[-.075,.44,.075],[-.05,.35,.150],[0,.29,.168],[.05,.35,.150],[.075,.44,.075]],.006,'#f2c14e'),ball(.022,X.gem,10,8).translate(0,.275,.172));
  return{chest:A,pel:P}}
const flatIf=g=>{if(!g.userData.f){flatUV(g);g.userData.f=1}};
/* ---------- what a player does once the ball is dead ----------
   u is seconds since it began. Laid over whatever his legs are doing, drawn facing the way his hips face. hp and hy are where he looks, down and to the side */
export const ACTS={
 let:u=>({len:1.1,py:.86,lean:.05,R:[-.44,1.30,-.02],rd:[-.12,.97,-.22],rn:[.9,.1,.3],L:[.42,1.16,.16],open:1}),                                  // pulls the racket out of the way and lets it go
 call:u=>({len:1.15,py:.90,lean:.0,R:[-.31,.86,.08],rd:[-.12,-.74,.66],rn:[.9,.1,.2],L:[.27,1.70+.02*Math.sin(u*9),.16],open:0}),                 // one finger up: it's out
 fist:u=>{const q=Math.max(0,Math.sin(u*13))*(1-sm(.5,.8,u));return{len:1.2,py:.83-.035*q,lean:.20+.05*q,tw:.10,R:[-.32,.92,.16],rd:[-.2,.35,.9],rn:[.9,.1,.2],L:[.24,1.10+.13*q,.36],open:0,hp:.05}},
 twirl:u=>{const a=u*11;return{len:1.6,py:.91,lean:.05,R:[-.27,1.00,.34],rd:[.62*Math.sin(a),.72,.62*Math.cos(a)],rn:[Math.cos(a),.1,-Math.sin(a)],L:[.31,.86,.06],open:0}},
 slump:u=>({len:2.4,py:.86,lean:.30,R:[-.26,.80,.18],rd:[-.10,-.84,.52],rn:[.9,.1,.2],L:[.27,.80,.18],open:1,hp:.55,hy:0}),
 strings:u=>({len:2.4,py:.90,lean:.10,R:[-.10,1.06,.34],rd:[.30,.93,.14],rn:[.12,-.18,.97],L:[.10+.02*Math.sin(u*12),1.34,.40],open:1,hp:.42,hy:.05}),             // blames the strings
 sky:u=>({len:1.5,py:.90,lean:-.13,R:[-.42,.98,.20],rd:[-.30,-.62,.72],rn:[.9,.1,.2],L:[.42,1.00,.22],open:1,hp:-.55,hy:0}),
 knees:u=>({len:2.4,py:.755+.012*Math.sin(u*7),lean:.80,R:[-.22,.70,.30],rd:[-.30,-.45,.84],rn:[.9,.1,.2],L:[.22,.70,.30],open:1,hp:-.18,hy:0})};     // hands on his knees, out of breath
/* ---------- the rig ---------- */
const HOP=[-.13,.15],g0=(a,b,c,s)=>S(((a[0]-b[0])*s+(a[2]-b[2])*c)/.4,-1,1);
export class Person{
  constructor(c,kit,o={}){
    this.c=c;this.hero=!!o.hero;this.root=new T.Group;this.root.matrixAutoUpdate=true;this.root.rotation.order='YXZ';const m=c.build??1,W=c.shoulder??1,w=c.waist??1,fem=c.fem;this.sx=.182*W;
    const add=(g,mat,p=this.root)=>{const x=new T.Mesh(g,o.mat||mat);x.castShadow=!o.mat;x.receiveShadow=!o.mat&&this.hero;x.frustumCulled=false;p.add(x);return x};
    this.chest=new T.Group;this.pel=new T.Group;this.head=new T.Group;this.root.add(this.chest,this.pel);this.chest.add(this.head);
    const km=kitMat(kit),body=loft([[-.14,.178*w,.14*w,0,0,2.3],[-.02,.17*w,.132*w,0,0,2.3],[.1,.18*w,.138*w,0,.004,2.3],[.24,.205*W,.15*(m*.5+.5),0,.01,2.4],[.36,.215*W,.148,0,0,2.4],[.44,.185*W,.122,0,-.006,2.2],[.485,.11,.092,0,0,2],[.498,.082,.08,0,.004,2]],c.lo?20:30,c.lo?3:5,true);
    if(fem)paint(body,'#fff');const neck=put(loft([[0,.074*(m*.5+.5),.076,0,0,2,mixc(c.skin,'#5a2418',.16)],[.08,.064*(m*.5+.5),.068,0,.006,2,c.skin],[.2,.066*(m*.5+.5),.07,0,.01,2,c.skin]],16,3),0,.455,-.004);
    paint(body,'#ffffff');const pc=[];if(m>1.3){const kc=kit.style==='tank'||kit.style==='leo'?null:kit.a;for(const s of[-1,1]){if(kc)pc.push(put(ball(.115,kc,18,12),s*.095*W,.29,.105,0,s*.2,0,[1,.72,.55]));pc.push(put(ball(.085,c.skin,14,10),s*.115*W,.455,-.02,0,0,s*-.55,[1.35,.62,.8]))}}
    add(join([body,neck,...pc]),km,this.chest);const ex=trims(kit,c,W,w);if(ex.chest.length)add(join(ex.chest),MAT.shoe,this.chest);if(ex.pel.length)add(join(ex.pel),MAT.shoe,this.pel);
    const s=kit.skirtCol||kit.short||kit.t,pelG=kit.skirtCol?loft([[.13,.166*w,.13*w,0,0,2.3,s],[.02,.196*w,.16,0,0,2.3,s],[-.13,.255,.215,0,0,2.3,s],[-.32,.312,.27,0,0,2.3,s],[-.324,.312,.27,0,0,2.3,kit.trim],[-.345,.308,.266,0,0,2.3,kit.trim],[-.32,.25,.21,0,0,2,mixc(s,'#000000',.4)],[-.25,.02,.02,0,0,2,mixc(s,'#000000',.4)]].reverse(),30,4):kit.skirt?loft([[.13,.158*w,.122*w,0,0,2.2,s],[.02,.196*(w*.5+.5),.155*(w*.5+.5),0,0,2.2,s],[-.12,.275*(w*.5+.5),.235,0,0,2.1,s],[-.25,.335*(w*.5+.5),.29,0,0,2,s],[-.254,.337*(w*.5+.5),.292,0,0,2,kit.trim||kit.b],[-.285,.335*(w*.5+.5),.29,0,0,2,kit.trim||kit.b],[-.24,.2,.17,0,0,2,s],[-.2,.02,.02,0,0,2,s]].reverse(),30,4):loft([[.13,.165*w,.13*w,0,0,2.3,s],[.03,.182*w,.142,0,0,2.3,s],[-.08,.19,.148,0,0,2.2,s],[-.15,.15,.12,0,0,2,s],[-.18,.03,.05,0,0,2,s]],24,4);add(pelG,MAT.skin,this.pel);
    this.limbs=new Limbs([kit.long?longSleeve(kit,c):armSpec(kit,c,m),kit.long?longSleeve(kit,c):armSpec(kit,c,m),kit.trouser?trousers(kit,c):legSpec(kit,c,Math.min(m,1.28)),kit.trouser?trousers(kit,c):legSpec(kit,c,Math.min(m,1.28))]);add(this.limbs.g,MAT.skin);
    const hs=.92+.12*(m-1);this.hs=(fem?.88:1)*hs*1.05;
    this.hR=add(hand(c,!o.racket),MAT.skin);this.hL=add(hand(c,true),MAT.skin);this.hLf=this.hero?add(hand(c,false),MAT.skin):null;this.hRo=null;
    const sg=shoe(kit);this.sR=add(sg,MAT.shoe);this.sL=add(sg,MAT.shoe);
    if(o.racket){this.rk=new T.Group;this.rkT=new T.Group;this.rkT.position.y=BREAK;this.rk.add(this.rkT);add(racketGrip(),MAT.frame,this.rk);add(racketHead(kit.racket||kit.t,kit.racket2||'#ffffff'),MAT.frame,this.rkT);const st=add(strings(),MAT.string,this.rkT);st.castShadow=false;st.renderOrder=2;this.rkS=st;if(o.hero){this.rkL=add(sprung(),MAT.frame,this.rkT);this.rkL.visible=false}this.root.add(this.rk)}
    const hg=this.head,sc=c.head??.92;hg.scale.setScalar(sc);
    if(this.hero){const f=face(c);add(join(f.base),MAT.skin,hg);this.eyes=[];this.lids=[];this.brows=[];for(const s of[-1,1]){const p=new T.Group;p.position.set(s*EYE.x,EYE.y,EYE.z);hg.add(p);const e=add(eyeGeo(c.eye||'#4a86c5'),MAT.eye,p);const gl=add(ball(.0105,'#ffffff',8,6),MAT.eye,p);gl.position.set(.019,.024,EYE.r*.88);const gl2=add(ball(.005,'#ffffff',6,5),MAT.eye,p);gl2.position.set(-.017,-.018,EYE.r*.93);gl.castShadow=gl2.castShadow=e.castShadow=false;const l=add(f.lid(),MAT.skin,p);l.castShadow=false;this.eyes.push(e);this.lids.push(l);const q=f.bp(s),b=add(f.brow(),MAT.skin,hg);b.position.copy(q);b.scale.x=s;b.castShadow=false;this.brows.push(b);b.userData={y:q.y,s}}
      this.mouth={};for(const k in f.mouths){const m=add(join(f.mouths[k]()),MAT.eye,hg);m.castShadow=false;m.visible=false;this.mouth[k]=m}this.mood('smile')}
    else add(fullHead(c,o.mood||'smile'),MAT.skin,hg);
    if(this.hero){                               // sunglasses, for the photo shoot
      const G=[],k='#0b0e1c';for(const s of[-1,1]){G.push(put(ball(.071,k,18,12),s*(EYE.x+.004),EYE.y-.006,EYE.z+.052,0,s*.20,s*.05,[1.12,.86,.42]));G.push(put(cap(.0075,.17,'#d8a92e'),s*(EYE.x+.118),EYE.y+.020,EYE.z-.045,Math.PI/2-.03,0,s*.16))}G.push(put(cap(.0085,.045,'#d8a92e'),0,EYE.y+.018,EYE.z+.088,0,0,Math.PI/2));
      this.shades=add(join(G),MAT.shade,hg);this.shades.visible=!!c.cool}
    if(c.chain){                                 // gold chain, free to swing
      const g=new T.Group,gold='#ffc93a',L=[],N=34;for(let i=0;i<=N;i++){const t=i/N*2-1,a=Math.abs(t),x=t*.118,y=-.235*(1-Math.pow(a,1.9)),z=.128+.075*(1-a*a);L.push(put(ball(.0125,gold,8,6),x,y,z))}
      L.push(put(flatUV(paint(new T.CylinderGeometry(.05,.05,.016,22),gold)),0,-.292,.21,Math.PI/2),put(flatUV(paint(new T.TorusGeometry(.05,.009,8,22),'#ffe07a')),0,-.292,.212),put(ball(.026,'#fff0a8',12,8),0,-.292,.222,0,0,0,[1,1,.4]));
      g.position.set(0,.475,-.01);this.chest.add(g);const x=new T.Mesh(join(L),MAT.gold);x.castShadow=!o.mat;x.frustumCulled=false;g.add(x);if(o.mat)g.visible=false;this.chain={g,x:0,z:0,vx:0,vz:0,t:0,tw:0,ln:0}}
    this.J={};if(this.hero&&c.life&&LIFE[c.life])this.life=new Life(this,LIFE[c.life],kit);
  }
  mood(k){if(!this.hero||this.m===k)return;this.m=k;if(this.life)return;for(const q in this.mouth)this.mouth[q].visible=q===k}
  // o: pose, swing, stroke, side(+1 screen right for the local frame is handled by caller), prep, run, dir, ph, hop, lookX, lookY, t, hand:'fh'|'bh'
  pose(o){
    const t=o.t||0,run=S(o.run||0),ph=o.ph||0,br=Math.sin(t*2.2)*.008;let P;
    if(o.pose&&o.pose!=='ready'&&POSE[o.pose])P=mixP(POSE[o.pose],POSE[o.pose],0);
    else if(o.pose==='emote'){P=mixP(BASE,BASE,0);const q=o.em.P;for(const k in q)if(q[k]!==undefined)P[k]=q[k];P.fy=q.fy||0;P.rkf=o.em.rk}
    else if(o.pose==='joy'){const a=Math.sin(t*9),h=o.hop||0,mv=o.move||0;P=mixP(BASE,BASE,0);Object.assign(P,{py:.84,lean:-.12,tw:.12*a,hp:-.22,fR:[-.2,0,0],fL:[.2,0,0]});if(mv===1){P.R=[-.36,1.95+.07*a,.12];P.rd=[-.12,.95,.1];P.L=[.34,1.95-.07*a,.12]}else{P.R=[-.4,1.72+.1*a,.18];P.rd=[-.25,.9,.2];P.L=[.3,1.34+.13*Math.max(0,Math.sin(t*11)),.4];P.lean=.06;P.hp=-.1}P.py+=h*.0}
    else if(o.pose==='strut'||o.pose==='proud'){    // Chip: twirls the moustache, and marches when he's won
      const w=o.pose==='strut',a=t*7,s1=Math.sin(a),q=t*8;P=mixP(BASE,BASE,0);Object.assign(P,{py:.87+(w?Math.abs(s1)*.035:Math.sin(t*2)*.006),lean:-.14,tw:w?.16*s1:.12,hp:-.12,roll:w?.05*s1:.03,L:[.262+.012*Math.cos(t*13),1.6+.014*Math.sin(t*13),.25],open:1,fR:w?[-.13,Math.max(0,s1)*.36,.05+Math.max(0,s1)*.16]:[-.16,0,0],fL:w?[.13,Math.max(0,-s1)*.36,.05+Math.max(0,-s1)*.16]:[.2,0,.1],R:w?[-.42,1.74,.14]:[-.36,.9,.1],rd:w?[.55*Math.sin(q),.8,.55*Math.cos(q)]:[-.3,-.9,.3]});P.fy=0}
    else if(o.pose==='tantrum'){                     // Chip: stamps his feet and yells at the sky
      const a=t*13,s1=Math.sin(a);P=mixP(BASE,BASE,0);Object.assign(P,{py:.8+Math.abs(s1)*.03,lean:-.06,tw:.22*s1,roll:.06*s1,hp:-.42,R:[-.36,.98+.17*s1,.26],L:[.36,.98-.17*s1,.26],rd:[-.35,-.5+.3*s1,.8],fR:[-.2,Math.max(0,s1)*.24,.02],fL:[.2,Math.max(0,-s1)*.24,.02]});P.fy=0}
    else if(o.pose==='flex'){                        // Lobbo: arms out to the crowd, then the muscles
      const u=(t*.62)%1,k=sm(.42,.52,u)*(1-sm(.94,1,u)),b=Math.sin(t*9)*.025;P=mixP(BASE,BASE,0);const m=(a,c)=>a.map((v,i)=>lerp(v,c[i],k));Object.assign(P,{py:.84,lean:lerp(-.16,.02,k),tw:lerp(.0,.12*Math.sin(t*3),k),hp:lerp(-.2,-.02,k),R:m([-.9,1.42+b,.12],[-.5,1.62+b,.1]),L:m([.9,1.42+b,.12],[.5,1.62+b,.1]),rd:m([-.75,.6,.1],[-.1,.95,-.15]),open:k<.5?1:0,fR:[-.27,0,0],fL:[.27,0,.02]});P.fy=0}
    else if(o.pose==='hips'){P=mixP(BASE,BASE,0);Object.assign(P,{py:.85+Math.sin(t*2)*.006,lean:-.08,tw:-.1,hp:-.05,R:[-.31,.92,.13],L:[.31,.92,.13],rd:[-.45,-.8,.4],fR:[-.25,0,0],fL:[.25,0,.06]});P.fy=0}
    else if(o.pose==='despair'){                     // Lobbo: hands on his head, can't believe it
      const s1=Math.sin(t*2.6);P=mixP(BASE,BASE,0);Object.assign(P,{py:.72+.02*Math.sin(t*5.2),lean:.06,tw:.16*s1,roll:.13*s1,hp:-.16,R:[-.25,1.73,.06],L:[.25,1.73,.06],rd:[-.5,.55,-.6],open:1,fR:[-.28,0,0],fL:[.28,0,.02]});P.fy=0}
    else if(o.pose==='roar'){const a=Math.sin(t*10);P=mixP(BASE,BASE,0);Object.assign(P,{py:.72,lean:.1,tw:.35,hp:-.2,L:[.3,1.3+.05*a,.44],R:[-.46,.95,.12],rd:[-.4,-.2,.8],fR:[-.32,0,-.12],fL:[.3,0,.18]})}
    else if(o.pose==='reach'){const k=o.reach??1,f=o.fall||0;P=mixP(BASE,BASE,0);const s=o.hand==='bh'?1:-1;Object.assign(P,{py:lerp(.7,.52,k)-f*.3,px:s*lerp(.05,.34,k)+s*f*.2,roll:-s*lerp(.1,.72,k)-s*f*.5,lean:.22,tw:s===1?.5:-.2,R:[s*lerp(.5,1.02,k)+s*f*.15,lerp(1,.82,k)-f*.45,lerp(.4,.3,k)],rd:[s*.96,lerp(.2,-.05,k)-f*.1,.12],rn:[0,0,1],L:[-s*lerp(.3,.34,k),lerp(1.2,1.1,k)-f*.2,-.12],fR:s<0?[-lerp(.35,.86,k),0,.08]:[-lerp(.3,.5,k),.03+f*.2,-.25],fL:s<0?[lerp(.3,.5,k),.03+f*.2,-.25]:[lerp(.35,.86,k),0,.08],hy:-s*-.3,hp:0});if(s===1){P.L=[-.42,1.15-f*.2,-.12]}}
    else{
      P=mixP(BASE,BASE,0);P.py+=br;P.R[1]+=br;P.L[1]+=br;
      const sway=Math.sin(t*3.1)*.03*(1-run);P.px=sway;if(o.bounceY!=null){P.L=[.3,Math.max(.5,o.bounceY+.02),.44];P.lean=.34;P.open=1;P.R=[-.3,.84,.2];P.rd=[-.2,-.5,.8];P.hp=.25}
    }
    // running
    if(run>.02&&!(o.pose&&o.pose!=='ready')){
      const d=o.dir||0,yaw=d?(run>.35?d*1.12:d*.25):0,A=.44*run,c=Math.cos(yaw),s=Math.sin(yaw),shuf=run<=.35;
      const foot=(q,sd)=>{const z=Math.cos(q)*A,y=Math.max(0,Math.sin(q))*.34*run+.0;if(shuf)return[sd*.24+d*Math.cos(q)*.16,y*.7,.03];return[z*s+sd*.09*c,y,z*c-sd*.09*s]};
      P.fR=foot(ph,-1);P.fL=foot(ph+Math.PI,1);P.fpR=shuf?0:Math.sin(ph)<0?0:.7*run*Math.max(0,-Math.cos(ph))+.0;P.fpL=shuf?0:Math.sin(ph+Math.PI)<0?0:.7*run*Math.max(0,-Math.cos(ph+Math.PI));P.fy=shuf?0:yaw;
      P.py=.8-.04*run+Math.abs(Math.sin(ph))*.07*run;P.hyaw=yaw*.85;P.tw=yaw*.45+Math.sin(ph)*.12*run;P.lean=.2+.16*run*(d||shuf?.6:1);P.roll=-d*.1*run;P.hy=-yaw*.4;
      const sw=Math.sin(ph+1.4)*.2*run;P.R=[-.34*c+sw*s,1.05+.06*sw,.18+sw*c+.1];P.L=[.34*c-sw*s,1.08-.06*sw,.2-sw*c+.1];P.rd=[-.25+.4*s,.85,.35];
    }
    this.apply(P,o);
  }
  // change of plan: carry the old position over and let it melt away, so nothing ever snaps
  blend(P,o){
    const N=['px','py','pz','hyaw','lean','roll','tw','two','open','grip','hy','hp'],V=['R','L','rd','rn','fA','fB'],q=this.mx??={key:null,te:9,off:null,cur:null},key=o.key??o.pose??'ready';
    if(P.hy==null)P.hy=0;if(P.hp==null)P.hp=0;const get=(P,k)=>P[k]||0;
    if(o.fresh||!q.cur){q.key=key;q.off=null;q.te=9}
    else if(key!==q.key){q.key=key;q.te=0;q.off={};for(const k of N)q.off[k]=get(q.cur,k)-get(P,k);for(const k of V)q.off[k]=q.cur[k].map((v,i)=>v-P[k][i]);if(!P.direct!==!q.dir)q.off.hy=q.off.hp=0}
    q.dir=P.direct;
    if(q.off){q.te+=o.dt||0;const L=o.melt||.2,w=q.te>=L?0:1-(u=>u*u*u*(u*(u*6-15)+10))(q.te/L);if(w<=0)q.off=null;else{P={...P};for(const k of N)P[k]=get(P,k)+q.off[k]*w;for(const k of V)P[k]=P[k].map((v,i)=>v+q.off[k][i]*w)}}
    q.cur=P;return P;
  }
  // a player during a point. o: plan (footwork), tau (time on it), st [{id,f}] strokes near now, ball, fix (last touch so the strings meet the ball)
  play(o){
    const pl=o.plan,tau=o.tau,t=o.t||0,r=this.root,yaw=r.rotation.y,cy=Math.cos(-yaw),sy=Math.sin(-yaw),sc=r.scale,rot=(x,y,z)=>[x*cy+z*sy,y,-x*sy+z*cy],loc=(x,y,h)=>{const q=rot(x-r.position.x,h,y-r.position.z);return[q[0]/sc.x,q[1]/sc.y,q[2]/sc.z]};
    const V=pl.vel(tau),a=pl.acc(tau);{                 // a body has weight: it can't change how hard it leans from one frame to the next
      const q=this.sway??={v:null,a:[0,0],py:0,tau:0},d=Math.min(.05,Math.abs(tau-q.tau)||0);if(o.fresh||!q.v||q.pl!==pl&&Math.hypot(q.v[0]-V[0],q.v[1]-V[1])>6){q.v=[...V];q.a=[...a];q.py=0}else{const kv=1-Math.exp(-(q.pl===pl?d:o.dt||.016)/.045),ka=1-Math.exp(-(q.pl===pl?d:o.dt||.016)/.085);for(let i=0;i<2;i++){q.v[i]+=(V[i]-q.v[i])*kv;q.a[i]+=(a[i]-q.a[i])*ka;V[i]=q.v[i];a[i]=q.a[i]}}q.d=q.pl===pl?d:o.dt||.016;q.pl=pl;q.tau=tau}
    const vl=rot(V[0]/sc.x,0,V[1]/sc.x),al=rot(a[0]/sc.x,0,a[1]/sc.x),sp=Math.hypot(vl[0],vl[2]),run=sm(1.0,2.6,sp),ly=pl.turn(tau),FR=pl.foot('R',tau),FL=pl.foot('L',tau),fr=loc(FR.x,FR.y,FR.h),fl=loc(FL.x,FL.y,FL.h);
    // waiting, or on the move
    const c=Math.cos(ly),s=Math.sin(ly),g=S(((fr[0]-fl[0])*s+(fr[2]-fl[2])*c)/.55,-1,1)*run,bob=(1-run)*(1-S(sp)),W=(x,y,z,k=.85)=>{const cc=Math.cos(ly*k),ss=Math.sin(ly*k);return[x*cc+z*ss,y,-x*ss+z*cc]},mid=[(fr[0]+fl[0])/2,(fr[2]+fl[2])/2];
    let P={abs:1,direct:1,px:lerp(mid[0]*.35,0,run)+Math.sin(t*2.3)*.022*bob,pz:lerp(mid[1]*.35,0,run)+.02,py:lerp(.805,.865,run)+.020*Math.abs(Math.sin(t*4.4))*bob,hyaw:ly,tw:ly*.62-g*.20,lean:.25+.07*run+S(al[2]*.024,-.14,.15),roll:S(-al[0]*.030,-.20,.20),two:1-S(run*1.8),grip:.24,open:0,
      R:W(lerp(-.17,-.31,run),lerp(.99,1.05,run)+.012*Math.sin(t*4.4)*bob+.05*Math.abs(g),lerp(.44,.24,run)-.27*g),L:W(.29,1.06+.06*Math.abs(g),.24+.30*g),rd:W(lerp(.50,-.05,run),.72,lerp(.40,.50,run)),rn:W(.35,-.35,.87)};
    if(o.idle==='dribble'){const h=(o.bz??.6);Object.assign(P,{hyaw:-.75,tw:-.55,lean:.36,py:.87,two:0,open:1,R:[-.34,.96,.10],rd:[-.18,-.42,.89],rn:[.9,.2,.2],L:[.24,S(h,.72,1.02),.50]})}
    // never flat-footed: between shots he's up on his toes, shifting from one foot to the other
    const toes=(1-S((sp-.35)/.6))*(1-S(o.rx||0))*(o.idle||o.st?.some(q=>q.f>-.7&&q.f<.6)?0:1)*(o.hop!=null&&o.hop>-.4&&o.hop<.45?0:1);{const q=this.sway;q.toes=o.fresh||q.toes==null?toes:q.toes+(toes-q.toes)*(1-Math.exp(-(o.dt||.016)/.10));if(q.toes>.02){const a=Math.sin(t*8.4)*q.toes;for(const[F,L,k]of[[FR,fr,a],[FL,fl,-a]])if(F.h<.01&&k>0){L[1]+=.042*k;F.pitch=Math.max(F.pitch,.50*k);F.w=Math.min(F.w,1-k)}P.px+=.035*a;P.roll-=.022*a;P.py+=.016*Math.abs(a)}}
    // walking it off between shots: up tall, arms loose, racket hanging
    const rx=S(o.rx||0);if(rx>.01){const a=S(sp/.9)*g0(fr,fl,c,s)*.9,X={py:.915,lean:.05,tw:ly*.9-a*.13,roll:0,two:0,open:1,R:W(-.31,.86+.03*Math.abs(a),.07-.20*a,1),L:W(.32,.86+.03*Math.abs(a),.07+.20*a,1),rd:W(-.12,-.62,.78,1),rn:W(.95,.1,.2,1)};for(const n of['py','lean','tw','roll','two','open'])P[n]=lerp(P[n],X[n],rx);for(const n of['R','L','rd','rn'])P[n]=P[n].map((x,i)=>lerp(x,X[n][i],rx))}
    // the split step: both feet leave the ground as the other player hits, and he lands wide with his knees soft. hop is seconds from that hit
    let rise=0;if(o.hop!=null){const h=o.hop,u=(h-HOP[0])/(HOP[1]-HOP[0]),k=o.hopk??1;if(u>0&&u<1){rise=.16*k*4*u*(1-u);P.py+=rise*1.04;P.R[1]+=rise*1.5;P.L[1]+=rise*1.5}else if(u<=0)P.py-=.065*k*Math.sin(Math.PI*S(u*1.1+1));if(h>HOP[1]){const q=(h-HOP[1])/.34;P.py-=.105*k*Math.sin(Math.PI*Math.pow(S(q),.62));P.lean+=.07*k*Math.sin(Math.PI*S(q))}
      if(rise)for(const[F,L]of[[FR,fr],[FL,fl]]){L[1]+=rise;F.w=0;F.pitch=Math.max(F.pitch,.42*Math.min(1,rise/.05))}}
    // leaning one way before the ball is hit: weight over, shoulders tipped, racket already going there
    {const q=this.sway,lx=(o.leanX||0)*(1-S((run-.4)*1.5));q.lx=o.fresh||q.lx==null?lx:q.lx+(lx-q.lx)*(1-Math.exp(-(o.dt||.016)/.09));if(Math.abs(q.lx)<.002)q.lx=0}const lx=this.sway.lx;
    if(lx){const k=lx,u=Math.abs(k),sd=Math.sign(k);P.px+=.17*k;P.roll-=.36*k;P.tw+=.42*k;P.hyaw+=.22*k;P.py-=.05*u;P.R=P.R.map((x,i)=>x+[.24*k,-.02*u,.02*u][i]);P.L=P.L.map((x,i)=>x+[.24*k,-.02*u,.02*u][i]);P.rd=P.rd.map((x,i)=>lerp(x,[sd*.85,.45,.3][i],u*.75))}
    if(this.life){const q=P.rd;P.rn=[q[2],-.15,-q[0]];P.gb=2.6;P.ct=0;P.L0=P.L}
    let act=0,hold=null;
    for(const q of o.st||[]){
      const Z=STROKE[q.id];if(!Z)continue;const f=q.f,w=sm(Z.in[0],Z.in[1],f)*(1-sm(Z.out[0],Z.out[1],f));if(w<=0)continue;act=Math.max(act,w);
      const Q=stroke(q.id,f,this.sx),p0=Math.min(Z.R[0][0],Z.L[0][0]),wl=sm(p0-.2,p0+.1,f)*(1-sm(Z.out[0]-.05,Z.out[1]-.1,f)),mix=(n,k)=>{P[n]=lerp(P[n],Q[n],k)};
      for(const n of['tw','lean','roll','two','open','grip'])mix(n,w);for(const n of['py','px','pz'])mix(n,wl);
      const h=lerp(P.hyaw,Q.hyaw,wl);P.hyaw=S(h,P.tw-1.2,P.tw+1.2);
      if(this.life){const g=GRIP[q.id];P.gb=lerp(P.gb,g.b,w);P.ct=Math.max(P.ct,w*Math.exp(-Math.pow(f/.055,2)))}for(const n of['R','L','rd','rn'])P[n]=P[n].map((x,i)=>lerp(x,Q[n][i],w));if(this.life)P.L0=P.L;
      const fix=q.fix||(q===o.st[0]?o.fix:null);if(fix){const d=rot(fix[0],fix[1],fix[2]).map((x,i)=>x/(i===1?sc.y:sc.x)),k=Math.exp(-Math.pow(f/(f<0?.085:.07),2)),kb=sm(-.42,-.08,f)*(1-sm(.05,.4,f));P.px+=S(d[0],-.5,.5)*.3*kb;P.pz+=S(d[2],-.5,.5)*.3*kb;const dy=S(d[1],-.6,.5);P.py+=dy*(dy<0?.38:.12)*kb;P.lean+=(dy<0?-dy*.35:0)*kb+S(d[2],0,.5)*.35*kb;const aim=P.R.map((x,i)=>x+P.rd[i]*.56+d[i]*k),tip=P.rd[1]+S(d[1],-.8,.5)*.85*k,n=Math.hypot(P.rd[0],tip,P.rd[2])||1;P.rd=[P.rd[0]/n,tip/n,P.rd[2]/n];P.R=aim.map((x,i)=>x-P.rd[i]*.56)}
      if(f>-.02&&f<.13&&o.touch)hold=o.touch;
    }
    if(o.watch&&o.ball){const q=rot(o.ball.x-r.position.x,0,o.ball.z-r.position.z),a=Math.atan2(q[0],q[2]),d=S(Math.atan2(Math.sin(a-P.tw),Math.cos(a-P.tw)),-1.25,1.25);P.tw+=d*.55*o.watch;P.hyaw+=d*.22*o.watch}
    let look=null;for(const q of o.acts||[]){const A=ACTS[q.k]?.(q.u);if(!A)continue;const len=q.len||A.len,w=sm(0,q.in||.26,q.u)*(1-sm(len-.28,len,q.u))*(1-act*.9);if(w<=0)continue;for(const n of['py','lean','two','open'])P[n]=lerp(P[n],A[n]??(n==='two'?0:P[n]),w);P.tw=lerp(P.tw,ly+(A.tw||0),w);P.roll=lerp(P.roll,0,w);for(const n of['R','L','rd','rn'])if(A[n]){const X=W(...A[n],1);P[n]=P[n].map((x,i)=>lerp(x,X[i],w))}if(A.hp!=null)look=[A.hy||0,A.hp,w]}
    if(this.life&&(rx>.01||o.acts?.length))P.L0=P.L;
    if(this.life)for(const q of o.st||[])if((q.id==='serve'||q.id==='smash')&&Math.abs(q.f)<.3)P.py-=.105*Math.exp(-Math.pow(q.f/(q.f<0?.075:.10),2));   // longer arms reach the same ball from a little lower
    // hips can only be as high as the planted legs allow. Heels come up before a leg over-stretches
    const hipAt=sd=>{const cc=Math.cos(P.hyaw),ss=Math.sin(P.hyaw);return[P.px+sd*.095*cc,P.py-.05,P.pz-sd*.095*ss]},LM=.925;
    const py0=P.py;for(const[F,L,sd]of[[FR,fr,-1],[FL,fl,1]])if(F.w>0){const h=hipAt(sd),d=Math.hypot(h[0]-L[0],h[2]-L[2]),top=.085+.10+Math.sqrt(Math.max(.05,LM*LM-d*d))+.05;P.py=Math.min(P.py,Math.max(.56,lerp(P.py,top,F.w*(1-.7*S((d-.62)/.4)))))}
    {const q=this.sway,dn=py0-P.py;q.py=o.fresh?dn:q.py+(dn-q.py)*(1-Math.exp(-q.d/.04));P.py=py0-q.py}
    const ank=(F,L,sd)=>{const h=hipAt(sd),y=F.yaw-yaw;let p=F.pitch,A;for(let i=0;i<12;i++){const f=.13*(1-Math.cos(p)),up=.085*Math.cos(p)+.13*Math.sin(Math.max(0,p));A=[L[0]+Math.sin(y)*f,L[1]+up,L[2]+Math.cos(y)*f];if(F.w<.5||p>.85||Math.hypot(h[0]-A[0],h[1]-A[1],h[2]-A[2])<LM)break;p+=.08}return[...A,Math.atan2(Math.sin(y),Math.cos(y)),p]};
    P.fA=ank(FR,fr,-1);P.fB=ank(FL,fl,1);
    // eyes on the ball. The head keeps still on the contact point through the hit
    const tg=hold||o.gaze||o.ball;if(tg){const q=rot(tg.x-r.position.x,tg.y,tg.z-r.position.z),hx=P.px+Math.sin(P.tw)*.05,d=[q[0]/sc.x-hx,q[1]/sc.y-(P.py+.98),q[2]/sc.z-P.pz];let[x,y,z]=d;const c1=Math.cos(-P.tw),s1=Math.sin(-P.tw);[x,z]=[x*c1+z*s1,-x*s1+z*c1];const c2=Math.cos(-P.lean),s2=Math.sin(-P.lean);[y,z]=[y*c2-z*s2,y*s2+z*c2];
      const ty=Math.atan2(x,Math.max(z,-.4)),tp=-Math.atan2(y,Math.hypot(x,z)),e=this.eye??={y:0,p:0,vy:0,vp:0},gy=lerp(S(ty,-1.42,1.42),look?look[0]:0,look?look[2]:0),gp=lerp(S(tp,-.95,.75),look?look[1]-P.lean*.4:0,look?look[2]:0);if(o.fresh){e.y=gy;e.p=gp;e.vy=e.vp=0}else{const W=26,n=3,h=Math.min(.05,o.dt||.016)/n;for(let i=0;i<n;i++){e.vy+=((gy-e.y)*W*W-2*W*e.vy)*h;e.y+=e.vy*h;e.vp+=((gp-e.p)*W*W-2*W*e.vp)*h;e.p+=e.vp*h}}P.hy=e.y;P.hp=e.p;o.gazeX=S(ty-e.y,-.4,.4)}
    this.act=act;this.apply(P,o);
  }
  apply(P,o){
    if(this.shades)this.shades.visible=!!(o.em?.shades||this.c.cool&&!o.em?.bare);
    if(this.rkL){const e=o.em,b=e?.bend||0;this.rkT.rotation.set(b*.35,0,-b);const w=e?.broke?1:0;this.rkT.scale.set(1+.14*w,1-.12*w,1);this.rkS.visible=!w;this.rkL.visible=!!w}
    if(!P.abs){const l=o.pose==='sit'?0:LIFT,h=(o.hop||0)*.32,fy=P.fy??P.hyaw*.5;P={...P,abs:1,py:P.py+l+.02+h,R:[P.R[0],P.R[1]+l+h,P.R[2]],L:[P.L[0],P.L[1]+l+h,P.L[2]],fA:[P.fR[0],P.fR[1]+.085+h,P.fR[2],fy-.22,P.fpR||(P.fR[1]>.08?.5:0)],fB:[P.fL[0],P.fL[1]+.085+h,P.fL[2],fy+.22,P.fpL||(P.fL[1]>.08?.5:0)],grip:.11}}
    if(this.hero)P=this.blend(P,o);
    if(this.life)P={...P,hp:P.hp>0?P.hp:P.hp*.78};const J=this.J,c=this.c,ck=this.chest,pl=this.pel,hop=0,lift=LIFT;
    pl.position.set(P.px,P.py,P.pz);pl.rotation.set(P.lean*.35,P.hyaw,P.roll*.6,'YXZ');
    ck.position.set(P.px+Math.sin(P.tw)*P.lean*.05,P.py+.11,P.pz+P.lean*.03);ck.rotation.set(P.lean,P.tw,P.roll,'YXZ');
    this.head.position.set(0,.752,.018);const lx=P.direct?P.hy:S((P.hy||0)+(o.lookX||0),-1.15,1.15),ly=P.direct?P.hp:S((P.hp||0)+(o.lookY||0)-P.lean*.75*(o.pose==='slump'?-.2:1),-1.1,.8);this.head.rotation.set(ly,lx,(o.tilt||0)-P.roll*.6,'YXZ');
    ck.updateMatrix();pl.updateMatrix();
    if(this.chain){                              // hangs straight down when he leans, and lags when he turns
      const q=this.chain,d=S((o.t||0)-q.t,0,.05),wv=d>0?(P.tw-q.tw)/d:0,lv=d>0?(P.lean-q.ln)/d:0;q.t=o.t||0;q.tw=P.tw;q.ln=P.lean;
      if(d>0){const tx=Math.max(0,P.lean*.9)+S(Math.abs(wv)*.05,0,.5),tz=-P.roll+S(-wv*.09,-.9,.9);q.vx+=((tx-q.x)*95-q.vx*5-S(lv,-14,14)*2.4)*d;q.vz+=((tz-q.z)*70-q.vz*4.2)*d;q.x=S(q.x+q.vx*d,-.03,1.15);if(q.x<=-.03&&q.vx<0)q.vx*=-.35;q.z=S(q.z+q.vz*d,-.85,.85)}else{q.x=Math.max(0,P.lean*.9);q.z=-P.roll}
      q.g.rotation.set(-q.x,0,q.z)}
    const sx=this.sx,R=_i.set(...P.R),L=_j.set(...P.L);R.y+=hop;L.y+=hop;
    if(P.two>.01){const q=_k.set(...P.rd).normalize();L.lerp(_a.copy(R).addScaledVector(q,P.grip||.11),P.two)}
    const G=this.life?.rig;if(G){L.set(...P.L);this.life.solve(this,P,o,R,L);return}
    const sR=v(-sx,.4,-.004).applyMatrix4(ck.matrix),sL=v(sx,.4,-.004).applyMatrix4(ck.matrix),hR=v(-.095,-.05,0).applyMatrix4(pl.matrix),hL=v(.095,-.05,0).applyMatrix4(pl.matrix);
    const ik=(A,H,l1,l2,hint)=>{const d=v().subVectors(H,A);let l=d.length();const mx=(l1+l2)*1.16;if(l>mx){H.copy(A).addScaledVector(d,mx/l);l=mx}const st=Math.max(1,l/(l1+l2)*1.004);l1*=st;l2*=st;d.normalize();const a=S((l1*l1-l2*l2+l*l)/(2*l),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-a*a)),n=hint.clone().addScaledVector(d,-hint.dot(d)).normalize();return v().copy(A).addScaledVector(d,a).addScaledVector(n,h)};
    const up=H=>Math.max(S((H.y-1.35-lift)/.5),P.el||0);const cy=Math.cos(P.tw),sy=Math.sin(P.tw),wh=(x,y,z)=>v(x*cy+z*sy,y,-x*sy+z*cy);
    const eR=ik(sR,R,.3,.29,wh(-.75,lerp(-.75,.15,up(R)),lerp(-.45,-.5,up(R)))),eL=ik(sL,L,.3,.29,wh(.75,lerp(-.75,.1,up(L)),lerp(-.45,-.4,up(L))));
    const aR=v(P.fA[0],P.fA[1],P.fA[2]),aL=v(P.fB[0],P.fB[1],P.fB[2]),kh=(y,sd)=>v(Math.sin(y)+sd*.1*Math.cos(y),.12,Math.cos(y)-sd*.1*Math.sin(y));
    const kR=ik(hR,aR,LEG,LEG,kh(lerp(P.hyaw,P.fA[3],.6),-1)),kL=ik(hL,aL,LEG,LEG,kh(lerp(P.hyaw,P.fB[3],.6),1));
    const X=this.limbs;X.set(0,sR,eR,R,_h.set(0,0,1));X.set(1,sL,eL,L,_h.set(0,0,1));X.set(2,hR,kR,aR,_h.set(1,0,0));X.set(3,hL,kL,aL,_h.set(1,0,0));X.done();
    const ft=(m,p,y,pt,s)=>{m.position.copy(p);m.rotation.set(pt||0,y,0,'YXZ');m.scale.setScalar(this.c.fem?.98:1.1)};ft(this.sR,aR,P.fA[3],P.fA[4],-1);ft(this.sL,aL,P.fB[3],P.fB[4],1);
    // hands and racket
    const basis=(m,y,z)=>{const Y=_a.copy(y).normalize(),X2=_b.crossVectors(Y,z).normalize(),Z=_c.crossVectors(X2,Y);_m.makeBasis(X2,Y,Z);m.quaternion.setFromRotationMatrix(_m)};
    const rd=v(...P.rd).normalize(),rn=v(...P.rn),fa=v().subVectors(R,eR).normalize(),fb=v().subVectors(L,eL).normalize(),hs=this.hs;
    if(this.rk&&P.rkf){const q=P.rkf;basis(this.rk,v(...q.d),v(...q.n));this.rk.position.set(...q.p);this.rk.scale.setScalar(1.12);this.hR.position.copy(R);basis(this.hR,fa,v(0,0,1).addScaledVector(fa,-.2))}
    else if(this.rk){basis(this.rk,rd,rn);this.rk.position.copy(R).addScaledVector(rd,.0);this.rk.scale.setScalar(o.rs||1.12);this.hR.position.copy(R);basis(this.hR,rd,v().copy(fa).multiplyScalar(1).addScaledVector(rn,.2));J.tip=v().copy(R).addScaledVector(rd,.5*1.12*1.0);J.rd=rd;J.rn=rn.normalize()}
    else{this.hR.position.copy(R).addScaledVector(fa,-.0);basis(this.hR,P.flat?v(0,0,1):fa,P.flat?v(0,-1,0):v(0,0,1).addScaledVector(fa,-.2))}
    this.hR.scale.setScalar(hs*(this.rk?1.12:1.18));
    const fist=(this.hLf&&(P.two>.5||P.open<.5));this.hL.visible=!fist;if(this.hLf)this.hLf.visible=!!fist;const hl=fist?this.hLf:this.hL;hl.position.copy(L);if(P.two>.5)basis(hl,rd,v().copy(fb));else if(P.flat)basis(hl,v(0,0,1),v(0,-1,0));else basis(hl,fb,v(0,0,1).addScaledVector(fb,-.2));hl.scale.set(-hs*1.12,hs*1.12,hs*1.12);
    J.R=R.clone();J.L=L.clone();J.fR=aR;J.fL=aL;
    if(this.hero){const bl=o.blink??((o.t??1)%3.7<.12?1:0),op=o.eyes??1;for(let i=0;i<2;i++){const s=i?1:-1;this.eyes[i].rotation.set(S(-(o.gazeY||0),-.35,.35),S(o.gazeX||0,-.45,.45),0);this.lids[i].rotation.set(lerp(-.62-.34*(op-1),1.0,Math.max(bl,S(1-op))),s*.12,0);const b=this.brows[i],br=o.brow||0;b.position.y=b.userData.y+.013*(op-1)+(o.browUp||0)*.022;b.rotation.set(0,s*.42,s*(br*.42+.1))}}
  }
  place(x,y,z,s,yaw){const w=s*(this.c.wide||1);this.root.position.set(x,y,z);this.root.scale.set(w,s*(this.c.tall||1),w);this.root.rotation.set(0,yaw,0);return this}
  world(p){return p.clone().applyMatrix4(this.root.matrixWorld)}
}
