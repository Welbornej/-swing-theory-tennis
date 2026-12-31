// The match: five pressure points, some returning and some serving. Every ball is one read and one choice.
const Match=(()=>{
const S=typeof module!=='undefined'?require('./sim.js'):Sim,Ph=typeof module!=='undefined'?require('./phys.js'):Phys,{clamp,HALF,WIDE}=S;
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,o)=>{let u=r();for(const k in o){if((u-=o[k])<0)return k}return Object.keys(o)[0]};
// The scouting report is the generator: what it prints is how often he really does it.
const OPP={name:'Lobbo Topspinelli',weakBH:1,
  serve:{wide:.5,T:.32,body:.18},after:{hunt:.4,hold:.42,net:.18},
  wide:{sprint:.45,drift:.35,burst:.2},mid:{hold:.5,lean:.5},
  hisWeak:{lean:.4,leanline:.3,hold:.3},yourWeak:{net:.6,back:.4},
  atNet:{cross:.36,line:.24,lob:.4},ret:{set:.34,wide:.24,T:.24,deep:.18}};
const POINTS=[
  {role:'return',court:'ad',you:[4,'40'],opp:[4,'30'],title:'Break point',stake:'Win it and you serve for the set.',won:'You break. 5-4, and you serve for the set.',lost:'He saves it. Back to deuce.',time:'day'},
  {role:'serve',court:'ad',you:[3,'40'],opp:[4,'AD'],title:'Break point against you',stake:'Lose it and he serves for the set.',won:'You save it. Back to deuce.',lost:'He breaks, and he serves for the set.',time:'late'},
  {role:'serve',court:'deuce',you:[4,'30'],opp:[5,'30'],title:'Serving to stay in the set',stake:'Two points from losing it.',won:'40-30, one point from 5-5.',lost:'30-40. Set point against you.',time:'gold'},
  {role:'serve',court:'ad',you:[5,'40'],opp:[4,'30'],title:'Set point',stake:'One point for the set.',won:'Game and set to you.',lost:'Deuce. He hangs on.',time:'dusk'},
  {role:'return',court:'deuce',you:[6,'5'],opp:[6,'5'],title:'Deciding tiebreak',stake:'Two points from the match.',won:'6-5. Match point to you.',lost:'5-6. Match point against you.',time:'night'}];
const step=(v,a,cap,dt)=>clamp(v+a*dt,-cap,cap);
// His path from his contact to yours. cross = side (+1/-1) your crosscourt goes to
function path(type,x0,y0,T,cross,bias=-.3){
  const dt=.02,P=[];let x=x0,v=0,y=y0;const home=.35*cross,to=x0>0?-1:1;
  for(let t=0;t<=T+1e-6;t+=dt){
    P.push([t,x,v,y]);let a=0,cap=6;
    if(type==='sprint'){if(t>.12){a=5.5*to;cap=3.9}}
    else if(type==='drift'){if(t>.15){a=3*to;cap=1.1}}
    else if(type==='scramble'){if(t>.34*T){a=8*to;cap=4.7}}      // way out of position: he gets his balance back, then runs for his life
    else if(type==='burst'){if(t>.15){a=3*to;cap=1}if(t>.5*T){a=7*to;cap=4.2}}
    else if(type==='hunt'){if(t>.25*T){a=4*cross;cap=1.2}}
    else if((type==='lean'||type==='leanline')&&t>.34*T){a=9*cross*(type==='lean'?1:-1);cap=1.6}
    else if(type!=='net'){const d=home-x,want=clamp(d*4.5,-4,4)*(t>T*.8?.5:1);a=clamp((want-v)/dt,-8,8)}
    else a=clamp((bias*cross-x)*7-v*3.2,-6,6);
    v=step(v,a,cap,dt);x+=v*dt;
    if(type==='net'&&t>.1)y=Math.max(4,y-5.2*dt);else y+=clamp(12.3-y,-3.2,2.6)*dt*(type==='hold'||type==='hunt'||type==='lean'||type==='leanline'?1:.4)*(y>12.7?TUNE.deep.back:1);
  }
  return P;
}
// The returner while you bounce the ball and toss it
function retPath(type,court,no,T=2){
  const w=court==='deuce'?-1:1,y0=no===1?13.7:12.6,at=t=>w*(-.55+(t+.55)*(HALF+y0)/(HALF+5.5)),P=[];let x=at(2.025),y=y0,v=0;
  for(let t=0;t<=T+1e-6;t+=.02){P.push([t,x,v,y]);const go=t>.5*T;
    if(go&&(type==='wide'||type==='T'))v=step(v,(type==='wide'?w:-w)*2.4,.62,.02);
    if(go&&type==='deep')y+=1.3*.02;if(go&&type==='step')y-=1*.02;x+=v*.02}
  return P;
}
const blank={weakBH:OPP.weakBH};
let MINE='chip',HISID='lobbo';const mePlay=id=>{MINE=id||'chip'};
/* The three places you can be in a point. Defending: stretched, get it back and buy time. Attacking: short or easy, step in and go for it. Everything else is a rally.
   Ace looks to attack sooner than anybody. Lobbo waits */
const phaseOf=k=>{if(k.why==='toss')return'neu';if(k.smash)return'att';if(k.volley)return k.d<.52?'att':'def';if(k.lobbed)return'def';if(k.why==='his')return k.d<.5?'att':'neu';if(k.d>TUNE.rally.defAt)return'def';const y=k.you[1];if((k.h??1)<.7&&y>10.2)return'neu';const a=MINE==='ace'?.36:MINE==='lobbo'?.16:TUNE.rally.attAt;return k.d<a&&(y<11.3||MINE==='ace'||k.d<.10)?'att':'neu'};
// a point is one of the five by number, or any {role, court, n} for a match
const PTS=i=>typeof i==='object'?i:POINTS[i],NO=i=>typeof i==='object'?i.n:i;
function start(seed,i,ratings,force){
  force??={};
  const p=PTS(i),r=rng(seed*7919+NO(i)*131+1);
  if(p.role==='serve')return toss(seed,i,1,ratings,force.type);
  const w=p.court==='ad'?-1:1,to=force.to||pick(r,OPP.serve),type=force.type||pick(r,OPP.after);
  const land={wide:[3.45*w,4.9],T:[.8*w,5.3],body:[1.9*w,5.3]}[to],bx={wide:4.35*w,T:1.2*w,body:2.2*w}[to];
  const wing=(p.court==='ad')===(to==='T')?'F':'B',T=.98,cross=bx<-.3?1:-1;
  return fix({...blank,n:1,pt:i,why:'serve',serve:to,seed,ratings,from:[-.55*w,11.9],land,T,move:type,path:path(type,-.55*w,11.4,T,cross,r()<.5?-.8:.7),
    you:[bx,12.7],youFrom:[3*w,13.1],wing,h:1.05,d:force.d??clamp({wide:.46,T:.36,body:.38}[to]+(r()-.5)*.1+TUF.d*.5,0,1)});
}
const fix=k=>{k.ph=phaseOf(k);return k};
function toss(seed,i,no,ratings,force){
  const p=PTS(i),r=rng(seed*6089+NO(i)*17+no*5),type=force||pick(r,no===2?{set:.3,wide:.2,T:.2,step:.3}:OPP.ret),w=p.court==='deuce'?-1:1;
  return{...blank,n:no===1?0:.5,pt:i,why:'toss',court:p.court,no,seed,ratings,move:type,T:2,path:retPath(type,p.court,no),you:[-w*.55,12.1],youFrom:[-w*.55,12.1],wing:'F',d:0,sv:false};
}
function state(k){const e=k.path.at(-1),e1=k.path.at(-6)||e;return{assist:1,re:k.his==='drop',vy:(e[3]-e1[3])/.1,court:k.court,no:k.no,sv:k.sv,volley:k.volley,smash:k.smash,bx:k.you[0],by:k.you[1],wing:k.wing,d:k.d,ox:e[1],ov:e[2],oy:e[3],oBH:1,h:k.h??1,ph:k.ph||'neu',sty:MINE,weakBH:k.weakBH,ratings:k.ratings}}
const aim=(k,x,y,spin='top',net=k.net)=>{const s=state(k);if(k.why==='toss')return S.aimServe(s,x,y,spin);return S.aim(s,clamp(x,-3.98,3.98),clamp(y,1.2,11.7),spin,net)};
/* ---------- timing: how wide the green zone is, and what your timing does to the ball ---------- */
const smo=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
function green(k,o){                         // seconds either side of the sweet spot
  let G=k.why==='toss'?(k.no===1?.125:.145):.17-.1*clamp(k.d/.85,0,1);if(k.volley||k.smash)G*=.95;
  if(o){G*=[.84,.92,1,1.08,1.15][(o.rate||3)-1];if(!o.serve)G*=1-.28*Math.max(smo(3,3.9,Math.abs(o.tx)),smo(10.3,11.5,o.ty));else G*=1-.2*Math.max(smo(3.5,4,Math.abs(o.tx)),smo(5.7,6.2,o.ty));if(o.kind==='drop')G*=.85}
  return{G,P:Math.max(.024,G*.3)};
}
function exec(x){                            // x: {e seconds early(-) or late(+), G, P, dir}
  if(x.auto)return{grade:'auto',f:1,net:1,add:0,weak:1,wadd:0,pow:1,sx:0,sy:0,frame:0};   // Chip times it himself. His help is already in the odds
  const q=Math.abs(x.e),a=q/x.G;if(q<=x.P)return{grade:'perfect',f:.18,net:.05,add:0,weak:.2,wadd:0,pow:1.05,sx:0,sy:0,frame:0};
  if(a<=1){const t=(q-x.P)/(x.G-x.P);return{grade:'good',f:.28+.27*t,net:.12+.33*t,add:0,weak:.35+.45*t,wadd:0,pow:1,sx:0,sy:0,frame:0}}
  const b=a-1;return{grade:x.e<0?'early':'late',f:Math.min(2,.7+1.2*b),net:1+2.5*b,add:Math.min(.3,.1*b),weak:1,wadd:.1+.3*b,pow:.94,sx:Math.min(1.7,.35+1.5*b)*(x.dir||1),sy:(x.e<0?.5:-.7)*Math.min(1.5,b),frame:a>1.3?Math.min(.7,(a-1.3)*.8):0};
}
// Best spot anywhere on his court. Yields as it goes so the game can spread the work over frames.
function*search(k,A=['top','slice','flat','power']){
  const sv=k.why==='toss',w=k.court==='deuce'?-1:1;let best=null;
  const tryIt=(x,y,p)=>{const o=aim(k,x,y,p);if(!best||o.win>best.win)best=o;return o};
  const X=sv?[.35,.7,1.2,1.8,2.4,3,3.5,3.8].map(v=>v*w):[-3.7,-3.2,-2.6,-1.8,-.9,0,.9,1.8,2.6,3.2,3.7],Y=sv?[4,4.8,5.4,5.9]:[1.8,2.6,4.2,5.4,6.6,8,9,9.9,10.7];
  for(const y of Y){for(const x of X)for(const p of A)tryIt(x,y,p);yield best}
  let st=.5;for(let r=0;r<4;r++){const b=best;for(const dx of[-1,0,1])for(const dy of[-1,0,1])if(dx||dy)tryIt(b.tx+dx*st*.7,b.ty+dy*st,b.spin);yield best;st*=.55}
  return best;
}
const best=(k,A)=>{const g=search(k,A);let r;do r=g.next();while(!r.done);return r.value};
const shape=(k,x,y,spin,net=k.net)=>S.shape(state(k),x,y,spin,net);
// how often a ball to here goes in with this spin
const odds=(k,x,y,spin)=>S.odds(state(k),x,y,spin,false);
const options=k=>k.why==='toss'?S.serveOptions(state(k)):S.options(state(k));
/* endings. cine says which close-up tells the story: the line, the net cord, the frame or the stretch */
const END={
  winner:(m,l)=>({won:true,call:'Winner!',cine:m<.62?{kind:'line',in:true,m,l,who:'you'}:{kind:'stretch',who:'opp'}}),
  ace:(m,l)=>({won:true,call:'Ace!',cine:m<.5?{kind:'line',in:true,m,l,who:'you'}:{kind:'stretch',who:'opp'}}),
  out:(m,l)=>({won:false,call:'Out!',cine:{kind:'line',in:false,m:Math.min(m,-.03),l,who:'you'}}),
  net:()=>({won:false,call:'Into the net',cine:{kind:'net',who:'you'}}),
  frame:()=>({won:false,call:'Off the frame',cine:{kind:'frame',who:'you'}}),
  df:(m,l)=>({won:false,call:'Double fault',cine:m==null?{kind:'net',who:'you'}:{kind:'line',in:false,m,l,who:'you'}}),
  oppNet:()=>({won:true,call:'He nets it',cine:{kind:'net',who:'opp'}}),
  oppFrame:()=>({won:true,call:'He frames it',cine:{kind:'frame',who:'opp'}}),
  oppOut:(m,l)=>({won:true,call:'He misses!',cine:{kind:'line',in:false,m,l,who:'opp'}}),
  hisWinner:(m,l)=>({won:false,call:'His winner',cine:{kind:'line',in:true,m,l,who:'opp'}}),
  passed:(m,l)=>({won:false,call:'He passes you',cine:m<.45?{kind:'line',in:true,m,l,who:'opp'}:{kind:'stretch',who:'you'}}),
  lobbed:(m,l)=>({won:false,call:'Lobbed',cine:{kind:'line',in:true,m,l,who:'opp'}})};
const end=(code,m,l)=>({end:code,...END[code](m,l)});
/* ---------- can he get there? A shot is only a winner if a player sprinting from where he really is can't reach it ---------- */
const LEGS={react:.2,a:8.5,v:6.1,reach:1.8};   // seconds to react, how fast he takes off, top speed, and how far a lunge with the racket covers
const runTime=(d,L=LEGS)=>{if(d<=0)return 0;const d1=L.v*L.v/(2*L.a);return d<d1?Math.sqrt(2*d/L.a):L.v/L.a+(d-d1)/L.v};
// how steep your drop shot leaves the strings. The better your touch, the flatter it is and the sooner it dies
const DROPEL=(k,o,weak)=>(k.volley||k.smash?.42:.46)+(3-(o.rate||3))*.02+(weak?.12:0);
// follows the real flight and finds the best place to meet it. slack is seconds to spare, negative means too late
function meetAt(P,from,L=LEGS,net=false,by=9.6){
  const b0=P.B[0]?.t??9,b1=P.B[1]?.t??b0+1.2,sg=Math.sign(from[1])||1;let best=null,first=null;
  for(let t=.24;t<Math.min(b1-.03,3.4);t+=.02){const p=P.at(t),y=p[1]*sg;if(y<.9||y>16.8||p[2]>2.7||p[2]<.12)continue;if(net?t>b0:t<b0+.06)continue;
    const d=Math.hypot(p[0]-from[0],p[1]-from[1])-L.reach,q={t,p,slack:t-L.react-runTime(d,L)};if(!best||q.slack>best.slack)best=q;
    if(q.slack>=.05&&(net||p[2]>(L.hit?.38:.75)&&p[2]<2.1)){const c=(net?Math.abs(y-Math.min(from[1]*sg,5.2)):Math.abs(y-clamp(by+3.3,5,13)))*.35+Math.abs(p[2]-(L.hit||1.4))*.5+Math.max(0,.3-q.slack)*2.5;if(!first||c<first.c)first={...q,c}}}
  return{best,at:first||best,slack:best?best.slack:-1};
}
/* ---------- where you go after you hit. You run there by yourself, and a swipe leans you one way ---------- */
const SEE=.24;
// halfway between the widest shots he has from where he is, which is where a real player recovers to
function drift(k,o,out){
  const hx=out.ix??0;if(k.volley||k.smash)return{id:'mid',s:0,x:clamp(.16*hx,-.7,.7),y:3.7};
  const x=k.why==='toss'?0:k.you[0],y=k.why==='toss'?12.4:k.you[1];
  if(o.kind==='drop')return out.slack<TUNE.drop.close?{id:'in',s:0,x:clamp(.3*hx,-1.4,1.4),y:clamp(y-3,5.2,9)}:{id:'mid',s:0,x:clamp(.12*hx,-.8,.8),y:clamp(y+1,10.8,12.4)};   // he'll barely get there: close in. He's there early: stay back, or he goes past you
  if(k.why!=='toss'&&(o.kind==='approach'||y<=(TUNE.rally.comeIn+(MINE==='chip'?1.3:0))&&k.ph!=='def'))return{id:'in',s:0,x:clamp(x*.25+.14*hx,-1.2,1.2),y:5.2};
  return{id:'mid',s:0,x:clamp(-.20*hx,-1.15,1.15),y:k.ph==='def'?13:12.4};
}
// dx, dy: which way you swiped, each -1 to 1, up is toward the net
function steer(k,o,out,dx,dy){
  const b=drift(k,o,out),up=k.volley||k.smash;let x=b.x+dx*(up?1.9:2.3),y=b.y;if(dy<-.45)y=up?2.7:5.2;else if(dy>.45)y=up?7.8:14.3;
  const side=Math.abs(dx)>.4?Math.sign(dx):0;return{id:dy<-.45?'in':dy>.45?'back':side?'side':'mid',s:side,x:clamp(x,-4.6,4.6),y};
}
// where you've got back to by the time he hits it
function backAt(k,o,out,pos){
  const net=k.volley||k.smash,B=[k.you[0]-(k.smash?.4:k.wing==='F'?1.25:-1.1),k.you[1]+.8],R=k.why==='toss'?[k.you[0]*.7,k.sv?8.6:12.55]:[B[0]*(k.you[1]<10.2||o.kind==='approach'?.7:.5),o.kind==='approach'?7.4:k.you[1]<10.2?Math.max(3.9,B[1]-3):Math.max(B[1],12.5)];if(pos){R[0]=pos.x;R[1]=pos.y}
  const T=Math.hypot((out.ix??0)-k.you[0],(out.iy??12.4)+k.you[1])/o.sp*1.22+(o.kind==='lob'?.55:o.kind==='drop'?.35:o.spin==='slice'?.12:0),d=Math.hypot(R[0]-B[0],R[1]-B[1]),u=clamp((T-(net||o.kind==='approach'?.12:.3))*(pos?.s?6/5.3:1)*TUNE.you.back*(1+TUNE.fast.legs*FAST)*(MINE==='lobbo'?1.08:1)*(LOCK===1?TUNE.lock.legs:1)/(d||1),0,1),e=u*u*(3-2*u);
  return[B[0]+(R[0]-B[0])*e,B[1]+(R[1]-B[1])*e];
}
const PAST={side:.6,base:1,service:.85,center:.5},wideOf=(out,x,y)=>{out.x=Math.abs(x)>WIDE?Math.sign(x)*Math.max(Math.abs(x),WIDE+PAST.side):x;out.y=y>HALF?Math.max(y,HALF+PAST.base):y};
// FAST: how far up the ball speed is, 0 to 1 at 7.0
let MISS=.05,FAST=0,TUF=TUNE.lvl[0];const HIS={...LEGS},OPP0=JSON.parse(JSON.stringify(OPP));
const STYLE={lobbo:{},hana:{mid:{hold:.86,lean:.14},wide:{sprint:.30,drift:.52,burst:.18},hisWeak:{hold:.62,lean:.24,leanline:.14}},dasi:{mid:{hold:.55,lean:.45},wide:{sprint:.44,drift:.20,burst:.36}},nova:{wide:{sprint:.32,drift:.24,burst:.44},mid:{hold:.32,lean:.68},hisWeak:{lean:.45,leanline:.35,hold:.2}},ace:{after:{hunt:.5,hold:.25,net:.25},wide:{sprint:.56,drift:.14,burst:.3},mid:{hold:.68,lean:.32}},chip:{after:{hunt:.28,hold:.2,net:.52},yourWeak:{net:.88,back:.12},wide:{sprint:.5,drift:.3,burst:.2}}};
/* How each of them likes to play. att: how easy a ball has to be before he attacks it. err: how much he misses. def: how well he digs.
   ang, line, lob, slice, net: how much he likes each of those. v: extra pace */
const WAYS=TUNE.ways;
// how fast and how steady he is. un: how often a good shot of yours is too good. wit: how well he picks. d: how awkward his ball is for you
const TOUGH=TUNE.lvl;
const lerp=(a,b,t)=>a+(b-a)*t,Elo=typeof module!=='undefined'?require('./elo.js'):Rate;
// foe is his rating. Between two levels he's a blend of both
// In a match, the easiest rival is TUNE.soft: gentle, but he keeps the ball coming. The coach's own settings (level 0) sit balls up to teach one thing at a time, and points end too soon
// lock: somebody's locked in on this point. 1 is you: a steadier hand and quicker legs. 2 is him: he hardly misses, and he gets to more
// how big the players are drawn, 1 is full size. Smaller players cover less court, so everything opens up. d is how far below full size it is
let BIG=1;const Z=TUNE.size,less=()=>1-BIG,size=k=>{BIG=k;S.M.reach=1.69*(1-less()*Z.reach);S.M.netr=1.45*(1-less()*Z.reach);HIS.reach=1.8*(1-less()*Z.reach);S.M.tight=1-less()*Z.tight;S.M.open=less()*Z.open},sizeOf=r=>{if(!Z.on)return 1;const[a,b]=Z.at,t=clamp((r-a)/(b-a),0,1);return Z.from+(Z.to-Z.from)*t};
/* His drop shot, 1 to 5: his own (TUNE.ways), and a little more or less with how strong he is. touch: it says how good the shot is and how often he tries it.
   DK is for pacing. The game turns it up a little for every point without one and right down after one, so there's about one a match */
let DK=1;const touch=()=>clamp((WAYS[HISID]?.drop??3)+(TUF.touch||0),1,5),keen=v=>.45*3.6**((v-1)/4),pace=(n,since)=>TUNE.drop.once**n*(1+.12*Math.min(12,since));
// how many seconds you'd have to spare if he dropped it to x, y from where he is, with you at me
const spare=(hx,hy,x,y,me)=>{const y2=y+Math.max(.35,-.12+.145*hy),x2=x+(x-hx)*(y2-y)/(hy+y);return 1.24+.076*hy+.03*(y-2.2)-LEGS.react-runTime(Math.hypot(x2-me[0],me[1]-y2)-LEGS.reach,{...LEGS,v:TUNE.you.v})};
let LOCK=0;const HISLOCK=q=>{const L=TUNE.lock.his;return{...q,miss:q.miss*L.miss,un:q.un*L.un,legs:q.legs*L.legs,start:q.start-L.start,sit:0}};
// seen: how many of your drop shots are fresh in his mind. The more you hit, the sooner he runs for the next one
function rival(id='lobbo',l=0,ease=0,foe,lock=0,dk=1,seen=0){LOCK=lock;DK=dk;S.M.wary=TUNE.drop.wary*Math.min(3,seen);const v=foe?Elo.at(foe):l,i=Math.min(TOUGH.length-2,Math.floor(v)),L=foe?[TUNE.soft,...TOUGH.slice(1)]:TOUGH;let q=v===i?L[i]:Object.fromEntries(Object.keys(L[i]).map(n=>[n,lerp(L[i][n],L[i+1][n],v-i)]));if(ease>0){const z=L[0];q=Object.fromEntries(Object.keys(q).map(n=>[n,lerp(q[n],z[n],ease)]))}if(lock===2)q=HISLOCK(q);S.M.amax=7*q.legs*(1+less()*Z.legs);S.M.vmax=6*q.legs*(1+less()*Z.legs);S.M.react=q.start;S.M.aid=q.aid*(lock===1?TUNE.lock.aid:1);FAST=S.M.fast=clamp(((foe||(l?TUNE.elo.foe[l]:0))-TUNE.fast.from)/(TUNE.fast.to-TUNE.fast.from),0,1);HIS.v=q.v*q.legs*(1+less()*Z.legs);HIS.react=q.react+q.start-.2;HIS.a=LEGS.a*(1+TUNE.fast.burst*FAST);MISS=q.miss;TUF=q;HISID=id;S.M.his=HIS;const fo=((foe||[580,900,1200,1500,2000][l]||1000)-1200)/300;S.M.tilt=Elo.mid(TUNE.odds.vs,Elo.at(foe||l))+TUNE.odds.size*less();S.M.tough=-.24*Math.min(1,fo)-.54*less();Object.assign(OPP,JSON.parse(JSON.stringify(OPP0)),STYLE[id]||{})}
                              // how often he just misses a ball he should make
const offBy=(q,l)=>end('oppOut',-(({side:.45,base:.7})[l]+q),l);
const forced=u=>u<.45?end('oppFrame'):u<.75?end('oppNet'):offBy(1.6*(u-.75),'base');
/* ---------- net cords: one ball in ten that hits the tape crawls over. Half of those sit up, half die like a drop shot ---------- */
function cordRoll(k,salt){const r=rng(k.seed*48271+NO(k.pt)*659+Math.round(k.n*89)*7+salt*3571);r();return r()<TUNE.cord.often?{up:r()<TUNE.cord.up,r}:null}
// yours. Sitting up it's a gift to him. Dying, he has to sprint, and he may not get there
function myCord(k,o,out,c,pos,s){
  const r=c.r,xn=k.you[0]+(o.tx-k.you[0])*k.you[1]/(k.you[1]+o.ty);out.cord=c.up?'up':'die';out.weak=false;out.x=clamp(xn+(o.tx-xn)*.3,-3.7,3.7);
  if(c.up){out.y=3.4+1.4*r();out.ix=out.x*1.1;out.iy=out.y+2.3;out.slack=.8;out.he={c:1,weak:true,hx:out.ix};return answer(k,o,out,{slack:.8},pos,{sit:1})}
  out.y=1+1.2*r();out.ix=out.x;out.iy=out.y+1.1;const T=Math.hypot(xn-k.you[0],k.you[1])/o.sp+1.12,sl=T-HIS.react-.1-runTime(Math.hypot(out.x-s.ox,s.oy-out.iy)-HIS.reach,HIS);out.slack=sl;
  if(sl<.02)return{...out,...end('winner',1.5,'side'),call:'Net cord winner!'};
  out.he={c:clamp(sl/.6,0,1),weak:false,hx:out.ix};return answer(k,{...o,kind:'drop',spin:'slice'},out,{slack:sl},pos,{dig:1});
}
function play(k,o,ex,pos,alt){
  const r=rng(k.seed*104729+NO(k.pt)*977+Math.round(k.n*62)),u=Array.from({length:10},r),g=(a,b)=>clamp(Math.sqrt(-2*Math.log(a||1e-9))*Math.cos(6.2831853*b),-2.3,2.3);
  const E=ex?exec(ex):null,z1=E||{f:1,net:1,add:0,weak:1,wadd:0,pow:1,sx:0,sy:0,frame:0};if(E)o={...o,sp:o.sp*E.pow};
  if(k.why==='toss')return Object.assign(playServe(k,o,u,g,z1,E,pos,alt),{grade:E?.grade});
  const R0=playBall(k,o,r,u,g,z1,E,pos,alt);R0.grade=E?.grade;return R0;
}
function playBall(k,o,r,u,g,z1,E,pos,alt){
  const s=state(k),l=o.land,z=S.zone(s),x=o.tx+z1.sx+g(r(),r())*l.sx*z1.f,y=o.ty+z1.sy+g(r(),r())*l.sy*z1.f,out={x,y};
  const mis=E?(E.f>.6?.3:0):s.d>.3||o.kind==='late'?.38:.1;
  if(E&&u[7]<E.frame)return{...out,...end('frame')};
  if(u[0]<l.net*z1.net+z1.add){const c=u[7]<mis?null:cordRoll(k,1);return c?myCord(k,o,out,c,pos,s):{...out,...end(u[7]<mis?'frame':'net')}}
  const over=Math.max(Math.abs(x)-WIDE,y-HALF);
  if(over>0){wideOf(out,x,y)}if(over>0)return{...out,...(u[7]<mis*.6?end('frame'):end('out',-Math.max(Math.abs(out.x)-WIDE,out.y-HALF),y-HALF>Math.abs(x)-WIDE?'base':'side'))};
  // and a good one is clearly in, so nobody has to squint
  const ix=clamp(x,-WIDE+.17,WIDE-.17),iy=Math.min(y,HALF-.17),weak=u[5]<o.weak*z1.weak+z1.wadd&&o.kind!=='lob';out.x=weak?ix*.8:ix;out.y=weak?Math.min(S.WEAKY,Math.max(iy,.5)):Math.max(iy,.5);out.weak=weak;
  const a=S.after(s,o,out.x,out.y,weak);
  if(o.kind==='drop'){                        // the real flight against his real legs. If he can't get there it's over
    const sc=Ph.scale(1),F=Ph.shot([k.you[0],k.you[1],clamp(k.h??1,.45,1.6)],[out.x,-out.y],{el:DROPEL(k,o,weak),top:weak?-110:-210,clr:.18,T:4});Ph.scale(sc);
    const m=meetAt(F,[s.ox,-s.oy],HIS),q=m.at?.p;a.slack=m.slack+.05*clamp(-(s.vy||0),-3,5)+S.M.wary;a.un=a.slack<0?1:0;if(q){a.ix=clamp(q[0],-6,6);a.iy=clamp(-q[1],1.6,9)}}
  Object.assign(out,{slack:a.slack,ix:a.ix,iy:a.iy});
  const mS=WIDE-Math.abs(out.x),mB=HALF-out.y,m=Math.min(mS,mB),ln=mS<mB?'side':'base';
  const scr=k.smash?(o.spin==='power'?1:o.spin==='flat'?.9:.62):o.spin==='power'?.55+.42*(o.adv||0):o.spin==='flat'?.62:o.spin==='slice'?.3:.46;
  if(o.kind!=='drop')a.un*=k.smash?Math.max(TUF.un,.85):k.volley?Math.max(TUF.un,.6):TUF.un*(k.ph==='att'?1:TUNE.rally.neuWin);const got=u[1]<a.un;
  if(got&&(u[1]<a.un*scr||s.oy<8||o.kind==='drop')){const e=a.slack<.03?end('winner',m,ln):forced(u[2]),c=e.end==='oppNet'?cordRoll(k,3):null;if(!c)return{...out,...e};out.he={c:0,weak,hx:out.ix};return answer(k,o,out,a,pos,{got,cord:c})}
  out.he={c:clamp(a.slack/.75,0,1),weak,hx:out.ix};
  return answer(k,o,out,a,pos,{got});
}
// how his ball flies. His topspin does what yours does: over the net with room down the middle, flatter, faster and dipping when it's aimed wide. Everything speeds up with the level
function hisBall(kind,x,v,t,clr){
  const A=TUNE.fast,P=TUNE.top,F=FAST,w=S.wideTop(x);
  if(kind==='cross'||kind==='mid'||kind==='line'||kind==='angle'||kind==='pass'||kind==='body'){
    if(t>=200){const a=kind==='angle'?P.angle:kind==='pass'?.5:1;return{v:v*(1+(S.topPace(w*a,F)-1)*P.his),t:lerp(t,lerp(P.spin[0],P.spin[1],w)*.85,.8),clr:Math.min(clr,lerp(clr,P.clear[1],w))}}
    if(t>=140)return{v:v*(1+A.flat*F*P.his),t:t+110*(kind==='line'?.4:1),clr:Math.min(clr,.14)};
  }
  return{v:kind==='lob'||kind==='drop'?v:v*(1+(t<0?A.slice:.07)*F),t,clr}}
/* ---------- his answer. He has the same three phases you do, and the same court ----------
   Where he meets your ball sets his angles. How rushed he is sets what he can do with it. Then the real flight and your real feet decide what you're left with */
function answer(k,o,out,a,pos,x={}){
  const r=rng(k.seed*15485863+NO(k.pt)*313+Math.round(k.n*977)+Math.round((out.x||0)*50)),st=state(k),W=WAYS[HISID]||WAYS.lobbo,sv=k.why==='toss',drop=o.kind==='drop',lobd=o.kind==='lob'&&st.oy<8&&!sv&&!x.sit&&!x.dig,over=lobd&&!out.weak&&out.y>7.2,net=st.oy<8&&!sv&&!x.sit&&!x.dig&&!over,hx=clamp(out.ix??0,-6,6),hy=clamp(out.iy??12.6,x.dig?1.6:drop?1.8:net?3.4:x.sit?4.5:7.5,15.6),tch=touch();
  pos??=drift(k,o,out);const me=backAt(k,o,out,pos),up=me[1]<9.2;out.me=me;
  // how much trouble he's in, 0 to 1
  const late=1-clamp(a.slack/.80,0,1),wide=clamp((Math.abs(hx)-1.8)/3,0,1),deep=clamp((out.y-8.4)/3,-1,1),short=!drop&&!net&&o.kind!=='angle'?clamp((8.2-out.y)/2.6,0,1):0,top=o.spin==='top',sl=o.spin==='slice',heavy=top&&k.ph==='neu'&&!sv&&!out.weak?clamp((out.y-7.6)/2,0,1):0;
  let q=(x.ret?.13:.10)+(k.ph==='att'||net?.62:.50)*late*late+(.20+(o.kind==='angle'?less()*Z.pull:0))*wide+.10*Math.max(0,deep)+(top?.07*Math.max(0,deep):0)-.30*short+(o.spin==='flat'||o.spin==='power'?.05:0);if(o.fit&&!out.weak&&!sv)q+=TUNE.height.bite[o.spin==='power'?'flat':o.spin]*o.fit;q+=TUNE.spin.push*heavy-(sl&&!out.weak&&!sv&&k.ph==='neu'?TUNE.spin.push*.6:0);if(over)q+=.12;q+=TUNE.rally.press*(k.dr||0);if(out.weak)q-=.45;if(x.got)q=Math.max(q,.9);const dc=clamp(a.slack/.8,0,1);q=x.sit?0:x.dig?Math.max(q,.74):drop?clamp(.86-.8*dc**.8+.12*wide-(out.weak?.2:0),0,1):clamp(q,0,1);let cord=x.cord||null;
  // a deep ball while you're defending takes his angles away and buys you the time to get back. A short one doesn't
  const low=sl&&!out.weak?1:0,dk=k.ph==='def'&&!drop&&!net&&!sv&&!out.weak?clamp((out.y-8.1)/2,0,1)*(low?1:.7)*TUNE.rally.reset:0,ph=x.sit?'att':q>TUNE.rally.hisDefAt?'def':q<(W.att+TUF.att)*(low?(k.ph==='neu'?TUNE.spin.hang:.42)*(1-.35*(o.fit||0)):1)*(x.ret?.55:1)*(1-.35*heavy)*(1-.6*dk)-(low&&!short?.04:0)?'att':'neu';out.he.ph=ph;
  // does he miss? More when he's rushed, more when he's going for it
  const tired=clamp((k.n-TUNE.rally.tiredAt)/22,0,.4)+TUNE.rally.rash*Math.min(4,k.dr||0),er=(ph==='def'?.055+.30*(q-.56):ph==='att'?.055:.018)*(MISS/.05)*W.err*(ph==='def'?W.def:1)+(up&&ph!=='att'?.05+.07*q:0)*(MISS/.05)**.5+(net?.03+.10*q:0)+tired;
  if(!cord&&r()<er){const e=r()<.42?end('oppNet'):r()<.25?end('oppFrame'):offBy(.5*r(),r()<.55?'base':'side');if(e.end==='oppNet')cord=cordRoll(k,2);if(!cord)return{...out,...e}}
  const wd=1+less()*Z.wide,ag=1+less()*Z.ang,cr=hx>0?-1:1,can=Math.abs(hx)>1.5?1:.12,L=[],add=(kind,x,y,v,t,clr,like,risk)=>{x=kind==='mid'||kind==='body'||kind==='lob'||Math.abs(x)<1.2?x:clamp(x*wd,-3.86,3.86);const h=hisBall(kind,x,v,t,clr);L.push({kind,x,y,v:h.v*TUF.pace+(kind==='lob'?0:W.v*.6),t:h.t,clr:h.clr,like,risk})},j=(a,b)=>a+(b-a)*r();
  if(lobd&&!over){                            // a lob that's too short is his favorite ball
    for(const s of[-1,1])add('volley',s*j(1.8,3.4),j(7.4,10.2),29,-20,.3,1,.03);
  }else if(net){                              // he's at the net too: volleys
    if(q>.66||r()<.12)add('float',cr*j(.6,2.4),j(5.6,7.4),13,20,.9,1,0);
    else for(const s of[-1,1]){add('volley',s*j(2.2,3.4),j(8.2,10.4),19,-60,.2,1,.02);add('angle',s*j(2.9,3.7),j(4.6,6),14,-30,.18,.5*W.ang,.05)}
  }else if(drop){                             // you dropped it short and he got there. Late, he can only scrape it up. In time, he picks a side, or drops it right back
    const p=12.5+8.5*dc,room=clamp((me[1]-6.5)/4.5,0,1);
    if(q>.62||r()<.25*(1-dc))add('float',cr*j(-1,2.2),j(4.6,7.2),12.5,20,.7,1.1,0);
    add('cross',cr*j(1.5,3.1),j(7.4,10),p,110,.2,.9,.03);add('line',-cr*j(1.7,3.1),j(7.6,10.2),p+1,100,.2,.8*W.line**.5,.04);add('mid',j(-1,1),j(8,10.2),p,100,.25,.5,.01);
    if(dc>.3)add('angle',cr*j(2.8,3.7),j(4.2,6),12.5+3.5*dc,90,.2,.5*W.ang,.04);
    if(up)add('lob',j(-2,2),j(9.2,11),0,90,0,.6*W.lob**.5*(me[1]<6.5?1.4:.8),.03);
    if(room>.1)add('drop',(r()<.7?-Math.sign(me[0]||hx||1):1)*j(.4,2.7),j(1.5,2.1+.35*(5-tch)),0,-200,.2,TUNE.drop.back*(.3+.17*tch)*room,0);
  }else if(up){                               // you're at the net: pass you, or go over you
    const p=ph==='def'?22.5:ph==='att'?TUNE.rally.atkPace-.2:TUNE.rally.passPace;add('pass',cr*j(3.0,3.8),j(6.4,8.8),p,250,.15,1,.05);add('pass',-cr*j(3.2,3.85),j(8,10.8),p+1,210,.15,.9*W.line**.5,.06);add('body',me[0]*.8,j(5,7),p,230,.12,.55,.01);add('lob',j(-2,2),j(9.4,11.2),0,90,0,(ph==='def'?.9:.32)*W.lob*(me[1]<4.4?1.3:.8),.03);
  }else if(ph==='def'){
    const fl=clamp((q-.50)*TUNE.rally.shortK,0,.58)*(HISID==='lobbo'?.8:1);
    if(r()<fl)add('short',cr*j(-.4,2.6),j(5.2,7.4),17,low||r()<.5?-90:90,.8,1,0);
    else{add('loop',cr*j(1,2.8),j(8.6,10.6),21,260,1.2,1,0);add('loop',j(-1.4,1.4),j(8.8,10.8),21,240,1.3,1,0);add('slice',cr*j(.6,2.6),j(8,10.4),19,-170,.5,W.slice*2.2,0);if(HISID==='lobbo')add('high',j(-1.6,1.6),j(9.4,11),0,120,0,.7,0)}
  }else if(ph==='neu'){
    add('cross',cr*j(1.9,3.1),j(8.8,10.8),24.5,230,.55,1.25,.01);add('mid',j(-1.2,1.2),j(9.2,10.9),24,225,.6,.7+1.6*dk,0);add('line',-cr*j(2.2,3.1),j(8.8,10.6),25,205,.4,.55*W.line*(1-.85*dk),.03+.04*dk);
    add('slice',cr*j(.4,2.6),j(8.4,10.4),19.5,-170,.35,W.slice,.005);add('angle',cr*j(3.0,3.7),j(5.6,7),...TUNE.angle.his,.30*ag*W.ang*can*(1-.96*dk),.05+.05*dk);if(TUF.sit>0&&r()<TUF.sit*(heavy?1+(TUNE.spin.heavy-1)*heavy:low?TUNE.spin.float:1)){L.length=0;add('short',cr*j(-.4,2.4),j(5.4,7.2),17,r()<.5?-90:90,.8,1,0)}
  }else{
    const v=(low?TUNE.rally.atkPace-5.2:TUNE.rally.atkPace)+(short||out.weak?1.2:0);add('line',-cr*j(2.7,3.6),j(8.8,11),v,150,.2,1.1*W.line,.05);add('cross',cr*j(2.6,3.6),j(8.6,10.8),v,175,.22,1.1,.04);add('angle',cr*j(3.2,3.8),j(4.9,6.4),...TUNE.angle.his,.7*ag**.5*W.ang*(can+short),.05);
  }
  // now and then he tries a drop shot: when he's in close, you're back deep, and he has the time. How often is up to his rating and how well it would work
  if(!sv&&!net&&!drop&&!up&&ph!=='def'&&!x.dig&&q<TUNE.drop.calm){const x1=(r()<.7?-Math.sign(me[0]||hx||1):1)*j(.5,2.8),y1=j(1.5,2+.35*(5-tch)),sp=spare(hx,hy,x1,y1,me),good=clamp((TUNE.drop.slack-sp)/.3,0,1.6);if(r()<TUNE.drop.often*DK*keen(tch)*good){L.length=0;add('drop',x1,y1,0,-200,.2,1,0)}}
  // he looks at where you are. The better he is, the more he picks the one that hurts
  const rn=b=>{const D=Math.hypot(b.x-hx,b.y+hy),ex=hx+(b.x-hx)*(hy+(up?me[1]:12.6))/(hy+b.y);return b.kind==='lob'?up?.55:.1:b.kind==='drop'?clamp(.8-1.1*spare(hx,hy,b.x,b.y,me),0,1.2):b.kind==='body'?.15:Math.abs(ex-me[0])*(b.v||18)/D/3.4};
  let sum=0;for(const b of L){b.w=Math.max(.001,b.like)*Math.exp(TUF.wit*((drop?Math.min(1.05,rn(b)):rn(b))-.5)-6*b.risk);if(pos.s&&Math.sign(b.x-me[0])===pos.s&&!net)b.w*=.55;sum+=b.w}
  let z=r()*sum,b=L[L.length-1];for(const c of L){z-=c.w;if(z<=0){b=c;break}}
  if(!cord&&r()<(b.kind==='drop'?(.04+.035*(5-tch)+.01*Math.max(0,hy-7)+.12*q)*(MISS<.01?.8:1):b.risk*(MISS/.05)*W.err)){const e=r()<.45?end('oppNet'):offBy(.5*r(),Math.abs(b.x)>3?'side':'base');if(e.end==='oppNet')cord=cordRoll(k,2);if(!cord)return{...out,...e,...(b.kind==='drop'?{tried:1,call:e.end==='oppNet'?'He nets the drop shot':'His drop shot is out'}:{})}}
  if(cord){const R=cord.r,xn=hx+(b.x-hx)*hy/(hy+b.y);b={kind:'cord',x:clamp(xn+(b.x-xn)*.3,-3.7,3.7),y:cord.up?3.3+1.3*R():1.1+1.5*R(),v:Math.min(b.v||24,28),t:0,clr:0};out.hisCord=cord.up?'up':'die'}
  out.his=b.kind;const type=b.kind==='drop'?r()<TUNE.drop.stay?'hold':'net':drop&&r()<.55?'net':net||ph==='att'&&(hy<10.6||r()<.35)&&r()<W.net&&b.kind!=='drop'?'net':Math.abs(hx)>1.8?pick(r,OPP.wide):q>.5?pick(r,OPP.hisWeak):pick(r,OPP.mid),base=mk(k,o,out,sv?1:undefined),bias=r()<.5?-.8:.7;
  if(b.kind==='lob'){                         // over your head, or not quite
    if(r()<.30+.55*q-(pos.id==='in'?.18:0)+(pos.id==='back'?.32:0))return{...out,next:base('smash',clamp(me[0]*.4+(r()-.5)*2,-2.4,2.4),4.8+1.3*r(),.05+.14*r(),type,hy,1.55,{smash:true,hx,from:me})};
    return{...out,next:base('lobbed',b.x,12.4,clamp(.62-.2*q+(pos.id==='back'?-.2:0)+TUF.d,.2,.85),type,hy,1.9,{lobbed:true,hx,from:me,h:1.35})}}
  const real=Ph.scale(1),from=[hx,-hy,net?1.1:low?.75:1.15],P=cord?Ph.cord(from,[b.x,b.y],{up:cord.up,v:b.v}):b.kind==='high'?Ph.shot(from,[b.x,b.y],{el:.95,top:140,T:5}):b.kind==='drop'?Ph.shot(from,[b.x,b.y],{el:b.el=.46+(3-tch)*.025,top:-200,clr:.18,T:4}):Ph.shot(from,[b.x,b.y],{v:b.v,top:b.t,clr:b.clr,T:4}),me3={...LEGS,reach:LEGS.reach*(1-less()*Z.mine),a:LEGS.a*TUNE.you.v/6.1*(LOCK===1?TUNE.lock.legs:1)*(1+less()*Z.legs)*(1+TUNE.fast.legs*FAST),v:TUNE.you.v*(MINE==='lobbo'?1.06:1)*(LOCK===1?TUNE.lock.legs:1)*(1+less()*Z.legs)*(1+TUNE.fast.legs*FAST),react:LEGS.react-TUNE.fast.hands*FAST,hit:TUNE.height.hit,...(cord?{reach:LEGS.reach+.9,react:.1}:{})};
  Ph.scale(real);
  const vol=up&&b.kind!=='drop'&&b.kind!=='float'&&!cord,M1=meetAt(P,me,me3,vol,b.y),sk=M1.slack;
  if(sk<-.05||!M1.at){const mm=Math.min(WIDE-Math.abs(b.x),HALF-b.y);return{...out,...end(up&&!cord?'passed':'hisWinner',mm,WIDE-Math.abs(b.x)<HALF-b.y?'side':'base'),...(cord?{call:'His net cord'}:{}),last:{Z:[b.x,b.y],v:b.v||16,top:b.t,late:-sk,cord:out.hisCord}}}
  const c=M1.at,ux=clamp(c.p[0],-6.4,6.4),uy=clamp(c.p[1],cord?1.7:b.kind==='drop'?2:vol?2.4:3.2,16),slk=c.slack,kick=b.t>200&&b.y>8.4;
  let d=vol?clamp(.66-.75*slk+(c.p[2]<.75?.14:0)+(b.v>26?.06:0),.08,.88):clamp(TUNE.rally.runBase-TUNE.rally.runK*slk+(b.v>TUNE.rally.hot*(1+.1*FAST)?.10:0)+(kick?.05:0)+(b.t<0?.05:0)+.02*Math.abs(ux),.05,.9);
  if(cord)d=cord.up?.05:clamp(.95-.5*slk,.62,.86);
  const why=cord?cord.up?'his':'rally':vol?'volley':b.kind==='short'||b.kind==='float'||(b.kind==='drop'&&slk>.35)||(uy<9.6&&d<.4)?'his':out.weak&&ph==='att'?'mine':'rally';
  return{...out,next:base(why,ux,uy,d,type,hy,clamp(c.t*.85,.8,1.6),{volley:vol,hx,from:me,quick:c.t,bias,cz:c.p[2],h:vol?c.p[2]:clamp(c.p[2],.3,1.75),top:b.t,Z:[b.x,b.y],his:b.kind,el:b.el,v:P.v0,cord:out.hisCord})};
}
function playServe(k,o,u,g,z1,E,pos,alt){
  const s=state(k),l=o.land,w=k.court==='deuce'?-1:1,r=rng(k.seed*31337+NO(k.pt)*71+k.no),x=o.tx+z1.sx*.6+g(r(),r())*l.sx*z1.f,y=o.ty+z1.sy+g(r(),r())*l.sy*z1.f,out={x,y,serve:true};
  const mm=[WIDE-Math.abs(x),6.4-y,x*w],m=Math.min(...mm),ln=m===mm[1]?'service':m===mm[0]?'side':'center';
  const nt=u[0]<l.net*z1.net+z1.add||y<.4;
  if(nt&&cordRoll(k,5+k.no)){Object.assign(out,{x:w*clamp(o.tx*w,.5,3.6),y:4.6+1.2*u[8],cord:'let'});return{...out,fault:'let',m:.5,l:'service',next:{...toss(k.seed,k.pt,k.no,k.ratings),n:k.n+.08,lets:(k.lets||0)+1}}}
  if(nt||m<0){
    const net=nt;if(!net){if(y>6.4)out.y=Math.max(y,6.4+PAST.service);if(Math.abs(x)>WIDE)out.x=Math.sign(x)*Math.max(Math.abs(x),WIDE+PAST.side);if(x*w<0)out.x=-w*Math.max(PAST.center,-x*w)}
    if(k.no===1)return{...out,fault:net?'net':'out',m,l:ln,next:toss(k.seed,k.pt,2,k.ratings)};
    return{...out,...end('df',net?null:m,ln)};
  }
  out.x=w*clamp(x*w,.2,WIDE-.17);out.y=Math.min(y,6.23);
  const a=S.afterServe(s,o,x,y);Object.assign(out,{slack:a.slack,ix:a.ix,iy:a.iy});
  a.un*=TUF.un*.7;const got=u[1]<a.un,clean=got&&u[1]<a.un*(o.spin==='power'||o.kind==='flat'?.62:.4);
  if(clean&&!(a.slack>=0&&u[2]>=.45&&u[2]<.75&&cordRoll(k,3)))return{...out,...(a.slack<.0?end('ace',m,ln):{...forced(u[2]),call:u[2]<.45?'He frames the return':u[2]<.75?'Return in the net':'Return out'})};
  out.he={c:clamp(a.slack/.6,0,1),weak:false,hx:clamp(a.ix,-5.4,5.4)};out.iy=a.iy;
  return answer(k,o,out,{...a,slack:a.slack+.12},pos,{got:got||u[3]<a.ow*.4,ret:1,cord:clean?cordRoll(k,3):null});
}
// builder for the next ball
const mk=(k,o,out,n)=>(why,ux,uy,d,type,y0,T,x={})=>{
  const volley=!!x.volley,smash=!!x.smash,hx=x.hx,air=volley||smash,wing=smash?'F':volley?(ux>0?'F':'B'):ux>-.3||(d<.3&&ux>-1.7)?'F':'B',cd=ux<-.9?1:ux>.9?-1:(hx>0?1:-1);
  return fix({...blank,dr:k.ph==='def'?(k.dr||0)+1:0,n:n??k.n+1,pt:k.pt,seed:k.seed,ratings:k.ratings,why,volley,smash,lobbed:!!x.lobbed,quick:x.quick||0,from:[hx,y0],land:x.Z||[ux*.85,air?uy:Math.max(1.2,uy-(why==='his'?2.1:x.lobbed?1.6:2.6))],top:x.top,his:x.his,el:x.el,v:x.v,cz:x.cz,cord:x.cord||null,h:x.h??(volley?1.1:1),T,move:type,path:path(type,hx,y0,T,cd,x.bias??-.3),you:[ux,uy],youFrom:x.from,wing,d:clamp(d+(smash||x.lobbed?0:TUF.d),0,.9)});
};
/* ---------- one special shot each, and only from the place that player is at home ----------
   Chip: coming in or at the net. Lobbo: defending. Nova: pulled wide. Ace: an attacking ball from the back. Hana: once the rally is three shots old. Dasi: a comfortable ball near the middle */
const READY={chip:k=>!!(k.volley||k.smash||k.ph==='att'&&k.you[1]<10.8),lobbo:k=>k.ph==='def'&&!k.volley&&!k.smash,nova:k=>!k.volley&&!k.smash&&Math.abs(k.you[0])>2.1,ace:k=>k.ph==='att'&&!k.volley&&!k.smash,
  hana:k=>!k.volley&&!k.smash&&k.n>=3,dasi:k=>k.ph!=='def'&&!k.volley&&!k.smash&&Math.abs(k.you[0])<=2.7};
const ready=k=>k.why!=='toss'&&READY[MINE](k);
// it always lands. Sometimes it ends the point, and otherwise he can only float one back
function special(k,x,y,sure){
  const r=rng(k.seed*6151+NO(k.pt)*433+Math.round(k.n*71)),s=state(k),w=TUNE.star[MINE],side=x>.3?1:x<-.3?-1:s.ox>0?-1:1;
  const Z={chip:[side*3.35,k.volley||k.smash?6.2:9.4],lobbo:[clamp(x,-2.4,2.4),10.6],nova:[side*3.72,4.6],ace:[side*3.4,10.4],hana:[side*3.45,9.9],dasi:[side*3.15,10.3]}[MINE],spins=MINE==='nova'||MINE==='lobbo'||MINE==='dasi';
  const o={...shape(k,Z[0],Z[1],spins?'top':'power'),...(MINE==='lobbo'?{kind:'lob',sp:12}:MINE==='nova'?{kind:'angle',sp:16.5}:{}),tx:Z[0],ty:Z[1],spin:spins?'top':'power',win:.97,pin:1,sig:true},a=S.after(s,{...o,rate:4},Z[0],Z[1]),out={x:Z[0],y:Z[1],ix:clamp(a.ix??Z[0]*1.4,-6.2,6.2),iy:MINE==='lobbo'?14.4:a.iy??12.6,slack:0,weak:false};
  const m=Math.min(WIDE-Math.abs(Z[0]),HALF-Z[1]);if(sure||r()<w)return{o,res:{...out,...end('winner',m,'side'),sig:true}};
  out.he={c:.05,weak:false,hx:out.ix,ph:'def'};return{o,res:{...out,sig:true}};
}
// the ball that comes back from one: short, slow, and yours
function gift(k,o,out,pos){
  const r=rng(k.seed*9176+NO(k.pt)*211+Math.round(k.n*53)),base=mk(k,o,out);pos??=drift(k,o,out);const me=backAt(k,o,{...out,iy:14.4},pos),hx=out.ix,type=Math.abs(hx)>1.8?'drift':'hold';out.me=me;
  if(me[1]<8.6)return{...out,next:r()<.6?base('smash',(r()-.5)*2,4.6+1.2*r(),.06,type,out.iy,1.55,{smash:true,hx,from:me}):base('volley',(r()-.5)*2.4,3.4,.12,type,out.iy,1.0,{volley:true,hx,from:me,h:1.4})};
  return{...out,next:base('his',(hx>0?-1:1)*(.3+1.6*r()),7.4+1.2*r(),.08,type,out.iy,1.5,{hx,from:me,h:1.42,his:'short'})};
}
// the first point you ever play is written out: serve, short ball, volley. n is which of your three shots this is
function scripted(k,o,n,pos){
  const base=mk(k,o,{ix:0},n+1),out={x:o.tx,y:o.ty,slack:.1,weak:false};
  // out wide, off the court, and all he can do is float it back. Then he has to run the whole width of it, gets a racket on it at full stretch, and pops it up. You put that one away behind him
  if(n===0){Object.assign(out,{ix:-6,iy:13,he:{c:.1,weak:false,hx:-6}});pos??=drift(k,o,out);return{...out,next:base('his',.9,8.4,.12,'scramble',12.9,2,{hx:-6,from:backAt(k,o,out,pos),h:1.1,his:'short'})}}
  if(n===1){Object.assign(out,{ix:4.7,iy:12.9,he:{c:.1,weak:false,hx:4.7}});return{...out,next:base('smash',.5,4.6,.06,'scramble',12.8,2,{smash:true,hx:4.7,from:[.5,5.4]})}}
  return{...out,x:3.1,y:7.6,ix:4.5,iy:12.4,...end('winner',1.2,'side')};
}
// the spin lesson: whatever you hit, he puts the next one in the same place, so the only thing that changes is the spin
function spun(k,o,n,pos){
  const base=mk(k,o,{ix:0},n+1),out={x:o.tx,y:o.ty,slack:.1,weak:false,ix:3.1,iy:12.9,he:{c:.3,weak:false,hx:3.1}};pos??=drift(k,o,out);
  return{...out,next:base('his',2.2,12.4,.12,'hold',12.9,1.5,{hx:3.1,from:backAt(k,o,out,pos),h:1.05})}}
// the star lesson: your first ball always comes back as one that suits your special shot
function gem(k,o,pos){
  const base=mk(k,o,{ix:0}),out={x:clamp(o.tx,-3.7,3.7),y:clamp(o.ty,3,11),slack:.1,weak:false,ix:-3.4,iy:12.9,he:{c:.1,weak:false,hx:-3.4}};pos??=drift(k,o,out);const x={hx:-3.4,from:backAt(k,o,out,pos),h:1.1};
  return{...out,next:MINE==='lobbo'?base('rally',3.2,13.0,.74,'drift',12.8,1.6,x):MINE==='nova'?base('his',3.3,11.7,.36,'drift',12.8,1.55,x):MINE==='ace'?base('his',.8,11.2,.1,'drift',12.8,1.5,{...x,his:'short'}):MINE==='hana'||MINE==='dasi'?base('his',.9,12.2,.3,'drift',12.8,1.6,x):base('his',1.0,8.6,.10,'drift',12.8,1.5,{...x,his:'short'})}}
const LATE=k=>{                              // the clock ran out
  if(k.why==='toss'){const o={...options(k).find(o=>o.id==='M')};o.name='Rushed serve';o.how='';o.late=true;return o}
  const s=state(k),L=S.options(s),m=L.find(o=>o.id==='M'),o={id:'Z',dir:0,kind:'late',name:'Late block',how:'',tx:0,ty:7,sp:15,net:.08,sx:1.3,line:false,rate:3,late:true};
  Object.assign(o,{land:{sx:1.7,sy:1.9,net:.30},pin:.55,weak:.9,ow:.05,un:0,slack:1,ifIn:m.ifIn*.72,win:.8*m.ifIn*.72});return o};
const sitter=k=>S.sitter(state(k));
/* What a spot is worth, in one color. Green: a great shot. Yellow: safe, but it won't hurt him. Orange: risky. Red: almost surely out.
   The second set is for color blindness: purple, yellow, orange and near black, each a different brightness too.
   The bar for great comes from playing thousands of shots out: green should win about 60% or more. Stretched, almost nothing does, so
   the bar is high and there's often no green at all. On attack plenty of shots do, so it's low. A smash should beat a decent one.
   Unless you're defending, the best spot always gets a little green, so there's something to aim for */
const LIFT={def:.12,neu:0,att:-.08},barOf=(k,best)=>{const b=TUNE.map.good+(k.smash?.10:k.volley?.04:LIFT[k.ph]||0);return k.ph==='def'&&!k.volley&&!k.smash?b:Math.max(.55,Math.min(b,best-.035))};
const TINTS=[[[232,30,48],[255,132,16],[255,212,0],[20,216,92]],[[24,18,34],[222,92,8],[255,222,40],[124,58,255]]],TINT=[...TINTS[0]],tint=on=>TINTS[on?1:0].forEach((c,i)=>TINT[i]=c),ease=(a,b,v)=>{const t=clamp((v-a)/((b-a)||1),0,1);return t*t*(3-2*t)};
function shade(pin,win,bar){const m=TUNE.map,h=m.red+(m.okay-m.red)*.52,o=ease(m.red-.04,h,pin),y=ease(h,m.okay+.012,pin),g=ease(bar-.04,bar+.03,win)*ease(.5,.64,pin);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);return{c:mix(mix(mix(TINT[0],TINT[1],o),TINT[2],y),TINT[3],g),g,y,o,grade:g>=.5?3:y>=.5?2:o>=.5?1:0}}
/* The number people see after a point: how often a shot like that wins it. The rating the map uses (o.win) puts spots in the right order but runs about 20 points high,
   so this one is fitted to 287 balls, five choices on each, played out 120 times (check it with tools/odds.cjs), and lifted a little to match what real players win. foe is how strong he is */
const real=(k,o,foe=1000)=>{if(o.kind==='drop'&&o.p)return o.p;const C=TUNE.odds,ph=k.why==='toss'?'serve':k.smash||k.volley?'net':k.ph||'neu',pin=clamp(o.pin??1,.02,1),q=clamp(o.win/pin,.05,.99);return pin/(1+Math.exp(-(C[ph]+C.k*Math.log(q/(1-q))+Elo.mid(C.vs,Elo.at(foe))+C.size*less())))};
return{Elo,real,fast:()=>FAST,wideTop:S.wideTop,suits:S.suits,size,sizeOf,barOf,shade,TINT,tint,rival,mePlay,phaseOf,TOUGH,WAYS,HIS,forced,sitter,meetAt,runTime,LEGS,backAt,OPP,POINTS,green,exec,aim,shape,odds,steer,drift,ready,special,touch,pace,dropEl:DROPEL,gift,scripted,spun,gem,search,best,start,toss,state,options,play,LATE,rng,pick};
})();
if(typeof module!=='undefined')module.exports=Match;
