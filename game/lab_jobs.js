// The robot. It plays points with the same engine as the game, off to the side, so the court never stutters.
// Engine is a function that makes a fresh copy of the rally engine, so two sets of numbers can run at once.
function LabJobs(Engine){
  const C=new Map(),EX={auto:1,e:0,raw:0,G:1,P:1,dir:1},SK={newbie:{nz:.34,sp:.2,late:.04},regular:{nz:.13,sp:.06,late:.02},sharp:{nz:.05,sp:.01,late:.004}};   // matched to real play: a beginner gives up about 15 points of score a shot, a sharp player 2 or 3
  const put=(T,d)=>{for(const p in d||{}){const a=p.split('.'),l=a.pop();let o=T;for(const q of a)o=o?.[q];if(o&&l in o)o[l]=d[p]}};
  const get=j=>{const key=JSON.stringify(j.d||{});let e=C.get(key);if(!e){e=Engine();put(e.TUNE,j.d);if(C.size>3)C.delete(C.keys().next().value);C.set(key,e)}e.P.surface(j.surf||'hard');e.M.mePlay(j.me);e.M.rival(j.riv,j.lvl);return e};
  const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},gs=r=>Math.sqrt(-2*Math.log(r()||1e-9))*Math.cos(6.2832*r());
  const X=[-3.3,-2.1,-.6,.6,2.1,3.3],Y=[5,8.4,10];
  function cand(M,k){if(k.why==='toss')return M.options(k);const L=[];for(const x of X)for(const y of Y)for(const s of['top','slice','flat'])L.push(M.aim(k,x,y,s));if(M.sitter(k)>.45)for(const x of[-3,3])L.push(M.aim(k,x,7.5,'power'));return L}
  function choose(M,k,nz,r,sp=0){let b=null,bv=-9,top=-9;for(const o of cand(M,k)){if(o.win>top)top=o.win;const v=o.win+nz*gs(r);if(v>bv)bv=v,b=o}if(sp&&k.why!=='toss'&&r()<sp)b=M.aim(k,b.tx,b.ty,['top','slice','flat','power'][Math.floor(r()*4)]);return{o:b,gap:Math.max(0,top-b.win)}}
  // plays from ball k to the end of the point. see(k,o,res) hears about every shot
  function out(M,k,q,r,star,see){for(let c=0;c<70;c++){let o,x;
    if(k.why!=='toss'&&r()<q.late){o=M.LATE(k);x=M.play(k,o);see?.(k,o,x,true)}
    else if(star&&star.v>=star.need&&M.ready(k)){star.v=0;star.n++;const a=choose(M,k,q.nz,r,q.sp).o,z=M.special(k,a.tx,a.ty);o=z.o;x=z.res;if(!x.end)x=M.gift(k,o,x);see?.(k,o,x)}
    else{const h=choose(M,k,q.nz,r,q.sp);o=h.o;if(star){const c=60*Math.max(0,Math.min(1,1-h.gap/.2));star.v=Math.min(star.need,star.v+(c>=56?1:c>=40?.5:0))}x=M.play(k,o,EX);see?.(k,o,x)}
    if(x.end)return x;k=x.next}return{won:false,end:'long'}}
  const tb5=p=>{const f=(a,b)=>a===5?1:b===5?0:p*f(a+1,b)+(1-p)*f(a,b+1);return f(0,0)},dp=p=>{const G=(a,b)=>a===4?1:b===4?0:p*G(a+1,b)+(1-p)*G(a,b+1),gm=G(0,0),t=tb5(p),f=(a,b)=>a===2?1:b===2?0:a===1&&b===1?t:gm*f(a+1,b)+(1-gm)*f(a,b+1);return f(0,0)};
  // hundreds of whole points at one skill
  function*sim(j){
    const q=SK[j.skill],R={skill:j.skill,n:0,won:0,shots:0,hist:Array(13).fill(0),ph:{def:0,neu:0,att:0},phw:{def:0,neu:0,att:0},end:{},spin:{},shot:{},balls:0,late:0,star:0,ctl:0,ease:0,cord:0,mw:0,mn:0},st={v:0,n:0};let e0=null,g=[0,0],pt=[0,0];
    for(let i=0;i<j.n;i++){const e=get(j),M=e.M,r=rng(j.seed*7+i*131+5),seen={def:0,neu:0,att:0};st.need=e.TUNE.star.need;let c=0,last=null;e0??={...M.Elo.start(),r:j.pin||1000};const f=j.grow?R.foe??=M.Elo.foe(e0.r,j.lvl,j.from!=null?e0.n:undefined):j.lvl,es=j.help===false?0:M.Elo.ease(e0,f);M.rival(j.riv,j.lvl,es,j.grow?f:0);R.ease+=es;
      const x=out(M,M.start(j.seed+i*97,{role:i%2?'serve':'return',court:i%4<2?'ad':'deuce',n:i},j.ratings),q,r,st,(k,o,z,l)=>{last=k;if(!z.fault)c++;if(z.cord||z.hisCord)R.cord++;if(l)R.late++;if(k.why!=='toss'){R.balls++;seen[k.ph]++;R.ph[k.ph]++;const s=k.ph+' '+(o.spin||'late');R.spin[s]=(R.spin[s]||0)+1;if(!l){const n=o.name;R.shot[n]=(R.shot[n]||0)+1}}});
      // did you win it, or did he hand it over? In control: your winner, a miss you forced, or his miss while you were on the attack
      if(x.won&&(['winner','ace','oppFrame'].includes(x.end)||x.he?.ph==='def'||!x.he||last?.ph==='att'))R.ctl++;
      // the real match: first to two games, no-ad, tiebreak to five at one each
      e0=M.Elo.point(e0,f,!!x.won,es);pt[x.won?0:1]++;const tb=g[0]===1&&g[1]===1,to=tb?5:4;if(pt[0]>=to||pt[1]>=to){g[pt[0]>=to?0:1]++;pt=[0,0];if(Math.max(...g)>=2){R.mn++;if(g[0]>g[1])R.mw++;g=[0,0];e0=M.Elo.fresh(e0);if(j.grow){R.foe=M.Elo.foe(e0.r,j.lvl);if(j.pin)e0={...e0,r:j.pin}}}}
      R.r=e0.r;R.n++;R.won+=x.won?1:0;R.shots+=c;R.hist[Math.min(12,c)]++;R.end[x.end]=(R.end[x.end]||0)+1;if(x.won)for(const p in seen)R.phw[p]+=seen[p];R.star=st.n;yield R}
    R.p=R.won/R.n;R.match=dp(R.p);return R}
  // one ball, several shots: plays each one out n times with the same luck, and counts who wins the point
  function*roll(j){const W=j.opts.map(()=>0),I=j.opts.map(()=>0);let n=0;for(let i=0;i<j.n;i++){j.opts.forEach((p,a)=>{const e=get(j),M=e.M,r=rng(i*77+3),k={...j.k,seed:90001+i*13},o=p.late?M.LATE(k):M.aim(k,p.x,p.y,p.sp),x=M.play(k,o,p.late?undefined:EX);if(!x.fault&&!['out','net','frame','df'].includes(x.end))I[a]++;if((x.end?x:out(M,x.next,SK.regular,r)).won)W[a]++});n++;yield{n,w:W,i:I}}return{n,w:W,i:I}}
  // finds the middle of a real rally: the ball you asked for
  const mid=k=>k.why!=='toss'&&k.why!=='serve'&&!k.volley&&!k.smash;
  const WANT={def:k=>mid(k)&&k.ph==='def'&&k.n>1,neu:k=>mid(k)&&k.ph==='neu'&&k.n>1,att:k=>mid(k)&&k.ph==='att',net:k=>!!k.volley,smash:k=>!!k.smash,pass:k=>mid(k)&&k.path.at(-1)[3]<8};
  function*find(j){for(let i=0;i<1500;i++){const e=get(j),M=e.M,r=rng(j.seed+i*919);let k=M.start(j.seed+i*61,{role:i%2?'serve':'return',court:i%4<2?'ad':'deuce',n:i%50},j.ratings),c=0;
      while(c++<12){if(WANT[j.want](k)&&r()<.6)return{...k,fly:null};const L=k.why==='toss'?M.options(k):[M.aim(k,3-6*r(),8+2.6*r(),'top'),M.aim(k,3-6*r(),8+2.6*r(),r()<.5?'slice':'flat'),M.aim(k,3.4-6.8*r(),4.5+3*r(),'top')];let o=L[0];for(const q of L)if(q.win+.1*r()>o.win)o=q;const x=M.play(k,o,EX);if(x.end)break;k=x.next}yield null}return null}
  return{sim,roll,find};
}
// takes turns between jobs, a slice at a time, the urgent ones first
function LabPump(J,send,ms){const Q=[];let on=false;const pump=()=>{const q=Q[0];if(!q){on=false;return}on=true;const t=performance.now();let r;try{do r=q.g.next();while(!r.done&&performance.now()-t<ms())}catch(e){Q.splice(Q.indexOf(q),1);send({id:q.id,done:1,err:String(e&&e.stack||e)});return setTimeout(pump,0)}
    if(r.done){Q.splice(Q.indexOf(q),1);send({id:q.id,done:1,v:r.value})}else if(r.value&&performance.now()-(q.p||0)>220){q.p=performance.now();send({id:q.id,v:r.value})}setTimeout(pump,0)};
  return m=>{if(m.stop){const i=Q.findIndex(q=>q.id===m.stop);if(i>=0)Q.splice(i,1);return}Q.push({id:m.id,g:J[m.job](m.a),pri:m.pri||0});Q.sort((a,b)=>b.pri-a.pri);if(!on)pump()}}
