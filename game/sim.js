// Court simulation. Metres and seconds. Net at y=0, you at y>0, opponent at y<0 (depth given as a positive number).
const Sim=(()=>{
const HALF=11.885,WIDE=4.115;
// Movement and pressure numbers, tuned on the serve table (see tune.js)
const M={react:.2,amax:7,vmax:6,reach:1.69,netr:1.45,tight:1,open:0,his:null,tilt:0,tough:0,wary:0,k:.09,a0:-.01,aid:1,fast:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sig=z=>1/(1+Math.exp(-z)),lgt=p=>Math.log(p/(1-p));
const cdf=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2);const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const ramp=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
// how wide a topspin shot is aimed, 0 to 1. Wide ones fly flatter and faster, then dip
const wideTop=x=>ramp(TUNE.top.at[0],TUNE.top.at[1],Math.abs(x)),topPace=(w,f)=>(1+TUNE.top.mid[0]+TUNE.top.mid[1]*f)*(1+w*(TUNE.top.wide[0]+TUNE.top.wide[1]*f));
// how well a spin suits a ball at this height, 0 to 1: slice by the knees, flat at the shoulder, topspin in between
const suits=(h,spin)=>{const H=TUNE.height,lo=1-ramp(H.knee[0],H.knee[1],h),hi=ramp(H.shoulder[0],H.shoulder[1],h);return spin==='slice'?lo:spin==='top'?(1-lo)*(1-hi):hi},SP3=s=>s==='power'?'flat':s;
// Time for a player at x moving at v to get a racket on a ball at target
function arrive(x,v,target,m=M){
  const dt=.02;let t=0;
  while(t<4){
    const dir=Math.sign(target-x)||1,near=Math.abs(target-x)<=m.reach;
    if(t>=m.react&&near&&(v*dir>=0||Math.abs(v)<.7))return t;   // in range and not running away from it
    if(t>=m.react)v=clamp(v+dir*m.amax*dt,-m.vmax,m.vmax);
    x+=v*dt;t+=dt;
  }
  return t;
}
const unreached=(slack,m=M)=>sig((m.a0-slack)/m.k);
const SKILL=[1.5,1.22,1,.82,.68];           // rating 1..5 -> how widely the shot scatters
const PACE=[.93,.97,1,1.03,1.06];
// Gauss points for averaging over where the ball really lands
const G=[[-1.5,.12],[-.7,.23],[0,.3],[.7,.23],[1.5,.12]];
/* s: {bx,by,wing:'F'|'B',d,ox,ov,oy,oBH (his backhand is on +x if 1),ratings,weakBH}
   Your zone sets which shots exist: back of the court, inside the court on a weak ball, or at the net. */
const zone=s=>s.smash?'smash':s.volley?'net':s.by<=10.2?'mid':'back';
function options(s){
  const side=s.bx<-.9?-1:s.bx>.9?1:0,r=s.ratings,wing=s.wing,z=zone(s),L=[];
  const rate=dir=>{                          // which of your ratings a shot uses
    if(z==='net'||z==='smash')return r.vol;
    if(dir===0)return Math.max(wing==='B'?r.bc:r.fc,3);
    const line=side!==0&&dir===side;return wing==='B'?(line?r.bl:r.bc):(line?r.fl:r.fc);
  };
  const lr=dir=>dir<0?'left':'right';
  const nm=dir=>side===0?(dir<0?'Left corner':'Right corner'):dir===side?(wing==='F'&&side<0?'Inside-in':'Down the line'):(wing==='F'&&side<0?'Inside-out':'Crosscourt');
  for(const dir of[-1,1]){
    const line=side!==0&&dir===side,base={dir,line,rate:rate(dir)},A=dir<0?'L2':'R2',B=dir<0?'L1':'R1';
    if(z==='smash'){
      L.push({...base,line:false,id:A,kind:'angle',name:'Angled smash '+lr(dir),how:'bounce it out wide',tx:3.2*dir,ty:6.2,sp:24,net:.05,sx:1.1});
      L.push({...base,line:false,id:B,kind:'safe',name:'Smash '+lr(dir),how:'deep to the corner',tx:2.5*dir,ty:9,sp:28,net:.03,sx:1});
    }else if(z==='net'){
      L.push({...base,line:false,id:A,kind:'angle',name:'Angle volley '+lr(dir),how:'short and wide',tx:3.25*dir,ty:4.8,sp:13.5,net:.045,sx:1.05});
      L.push({...base,line:false,id:B,kind:'safe',name:'Deep volley '+lr(dir),how:'to the corner',tx:2.6*dir,ty:9.2,sp:18,net:.02,sx:.95});
    }else if(z==='mid'){
      if(line)L.push({...base,id:A,kind:'attack',name:nm(dir),how:'close to the line',tx:3.4*dir,ty:9.7,sp:22,net:.05,sx:1.12});
      else L.push({...base,rate:r.ang,id:A,kind:'angle',name:side===0?'Short angle '+lr(dir):'Short angle',how:side===0?'pulls him off the court':'crosscourt, off the court',tx:3.45*dir,ty:5.4,sp:15.2,net:.07,sx:1.1});
      L.push({...base,id:B,kind:'safe',name:nm(dir),how:'deep, with margin',tx:2.7*dir,ty:9.4,sp:18.6,net:.035,sx:1});
    }else{
      L.push({...base,id:A,kind:'attack',name:nm(dir),how:'close to the line',tx:3.4*dir,ty:10,sp:24,net:.07,sx:1.22});
      L.push({...base,id:B,kind:'safe',name:nm(dir),how:'deep, with margin',tx:2.6*dir,ty:9.6,sp:19.5,net:.04,sx:1});
    }
  }
  if(s.oy<8&&z!=='net'&&z!=='smash')L.push({id:'M',dir:0,kind:'feet',name:'Low at his feet',how:'make him volley up',tx:s.ox*.7,ty:4.6,sp:16.5,net:.09,sx:.95,line:false,rate:rate(0)});
  else L.push({id:'M',dir:0,kind:'safe',name:z==='net'?'Volley middle':z==='smash'?'Smash middle':'Deep middle',how:'the safest ball',tx:0,ty:z==='net'?9.2:10,sp:z==='net'?17:z==='smash'?28:18.5,net:.03,sx:.95,line:false,rate:rate(0)});
  if(s.oy<8)L.push({id:'X',dir:0,kind:'lob',name:'Lob',how:'over his head',tx:s.ox>0?-1.6:1.6,ty:9.6,sp:11.5,net:.02,sx:1.05,line:false,rate:r.lob});
  else if(z==='back'&&s.d<.36)L.push({id:'X',dir:s.oBH,kind:'approach',name:'Approach',how:'to his backhand, move in',tx:2.1*s.oBH,ty:9.8,sp:19.5,net:.045,sx:1,line:side===s.oBH,rate:rate(s.oBH)});
  else L.push({id:'X',dir:0,kind:'drop',name:z==='net'?'Drop volley':z==='smash'?'Drop it short':'Drop shot',how:'short, over the net',tx:s.ox>0?-1.8:1.8,ty:2.3,sp:z==='net'||z==='smash'?8.5:10.5,net:z==='net'||z==='smash'?.09:.1*(s.by/9)**2,sx:z==='net'?1.25:.8+.05*Math.max(0,s.by-9),line:false,rate:z==='net'||z==='smash'?Math.round((r.drop+r.vol)/2):r.drop});
  for(const o of L){if(z!=='net'&&z!=='smash')o.spin??=o.kind==='attack'?'flat':'top';value(s,o)}
  L.sort((a,b)=>b.win-a.win);
  return L;
}
// How good a moment this is to swing for the fences, 0 to 1: overheads and sitters at the net yes, from the back no
const sitter=s=>{const z=zone(s);return z==='smash'?1:z==='net'?clamp(1.15-1.6*s.d,.15,1):z==='mid'?clamp(.85-1.6*s.d,.1,.8):clamp(.30-1.0*s.d,0,.25)};
// A shot aimed at any spot with a chosen spin: 'top' (flick up), 'slice' (flick down), 'flat' (tap) or 'power' (tap twice).
const aim=(s,x,y,spin,net)=>value(s,shape(s,x,y,spin,net));
function shape(s,x,y,spin='top',net=false){
  const z=zone(s),side=s.bx<-.9?-1:s.bx>.9?1:0,r=s.ratings,wing=s.wing,ax=Math.abs(x),dir=x<-.9?-1:x>.9?1:0,air=z==='net'||z==='smash',line=side!==0&&dir===side&&!air,pr=spin==='power',fl=spin==='flat'||pr,sl=spin==='slice',pw=fl?1:0;
  const mix=(a,b,t)=>a+(b-a)*t,u=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},far=u(4.6,9.2,y),lr=dir<0?' left':dir>0?' right':'',W=fl?'Flat':sl?'Slice':'Topspin';
  const g=line?(wing==='B'?r.bl:r.fl):(wing==='B'?r.bc:r.fc),o={free:true,spin,dir,line,pw,tx:x,ty:y,rate:g},set=q=>Object.assign(o,q);
  const where=side===0?(dir<0?'left':'right'):dir===side?(wing==='F'&&side<0?'inside-in':'down the line'):(wing==='F'&&side<0?'inside-out':'crosscourt'),near=Math.abs(x-s.ox)<1.6;
  if(s.oy<8&&!air&&near&&y>6&&!fl)set({kind:'lob',name:(sl?'Slice lob':'Topspin lob')+lr,sp:sl?10.6:11.8,net:.02,sx:sl?.98:1.08,line:false,rate:r.lob});
  else if(s.oy<8&&!air&&near)set({kind:'feet',name:'Low at his feet',sp:mix(sl?14.5:16.5,20,pw),net:sl?.07:.09+.03*pw,sx:sl?.9:.95+.2*pw});
  else if(sl&&y<4.7)set({kind:'drop',name:(air?'Drop volley':'Drop shot')+lr,sp:air?8.5:10.5,net:(air?TUNE.drop.air:TUNE.drop.net*(s.by/9)**2.2)+.06*u(1.9,1,y),sx:TUNE.drop.wild*(air?1.25:.8+.05*Math.max(0,s.by-9)),line:false,rate:air?Math.round((r.drop+r.vol)/2):r.drop,ty:Math.min(y,3.4)});
  else if(z==='smash'){const w=y<7&&ax>1.8;set({kind:w?'angle':'safe',name:(fl?'Smash':sl?'Slice smash':'Kick smash')+(lr||' down the middle'),sp:mix(24,28,far)*(fl?1:sl?.74:.86),net:mix(.05,.03,far)*(fl?1:.8),sx:mix(1.1,1,far)*(fl?1:sl?.92:1.05),rate:r.vol})}
  else if(z==='net'){const w=y<7&&ax>1.8;set({kind:w?'angle':'safe',name:(fl?'Punch volley':sl?'Slice volley':'Swing volley')+(lr||' down the middle')+(y>8.4&&dir?', deep':w?', short':''),sp:mix(13,18,far)*(fl?1.12:sl?1:1.06),net:mix(.045,.02,far)*(fl?1.35:sl?1:1.9),sx:mix(1.05,.95,far)*(fl?1.13:sl?1:1.3),rate:r.vol});o.sp*=1+TUNE.fast.volley*M.fast}
  else{
    const angle=y<7.2&&ax>2.1&&!fl,b=z==='back',base=mix(b?14.6:15,b?19.5:18.6,far)*(angle&&!sl?1+(TUNE.angle.pace-1)*clamp((7.2-y)/1.2,0,1):1)-(dir?0:1);
    set({kind:angle?'angle':fl?'attack':'safe',sp:(base+pw*(b?4.5:3.6)*(.45+.55*far))*(sl?.83:1),net:mix(angle?.075:fl?.24:.06,b?.04:.035,far)*(b&&angle?1.25:1)*(sl?.85:1)+.055*pw,sx:((angle?1.08:1)+.36*pw)*(sl?.93:1),wk:angle?1.05:sl?.92:mix(1,.85,pw),rate:angle&&!line?r.ang:dir===0?Math.max(g,3):g});
    // a low ball right up by the net has to be lifted, so it goes over softer
    if(!fl&&s.by<7&&(s.h??1)<.75)o.sp*=1-.28*clamp((7-s.by)/3.5,0,1);
    const F=M.fast,q=o.fit=suits(s.h??1,SP3(spin));
    if(spin==='top'){const w=wideTop(x)*(angle?TUNE.top.angle:1);o.wd=w;o.sp*=topPace(w,F)}else o.sp*=1+(sl?TUNE.fast.slice:TUNE.fast.flat)*F;
    o.sp*=1+TUNE.height.pace[SP3(spin)]*q;
    const deep=y>8.2?', deep':y>6.6?'':', short';
    o.name=angle?W+' angle'+(side===0?lr:' '+where):W+(dir===0?(y>8.2?' deep middle':' down the middle'):side===0?' to the '+where+deep:' '+where+deep);
    if(net&&b&&s.d<.36&&y>7&&!angle)set({kind:'approach',sp:Math.max(o.sp,sl?16.5:19.5),net:Math.max(o.net,.04),wk:1.05,name:W+' approach '+(dir===0?'down the middle':side===0?'to the '+where:where)});
  }
  if(pr){const v=sitter(s);o.adv=v;o.sp*=1.18+.06*v;o.sx*=mix(1.5,1.0,v);o.net=o.net+mix(.13,.0,v);o.wk=.6;o.name=air?o.name.replace('Smash','Power smash').replace('Punch','Power'):o.kind==='feet'?'Power shot at his feet':o.name.replace(/^Flat/,'Power shot')}
  if(s.sty==='ace'&&pw&&!air)o.sp*=1.04;
  return o;
}
// A serve aimed at a spot in the box. Flick up is a kick, flick down is a slice, release is flat.
function aimServe(s,x,y,spin='flat'){
  const w=s.court==='deuce'?-1:1,m=clamp(x*w,.1,4.0),ty=clamp(y,2.6,6.25),body=clamp(Math.abs(clamp(Math.abs(s.ox)*(HALF+ty)/(HALF+s.oy)+.1,1.3,2.7)),1.3,2.7),to=Math.abs(m-body)<.5?'body':m>body?'wide':'T',pr=spin==='power',flat=spin==='flat'||pr;
  const kind=flat?'flat':spin==='slice'?'slice':'kick',K=KINDS[kind],i=s.no-1;
  const o={free:true,serve:true,spin,pw:flat?1:0,to,kind,dir:to==='body'?0:to==='wide'?w:-w,name:(pr?'Power serve ':flat?'Flat ':kind==='kick'?'Kick ':'Slice ')+(to==='T'?'down the\u00a0T':to==='wide'?'wide':'at the body'),tx:m*w,ty,sp:K.sp[i]*(pr?1.09:1)*(1+TUNE.fast.serve*M.fast),net:K.net[i]+(pr?.45:0)+(flat?.34*clamp((5.4-ty)/1.6,0,1):.13*clamp((4.9-ty)/1.8,0,1)),rate:s.ratings[K.key]};
  valueServe(s,o,pr?{...K,sx:K.sx*1.9,sy:K.sy*1.6}:K,s.no===2&&!flat?.86:1);return o;
}
/* What's safe from here. Three things decide it, the same three as on a real court:
   1. room over the net: topspin climbs and dips, so it clears by a lot. Flat goes low and fast. Slice floats
   2. how well you can hit that spin from this position: stretched, only slice stays steady. On an easy ball everything does
   3. geometry: crosscourt is longer and goes over the low part of the net, down the line is shorter and goes over the high part */
const PH=TUNE.wild;
const SK2=[1.16,1.07,1,.94,.88],PULL={top:12.4,flat:11.3,slice:7.6,power:10.6},tape=x=>.95+.13*Math.min(1,Math.abs(x)/6.05)**1.6;
const phase=s=>s.ph||'neu';
// a little trouble or a lot: a on a ball you only just had to run for, b when you're really stretched
const mixd=(a,b,d)=>a+(b-a)*clamp((d-.56)/.22,0,1);
// height over the tape on the way to o.tx, o.ty, in metres
function room(s,o){
  const D=Math.hypot(o.tx-s.bx,o.ty+s.by),T=D/o.sp,f=s.by/(s.by+o.ty);let g=(o.kind==='angle'&&o.spin==='top'?TUNE.angle.pull:PULL[o.spin]||PULL.top)+TUNE.top.pull*(o.wd||0);g*=1+TUNE.fast.dip*M.fast;
  return(s.h??1)*(1-f)+.4*g*T*T*f*(1-f)-tape(s.bx+(o.tx-s.bx)*f);
}
function land(s,o){                          // spread of landing spots
  const z=zone(s),soft=o.kind==='drop'||o.kind==='lob'||o.kind==='late';
  if(z==='net'||z==='smash'||soft||!s.assist||!o.spin){
    const A=s.assist?(o.adv!=null?.62+.5*(1-o.adv):.78):1,B=s.assist?(o.adv!=null?.3+.5*(1-o.adv):.3):1,dm=1+.95*s.d,k=M.aid**.7*A*SKILL[o.rate-1]*dm*o.sx*clamp((s.by+o.ty)/22,.58,1.1)*(s.sty==='chip'&&z==='net'?.82:1)*(soft&&s.ph==='def'?1.25:1);
    return{sx:.62*k*(o.line?1.12:1),sy:(o.kind==='drop'?.75:o.kind==='angle'||o.kind==='feet'?.95:1.12)*k,net:clamp(B*o.net*dm*dm*SKILL[o.rate-1]*(o.line?1.2:1)+(z==='net'?.30*clamp(1.0-(s.h??1.1),0,.5):0),0,.6)}}
  const st=s.sty,ph=phase(s),sp=o.spin,ang=o.kind==='angle';
  let k=TUNE.aim.spread*M.aid*(ph==='def'&&sp!=='slice'?mixd(PH.neu[sp]*1.08,PH.def[sp],s.d):PH[ph][sp])*SK2[o.rate-1]*(1+.42*s.d)*clamp((s.by+o.ty)/22,.78,1.1)*(o.line?ph==='att'?1+(TUNE.aim.line-1)*.12/.28:TUNE.aim.line:1);
  // a short angle is hard to make from the middle of the court. Pulled wide, going back across, it opens right up
  const tight=clamp((8-o.ty)/3.6,0,1)*clamp((Math.abs(o.tx)-1)/2,0,1),open=o.tx*s.bx<0?clamp((Math.abs(s.bx)-1)/2.4,0,1):0;if(sp!=='slice')k*=1+(ph==='att'?.5:1)*TUNE.aim.tight*M.tight*tight*(1-.85*open);else k*=1+.5*tight*(1-.7*open);
  if(sp==='power')k*=1.2-.4*(o.adv||0);if(o.wd)k*=1+TUNE.top.wild*o.wd;if(o.fit)k*=1-TUNE.height.steady[SP3(sp)]*o.fit;
  if(st==='lobbo'&&ph==='def')k*=.82;if(st==='lobbo'&&sp==='slice')k*=.9;if(st==='nova'&&(ang||Math.abs(o.tx)>2.4&&o.ty<8))k*=.80;if(st==='ace'&&(sp==='flat'||sp==='power'))k*=.80;if(st==='chip'&&s.by<10.4)k*=.86;if(st==='hana'&&ph!=='att'&&sp!=='power')k*=.92;if(st==='dasi'&&sp==='top')k*=.87;
  const c=room(s,o),low=clamp((.75-(s.h??1))/.4,0,1)*(sp==='slice'?0:1);
  return{sx:.70*k,sy:.98*k*(ang?.85:1),net:clamp(cdf((TUNE.aim.net-.30*(1-M.aid)+.16*low-c)/(sp==='flat'||sp==='power'?.17+.09*s.d:.20+.10*s.d)),0,.8),room:c};
}
const pinOf=(o,l)=>(cdf((WIDE-o.tx)/l.sx)-cdf((-WIDE-o.tx)/l.sx))*(cdf((HALF-o.ty)/l.sy)-cdf((.3-o.ty)/l.sy))*(1-l.net);
// how often a ball aimed here goes in, spin by spin. The map on his court is made of these
function odds(s,x,y,spin,net){const o=shape(s,x,y,spin,net);return pinOf(o,land(s,o))}
// Chance a ball that goes in still comes out weak: short, slow or floating. Mostly how much trouble you were in.
const WK={approach:1.05,safe:1,attack:.85,angle:1.05,drop:1.35,lob:1.3,feet:1};
// a drop shot can come out too high and sit there. More off a hard ball, and from further back
const weakChance=(s,o)=>o.kind==='drop'?clamp(TUNE.drop.pop*SKILL[o.rate-1]*(1+2.2*s.d)*(s.volley||s.smash?1.2:.6+.045*s.by),.02,.6):clamp((s.assist?TUNE.aim.weak:1)*(o.spin==='slice'?.62:o.spin==='flat'?1.12:1)*(.03+.62*s.d**1.8)*SKILL[o.rate-1]*(o.wk??WK[o.kind]??1)*(o.dir===0&&o.kind==='safe'?.85:1)*(o.line?1.12:1),.02,.7);
const WEAKY=6.3;                             // where a weak ball lands
function value(s,o){
  const l=land(s,o);
  o.pin=pinOf(o,l);o.land=l;o.weak=weakChance(s,o);
  let W=0,w=0,sl=0,un=0,ow=0;
  for(const[gx,a]of G)for(const[gy,b]of G){
    const x=o.tx+gx*l.sx,y=o.ty+gy*l.sy;if(Math.abs(x)>WIDE||y>HALF||y<.3)continue;
    const v=after(s,o,x,y),q=a*b;W+=q*v.win;w+=q;sl+=q*v.slack;un+=q*v.un;ow+=q*v.ow;
  }
  w=w||1;const bad=after(s,o,o.tx*.8,Math.min(WEAKY,o.ty),true);
  o.good=W/w;o.slack=sl/w;o.un=un/w;o.ow=ow/w;
  o.ifIn=(1-o.weak)*o.good+o.weak*bad.win;o.win=o.pin*o.ifIn;
  // every other shot's rating runs high. A drop shot's is worked out from who gets where, so it's the true chance (p). Turned into the same scale, so the map can compare them
  if(o.kind==='drop'){const C=TUNE.odds,z=zone(s),n=z==='net'||z==='smash'?'net':phase(s);o.p=clamp(o.win,.02,.98);o.win=Math.min(.995,sig((lgt(o.p)-C[n]-M.tilt-(TUNE.drop.bias[s.re?'re':n]||0))/C.k))}
  return o;
}
/* A drop shot is a race. It bounces twice about 1.2 seconds after you hit it, plus a bit for every metre you are from the net, so up close he gets much less time.
   And he has to run all the way in from wherever he is. d is how far he has to go, slack how many seconds he has to spare. Fitted to the real flight in phys.js */
const RUN={react:.2,a:8.5,v:6.1,reach:1.8};
function dropAt(s,x,y,rate=3,weak=false){
  const air=s.volley||s.smash,t=(air?1.2:1.24)+.076*s.by+.03*(y-2.2)+(3-rate)*.03+(weak?.35:0),y2=y+Math.max(.35,-.12+.145*s.by)+(weak?.8:0),x2=x+(x-s.bx)*(y2-y)/(s.by+y),L=M.his||RUN,d=Math.hypot(x2-s.ox,s.oy-y2)-L.reach,D=L.v*L.v/(2*L.a),run=d<=0?0:d<D?Math.sqrt(2*d/L.a):L.v/L.a+(d-D)/L.v;
  return{t,d:Math.max(0,d),x:x2,y:y2,slack:t-L.react-run+.05*clamp(-(s.vy||0),-3,5)+M.wary};      // running in already, he's got a head start. Backing up, he hasn't
}
// how far behind the baseline your ball pushes him, or how far in a short one pulls him, in metres
const PUSH={top:1,flat:.65,power:.85,slice:.25};
const push=(o,y,oy,weak)=>oy<9.5||o.kind==='drop'||o.kind==='angle'||o.kind==='lob'||o.kind==='feet'?0:!weak&&y>8.4?(TUNE.deep.push*(PUSH[o.spin]??.6)+(o.spin==='top'?TUNE.top.push*(1-(o.wd||0)):0))*clamp((y-8.4)/2.6,0,1):y<7.6||weak?-TUNE.deep.pull*clamp((7.8-(weak?Math.min(y,6.3):y))/2.4,0,1):0;
// Your chance once the ball is in, landing at x,y. un: he can't play it. ow: he gets there but his reply is weak.
function after(s,o,x,y,weak){
  const z=zone(s),sp=o.sp*PACE[o.rate-1]*(1-.16*s.d)*(s.wing==='B'&&z!=='net'&&z!=='smash'?.96:1)*(weak?.74:1);
  const at=dep=>s.bx+(x-s.bx)*(s.by+dep)/(s.by+y),bhOf=xi=>(xi-s.ox)*s.oBH>0?1:0;
  let slack,un,ow,V,ix,iy=s.oy;
  if(o.kind==='drop'){
    const q=dropAt(s,x,y,o.rate,weak);slack=q.slack;ix=q.x;iy=q.y;un=sig(-slack/.06);
    const c=clamp(slack/.8,0,1),W=TUNE.drop.worth;ow=.6*(1-c);V=sig(lgt(W[0]+(W[1]-W[0])*c**W[2])+M.tough)-(weak?.1:0);
  }else if(o.kind==='lob'){
    const over=weak?.15:sig((y-6.6)/.9),tight=clamp((7.2-s.oy)/2.8,0,1);slack=.5-.4*over*tight;un=over*(.06+.2*tight);
    ow=over*(.18+.2*tight);V=over*(.52+.1*tight)+(1-over)*.2;ix=x;iy=11.2;
  }else if(s.oy<8){                          // he is at the net
    ix=clamp(at(s.oy),-6,6);const T=Math.hypot(ix-s.bx,s.by+s.oy)/(sp*1.05);
    slack=T-arrive(s.ox,s.ov,ix,{...M,reach:M.netr});un=unreached(slack);
    if(o.kind==='feet'){un*=.15;ow=weak?.12:.42;V=ow*.84+(1-ow)*.5}
    else{ow=clamp(.08+.5*Math.exp(-Math.max(0,slack)/.18),0,.6);if(o.dir===0){un*=.4;ow*=.6}V=ow*.86+(1-ow)*.46}
    if(weak){un*=.6;ow*=.3;V=.26}
  }else{
    if(o.kind==='angle'){                    // he can cut the angle off by running forward, so give him his best line
      slack=-9;for(let dep=Math.min(y+1.4,s.oy);dep<=s.oy;dep+=.8){const xi=at(dep),dx=xi-s.ox,h=Math.hypot(dx,(s.oy-dep)*.9),T=Math.hypot(xi-s.bx,s.by+dep)/sp+.06;const q=T-arrive(s.ox,s.ov,s.ox+Math.sign(dx||1)*h);if(q>slack){slack=q;ix=xi;iy=dep}}
    }else{const dep=weak?Math.max(y+2,8.6):s.oy;ix=at(dep);iy=dep;slack=Math.hypot(ix-s.bx,s.by+dep)/sp-arrive(s.ox,s.ov,ix)}
    un=unreached(slack);const c=clamp(slack/.75,0,1),bh=bhOf(ix),deep=clamp((y-8.5)/3.4,-1,1);
    ow=clamp(.05+.55*Math.exp(-Math.max(0,slack)/.28)+(bh?.05*s.weakBH:-.02)+(o.kind==='angle'?.06:.05*deep),.03,.7);
    if(o.kind==='approach')V=ow*.93+(1-ow)*(.765-.12*c+.04*deep-(bh?0:.05)-(o.dir===0?.04:0));
    else if(z==='back'){V=ow*.84+(1-ow)*(.735-.08*c+(bh?.02:-.02)+.04*deep);
      if(o.dir===0)V-=.055;else if(o.line)V-=.05*Math.min(1,Math.abs(s.bx)/4)}   // open court behind you
    else if(z==='mid')V=ow*.93+(1-ow)*(.80-.1*c-(o.kind==='angle'?.04:0)+(o.dir===0?-.04:0));
    else V=ow*.95+(1-ow)*((z==='smash'?.84:.83)-.09*c+(o.dir===0?-.04:0));
    if(z==='back'&&o.kind==='angle')V-=.035;
    if(o.kind==='angle'&&M.open&&!weak)V+=M.open*clamp((Math.abs(ix)-1.8)/3,0,1);   // pulled right off the court, and there's more of it to leave open
    if(o.spin==='slice'&&z!=='net'&&z!=='smash'){V+=o.kind==='approach'?.045:s.ph==='def'?mixd(TUNE.spin.def[0],TUNE.spin.def[1],s.d):TUNE.spin.neu[1];ow+=bh?.03:.01}else if(o.spin==='top'&&z!=='net'){V+=.02*Math.max(0,deep)+(s.ph==='neu'?TUNE.spin.neu[0]*clamp((y-7.6)/2,0,1):0);if(bh)ow+=.015}else if(s.ph==='def'&&(o.spin==='flat'||o.spin==='power'))V-=.07;   // no time to get back
    if(s.ph==='att'&&z!=='net'&&z!=='smash'&&(o.spin==='flat'||o.spin==='power'))V+=.03;
    if(o.fit)V+=TUNE.height.worth[SP3(o.spin)]*o.fit;
    const sit=o.kind==='angle'?0:.85*clamp((8.4-y)/2.7,0,1)*(1-.6*clamp((Math.abs(x)-2)/1.4,0,1));if(sit&&!weak&&z!=='smash'){const lo=z==='back'?.48:z==='mid'?.53:.62;ow*=1-.6*sit;V+=(lo-V)*sit}
    if(weak){ow*=.35;un*=.8;V=z==='back'?.48:z==='mid'?.53:.61}
  }
  const pu=push(o,y,s.oy,weak);if(pu){iy=clamp(iy+pu,y+2.4,15.6);ix=clamp(at(iy),-7,7)}
  return{slack,un,ow,win:un+(1-un)*V,ix,iy};
}
// Your serve. s: {court:'deuce'|'ad',no:1|2,ox,ov,oy (returner),sv (you follow it in),ratings}
const Q={react:.24,reach:1.69,k:.09,a0:-.014};
const KINDS={flat:{key:'sf',sp:[34.9,31.5],ty:5.55,sx:.62,sy:.84,net:[.15,.15],vb:.70,curve:0},
  slice:{key:'ss',sp:[30,27.6],ty:5.0,sx:.52,sy:.84,net:[.08,.05],vb:.655,curve:-.35},
  kick:{key:'sk',sp:[27.6,26.4],ty:5.1,sx:.5,sy:.78,net:[.06,.035],vb:.635,curve:.3}};
function serveOptions(s){
  const w=s.court==='deuce'?-1:1,L=[];       // which way "wide" is on screen
  const spin=to=>s.court==='deuce'?(to==='T'?'kick':'slice'):(to==='wide'?'kick':to==='T'?'slice':'kick');
  for(const to of['wide','body','T'])for(const top of[1,0]){
    const kind=top?'flat':spin(to),K=KINDS[kind],col=to==='body'?0:to==='wide'?w:-w;
    const id=col===0?(top?'X':'M'):(col<0?'L':'R')+(top?2:1),i=s.no-1,second=s.no===2&&!top?.86:1;
    const tx=w*({wide:3.5,T:.5}[to]??Math.abs(clamp(Math.abs(s.ox)*(HALF+K.ty)/(HALF+s.oy)+.1,1.3,2.7)));
    const o={id,dir:col,kind,to,serve:true,name:(top?'Flat ':kind==='kick'?'Kick ':'Slice ')+(to==='T'?'down the\u00a0T':to==='wide'?'wide':'at the body'),how:top?'fast, less margin':kind==='kick'?'high bounce, safe':'curls away, safe',tx,ty:K.ty,sp:K.sp[i]*(1+TUNE.fast.serve*M.fast),net:K.net[i],rate:s.ratings[K.key]};
    valueServe(s,o,K,second);L.push(o);
  }
  return L.sort((a,b)=>b.win-a.win);
}
function valueServe(s,o,K,second){
  const w=s.court==='deuce'?-1:1,k=(s.assist?o.spin==='power'?.8:.42:1)*SKILL[o.rate-1]*second,l=o.land={sx:K.sx*k,sy:K.sy*k,net:clamp((s.assist?.3:1)*o.net*SKILL[o.rate-1],0,.5)},m=Math.abs(o.tx);
  o.pin=(cdf((WIDE-m)/l.sx)-cdf((-.05-m)/l.sx))*(cdf((6.4-o.ty)/l.sy)-cdf((.5-o.ty)/l.sy))*(1-l.net);
  const a=afterServe(s,o,o.tx,o.ty);Object.assign(o,{slack:a.slack,un:a.un,ow:a.ow,weak:0,good:a.win,ifIn:a.win});
  o.win=o.pin*a.win+(1-o.pin)*(s.no===1?.62:0);
}
function afterServe(s,o,x,y){
  const w=s.court==='deuce'?-1:1,K=KINDS[o.kind],s0=-w*.55,sp=o.sp*PACE[o.rate-1];
  const ix=s0+(x-s0)*(HALF+s.oy)/(HALF+y)+K.curve,T=Math.hypot(ix-s0,HALF+s.oy)/sp;
  const slack=T+.07*clamp((4.9-y)/1.7,0,1)-arrive(s.ox,s.ov,ix,{...M,...Q}),un=sig((Q.a0-slack)/Q.k),bh=ix>s.ox+.15?1:0,jam=o.to==='body'?1:0;
  const ow=clamp(.09+.42*Math.exp(-Math.max(0,slack)/.2)+(o.kind==='kick'&&bh?.1:0)+(bh?.03:0)+(jam?.04:0),.05,.6);
  let vb=K.vb-(s.oy<12.2?.03:0)+(s.oy>13.9?.02:0);
  if(o.free||y<4.6)vb-=.09*clamp((4.7-y)/1.7,0,1);
  if(s.sv)vb+=o.kind==='flat'?.03:s.oy>13.9?.05:s.oy<12.2?-.07:-.01;
  return{slack,un,ow,win:un+(1-un)*(ow*.90+(1-ow)*vb),ix,iy:s.oy};
}
return{HALF,WIDE,WEAKY,M,suits,wideTop,topPace,clamp,sig,cdf,arrive,options,serveOptions,aim,shape,odds,room,phase,aimServe,after,afterServe,dropAt,land,zone,sitter,SKILL,PACE};
})();
if(typeof module!=='undefined')module.exports=Sim;
