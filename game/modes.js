/* ---------- practice courts, tournaments and the escape room. build.py drops this inside game.js, so it shares everything there ---------- */
const self=()=>guest||st.who,other=k=>k!==self()?k:ROSTER.find(q=>q!==k&&q!=='chip')||'nova';
const drill=()=>match?.mode==='drill',cup=()=>match?.mode==='cup',esc_=()=>match?.mode==='clutch',endless=()=>drill()&&!!match.endless;
const lastBy=()=>ROSTER.filter(k=>k!==self())[DAY%3];
const bump=(k,id)=>(st[k]??={})[id]??={};
const foeAt=(win,rd=0)=>Cups.foe({win},rd,lvTie(),st.elo.n|0,M.Elo);
// a tournament in progress, for this player. One at a time
const cupNow=()=>{const c=st.cup;return c&&Cups.get(c.id,c.n)&&(c.id!=='week'||c.n===Cups.week(DAY).n)?c:null},cupDef=c=>Cups.get(c.id,c.n),cupDraw=c=>Cups.draw(cupDef(c),c.seed,c.as);
const wk=()=>Cups.week(DAY),cupBest=id=>st.tro?.[id]?.b|0,cupWins=id=>st.tro?.[id]?.n|0,cupOpen=i=>i<1||cupBest(Cups.LIST[i-1].id)>=3||cupWins(Cups.LIST[i].id)>0;     // reach a final and the next one opens
const trophies=()=>Cups.LIST.reduce((a,c)=>a+(cupWins(c.id)?1:0),0)+cupWins('week');
// drills are played at your level: your size of court, your speed of ball, and a partner a little under it for the first star and a little over it for the third
const drillFoe=l=>Math.round(clamp(lvPlay()+[-150,0,150][l-1],580,M.Elo.TOP));
// everything newMatch needs to know about these three modes
function setup(mode,old){
  if(mode==='drill'){const d=Drills.get(old.id),end=old.id==='last',by=end?old.by||lastBy():d.by,l=end?1:clamp(old.lvl|0||1,1,3);
    return{riv:other(by),ven:homeOf(by),lvl:l,foe:drillFoe(l),m:{d:d||{id:'last',name:'Last ball standing',by,keep:'Look first, then press. The balls keep coming.'},by,endless:end,lives:3,dark:!end&&l>1,res:[],combo:0,top:0,keep:true,q:old.ball!=null?[[old.id,+old.ball]]:[],used:[],...(old.ball!=null?{one:[old.id,+old.ball],dark:true}:{}),P:{role:'return',court:'deuce',n:0,you:['',''],opp:['',''],title:d?.name||'Last ball standing',stake:d?.line||'Three misses and you\'re done.'}}}}
  if(mode==='clutch'){const e=Drills.ESC.find(q=>q.id===old.id);return{riv:e.riv,ven:homeOf(e.riv),foe:foeAt([e.win]),m:{e,tb5:!e.game&&!e.games,one:!!e.game,games:e.games?[...e.games]:e.game?[0,0]:[1,1],pts:[...e.pts],n:0,first:0,keys:[],time:'night'}}}
  if(mode==='cup'){const c=cupNow(),D=cupDef(c),rd=c.rd,L=c.live;return{riv:cupDraw(c).foes[rd],ven:D.ven,foe:L?.foe||Cups.foe(D,rd,lvTie(),st.elo.n|0,M.Elo),m:{cup:c.id,wk:c.id==='week'?c.n:0,rd,rid:c.run,cupN:D.name,tb5:!D.full,dark:!!D.dark,time:D.time,games:D.full?[0,0]:[1,1],pts:[0,D.down|0],n:0,first:rd%2,keys:[],...(D.star?{sig:TUNE.star.need}:{}),...(L?{...L,games:[...L.games],pts:[...L.pts]}:{})}}}}
/* ---------- drills: one ball after another ---------- */
// the balls for a round, shuffled. The endless one mixes every kind and never runs out
const BANKS=()=>Drills.BANK,dealt=id=>{const L=(BANKS()[id]||[]).map((e,i)=>[id,i]);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
function nextBall(){
  const m=match,D=Drills;if(!m.q.length)m.q=m.endless?D.LIST.filter(d=>!d.len).flatMap(d=>dealt(d.id).slice(0,4)).sort(()=>Math.random()-.5):dealt(m.d.id);
  M.size(1);       // the saved balls came from a full-size court, so that's where they're rebuilt. rivalNow() puts yours back
  let k=null,spare=null;for(let i=0;i<30&&m.q.length&&!k;i++){const[id,n]=m.q.shift(),d=D.get(id);M.size(1);M.mePlay('chip');M.rival(d.by,2);const q=D.build(M,BANKS()[id][n],HOUSE);if(!q)continue;
    // the right answer can change with the size of court and the partner. If it isn't what this class teaches any more, try another ball
    if(!m.one){M.mePlay(st.who);rivalNow();if(!d.want(q,M.best(q))){spare??=[q,id,n];continue}}k=q;m.now=[id,n]}
  if(!k&&spare){k=spare[0];m.now=spare.slice(1)}
  // none left, or this phone's sums came out different: find a new one
  if(!k){const d=m.endless?D.get('open'):m.d;M.size(1);M.mePlay('chip');M.rival(d.by,2);for(const f of D.find(M,d,HOUSE,Math.random()*1e9|0,900))if(f){k=f.k;break}}
  M.mePlay(st.who);rivalNow();k??=M.start(m.seed+m.res.length*31,m.P,HOUSE);
  return{...k,seed:Math.floor(Math.random()*1e6)+1,fly:null,ratings:HOUSE}}
function drillBall(){
  const m=match,n=m.res.length;if(m.endless){m.lvl=n<8?1:n<18?2:3;m.foe=drillFoe(m.lvl);if(n>=5&&!m.dark&&n<6)Snd.play('dark',{v:.45});m.dark=n>=5}
  dress();{const v=m.ven;if(Art.id!==v)Art.set(v);theme()}Art.set(null,m.endless?['day','late','gold','dusk','night'][Math.floor(n/6)%5]:'day');Phys.surface(SURFS[m.ven]||'hard');
  freshN++;Snd.quiet();Snd.hush(false);Snd.place(Art.id);const k=nextBall();m.P={...m.P,role:k.why==='toss'?'serve':'return',court:k.court||'deuce'};
  g={phase:'in',ttl:m.d.name,fresh:freshN,log:[],mv:null,jn:0};
  if(k.why==='toss'){g.phase='toss';g.t=.7;g.k=k;moveWait(k);openBall(k)}else if(k.why==='serve'){g.phase='toss';g.t=.5;g.k=k;moveWait(k);ui()}else{openBall(k);g.hold=n?.5:.9}
  side();call(n?'':m.d.name,n?'':m.endless?'Three misses and you\'re done.':m.d.line,!!n);bug();ui();sz='';resize()}
// one shot, judged the moment you hit it. The colors come back so you can see where the better spot was
function judge(){
  const m=match,l=g.log.at(-1);g.jn=g.log.length;const serve2=l.k.why==='toss'&&l.k.no===2;if(serve2)return;
  const G3=l.late?0:gradeOf(l.o),p=l.late?0:clamp(l.pts,[0,20,45,90][G3],[19,44,89,100][G3]);l.dp=p;(g.ps??=[]).push(p);const t=Drills.tier(p),need=m.d.len||1;g.word=l.late?null:t===2&&p<Drills.OK?['Too safe','#ffe9a8']:Drills.WORD[t];g.big=t===3;g.shown=true;
  g.over_=g.log.length>=need||!!g.res.fault||!!g.res.end&&!g.res.he;if(!g.over_)return;
  const a=Math.round(g.ps.reduce((x,y)=>x+y,0)/g.ps.length),T3=Drills.tier(a);m.res.push(a);m.used.push(m.now);m.last=l;{m.why=T3===3?Coach.because(l.k,l.best):Coach.key([l],false).text}m.combo=T3===3?m.combo+1:0;m.top=Math.max(m.top,m.combo);if(m.endless&&a<Drills.OK){m.lives--;Snd.play(m.lives>0?'life':'over',{v:.5,when:.15})}
  const x=[3,5,8,10,15,20].includes(m.combo);if(x){Snd.cheer(.7+m.combo*.04);call(m.combo+' in a row!','',true)}else if(l.late)call('Too slow!','Look, press, flick.',true);else if(m.endless&&a<Drills.OK)call(m.lives>0?`${m.lives} ${m.lives===1?'life':'lives'} left`:'Last one!','',true);
  if(T3===3){Snd.play('spot',{v:.2,rate:Math.pow(2,[0,2,4,7,9,12][Math.min(5,m.combo)]/12),when:.1});buzz([8,24,12])}else if(T3<2)buzz(30);
  g.due=T+(m.one?2.6:T3===3?1.15:T3===2?1.45:1.95);bug();ui()}
// runs before the usual step. True means nothing else should move this frame
function drillStep(){
  if(!['out','fin','fault'].includes(g.phase))return false;if(g.log.length>(g.jn|0))judge();if(!g.over_)return false;
  if(T>=g.due){const m=match;if(m.endless?m.lives<=0:m.res.length>=(m.one?1:Drills.N))drillEnd();else drillBall();return true}
  return g.phase==='out'?g.t>=g.Tc-.04:g.phase==='fin'?g.t>=g.fin.T-.04:true}
function drillEnd(){
  if(match.one){const m=match;m.pass=m.res[0]>=Drills.OK;m.won=m.pass?5:0;g={phase:'final'};call('');side();ui();bug();if(location.hash.startsWith('#pick'))history.replaceState(null,'',location.pathname+location.search);return pickDone()}
  const m=match,a=m.res,D=bump('dr',m.d.id);m.score=m.endless?a.length-3:Math.round(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length));m.was=D.b|0;D.n=(D.n|0)+1;
  m.pass=m.endless?m.score>m.was:m.score>=Drills.need(m.d,m.lvl);m.gain=!m.endless&&m.pass&&(D.s|0)<m.lvl;if(m.gain)D.s=m.lvl;m.best=m.score>m.was;D.b=Math.max(D.b|0,m.score);m.won=m.pass?5:0;
  Folks.log({id:`${Folks.me?.id||'guest'}-${Date.now().toString(36)}`,who:Folks.me?.id||'guest',name:Folks.me?.name||'Guest',at:Date.now(),build:BUILD,mode:'drill',drill:m.d.id,lvl:m.endless?0:m.lvl,score:m.score,res:a.slice(0,200),as:st.who,dev:device(),over:1,pts:[]});
  save();g={phase:'final'};call('');if(m.pass)Snd.cheer(1.2);if(m.gain)Snd.play('star'+Math.min(3,m.lvl||1),{v:.55,when:.35});side();ui();bug()}
const chips=(a,c='')=>`<div class="sq ${c}" role="img" aria-label="${a.map(p=>Drills.WORD[Drills.tier(p)][0]).join(', ')}">${a.slice(0,60).map(p=>`<i style="background:rgb(${M.TINT[Drills.tier(p)]})"></i>`).join('')}</div>`;
const squares=a=>{const L=a.map(p=>st.cb?['\u2B1B','\u{1F7E7}','\u{1F7E8}','\u{1F7EA}'][Drills.tier(p)]:Drills.SQ[Drills.tier(p)]);let o='';for(let i=0;i<Math.min(40,L.length);i+=10)o+=(i?'\n':'')+L.slice(i,i+10).join('');return o};
const starMini=n=>`<span class="stars mini">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">${STAR}</i>`).join('')}</span>`,WHAT=['','Colors on','Colors off until you hit','Colors off, quicker, tougher'];
const drillGo=(id,l,t,s)=>`<button class="go" data-drill="${id}" data-lvl="${l}">${t}<small>${s}</small></button>`;
function drillHTML(){
  if(match.one)return pickHTML();
  const m=match,c=CREW[m.by].name;if(m.endless)return`<p class="sub">Last ball standing</p><h2>${m.best?'New best!':m.score>9?'Good run':'Out already?'}</h2><div class="pts"><span class="big">${m.score}</span><p><strong>${m.score===1?'ball':'balls'} survived</strong>${m.best?m.was?`Your old best was ${m.was}.`:'That\'s the one to beat.':`Your best is ${m.was}.`}</p></div>${chips(m.res)}<button class="go" data-drill="last">Go again<small>Every kind of ball. They speed up.</small></button><div class="two"><button class="quiet" data-tell="drill">Challenge a friend</button><button class="quiet" data-open="drills" data-arg="last">Practice courts</button></div>`;
  const l=m.lvl,s=st.dr[m.d.id].s|0,need=Drills.need(m.d,l),after=Drills.LIST[(Drills.LIST.indexOf(m.d)+1)%Drills.LIST.length];
  return`<p class="sub">${c}'s class. ${m.d.name}</p><h2>${m.gain?l===3?'You\'ve mastered it':`Star ${l} is yours`:m.pass?'Still got it':m.score>=need-8?'So close':'Not yet'}</h2>
  <div class="pts"><span class="big">${m.score}</span><p><strong>${m.pass?`You needed ${need}`:`${need} gets you star ${l}`}</strong>${starRow(s)}${m.best&&m.was?`Your best yet.`:m.top>2?`${m.top} great ones in a row.`:''}</p></div>${chips(m.res)}
  <div class="key good"><b>${c} says</b><p>${say2(m.d.keep,m.riv)}</p></div>
  ${m.pass&&l<3?drillGo(m.d.id,l+1,`Go for star ${l+1}`,WHAT[l+1]):m.pass?drillGo(after.id,Math.min(3,(st.dr?.[after.id]?.s|0)+1),`Next: ${after.name}`,`With ${CREW[after.by].name}`):drillGo(m.d.id,l,'Try again',`10 balls. ${WHAT[l]}`)}
  <div class="two three"><button class="quiet" data-tell="drill">Share</button><button class="quiet" data-tell="pick">${Math.min(...m.res)<Drills.OK?'Send the one I missed':'Send one ball'}</button><button class="quiet" data-open="drills">All drills</button></div>`}
// what this ball, or this match, says you should work on
const weakOf=a=>{const f=form(a);return f?f[1][0]:null},fixFor=ph=>Drills.get(Drills.FIX[ph]||'open');
function weakMatch(){const S={};for(const p of match?.rec?.pts||[])for(const s of p.shots){const k=s[0],q=S[k]??=[0,0];q[0]++;q[1]+=s[12]?.25:Math.max(0,(s[7]||0)-(s[6]||0))}const L=Object.entries(S).filter(([k,v])=>v[0]>=2&&Drills.FIX[k]).map(([k,v])=>[k,v[1]/v[0]]).sort((a,b)=>b[1]-a[1]);return L[0]&&L[0][1]>.05?L[0][0]:null}
const fixBtn=ph=>{if(!ph)return'';const d=fixFor(ph),s=st.dr?.[d.id]?.s|0;return`<button class="quiet fixit" data-drill="${d.id}" data-lvl="${Math.min(3,s+1)}">Fix your ${{def:'defense',neu:'rally shots',att:'attack',net:'net play',serve:'serve'}[ph]}<small>${d.name}, ten balls with ${CREW[d.by].name}</small></button>`};
/* ---------- the practice page: drills, escapes, and the endless one ---------- */
function drillsHTML(){
  if(!owns())return offerHTML('drills');
  const tab=['esc','last'].includes(arg)?arg:'dr',T0=Drills.LIST.reduce((a,d)=>a+(st.dr?.[d.id]?.s|0),0),tabs=`<div class="tabs t3">${[['dr','Drills'],['esc','Escapes'],['last','Endless']].map(([i,t])=>`<button data-open="drills" data-arg="${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</div>`;
  if(tab==='esc'){const L=Drills.ESC,n=L.filter(e=>st.esc?.[e.id]?.w).length;return`<h2>Escape room</h2>${tabs}<p class="lead">Matches that are nearly lost. Get out of them.</p><div class="esc">${L.map((e,i)=>{const q=st.esc?.[e.id]||{},o=i<1||!!st.esc?.[L[i-1].id]?.w||!!q.w;return`<button data-esc="${e.id}" ${o?'':'disabled'} class="${o?'':'off'}"><img src="img/p-${e.riv}.png" alt="" width="150" height="170"><span><b>${e.name}</b><small>${o?say2(e.say,e.riv):'Get out of the one before first'}</small></span><em class="${q.w?'out':''}">${q.w?`Out<br>try ${q.w}`:o?q.t?`${q.t} ${q.t===1?'try':'tries'}`:'Go':PAD}</em></button>`}).join('')}</div><p class="note">${n} of 5 escaped. Your level doesn't move in here.</p>`}
  if(tab==='last'){const b=st.dr?.last;return`<h2>Last ball standing</h2>${tabs}<div class="face"><img class="v" src="img/${homeOf(lastBy())}.jpg" alt="" width="300" height="200"><img class="p" src="img/p-${lastBy()}.png" alt="" width="222" height="252"></div><p class="lead">Every kind of ball, in any order. Three bad picks and you're done. The colors go away after five, and the balls speed up.</p>${b?.b?`<div class="pts"><span class="big">${b.b}</span><p><strong>Your best</strong>${b.n} ${b.n===1?'run':'runs'} so far</p></div>`:''}<button class="go" data-drill="last">Start<small>${b?.b?`Beat ${b.b}`:'How long can you last?'}</small></button>`}
  const w=weakOf(st.agg),wd=w&&fixFor(w);
  return`<h2>Practice courts</h2>${tabs}${wd?`<button class="go weak" data-drill="${wd.id}" data-lvl="${Math.min(3,(st.dr?.[wd.id]?.s|0)+1)}">Fix your ${WK[w]}<small>${wd.name}, ten balls with ${CREW[wd.by].name}</small></button>`:''}
  <div class="cls">${Drills.COACHES.map(([k,t])=>`<section><img src="img/p-${k}.png" alt="" width="150" height="170"><h3>${CREW[k].name}<small>${t}</small></h3><div>${Drills.LIST.filter(d=>d.by===k).map(d=>{const s=st.dr?.[d.id]?.s|0;return`<button data-drill="${d.id}" data-lvl="${Math.min(3,s+1)}" aria-label="${d.name}, ${s} of 3 stars"><span>${d.name}</span>${starMini(s)}</button>`}).join('')}</div></section>`).join('')}</div><p class="note">${T0} of 36 stars. Ten balls each. Star 1 has the colors on, then they go away.</p><div class="two">${qt('train','Coached points','Five, start to finish')}${qt('spins','Three spins','What each flick does')}</div>`}
const say2=(t,r)=>hue(about(t,r));
/* ---------- tournaments ---------- */
const daysTo=n=>n===1?'tomorrow':`in ${n} days`;
function cupsHTML(){
  if(!owns())return offerHTML('cups');
  const c=cupNow(),w=wk(),W=Cups.weekend(w.on?w.n:w.n+1),mine_=st.wk?.n===w.n?st.wk:null,shelf=(id,i)=>{const C=Cups.get(id),n=cupWins(id),o=cupOpen(i);return`<button data-open="cup" data-arg="${id}" class="${n?'won':o?'':'off'}" aria-label="${C.name}${n?`, won ${n}`:o?'':', locked'}"><img src="img/t-${id}.png" alt="" width="240" height="280" decoding="async"><b>${C.name}</b><small>${n?n>1?`Won ${n} times`:'Won':o?cupBest(id)?['','Quarterfinal','Semifinal','Final'][cupBest(id)]+' so far':C.rule:PAD+'Reach the '+Cups.LIST[i-1].name.replace(/^The /,'')+' final'}</small></button>`};
  return`<h2>Tournaments</h2>${c?`<button class="go rec" data-cup="go"><i class="pick">You're still in</i><span>${Cups.ROUND[c.rd]}: ${CREW[cupDraw(c).foes[c.rd]].name}</span><small>${cupDef(c).name}${c.live?`, ${liveCup(c)}`:''}</small></button>`:'<p class="lead">Three rounds. One loss and you\'re out. Every trophy has its own rule.</p>'}
  <button class="wkend ${w.on?'on':''}" data-open="cup" data-arg="week"><img src="img/${W.ven}.jpg" alt="" width="300" height="200"><img class="t" src="img/t-week.png" alt="" width="240" height="280"><span><b>Weekend Cup</b><small>${w.on?mine_?.done?mine_.won?'You won it. See you next Friday.':`You went out in the ${Cups.ROUND[mine_.rd].toLowerCase()}`:`${w.left===1?'Last day':`${w.left} days left`}. ${W.rule}.`:`Starts ${daysTo(w.wait)}. ${W.rule}.`}</small></span>${cupWins('week')?`<em>${cupWins('week')}</em>`:''}</button>
  <div class="shelf">${Cups.LIST.map((q,i)=>shelf(q.id,i)).join('')}</div>`}
const liveCup=c=>cupDef(c).full?liveBy(c.live).toLowerCase():c.live.pts.join('-');
const nm=k=>k==='you'?esc(Folks.me?.name||'You'):CREW[k]?.name||k;
// the draw, filled in as far as you've got. won is how far you are, out means that's where it ended
function bracket(c,opt={}){
  const d=cupDraw(c),R=c.res||[],line=(k,s,w,hot)=>`<p class="${w===1?'w':w===0?'l':''} ${k==='you'?'me':''} ${hot?'hot':''}">${CREW[k]||k==='you'?`<img src="img/p-${k==='you'?c.as:k}.png" alt="" width="150" height="170">`:'<i></i>'}<span>${nm(k)}</span><b>${s??''}</b></p>`,box=([a,b,s],hot)=>`<div>${line(a,s?.[0],s?+(s[0]>s[1]):null,hot)}${line(b,s?.[1],s?+(s[1]>s[0]):null)}</div>`,mine_=(i,o)=>['you',o,R[i]];
  const done=R.length,F=[mine_(0,d.foes[0]),...d.first.slice(1)],S1=d.semi(),semi=done>0&&R[0][0]>R[0][1],fin=done>1&&R[1][0]>R[1][1],dash='<div class="tbd"><p><i></i><span></span></p><p><i></i><span></span></p></div>';
  return`<div class="draw" aria-label="The draw"><section>${F.map((m,i)=>box(m,!i&&!done)).join('')}</section><section>${semi?box(mine_(1,d.foes[1]),done===1):dash}${semi?box(done>1?S1[1]:S1[1].slice(0,2)):dash}</section><section>${fin?box(mine_(2,d.foes[2]),done===2):dash}</section></div>`}
function cupHTML(id){
  const w=wk(),week=id==='week',D=Cups.get(id,w.on?w.n:w.n+1),i=Cups.LIST.findIndex(q=>q.id===id),c=cupNow(),here=c&&c.id===id&&(!week||c.n===w.n),o=week?w.on:cupOpen(i),used=week&&st.wk?.n===w.n&&st.wk.done,F=Cups.foes(D,self()),n=cupWins(id);
  return`<div class="cupH"><img class="v" src="img/${D.ven}.jpg" alt="" width="300" height="200"><img class="t" src="img/t-${id}.png" alt="" width="240" height="280"></div><h2>${D.name}</h2><p class="sub">${Art.V[D.ven].name}${n?`. Won ${n===1?'once':n+' times'}`:''}</p><p class="lead"><strong>${D.rule}.</strong> ${D.how}</p>
  ${here?bracket(c):`<div class="path3">${F.map((k,j)=>`<div><img src="img/p-${k}.png" alt="" width="150" height="170"><b>${CREW[k].name}</b><small>${Cups.ROUND[j]}</small></div>`).join('')}</div>`}
  ${here?`<button class="go" data-cup="go">${Cups.ROUND[c.rd]}<small>Against ${CREW[cupDraw(c).foes[c.rd]].name}</small></button><button class="quiet" data-cup="quit">Withdraw</button>`:!o?`<button class="go" disabled>${week?`Starts ${daysTo(w.wait)}`:'Locked'}<small>${week?'Friday to Sunday, every week':`Reach the ${Cups.LIST[i-1].name.replace(/^The /,'')} final to open it`}</small></button>`:`<button class="go" data-cup="${id}">${used?'Play it for practice':'Enter the draw'}<small>${week?used?'Your first run is the one that counts':'Your first run goes on the leaderboard':c?`This ends your run at the ${cupDef(c).name.replace(/^The /,'')}`:'Three wins takes the trophy'}</small></button>`}
  ${week&&Folks.site?'<button class="quiet" data-open="board" data-arg="week">Weekend leaderboard</button>':''}<button class="quiet" data-open="cups">All tournaments</button>`}
function enter(id){
  const week=id==='week',n=week?wk().n:0,D=Cups.get(id,n),count=week&&st.wk?.n!==n;st.cup={id,n,rd:0,as:self(),seed:week?D.seed:Math.floor(Math.random()*1e6)+1,run:Date.now().toString(36),res:[],av:[],live:null,...(count?{first:1}:{})};if(count)st.wk={n,run:st.cup.run,rd:0};save();playCup()}
const playCup=()=>{const c=cupNow();if(!c)return sheet('cups');shut();newMatch('cup',{})};
// the round is over. Through to the next one, home, or holding the trophy
function cupRound(){
  const m=match,c=cupNow();if(!c||c.run!==m.rid)return;const w=m.won>2,f=m.fin||m.games,D=cupDef(c),T1=bump('tro',c.id);m.c={...c,res:[...c.res,m.tb5?[...f]:[...m.games]]};c.res=m.c.res;c.av.push(m.score);c.live=null;m.rdWas=c.rd;T1.b=Math.max(T1.b|0,c.rd+1+(w&&c.rd<2?1:0));
  if(w&&c.rd<2){c.rd++;m.on=1}else{m.shot=Math.round(c.av.reduce((a,b)=>a+b,0)/c.av.length);if(w){T1.n=(T1.n|0)+1;T1.at??=DAY;m.prize=c.id;m.firstT=T1.n===1;st.wins++}st.cup=null}
  if(c.first&&st.wk){st.wk={...st.wk,rd:m.rdWas,won:w&&m.rdWas===2?1:0,done:m.on?0:1,score:Math.round(c.av.reduce((a,b)=>a+b,0)/c.av.length)}}
  save();if(w&&!m.on)champ()}
const champ=()=>{g.bits=calm?null:Array.from({length:110},(_,i)=>[Math.random(),-Math.random()*.6,.16+Math.random()*.28,Math.random()*7,i%4]);Snd.cheer(1.6);Snd.play('trophy',{v:.62,when:.2});call('Champion!',match.cupN)};
function champPaint(){const t=g.st=(g.st??1)+DT;scene({view:'home',shoot:1,prize:match.prize,st:t,cheer:1,still:calm,ball:null});if(t>5&&$('call').textContent)call('');
  if(g.bits){const c=Art.c,[W,H]=Art.size(),cs=[Art.v.trim,'#fff',Art.v.you.a,'#ff8f7a'];g.bits.forEach(q=>{const y=((q[1]+(t-1)*q[2])%1.2)*H*1.1;c.save();c.translate(q[0]*W+Math.sin(t*3+q[3])*9,y);c.rotate(q[3]+t*4);c.fillStyle=cs[q[4]];c.fillRect(-4,-2.5,8,5);c.restore()})}}
const cupNext=id=>{const i=Cups.LIST.findIndex(q=>q.id===id),q=Cups.LIST[i+1];return i>=0&&q&&!cupBest(q.id)?` The ${q.name.replace(/^The /,'')} is open.`:''};
function cupFinal(){
  const m=match,w=m.won>2,c=m.c||{as:st.who,id:m.cup,n:m.wk,seed:1,res:[],rd:m.rd},ln=m.tb5?sc(w?m.fin:[...m.fin].reverse()):sc(w?m.games:[...m.games].reverse()),D=Cups.get(m.cup,m.wk);
  if(m.prize)return`<p class="sub">${m.firstT?'First time. ':`Title number ${cupWins(m.cup)} here. `}${moved()||rated()}</p><h2>You won the ${D.name.replace(/^The /,'')}</h2><p class="lead">You beat ${cupDraw(c).foes.map(k=>CREW[k].name).join(', ').replace(/, ([^,]*)$/,' and $1')}. Shot score <strong>${m.shot}</strong>.${cupNext(m.cup)}</p><button class="go" data-tell="cup">Show it off<small>Send your trophy to a friend</small></button><div class="two"><button class="quiet" data-open="cups">Trophy shelf</button>${qt('home','Home')}</div>`;
  if(m.on){const d=cupDraw(cupNow()),k=d.foes[cupNow().rd];return`<p class="sub">You win ${ln}. ${moved()||rated()}</p><h2>Into the ${Cups.ROUND[cupNow().rd].toLowerCase()}</h2>${bracket(cupNow())}<button class="go" data-cup="go">${Cups.ROUND[cupNow().rd]}: ${CREW[k].name}<small>${say2(SCOUT[k][1],k)}</small></button>${qt('home','Take a break','Your place is saved')}`}
  const ph=weakMatch();return`<p class="sub">${D.name}. {R} wins ${ln}</p><h2>Out in the ${Cups.ROUND[m.rd].toLowerCase()}</h2>${bracket(c)}<button class="go" ${m.cup==='week'?'data-open="board" data-arg="week"':`data-cup="${m.cup}"`}>${m.cup==='week'?'See the leaderboard':'Enter again'}<small>${m.cup==='week'?'Your first run is the one that counts':'New draw, same trophy'}</small></button>${fixBtn(ph)||''}<div class="two"><button class="quiet" data-open="cups">All tournaments</button>${qt('home','Home')}</div>`}
/* ---------- the escape room ---------- */
function escEnd(){const m=match,q=bump('esc',m.e.id);q.t=(q.t|0)+1;m.try=q.t;if(m.won>2&&!q.w){q.w=q.t;m.gain=true}save()}
function escHTML(){const m=match,w=m.won>2,L=Drills.ESC,nx=L[L.indexOf(m.e)+1];return`<p class="sub">Escape room. ${m.e.name}</p><h2>${w?'You got out':'Locked in'}</h2><p class="lead">${w?`${say2(m.e.say,m.riv).split('. ')[0]}, and you still won it. ${m.gain?`It took ${m.try===1?'one try. One!':m.try+' tries.'}`:''}`:`That was try ${m.try}. ${say2(SCOUT[m.riv][1],m.riv)}`}</p>${w&&nx?`<button class="go" data-esc="${nx.id}">Next: ${nx.name}<small>${say2(nx.say,nx.riv)}</small></button>`:`<button class="go" data-esc="${m.e.id}">${w?'Do it again':'Try again'}<small>${say2(m.e.say,m.riv)}</small></button>`}${w?'<button class="quiet" data-tell="esc">Tell somebody</button>':fixBtn(weakMatch())}<div class="two"><button class="quiet" data-open="drills" data-arg="esc">Escape room</button>${qt('home','Home')}</div>`}
// words to send
function brags(k){const m=match;if(k==='me')return`I'm level ${club(st.elo.r).at} in Swing Theory Tennis. What are you?\n${LINK}`;if(k==='drill')return m.endless?`Swing Theory Tennis, Last Ball Standing: ${m.score}\n${squares(m.res)}\nHow long can you last?\n${LINK}`:`Swing Theory Tennis, ${m.d.name}: ${m.score}/100\n${squares(m.res)}\n${LINK}`;
  if(k==='esc')return`Swing Theory Tennis: I was ${m.e.pts[0]?m.e.pts.join('-'):m.e.game?'love-40':'0-4'} down against ${CREW[m.riv].name} and got out${m.gain?m.try===1?' on the first try':` on try ${m.try}`:''}. Your turn.\n${LINK}`;
  return`\u{1F3C6} I won the ${m.cupN.replace(/^The /,'')} in Swing Theory Tennis. Beat ${cupDraw(m.c).foes.map(q=>CREW[q].name).join(', ').replace(/, ([^,]*)$/,' and $1')}, shot score ${m.shot}.\n${LINK}`}
// every button in these pages. True if it was one of ours
function modeTap(d,b){
  if((d.drill&&d.ball==null||d.esc||d.cup)&&!owns()){sheet('offer',d.cup?'cups':'drills');return true}
  if(d.drill){shut();newMatch('drill',{id:d.drill,lvl:+d.lvl||1,...(d.ball!=null?{ball:+d.ball}:{})});return true}
  if(d.esc){shut();newMatch('clutch',{id:d.esc});return true}
  if(d.cup){if(d.cup==='go')playCup();else if(d.cup==='quit'){if(st.wk&&cupNow()?.first)st.wk.done=1;st.cup=null;save();sheet('cups')}else enter(d.cup);return true}
  if(d.tell){if(d.tell==='pick'){const[i,n]=match.one||worst();tell(b,pickText(i,n))}else shareCard(b,d.tell,brags(d.tell));return true}return false}
// the ball you did worst on, to send to somebody
const worst=()=>{const m=match,i=m.res.indexOf(Math.min(...m.res));return m.used[i]||m.used[0]};
/* ---------- what a drill looks like on court ---------- */
const NO_DOT='<i class="off"></i>';
function drillBug(){
  const m=match,on=g.phase!=='final'&&!Rep.on&&!m.one,a=m.res,s=a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;$('bug').hidden=!on;$('pips').hidden=!on;if(!on)return;
  $('bug').innerHTML=m.endless?`<span>${NO_DOT}Survived</span><span class="p">${a.length-(3-m.lives)}</span>${st.dr?.last?.b?`<span class="g">Best ${st.dr.last.b}</span>`:''}`:`<span>${NO_DOT}Score</span><span class="p">${s}</span><span class="g">Need ${Drills.need(m.d,m.lvl)}</span>`;
  $('pips').innerHTML=m.endless?[1,2,3].map(i=>`<i class="${i<=m.lives?'w':'l'}"></i>`).join(''):Array.from({length:Drills.N},(_,i)=>i<a.length?`<i style="background:rgb(${M.TINT[Drills.tier(a[i])]})"></i>`:`<i class="${i===a.length?'now':''}"></i>`).join('');$('pips').className=m.endless?'':'ten'}
// yours, and where the best one was
function drillMarks(){
  const l=g.log.at(-1);if(!l||!g.over_||g.t<.12)return;const C=Art,o=l.o,B=l.best,t=Drills.tier(l.dp|0),y=C.P(o.tx,-o.ty),b=C.P(B.tx,-B.ty),near=Math.abs(y[0]-b[0])<78&&Math.abs(y[1]-b[1])<30;
  if(l.late){C.reticle(B.tx,-B.ty,.5,.6,'#ffffff',0,true);C.label(b[0],b[1]-14,'Best','#10264a',18,'#e6f034');return}
  C.reticle(o.tx,-o.ty,.45,.55,TONE[t],0,true);if(t===3)return;C.reticle(B.tx,-B.ty,.5,.6,'#ffffff',0,true);C.label(b[0],b[1]-14,{top:'Up',slice:'Down',flat:'Tap',power:'Tap twice'}[B.spin]+' here','#10264a',17,'#e6f034');C.label(y[0],y[1]+(near?30:-14),'Yours','#fff',16,'rgba(13,24,54,.92)')}
function drillHint(){
  const m=match,n=m.res.length;$('tag').hidden=false;$('tag').innerHTML=m.one?'<b>One ball</b> Your pick':m.endless?`<b>${m.d.name}</b> Ball ${n+(g.over_?0:1)}`:`<b>${m.d.name}</b> ${Math.min(Drills.N,n+(g.over_?0:1))} of ${Drills.N}`;
  if(g.over_){const l=g.log.at(-1),ok=Drills.tier(l.dp|0)===3;return hint(l.late?'Too late. You can aim the moment he hits it.':ok?m.d.len&&g.log.length>1?'That\'s the plan working.':Math.sign(Math.round(l.o.tx/1.5))===Math.sign(Math.round(l.best.tx/1.5))?Coach.because(l.k,l.best):'Nice. That side works too.':Coach.key([l],false).text)}
  if(m.one&&!g.over_){return hint(g.aim?g.aim.o?.kind==='lob'?LOBSAY:'Now flick up for topspin, down for slice, or let go for flat.':g.pick?g.pick.name+'.':g.phase==='toss'?'Here it comes.':'What would you hit? Press a spot on the far side.')}
  if(g.phase==='toss')return hint(g.k.why==='toss'?'Watch which way he leans.':'Here comes his serve.');
  if(live()){if(g.aim)return hint(g.k.why==='toss'?'Tap for flat, flick up to kick it, or down to slice it.':g.k.smash||g.k.volley?'Tap to punch it. Tap twice for power.':g.aim.o?.kind==='lob'?LOBSAY:'Flick up for topspin, down for slice, or tap for flat.');return hint(g.waiting&&g.k.why!=='toss'?'Quick! Press a spot, then tap or flick.':m.d.len&&g.log.length?'And now the second one.':m.endless?'Look at your rival, then press the best spot.':m.d.line)}
  hint(g.pick?g.pick.name+'.':m.d.line)}
