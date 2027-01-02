// a function, not a bare block: Safari on iOS 16 loses track of names in a block this big, and nothing would start
(()=>{
const $=id=>document.getElementById(id),M=Match,clamp=Sim.clamp,cv=$('cv'),HALF=Sim.HALF;
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),pc=v=>Math.round(v*100)+'%',esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=()=>innerWidth<960;
/* ---------- what is remembered ---------- */
const SHOTS=[['sf','Flat serve'],['ss','Slice serve'],['sk','Kick serve'],['fc','Forehand crosscourt'],['fl','Forehand down the line'],['bc','Backhand crosscourt'],['bl','Backhand down the line'],['ang','Short angles'],['vol','Volleys and smashes'],['drop','Drop shot'],['lob','Lob']];
const HOUSE={sf:3,ss:4,sk:2,fc:4,fl:3,bc:3,bl:3,ang:3,vol:3,drop:2,lob:3};   // everyone plays the daily with these
const STYLES={'All-rounder':{sf:3,ss:3,sk:3,fc:3,fl:3,bc:3,bl:3,ang:3,vol:3,drop:3,lob:3},'Big server':{sf:5,ss:4,sk:3,fc:4,fl:3,bc:2,bl:2,ang:2,vol:3,drop:2,lob:2},'Counterpuncher':{sf:2,ss:3,sk:4,fc:4,fl:3,bc:4,bl:4,ang:3,vol:2,drop:2,lob:4},'Net rusher':{sf:4,ss:4,sk:3,fc:3,fl:3,bc:3,bl:2,ang:3,vol:5,drop:4,lob:3}};
const now0=new Date,DAY=now0.getFullYear()*1e4+(now0.getMonth()+1)*100+now0.getDate();
const st={ratings:{...HOUSE},stars:{},full:0,streak:null,sigT:0,ven:'beach',cove:0,mute:false,music:true,daily:null,taught:false,live:null,coached:false,duel:null,step:0,who:'chip',wins:0,seenU:0,wonDay:0,moved:0,hot:0,thin:0,thinN:0,spun:0,spinAsk:0,kept:null,elo:null,sure:0,agg:null,anon:0,cb:0,last:null,dev:null,dr:{},esc:{},tro:{},cup:null,wk:null,days:0,ask:null,fnew:0,rated:0,lockN:0,lv:null,lvS:0,mix:null};
const KEEP=['cb','duel','stars','full','streak','sigT','cove','ven','mute','music','daily','taught','live','coached','step','who','wins','seenU','wonDay','moved','hot','thin','thinN','spun','spinAsk','kept','elo','sure','agg','anon','last','dev','dr','esc','tro','cup','wk','days','ask','fnew','rated','lockN','lv','lvS','mix'];
const BLANK=JSON.parse(JSON.stringify(st));
// takes in saved progress, and mends anything an older copy left behind
function adopt(o,device){for(const k of KEEP)if(k in o&&(device||!['mute','music','mix'].includes(k)))st[k]=o[k];if(!('coached'in o)&&o.taught&&(o.daily||o.live))st.coached=true;Object.assign(st.ratings,o.ratings||{});if(SHOTS.every(([k])=>st.ratings[k]===HOUSE[k]))Object.assign(st.ratings,STYLES['All-rounder']);if(st.live&&!(st.live.games?.length===2&&st.live.pts?.length===2&&st.live.games.every(v=>v<2)))st.live=null;if(!st.daily?.fin)st.daily=null;if(st.taught&&(st.spun||st.step))st.coached=true}
try{adopt(JSON.parse(Box.get('roos')||'{}'),true)}catch{}
let guest=null;      // who you'd picked, while somebody else stands in
// some browsers inside other apps won't store anything on the phone. The server still has to hear about it
const save=()=>{const o={ratings:st.ratings};for(const k of KEEP)o[k]=st[k];if(guest)o.who=guest;Box.set('roos',JSON.stringify(o));try{if(!LAB)Folks.keep(o)}catch{}};
const mend=()=>{if(!(st.elo?.r>0))st.elo=M.Elo.start();st.lv=M.Elo.chosen(st.lv);if(!st.stars||typeof st.stars!=='object')st.stars={};if(!CREW[st.who])st.who='chip';if(!st.cove){st.cove=1;st.ven='beach';st.who='chip'}if(!Art.V[st.ven])st.ven='beach'};
if(!(st.elo?.r>0))st.elo=M.Elo.start();
if(!st.cove){st.cove=1;st.ven='beach';st.who='chip'}
if(!Art.V[st.ven])st.ven='beach';
/* ---------- the players and courts you win ---------- */
// Miko Rally's id is hana and Kay Popp's is dasi, from before they were renamed. Leave the ids alone: saved games, challenge codes and Game Center awards use them
const CREW={
 chip:{name:'Chip',full:'Chip Chargewell',sir:'Mr. Chargewell',line:'212 rescues. Four were necessary.'},
 lobbo:{name:'Lobbo',full:'Lobbo Topspinelli',sir:'Mr. Topspinelli',line:'Learned to lob by moonlight. Owns the place now.',r:{sf:3,ss:4,sk:4,fc:4,fl:3,bc:4,bl:3,ang:3,vol:3,drop:5,lob:5}},
 nova:{name:'Nova',full:'Nova Encore',sir:'Ms. Encore',line:'Nobody booked her. She bought the building.',r:{sf:3,ss:3,sk:4,fc:5,fl:4,bc:4,bl:4,ang:5,vol:3,drop:3,lob:3}},
 ace:{name:'Ace',full:'Ace Launchpad',sir:'Mr. Launchpad',line:'Sixty-one rockets down. Feeling good about the next one.',r:{sf:5,ss:4,sk:4,fc:5,fl:5,bc:3,bl:3,ang:3,vol:3,drop:1,lob:2}},
 hana:{name:'Miko',full:'Miko Rally',sir:'Ms. Rally',line:'The wall finally entered a tournament.',r:{sf:2,ss:4,sk:3,fc:4,fl:4,bc:5,bl:4,ang:3,vol:3,drop:3,lob:4}},
 dasi:{name:'Kay',full:'Kay Popp',sir:'Ms. Popp',line:'Nine years of rehearsal. This is the show.',r:{sf:3,ss:4,sk:5,fc:5,fl:4,bc:4,bl:3,ang:4,vol:2,drop:2,lob:3}}};
if(!st.stars||typeof st.stars!=='object')st.stars={};
// a second set of map colors for anyone who can't tell red from green. The words change with them, everywhere but inside a tag
const HUE={green:'purple',red:'black',Green:'Purple',Red:'Black'},hue=t=>st.cb?String(t).replace(/<[^>]*>|\b(?:[Gg]reen|[Rr]ed)\b/g,w=>HUE[w]||w):t;
const paint2=()=>{M.tint(st.cb);TONES[st.cb?1:0].forEach((c,i)=>TONE[i]=c)},recolor=()=>{st.cb=st.cb?0:1;paint2();if(g.k&&g.map&&mapOn())g.mapper=chart(g.k);save()};
const key4=()=>`<span class="key4">${[[3,'Great shot'],[2,'Safe'],[1,'Risky'],[0,'Usually misses']].map(([i,t])=>`<span><i style="background:rgb(${M.TINT[i]})"></i>${t}</span>`).join('')}</span>`,cbBtn=()=>`<button class="quiet" data-cb="1">${st.cb?'Back to the usual colors':'Colors hard to tell apart?'}<small>${st.cb?'The map is set for color blindness':'Set the map for color blindness'}</small></button>`;
const buzz=p=>{try{window.Native?Native.buzz(p):navigator.vibrate?.(p)}catch{}};
const BUILD='2027-01-02j',LINK=/*LINK*/'https://claude.ai/artifact/4eupfkP8733wBUug9ropDo';
const starsOf=id=>st.stars[id]|0,total=()=>TOUR.reduce((a,s)=>a+starsOf(s.id),0),need2=k=>BONUS.find(b=>b[1]===k)?.[0]||0;
const has=k=>k==='chip'||k==='beach'||(k in CREW?starsOf(k)>0:TOUR.some(s=>s.ven===k)?starsOf(TOUR.find(s=>s.ven===k).id)>0:total()>=need2(k));
const opened=i=>i===0||starsOf(TOUR[i].id)>0||starsOf(TOUR[i-1].id)>0,stop1=()=>TOUR.find((s,i)=>opened(i)&&!starsOf(s.id))||TOUR.reduce((a,b)=>starsOf(b.id)<starsOf(a.id)?b:a);
if(!CREW[st.who]||!has(st.who))st.who='chip';if(!has(st.ven))st.ven='beach';
const me=()=>CREW[st.who].name,mine=()=>({...(CREW[st.who].r||st.ratings)});
// who's across the net. On the home screen it's whoever you play next
const riv=()=>match?.riv||(()=>{const r=stop1().id;return r!==st.who?r:st.who==='chip'?'lobbo':'chip'})(),say=t=>hue(about(t,riv(),!match).replace(/\{Y\}/g,me()));
const dress=()=>{window.World?.who?.(st.who);window.World?.rival?.(riv())};
// a win at a tour stop is worth a star, up to three. Each star makes them tougher next time
function earn(){const m=match;m.unlock=null;if(m.mode!=='set'||!m.stop||m.won<3)return;st.wins++;const was=starsOf(m.riv),mine0=has(m.riv),T0=total();if(m.lvl>was){st.stars[m.riv]=m.lvl;m.gain=true;if(!was&&!mine0)m.unlock=[0,'who',m.riv];const b=BONUS.find(b=>b[0]>T0&&b[0]<=total());if(b)m.bonus=b[1]}}
let g={phase:'home'},match=null,T=0,last=0,db=null;
/* ---------- replays ---------- */
// ad is the last line of every replay and its video. On the website it says "coming" until settings.json has the App Store link
const Rep=Replay({gl:()=>$('gl'),cv:()=>cv,ad:()=>inApp()||Gate.ios?'Get Swing Theory Tennis on the App Store':'Swing Theory Tennis, coming to the App Store',show(){if(Rep.on)call('');side();bug();ui()},progress(n){const e=$('repP');if(e)e.textContent=n+'%'},
  note(how){vidHow=how;st.dev=device();save()},
  back(){match?.unlock&&g.phase==='final'?World.who(match.unlock[2]):dress();theme()},
  video(u){const d=$('sheet');$('sheetIn').innerHTML='<h2>Your video</h2><video class="out" controls playsinline></video><p class="lead">Press and hold the video to save it.</p><button class="go" data-done="1">Done</button>';d.querySelector('video').src=u;if(!d.open){d.showModal?.();ring0(d)}}});
// a dance for whoever won it, their own one when it settled something
const danceOf=(who,big)=>{const A=World.EMOTES||{},L=Object.keys(A).filter(k=>A[k].win&&!A[k].rare&&(!A[k].by||A[k].by===who)),own=L.filter(k=>A[k].by),P=big&&own.length?own:L,k=P[Math.floor(Math.random()*P.length)]||'disco';return danceAs(k)},danceAs=k=>{const m=World.EMOTES?.[k]||{};return{k,len:clamp(m.len||3,2.6,4.4),tune:m.tune,cues:m.cues||[]}};
function keep(r){const m=match,y=Folks.me?.name||me(),h=CREW[riv()].name,w=r.won,over=set()&&m.over,f=over?(tie()||m.fin?m.fin:m.games):null,who=w?y:h;
  Rep.end({won:w,who:st.who,riv:riv(),ven:Art.id,time:Art.time,title:say(over?'Match point':/^\d+-\d+$/.test(g.ttl||'')&&tie()?'Tiebreak, '+g.ttl:g.ttl||'Your point'),names:`${y} vs ${h}`,result:over?`${who} wins ${Math.max(...f)}-${Math.min(...f)}`:set()&&m.game?`Game to ${who}`:`${who} wins the point`,pic:g.fin?.pic||null,dance:danceOf(w?st.who:riv(),over||m.game),v:w?(['winner','ace'].includes(r.end)?3:0)+(g.log.some(l=>l.sig)?4:0)+g.log.length*.6+(over?2:m.game?1:0):g.log.length*.25})}
// the two buttons on the court picture. They wait for a new player's introduction to finish
function repUI(){const ph=g.phase;$('repB').hidden=ph==='result'&&set()||!(['result','final'].includes(ph)&&Rep.has()&&!Rep.on&&P3())||ph==='final'&&!!match.unlock&&!(g.rv&&T-g.rv.t0>4)}
function repHTML(){const q=Rep.state(),ph=matchMedia('(pointer:coarse)').matches;return`${q.fail?'<p class="lead">This browser can\'t make a video, but you can watch it as often as you like.</p>':`<button class="go" data-a="clip" ${q.making?'disabled':''}>${q.making?'Making your video':'Save video'}<small id="repP">${q.making?q.over?'Almost ready':q.pct+'%':q.say||(ph?'Keep it or send it to a friend':'Goes to your downloads')}</small></button>`}<div class="two${Rep.two()?' three':''}"><button class="quiet" data-a="replay">Watch again</button>${Rep.two()?`<button class="quiet" data-a="${q.best?'rlast':'rbest'}">${q.best?'Last point':'Best point'}</button>`:''}<button class="quiet" data-a="rdone">Done</button></div>`}
/* ---------- geometry of the ball and the players ---------- */
const TOSS=1,LAG=.1,WIN=k=>k.why==='toss'?3.1:feed(k).Tc-LAG;   // seconds you get, and how long the racket takes to come through
// The ball flies at real speed. If you haven't picked by the time it's close, everything slows down to give you a moment. The tougher the match, the shorter the moment
const SLOW=()=>lesson()?.2:tips()?[.16,.10,.07][PLAN().help]:match.foe?M.Elo.mid(TUNE.clock.slow,M.Elo.at(match.foe)):TUNE.clock.slow[match.lvl||2],SPEED=()=>{if(g.k.why==='toss')return .9;const r=feed(g.k).Tc-g.t;const L=match?.lock===1;return lerp(SLOW()*(L?TUNE.lock.slow:1),1,sm(TUNE.clock.to,L?TUNE.lock.from:TUNE.clock.from,r))};
const at=(P,t)=>{const i=clamp(t/.02,0,P.length-1),a=P[Math.floor(i)],b=P[Math.ceil(i)],u=i%1;return{x:lerp(a[1],b[1],u),v:lerp(a[2],b[2],u),y:lerp(a[3],b[3],u)}};
const P3=()=>!!window.World?.ready;                // the court has finished loading
// at the end of a hard run he slides into it: W is out wide in an open stance, D is a long lunge for a short one. Same shot, different body
const SLID={W:{fh:'fhW',bh:'bhW',sfh:'sfhW',sbh:'sbhW'},D:{fh:'dfh',bh:'dbh',sfh:'dfh',sbh:'dbh'}},strokeOf=(k,spin)=>{const b=plainOf(k,spin);return SLID[k.sty]?.[b]||b};
const plainOf=(k,spin)=>k.why==='toss'?'serve':k.smash?'smash':k.volley?(k.wing==='F'?'vfh':'vbh'):(spin==='slice'?'s':'')+(k.wing==='F'?'fh':'bh');
// where the strings meet the ball, measured from the player's feet: [across, along, height]
const spot=(w,id)=>World.spot(w,id),go=(w,id,f)=>World.go(w,id,f);
// where each server stands: the front toes just behind the baseline, however big they're drawn. They only come down inside the court after the hit
const toes=w=>11.885+.27*(w==='you'?World.SY:World.SO)+Math.abs(World.serveFeet(w,[0,0]).L[1]),SV=()=>toes('you'),OSV=()=>toes('opp');
const stand=k=>{const o=spot('you',strokeOf(k));return k.why==='toss'?[k.you[0],SV()]:[k.you[0]-o[0],k.you[1]-o[1]-(k.smash?go('you','smash',0):0)]};
// one clock for everything on court. It runs at full speed at each hit and stretches in between so you have time to read him
const warp=(t,W,Tc)=>t<Tc?Math.max(0,t):Tc+.07*(1-Math.exp(-(t-Tc)/.07));
const ARC=(a,c,T,h)=>({Tc:T,T:T+1,B:[],top:20,at(t){const u=t/T;return[lerp(a[0],c[0],u),lerp(a[1],c[1],u),Math.max(0,lerp(a[2],c[2],u)+4*h*u*(1-u))]},when(){return null}});
// the ball on its way to you: real flight from his strings to yours, bounce and all
const ends=k=>{const o=spot('you',plainOf(k)),so=spot('opp','serve');return[k.why==='serve'?[k.from[0]+so[0],-OSV()+go('opp','serve',0)+so[1],so[2]]:k.p0||[k.from[0],-k.from[1],1.55],[k.you[0],k.you[1],o[2]*(k.cz!=null&&!k.volley&&!k.smash?clamp(k.h/.97,.5,1.42):1)]]},hisQ=()=>1+TUNE.fast.his*M.fast();
// his serve takes the longest to work out, so it's done bit by bit while he bounces the ball. It used to stop the game for a moment just as he hit it
function preFeed(k){if(k.why!=='serve'||k.fly?.m===st.ven)return;if(k.pre?.m!==st.ven){const[a,c]=ends(k);k.pre={m:st.ven,a,go:Phys.serveTry(a,c,hisQ())}}const r=k.pre.go?.next();if(!r?.done)return;const f=r.value;if(f&&!f.under){f.m=st.ven;f.p0=k.pre.a;k.fly=f;k.pre=null}else k.pre.go=null}
function feed(k){
  const m=st.ven;if(k.fly?.m===m)return k.fly;
  const[a,c]=ends(k);let f;
  if(k.cord){const P=Phys.cord(a,k.land,{up:k.cord==='up',v:k.v}),t=k.quick,q=P.at(t),m=[c[0]-q[0],c[1]-q[1],c[2]-q[2]],w=P.at.bind(P),t0=P.cordT;P.at=v=>{const p=w(v),e=v<t0?0:sm(t0,t,v);return[p[0]+m[0]*e,p[1]+m[1]*e,Math.max(0,p[2]+m[2]*(P.B[0]&&v>P.B[0].t?sm(P.B[0].t,t,v):0))]};P.Tc=t;P.m=m;f=P}
  else if(k.quick&&k.v&&!k.volley){          // the very shot he hit, nudged a hair so it meets your strings
    const P=Phys.shot(a,k.land,{v:k.v,top:k.top,clr:.15,T:4,...(k.his==='high'?{el:.95}:k.his==='drop'?{el:k.el||.5}:{})}),t=P.B[0]?P.when(c[1],P.B[0].t+.02):null;if(t){const q=P.at(t),m=[c[0]-q[0],c[1]-q[1],c[2]-q[2]];if(Math.abs(m[0])<.55&&Math.abs(m[2])<.75&&t<(P.B[1]?.t??9)){P.Tc=t;const w=P.at.bind(P),u=v=>sm(.25,1,clamp(v/t,0,1));P.at=v=>{const p=w(v),e=u(v);return[p[0]+m[0]*e,p[1]+m[1]*e,Math.max(0,p[2]+m[2]*(v>P.B[0].t?sm(P.B[0].t,t,v):0))]};f=P}}}
  if(k.quick&&!f){const tp=k.top??200;f=k.volley?Phys.air(a,c,{T:k.quick,top:tp,v:[9,40]}):Phys.meet(a,c,{T:k.quick,top:tp,v:k.his==='short'||k.his==='drop'?[8,26]:k.his==='high'?[13,26]:[13,42],el:k.his==='high'?[.5,1.25]:k.his==='drop'?[-.05,1]:[-.2,.7],back:k.his==='short'||k.his==='drop'?[1,5]:[1.2,7.5],clr:tp>200?.35:.15})}
  if(f);else if(k.volley)f=Phys.air(a,c,{T:1.12,top:110});else if(k.smash)f=Phys.air(a,c,{T:2.1,top:-20,v:[9,24]});
  else if(k.why==='serve')f=Phys.serveIn(a,c,hisQ());
  else if(k.lobbed)f=Phys.meet(a,c,{T:2.55,top:120,el:[.5,1.25],v:[13,25],back:[2.4,5.2]});
  else if(k.why==='his')f=Phys.meet(a,c,{T:1.9,top:40,v:[9,22],el:[-.1,1],back:[1.8,4.4],clr:.5});
  else f=Phys.meet(a,c,{T:k.why==='mine'?1.55:1.75,top:210,v:[13,33],back:[2.6,6]});
  // hit from up close, some of these can only get over the net on a higher, slower arc
  if(f?.under)f=[1.2,1.6,2].map(q=>k.volley?Phys.air(a,c,{T:(k.quick||1.2)*q,top:20,v:[5,26],clr:.1}):Phys.meet(a,c,{T:(k.quick||1.6)*q,top:40,v:[6,30],el:[-.1,1.35],back:[.5,10],n:22,clr:.1})).find(q=>q&&!q.under)||null;
  f=f||Phys.meet(a,c,{T:1.9,top:60,v:[8,34],el:[-.35,1.25],back:[.6,10],n:22})||ARC(a,c,1.7,2.4);f.m=m;f.p0=a;return k.fly=f;
}
const inBall=(k,p)=>{const f=feed(k);return f.at(f.Tc*p)};
// a player's path from a (already moving at v) to b, leaving at t0 and set by t1
function track(a,v,b,t0,t1){const D=Math.hypot(b[0]-a[0],b[1]-a[1]),e=Math.min(t1,t0+.42+D/4.4);return t=>{const c=.17*(1-Math.exp(-Math.max(0,t)/.17)),u=clamp((t-t0)/Math.max(.2,e-t0),0,1),q=Math.pow(u,.88),s=q*q*(3-2*q);return[lerp(a[0]+v[0]*c,b[0],s),lerp(a[1]+v[1]*c,b[1],s)]}}
/* A swipe's run, from a (moving at v, speeding up by c) to b in T seconds. It's worked out the way a body moves: he leans out of whatever he was doing, builds up, and eases off as he gets there.
   Never a jump and never quicker than V. He takes the slowest run that still gets him there in time. If he can't quite make it he's still on his way, and the next run picks him up from there */
function runTo(a,v,c,b,T,V,A){
  const h=.01,N=Math.max(1,Math.round(T/h)),go=(b,V,n,P)=>{let x=a[0],y=a[1],u=v[0],w=v[1],p=c[0],q=c[1];for(let i=0;i<n;i++){const X=b[0]-x,Y=b[1]-y,d=Math.hypot(X,Y)||1e-6,s=Math.min(V,Math.sqrt(1.1*A*d),d*6.5),E=(X/d*s-u)*11,F=(Y/d*s-w)*11,k=Math.min(1,A/(Math.hypot(E,F)||1));p+=(E*k-p)*.15;q+=(F*k-q)*.15;u+=p*h;w+=q*h;x+=u*h;y+=w*h;if(P)P.push([x,y])}return Math.hypot(b[0]-x,b[1]-y)};
  let to=b;for(let f=1;f>.1&&go(to,V,N)>.8;f-=.06)to=a.map((q,i)=>q+(b[i]-q)*f);const near=Math.max(.2,go(to,V,N)+.02);let lo=1.2,hi=V;for(let i=0;i<8;i++){const m=(lo+hi)/2;go(to,m,N)>near?lo=m:hi=m}
  const P=[[...a]];go(to,hi,N+150,P);return t=>{const u=clamp(t/h,0,P.length-1.001),i=u|0,w=u-i;return[lerp(P[i][0],P[i+1][0],w),lerp(P[i][1],P[i+1][1],w)]}}
// flat out: explode off the mark, hold top speed, and brake over the last strides so he isn't stopped dead by the ball
function sprint(a,v,b,t0,t1){const D=Math.hypot(b[0]-a[0],b[1]-a[1]),L=t1-t0,ta=Math.min(L*.5,.55),td=Math.min(.24,L*.28),V=D/(L-ta/2-td*.4)||0;return t=>{const c=.14*(1-Math.exp(-Math.max(0,t)/.14)),q=clamp(t-t0,0,L),w=Math.max(0,q-L+td),d=(q<ta?V*q*q/(2*ta):V*(q-ta/2))-V*.4*w*w/td,s=D?Math.min(1,d/D):1;return[lerp(a[0]+v[0]*c,b[0],s),lerp(a[1]+v[1]*c,b[1],s)]}}
// flat out, then a slide into the ball. t is how long the slide lasts and q how fast he's still going at the hit. out is what's left of that speed
function glide(a,v,b,t0,t1,Z){const D=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,d=[(b[0]-a[0])/D,(b[1]-a[1])/D],L=t1-t0,Td=Math.min(Z.t,L*.62),ta=Math.min(.45,(L-Td)*.8),V=D/(L-ta/2-Td*(1-Z.q)/2);
  const s=t=>{const u=t-t0;if(u<=0)return 0;if(u<ta)return V*u*u/(2*ta);if(u<L-Td)return V*(u-ta/2);if(u<L){const w=u-L+Td;return V*(L-Td-ta/2)+V*w-V*(1-Z.q)*w*w/(2*Td)}return D+Z.q*V*COAST*(1-Math.exp(-(u-L)/COAST))};
  return{V,d,v:Z.q*V,t:t1-Td,at:t=>{const c=.13*(1-Math.exp(-Math.max(0,t)/.13)),w=1-sm(t0,t1-Td,t),q=s(t);return[a[0]+v[0]*c*w+d[0]*q,a[1]+v[1]*c*w+d[1]*q]}}}
const COAST=.17,left_=(c,t)=>!c?0:t<0?c.v*t:c.v*COAST*(1-Math.exp(-t/COAST));
// does this run end in a slide? to the side only if the ball's on the side he's running to, and forward for anything short
function slides(a,b,T0,fore,wing,me){const dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy),v=D/Math.max(.25,T0-.45),up=me?-dy:dy,y=Math.abs(b[1]);if(T0<.62)return'';
  if(y<8.4&&up>1.9&&up>Math.abs(dx)*.6&&v>2.3)return'D';return v>(me?3:3.6)&&Math.abs(dx)>2.1&&Math.abs(dx)>Math.abs(dy)*1.25&&dx*(me?1:-1)*(wing==='F'?1:-1)>0?'W':''}
// running for a ball he can't get to, or thinks he might: full speed to the best place to meet it, a lunge if it's close, then he pulls up
function hunt(P,t0,a,v,o={}){
  const L={...M.LEGS,...(o.legs||{})},m=M.meetAt(P,a,L,!!o.net);let react=L.react;if(!m.best)return{at:()=>a,miss:null};
  if(m.best.slack>-.12)react+=m.best.slack+.12;            // caught leaning the wrong way, so he's just late
  const p=m.best.p,dx=p[0]-a[0],dy=p[1]-a[1],D=Math.hypot(dx,dy)||1,ux=dx/D,uy=dy/D,stop=(o.give??9),run=t=>{const q=Math.max(0,t-react),ta=L.v/L.a;return q<ta?L.a*q*q/2:L.v*(q-ta/2)},far=Math.max(0,D-1.15),D1=D-Math.min(far,run(m.best.t)),falls=D1<3.9&&Math.abs(dx)>.7,end=m.best.t+(falls?0:.12),coast=falls?.10:.26;
  const s=t=>{const te=Math.min(end,stop);if(t<=te)return Math.min(far,run(t));const s0=Math.min(far,run(te)),vv=te>react&&run(te)<far?Math.min(L.v,L.a*(te-react)):0;return Math.min(far+.5,s0+vv*coast*(1-Math.exp(-(t-te)/coast)))};
  const lean=t=>{const k=.13*(1-Math.exp(-Math.max(0,t)/.13));return[v[0]*k,v[1]*k]},at=t=>{const q=t-t0,l=lean(q),d=s(q);return[a[0]+l[0]+ux*d,a[1]+l[1]+uy*d]},gap=D-s(m.best.t),q0=at(t0+m.best.t),dd=Math.sign(p[0]-q0[0])||1;
  return{at,miss:gap<3.9&&Math.abs(dx)>.7?{t:t0+m.best.t,x:p[0],y:p[1],gap,d:dd,c:Math.abs(p[0]-q0[0])<(o.arm||3)?p[0]-dd*(o.arm||3)-q0[0]:0}:null,near:t0+m.best.t,p};
}
// nobody runs faster than legs can carry them. Keeps a run's start and its end, and spreads the hurry over the time there is
function tame(f,T,vm,loose,hold=0,acc=0,cap=99){
  if(cap<99){const a=f(0),b=f(T),w=(T-hold-acc/2);if(Math.hypot(b[0]-a[0],b[1]-a[1])/w>cap){loose=true;vm=cap}}
  if(hold||acc){vm*=1-(hold+acc/2)/T;const w=T-hold-acc/2,q=tame(f,T,vm,loose);return t=>{const u=t-hold;return q(t>=T?t:u<=0?0:Math.min(T,T*(u<acc?u*u/(2*acc):u-acc/2)/w))}}
  const d=.02,n=Math.max(2,Math.ceil(T/d)),h=T/n,P=Array.from({length:n+1},(_,i)=>f(i*h)),a=P[0],b=P[n];let v=vm*h,fast=0;for(let i=0;i<n;i++)fast=Math.max(fast,Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));if(fast<=v)return f;
  const Q=P.map(p=>[p[0],p[1]]),pull=(i,j)=>{const x=Q[i][0]-Q[j][0],y=Q[i][1]-Q[j][1],m=Math.hypot(x,y);if(m>v){Q[i][0]=Q[j][0]+x/m*v;Q[i][1]=Q[j][1]+y/m*v}};
  if(!loose)v=Math.max(v,Math.hypot(b[0]-a[0],b[1]-a[1])/n*1.06);
  for(let r=0;r<(loose?1:12);r++){if(!loose){Q[n]=[...b];for(let i=n-1;i>=0;i--)pull(i,i+1)}Q[0]=[...a];for(let i=1;i<=n;i++)pull(i,i-1)}if(!loose)Q[n]=[...b];
  for(let r=0;r<14;r++){let p=Q[0];for(let i=1;i<n;i++){const c=Q[i];Q[i]=[(p[0]+2*c[0]+Q[i+1][0])/4,(p[1]+2*c[1]+Q[i+1][1])/4];p=c}}
  const e=[b[0]-Q[n][0],b[1]-Q[n][1]];return t=>{if(t>=T){const p=f(t);return[p[0]-e[0],p[1]-e[1]]}const u=Math.max(0,t)/h,i=Math.min(n-1,Math.floor(u)),w=u-i;return[lerp(Q[i][0],Q[i+1][0],w),lerp(Q[i][1],Q[i+1][1],w)]};
}
/* The last touch on every path, his and yours. A run is put together from pieces, and where they met there could be a kink, so he'd stop dead or shoot off in one frame.
   Each moment becomes a blend of the ones just around it, and he starts out the way he was already going, at v0. The start, and T, when somebody hits the ball, stay exactly where they were */
function soften(f,T,end,v0,T1){
  const h=.01,n=Math.ceil(end/h)+1,X=new Float64Array(n),Y=new Float64Array(n),P=new Float64Array(n),Q=new Float64Array(n),m=T==null?1e9:Math.round(T/h),m1=T1==null?1e9:Math.round(T1/h);for(let i=0;i<n;i++){const p=f(i===m?T:i*h);X[i]=p[0];Y[i]=p[1]}
  if(v0){const q=Math.min(1,8/(Math.hypot(...v0)||1)),tf=Math.min(.36,(T??end)*.6),x=X[0],y=Y[0];for(let i=0;i*h<tf&&i<n;i++){const t=i*h,u=t/tf,s=1-u*u*u*(u*(u*6-15)+10),c=.14*(1-Math.exp(-t/.14))*q;X[i]=lerp(X[i],x+v0[0]*c,s);Y[i]=lerp(Y[i],y+v0[1]*c,s)}}
  for(let i=0;i<n;i++){const r=Math.min(10,i,Math.abs(i-m),Math.abs(i-m1),n-1-i);let x=0,y=0,w=0;for(let j=-r;j<=r;j++){const k=r+1-Math.abs(j);x+=X[i+j]*k;y+=Y[i+j]*k;w+=k}P[i]=x/w;Q[i]=y/w}
  return t=>{if(t>=(n-1)*h)return f(t);const u=Math.max(0,t)/h,i=u|0,w=u-i;return[lerp(P[i],P[i+1],w),lerp(Q[i],Q[i+1],w)]}}
const FAST=7.6;
const vel=(f,t)=>{const a=f(Math.max(0,t-.03)),b=f(Math.max(0,t-.03)+.06);return[(b[0]-a[0])/.06,(b[1]-a[1])/.06]};
const farEnd=(s,r)=>r.ix!=null?[r.ix,r.iy]:[clamp(s.bx+(r.x-s.bx)*(s.by+s.oy)/(s.by+Math.max(r.y||1,1)),-8,8),Math.max(s.oy||12.6,(r.y||0)+.8)];
function chase(s,r,o){const F=farEnd(s,r),xi=clamp(F[0],-7,7),ty=o.kind==='drop'?r.y+2.1:o.kind==='lob'?11.5:F[1]+.1,P=[];let x=s.ox,v=s.ov,y=s.oy;const goal=xi-(Math.sign(xi-x)||1)*1.6;for(let t=0;t<3;t+=.02){P.push([t,x,v,y]);if(t>=.2){const d=goal-x,w=clamp(d*6,-6,6);v+=clamp(w-v,-.14,.14);y+=clamp(ty-y,-.092,.092)}x+=v*.02}return P}
/* ---------- the practice point: a real simulated point where the coached shot is the best one on every ball ---------- */
const LESSON={title:'Match point',stake:'Serve, move in, finish it.',role:'serve',court:'deuce',you:[5,'40'],opp:[4,'15'],time:'gold'},LESSON_SEED=1919;
const COACH=[
  {tag:'Serve',spin:'slice',watch:'You serve for the match. Watch which way he leans.',at:.6,steps:[['spot','He leaned toward the middle, so out wide is open. Press the glowing spot.']],go:'Now flick down for a slice. {Y} does the rest.',did:'That pulled him right off the court.'},
  {tag:'Approach',spin:'top',watch:'He could only float it back. Look how far out he is.',at:.55,steps:[['spot','He\'s scrambling to get back, and the other side is wide open. Press it.']],go:'This time flick up for topspin.',did:'Now he has to run the whole court. Get to the net.'},
  {tag:'Smash',spin:'power',watch:'He barely got there and popped it up. This one\'s yours.',at:.62,steps:[['spot','He\'s sprinting left and can\'t stop. Tap twice behind him to smash it.']],go:'Tap twice for power. One tap is a regular flat shot.',did:'Behind him!'}];
// the same ball three times. Only the spin changes, and you watch it from the side
const SPINP={role:'return',court:'deuce',n:0,you:['',''],opp:['',''],title:'Three spins',stake:'Same ball, same spot. Watch what changes.',time:'day'};
const SPINS=[
  {tag:'Topspin',spin:'top',watch:'Three easy balls, one spot. Watch what the spin does.',at:.5,steps:[['spot','Press the glowing spot, then flick up for topspin.']],go:'Now flick up.',look:'Up and over the net, with room to spare.',did:'It rarely hits the net, then it dips in and kicks up to his shoulder. That\'s a hard ball to attack.'},
  {tag:'Flat',spin:'flat',watch:'Same ball again.',at:.5,steps:[['spot','Same spot. This time just tap, for a flat shot.']],go:'Just let go.',look:'Low over the net, and fast.',did:'He gets less time to reach it. But it only just clears the net, so you\'ll miss more of these.'},
  {tag:'Slice',spin:'slice',watch:'One more.',at:.5,steps:[['spot','Same spot. Now flick down for slice.']],go:'Now flick down.',look:'It floats, so you have time to get back.',did:'Then it stays low. He has to bend down and lift it, so he can\'t hit it hard. Use it when you\'re in trouble.'}];
// train: the five points with a coach. set: a match
// a match, or today's five, can call the coach back after three lost points in a row. He stays until you win two in a row
const HELP={help:2,speed:.7,say:'Coach is here. I\'ll show you what\'s open until you win two in a row.'};
// the coach sits in on the first game of somebody's first match (c1), and says one new thing before each point. It's always your serve
const FIRST=['I\'m with you for this first game. Watch him lean, then serve the other way.','Green is a great shot and yellow is safe. Red usually misses.','A blue glow means defend. Flick down to slice it back deep.','A gold glow means attack. Hit a corner or an angle and flick up.','Great shots fill the star. When it\'s full, it goes off by itself.'];
const train=()=>match?.mode==='train',tips=()=>train()||!!match?.help,PLAN=()=>{if(match.help)return match.c1?{help:match.n<3?2:1,say:FIRST[match.n]||'Read him, aim for green, then get back into position.'}:HELP;const p=Coach.PLAN[match.pt];return p.star&&g.log?.length?{...p,help:2}:p},starUp=()=>train()&&!!PLAN().star,helped=()=>lesson()||tips();
function streak(won){const m=match;if(lesson()||train()||m.c1)return;m.run=won?Math.max(0,m.run||0)+1:Math.min(0,m.run||0)-1;m.news=null;if(!m.help&&m.run<=-3){m.help=1;m.run=0;m.news='on'}else if(m.help&&m.run>=2){m.help=0;m.news='off'}}
const spins=()=>match?.mode==='spins',lesson=()=>match?.mode==='lesson'||spins(),tie=()=>['daily','mine','duel'].includes(match?.mode)||!!match?.tb5,set=()=>['set','cup','clutch'].includes(match?.mode)||tie(),PT=()=>match?.P||(set()?setPoint():spins()?SPINP:lesson()?LESSON:train()?{...M.POINTS[match.pt],...(PLAN().p||{}),title:PLAN().title,stake:PLAN().stake}:M.POINTS[match.pt]),coach=()=>lesson()?(spins()?SPINS:COACH)[g.log.length]:null;
/* ---------- match flow ---------- */
let freshN=0;const SURFS={paris:'clay',beach:'clay',wimb:'grass'};
// a match: first to two games. Each one starts at love-love, and at 40-40 the next point decides it. At one game each it's a tiebreak to five
const TENS=['0','15','30','40'],tb=()=>match.games[0]===1&&match.games[1]===1,nextServer=()=>{const n=match.pts[0]+match.pts[1];return(match.first+match.games[0]+match.games[1]+(tb()?Math.floor((n+1)/2):0))%2};     // 0 is you
function setPoint(){
  const m=match;if(m.showing)return m.showing;const[a,b]=m.pts,n=a+b,sv=nextServer()===0,t=tb(),P=t?[String(a),String(b)]:[TENS[a],TENS[b]],q=t?4:3,me=a===q,him=b===q,last=x=>t||m.one||m.games[x]===1,L=v=>v==='0'?'love':v,S=a===b?`${P[0]}-all`:sv?`${L(P[0])}-${L(P[1])}`:`${L(P[1])}-${L(P[0])}`;
  const title=me&&him?(t?'Next point wins it':'Deciding point'):me?(last(0)?'Match point':sv?'Game point':'Break point'):him?(last(1)?'Match point for {R}':sv?'Break point for {R}':'His game point'):t?(n?`${a}-${b}`:'Tiebreak'):n?S[0].toUpperCase()+S.slice(1):sv?'You serve':'{R} serves';
  return{role:sv?'serve':'return',court:n%2?'ad':'deuce',n:m.n,you:[m.games[0],P[0]],opp:[m.games[1],P[1]],title,stake:m.one?`${S[0].toUpperCase()+S.slice(1)}. Win this game.`:t?(n?`${sv?'You serve':'He serves'}. First to 5.`:'First to 5 points wins the match.'):n===0?m.n?'Second game. Win it and it\'s over, or it goes to a tiebreak.':'First to 2 games. At 1-1 it\'s a tiebreak.':me&&him?'40-40. Next point takes the game.':me||him?S[0].toUpperCase()+S.slice(1):'',time:m.time||['day','gold','night'][m.games[0]+m.games[1]]};
}
function setScore(won){                          // counts the point and says what it settled
  const m=match,i=won?0:1,t=tb();m.showing=null;m.pts[i]++;m.n++;m.game=m.over=false;m.won=won;
  if(m.pts[i]===(t?5:4)){if(t)m.fin=[...m.pts];m.games[i]++;m.pts=[0,0];m.game=true;m.over=m.games[i]===2||!!m.one;if(m.c1){m.c1=m.help=m.run=0;m.news='alone'}}
  if(m.mode==='cup'&&st.cup)st.cup.live=m.over?null:{foe:m.foe,games:[...m.games],pts:[...m.pts],n:m.n,seed:m.seed,first:m.first,stats:m.stats,av:m.av,sig:m.sig,help:m.help||0,lk:m.lk||[0,0],dp:m.dp,sz:m.sz};
  if(m.mode==='set')st.live=m.over?null:{riv:m.riv,ven:m.ven,lvl:m.lvl,foe:m.foe,stop:m.stop,sig:m.sig,games:[...m.games],pts:[...m.pts],n:m.n,seed:m.seed,first:m.first,stats:m.stats,help:m.help||0,run:m.run||0,c1:m.c1||0,up:m.up||0,lk:m.lk||[0,0],dp:m.dp,sz:m.sz};save();
}
function newMatch(mode,old){msN=msL=0;
  // the name comes after the first match, when there's something to save
  const one=mode==='drill'&&old?.ball!=null;if(!LAB&&!Folks.me&&!st.anon&&!one&&(st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0)){askFor=[mode,old];return sheet('name')}
  if(!st.coached&&mode!=='lesson'&&!one){mode=!st.taught?'lesson':st.spun||st.step?'train':'spins';old=null}else if(st.coached&&!st.spun&&mode!=='spins')st.spinAsk=(st.spinAsk|0)+1;
  {const k=!one&&gated(mode==='resume'?'set':mode,mode==='resume'?st.live:old);if(k){if(debut()&&!inApp())mode='daily';else return sheet('offer',k)}}
  if(mode==='resume'){mode='set';old=st.live}if(mode==='cup'&&!cupNow())return sheet('cups');const X=['drill','cup','clutch'].includes(mode)?setup(mode,old||{}):null;sz='';
  const D=mode==='daily'?{seed:DAY,...ofDay(DAY)}:mode==='duel'?{seed:old.seed,...ofDay(old.seed%1e4+20260101),riv:old.riv}:null,stop=mode==='set'?TOUR.find(s=>s.id===old?.riv)||TOUR[0]:null,away=!!stop&&!old?.host&&old?.stop!==false,rv=X?.riv||D?.riv||stop?.id||'lobbo';
  // nobody plays themselves: if you picked the rival, Chip steps in, and Chip's own stop needs somebody else
  if(guest){st.who=guest;guest=null}let swapd='';if(mode==='cup'&&cupNow().as!==st.who){guest=st.who;st.who=cupNow().as}if(['set','daily','duel','clutch'].includes(mode)&&rv===st.who){guest=st.who;st.who=rv==='chip'?ROSTER.find(k=>k!=='chip'&&has(k))||'nova':'chip';swapd=me()}
  Snd.wake();if(!P3()){want=old?{mode,old}:mode;if(no3d)broken();else if($('again').hidden)wait('Walking out onto court');return}
  if(!World.loaded(st.who,rv)){wait(Talk.brag(rv).text);World.need([st.who,rv]).then(()=>{wait('');newMatch(mode,old)},()=>wait('The connection dropped. Try again.'));return}
  // lvl is the star you're playing for. foe is how strong that makes him for you, and it holds for the whole match
  const star=stop?old?.lvl||(away?Math.min(3,starsOf(rv)+1):Math.max(1,starsOf(rv))):0,up=stop?old?.foe?old.up|0:st.hot|0:0,foe=X?X.foe||0:stop?old?.foe||M.Elo.foe(st.elo.r,star,st.elo.n|0,up,st.lv):mode==='daily'?M.Elo.daily(lvTie(),st.elo.n|0):mode==='duel'?old.foe:0;
  match={mode,up,riv:rv,ven:X?X.ven:D?homeOf(rv):away?old?.ven||stop.ven:old?.ven||null,foe,lvl:X?.lvl||star||(foe?clamp(Math.round(M.Elo.at(foe)),1,3):2),elo0:st.elo.r,stop:away,time:D?.time,sig:0,av:[],duel:mode==='duel'?old:null,swapd,seed:D?D.seed:mode==='lesson'?LESSON_SEED:Math.floor(Math.random()*1e6)+1,ratings:['lesson','spins','train','daily','duel','drill','clutch'].includes(mode)||mode==='cup'&&st.cup.id==='week'?{...HOUSE}:mine(),pt:0,done:[],stats:{good:0,n:0},...(X?.m||{})};if(mode==='cup'&&st.cup.id==='week'&&!X.m.n)match.seed=st.cup.seed+st.cup.rd*101;
  if(stop&&!old?.games&&debut())match.c1=match.help=1;
  st.elo=M.Elo.fresh(st.elo);rivalNow();Rep.fresh();
  if(D)Object.assign(match,{games:[1,1],pts:[0,0],n:0,first:0,keys:[]});
  if(mode==='set')Object.assign(match,{games:[0,0],pts:[0,0],n:0,first:0,keys:[]},old?.games?{...old,games:[...old.games],pts:[...old.pts]}:{});if(match.c1&&!match.n){for(let i=0;i<300&&!['T','wide'].includes(M.start(match.seed,PT(),match.ratings).move);i++)match.seed++;match.showing=null}      // the first serve is about reading his lean, so he has to lean
  if(mode==='train'){match.seeds=Coach.seeds(M,match.ratings,match.seed);match.gate=!st.coached}if(mode==='drill'){songNow='';Snd.cast(st.who);return drillBall()}songNow='';Snd.cast(set()?match.riv:st.who,st.who);startPoint(mode==='lesson'?2:set()?match.n:match.gate?clamp(st.step|0,0,4):0);resize();
}
// how hard he plays, set again before every point. A friend's challenge is the same for both of you, so nobody gets help there
function rivalNow(){const easy=['lesson','spins','train'].includes(match.mode);match.ease=easy||['duel','drill','clutch'].includes(match.mode)?0:M.Elo.ease(st.elo,match.foe||match.lvl,st.lv);match.lock=focus();fitSize();M.rival(match.riv,easy?0:match.lvl,match.ease,easy?0:match.foe,match.lock,easy?0:drill()||esc_()?1:M.pace(match.dp?.[0]|0,match.dp?.[1]|0),match.dp?.[2]||0)}
// the higher your level, the bigger the court plays: everybody on it is drawn smaller, so there's more to run and more to hit into. It's set once a match, and drills use your level's court too. Lessons stay at full size
function fitSize(){const m=match,k=m&&(set()||drill())?m.sz??=M.sizeOf(m.mode==='duel'?m.foe+60:lvPlay()):1;M.size(k);Phys.size(k);World.size?.(k)}
/* ---------- locked in ----------
   Once a match, when he needs just one more point for the game, you get more time and a steadier hand. A strong rival gets the same on your game point.
   One of you at a time, and yours comes first. Practice, drills and the escape room are left alone */
function focus(){const m=match,q=m.pts&&m.games?tb()?4:3:0;if(!q||!TUNE.lock.on||LAB||!set()||esc_())return 0;const L=m.lk??=[0,0];if(m.pts[1]===q&&!L[0]){L[0]=1;return 1}if(m.pts[0]===q&&!L[1]&&(m.foe||0)>=TUNE.lock.foe){L[1]=1;return 2}return 0}
const lockSay=()=>match.lock===2?['{R} is locked in','He\'ll hardly miss this point. Make him run.']:['Locked in!',(st.lockN=(st.lockN|0)+1)<3?'He needs one more point. You get more time and better odds.':'More time. Better odds.']
function startPoint(i){
  if(!lesson())rivalNow();  dress();{const v=match.ven||st.ven;if(Art.id!==v)Art.set(v);theme();Snd.place(v)}
  freshN++;Snd.quiet();
  M.mePlay(st.who);match.pt=i;if(set()){match.showing=null;match.showing=setPoint();if(!(match.pts[0]+match.pts[1]))match.keys=[]}if(match.seeds)match.seed=match.seeds[i];const p=PT();Art.set(null,p.time);Rep.begin();g={phase:'intro',ttl:p.title,fresh:freshN,t:0,log:[],k:M.start(match.seed,set()||spins()?p:train()&&PLAN().p||i,match.ratings,train()?PLAN().force:spins()?{to:'body',type:'hold',d:.12}:null)};if(starUp())match.sig=0;if(match.mode==='lesson')g.k.path=g.k.path.map(([t,x,v,y])=>[t,x+.45+1.15*sm(.45,2,t),v,y]);      // the very first serve: he cheats well over to the middle, so out wide is a long way to run
  Phys.surface(SURFS[Art.id]||'hard');moveWait(g.k);
  if(match.c1&&!match.n)call('First match','Coach is with you for the first game.');else if(match.news==='alone')call('You\'ve got this','Coach takes a seat now, and comes back if you lose three in a row.');else if(match.lock){call(...lockSay());Snd.lock(match.lock===1);buzz(match.lock===1?[12,60,12,60,30]:[30])}else if(match.thinned&&!match.c1){match.thinned=0;st.thinN=(st.thinN|0)+1;call('Just the great shots','You\'re picking well, so the map only shows the best spots now.')}else if(match.news==='on')call('Coach is back','Three in a row got away. Let\'s read him together.');else if(match.news==='off')call('You\'ve got this','Two in a row. Coach takes a seat.');else if(match.gate&&i===0)call('Coach time','Green on his side is a great shot. Red usually misses.');else if(match.swapd&&!match.n){call(`${match.swapd} steps in`,'Nobody plays themselves.');match.swapd=''}else if((cup()||esc_())&&!match.n)call(cup()?Cups.ROUND[match.rd]:match.e.name,cup()?`${match.cupN}. ${Cups.get(match.cup,match.wk).rule}.`:say2(match.e.say,match.riv));else call(p.title,p.stake);
  side();bug();ui();sz='';resize();Snd.hush(false);
  match.big=set()&&/point/i.test(p.title||'');umpScore();if(!match.hi&&!lesson()){match.hi=1;Snd.hello(set()?match.riv:'',st.who,set()?tb()?2.3:2.2:.3)}
}
// the lab can start from any ball at all: a serve, a return, or the middle of a rally
function labBall(c,k){
  const sig=c.full?TUNE.star.need:match?.me===c.me?Math.min(match.sig||0,TUNE.star.need):0;st.who=c.me;
  match={mode:'lab',me:c.me,riv:c.riv,lvl:c.lvl,ven:c.ven,time:'day',sig,av:[],seed:k?k.seed:c.seed,ratings:mine(),pt:0,done:[],stats:{good:0,n:0},P:{role:c.role,court:c.court,n:c.n,you:['',''],opp:['',''],title:'',stake:''}};
  dress();if(Art.id!==c.ven)Art.set(c.ven);theme();Art.set(null,'day');M.mePlay(c.me);M.rival(c.riv,c.lvl);Phys.surface(SURFS[c.ven]||'hard');freshN++;Snd.quiet();Snd.hush(false);call('');$('bug').hidden=$('pips').hidden=true;
  if(k){k={...k,fly:null};g={phase:'in',fresh:freshN,log:[],mv:null};openBall(k);g.hold=.7}
  else{g={phase:'toss',fresh:freshN,t:.7,log:[],k:M.start(match.seed,match.P,match.ratings)};moveWait(g.k);if(g.k.why==='toss')openBall(g.k);else ui()}
  sz='';resize();
}
function openBall(k){
  StarCam.stop();if(starUp()&&!g.log.length)match.sig=TUNE.star.need;g.cordT=0;  g.ask=0;  g.k=k;g.led=0;g.tk=0;g.landed=0;g.phase=k.why==='toss'?'aim':'in';g.t=0;g.trail=[];g.swung=null;g.hopped=false;g.pp=0;if(!(k.why==='toss'&&g.mv?.k===k))moveIn(k);g.sig=false;g.ring=g.res=g.pick=g.aim=g.best=g.goal=g.ex=g.fin=null;g.tossT=null;g.cstep=0;g.frozen=false;g.tip=g.word=null;g.waiting=false;g.opts=M.options(k);
  if(k.why!=='toss'){if(!lesson()&&Math.random()<(k.why==='serve'?.6:.28))Snd.line(match.riv,'g',.34);Snd.hit({far:1,x:k.from?.[0]||0,s:k.top>100?'top':k.top<-60?'slice':'flat',q:k.why==='his'||k.his==='short'?1:2,k:k.why==='serve'?'serve':k.his==='drop'?'drop':k.lobbed?'lob':''});if(!lesson())call(k.smash?'Short lob, smash it':k.lobbed?'Lob, get back':k.his==='drop'?'Drop shot!':'',null,true)}
  g.deep=deepNow(k);g.suit=null;
  if(!lesson())g.tap=g.pow=null;g.pos=g.fate=g.dest=null;g.need=g.asked=false;g.nag=0;g.told=0;g.raw=null;g.skip=[0,0,0];g.solver=M.search(k);phaseIn(k);ui();
}
/* ---------- pushed deep: he's way behind his baseline, so the front of his court is a long run away ----------
   It says so over his head. When a drop shot really has a chance, the front of his court lights up too, with a line that shows how far he'd have to come */
function deepNow(k){if(k.why==='toss'||lesson()||g.sig)return null;const P=k.path,a=P[0][3],e=P.at(-1),D=TUNE.deep.at;if(e[3]<D-.35||Math.max(a,e[3])<D)return null;let b=null;for(const x of[-2.7,-1.4,0,1.4,2.7])for(const y of[1.6,2.3]){const o=M.aim(k,x,y,'slice');if(!b||o.p>b.p)b=o}return{o:b,on:b.p>=(k.volley||k.smash?.6:.56)}}
function deepUI(e,tau){const d=g.deep;if(!d||g.pick||!Art.label)return;const a=clamp((tau-.12)/.18,0,1),q=World.headAt('opp');if(a<=0)return;const c=Art.c;c.save();c.globalAlpha=a;
  if(d.on&&!match?.dark&&mapShown()&&!g.aim){const u=.5+.5*Math.sin(T*6);c.globalAlpha=a*(.55+.45*u);Art.frame4([[-4.1,-.35,0],[4.1,-.35,0],[4.1,-3.7,0],[-4.1,-3.7,0]],a*(.45+.45*u),'#7fe3ff');c.globalAlpha=a*.9;Art.arrow([e.x,e.y+.5],[lerp(e.x,d.o.tx,.8),-3.9],'#7fe3ff',3,true);c.globalAlpha=a;const p=Art.P(d.o.tx,-d.o.ty);Art.label(p[0],p[1]+30,'Drop shot','#10264a',14,'#7fe3ff')}
  Art.label(q[0],q[1]-8-6*(1-a),'Pushed deep','#10264a',14,'#7fe3ff');c.restore()}
/* ---------- low or high: the spin that suits the height you'll hit it at (TUNE.height). In between it's topspin, so nothing needs saying ---------- */
const suitNow=k=>k.why==='toss'||k.volley||k.smash||k.his==='drop'||lesson()||lessonSpin()?null:M.suits(k.h??1,'slice')>.5?'slice':k.ph!=='def'&&M.suits(k.h??1,'flat')>.5?'flat':null;
function suitUI(k,tau){const s=g.pick?null:g.suit??=suitNow(k)||'none',a=clamp((tau-.1)/.16,0,1);if(!s||s==='none'||a<=0||!Art.label)return;const y=g.mv.you.at(tau),q=Art.P(y[0],y[1]),c=Art.c;c.save();c.globalAlpha=a;Art.label(q[0],Math.min(q[1]+Math.max(26,q[2]*.55),Art.size()[1]-10)+8*(1-a),s==='slice'?'Low ball: slice':'High ball: flat','#10264a',14,s==='slice'?'#86dcff':'#ffffff');c.restore()}
/* ---------- defend, rally, attack: the glow under your feet, and the map on his side ---------- */
const PHASE={def:['Defend','#4db4ff'],neu:['Neutral','#ffffff'],att:['Attack!','#ffc21a']},mapOn=()=>!lesson()&&!match?.dark&&(drill()||tips()||TUNE.map.show==='always'||TUNE.map.show!=='never'&&(tie()||(match?.lvl||2)<2));
// the map steps back once you're winning: two points in hand and it starts to fade, five and it's a hint. Lose a few and it's back
// four more points won than lost and only the great spots stay on the map. Slip back and all the colors return
const mapSee=won=>{st.sure=clamp((st.sure||0)+(won?1:-1),0,6);if(!st.thin&&st.sure>=4){st.thin=1;if(match&&(st.thinN|0)<2&&!LAB)match.thinned=1}else if(st.thin&&st.sure<=1)st.thin=0},mapA=()=>TUNE.map.strong,thin=()=>!!st.thin&&!tips()&&!lesson()&&!drill();
function phaseIn(k){const was=g.ph;g.ph=k.why==='toss'?'neu':k.ph;g.phT=was===g.ph&&was!=='att'?g.phT:T;g.phNew=was!==g.ph||g.ph==='att';g.map=null;g.fan=null;if(mapOn()||drill())g.mapper=chart(k)}
// how good every spot on his side is, with the best spin for it. M.shade picks the color
const GX=22,GY=26,X0=-4.115,X1=4.115,Y0=.05,Y1=11.885,CX=11,CY=13,cx=i=>-3.95+7.9*i/(CX-1),cy=j=>1.2+10.4*j/(CY-1);
function*chart(k){
  const sv=k.why==='toss',sd=k.court==='deuce'?-1:1,inside=(x,y)=>sv?x*sd>0&&x*sd<4.115&&y<6.4:Math.abs(x)<4.115&&y<11.885,near=(x,y)=>!sv||x*sd>-.9&&y<7.4;
  const D=new Float32Array(GX*GY*2),sp=['top','slice','flat'],W=new Float32Array(CX*CY),Q=[],yes=n=>D[n*2+1]>0;let lo=9,hi=-9,best=0;
  // how good each spot is, on a coarse grid. A shot can't win more often than it goes in, so most spins are ruled out cheaply
  for(let j=0;j<CY;j++)for(let i=0;i<CX;i++){const x=cx(i),y=cy(j);if(!near(x,y))continue;let b=0,f=0,q='',pin=0;for(const p of sp){if(!sv&&!(p==='slice'&&y<4.7)&&M.odds(k,x,y,p)<=b)continue;const o=M.aim(k,x,y,p);if(p==='flat')f=o.win;if(o.win>b){b=o.win;q=p;pin=o.pin}}W[j*CX+i]=b;if(b>best)best=b;if(inside(x,y))Q.push({x,y,w:b,sp:f>=b-.02?'flat':q,pin});yield 0}
  // how often it goes in, on a fine one
  for(let j=0;j<GY;j++){const y=Y0+(Y1-Y0)*(j+.5)/GY;for(let i=0;i<GX;i++){const x=X0+(X1-X0)*(i+.5)/GX,q=(j*GX+i)*2;if(!inside(x,y))continue;let mx=0;for(const p of sp)mx=Math.max(mx,sv?M.aim(k,x,y,p).pin:M.odds(k,x,y,p));D[q]=mx;D[q+1]=1;
    if(!sv&&mx>=TUNE.map.okay&&y>4.2){const a=Math.atan2(x-k.you[0],y+k.you[1]);if(a<lo)lo=a;if(a>hi)hi=a}}yield 0}
  const E=D.slice(),bar=M.barOf(k,best),share=[0,0,0,0],marks=[];let ins=0;
  // the best green spot for a flick up, a flick down and a tap. Where there's no green, the best safe one
  {const L=Q.map(q=>({...q,g:M.shade(q.pin,q.w,bar).grade})),top=Math.max(0,...L.map(q=>q.g)),C=L.filter(q=>q.g===top&&top>1&&q.w>best-.14).sort((a,b)=>b.w-a.w);for(const q of C)if(marks.length<3&&!marks.some(m=>m.sp===q.sp||Math.hypot(m.x-q.x,(m.y-q.y)*.7)<(sv?1.3:1.9)))marks.push(q)}
  for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const n=j*GX+i;if(!yes(n))continue;let a=0,w=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=i+u,y=j+v,z=y*GX+x;if(x<0||y<0||x>=GX||y>=GY||!yes(z))continue;const q=(u?1:2)*(v?1:2);a+=E[z*2]*q;w+=q}D[n*2]=a/w}
  yield 0;
  // painted at three times the detail, so the edges are smooth
  const w=GX*3,h=GY*3,C=new Uint8ClampedArray(w*h*4),A3=new Float32Array(w*h),A2=new Float32Array(w*h),PALE=[250,248,238],mid=(F,nx,ny,u,v,st,ok)=>{u=clamp(u,0,nx-1.001);v=clamp(v,0,ny-1.001);const p=u|0,q=v|0,f=u-p,g=v-q;let a=0,z=0;for(const[i,j,t]of[[p,q,(1-f)*(1-g)],[p+1,q,f*(1-g)],[p,q+1,(1-f)*g],[p+1,q+1,f*g]]){const n=j*nx+i;if(ok&&!ok(n))continue;a+=F[n*st]*t;z+=t}return z?a/z:0};
  for(let j=0;j<h;j++){const y=Y0+(Y1-Y0)*(j+.5)/h;for(let i=0;i<w;i++){const x=X0+(X1-X0)*(i+.5)/w,n=(j*w+i)*4;if(sv&&!inside(x,y))continue;
    
    const s=M.shade(mid(D,GX,GY,(i+.5)/3-.5,(j+.5)/3-.5,2,yes),mid(W,CX,CY,(x+3.95)/7.9*(CX-1),(y-1.2)/10.4*(CY-1),1),bar);for(let c=0;c<3;c++)C[n+c]=PALE[c]+(s.c[c]-PALE[c])*.84;C[n+3]=255;A3[n/4]=s.g;A2[n/4]=s.y;share[s.grade]++;ins++}if(j%8===0)yield 0}
  const map={C,w,h,lo,hi,bar,best,marks,share:share.map(v=>v/ins)};if(!thin())return map;
  // only the great spots, with a dark line and a light one around them so they show on sand and at night alike. When nothing is green, it's the safe area instead, so there's always somewhere to aim
  const top=map.share[3]>=.01?3:2,F=top===3?A3:A2,Z=4,W2=w*Z,H2=h*Z,V=new Uint8Array(W2*H2),D2=new Uint8ClampedArray(W2*H2*4),[r,gg,b]=M.TINT[top].map((v,c)=>PALE[c]+(v-PALE[c])*.84),fill=TUNE.map.faint*255,off=(i,j,d)=>i<d||j<d||i>=W2-d||j>=H2-d||!V[j*W2+i-d]||!V[j*W2+i+d]||!V[(j-d)*W2+i]||!V[(j+d)*W2+i];
  for(let j=0;j<H2;j++){const v=clamp((j+.5)/Z-.5,0,h-1.001),q=v|0,f=v-q;for(let i=0;i<W2;i++){const u=clamp((i+.5)/Z-.5,0,w-1.001),p=u|0,e=u-p,n=q*w+p;V[j*W2+i]=(F[n]*(1-e)+F[n+1]*e)*(1-f)+(F[n+w]*(1-e)+F[n+w+1]*e)*f>=.5?1:0}if(j%24===0)yield 0}
  for(let j=0;j<H2;j++){for(let i=0;i<W2;i++){const n=j*W2+i;if(!V[n])continue;const o=n*4,e=off(i,j,2)?1:off(i,j,5)?2:0;D2[o]=e===1?16:e?255:r;D2[o+1]=e===1?38:e?255:gg;D2[o+2]=e===1?74:e?255:b;D2[o+3]=e?235:fill}if(j%24===0)yield 0}
  return{...map,C:D2,w:W2,h:H2};
}
// the same colors for one spot, spin by spin: red, orange, yellow, green
const TONES=[['#ff5b52','#ffa040','#ffd428','#3df08a'],['#c3bfcc','#f0862e','#ffe14a','#a583ff']],TONE=[...TONES[0]],barNow=()=>g.map?.bar??M.barOf(g.k,g.best?.win??.8),gradeOf=o=>M.shade(o.pin,o.win,barNow()).grade;
/* ---------- hitting: press his court to aim, then flick or let go as the ball arrives ---------- */
const live=()=>(g.phase==='in'||g.phase==='aim')&&!g.pick;
const left=()=>g.k.why==='toss'?(g.tossT==null?null:TOSS-g.tossT):WIN(g.k)-g.t;      // seconds until the sweet spot
function aimAt(x,y){const k=g.k;x=clamp(x,-4.3,4.3);y=clamp(y,.8,12.2);g.aim={...(g.aim||{}),odds:null,want:null,each:null,x,y,o:M.aim(k,x,y,y<4.7&&k.why!=='toss'?'slice':k.volley||k.smash?'flat':'top')};return g.aim.o}
function target(){const k=g.k,n=g.log.length;if(spins())return g.goal??=M.aim(k,2.2,9.2,SPINS[Math.min(2,n)].spin);return g.goal??=[()=>M.aim(k,-3.5,4.5,'slice'),()=>M.aim(k,2.9,8.6,'top'),()=>M.aim(k,2.9,7.6,'flat')][n]()}
/* The best spot under your thumb. From this low, a few pixels is a metre or more, so a press means the best spot close to it, and a little less good the further off it is.
   It's worked out for the flick you make: down near the net is a drop shot, up there is a short angle. It never turns one kind of shot into another, except that a slice pressed just past the drop zone may be a drop */
const NEAR9=[[0,0],...[.5,1].flatMap(r=>Array.from({length:8},(_,i)=>[r*Math.sin(i*Math.PI/4),r*Math.cos(i*Math.PI/4)]))];
function thumb(px,py,x,y,s){const[a,b]=TUNE.thumb,k=g.k;if(!a||lesson()||px==null)return[x,y];const sv=k.why==='toss',hold=k.path?.at(-1)?.[3]<8&&!sv;let B=[x,y],w=-9;
  {const o0=M.aim(k,clamp(x,-4.3,4.3),clamp(y,.8,12.2),s);for(const[i,j]of NEAR9){const q=i||j?Art.unP(px+i*a,py+j*b):[x,-y];if(!q||q[1]>-.3||-q[1]>12.4&&-q[1]>y)continue;const X=clamp(q[0],-4.3,4.3),Y=clamp(-q[1],.8,12.2),o=M.aim(k,X,Y,s);
    if(!sv&&o.kind!==o0.kind&&(hold||o.kind==='drop'?!(o.kind==='drop'&&y<6.4):o0.kind==='drop'))continue;const v=o.win-TUNE.thumbCost*(i*i+j*j)-(i||j?.004:0);if(v>w)w=v,B=[X,Y]}}return B}
// the same for all three flicks at once: what each would do from here, and the mark goes on the best of them
function near3(px,py,x,y){const e={};let b=null;for(const s of['top','flat','slice']){const[X,Y]=thumb(px,py,x,y,s),o=M.aim(g.k,clamp(X,-4.3,4.3),clamp(Y,.8,12.2),s);e[s]=o;if(!b||o.win>b[2]+.004)b=[X,Y,o.win]}return{e,x:b[0],y:b[1]}}
// a thumb a little above his baseline still means deep
function far(px,py){const q=Art.unP(px,py),b=Art.P(0,-HALF)[1];if(q&&q[1]>-HALF-.3||py>b||py<b-34)return q;const z=Art.unP(px,b+1);return z&&[z[0],-HALF+.4]}
function press(px,py,id){
  if(g.pick&&g.tap&&g.pick.spin==='flat'&&performance.now()-g.tap.t<TAP2&&g.tap.at&&Math.hypot(px-g.tap.at[0],py-g.tap.at[1])<70)return power();
  if(!lesson()&&!StarCam.on&&g.pick&&g.phase==='in'&&g.hitIn>.5&&Art.unP(px,py)?.[1]<.9){if(g.sig){g.sig=false;st.sigT--;match.sig=TUNE.star.need}g.pick=g.swung=g.ex=null;g.grade=null}      // changed your mind: there's still time
  if(!live())return;const q=far(px,py);if(!q)return;const[x,y]=q,c=coach(),step=c&&c.steps[g.cstep];
  // a serve waits for you, so a tap left over from the screen before, or one nowhere near the box, isn't a serve
  if(g.k.why==='toss'&&!c){if(g.ask<.45){g.skip[0]++;return}const s=(g.k.court==='deuce'?-1:1)*x;if(y<.9&&(s<-1||s>5.6||-y>9.6||-y<-.8)){g.skip[1]++;g.boxT=T;return nudge('Press inside the glowing box.')}}
  if(c){                                      // practice point: only the coached press counts
    if(!g.frozen){if(!g.aim){nudge('Not yet. Watch him first.');return}if(g.aim.id===id)return;g.aim=null;g.frozen=true}      // a new finger while one is still down: the old one is gone
    const o=target();if(!(y<.5&&Math.hypot(x-o.tx,(-y-o.ty)*.5)<2.6))return nudge('Close. Press the glowing spot.');
    g.frozen=false;g.aim={id,held:true,px,py,hist:[[performance.now(),px,py,o.tx,o.ty]]};aimAt(o.tx,o.ty);Snd.tick();ui();return}
  if(y>=.9||y<-17)return;const N=near3(px,py,x,-y),tx=N.x,ty=N.y;
  g.aim={id,held:true,px,py,rx:x,ry:-y,hist:[[performance.now(),px,py,tx,ty,x,-y]]};g.raw=[r2(x),r2(-y),0,performance.now(),py];aimAt(tx,ty);g.aim.each=N.e;g.frozen=false;Snd.tick();ui();
}
// slide onto a great spot and it says so, slide onto a bad one and it says that too. Only when the colors are up, so it never tells you more than you can see
function feelSpot(){const a=g.aim,b=g.best;if(!a?.o||!b||!g.shown&&!g.map||TUNE.map.show==='never'||drill()&&match.dark)return;const d=b.win-a.o.win,z=d<.03?2:d>.35?0:1;if(z===g.zone)return;const was=g.zone;g.zone=z;if(was==null||T-(g.zoneT||0)<.09)return;g.zoneT=T;if(z===2)Snd.play('spot',{v:.26});else if(z===0)Snd.play('risk',{v:.22})}
const FLICK={ms:95,px:26,v:.42};
function drag(px,py,id,ts){
  const a=g.aim;if(!live()||!a?.held||a.id!==id)return;const now=performance.now();if(g.raw&&Math.abs(g.raw[4]-py)>Math.abs(g.raw[2]))g.raw[2]=Math.round(g.raw[4]-py);a.hist.push([now,px,py,a.x,a.y,a.rx,a.ry]);while(a.hist.length>2&&now-a.hist[0][0]>FLICK.ms)a.hist.shift();
  const h=a.hist[0],dy=py-h[2],dt=Math.max(8,now-h[0]);
  if(Math.abs(dy)>=FLICK.px&&Math.abs(dy)/dt>=FLICK.v){aimAt(h[3],h[4]);if(!lesson()){g.aim.px=h[1];g.aim.py=h[2];g.aim.rx=h[5];g.aim.ry=h[6]}swing(dy<0?'top':'slice');if(g.aim)g.aim.hist=[[now,px,py,g.aim.x,g.aim.y,g.aim.rx,g.aim.ry]];return}
  if(lesson())return;const q=Art.unP(px,py);if(q&&q[1]<.9&&Math.hypot(px-(a.sx??=px),py-(a.sy??=py))>7){const lob=a.o?.kind==='lob';const N=near3(px,py,q[0],-q[1]);aimAt(N.x,N.y);g.aim.each=N.e;g.aim.px=px;g.aim.py=py;feelSpot();g.aim.rx=q[0];g.aim.ry=-q[1];a.hist.at(-1).splice(3,4,g.aim.x,g.aim.y,q[0],-q[1]);if(lob!==(g.aim.o.kind==='lob'))ui()}
}
function release(id,ts){
  const a=g.aim;if(!live()||!a?.held||a.id!==id)return;const h=a.hist[0],l=a.hist.at(-1),dy=l[2]-h[2];a.held=false;
  if(a.hist.length>1&&Math.abs(dy)>=13&&performance.now()-l[0]<60){aimAt(h[3],h[4]);if(!lesson()){g.aim.px=h[1];g.aim.py=h[2];g.aim.rx=h[5];g.aim.ry=h[6]}swing(dy<0?'top':'slice')}else{const at0=[l[1],l[2]];swing('flat');if(g.pick)g.tap={t:performance.now(),at:at0}}   // a tap is flat. A second one makes it a power shot
}
const TAP2=420;
// a ball you can really hit: at the net, a smash, or anything on gold
const canPow=k=>k.why!=='toss'&&!!(k.volley||k.smash||k.ph==='att'||M.sitter(k)>.45);
function power(){if(g.sig)return;const k=g.k;if(!canPow(k)){g.tap=null;g.skip[2]++;if(T-(g.noPow||-9)>4){g.noPow=T;g.say=T+1.6;hint(k.why==='toss'?'One tap is enough to serve.':'Save the double tap for gold balls and the net.')}return}const p=g.pick,o=M.aim(k,p.tx,p.ty,'power');g.tap=null;if(!(g.hitIn>.03))return;g.pick=o;g.swung.big=1;g.pow=T;Snd.go();buzz([10,30,16]);ui()}
// pick the spot and the spin, and Chip swings when the ball gets there
function swing(spin){
  if(!live()||!g.aim)return;const k=g.k,c=coach();if(c&&spin!==c.spin&&!(c.spin==='power'&&spin==='flat'))return again({slice:'That one needs a flick down. Try again.',top:'That one needs a flick up. Try again.',flat:'No flick this time. Just tap it.',power:'No flick this time. Just tap it twice.'}[c.spin]);
  if(!c&&g.aim.px!=null){const[x,y]=thumb(g.aim.px,g.aim.py,g.aim.rx??g.aim.x,g.aim.ry??g.aim.y,spin);g.aim.x=x;g.aim.y=y}
  let o=c?target():M.aim(k,g.aim.x,g.aim.y,spin);if(!c&&train()&&!starUp()&&spin==='flat'&&PLAN().help===2&&(g.nag|0)<3&&k.why!=='toss'&&!k.volley&&!k.smash){const ls=lessonSpin(),q=ls||spinFor(k,g.aim.x,g.aim.y);if(ls||(q==='top'||q==='slice')&&M.aim(k,g.aim.x,g.aim.y,q).win>o.win+.03){g.nag=(g.nag|0)+1;g.aim=null;g.frozen=!!g.tip;ui();return nudge(`That was a tap. Press again and flick ${q==='top'?'up':'down'}.`)}}
  g.sig=false;if(!c&&starGo(k)){g.sp=M.special(k,g.aim.x,g.aim.y,starUp());o=g.sp.o;o.name=SIG[st.who].name;g.sig=true;match.sig=0;if(!train())st.sigT=(st.sigT|0)+1}if(!g.sig)StarCam.stop();if(g.raw)g.raw[5]=Math.round(performance.now()-g.raw[3]);g.pick=o;g.ex={auto:1,e:0,raw:0,G:1,P:1,dir:1};g.grade='auto';g.frozen=g.waiting=false;
  const sv=k.why==='toss';if(sv&&g.tossT==null)g.tossT=0;const n=sv?g.tossT:g.t,tc=(sv?TOSS:WIN(k))+LAG;g.hitIn=tc-n;g.swung={n,tc,auto:1,id:strokeOf(k,spin)};if(g.aim.px!=null)g.ring=[g.aim.px,g.aim.py];touch(k,tc);g.aim=null;buzz(10);ui();
  if(g.sig&&TUNE.starcam&&!calm&&!LAB){StarCam.start(takesGame()?'C':'A',g.sp.res.he,g.hitIn);StarCam.who=st.who;sigUI()}
}
// would winning this point take the game, or the tiebreak?
const takesGame=()=>set()&&(match.pts?.[0]|0)+1>=(tb()?5:4);
// where the strings will meet the ball, so the swing lands on it
function touch(k,tc){
  g.cp=(k.why==='toss'?tossBall:t=>{const f=feed(k);return f.at(warp(t,WIN(k),f.Tc))})(tc);{const A=g.mv.you.hitAt,q=g.mv.you.at(k.why==='toss'?2:feed(k).Tc),so=spot('you',g.swung.id);g.swung.fix=[g.cp[0]-q[0]-so[0],g.cp[1]-q[1]-so[1],g.cp[2]-so[2]]}
}
function again(t){const c=coach();g.aim=null;g.tossT=null;g.t=c.at*WIN(g.k);g.frozen=true;g.hopped=true;g.ep=(g.ep||0)+1;ui();nudge(t)}
const quick=id=>{const o=live()&&!lesson()&&g.opts.find(o=>o.id===id);if(o){g.aim={id:-1,held:false,hist:[]};aimAt(o.tx,o.ty);g.frozen=false;Snd.tick();ui()}};
function nudge(t,s='tip'){const e=$('hint');hint(t);if(e.dataset.n!==t||T>(g.nudgeT||0)){Snd.play(s,{v:.32});g.nudgeT=T+1;e.dataset.n=t}g.say=T+1.3;e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')}
const sigOn=()=>!!match&&!lesson()&&!drill()&&!StarCam.on&&(train()?starUp()&&!g.sig&&['intro','toss','in','out'].includes(g.phase):g.phase==='in'),starGo=k=>!!match&&(!train()||starUp()&&g.log.length>0)&&(match.sig||0)>=TUNE.star.need&&!match.keep&&M.ready(k);
// it goes off by itself on the first ball that suits it. Tapping the star saves it for later
function sigArm(){if(!match||train()||(match.sig||0)<TUNE.star.need||!sigOn()||g.pick)return;match.keep=!match.keep;Snd.play(match.keep?'on':'off',{v:.35})||Snd.tick();buzz(12);ui();nudge(match.keep?'Saved. Tap the star again when you want it.':`Ready. ${SIG[st.who].not}`)}
function sigUI(){const b=$('sig'),on=sigOn();b.hidden=!on;if(!on)return;const v=(match.sig||0)/TUNE.star.need,full=v>=1,go=full&&(train()?starGo(g.k):M.ready(g.k)),kp=full&&!!match.keep,k=[v,kp,st.who,go].join();if(b.dataset.k===k)return;b.dataset.k=k;b.style.setProperty('--v',v);b.style.setProperty('--c',SIG[st.who].trail);b.className=(full?'full ':'')+(go&&!kp?'sgo armed ':'')+(kp?'kept':'');b.setAttribute('aria-pressed',!kp);b.setAttribute('aria-label',full?`${SIG[st.who].name}, ${kp?'saved for later':go?'your next shot':SIG[st.who].when}`:`Signature shot, ${Math.round(v*100)} percent`);b.querySelector('span').textContent=full?(kp?'Saved':go?SIG[st.who].name+'!':SIG[st.who].when):''}
const sv0=k=>k.why==='toss';
function strike(){                            // racket meets ball
  const k=g.k;let o=g.pick,late=false;if(!o){late=true;g.aim=null;o=M.LATE(k);g.ex=null;g.grade='late'}
  let best=g.best;if(lesson())best=o;else if(!best){let q;do q=g.solver.next();while(!q.done);best=q.value}if(!late&&o.win>best.win)best=o;
  const a=g.ex?Math.abs(g.ex.e)/g.ex.G:9,choice=late?0:Math.round(60*clamp(1-(best.win-o.win)/.2,0,1)),timing=late||g.ex.auto?0:g.grade==='perfect'?40:g.grade==='good'?Math.round(lerp(38,28,a)):Math.round(22*clamp(1-(a-1)/1.2,0,1));
  const auto=!!g.ex?.auto,res=spins()?M.spun(k,o,g.log.length):lesson()?M.scripted(k,o,g.log.length):starUp()&&!g.log.length?M.gem(k,o):g.sig&&!late?{...g.sp.res}:M.play(k,o,late?undefined:g.ex);if(!lesson()&&!late&&!g.sig){const b=match.sig||0;match.sig=Math.min(TUNE.star.need,b+(choice>=56?1:choice>=40?.5:0));if(b<TUNE.star.need&&match.sig>=TUNE.star.need){g.rdy=T;Snd.ready()}else if(match.sig>b)Snd.play('step',{v:.20,rate:Math.pow(2,[0,2,4,7,9,12][Math.min(5,Math.floor(match.sig))]/12),when:.16})}g.log.push({k,opts:g.opts,o,best,late,grade:g.grade,e:g.ex?.raw,choice,timing,pts:auto?Math.round(choice/.6):choice+timing,res,ask:g.ask,sig:!!g.sig,map:g.map?.share,raw:g.raw,skip:[...g.skip,g.nag|0]});
  g.big=g.grade==='perfect'||auto&&choice>=56;if(auto)g.word=g.sig?null:choice>=56?['Great spot','#d9ff5a']:choice>=40?['Good spot','#7dffb0']:o.pin<.8?['Risky','#ffb13d']:choice>=22?['Safe','#ffffff']:['Easy for him','#ffc08a'];g.word&&=[say(g.word[0]),g.word[1]];if(auto&&!g.sig&&!late&&!lesson()&&!sv0(k)&&o.spin==='flat'&&choice<40&&!k.volley&&!k.smash){const q=spinFor(k,o.tx,o.ty);if((q==='top'||q==='slice')&&M.aim(k,o.tx,o.ty,q).win>o.win+.07)g.word=[q==='top'?'Flick up there':'Flick down there','#ffd9a0']}if(late)g.word=null;if(tips())g.fb=g.sig?`${SIG[st.who].name}! Five great shots fill the star. It goes off ${SIG[st.who].auto}.`:starUp()?'Good. Here comes the one you want.':Coach.after(g.log.at(-1));g.res=res;g.o=o;g.hitAt=T;
  g.cp=k.why==='toss'?tossBall(g.tossT??TOSS+LAG):feed(k).at(warp(g.t,WIN(k),feed(k).Tc));const sv=k.why==='toss';launch(sv?(g.pp||1)*k.T:warp(g.t,WIN(k),feed(k).Tc));
}
/* ---------- the flight of your shot, and what happens if it ends the point ---------- */
// how each kind of shot leaves the strings: launch speed or angle, spin in rad/s, room over the net
function leave(o,k,r){
  const w=r.weak?.8:1,sl=o.spin==='slice'||o.kind==='slice',fl=o.spin==='flat'||o.spin==='power'||o.kind==='flat';
  if(k.why==='toss'){const R=k.court==='deuce'?-1:1;return o.kind==='flat'?{v:o.sp*1.3,top:150,clr:.09}:o.kind==='slice'?{v:o.sp*1.28,top:40,side:-190,clr:.13}:{v:o.sp*1.28,top:275,side:70,clr:.3}}
  if(o.kind==='lob')return{el:.92,top:sl?-70:150};
  if(o.kind==='drop')return{el:M.dropEl(k,o,r.weak),top:r.weak?-110:-210,clr:.18};
  if(k.smash)return{v:o.sp*(r.next?.98:1.2)*w,top:fl?30:sl?-60:140,clr:.05};
  if(k.volley)return{v:o.sp*1.12*w,top:sl?-120:fl?-40:120,clr:.1};
  if(!sl&&!fl&&o.kind!=='feet'){const T=TUNE.top,q=M.wideTop(r.x??o.tx);return{v:o.sp*TUNE.ball.topV*w,top:lerp(...T.spin,q)*(r.weak?.7:1),clr:r.weak?.7:lerp(...T.clear,q)}}      // down the middle there's room over the net. Out wide it leaves flat and fast, and the spin makes it dip
  return{v:o.sp*(sl?TUNE.ball.sliceV:fl?TUNE.ball.flatV:TUNE.ball.topV)*w,top:(fl?40:sl?-215:TUNE.ball.topSpin)*(r.weak?.7:1),clr:r.weak?.9:o.kind==='feet'?.12:fl?.10:sl?.2:.7};
}
// where he gets his racket on it
function meets(f,F,k,o,r,from){
  const air=F[1]<Math.min(8,(r.y||9)-.3)&&o.kind!=='drop';if(air){const t=f.when(-F[1]);if(t&&t<(f.B[0]?.t??9)-.02)return t}
  const b=f.B[0],e=f.B[1]?.t??b.t+1.4,h=1.55;let best=1e9,T=b.t+.4;for(let t=b.t+.12;t<e-.04;t+=.01){const p=f.at(t),need=.30+Math.max(0,Math.hypot(p[0]-from[0],p[1]-from[1])-1.7)/7,c=Math.abs(-p[1]-F[1])*.36+Math.max(0,h*.8-p[2])*4.2+Math.max(0,p[2]-h*1.32)*2.4+Math.max(0,-p[1]-16)*9+(t-b.t)*.25+Math.max(0,need-t)*14;if(c<best){best=c;T=t}}return T;
}
// what your hit sounds like: the spin, the kind of shot, and how good a choice it was. Great ones in a row climb
const spinOf=o=>o.spin==='slice'?'slice':o.spin==='flat'||o.spin==='power'||o.kind==='flat'?'flat':'top',kindOf=(o,k)=>k.why==='toss'?'serve':k.smash?'smash':o.kind==='drop'?'drop':o.kind==='lob'?'lob':k.volley?'volley':'';
function tone_(o,k,r){const l=g.log.at(-1);let n=0;for(let i=g.log.length-2;i>=0&&g.log[i].choice>=56;i--)n++;return{s:spinOf(o),k:kindOf(o,k),x:g.cp?.[0]||0,q:l.late||r.weak?0:lesson()?3:g.big?3:l.choice>=40?2:1,n,mute:g.sig?1:0}}
function launch(tau){
  g.cordT=0;  const k=g.k,o=g.o,r=g.res,s=M.state(k),a=g.cp;g.t=0;g.trail=[];g.s=s;
  const F=farEnd({...s,bx:a[0],by:a[1]},r);g.F=F;const Ts=Math.max(.42,Math.hypot(F[0]-a[0],F[1]+a[1])/(o.sp*(o.kind==='lob'?.8:1)*(r.weak?.74:1)));g.ovol=false;
  const near=()=>{if(g.sig||lesson()||r.cord)return;                            // a ball he can reach isn't a clean winner: he gets a racket on it and misses
    if((r.end==='winner'||r.end==='ace')&&M.meetAt(g.fly,[s.ox,-s.oy],M.HIS,s.oy<8).slack>.2){const u=M.rng(match.seed*91+match.pt*7+g.log.length)();Object.assign(r,M.forced(u),r.serve?{call:u<.45?'He frames the return':u<.75?'Return in the net':'Return out'}:{})}};
  if(r.cord){g.fly=Phys.cord(a,[r.x,-r.y],{up:r.cord!=='die',v:clamp(leave(o,k,r).v||20,14,34)});g.hopT=g.fly.B[0].t;g.Tc=r.cord==='let'?1.4:Math.min(meets(g.fly,F,k,o,r,[s.ox,-s.oy]),(g.fly.B[1]?.t??9)-.03);g.C=g.fly.at(g.Tc);g.ovol=false}
  else if(r.x!=null){g.fly=Phys.shot(a,[r.x,-r.y],{...(g.sig?SIG[st.who].leave(o,k,r):leave(o,k,r)),T:5,solid:true});if(!g.fly.B[0])g.fly=Phys.shot(a,[r.x,-Math.max(2,r.y)],{el:.8,T:5});g.hopT=g.fly.B[0]?.t??1;near();g.Tc=meets(g.fly,F,k,o,r,[s.ox,-s.oy]);g.C=g.fly.at(g.Tc);g.ovol=g.Tc<g.hopT}else{g.fly=null;g.Tc=1.4;g.C=[F[0],-F[1],1]}
  g.ts=Ts/g.Tc;g.chase=chase({...s,by:a[1]},r,o);call('');Snd.hush(!!r.end&&!r.he);g.evT=g.keyT=null;g.hopped=false;
  g.fin=g.mvIn=g.yp=null;const he=!!r.he&&!r.fault;if(he){g.pos=g.fate=null;g.asked=false;g.dest=M.backAt(k,o,r,M.drift(k,o,r));g.need=lesson()&&!spins()&&g.log.length===2;g.held=false;if(spins())spinMeasure()}
  if((r.end&&!he)||r.fault){g.phase='fin';g.rate=1;g.fin=finale();g.beat=0;g.evi=0;g.cam=0}else g.phase='out';moveOut(tau);ui();
  if(r.end!=='frame')Snd.hit(tone_(o,k,r));if(!g.sig&&!lesson()&&Math.random()<(o.spin==='power'||k.smash?1:k.why==='toss'?.6:(g.big?.5:.24)+.06*g.log.length))Snd.line(st.who,o.spin==='power'||k.smash?'G':'g',Math.min(.85,.5+.05*g.log.length));if(g.sig){call(SIG[st.who].name+'!',SIG[st.who].line,!StarCam.on);if(StarCam.on)$('call').className='in star';Snd.sig(st.who);Snd.line(st.who,'x',1,.05)}if(g.log.at(-1).late){call('Too slow!','Pick a spot sooner.',true);g.tl=T;Snd.play('late',{v:.34})}const n=g.log.length;if(n>=5&&set())Snd.puff(Math.min(1.6,.7+.15*(n-5)),0,st.who);if(n>=4&&g.big&&!g.sig&&set())Snd.ooh(.45)
}
const chased=t=>at(g.chase,Math.max(0,t)*g.ts);
/* ---------- where both players go, and when they swing ---------- */
const legs=(w,o)=>World.plan(w,o);
// waiting for the point to start
function moveWait(k){
  if(k.why==='toss')return moveIn(k);
  const A=[k.from[0],-OSV()],ot=t=>[A[0],A[1]+go('opp','serve',t-2)],Y=k.youFrom,yt=()=>[Y[0],Y[1]];
  g.mv={you:{at:yt,plan:legs('you',{at:yt,T:3,feet:null,split:[1.87,2.15]})},opp:{at:ot,id:'serve',hitAt:A,plan:legs('opp',{at:ot,T:2,hit:{id:'serve',t:2,at:A},feet:serveFeet('opp',A)})}};
}
const serveFeet=(w,A)=>World.serveFeet(w,A);
// during a ball coming to you: he recovers, you split-step, move, set your feet and swing
function moveIn(k){
  const old=g.mv||{};
  if(k.why==='toss'){
    const A=[k.you[0],SV()],again=!!old.you?.out,pr=World.cast.opp.root.position,yr=World.cast.you.root.position,y1=again?[yr.x-A[0],yr.z-A[1]-go('you','serve',-2)]:[0,0],p=t=>{const u=1-ease(clamp(t/.4,0,1));return[A[0]+y1[0]*u,A[1]+go('you','serve',t-2)+y1[1]*u]},e0=at(k.path,0),off=again?[pr.x-e0.x,pr.z+e0.y]:[0,0],q=t=>{const e=at(k.path,t),u=1-ease(clamp(t/.95,0,1));return[e.x+off[0]*u,-e.y+off[1]*u]};
    // k: whose serve this was made for. A let is a new serve with the same number, and he used to stand where the last one had carried him
    g.mv={k,you:{at:p,id:'serve',hitAt:A,plan:legs('you',{at:p,T:2,hit:{id:'serve',t:2,at:A},...(again?{}:{feet:serveFeet('you',A)})})},opp:{at:q,plan:legs('opp',{at:q,T:k.T,...(again?{}:{feet:null})})}};return}
  const f=feed(k),Tc=f.Tc,was=old.you?.out,y0=was?old.you.at(g.Tc):k.youFrom,v0=was?vel(old.you.at,g.Tc):[0,0],net=k.volley||k.smash;k.sty='';if(!net)k.sty=slides(y0,stand(k),Tc,0,k.wing,1);let gl=null;if(k.sty){gl=glide(y0,v0.map(v=>clamp(v,-4,4)),stand(k),.13,Tc,World.slide(k.sty));if(gl.V>8.2){k.sty='';gl=null}}
  const id=strokeOf(k),B=stand(k),dash=Math.hypot(B[0]-y0[0],B[1]-y0[1])/Math.max(.2,Tc-(net?.4:.54))>3.3,sp=[0,.15],y1=gl?gl.at:dash?sprint(y0,v0.map(v=>clamp(v,-4,4)),B,.13,Tc-.05):track(y0,v0.map(v=>clamp(v,-4,4)),B,.13,Tc-(net?.14:.27)),yt=k.smash?t=>{const p=y1(t);return[p[0],p[1]+go('you','smash',t-Tc)]}:y1;
  const hid=k.why==='serve'?'serve':old.opp?.id||'fh',p0=at(k.path,0),A=k.why==='serve'?[k.from[0],-OSV()]:old.opp?.hitAt||[p0.x,-p0.y],ot=t=>{const e=at(k.path,clamp(t/Tc,0,1)*k.T),w=1-ease(clamp((t-.06)/(.40*Tc),0,1)),g2=go('opp',hid,Math.min(t,.5)),oc=old.opp?.carry,cq=left_(oc,t);return[e.x+(A[0]-p0.x+(oc?oc.d[0]*cq:0))*w,-e.y+(A[1]+g2+p0.y+(oc?oc.d[1]*cq:0))*w]},o1=tame(ot,Tc,FAST,false,Math.min(.07,Tc*.06),Math.min(.30,Tc*.25),8.6),e1=o1(Tc),e2=o1(Tc-.05),ve=[(e1[0]-e2[0])/.05,(e1[1]-e2[1])/.05],op=t=>{if(t<=Tc)return o1(t);const c=.16*(1-Math.exp(-(t-Tc)/.16));return[e1[0]+ve[0]*c,e1[1]+ve[1]*c]};   // still on the move when you hit it
 
  const hv=Math.hypot(...vel(op,Tc-.14)),yS=soften(yt,Tc,Tc+.7,was&&!gl?v0:null),oS=soften(op,null,Tc+.7,was&&old.opp?.out?vel(old.opp.at,g.Tc):null);
  g.mv={you:{at:yS,id,hitAt:B,carry:gl,skid:gl?.t,plan:legs('you',{at:yS,T:Tc,split:sp,first:[B[0]-y0[0],B[1]-y0[1]],hit:{id,t:Tc,at:B,run:dash,dir:gl?.d}})},opp:{at:oS,id:hid,hitAt:A,fix:old.opp?.fix,plan:legs('opp',{at:oS,T:Tc,prev:{id:hid,t:0,at:A,dir:old.opp?.carry?.d},...(hv<1.9&&k.why!=='serve'?{split:[Tc-.13,Tc+.15]}:{})})}};
}
// during your shot: you recover, he split-steps, chases, and swings if he can get there
function moveOut(tau){
  const CH=g.chase,TS=g.ts,chased=t=>at(CH,Math.max(0,t)*TS);      // his run belongs to this ball, so a replay later still finds it
  const k=g.k,o=g.o,r=g.res,f=g.fin,sv=k.why==='toss',old=g.mvIn=f?.opphit&&g.mvIn||g.mv,id=old.you.id,sid=g.swung?.id||id,Y0=old.you.hitAt,land=sv?(k.sv?.26:.50):o.kind==='approach'||k.volley?.12:.30,R=r.fault||f?.net!=null&&!f.opphit&&Y0[1]<8?Y0:g.dest||r.me||ready(),T=g.Tc,far=Math.hypot(R[0]-Y0[0],R[1]-Y0[1]),t1=r.fault?f.T+.7:g.dest||r.me?Math.max(land+.3,T):Math.min(T-.1,land+.5+far/3.4),stay=r.end==='frame';
  const cy=old.you.carry;let yt=t=>{const q=left_(cy,t),y=Y0[1]+go('you',id,Math.min(t,.5))+(cy?cy.d[1]*q:0),u=stay?0:ease(clamp((t-land)/Math.max(.4,t1-land),0,1));return[lerp(Y0[0]+(cy?cy.d[0]*q:0),R[0],u),lerp(y,R[1],u)]};
  if(f?.opphit&&g.yp)yt=g.yp;else yt=tame(yt,Math.max(T,f?.T||0)+1.6,6.6,true);g.yp=yt;
  const X={you:{},opp:{}};
  if(f?.opphit&&f.path){              // he's hit the last ball and it's coming: go after it
    const b=yt,T1=f.opphit,a1=b(T1),v1=vel(b,T1),h=hunt(f.path,T1,a1,v1,{net:a1[1]<9.4,arm:2.95,give:f.end==='oppNet'?f.key-T1+.12:f.end==='oppOut'?Math.max(.3,(f.key-T1)*.82):9}),L=/^(hisWinner|passed)$/.test(f.end)&&h.miss?lunge('you',a1,v1,T1,h.miss):null;yt=t=>t<T1?b(t):(L||h).at(t);
    if(L){f.lunge={...h.miss,x:L.p[0]};X.you=L;if(f.end==='passed'){f.key=h.miss.t;f.at=[lerp(L.root[0],L.p[0],.75),L.root[1],1.2];f.who='you';f.line=false;f.tag='Past you!';f.T=Math.max(f.key+.8,f.T)}}}
  const reach=!f||!!f.opphit,C=g.C,s=g.s,bh=C[0]-s.ox>.25,e0=old.opp.at(tau),id0=(g.ovol?'v':r.next?.why==='his'||f?.end==='oppFrame'?'s':'')+(bh?'bh':'fh'),at0=i=>{const q=spot('opp',i);return[C[0]-q[0],C[1]-q[1]]};let id2=id0,B=at0(id0),og=null;if(reach&&!g.ovol){const y=slides(e0,B,T,0,bh?'B':'F',0),i=SLID[y]?.[id0];if(i){og=glide(e0,vel(old.opp.at,tau).map(v=>clamp(v,-3.5,3.5)),at0(i),.13,T,World.slide(y));if(og.V>8.6)og=null;else{id2=i;B=at0(i)}}}
  if(f?.opphit&&g.mv.out&&g.mv.opp.reach){id2=g.mv.opp.id;B=g.mv.opp.hitAt;og=g.mv.opp.carry}      // he's already swinging, so nothing about it changes now
  const hv=Math.hypot(...vel(old.opp.at,tau)),cT=chased(T),c0=chased(0);
  // he's set a moment before he swings, so his last strides squeeze in earlier
  const set=Math.max(T*.62,T-.30),sq=t=>reach?(t<set?t*T/set:T):Math.min(t,T+.5);
  let hop=hv<2.6&&T>.5?[0,.15]:null;const run=!reach&&g.fly?hunt(f.net!=null?Phys.shot(g.cp,[clamp(r.x,-4,4),-clamp(r.y,3,11)],{v:22,top:120}):g.fly,0,e0,vel(old.opp.at,tau),{net:-e0[1]<8,give:f.net!=null?f.key+.12:f.quick?.3:/out|df|fault/.test(f.end)?Math.max(.3,f.key*.8):9,arm:3.6}):null;
  if(run?.miss&&(f.end==='winner'||f.end==='ace')){const L=lunge('opp',e0,vel(old.opp.at,tau),0,run.miss);if(L){run.at=L.at;X.opp=L;f.dive=run.miss;if(r.cine.kind==='stretch'){f.key=run.miss.t;f.line=false;f.who='opp';f.at=[lerp(L.root[0],L.p[0],.7),L.root[1],1.2];f.T=f.key+.8}}}
  const o1=run?run.at:t=>{const e=chased(sq(t)),w=1-ease(clamp(t/.5,0,1)),u=reach?ease(clamp((t-.12)/(set-.12),0,1)):0;return[e.x+(e0[0]-c0.x)*w+(B[0]-cT.x)*u,-e.y+(e0[1]+c0.y)*w+(B[1]+cT.y)*u]},ot=run?o1:og?og.at:tame(o1,T,FAST,false,0,hv<2?Math.min(.22,T*.3):0),rush=reach&&Math.hypot(...vel(ot,T-.12))>1.6;
  const fx=(cp,root,w,i)=>{const o=spot(w,i);return[cp[0]-root[0]-o[0],cp[1]-root[1]-o[1],cp[2]-o[2]]};
  const oa=ot(T),ob=ot(T-.05),oe=reach?[(oa[0]-ob[0])/.05,(oa[1]-ob[1])/.05].map((v,i,L)=>v*Math.min(1,4.5/(Math.hypot(...L)||1))):[0,0];      // still on the move when he hits it
  const end=f?f.T+1.35:0,ty=f?finish('you',yt,X.you,f):{at:yt},to=f&&!reach?finish('opp',ot,X.opp,f):f?finish('opp',t=>{if(t<=T)return ot(t);const c=og?left_(og,t-T):.16*(1-Math.exp(-(t-T)/.16)),d=og?og.d:oe;return[B[0]+d[0]*c,B[1]+go('opp',id2,Math.min(t-T,.5))+d[1]*c]},{},f):{at:ot},hits=reach&&(!f||f.opphit),calm_=Math.hypot(...vel(yt,Math.max(0,T-.2)))<1.9;ty.at=soften(ty.at,ty.p?.hit?.t??(f?null:T),(f?end:T)+.9,null,f?.opphit&&g.phase==='fin'?f.opphit:null);to.at=soften(to.at,reach?T:to.p?.hit?.t,(f?end:T)+.9,vel(old.opp.at,tau));g.yp=ty.at;
  g.mv={you:{at:ty.at,out:1,id,sid,hitAt:Y0,fix:g.swung?.fix,carry:cy,hopAt:hits?T:null,...ty.x,plan:legs('you',{at:ty.at,T:f?end:Math.max(T,.5)+.3,prev:{id,t:0,at:Y0,dir:cy?.d},...(hits&&calm_?{split:[T-.13,T+.15]}:{}),...ty.p})},
    opp:{at:to.at,out:1,id:id2,hitAt:B,reach,fix:reach?fx(C,B,'opp',id2):null,carry:og,skid:og?.t,...to.x,plan:legs('opp',{at:to.at,T:f?end:T,split:hop,first:g.fly?[C[0]-e0[0],C[1]-e0[1]]:null,...(reach?{hit:{id:id2,t:T,at:B,run:rush,dir:og?.d},on:!!f}:{}),...to.p})}};
}
// one he can't quite get to: he throws everything at it and slides past. m is where and when the ball goes by. Nothing if it's hopeless
function lunge(w,a,v,t0,m){
  const me=w==='you',sd=Math.sign(m.x-a[0])||1,id=(sd>0)===me?'xfh':'xbh',so=spot(w,id),Z=World.slide('X'),L=m.t-t0;if(L<.5)return null;let R=[m.x-so[0]-sd*.62,m.y-so[1]],G=glide([0,0],[0,0],[R[0]-a[0],R[1]-a[1]],.16,L,Z);
  if((R[0]-a[0])*sd<.35)return null;const top=me?6.9:7.4;if(G.V>top){const k=top/G.V,D=Math.hypot(R[0]-a[0],R[1]-a[1]);if(D*(1-k)>1.15)return null;R=a.map((q,i)=>q+(R[i]-q)*k)}
  G=glide(a,v.map(q=>clamp(q,-4,4)),R,.16,L,Z);return{at:t=>G.at(t-t0),root:R,p:[m.x,m.y],more:{id,t:m.t},hit:{id,t:m.t,at:R,run:true,dir:G.d},skid:t0+G.t,t:m.t}}
// what each of them does once it's over: nobody just stands there. Someone who let it go says it's out, the loser hangs his head, the winner pumps a fist, and they walk
function finish(w,at,L,f){
  const me=w==='you',won=me===!!g.res.won,R=M.rng(match.seed*53+match.pt*17+g.log.length*5+(me?1:2)),pick=(...q)=>q[Math.floor(R()*q.length)],K=f.key,flt=!!g.res.fault,mine=me?/^(out|net|frame|df|fault)$/.test(f.end):/^opp/.test(f.end),went=/out|df|fault/i.test(f.end)&&f.net==null&&(me?/^opp/.test(f.end):!/^opp/.test(f.end)),x={acts:[],more:[]},p={};
  if(calm&&!L.more)return{at,x,p};
  let tw=K+.42;
  if(L.more){x.more.push(L.more);x.skid=L.skid;p.hit=L.hit;p.on=true;tw=L.t+.95;x.acts.push({k:pick('knees','slump','slump','sky'),t:L.t+.78})}
  else if(went){x.watch=[K-.5,K+.45];if(!L.more)x.acts.push({k:'let',t:K-.46,len:.62});if(!flt)x.acts.push({k:'call',t:K+.10,len:.85});tw=K+.80}
  else if(won){x.acts.push({k:pick('fist','fist','twirl'),t:K+.16});tw=K+.38}
  else if(mine){if(!flt)x.acts.push({k:pick('slump','strings','strings','sky'),t:K+.12});tw=K+(f.end==='frame'?.75:.42)}
  else{x.watch=[K-.35,K+.5];x.acts.push({k:pick('slump','sky','knees'),t:K+.36});tw=K+.7}
  if(f.opphit&&!me)tw=Math.max(tw,f.opphit+.62);if(flt)return{at,x,p};
  // the way he walks: the winner towards the next point, the loser turns round and goes back for it
  const a=at(tw),v=vel(at,tw),s0=Math.abs(a[0])>1.6?-Math.sign(a[0]):R()<.5?1:-1,back=me?1:-1,d=won?[s0*.86,-.5*back]:[s0*.74,.67*back],sp=won?1.35:1.1,w0=t=>{const u=t-tw;return sp*(u-.32*(1-Math.exp(-u/.32)))};
  x.rx=tw-.1;p.walk=tw;return{at:t=>{if(t<=tw)return at(t);const c=.16*(1-Math.exp(-(t-tw)/.16)),q=w0(t);return[a[0]+v[0]*c+d[0]*q,a[1]+v[1]*c+d[1]*q]},x,p}}
const ready=()=>{const k=g.k,Y=stand(k),o=g.o,net=k.you[1]<10.2;return k.why==='toss'?[k.you[0]*.7,k.sv?8.6:12.55]:[Y[0]*(net||o.kind==='approach'?.7:.5),o.kind==='approach'?7.4:net?Math.max(3.9,Y[1]-3):Math.max(Y[1],12.5)]};
/* ---------- after you hit, your player gets back into position alone. Swipe, or tap your side of the court, to send them somewhere else ---------- */
const moving=()=>!spins()&&!starUp()&&!drill()&&g.phase==='out'&&!!g.res?.he&&g.t<g.Tc-.12,mustGo=()=>g.phase==='out'&&g.need&&!g.pos;
function choose(p){
  const n=g.t,b=g.yp,a=b(n),v=vel(b,n),want=M.backAt(g.k,g.o,g.res,p),left=Math.max(.2,g.Tc-n),w0=vel(b,Math.max(0,n-.04)),q=1+TUNE.fast.tempo*M.fast(),run=runTo(a,v,n>.07?v.map((x,i)=>clamp((x-w0[i])/.04,-15,15)):[0,0],want,left-.04,clamp(Math.hypot(want[0]-a[0],want[1]-a[1])/Math.max(.2,left-.3),TUNE.you.run[0],TUNE.you.run[2])/q,TUNE.you.run[1]),go2=t=>run(t-n),Y0=g.mv.you.hitAt,id=g.mv.you.id,set=Math.hypot(...vel(run,left-.2))<2.4;g.pos=p;g.yp=t=>t<n?b(t):go2(t);
  g.ep=(g.ep||0)+1;g.mv.you={...g.mv.you,at:g.yp,hopAt:set?g.Tc:null,plan:legs('you',{at:g.yp,T:g.Tc+.3,prev:{id,t:0,at:Y0,dir:g.mv.you.carry?.d},...(set?{split:[g.Tc-.13,g.Tc+.15]}:{})})};g.chose=T;if(!lesson()&&st.moved<6){st.moved++;save()}Snd.tick();buzz(8);ui();
}
// what he does with your ball, now that you're standing wherever you ended up
function fate(pos){const R=spins()?M.spun(g.k,g.o,g.log.length-1,pos):lesson()?M.scripted(g.k,g.o,g.log.length-1,pos):starUp()&&g.log.length===1?M.gem(g.k,g.o,pos):g.sig?M.gift(g.k,g.o,g.res,pos):M.play(g.k,g.o,g.ex||undefined,pos);if(R.next){R.next.p0=g.C;feed(R.next)}return R}
function settle(){
  const q=g.yp?.(g.Tc),pos={...(g.pos||M.drift(g.k,g.o,g.res)),...(q?{me:[...q]}:{})},R=fate(pos),l=g.log.at(-1);l.res=R;l.pos=g.pos?.id||null;l.moved=!!g.pos;
  if(R.next){g.hopped=false;openBall(R.next);return}
  g.res=R;Snd.hush(true);g.evT=g.keyT=null;g.phase='fin';g.rate=1;g.fin=finale();g.beat=0;g.cam=0;g.evi=Math.max(0,g.fin.ev.findIndex(e=>e[0]>=g.t-.03));g.ep=(g.ep||0)+1;moveOut(0);ui();
}
let sw=null;
const nope=()=>nudge('He\'s stretched, so go get him. Swipe up to run in.','no'),chipXY=()=>{const a=(g.yp||g.mv.you.at)(g.t);return Art.P(a[0],a[1],.6)};
// which way a swipe points, as steps across and up the court
const headed=(dx,dy)=>{const L=Math.hypot(dx,dy)||1,u=clamp(L/70,.5,1);return M.steer(g.k,g.o,g.res,dx/L*u,dy/L*u)};
const swDown=(e,at)=>{sw={id:e.pointerId,at,to:at,p:null};try{stage.setPointerCapture(e.pointerId)}catch{}};
function swMove(e){if(!sw||e.pointerId!==sw.id)return;if(!moving()){sw=null;return}sw.to=at2(e);const dx=sw.to[0]-sw.at[0],dy=sw.to[1]-sw.at[1];if(Math.hypot(dx,dy)<22)return;const p=headed(dx,dy);if(g.need&&p.id!=='in')return;
  const an=Math.atan2(dy,dx),off=sw.p?Math.abs(Math.atan2(Math.sin(an-sw.an),Math.cos(an-sw.an))):9;
  if(!sw.p||(p.id!==sw.p.id||p.s!==sw.p.s)&&off>.3){sw.p=p;sw.an=an;choose(p)}}      // he goes the moment you swipe, no need to lift your finger
function swUp(e){if(!sw||e.pointerId!==sw.id)return;swMove(e);const q=sw;sw=null;if(!q||q.p||!moving())return;if(g.need)return nope();
  if(StarCam.w>.1)return;const c=Art.unP(...q.at);if(c&&c[1]>1.2&&Math.hypot(q.to[0]-q.at[0],q.to[1]-q.at[1])<14)choose({id:c[1]<8?'in':c[1]>13.4?'back':'mid',s:Math.abs(c[0])>1.6?Math.sign(c[0]):0,x:clamp(c[0],-4.6,4.6),y:clamp(c[1],2.6,15)})}
const showMe=()=>lesson()||st.moved<6&&(g.showN||(st.handN|0)<12)&&!!(g.showN??=st.handN=(st.handN|0)+1);   // a hand on screen, until you've done it a few times, or seen it enough to know
function steerUI(){
  const Q=chipXY(),up=lesson();if(g.pos){if(T-g.chose<.5){const q=Art.P(g.pos.x,g.pos.y,.3);Art.run(Q,q,T)}return}
  if(!moving()||g.t<.22||StarCam.w>.1||lesson()&&!g.need||!showMe())return;
  const n=1.3,f=T-(g.showT??=T),D=up||(g.res.he.ph==='def'||g.res.he.c<.35)&&g.k.ph!=='def'?[[0,-1]]:[[-1,0],[1,0],[0,-1]],d=D[Math.floor(f/n)%D.length];Art.ring2(Q,T);Art.finger(Q,[Q[0]+d[0]*78,Q[1]+d[1]*78],f%n/n);
  Art.label(Art.size()[0]/2,Art.P(0,-2.4)[1],up?'Swipe up to run in':D.length>1?'Swipe to steer '+me():say('He\'s in trouble. Swipe up'),up?'#10264a':'#10264a',20,'#e6f034');
}
// seconds before (-) or after (+) your racket meets the ball
function phase(){const k=g.k,s=g.swung,n=k.why==='toss'?g.tossT:g.t;if(s?.auto){if(k.why==='toss')return Math.min(0,n-TOSS-LAG);const f=feed(k);return Math.min(0,warp(n,WIN(k),f.Tc)-f.Tc)}if(s){const u=clamp((n-s.n)/(s.tc-s.n),0,1);return s.f*(1-u)}
  // while he waits for you he keeps easing into the ball instead of freezing
  const ease2=(v,a,b)=>v<a?v:a+(b-a)*(1-Math.exp(-(v-a)/(b-a)));if(k.why==='toss')return n==null?-2:ease2(n-TOSS-LAG,-.13,-.075);const f=feed(k),left=warp(n,WIN(k),f.Tc)-f.Tc,q=ease2(left,-.17,-.09);return left>-.13?Math.min(0,lerp(ease2(-.13,-.17,-.09),0,(left+.13)/.12)):q}   // out of time: the swing comes anyway, late and rushed
// the toss: out of the hand, up, and back down onto the strings
const REL=-.80;
function tossBall(n){const k=g.k,f=n-TOSS-LAG,A=[k.you[0],SV()],so=spot('you','serve'),c=[A[0]+so[0],A[1]+go('you','serve',0)+so[1],so[2]],hand=f=>{const h=World.palm('you','serve',f);return[A[0]+h[0],A[1]+go('you','serve',f)+h[1],h[2]]};
  if(f<REL)return hand(Math.max(f,-1.18));return Phys.toss(hand(REL),c,-REL)(f-REL)}
function hisToss(f){const x=g.k.from[0],A=[x,-OSV()],so=spot('opp','serve'),c=[x+so[0],A[1]+go('opp','serve',0)+so[1],so[2]],hand=f=>{const h=World.palm('opp','serve',f);return[x+h[0],A[1]+go('opp','serve',f)+h[1],h[2]]};if(f<REL)return hand(f);return Phys.toss(hand(REL),c,-REL)(f-REL)}
/* ---------- the last ball, traced through to the end ---------- */
// a ball off the frame can get its picture taken and hung on a wall. TUNE.framed says which wall, or none
// The gallery is for points that win you the game, the nail is for the first ordinary one, and after that it's the wall, where the others are already hanging. Your own misses don't get one
const FLASH=.24,picOf=who=>{if(!set()||LAB)return null;const n=match.snaps?.length|0,q=window.__frm??(!TUNE.framed||who!=='opp'?'':match.pts[0]===(tb()?4:3)?'gallery':n?'wall':'nail');return q?{s:q,who,n:match.snaps?.length|0,name:who==='opp'?CREW[riv()].name:me(),old:[...match.snaps||[]]}:null};
// the picture is whatever the court showed at that moment
function grab(){const a=$('gl'),k=Math.min(1,720/a.width),q=document.createElement('canvas');q.width=Math.round(a.width*k);q.height=Math.round(a.height*k);try{q.getContext('2d').drawImage(a,0,0,q.width,q.height)}catch{}return q}
// what's on the wall right now, kept for the moment it slides away
let wall=null;const still=()=>{const q=document.createElement('canvas');q.width=cv.width;q.height=cv.height;q.getContext('2d').drawImage(cv,0,0);return{q,t:T}};
const veil=v=>{for(const id of['bug','repB','odds','lock'])$(id).style.visibility=v?'hidden':''};      // the score and the buttons wait until the wall is out of the way
function slide(){if(!wall)return;const u=(T-wall.t)/.42;if(u>=1||calm){wall=null;veil(false);return}const[W,H]=Art.size(),c=Art.c,e=u*u*(3-2*u),h=W*wall.q.height/wall.q.width;c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=18;c.drawImage(wall.q,0,-e*(h+24),W,h);c.restore()}
// it's a posed picture: back to the moment he hit it, with the ball on the rim and a face to match
function pose(){const t0=g.t,L=g.trail;g.posing=true;g.t=g.fin.opphit;g.trail=[];let q;try{paint();q=grab()}finally{g.t=t0;g.trail=L;g.posing=false}return q}
// the word rides on into the moment after the point, so nothing blinks off halfway
const wordOn=(f,ph,t)=>!g.res.fault&&!f.pic&&(ph==='fin'&&(g.evT||f.end==='passed')&&t>=f.key-.001||ph==='after'&&g.plain);
function finale(){
  const k=g.k,o=g.o,r=g.res,a=g.cp,c=r.cine,end=r.end||'fault',R=M.rng(match.seed*37+match.pt*11+g.log.length),you=stand(k),rnd=R(),f={end,ev:[]},cross=(p,q)=>p[0]+(q[0]-p[0])*p[1]/(p[1]-q[1]||1);
  const intoNet=(p,xn,t0,v,top)=>{const B=Phys.netted(p,xn,(.5+.32*rnd)*Phys.TALL,{v,top}),h=B.hit||{t:.8,x:xn};f.key=t0+h.t;f.at=[h.x,Math.sign(p[1])*.2,.9*Phys.TALL];f.tag='Net!';f.net=h.x;f.ev.push([f.key,'net']);return t=>B.at(t-t0)};
  const clip=(p,t0,sx,sy)=>{const B=Phys.sim(p,[sx*(3+2.4*rnd),sy*(1.8+2*R()),6.4+R()],-120,0,{T:5,solid:true});f.key=t0+.03;f.ev.push([t0,'frame']);return t=>B.at(Math.max(0,t-t0))};
  const net1=end==='net'||r.fault==='net'||(end==='df'&&c.kind==='net');
  if(end==='frame'){f.ball=clip(a,0,(k.wing==='F'?1:-1),rnd<.5?1:-1);f.at=[lerp(a[0],you[0],.5),lerp(a[1],you[1],.5),1.55];f.who='you';f.tag='Off the frame!';f.quick=true;f.pic=picOf('you')}
  else if(net1){const L=leave(o,k,r);f.ball=intoNet(a,cross(a,[r.x,-r.y]),0,Math.max(14,L.v||18),L.top)}
  else if(['out','winner','ace','df','fault'].includes(end)){
    const P=g.fly,tb=P.B[0].t;f.ball=t=>P.at(t);f.ev.push([tb,'bounce']);if(P.cordT)f.ev.push([P.cordT,'cord']);if(P.B[1])f.ev.push([P.B[1].t,'bounce2']);f.key=tb;f.at=[r.x,-r.y,.1];f.line=true;
    f.tag=r.fault==='let'?'Let!':r.cord?'Net cord!':end==='out'||end==='df'||end==='fault'?'Out!':end==='ace'?'Ace!':c.kind==='line'?'In!':'Winner!';
  }else{                                      // he plays the last ball
    const C0=g.C,T1=g.Tc,P=g.fly;f.ev.push([g.hopT,'bounce0'],[T1,'opphit']);f.opphit=T1;f.dir=C0[0]-g.s.ox>.25?1:-1;let B;const open=(o.kind==='approach'||k.you[1]<10.2?you[0]*.5:you[0]*.3)>0?-1:1;
    if(end==='oppFrame'){B=clip(C0,T1,f.dir,rnd<.5?1:-1);f.at=[C0[0]*.75+g.s.ox*.25,C0[1],1.6];f.who='opp';f.tag='Off the frame!';f.pic=picOf('opp')}
    else{const m=c.m??.2,Z=r.last?r.last.Z:c.l==='side'?[open*(4.115-m),7.4+3.4*rnd]:[open*(1+2.2*rnd),11.885-m];
      if(end==='oppNet'){B=intoNet(C0,cross([C0[0],-C0[1]],[Z[0],-Z[1]]),T1,24,190);f.path=Phys.shot(C0,[clamp(Z[0],-3.6,3.6),9],{v:26,top:200})}
      else{const Q=r.last?.cord?Phys.cord(C0,Z,{up:r.last.cord==='up',v:r.last.v}):Phys.shot(C0,Z,{v:r.last?.v||28,top:r.last?.top||210,clr:r.last?.22:.3,T:5,solid:true});f.path=Q;f.key=T1+Q.B[0].t;if(Q.cordT)f.ev.push([T1+Q.cordT,'cord']);f.at=[Z[0],Z[1],.1];f.ev.push([f.key,'bounce']);if(Q.B[1])f.ev.push([T1+Q.B[1].t,'bounce2']);B=t=>Q.at(t-T1);f.near=true;f.line=true;f.tag=end==='oppOut'?'Out!':'In!';f.Z=Z}}
    f.ball=t=>t<T1?P.at(t):B(t)}
  // winners, balls on the line, net cords and points that settle a game: the camera leans in and time stretches for a blink. top, settling a game, gets more of it. Everything else just happens
  f.top=!drill()&&!LAB&&set()&&match.pts[r.won?0:1]===(tb()?4:3);
  f.big=!drill()&&(LAB||lesson()||g.sig||!!(r.cord||r.hisCord)||/^(winner|ace|hisWinner|passed|lobbed)$/.test(end)||!!c?.in&&c.m<.3||f.top);
  f.T=f.key+(f.pic?FLASH+Cine.LEN[f.pic.s]:r.fault?.6:f.top?.8:f.big?.6:.45);f.good=r.won;f.ev.sort((a,b)=>a[0]-b[0]);return f;
}
/* ---------- dances and sulks ---------- */
const OLD={strut:1,flex:1,tantrum:0,despair:0},bagOf={};let lastEm='';
// two from the set everyone shares, then one that only this player has. Shared ones are all dealt before any comes back around.
// flat ones need open court between him and the camera, still ones stay put for the final picture
const turns={},A0=()=>!calm&&World.EMOTES||{},hisOwn=(who,win)=>{const A=A0(),me=who==='you'?st.who:riv();return Object.keys(A).filter(k=>A[k].by===me&&!!A[k].win===win)};
function emoteFor(who,win,open=true,still,quick){
  const A=A0(),own=win?(who==='you'?'strut':'flex'):who==='you'?'tantrum':'despair',id=who+win,key=id+(who==='you'?st.who:'');if(!win&&open&&!quick&&A.smash&&!match.smashed&&Math.random()<(still?.08:.05)){match.smashed=true;return'smash'}
  const ok=k=>k!==lastEm&&(k in OLD||(open||!A[k].flat)&&(!still||A[k].still)),n=turns[key]=(turns[key]??0)+1,mine=!quick&&(n%3===2||still)?hisOwn(who,win).filter(ok):[];if(mine.length)return lastEm=mine[Math.floor(Math.random()*mine.length)];
  const fresh=()=>{const L=[own,...Object.keys(A).filter(k=>!A[k].rare&&!A[k].by&&!!A[k].win===win)];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
  let B=bagOf[id]||(bagOf[id]=fresh()),i=B.findIndex(ok);if(i<0){B=bagOf[id]=fresh();i=B.findIndex(ok)}const k=B.splice(Math.max(0,i),1)[0];return lastEm=k;
}
const emLen=(k,most)=>k==='smash'||World.EMOTES?.[k]?.by||k==='worm'?World.EMOTES[k].len:Math.min(most,World.EMOTES?.[k]?.len||2.4);
// the words for whichever player is dancing right now
const emo=(k,et,win,o)=>k in OLD?{...o,mo:null,pose:k,brow:win?(k==='flex'?.3:0):k==='tantrum'?1:-.9,eyes:win?1.05:k==='tantrum'?.8:1.25}:{...o,mo:null,pose:win?'joy':'slump',emote:k,et};
function emStart(e){e.on=true;if((e.who==='you')===!!g.won&&World.EMOTES?.[e.k]?.win)Rep.dance(danceAs(e.k));if(!lesson()&&(e.t0===0||e.len>0)&&Math.random()<.85&&!Snd.acts(e.who==='you'?st.who:riv(),World.EMOTES?.[e.k]?.cues)){const w=e.who==='you'?g.won:!g.won;Snd.line(e.who==='you'?st.who:riv(),w&&Math.random()<.16?'h':w?'w':'l',.9,e.t0?.15:.75)}const m=World.EMOTES?.[e.k];if(m?.tune)Snd.tune(m.tune,e.len+.3);e.i=0}
function emCues(e,t){const q=World.EMOTES?.[e.k]?.cues;while(q&&e.i<q.length&&t>=q[e.i][0])Snd.cue(q[e.i++][1],e.who==='opp'?riv():st.who);if(e.k==='smash'&&t>2.45&&!e.said){e.said=true;Snd.ump('abuse');call('Racket abuse!',`Warning, ${CREW[e.who==='opp'?riv():st.who].sir}`)}}
// new players get a dance after every point. As the rating climbs they fade out, until only a finished game earns one
// Ordinary misses get one half as often, and a short one
const party=()=>clamp((1200-st.elo.r)/150,0,1)*(g.fin?.big===false?.5:1);
function plain(){g.plain=1;g.bits=null;g.em={opp:null,you:{who:'you',k:'strut',t0:1.15,len:0,skip:1}};ui()}
// an ordinary point gets one quiet line, and only says how it ended if the word on the court didn't
const pointWords=r=>{const t=s=>(s||'').replace(/!/g,'').toLowerCase(),c=r.call.replace('!','');return[r.won?'Your point':'His point',['winner','ace','passed'].includes(r.end)||t(c)===t(g.fin?.tag)?'':c]};
function after(){
  if(LAB){mapSee(g.res.won);return Lab.done(g)}
  const r=g.res;g.phase='after';g.t=0;g.won=r.won;Snd.hush(false);{const n=g.log.length,wins=set()&&match.over;r.won?Snd.cheer(match.pt===4||wins?1.4:match.big?1.2:1,n):Snd.groan(['winner','ace'].includes(r.end));if(wins&&r.won)Snd.play('won',{v:.5,when:.25})}
  g.goal=null;if(lesson()){call('Game, set, match!','You win it');Snd.cheer(1.5)}else call(...pointWords(r),true);g.bits=r.won&&!calm?Array.from({length:lesson()?90:44},(_,i)=>[Math.random(),-Math.random()*.4,.25+Math.random()*.5,Math.random()*7,i%4]):null;
  const avg=Math.round(g.log.reduce((a,b)=>a+b.pts,0)/g.log.length);g.avg=avg;for(const l of g.log){match.stats.n++;if(!l.late&&l.best.win-l.o.win<.06)match.stats.good++}g.key=lesson()?null:starKey()||Coach.key(g.log,r.won);oddsUp(g.key);
  {const d=match.dp??=[0,0,0],mine=g.log.filter(l=>l.o.kind==='drop'&&!l.late).length,his=g.log.filter(l=>l.res.tried||l.res.his==='drop'&&l.o.kind!=='drop').length;d[0]+=his;d[1]=his?0:d[1]+1;d[2]=d[2]*TUNE.drop.fade+mine}      // [his drop shots so far, points since the last one, how many of yours he still remembers]
  mapSee(r.won);if(!L0()){jot(r);match.rec.fps=Math.round(1000/(msA||16.7));match.rec.late=Math.round(1e3*msL/(msN||1))/10;if(World.ease)match.rec.ease=World.ease;Folks.log(match.rec)}if(set()&&!esc_()){if(!(st.lv&&match.rec&&match.rec.at<st.lv.at))st.elo=M.Elo.point(st.elo,match.foe||match.lvl,r.won,match.ease,st.lv);save()}/* a match from before you chose a new level doesn't move the new one */streak(r.won);if(set()){match.av.push(avg);setScore(r.won);const m=match,cost=k=>k.good?0:k.l.late?.4:k.l.best.win-k.l.o.win;m.keys.push(g.key);if(m.game)g.key=r.won?m.keys.findLast?.(k=>k.good)||m.keys.at(-1):m.keys.reduce((a,b)=>cost(b)>cost(a)?b:a);call(m.over?(tie()?(r.won?'Tiebreak to you!':'Tiebreak to {R}'):r.won?m.one?'You held!':'Game, set, match!':m.one?'He breaks':'Match to {R}'):m.game?(r.won?'Your game':'His game'):pointWords(r)[0],m.game?(tie()?m.fin:m.games).join('-'):pointWords(r)[1],!m.game)}
  else match.done[match.pt]={won:r.won,avg,call:r.call,key:g.key};bug();if(!lesson()){umpPoint(r);keep(r)}
  // a framed picture is the whole celebration. No dance and no look back at the court: the wall slides away and the next thing is there
  if(g.fin?.pic){wall=still();veil(true);g.em={opp:null,you:{who:'you',k:'strut',t0:0,len:0,skip:1}};return result()}
  // inside a game only one of them gets a moment, so the match keeps moving
  if(set()&&!match.game){if(Math.random()>=party())return plain();const w=Math.random()<.62?r.won:!r.won,who=w?'you':'opp',small=!g.fin?.big,k=emoteFor(who,who==='you'?r.won:!r.won,true,false,small),e={who,k,t0:0,len:small?1.6:emLen(k,2.3)};g.em=who==='opp'?{opp:e,you:{who:'you',k:r.won?'strut':'tantrum',t0:e.len,len:0,skip:1}}:{opp:null,you:e};g.said=['',''];ui();return}
  const L=lesson();if(!L&&!(set()&&match.game)&&Math.random()>=party())return plain();
  const a=L?null:emoteFor('opp',!r.won),b=L&&!calm&&World.EMOTES?'guitar':emoteFor('you',r.won),la=a?emLen(a,2.3):.55;
  g.em={opp:a&&{who:'opp',k:a,t0:0,len:la},you:{who:'you',k:b,t0:la,len:emLen(b,L?3.7:3)}};g.said=[$('call').firstChild?.textContent||'',$('call').querySelector('small')?.textContent];ui();
}
// where somebody was when they stopped, and what they were playing on. It's how we find the spots where people give up
const device=()=>{const u=navigator.userAgent,v=r=>(r.exec(u)?.[1]||'').replace(/_/g,'.'),app=window.Native?'app':/Instagram|FBA[NV]|Snapchat|TikTok|musical_ly|Line\//.test(u)?'inside another app':/CriOS|Chrome/.test(u)?'Chrome':/FxiOS|Firefox/.test(u)?'Firefox':/Edg/.test(u)?'Edge':/Safari/.test(u)?'Safari':'other';
  return{on:/iPhone/.test(u)?'iPhone '+v(/OS (\d+(?:_\d+)?)/):/iPad/.test(u)?'iPad '+v(/OS (\d+(?:_\d+)?)/):/Android/.test(u)?'Android '+v(/Android (\d+)/):/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'other',app,w:innerWidth,h:innerHeight,load:ready3,video:vidHow,...(Intro.note?{film:Intro.note}:{}),...(window.World?.plain?{plain:World.plain}:{})}};
let ready3=null,msA=0,msN=0,msL=0,vidHow=null;
const place=()=>match?.auto&&!match.rec&&!g.log?.length?'after a match, with the next one waiting':g.phase==='home'?$('sheet').open?'home, '+(open||'window'):'home':`${{lesson:'first lesson',spins:'spin lesson',train:'coached points',set:'tour match',daily:'daily tiebreak',duel:'friend challenge',cup:'tournament',clutch:'escape room',drill:'drill'}[match?.mode]||'game'}, ${g.phase==='final'?'finished':'point '+((set()?match.n:match?.pt|0)+1)}`;
function gone(how){const r=match?.rec;if(r&&!r.over)r.left={how,point:r.pts.length+1,during:g.phase,sec:Math.round((Date.now()-r.at)/1000)}}
function leaving(){if(LAB||!Folks.me)return;gone('closed');if(match?.rec&&!match.rec.over)Folks.log(match.rec);st.last=[Date.now(),place()];st.dev=device();save();Folks.flush?.()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving();else if(match?.rec?.left&&!match.rec.over)delete match.rec.left});
// what gets written down about every point, for tuning the game later. The columns are named in cols
const COLS='situation,his ball,trouble,spin,x,y,chance to win,best chance,best x,best y,best spin,seconds to pick,too late,pressed x,pressed y,finger up or down,finger time,steered,ignored taps,goes in,best goes in',L0=()=>lesson()||LAB,r2=v=>Number.isFinite(v)?Math.round(v*100)/100:null,r3=v=>Number.isFinite(v)?Math.round(v*1000)/1000:null;
function jot(r){const m=match,at=Date.now();m.rec??={id:`${Folks.me?.id||'guest'}-${at.toString(36)}`,who:Folks.me?.id||'guest',name:Folks.me?.name||'Guest',at,build:BUILD,mode:m.mode,as:st.who,riv:m.riv,lvl:m.lvl,court:Art.id,phone:narrow(),dev:device(),r0:Math.round(st.elo.r),...(m.foe?{foe:m.foe}:{}),...(m.up?{up:m.up}:{}),...(m.sz<1?{sz:Math.round(m.sz*100)/100}:{}),...(m.mode==='daily'?{day:m.seed}:{}),...(cup()?{cup:m.cup,rd:m.rd,run:m.rid,...(m.tb5?{tb:1}:{}),...(m.wk?{wk:m.wk,...(st.cup?.first?{first:1}:{})}:{})}:esc_()?{esc:m.e.id,...(m.tb5?{tb:1}:{})}:{}),cols:COLS,pts:[]};
  const s=g.log.map(l=>({ph:l.k.why==='toss'?'serve':l.k.smash||l.k.volley?'net':l.k.ph,gap:Math.max(0,l.best.win-l.o.win),good:!l.late&&l.best.win-l.o.win<.06,late:!!l.late,sp:l.o.spin,t:r2(l.ask)}));
  m.rec.pts.push({won:r.won?1:0,end:r.end,serve:PT().role==='serve'?1:0,score:set()?[...m.games,...m.pts]:[m.pt],help:r2(m.ease),shots:g.log.map((l,i)=>[s[i].ph,l.k.his||l.k.why,r2(l.k.d),l.late?'late':l.sig?'star':l.o.spin,r2(l.o.tx),r2(l.o.ty),r3(l.o.win),r3(l.best.win),r2(l.best.tx),r2(l.best.ty),l.best.spin,s[i].t,l.late?1:0,...(l.raw?[l.raw[0],l.raw[1],l.raw[2],l.raw[5]??null]:[null,null,null,null]),l.moved?1:0,l.skip?.some(Boolean)?l.skip.join('/'):0,r2(l.o.pin),r2(l.best.pin)]),...(m.lock?{lock:m.lock}:{})});
  const lvl=train()?0:m.lvl;st.agg=Folks.tally(st.agg,{point:{won:r.won,end:r.end,s},lvl})}
function jotEnd(){const m=match,c=m?.rec;if(!c||c.over)return;c.over=1;c.r1=Math.round(st.elo.r);c.score=m.fin||m.games||null;if(m.av?.length)c.shot=Math.round(m.av.reduce((x,y)=>x+y,0)/m.av.length);if(esc_())c.won=m.games[0]>m.games[1]?1:0;else if(set()){c.won=m.games[0]>m.games[1]?1:0;st.agg=Folks.tally(st.agg,{match:{won:!!c.won,r:st.elo.r},lvl:m.lvl,riv:m.riv})}save();Folks.log(c)}
function result(){Snd.quiet();if(lesson()&&!spins()){st.taught=true;save();if(!st.coached)return newMatch('train')}if(train()&&match.gate){st.step=match.pt+1;save()}if(set()&&match.over)return finishMatch();if(set()&&!match.game)return startPoint(match.n);if(match?.rec)Folks.log(match.rec);g.phase='result';call('');side();bug();ui();if(set())autoOn(NEXT)}
function finishMatch(){
  jotEnd();  g={phase:'final'};if(train()&&match.gate){st.coached=true;st.step=0;match.opened=true}const d=match.done.filter(Boolean),avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length));if(!set()){match.score=avg(d.map(b=>b.avg));match.won=d.filter(x=>x.won).length}else{match.score=avg(match.av);match.won=match.games[0]>match.games[1]?5:0}
  // the winner has a word, then the loser does
  if(!lesson()&&!spins()&&!drill()&&!train()){const w=match.won>2,[A,B]=w?[st.who,riv()]:[riv(),st.who],d=Snd.last(A,'W',.95,1.1);Snd.last(B,'L',.95,d?1.4+d:1.6)}
 
  if(match.mode==='set'&&match.stop)st.hot=match.won<3?0:match.fin?st.hot|0:Math.min(3,(st.hot|0)+1);
  earn();if(match.unlock)World.who(match.unlock[2]);if(cup())cupRound();if(esc_())escEnd();
  if(match.mode==='daily'&&st.daily?.day!==DAY){const y=new Date(now0);y.setDate(y.getDate()-1);const Y=y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate();st.days=(st.days|0)+1;st.streak={day:DAY,n:st.streak?.day===Y?st.streak.n+1:1};match.day1=1;st.daily={day:DAY,score:match.score,won:match.won,fin:match.fin,riv:match.riv,lvl:match.lvl,foe:match.foe};match.first1=true}
  save();rateMe();if(match.day1){rankMe();if(bell())ring()}if(set())brag();if(match.won>2&&!match.prize)Snd.cheer(1.5);if(match.unlock)Snd.play('unlock',{v:.6,when:.2});else if(cup()&&match.on)Snd.play('round',{v:.55,when:.5});else if(esc_()&&match.won>2)Snd.play('escape',{v:.6,when:.3});else if(match.day1)Snd.play('streak',{v:.5,when:.6});else if(set()&&match.won>2&&st.elo.r-match.elo0>8)Snd.play('up',{v:.42,when:1.3});call('');side();ui();bug();autoOn(match.unlock||$('side').querySelector('.feel')?16:11);
}
function home(){if(g.phase==='home')return;Snd.unsaid(true);Rep.stop();gone('home');if(match?.rec)Folks.log(match.rec);Snd.quiet();Snd.hush(false);g={phase:'home'};match=null;if(guest){st.who=guest;guest=null}songNow='';Snd.cast(st.who);M.rival();dress();Art.set(st.ven,HOMETIME);Snd.place(st.ven);theme();call('');side();bug();ui();hint('')}
Phys.scale(Phys.TALL);
const HOMETIME='day',SHOOTT=3.6,ORDER=[0,5,2,3,4];
/* ---------- clockwork ---------- */
const onSide=matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)');
// a point waits while a window is open over it. That's all the pause button does: it opens one
const resting=()=>!!match&&!LAB&&!Rep.on&&!['home','final','result'].includes(g.phase),halted=()=>($('sheet').open||Intro.on)&&resting();
let heldAt='';
function frame(n){requestAnimationFrame(frame);if(onSide.matches&&!LAB){last=n;return}if(halted()){last=n;if(heldAt!==sz){heldAt=sz;DT=RT=0;try{paint()}catch(e){console.error(e)}}return}heldAt=sz;const raw=n-last;let dt=Math.min(.05,raw/1000||0);last=n;RT=dt;if(StarCam.on&&!Rep.on)dt*=StarCam.speed(g);DT=dt;T+=dt;if(!P3()||Intro.covers)return;if(Rep.on){try{Rep.tick(dt,T);bad=0}catch(e){console.error(e);if(++bad>3){bad=0;Rep.stop()}}return}if(raw&&raw<400){const go=['in','out','fin'].includes(g.phase);if(go){msA=msA?lerp(msA,raw,.02):raw;msN++;if(raw>25)msL++}if(match&&(go||['intro','toss','aim','fault'].includes(g.phase)))World.pace(raw,!go)}step(dt);if(!Mixer.on){tunes();Snd.level(ph0())}try{paint();bad=0;if(poster>0&&!--poster)$('poster').classList.add('off')}catch(e){if(!bad++)console.error(e);if(bad===40)broken()}}
// what the music does: the whole song all match long. Medium low in a rally, up on points that matter and between points, nearly gone under a conversation. The levels are LV in sound.js
const ph0=()=>{const p=g.phase,big=set()&&match.big||!!g.sig&&!!g.res;return['home','final'].includes(p)?'menu':p==='result'?'gap':p==='fin'&&g.slow>.3?'tense':['in','out','fin','toss','aim','fault'].includes(p)?big?'big':'live':big?'biggap':'gap'};
// whose soundtrack: whoever is ahead. A match opens with his, because you're the visitor, and level scores leave it with whoever had it. Everywhere else it's yours
function tunes(){if(LAB||Rep.on)return;const m=match;let k=st.who;if(m&&set()&&g.phase!=='home'){const a=m.games||[0,0],b=m.pts||[0,0],d=(a[0]-a[1])*100+(m.over?0:b[0]-b[1]);if(d)m.lead=d>0?1:2;k=(m.lead??=2)===1?st.who:m.riv}if(k!==songNow)Snd.song(songNow=k);Snd.rally(['in','out','fin'].includes(g.phase)&&!lesson()?2*(g.log?.length||0):0)}
let songNow='';
// what the umpire says
const NM=()=>[ 'n_'+st.who,'n_'+match.riv ];
function umpScore(){const m=match;if(!set())return;const[a,b]=m.pts;if(tb()){if(!a&&!b)return Snd.umpIn(.35,'tb');const h=Math.max(a,b),l=Math.min(a,b);return a===b?Snd.umpIn(.25,`t${a}${a}`):Snd.umpIn(.25,`t${h}${l}`,NM()[a>b?0:1])}
  if(!m.n)return Snd.umpIn(.4,Math.random()<.5?'play0':'play1');if(!a&&!b)return Math.random()<.5?Snd.umpIn(.3,'q'+Math.floor(Math.random()*11)):0;
  // the server's score comes first
  const sv=setPoint().role==='serve',k='p'+(sv?`${a}${b}`:`${b}${a}`);Snd.umpIn(.3,{p22:'s30',p32:'s43',p23:'s34',p33:'s44'}[k]||k)}
function umpPoint(r){const e=r.end,q=Math.random(),any=(...L)=>L[Math.floor(Math.random()*L.length)];if(match.over)return Snd.umpIn(.5,tie()?'tbw':'gsm',NM()[r.won?0:1]);if(match.game&&set())return Snd.umpIn(.5,'game',NM()[r.won?0:1]);
  if(e==='out'||e==='oppOut')Snd.ump(any('out0','out0','out1','out2'));else if(e==='df')Snd.ump('df');else if(e==='ace')Snd.ump('aceu');else if((e==='net'||e==='oppNet')&&q<.4)Snd.ump('net');else if(q<.4)Snd.umpIn(.3,any('q2','q3','q4','q6','q7','q8','q10'))}
let bad=0,poster=3;
// the shot map, then the best shot there is, worked out a little in each frame so no frame runs late. The frame a new ball starts in has enough to do already
function think(ms){if(!g.mapper&&(g.best||!g.solver)||g.ask<.02)return;const t0=performance.now();do{if(g.mapper){const q=g.mapper.next();if(q.done){g.map=q.value;g.mapT=T;g.mapper=null}}else if(!g.best){const q=g.solver.next();if(q.done)g.best=q.value}else return}while(performance.now()-t0<ms)}
function step(dt){
  if(drill()){if(g.hold>0){g.hold-=dt;return}if(drillStep())return}
  const ph=g.phase;if(LAB){if(g.done)return;if(g.hold>0){g.hold-=dt;dt=0}}if(ph==='in'||ph==='out')dt*=TUNE.clock.tempo*(1+TUNE.fast.tempo*M.fast());if((ph==='in'||ph==='aim')&&!g.pick)g.ask+=DT;if(g.sig&&!calm){if((ph==='in')&&g.pick&&g.hitIn<.22)dt*=.42;else if((ph==='out'||ph==='fin')&&g.t<.34)dt*=lerp(.28,1,sm(.12,.34,g.t))}
  if(match)camStep();if(g.auto>0&&['final','result','home'].includes(ph))autoStep();if(['in','out','fin'].includes(ph))scrape(ph);
  if(ph==='intro'||ph==='toss')preFeed(g.k);
  if(ph==='intro'){if(starUp())fill();g.t+=dt;if(g.t>(lesson()?2.4:match.news||match.c1?3:match.lock?(st.lockN|0)<3?2.6:2:train()?match.gate?3.6:3:set()?match.pts[0]+match.pts[1]?$('odds').hidden?1:1.4:1.6:1.9)){call('');oddsOff();g.t=0;if(g.k.why==='toss')openBall(g.k);else g.phase='toss'}}
  else if(ph==='toss'){g.t+=dt*(train()?.85:1);if(g.t>1.5)openBall(g.k)}
  else if(ph==='in'||ph==='aim'){
    const W=WIN(g.k),c=coach(),sv=g.k.why==='toss';think(g.pick?1:2.5);
    if(!g.pick&&!lesson()&&!g.frozen){const left=(sv&&ph==='aim'?W-g.t:W-g.t)/Math.max(1e-4,dt)*RT,i=left<.24?3:left<.52?2:left<.8?1:0;if(i>(g.tk|0)){g.tk=i;Snd.play('clock',{v:.13+.05*i,rate:1+.12*i})}}
    // once you've picked, time comes back up to speed over a moment, not in one frame
    dt*=g.rate=g.pick?lerp(g.rate??1,1,1-Math.exp(-DT/.075)):SPEED();if($('call').textContent&&g.t>.95)call('');if(g.say&&T>g.say){g.say=0;ui()}
    if(g.pick){g.hitIn-=dt;g.t+=dt;if(sv)g.tossT+=dt;if(!g.led&&g.hitIn>0){const left=g.hitIn/Math.max(1e-4,dt)*RT;if(left<.135){g.led=1;Snd.lead({s:spinOf(g.pick),k:kindOf(g.pick,g.k),x:g.k.you[0],left})}}if(g.hitIn<=0)strike();hopIn();return}
    if(tips()&&!g.aim){if(!g.tip&&told())advise();if(g.frozen)return}
    if(c&&!g.aim){const l=c.at*W-g.t;if(l<=.004){if(!g.frozen){g.frozen=true;ui()}return}dt*=clamp(l/.35,.12,1)}
    // your serve waits for you. A rally doesn't: it slows down near you, and if you still haven't picked, you hit it badly or not at all
    if(sv&&!g.told&&!g.aim&&young()&&!tips()&&g.best&&g.seen===g.k){g.told=1;ui()}
    if(sv||c||match.one){const stop=sv?W*.7:W-.34;dt*=clamp((stop-g.t)/.35,0,1);if(!g.waiting&&g.t>stop-.03){g.waiting=true;ui()}}else if(!g.waiting&&feed(g.k).Tc-g.t<.78){g.waiting=true;ui()}
    if(g.k.cord&&!sv){const F_=feed(g.k);if(!g.cordT&&g.t>=F_.cordT)clipped(F_.cordX);dt*=cordSlow(F_.cordT,g.t)}
    g.t+=dt;hopIn();if(!sv&&!c&&!match.one&&g.t>=feed(g.k).Tc-.01)strike()}
  else if(ph==='out'){
    if(spins())return spinFly(dt);
    if(g.fly?.cordT)dt*=cordSlow(g.fly.cordT,g.t);if(g.fly?.cordT&&!g.cordT&&g.t>=g.fly.cordT)clipped(g.fly.cordX);
    if(mustGo()){if(!g.asked&&g.t>.3){g.asked=true;ui()}dt*=clamp((.44-g.t)/.1,0,1)}
    g.t+=dt;if(!g.hopped&&g.t>=g.hopT&&!g.ovol){g.hopped=true;hop(g.fly.B[0]);puffAt(g.fly.B[0])}if(g.t>=g.Tc){const o=g.t-g.Tc;settle();if(g.phase==='in')g.t=Math.min(o,.03)}}
  else if(ph==='fin'){
    const f=g.fin,t=g.t,flt=!!g.res.fault,w=calm||flt||!f.big||g.snap?0:f.pic?sm(f.key-.01,f.key,t)*(1-.8*sm(f.key+.1,f.key+.46,t)):sm(f.key-.2,f.key-.04,t)*(1-sm(f.key+.05,f.key+(f.top?.3:.2),t));
    g.cam=clamp(g.cam+dt/(f.quick||f.key-t<.1?.38:.7)*(t>f.key-.85&&!flt&&(f.big||f.pic)?1:0),0,1);g.t+=dt*(g.rate=lerp(g.rate??1,lerp(1,f.pic?.15:f.top?.32:.6,w),1-Math.exp(-DT/.06)));g.slow=f.pic||f.top?w:0;
    if(g.slow>.45&&t<f.key&&T>g.beat){Snd.beat();g.beat=T+.5}
    while(g.evi<f.ev.length&&g.t>=f.ev[g.evi][0]){const e=f.ev[g.evi++][1];e==='cord'?clipped(f.ball(g.t)[0]):e==='net'?Snd.net():e==='frame'?Snd.frame():e==='opphit'?(f.end!=='oppFrame'&&Snd.hit({far:1,q:2,s:'flat',x:f.ball(g.t)?.[0]||0})):(hop(f.ball(f.ev[g.evi-1][0]),e==='bounce2'?.6:1),puffAt(f.ball(f.ev[g.evi-1][0])));if(e!=='bounce0'&&e!=='bounce2'&&e!=='opphit'&&e!=='cord')g.evT=T}
    if(g.snap)for(const L=Cine.CUES[f.pic.s];g.snapI<L.length&&g.t-g.snapT>=L[g.snapI][0];)Snd.cue(L[g.snapI++][1]);
    if(g.t>=f.T){if(flt){const let_=g.res.fault==='let';g.phase='fault';g.t=0;Snd.ump(let_?'let':'fault');call(let_?'Let':'Fault',let_?'Clipped the tape. Serve it again.':g.res.fault==='net'?'Into the net':'Just out');return}after()}}
  else if(ph==='fault'){g.t+=dt;if(g.t>.9){call('');openBall(g.res.next)}}
  else if(ph==='after'&&g.plain){g.t+=dt;if(g.t>(g.fin?.big?1:.6))result()}
  else if(ph==='after'){g.t+=dt;const{opp:a,you:b}=g.em;if(a&&g.t<b.t0){if(!a.on)emStart(a);emCues(a,g.t)}
    else if(b.skip)return result();else{if(!b.on){if(a?.said)call(...g.said);emStart(b)}emCues(b,g.t-b.t0)}if(g.t>b.t0+b.len)result()}
  else if(ph==='final'&&g.fe&&T-g.fe.t0<4)emCues(g.fe.b,T-g.fe.t0)
}
// the ball clips the tape: the net shakes, everything slows, and nobody breathes
const cordSlow=(c,t)=>calm?1:1-.72*sm(c-.10,c,t)*(1-sm(c+.22,c+.6,t));
function clipped(x){g.cordT=T;g.cordX=x;Snd.cord();Snd.ooh(.8);Snd.ump('cord');if(g.phase!=='fin')call('Net cord!','',true)}
// what's underfoot. y is above zero at your end
const GROUND={paris:'clay',beach:'sand',wimb:'grass',lagoon:'wood'},ground=()=>GROUND[Art.id]||'hard',hop=(b,v=1)=>{if(!b)return;Snd.bounce(ground(),(b.y??b[1])<0,b.x??b[0],v);if(g.sig&&!g.landed){g.landed=1;Snd.land(st.who)}};
const DUSTY={paris:1,beach:1},puffAt=b=>{if(!b)return;const q=[b.x??b[0],b.y??b[1],DUSTY[Art.id]?14:7,DUSTY[Art.id]?1.2:.8];World.poof(...q);Rep.poof(q)};
function hopIn(){if(g.phase!=='in'||g.hopped)return;const f=feed(g.k),b=f.B[0];if(b&&b.t<f.Tc&&warp(g.t,WIN(g.k),f.Tc)>=b.t){g.hopped=true;hop(b);puffAt(b)}}
const sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
/* ---------- painting ---------- */
// where the special shot has been, for the show that follows it
function sigShow(t,end){if(!g.sig||!g.fly||calm)return null;const P=[],Z=Math.min(end??9,t),dt=st.who==='ace'?.012:.026;for(let i=0;i*dt<=Z;i++){const a=t-i*dt;if(a>.7)continue;const b=g.fly.at(i*dt);P.push([b[0],b[1],b[2]+.1,a,i])}return{who:st.who,t,h:g.hopT,P,c:[g.cp[0],g.cp[1],g.cp[2]]}}
const push=b=>{g.trail=g.trail||[];g.trail.push(b);if(g.trail.length>9)g.trail.shift()};
let DT=.016,RT=.016;      // RT is real time. DT is slower while a special is being filmed
function scene(o={}){
  if(g.sig&&g.res&&['out','fin'].includes(g.phase)){const t=g.t;o.sig=sigShow(t,g.fin?.opphit??(g.fin?g.fin.key+.25:g.Tc));if(t<.22&&!calm)o.shake=.13}
  if(match&&o.you&&!o.view&&['in','out','aim'].includes(g.phase)&&!lesson()){const a=g.phase==='in'?Math.min(1,(T-(g.phT||0))/.25+(g.phNew?0:1)):g.phase==='out'?clamp(1-g.t/.45,0,1):0;if(a>0&&g.ph)o.glow={x:o.you.x,y:o.you.y,c:PHASE[g.ph][1],a:a*(g.ph==='neu'?.55:1),p:g.ph==='att'?1:0}}
  if(g.map&&g.k&&!match?.dark&&(g.phase==='in'||g.phase==='aim'&&leant()||g.phase==='out'&&g.t<.25)){const m=g.map,a=clamp((T-g.mapT)/.18,0,1)*(g.phase==='out'?1-g.t/.25:g.pick?.55:1)*mapA();o.map={C:m.C,w:m.w,h:m.h,x0:X0,x1:X1,y0:Y0,y1:Y1,a,key:m};if(m.hi>m.lo)o.fan={x:g.k.you[0],y:g.k.you[1],lo:m.lo,hi:m.hi,a:a*(g.pick?.4:1)}}
  if(match?.lock&&!g.posing&&o.you&&o.opp&&!o.view&&['intro','toss','in','aim','out','fin'].includes(g.phase))o.lock={me:match.lock===1,a:g.phase==='intro'?clamp(g.t/.5,0,1):g.phase==='fin'?clamp(1-g.t/.6,0,1):1,still:calm};
  if(g.cordT&&T-g.cordT<1.1){o.ripple=Math.exp(-(T-g.cordT)*4.5)*.8;o.ripX=g.cordX}
  if(g.posing){o.rim=1;o.cut='pose';o.trail=[];o.stamp=o.framed=null;o.shake=0;o.opp={...o.opp,mood:'oh',eyes:1.35,brow:-.75}}
  const film=StarCam.on;if(film){const[W,H]=Art.size();StarCam.step(o,g,RT,W/H)}const low=film&&o.cam?.w>.1;if(film&&o.glow)o.glow.a*=1-StarCam.w;
  if(match&&!LAB&&!spins()&&!drill()&&!g.posing)Rep.see(o,g,film?RT:DT);if(drill()&&g.map&&g.shown&&['out','fin','fault'].includes(g.phase)){const m=g.map;o.map={C:m.C,w:m.w,h:m.h,x0:X0,x1:X1,y0:Y0,y1:Y1,a:clamp((T-g.hitAt)/.18,0,1)*.95,key:m};if(o.over_)o.over_()}if(g.cw>0)o.cam={...SIDE,f:sideF(),w:g.cw};o.low=!!match?.big&&set();Art.clear();o.ghosts=null;o.cut??=g.phase==='result'?'key'+match?.pt:g.phase==='home'||g.phase==='final'?'home':'pt'+match?.pt+(g.fresh||0);if(!(g.snap&&g.phase==='fin'))World.draw(o,T,DT);if(o.under&&!low)o.under();if(o.over&&!low)o.over();if(o.hud&&!(low&&g.phase==='in'))o.hud();slide();
}
function runner(k,t){const e=at(k.path,t),run=k.move==='net'?1:clamp(Math.abs(e.v)/3.6,0,1);return{e,o:{x:e.x,y:-e.y,run,dir:Math.abs(e.v)>.3?Math.sign(e.v):0,ph:t*(9+Math.abs(e.v)*1.6)}}}
// everything the court needs to draw one player right now. st is [stroke, seconds from contact]
// the sound of a slide, once, as the front foot bites, and of every step as the shoe comes down. The plan knows when each foot lands.
// How hard he's working sets how loud: 0 is a shuffle you barely hear, 1 a flat-out sprint (TUNE.feet: the speeds, in m/s)
const effort=(q,t,w=.12)=>{const a=q.at?.(t-w),b=q.at?.(t),[lo,hi]=TUNE.feet;return a&&b?clamp((Math.hypot(b[0]-a[0],b[1]-a[1])/w-lo)/(hi-lo),0,1):0};
const scrape=ph=>{const m=g.mv,t=ph==='in'?warp(g.t,WIN(g.k),feed(g.k).Tc):g.t,G=ground();for(const w of['you','opp']){const q=m?.[w];if(!q)continue;const far=w==='opp',x=q.at?.(t)?.[0]||0;if(q.skid!=null&&!q.heard&&t>=q.skid-.02){q.heard=1;if(t<q.skid+.25)Snd.slide(G,far,x,effort(q,q.skid,.16))}
  if(q.walked==null||q.walked>t)q.walked=t;const F=q.plan?.F;if(F&&t-q.walked<.3)for(const f of['R','L'])for(const c of F[f]){if(!(c.t1>q.walked&&c.t1<=t)||c.x)continue;const e=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),up=Array.isArray(c.h)?c.h[0]>.05&&c.h[1]<.02:c.h>.03;if(up&&(e>.22||Array.isArray(c.h)))Snd.step(G,far,x,effort(q,c.t1))}q.walked=t}};
function man(w,tau,id,f,x={}){const m=g.mv[w],[px,py]=m.at(tau),st=id?[{id,f}]:[],mo={plan:m.plan,tau,st,fix:x.fix,touch:x.touch,idle:x.idle,bz:x.bz,ep:g.ep,leanX:x.lean||0,hop:x.hop??null};
  if(m.out){for(const q of m.more||[])if(tau>q.t-1)st.push({id:q.id,f:tau-q.t,fix:q.fix});if(m.acts)mo.acts=m.acts.filter(q=>tau>q.t).map(q=>({k:q.k,u:tau-q.t,len:q.len}));if(m.rx!=null)mo.rx=sm(m.rx,m.rx+.4,tau);if(m.watch)mo.watch=sm(m.watch[0],m.watch[0]+.3,tau)*(1-sm(m.watch[1],m.watch[1]+.35,tau))}
  return{x:px,y:py,mo}}
// how long until (-) or since (+) the other player's strings meet the ball, for the split step. If you're taking your time he waits on his toes
const hopFor=(w,tau)=>w==='you'?(g.mv.you.hopAt!=null?tau-g.mv.you.hopAt:null):tau;
function preHop(f){const q=g.swung;if(!q)return Math.min(f,-.2);q.f0??=f;return q.f0>-.2?lerp(-.2,0,clamp((f-q.f0)/(-q.f0||1),0,1)):f}
// which way he's going and how hard, for his body and for the arrows on the court
const going=(k,t)=>{const e=at(k.path,t),b=at(k.path,Math.max(0,t-.12));return{x:e.x,y:-e.y,vx:e.v,vy:-(e.y-b.y)/.12,l:clamp(e.v/(k.why==='toss'?.5:1.5),-1,1)*(k.why==='toss'?1:.85)}};
// how far along his path he is right now. His body, the arrows and the coach all read this one clock
const seen=k=>(k.why==='toss'?g.pp||0:clamp(warp(g.t,WIN(k),feed(k).Tc)/feed(k).Tc,0,1))*k.T;
// no arrow until he's really committed to the way he'll end up going
// his lean and the map come a little sooner on serve for somebody's first few matches, and the line below says what to do about it
const young=()=>set()&&((st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0))<3,leant=()=>{if(g.seen!==g.k&&seen(g.k)>=(young()?.44:.55)*g.k.T){g.seen=g.k;g.mapT=T}return g.seen===g.k},mapShown=()=>!!g.map&&!lesson()&&!match?.dark&&(g.phase==='in'||g.phase==='aim'&&leant());
// the flick each good spot wants, pinned to the map until your finger's down
function flickMarks(){if(!mapShown()||g.pick||g.aim)return;const a=clamp((T-g.mapT)/.25,0,1)*Math.max(.62,mapA());if(tips()&&PLAN().help===2&&g.tip)return;for(const m of g.map.marks)Art.badge(m.x,-m.y,m.sp==='power'?'flat':m.sp,a,calm?0:T)}
const sure=(k,t)=>{const v=at(k.path,t).v,z=k.path.at(-1)[2],m=k.why==='toss'?.22:.35;if(Math.abs(v)<=m||Math.abs(z)<=m||Math.sign(v)!==Math.sign(z))return false;if(k.why==='toss')return true;
  const n=warp(g.t,WIN(k),feed(k).Tc),b=g.mv.opp.at;return(b(n)[0]-b(Math.max(0,n-.09))[0])*z>.012};   // and his body has to be going that way too
function cheat(k,t){const m=going(k,t);if(sure(k,t))Art.chev(m.x,m.y+.15,Math.sign(m.vx),0,T);else if(k.why==='toss'&&Math.abs(m.vy)>.5)Art.chev(m.x,m.y+(m.vy>0?.5:-.4),0,Math.sign(m.vy),T)}
let dribZ=[9,0];
function dribbled(w,A){const d=Phys.dribble(T,w==='you'?1.42:1.62);if(d.z>dribZ[0]&&dribZ[1]<0&&dribZ[0]<.35&&!Rep.on)Snd.bounce(ground(),w!=='you',A[0],.62);dribZ=[d.z,d.z-dribZ[0]];const q=World.out(w,[.24,0,.50]);return{ball:[A[0]+q[0],A[1]+q[1],d.z],bz:World.up(w,d.z)+.10}}
const mark=(o,hot,on=true)=>Art.reticle(o.tx,-o.ty,Math.max(.42,(o.land?.sx||.4)*.8),Math.max(.5,(o.land?.sy||.5)*.8),mapOn()&&(g.k.why!=='toss'||mapShown())&&!g.sig?TONE[!g.pick&&g.aim?.odds?Math.max(...g.aim.odds):gradeOf(o)]:hot?'#4dff9a':'#e6f034',0,on);
// the coach speaks once Lobbo has shown what he's doing. The ones who fake first need a moment longer
const speak=()=>PLAN().help===0?.72:g.k.why==='toss'?match.c1?.5:.62:['burst','lean','leanline'].includes(g.k.move)?.6:.5;
const told=()=>{const k=g.k,t=seen(k),z=Math.abs(k.path.at(-1)[2]);return t>=speak()*k.T&&(z<.35||sure(k,t))||g.waiting};
const lessonSpin=()=>train()&&PLAN().help===2&&!g.log.length&&g.k.why!=='toss'&&PLAN().spin||null;
function advise(){const k=g.k;if(!g.best){let q;do q=g.solver.next();while(!q.done);g.best=q.value}
  const ls=lessonSpin();if(ls){let b=null;for(const x of[-3,-2.3,-1.4,0,1.4,2.3,3])for(const y of[8.6,9.4,10.1]){const o=M.aim(k,x,y,ls);if(!b||o.win>b.win)b=o}g.best=b}
  g.tip=Coach.tip(k,g.best);if(train()&&match.pt===0&&!g.log.length&&k.why!=='toss')g.tip={...g.tip,text:'Green is great, yellow is safe, red usually misses. Press the arrow, then flick up.'};if(starUp()&&starGo(k))g.tip={...g.tip,text:`Here it is. The star is full, and this ball suits it. Press the glowing spot and let go. ${SIG[st.who].name} does the rest.`};if(PLAN().help===2)g.frozen=true;ui()}
function aimUnder(){
  const k=g.k,w=k.court==='deuce'?-1:1,sv=k.why==='toss',c=coach();
  if(tips()&&g.tip&&!g.aim&&!g.pick&&PLAN().help===1){const b=g.best,q=.2+.1*Math.sin(T*5),x0=clamp(b.tx-1.5,-4.1,4.1),x1=clamp(b.tx+1.5,-4.1,4.1),y0=clamp(b.ty-1.9,.6,11.8),y1=clamp(b.ty+1.9,.6,11.8);Art.area([[x0,-y0,0],[x1,-y0,0],[x1,-y1,0],[x0,-y1,0]],'#e6f034',q)}
  else if(!g.pick&&!c&&!g.aim){const a=sv?g.boxT&&T-g.boxT<.9?.62:mapShown()?0:.34+.12*Math.sin(T*5):Math.max(0,.2-g.t*.22);if(sv&&g.tossT==null)Art.frame4([[0,-6.4,0],[w*4.115,-6.4,0],[w*4.115,-.15,0],[0,-.15,0]],g.boxT&&T-g.boxT<.9?1:.72+.28*Math.sin(T*5));if(a>0)sv?Art.area([[0,-6.4,0],[w*4.115,-6.4,0],[w*4.115,0,0],[0,0,0]],'#f4ff8a',a):Art.area([[-4.115,-11.885,0],[4.115,-11.885,0],[4.115,0,0],[-4.115,0,0]],'#f4ff8a',a)}
  if(g.pick)return mark(g.pick,true);if(g.aim?.o)mark(g.aim.o)
}
function aimOver(){
  const k=g.k,c=coach();cheat(k,seen(k));if(g.pick)return;flickMarks();
  if(c&&g.frozen){const s=c.steps[g.cstep],e=runner(k,Math.min(1,g.t/WIN(k))*k.T).e;
    const o=target();Art.beacon(o.tx,-o.ty,T,spins()?c.spin:undefined);return}
  if(tips()&&g.tip&&!g.aim&&PLAN().help){const sv=k.why==='toss',e=runner(k,seen(k)).e,v=k.path.at(-1)[2];
    if(PLAN().help===2){const q=starUp()&&starGo(k)?'flat':lessonSpin()||spinFor(k,g.best.tx,g.best.ty);Art.beacon(g.best.tx,-g.best.ty,T,q==='power'?'flat':q)}}

}
const bar3=()=>{if(g.aim||g.pick)meter()};
// what each flick does, drawn around your finger
const spun_=a=>a.each??=Object.fromEntries(['top','slice','flat'].map(p=>[p,M.aim(g.k,a.x,a.y,p)]));
function meter(){const a=g.aim;if(!a?.o)return;g.ring=a.px!=null?[a.px,a.py]:Art.P(a.x,-a.y).slice(0,2);Art.flicks(...g.ring,g.k.why==='toss'?['Kick','Slice']:a.o.kind==='lob'?['Lob','Lob']:['Topspin',spun_(a).slice.kind==='drop'?'Drop':'Slice'],coach()?.spin,T,coach()?coach().spin==='power'?'Tap twice':null:canPow(g.k)?'Tap twice: power':'Tap: flat',mapOn()&&!lesson()?(a.odds??=['top','slice','flat'].map(p=>gradeOf(spun_(a)[p]))).map(v=>TONE[v]):null,coach()||g.k.why==='toss'?null:a.want??=lessonSpin()||spinFor(g.k,a.x,a.y))}
function graded(){if(g.pow!=null&&T-g.pow<.8){const o=g.o||g.pick;Art.pop('Power!','#ff7a4d',(T-g.pow)*1.1,g.ring)}const t=T-(g.hitAt||-9);if(t>1||!g.word)return;const[w,c]=g.word;if(t<.32&&g.cp)Art.burst(g.cp[0],g.cp[1],g.cp[2]+.13,t/.32,c,g.big);Art.pop(w,c,t,g.ring)}
function paint(){
  const ph=g.phase,k=g.k;$('clock').style.transform='scaleX(0)';if(ph==='final'&&match.prize)return champPaint();
  if(ph==='final'&&match.unlock)return revealPaint();
  if(ph==='final'&&(g.ft=(g.ft||0)+DT)>(set()?10:9)&&!calm)return benchPaint();
  if(ph==='final'&&(set()||drill()))return scene({view:'home',prize:cup()?match.cup:null,shoot:cup()?match.won>2?2:3:drill()?match.pass?4:0:match.won>2?1:3,st:g.st=(g.st??1)+DT,cheer:.8,still:calm,ball:null});
  if(ph==='final'){const w=match.won>2,e=g.fe??=(()=>{const a=emoteFor('opp',!w,true,true),b=emoteFor('you',w,true,true),win=w?b:a,tn=World.EMOTES?.[win]?.tune;if(tn)Snd.tune(tn,5);if(!w)setTimeout(()=>Snd.cue('womp'),250);return{a,b:{who:w?'opp':'you',k:w?a:b,i:0,said:true},you:b,t0:T}})(),t=T-e.t0;
    return scene({view:'home',cheer:.7,still:calm,opp:emo(e.a,t,!w,{x:1.36,y:9.0,look:0,face:-.14,mvk:.3}),you:emo(e.you,t,w,{x:narrow()?-1.14:-1.32,y:10.1,face:.16,mvk:.3}),ball:null,off:{joy:w}})}
  if(ph==='home'){                                // the photo shoot: a new pose every few seconds, with a flash
    const n=ORDER.length,q=calm?0:T-(g.t0??=T),i=Math.floor(q/SHOOTT)%n,u=q%SHOOTT;if(i!==(g.shot??0)){g.shot=i;g.fl=T}
    scene({view:'home',logo:1,shoot:ORDER[i],st:calm?1.5:u+1.5,cheer:.35,still:calm,ball:null});const f=T-(g.fl??-9);if(f<.3){const c=Art.c,[W,H]=Art.size();c.save();c.globalAlpha=.55*(1-f/.3)**2;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}return}
  if(ph==='result'&&spins())return spinPaint();
  if(ph==='result'&&set()&&!g.tape)return benchPaint();
  if(ph==='result')return lesson()?scene({view:'home',shoot:1,st:g.st=(g.st??1)+DT,cheer:.6,still:calm,ball:null}):tapePaint();
  if(ph==='intro'){const sv=k.why==='toss',w=sv?'you':'opp',d=dribbled(w,g.mv[w].at(sv?.42:.4)),a=man(w,sv?.42:.4,null,0,{idle:'dribble',bz:d.bz}),b=man(sv?'opp':'you',0);return scene({cheer:.35*Math.max(0,1-g.t/1.9),opp:sv?b:a,you:sv?a:b,ball:d.ball,spin:20})}
  if(ph==='toss'){const f=g.t-1.5;return scene({opp:man('opp',f+2,'serve',f),ball:(u=>{const a=hisToss(f);if(u>=1)return a;const d=dribbled('opp',g.mv.opp.at(.4)).ball;return a.map((v,i)=>lerp(d[i],v,u))})(ease(clamp(g.t/.22,0,1))),spin:6,you:man('you',Math.max(0,f+2),null,0,{hop:f})})}
  if(ph==='aim'){
    const n=g.tossT,q=n==null?null:n/TOSS,p=clamp(g.t/WIN(k),0,1);g.pp=q==null?Math.max(g.pp||0,p):Math.max(g.pp||0,p,lerp(p,1,clamp(q,0,1)));const f=phase(),d=dribbled('you',[k.you[0],SV()]);let b=d.ball;if(n!=null){const c=tossBall(n),u=ease(clamp(n/.16,0,1));b=b.map((v,i)=>lerp(v,c[i],u))}
    return scene({opp:man('opp',g.pp*k.T,null,0,{lean:going(k,g.pp*k.T).l,hop:n==null?null:preHop(f)}),ball:b,spin:n==null?20:6,you:n==null?man('you',.42,null,0,{idle:'dribble',bz:d.bz}):man('you',f+2,'serve',f,{fix:g.swung?.fix}),
      under:aimUnder,hud:bar3,over:aimOver})}
  g.pp=0;
  if(ph==='in'){
    const F=feed(k),tau=warp(g.t,WIN(k),F.Tc),b=F.at(tau),f=phase(),m=g.mv;push(b);Art.trailCol=null;
    return scene({opp:man('opp',tau,m.opp.id,tau,{fix:m.opp.fix,touch:F.p0,lean:going(k,clamp(tau/F.Tc,0,1)*k.T).l,hop:preHop(f)}),ball:b,spin:F.B[0]&&tau>F.B[0].t?260:F.top,trail:g.trail,
      under:aimUnder,over(){aimOver();deepUI({x:m.opp.at(tau)[0],y:m.opp.at(tau)[1]},tau);suitUI(k,tau);if(g.phNew&&T-g.phT<1&&!lesson()){const[w,c]=PHASE[g.ph],y=m.you.at(tau),q=Art.P(y[0],y[1],2.5);Art.pop(w,c,(T-g.phT)*.9,[q[0],q[1]-30])}},hud:bar3,you:man('you',tau,g.swung?.id||m.you.id,f,{fix:g.swung?.fix,hop:tau})})}
  if(ph==='out'||ph==='fin'||ph==='fault'||ph==='after'){
    const r=g.res,o=g.o,f=g.fin,sv=k.why==='toss',t=ph==='out'||ph==='fin'?g.t:f.T+(ph==='fault'||g.plain?g.t:0),u=clamp(t/g.Tc,0,1),m=g.mv;
    let b=f?f.ball(t):g.fly.at(t);Art.trailCol=g.sig?SIG[st.who].trail:o.late?null:{top:'#ffb347',slice:'#86dcff',flat:'#ffffff',power:'#ff5a3c'}[o.spin];
    let O=man('opp',t,m.opp.reach?m.opp.id:null,t-g.Tc,{fix:m.opp.fix,touch:g.C,hop:t}),Yo=man('you',t,m.you.sid,t,{fix:m.you.fix,touch:g.cp,hop:hopFor('you',t)});const e={x:O.x,y:-O.y};
    let off={},zoom=null,fin=null,lean=null,mk=null;
    if(f){
      const K=f.key,line=f.line&&!f.near;
      if(f.opphit&&t>=f.opphit&&f.end==='oppFrame')O.mood='oh';
      // faces: grit for the lunge, and what they think of it after
      for(const[P,w]of[[O,'opp'],[Yo,'you']]){const L=m[w].more?.[0];if(L&&t>L.t-.4)P.mood=t<L.t+.3?'grit':'sad';else if(t>K+.12&&!r.fault)P.mood=(w==='you')===!!r.won?'smile':'sad'}
      if(f.end==='frame'){Yo.mood='oh';Yo.brow=-.7;Yo.eyes=1.25}
      if(ph==='fault')off={call:'out',at:1};
      const z=ease(g.cam||0);
      if(z>0&&!f.pic)lean={w:z,at:f.at,p:f.top?.20:.10,l:(f.top?.34:.20)*(f.near||f.who==='you'?.6:1)};
      else if(z>0){const nar=Art.size()[0]<Art.size()[1]*.9;const by=f.near?Yo:O,mid=f.line?(()=>{const dx=by.x-f.at[0],dy=by.y-f.at[1],k=f.lunge&&f.near?.72:Math.hypot(dx,dy)<7.5?.4:.12;return[f.at[0]+dx*k,f.at[1]+(f.near?clamp(dy,-4,1.5)*.5:0),1.0]})():f.at;fin={w:z,at:mid,...(f.who==='you'?{d:nar?7.4:5.6,h:.7,az:(f.end==='frame'?(k.wing==='F'?1:-1):Math.sign((f.lunge?.x??0)-Yo.x)||1)*(f.end==='frame'?1.22:.85)}:f.who==='opp'?{d:nar?8.2:6.2,h:.6,az:.18}:f.net!=null?(!f.opphit&&Yo.y<8?{d:nar?4.4:3.8,h:1.1,az:(Math.sign(f.at[0]-Yo.x)||1)*1.0}:{d:nar?5:4.2,h:1.0,az:.42}):{d:(nar?8.6:6.4)*(f.lunge&&f.near?1.25:1),h:nar?2.3:1.9,az:!f.near&&O.y>f.at[1]+1.5&&Math.abs(O.x-f.at[0])<4.5?(Math.sign(f.at[0]-O.x)||1)*.85:f.at[0]>0?-.22:.22})};zoom={k:1+z*1.35,x:Art.P(...f.at)[0],y:Art.P(...f.at)[1]}}
      if(line&&t>K)mk=[r.x,-r.y];if(f.near&&f.line&&t>K)mk=f.Z;
      if(t>K+.03&&f.line&&!r.fault){const mine=!f.near;off={call:/Out/.test(f.tag)?'out':'safe',at:mine?(r.cine.l==='base'||r.cine.l==='service'?0:f.at[0]>0?1:2):-1}}
    }
    if(ph==='after'&&g.plain){off={joy:r.won};Yo.mood=r.won?'joy':'oh'}
    else if(ph==='after'){
      const w=r.won;off={joy:w};if(f.net!=null)off={...off,fetch:clamp((g.t-.5)/1.5,0,1),kid:0,fx:f.net-.5};
        const{opp:ea,you:eb}=g.em,first=g.t<eb.t0&&!!ea,vt=first||!ea?g.t:g.t-eb.t0,turn=v=>lerp(Math.PI,.12,ease(clamp(v/.5,0,1)));
        const Lo=ea?emo(ea.k,g.t,!w,{...O,face:0}):{...O,mo:null,pose:'despair',brow:-.9,eyes:1.25,face:0};
        const Ch=g.t<eb.t0?{...Yo,mo:null,face:turn(g.t),pose:w?'roar':'slump'}:emo(eb.k,g.t-eb.t0,w,{...Yo,face:turn(g.t)});
        scene({view:'cheer',star:first?'opp':'you',vt,opp:Lo,you:Ch,ball:null,off,still:calm,cheer:w?1:.4});return bits()}
    if(b&&b[2]>.02)push(b);
    scene({opp:O,you:Yo,ball:b,spin:f?.opphit&&t>f.opphit?210:t>g.hopT?240:g.fly?.top,trail:ph==='fault'||(f&&t>f.key+.12&&!f.quick)||g.sig&&st.who==='ace'&&t>g.hopT?[]:g.trail,off,zoom,fin,lean,shake:!calm&&g.big&&T-g.hitAt<.14?.09:!calm&&f&&f.quick&&t<.05?.05:0,mark:mk,framed:g.snap&&ph==='fin'?[t-g.snapT,f.pic,f.good?'#e6f034':'#ff6a45']:null,stamp:f&&wordOn(f,ph,t)&&g.keyT?[f.tag,T-g.keyT,f.good?'#e6f034':'#ff8a5c',f.at,f.top,f.dx]:null,ripple:f?.net!=null&&t>f.key?Math.exp(-(t-f.key)*4):0,ripX:f?.net||0,
      under(){if(ph==='out'&&u<.8&&!spins())mark(o,true)},over(){if(spins())return spinTrails();if(drill())return drillMarks();if(ph==='out')steerUI()},hud(){if(spins()||g.posing)return;graded();if(ph==='fin'&&f.pic&&t>=f.key+FLASH){if(!g.snap){g.snap=f.pic.img=pose();g.snapT=t;g.snapI=0;(match.snaps??=[]).push(g.snap);$('bug').hidden=true;ui()}return Cine.framed(Art.c,...Art.size(),g.snap,t-g.snapT,f.pic,calm,f.good?'#e6f034':'#ff6a45')}if(ph==='fin'&&t>=f.key)g.keyT??=T;if(f&&wordOn(f,ph,t)){const q=Art.P(...f.at),box=p=>{const a=Art.P(p.x,p.y,0),b=Art.P(p.x,p.y,2.5*(match?.sz||1)),h=(a[1]-b[1])*.24;return[a[0]-h,b[1],a[0]+h,a[1]]};f.dx??=Cine.beside(Art.c,...Art.size(),f.tag,q[0],q[1],f.top,[box(O),box(Yo)]);Cine.word(Art.c,...Art.size(),f.tag,T-g.keyT,f.good?'#e6f034':'#ff8a5c',q[0],q[1],f.top,f.dx)}}});
  }
}
/* ---------- between games ----------
   One scene with the two of them talking, then they sit and rest without a word. Another scene comes after REST seconds of that */
const REST=30;let restN=Math.floor(Math.random()*4);
const LINES=/*LN*/{};let deck=[];
function deal(){if(!deck.length){deck=Object.keys(World.SCENES);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}if(deck[0]===g.last)deck.push(deck.shift())}return deck.shift()}
const CUES={duck:[[1.6,'quack'],[5.4,'quack']],birds:[[1.2,'coo'],[5.6,'coo']],cards:[[.8,'cards'],[5.2,'cards']],scarf:[[.6,'needles'],[3.2,'needles'],[5.9,'needles']],dance:[[.7,'boomtss'],[3.4,'boomtss'],[6.1,'boomtss']],tea:[[.9,'pour'],[4.6,'slurp']],pasta:[[1.4,'slurp'],[4.8,'slurp']],gum:[[6.7,'pop']],juggle:[[6,'bonk']],selfie:[[2.35,'click'],[5.65,'click']],cone:[[4.4,'plop']],fishing:[[4.6,'splash']],nap:[[6.2,'boing']],bee:[[.3,'buzz'],[4.7,'buzz']],banana:[[1.8,'bite'],[4.0,'bite'],[6.6,'plop']]};
function benchPaint(){
  if(!World.SCENES)return g.phase==='result'?tapePaint():null;
  if(g.rest){const r=g.rest;r.t+=DT;if(r.t<REST)return scene({view:'bench',bench:{k:'rest',t:calm?2:r.t,n:r.n},cheer:.06,still:calm,ball:null,cut:'brest'});g.rest=null}
  if(!g.bench)g.bench={k:deal(),t:0,i:0};const b=g.bench,S1=World.SCENES[b.k],L=S1.len;
  // each of them says their own line (LINES, written in tools/sound/script.py). A caption stays as long as the voice does, and the last one gets to finish
  const who=w=>w==='y'?st.who:riv(),V=S1.say,D=V.map(([,,w],i)=>Snd.long(who(w),'b_'+b.k,i)),at=i=>V[i]?.[0]??L;if(!calm&&D.some(Boolean))Snd.hold(st.who,riv());
  // R is when each line really starts, and when it's all over. Long lines slow the scene down a little, so the picture and the talk stay together
  const R=b.R??=V.reduce((r,_,i)=>[...r,r[i]+Math.max(at(i+1)-at(i),D[i]+(V[i+1]?.2:.45))],[at(0)]),pace=T=>{let i=V.length-1;while(i>=0&&T<R[i])i--;return i<0?T:at(i)+(T-R[i])/(R[i+1]-R[i])*(at(i+1)-at(i))};
  // if somebody is still talking when the next line is due, the scene waits for them
  const nx=(b.said??-1)+1;if(calm||!(nx<V.length&&b.t>=R[nx]-.02&&Snd.talking()&&(b.held=(b.held||0)+DT)<4))b.t+=DT;
  // the next game waits until they've finished talking, and a breath after that
  if(!b.fit){b.fit=1;const q=Math.min(16,R.at(-1)+2);if(g.auto>0&&q>g.auto){g.auto0+=q-g.auto;g.auto=q}}
  if(b.t>=R.at(-1)){g.last=b.k;g.bench=null;g.rest={t:0,n:restN++};return benchPaint()}
  const t=calm?S1.say[Math.max(0,R.filter((r,i)=>i<V.length&&b.t>=r).length-1)][0]+1:Math.min(pace(b.t),L-.02),q=CUES[b.k];if(q&&!calm)while(b.i<q.length&&t>=q[b.i][0])Snd.cue(q[b.i++][1]);
  scene({view:'bench',bench:{k:b.k,t},cheer:.12,still:calm,ball:null,cut:'b'+b.k});
  V.forEach(([a,z,w,x],i)=>{const T0=b.t,d=z-a;a=R[i];if(T0<a)return;if(!calm&&T0<R[i+1]-.2&&!(b.said>=i)){b.said=i;Snd.talk(who(w),'b_'+b.k,i)}
    z=Math.min(a+Math.max(d,D[i]+.15),R[i+1]);if(T0<z){x=LINES[b.k]?.[i]?.[ROSTER.indexOf(who(w))]||x;const t=T0;Art.caption(CREW[who(w)].name,x,w==='y'?'#e6f034':'#7fe3ff',clamp((t-a)/.15,0,1)*(1-clamp((t-z+.15)/.15,0,1)),$('repB').hidden?0:56)}});
  for(const f of S1.flash||[])if(t>f&&t<f+.3){const c=Art.c,[W,H]=Art.size();c.save();c.globalAlpha=.8*(1-(t-f)/.3)**2;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}
}
// somebody new walks out, or somewhere new opens
function revealPaint(){
  const[,k,id]=match.unlock,e=g.rv??=(()=>{const A=World.EMOTES||{},m=k==='who'?Object.keys(A).find(q=>A[q].by===id&&A[q].win)||'disco':'disco';if(A[m]?.tune)Snd.tune(A[m].tune,6);g.bits=calm?null:Array.from({length:80},(_,i)=>[Math.random(),-Math.random()*.4,.18+Math.random()*.3,Math.random()*7,i%4]);call(k==='who'?'New player!':'New court!',k==='who'?CREW[id].full:Art.V[id].name);return{m,t0:T}})(),t=T-e.t0;if(t>4&&$('call').textContent){call('');repUI()}
  const Z0=10-Math.max(0,(World.cast.you.c.tall||1)-1)*7;k==='who'?scene({view:'home',cheer:1,still:calm,fz:Z0,you:{x:0,y:Z0,face:0,mo:null,pose:'joy',emote:e.m,et:calm?1:t%((World.EMOTES?.[e.m]?.len||4)+.5),mvk:.35},opp:null,ball:null,cut:'rv'}):scene({view:'home',shoot:2,st:g.st=(g.st??1)+DT,cheer:1,still:calm,ball:null,cut:'rv'});
  if(g.bits){const c=Art.c,[W,H]=Art.size(),cs=[Art.v.trim,'#fff',Art.v.you.a,'#ff8f7a'];g.bits.forEach(q=>{const y=((q[1]+t*q[2])%1.2)*H*1.1;c.save();c.translate(q[0]*W+Math.sin(t*3+q[3])*9,y);c.rotate(q[3]+t*4);c.fillStyle=cs[q[4]];c.fillRect(-4,-2.5,8,5);c.restore()})}
}
function bits(){{
    if(g.phase==='after'&&g.bits){const c=Art.c,[W,H]=Art.size(),cs=[Art.v.trim,'#fff',Art.v.you.a,'#ff8f7a'];g.bits.forEach(q=>{const y=(q[1]+g.t*q[2])*H*1.25;c.save();c.translate(q[0]*W+Math.sin(g.t*3+q[3])*9,y);c.rotate(q[3]+g.t*4);c.fillStyle=cs[q[4]];c.fillRect(-4,-2.5,8,5);c.restore()})}
  }
}
const S=k=>k.you[1]<10.2;
/* ---------- three spins, seen from beside the net ---------- */
const SIDE={p:[-6.8,2.3,4.6],l:[1.05,1.55,-5],rg:12},sideF=()=>{const[W,H]=Art.size();return Math.max(33,2*Math.atan(.39/(W/H))*57.3)},SCOL={top:'#ffb347',flat:'#ffffff',slice:'#86dcff'};
// the camera swings round while your ball is in the air, and back for the next one
function camStep(){const on=spins()&&(g.phase==='result'||g.phase==='out'&&g.t>.06),v=g.cw||0;if(on||v)g.cw=clamp(v+(on?DT/.75:-DT/.45),0,1)}
// what this ball really did, in feet and miles an hour. The players and the net are drawn half again as big as life, so heights are scaled back
function spinMeasure(){const f=g.fly,b=f.B[0].t;let up=0;for(let t=b;t<b+.75;t+=.01)up=Math.max(up,f.at(t)[2]);const tn=f.when(0),q=f.at(tn),K=Phys.TALL;(match.spun??=[])[g.log.length-1]={sp:g.o.spin,f,end:g.Tc,clear:(q[2]-Phys.netH(q[0]))/K*3.281,speed:f.v0*2.237,bounce:up/K*3.281}}
// it plays at a little under half speed, the same for all three, so you can compare them. It stops where he gets to the ball
function spinFly(dt){if(g.held){if(!calm&&(g.heldT=(g.heldT||0)+dt)>SPINWAIT)spinNext();return}const stop=g.Tc-.02;g.t=Math.min(stop,g.t+dt*lerp(.8,.42,clamp(g.t/.3,0,1)));if(!g.hopped&&g.t>=g.hopT){g.hopped=true;hop(g.fly.B[0]);puffAt(g.fly.B[0])}if(g.t>=stop){g.held=true;ui()}}
// long enough to read the line under the court. Then the next ball comes by itself
const SPINWAIT=5;
function spinNext(){if(!g.held)return;g.held=false;g.heldT=0;Snd.tick();buzz(8);if(g.log.length<3)return settle();st.spun=1;if(!st.coached){st.coached=true;st.step=0}save();g.phase='result';call('');side();bug();ui()}
const feet=v=>v<1.5?`${Math.max(1,Math.round(v*12))} in`:`${Math.round(v)} ft`;
function spinUI(){const b=$('spinC'),l=spins()&&g.phase==='out'?match.spun?.[g.log.length-1]:null;b.hidden=!l;if(!l)return;const k=g.log.length+(g.held?'h':'');if(b.dataset.k===k)return;b.dataset.k=k;
  const q=SPINS[g.log.length-1],R=[['Over the net',feet(l.clear),l.clear/3.6],['Speed',Math.round(l.speed)+' mph',l.speed/78],['Bounces up',feet(l.bounce),l.bounce/5.6]];
  b.innerHTML=`<b style="background:${SCOL[l.sp]}">${q.tag}</b><dl>${R.map(([n,v,u])=>`<div><dt>${n}</dt><dd><i style="width:${Math.round(clamp(u,.05,1)*100)}%;background:${SCOL[l.sp]}"></i></dd><dd>${v}</dd></div>`).join('')}</dl>${g.held?`<button type="button">${g.log.length<3?'Next: '+SPINS[g.log.length].tag.toLowerCase():'All three together'}</button>`:''}`}
// every ball so far, drawn where it flew
function spinTrails(all){const L=match.spun||[],c=Art.c,[W]=Art.size(),p=SIDE.p,v=[SIDE.l[0]-p[0],SIDE.l[1]-p[1],SIDE.l[2]-p[2]],n=Math.hypot(...v),deep=b=>((b[0]-p[0])*v[0]+(b[2]-p[1])*v[1]+(b[1]-p[2])*v[2])/n;
  c.save();c.lineJoin=c.lineCap='round';const tags=[];
  L.forEach((q,i)=>{const now=!all&&i===g.log.length-1,end=now?Math.min(g.t,q.end):q.end,P=[];for(let t=0;t<=end+.001;t+=.014){const b=q.f.at(t);if(deep(b)<1.6)continue;P.push(Art.P(b[0],b[1],b[2]))}if(P.length<2)return;
    c.globalAlpha=(g.cw||0)*(now||all?1:.6);for(const[w,k]of[[8,'#10264a'],[4.5,SCOL[q.sp]]]){c.beginPath();P.forEach((a,j)=>j?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.lineWidth=w;c.strokeStyle=k;c.stroke()}
    if(all||!now){const a=P.reduce((m,z)=>Math.abs(z[0]-W*.74)<Math.abs(m[0]-W*.74)?z:m);tags.push([a[0],a[1]+(q.sp==='flat'?25:-13),SPINS[i].tag,SCOL[q.sp]])}});
  tags.sort((a,b)=>a[1]-b[1]).forEach((t,i)=>{if(i&&t[1]-tags[i-1][1]<27)t[1]=tags[i-1][1]+27});for(const[x,y,t,k]of tags)Art.label(x,y,t,k,16,'rgba(13,24,54,.86)');c.restore()}
function spinPaint(){scene({you:{x:1.2,y:12.6,face:0,mo:null,pose:'idle'},opp:{x:3.3,y:-13.4,face:0,mo:null,pose:'joy'},ball:null,still:calm,cheer:.3,over(){spinTrails(1)}})}
/* ---------- the star fills up while the coach explains it ---------- */
const starKey=()=>{const l=g.log.at(-1);return starUp()&&l?.sig?{l,good:true,title:'Star shot',shot:SIG[st.who].name+'.',text:`Five great shots fill the star, then it goes off by itself ${SIG[st.who].auto}. Tap the star to save it for later.`}:null};
function fill(){const n=Math.min(TUNE.star.need,Math.floor((g.t-.7)/.38));if(n>(match.sig||0)){match.sig=n;n===TUNE.star.need?(g.rdy=T,Snd.ready()):Snd.play('step',{v:.3,rate:Math.pow(2,[0,2,4,7,9][n%5]/12)})||Snd.tick();sigUI()}}
/* ---------- the line under the court ---------- */
const GRID=['L2','X','R2','L1','M','R1'];
function ui(){sigUI();spinUI();
  const ph=g.phase,on=['intro','toss','in','aim','out','fin','fault','after'].includes(ph),c=coach(),k=g.k;$('row').hidden=!on;document.body.classList.toggle('live',on);document.body.classList.toggle('lesson',on&&(helped()||drill()));if(!on)return;if(drill())return drillHint();
  const n=lesson()?Math.min(2,g.log.length-(live()||ph==='intro'?0:1)):0;$('tag').hidden=!helped();if(train())$('tag').innerHTML=`<b>${match.pt+1} of 5</b> Coach`;else if(match.help)$('tag').innerHTML=match.c1?'<b>Game 1</b> Coach':`<b>${match.run||0} of 2 wins</b> Coach`;if(lesson())$('tag').innerHTML=`<b>${Math.max(0,n)+1} of 3</b> ${(spins()?SPINS:COACH)[Math.max(0,n)].tag}`;
  if(spins()&&!live()){const q=SPINS[Math.max(0,n)];return hint(ph==='out'?g.held?q.did:q.look:ph==='intro'?'A flick changes how the ball flies, how it bounces, and what he can do with it.':SPINS[0].watch)}
  if(ph==='intro')return hint(lesson()?'You\'re {Y}, one point from beating {R}. I\'ll talk you through it.':tips()?match.gate&&!g.log.length&&match.pt===0?'Now five real points together, then your first match.':PLAN().say:PT().role==='serve'?'You serve this one.':'You return this one.');
  if(ph==='toss')return hint(tips()?'Here comes his serve. Watch where he goes right after he hits it.':'Here comes his serve. Watch where he goes.');
  if(live()){
    if(c)return hint(g.frozen?c.steps[g.cstep][1]:g.aim?c.go:c.watch);
    if(!g.aim&&k.why!=='toss'&&(st.sigT|0)<3&&!g.frozen&&!train()&&match.sig>=TUNE.star.need&&!match.keep)return hint(M.ready(k)?`Star shot! Pick a spot and ${SIG[st.who].name} does the rest.`:`Your star is full. ${SIG[st.who].not}`);
    if(starUp()&&starGo(k)&&(g.aim||g.tip))return hint(g.aim?'Now let go.':g.tip.text);
    if(tips()){if(g.aim){const q=lessonSpin()||spinFor(k,g.aim.x,g.aim.y);return hint(Coach.how(k,q,g.aim.y))}return hint(g.tip?g.tip.text:g.waiting?WAITS:g.log.length&&g.fb?(g.fbN===g.log.length?g.fb:nowSay(k)):k.why==='toss'?(k.no===2?'Second serve. Watch his lean again.':'Watch which way he leans.'):'Watch which way he goes.')}
    if(g.aim)return hint(g.aim.o?.kind==='lob'?LOBSAY:g.aim.y<4.7&&k.why!=='toss'?'Flick down for a drop shot, up for a short angle, or tap for flat.':k.why==='toss'?'Tap for flat, flick up to kick it, or down to slice it.':k.smash?'Tap twice to smash it.':k.volley?'Tap to punch it. Tap twice for power.':'Tap for flat, flick up for topspin, or down for slice.');if(k.why==='toss'&&g.told&&young())return hint(Coach.tip(k,g.best).text);if(g.map&&!g.waiting&&k.ph==='def'&&g.map.share[3]<.01)return hint('No green from here. Play it safe in the yellow and get back.');return hint(g.waiting?k.why==='toss'?WAITS:'Quick! Press a spot, then tap or flick.':k.why==='toss'?(k.no===1?'Which way is he leaning? Press the other side, then tap or flick.':'Second serve. Watch his lean, press a spot, then tap or flick.'):k.smash?'Short lob! Tap the open side twice to smash it.':k.volley?'You\'re at the net. Punch it to the open side.':nowSay(k))}
  if(mustGo()&&g.asked)return hint('He\'s stretched, so go get him. Swipe up to run {Y} to the net.');
  if(starUp()&&g.fb&&['out','fin'].includes(ph))return hint(g.fb);
  if(tips()&&PLAN().help&&ph==='out'&&g.res?.he&&!g.pos&&!(g.fb&&g.log.length%2===0))return hint(Coach.move(g.k,g.res.he));
  if(tips()&&g.fb&&['out','fin','fault'].includes(ph)){g.fbN=g.log.length;return hint(g.fb)}
  if(lesson()&&['in','aim','out','fin'].includes(ph))return hint(COACH[Math.max(0,n)].did);
  if(ph==='after'||g.snap)return hint('Tap to skip.');
  hint(g.sig&&['out','fin'].includes(ph)?SIG[st.who].name+'. '+SIG[st.who].line+'.':g.o&&['out','fin'].includes(ph)?g.o.name+'.':g.pick?g.pick.name+'.':'');
}
// he's at the net, or on his way in. With the colors off, reading that is your job, so it only speaks once he's there
const netSay=k=>{if(k.why==='toss'||k.volley||k.smash||k.path.at(-1)[3]>=8)return'';const there=k.path[0][3]<8;return there||!match?.dark?`He's ${there?'at':'coming to'} the net. Go past him, or press behind him and flick up to lob.`:''};
const LOBSAY='Flick up or down to lob over him. A tap goes right at him.';
const dropSay=k=>{if(k.his==='drop'&&!k.cord){const in_=k.path.at(-1)[3]<9.5;return match?.dark?'He dropped it short. Run up and look where he is.':in_?'He dropped it and came in behind it. Go past him, or send it deep.':'He dropped it and stayed back. Drop it right back: press up by the net and flick down.'}
  const d=g.deep;if(!d||match?.dark)return'';return d.on?'He\'s pushed deep. Press up by the net and flick down for a drop shot.':(match?.dp?.[2]||0)>=1.4?'He\'s pushed deep, but he\'s watching for another drop shot.':''};
const suitSay=k=>({slice:'It\'s down by your knees. Flick down and slice it.',flat:'It\'s up at your shoulder. Tap to hit it flat.'})[suitNow(k)],nowSay=k=>dropSay(k)||netSay(k)||suitSay(k)||(k.smash?'Short lob! Tap the open side twice to smash it.':k.volley?'You\'re at the net. Punch it to the open side.':{def:'You\'re defending. Slice it back deep to buy time.',att:'You\'re attacking. Go for a corner or an angle, then swipe up.',neu:'Rally. Topspin deep, and wait for a shorter ball.'}[k.ph]||'');
const WAITS='Take your time. Press a spot, then tap or flick.';
// the best spin for the spot under your finger
const spinFor=(k,x,y)=>{const A=['top','slice','flat',...(canPow(k)?['power']:[])],q=A.map(p=>[p,M.aim(k,x,y,p).win]);q.sort((a,b)=>b[1]-a[1]);const t=q.find(v=>v[0]==='top');return k.smash?'power':k.volley||q[0][1]-t[1]>.015?q[0][0]:k.why!=='toss'||q[0][0]==='top'?'top':q[0][0]};
const hint=t=>{t=say(t);if($('hint').textContent!==t)$('hint').textContent=t};
function call(a,b,small){a=say(a);b=say(b);const e=$('call');e.className='';e.style.fontSize=small?'clamp(26px,6.8vw,42px)':'';const aft=g.phase==='after'||g.phase==='final';e.style.bottom=aft?'7%':small?'24%':'';e.textContent=a||'';if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}if(a&&!calm){void e.offsetWidth;e.className=small&&aft?'soft':'in'}}
function bug(){
  if(drill())return drillBug();
  const on=!!match&&!spins()&&!Rep.on&&g.phase!=='final'&&!(g.phase==='result'&&(lesson()||set()&&!g.tape));$('bug').hidden=!on;$('pips').hidden=!match;if(!on||!match){$('lock').hidden=true;$('odds').hidden=true}if(!match)return;const p=PT(),s=p.role==='serve';
  {const c=$('lock'),on2=!!match.lock&&on&&!['after','result','final','home'].includes(g.phase);c.hidden=!on2;if(on2){c.className=match.lock===1?'me':'him';c.textContent=match.lock===1?'Locked in':`${CREW[riv()].name} is locked in`}}
  $('bug').innerHTML=[[me(),p.you,s],[CREW[riv()].name,p.opp,!s]].map(([n,[a,b],v])=>`<span><i class="${v?'':'off'}"></i>${n}</span>${tie()?'<span class="g"></span>':`<span class="g">${a}</span>`}<span class="p">${b}</span>`).join('');
  $('pips').className='';$('pips').hidden=lesson()||set();$('pips').innerHTML=M.POINTS.map((_,i)=>{const d=match.done[i];return`<i class="${d?(d.won?'w':'l'):''} ${i===match.pt&&!d?'now':''}"></i>`}).join('');
}
const at2=e=>{const r=$('stage').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(g.snap&&g.phase==='fin'&&g.t-g.snapT>.3){e.preventDefault();g.t=Math.max(g.t,g.fin.T);return}if(g.held&&!e.button){e.preventDefault();return spinNext()}if(!e.button&&moving()){e.preventDefault();return swDown(e,at2(e))}if(e.button||!live()&&!(g.pick&&(g.phase==='in'||g.phase==='aim')))return;e.preventDefault();try{stage.setPointerCapture(e.pointerId)}catch{}press(...at2(e),e.pointerId)});
stage.addEventListener('pointermove',e=>{if(sw)return swMove(e);if(!live()||!g.aim?.held)return;const l=e.getCoalescedEvents?.()||[];(l.length?l:[e]).slice(-1);drag(...at2(e),e.pointerId,e.timeStamp)});
stage.addEventListener('pointerup',e=>{if(sw)return swUp(e);release(e.pointerId,e.timeStamp)});
// a call, a notification or a swipe from the edge can take the finger away in the middle of a shot. In the lessons that has to start the shot again, or nothing would work any more
const dropped=()=>{sw=null;if(!g.aim)return;if(coach()&&live())again('Press the glowing spot again.');else g.aim.held=false};
stage.addEventListener('pointercancel',dropped);stage.addEventListener('lostpointercapture',e=>{if(g.aim?.held&&g.aim.id===e.pointerId)dropped()});
{const b=$('sig');for(const e of['pointerdown','pointerup'])b.addEventListener(e,x=>x.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();sigArm()})}
stage.addEventListener('contextmenu',e=>{if(document.body.classList.contains('live'))e.preventDefault()});
stage.addEventListener('click',()=>{if(drill()&&g.over_&&T-g.hitAt>.7){g.due=T;return}if(g.phase==='after'&&g.t>(g.plain?.25:.5))result();else if(g.phase==='intro')g.t=9});
addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,a')||e.repeat||$('sheet').open)return;if(e.code==='KeyP'&&resting())return sheet('pause');if(moving()){const A={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(A){e.preventDefault();if(g.need&&A[1]!==-1)return nope();choose(headed(A[0]*90,A[1]*90))}return}
  if(e.code==='KeyS')return sigArm();const id=GRID[+e.key-1];if(id)return quick(id);
  const sp={ArrowUp:'top',ArrowDown:'slice',Space:'flat'}[e.code];if(sp&&live()&&g.aim){e.preventDefault();swing(sp);if(sp==='flat'&&g.pick)g.tap={t:performance.now(),at:null};return}
  if(sp==='flat'&&g.pick&&g.tap&&performance.now()-g.tap.t<700){e.preventDefault();return power()}
  if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();if(g.held)spinNext();else if(g.phase==='after')result();else $('side').querySelector('.go')?.click()}});
/* ---------- the panel under the court (beside it on a laptop) ---------- */
const verdict=a=>a>=88?'Outstanding':a>=74?'Sharp':a>=55?'Close calls':a>=35?'He fooled you':'Rough one';
const same=l=>!l.late&&l.best.win-l.o.win<.015;
const big=(a,t,s)=>`<button class="go" data-a="${a}">${t}${s?`<small>${s}</small>`:''}</button>`,qt=(a,t,s)=>`<button class="quiet" data-a="${a}">${t}${s?`<small>${s}</small>`:''}</button>`;
const eq=R=>SHOTS.every(([k])=>R[k]===st.ratings[k]),styleName=()=>Object.keys(STYLES).find(s=>eq(STYLES[s]))||'Your own';
function side(){
  if(LAB){document.body.dataset.ph='play';return}
  const el=$('side'),ph=g.phase;$('pause').hidden=!resting();repUI();if(Rep.on){el.innerHTML=repHTML();el.hidden=false;el.scrollTop=0;sz='';return resize()}document.body.dataset.ph=ph==='home'?'home':ph==='result'||ph==='final'?'panel':'play';$('home').hidden=ph==='home';chipName();if(ph!=='final'&&ph!=='home')g.auto=0;
  if(ph==='result')el.innerHTML=say(resultHTML());else if(ph==='final')el.innerHTML=say(finalHTML());else if(ph==='home')el.innerHTML=say(homeHTML());
  else{el.hidden=narrow();const p=PT();el.innerHTML=say(`<p class="sub">${where()}</p><h2>${p.title}</h2><p>${p.stake}</p><div class="how">${steps3()}</div>`);return}
  el.hidden=false;el.scrollTop=0;sz='';resize();
  // on a short phone the talk goes before anything you need
  if(narrow()&&['result','final'].includes(ph)){$('row').hidden=true;sz='';resize();for(const q of['.tk .try','.tk']){if(el.scrollHeight<=el.clientHeight+1)break;el.querySelector(q)?.remove();sz='';resize()}}
}
const where=()=>drill()?match.one?'One ball':match.endless?`Ball ${match.res.length+1}`:`Ball ${Math.min(match.res.length+1,Drills.N)} of ${Drills.N}`:spins()?'Three spins':lesson()?'Practice point':train()?`Coached point ${match.pt+1} of 5`:tie()?`Tiebreak, ${match.pts.join('-')}`:set()?`Games ${match.games.join('-')}`:`Point ${match.pt+1} of 5`;
const PAD='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const LOCKS=`<div class="two">${['Today\'s tiebreak','World tour'].map(t=>`<button class="quiet lock" data-a="train" aria-label="${t}, opens after your first lesson"><span>${PAD}${t}</span><small>After your lesson</small></button>`).join('')}</div>`;
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.600 2.900 6.100 6.700.900-4.900 4.600 1.200 6.700L12 17.700 6.100 20.900l1.200-6.700L2.400 9.600l6.700-.900z"/></svg>',starRow=(n,c='')=>`<span class="stars ${c}" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">${STAR}</i>`).join('')}</span>`;
// nobody's first match should be a hard one: it's Lobbo, and he's half asleep
const debut=()=>st.coached&&!((st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0))&&!total();
// the match after this one. Lose and it's the same rival again. Win and it's whoever you've beaten least, in tour order
function nextUp(){
  if(freeSite())return today()?{at:'data-open="offer" data-arg="career"',t:ASK[askKind()]()[0],s:'In the app'}:{at:'data-a="daily"',t:'Today\'s tiebreak',s:`First to 5 against ${CREW[ofDay(DAY).riv].name}`};
  const m=match,L=st.live;if(L)return{at:'data-a="resume"',t:`Back to ${CREW[L.riv||'lobbo'].name}`,s:liveBy(L)};
  if(unplaced())return{at:'data-open="quiz"',t:'Play your first match',s:'One quick question, then you play.'};
  if(debut())return{at:'data-play="lobbo"',t:'Your first match',s:'Lobbo, with your coach for the first game.'};
  const lost=m?.mode==='set'&&m.stop&&!(m.won>2)?m.riv:null,s0=stop1(),id=lost||(total()===3*TOUR.length&&m?.riv===s0.id?TOUR[1]:s0).id,n=starsOf(id),c=CREW[id].name,hard=m?.mode==='set'&&m.stop&&m.won>2&&!m.fin&&n<3?'Tougher after that 2-0. ':'';
  return{at:`data-play="${id}"`,id,t:lost?`Rematch with ${c}`:`Next: ${c}`,s:n>2?`${Art.V[homeOf(id)].name}, just for fun`:n?`${hard||`Play for star ${n+1}. `}${LEVEL[n+1]}, about a ${stat(n+1)}`:`${hard||Art.V[homeOf(id)].name+'. '}${has(id)?'Win for star 1':`Win and ${c} joins you`}`}}
const liveBy=({games:G,pts:P})=>!(G[0]+G[1])?`First game, ${P[0]===P[1]?TENS[P[0]]+'-all':`${TENS[P[0]]}-${TENS[P[1]]}`}`:G[0]===G[1]?`Tiebreak, ${P.join('-')}`:`You're ${G[0]>G[1]?'up':'down'} ${G.join('-')} in games`;
// after a match the next one starts on its own, unless you touch anything else. It waits for your first serve
const goNext=(q=nextUp())=>/"quiz"/.test(q.at)?pick(q):gated('set',{riv:q.id})&&q.id?`<button class="go" data-open="offer" data-arg="career">${q.t}<small>${Art.V[homeOf(q.id)].name}. Part of the full game</small></button>`:/data-open/.test(q.at)?appCard():`${founderNow()?founderCard():''}<button class="go" ${q.at} data-auto="1"><span class="fuse"></span><span>${q.t}</span><small>${q.s}</small></button><p class="note auto">Starts on its own. Tap anywhere to stay here.</p>`;
// between games it's a shorter wait, and the button counts down
const NEXT=9;
// somebody new who just looks at the front page: the practice point starts by itself. Any tap or key before then stops the timer for good, and it never comes back when you go Home
const HELLO=10;let touched=false;
function hello(){if(LAB||touched||st.taught||g.phase!=='home'||$('sheet').open||ticket())return;autoOn(HELLO)}
function autoOn(sec){const b=$('side').querySelector('[data-auto]');if(!b)return;g.auto=g.auto0=sec;b.classList.add('run');b.style.setProperty('--p',0)}
function autoOff(){if(!(g.auto>0))return;g.auto=0;const b=$('side').querySelector('[data-auto]');b?.classList.remove('run');const n=b?.querySelector('.cnt');if(n)n.textContent=n.dataset.off||'';$('side').querySelector('.auto')?.remove();sz='';resize()}
// it goes by the real clock, so ten seconds is ten seconds on a slow phone too
function autoStep(){const b=$('side').querySelector('[data-auto]');if(!b||$('sheet').open)return autoOff();{const n=Math.ceil(g.auto),w=performance.now();g.auto-=Math.min(.5,Math.max(DT,(w-(g.autoT||w))/1000));g.autoT=w;const q=Math.ceil(g.auto);if(q<n&&q>0&&q<=3)Snd.play('three',{v:.30,rate:q===1?1.335:1})}b.classList.add('run');b.style.setProperty('--p',clamp(1-g.auto/g.auto0,0,1));{const n=b.querySelector('.cnt'),q=`${n?.dataset.off?'':'. '}Starts in ${Math.max(1,Math.ceil(g.auto))}`;if(n&&n.textContent!==q)n.textContent=q}if(g.auto<=0){g.auto=0;const m=match;b.click();if(match&&match!==m&&!lesson())match.auto=1}}
for(const e of['pointerdown','keydown'])document.addEventListener(e,x=>{if(Intro.on)return;touched=true;if(g.auto>0&&!x.target.closest?.('[data-auto],[data-feel]'))autoOff()},true);
/* ---------- the one thing to do next, for the Home Screen ---------- */
function suggest(){
  const d=today(),L=st.live,n=fresh(),s=stop1(),c=CREW[s.id].name,k=starsOf(s.id);
  if(st.duel)return{id:'code',at:`data-open="duel" data-arg="${esc(st.duel)}"`,t:'Play your friend',s:'They sent you a challenge'};
  if(L)return{id:'live',at:'data-a="resume"',t:`Finish your match with ${CREW[L.riv||'lobbo'].name}`,s:liveBy(L)};
  if(freeSite()){if(unplaced())return{id:'quiz',at:'data-open="quiz"',t:'Play today\'s tiebreak',s:'One quick question, then you play.'};if(!st.spun&&(st.spinAsk|0)<3&&d)return{id:'spins',at:'data-a="spins"',t:'See what spin does',s:'Three shots, about 30 seconds.'};return d?{id:'app',at:'data-open="offer" data-arg="career"',t:ASK[askKind()]()[0],s:early_()?`In the app. Free for good if you get it by ${Gate.untilSay}`:'In the app'}:{id:'day',at:'data-a="daily"',t:'Today\'s tiebreak',s:n>1?`Play it to keep your ${n}-day run going`:`First to 5 against ${CREW[ofDay(DAY).riv].name}. New every day.`}}
  if(cupNow()?.live||cupNow()?.rd)return(c=>({id:'cup',at:'data-cup="go"',t:`${Cups.ROUND[c.rd]}: ${CREW[cupDraw(c).foes[c.rd]].name}`,s:`${cupDef(c).name}${c.live?', '+liveCup(c):''}`}))(cupNow());
  if(unplaced())return{id:'quiz',at:'data-open="quiz"',t:'Play your first match',s:'One quick question, then you play.'};
  if(debut())return{id:'first',at:'data-play="lobbo"',t:'Your first match',s:'Lobbo, with your coach for the first game.'};
  if(!st.spun&&(st.spinAsk|0)<3)return{id:'spins',at:'data-a="spins"',t:'See what spin does',s:'New. Three shots, about 30 seconds.'};
  if(!d)return{id:'day',at:'data-a="daily"',t:'Today\'s tiebreak',s:n>1?`Play it to keep your ${n}-day run going`:`First to 5 against ${CREW[ofDay(DAY).riv].name}. New every day.`};
  return{id:'tour',at:`data-play="${s.id}"`,t:k?`Play ${c}${k<3?` for star ${k+1}`:''}`:`Take on ${c}`,s:k?k<3?`${LEVEL[k+1]}, about a ${stat(k+1)}`:`All ${3*TOUR.length} stars are yours`:has(s.id)?'Win for star 1':`Win and ${c} joins you`}}
const today=()=>st.daily?.day===DAY?st.daily:null,fresh=()=>st.streak&&(st.streak.day===DAY||(()=>{const y=new Date(now0);y.setDate(y.getDate()-1);return st.streak.day===y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate()})())?st.streak.n:0;
const sc=f=>`${f[0]}-${f[1]}`;
// the stops, and the courts that stars open
function tourHTML(){
  const T0=total(),nx=BONUS.find(b=>b[0]>T0);
  return`<h2>World tour</h2><p class="lead">Beat a rival at home and they join you. Go back and they'll be tougher, up to three stars. They improve as you do.</p>
  <div class="stops">${TOUR.map((s,i)=>{const o=opened(i),n=starsOf(s.id),c=CREW[s.id];return`<button data-stop="${s.id}" ${o?'':'disabled'} class="${o?'':'off'}" aria-label="${o?`${c.full} at ${Art.V[s.ven].name}, ${n} of 3 stars`:`Beat ${CREW[TOUR[i-1].id].name} first`}"><img class="v" src="img/${s.ven}.jpg" alt="" width="300" height="200" decoding="async"><img class="p" src="img/p-${s.id}.png" alt="" width="150" height="170" decoding="async"><b>${o?c.name:PAD+'Beat '+CREW[TOUR[i-1].id].name}</b>${o?starRow(n):''}</button>`}).join('')}</div>
  <p class="sub">${rated()}. ${T0} of ${3*TOUR.length} stars${nx?`. ${nx[0]-T0} more for ${Art.V[nx[1]].short}.`:'. Every court is open.'}</p>
  <div class="extra">${BONUS.map(([n,k])=>`<span class="${T0>=n?'':'off'}"><img src="img/${k}.jpg" alt="${Art.V[k].short}${T0>=n?', open':', opens at '+n+' stars'}" width="300" height="200" decoding="async"><small>${T0>=n?'Open':STAR+n}</small></span>`).join('')}</div>`}
// one rival up close: what they like, and what they don't
const SCOUT={lobbo:['Hunts your backhand, throws up lobs and loves a drop shot.','Move him wide, then come in. Give ground for the lob.'],nova:['Leans one way, then goes the other.','Wait for the arrow before you press. Come in often: lobs are rare.'],ace:['Sprints early and goes for the line.','Hit behind the run. Slow the ball down.'],hana:['Gets everything back, deep. Uses your pace against you.','Slow it down and change the spin. Then come in on the short one.'],dasi:['Heavy topspin to the same spot, on a steady beat.','Break her rhythm. Take it early, slice it low, mix it up.'],chip:['Follows weak balls straight to the net.','Keep it deep, and lob when the net gets crowded.']};
// their drop shot, one to five, and what that means in a match
const dropRow=(id,s,l)=>{const v=Math.round(clamp((TUNE.ways[id].drop||3)+(TUNE.lvl[l]?.touch||0),1,5));return`<p class="touch"><strong>Drop shot</strong><span role="img" aria-label="${v} out of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span><small>${v>3?'1 or 2 a match':v>1?'About 1 a match':'Hardly ever'}</small></p>`};
function stopHTML(id){const s=TOUR.find(q=>q.id===id),c=CREW[id],n=starsOf(id),l=Math.min(3,n+1),v=Art.V[s.ven];
  return`<div class="face"><img class="v" src="img/${s.ven}.jpg" alt="" width="300" height="200"><img class="p" src="img/p-${id}.png" alt="" width="222" height="252">${tale(id,'stop','tale')}</div><h2>${c.full}</h2><p class="sub">${v.name}</p>${starRow(n,'lg')}<p class="quip">\u201c${Talk.brag(id).text}\u201d</p>
  <p class="lead"><strong>Likes:</strong> ${SCOUT[id][0]}<br><strong>Beat them:</strong> ${SCOUT[id][1]}</p>
  ${dropRow(id,s,l)}
  ${n<3?`<button class="go" data-play="${id}">Play for star ${l}<small>${LEVEL[l]}. First to 2 games.</small></button>`:`<button class="go" data-play="${id}">Play again<small>Legend. All three stars are yours.</small></button>`}
  <div class="two">${n?`<button class="quiet" data-host="${id}">Host at ${Art.V[st.ven].short}<small>Friendly match</small></button>`:`<button class="quiet" data-open="who">Playing as ${me()}</button>`}<button class="quiet" data-open="tour">Back to the map</button></div>`}
// where they came from. It opens from the rival's page and from Pick a player, and goes back to whichever it was
const tale=(id,from,c)=>`<button class="${c}" data-open="story" data-arg="${id}.${from}">Read ${STORY[id].his} story</button>`;
function storyHTML(a){const[id,from]=String(a).split('.'),q=STORY[id]||STORY.chip,c=CREW[id]||CREW.chip,v=homeOf(id)||'beach';
  return`<div class="face"><img class="v" src="img/${v}.jpg" alt="" width="300" height="200"><img class="p" src="img/p-${id}.png" alt="" width="222" height="252"></div><h2>${c.full}</h2><p class="sub">${q.type}</p>${q.text.map(p=>`<p class="yarn">${p}</p>`).join('')}<button class="go" data-open="${from==='stop'?'stop':'who'}" ${from==='stop'?`data-arg="${id}"`:''}>Back</button>`}
/* ---------- who's playing ---------- */
let askFor=null,found=null,typed='',said='',crowd=null;
const chipName=()=>{const b=$('whoami');b.hidden=LAB||g.phase!=='home';$('ranks').hidden=!Folks.site||g.phase!=='home';b.querySelector('span').textContent=Folks.me?.name||'Your name';b.classList.toggle('dot',Folks.unsent()>=3)};
const PHN={def:1,neu:1,att:1,net:1,serve:1},WK={def:'defense',neu:'rally shots',att:'attacking',net:'net play',serve:'serving'},TIPI={neu:0,def:1,att:2,net:3,serve:3};
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),day=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'}),ratio=a=>a&&a[0]+a[1]?Math.round(100*a[0]/(a[0]+a[1])):null;
// best and shakiest situation, once there are enough balls to mean anything
const form=a=>{const L=Object.entries(a?.ph||{}).filter(([k,v])=>PHN[k]&&v[0]>=12).map(([k,v])=>[k,v[2]/v[0]]).sort((x,y)=>y[1]-x[1]);return L.length>1?[L[0],L.at(-1)]:null};
function nameHTML(){if(Folks.site)return nameNet();
  if(found){const s=found.save,e=Math.round(s.elo?.r||1000),n=Object.values(s.stars||{}).reduce((a,b)=>a+(b|0),0);return`<h2>Welcome back, ${esc(found.name)}</h2><p class="lead">Level ${club(e).at}${n?`, ${n} star${n>1?'s':''}`:''}${found.at?`. Last played ${day(found.at)}`:''}.</p><button class="go" data-n="yes">That's me</button><button class="quiet" data-n="no">I'm a different ${esc(found.name)}</button>`}
  const H=Folks.here();return`<h2>Your first name?</h2><p class="lead">Your progress and level are saved under it. Come back any time and type it again.</p><form class="code" id="nameF"><label for="nm"><span>First name</span></label><input id="nm" autocomplete="given-name" autocapitalize="words" spellcheck="false" maxlength="16" enterkeyhint="go" value="${esc(typed)}"><p class="note" id="nmMsg" role="status">${esc(said)}</p><button class="go" type="submit">Let's play</button></form>${H.length?`<div class="${H.length>1?'two':''}">${H.slice(0,2).map(n=>`<button class="quiet" data-n="as" data-arg="${esc(n)}">I'm ${esc(n)}</button>`).join('')}</div>`:''}<div class="two"><button class="quiet" data-n="skip">Skip</button><button class="quiet" data-n="code">Use a code</button></div><p class="note">Joshua looks at how everyone plays to make the game better.</p>`}
function meHTML(){if(Folks.site)return meNet();const a=st.agg||{},f=form(a),m=a.m||[0,0],p=ratio(a.p),on=Folks.state==='on'||Folks.db;
  return`<h2>Hi, ${esc(Folks.me.name)}</h2><div class="three"><p><b>${club(st.elo.r).at}</b>Level</p><p><b>${m[0]}-${m[1]}</b>Matches</p><p><b>${p==null?'None yet':p+'%'}</b>Points won</p></div>${f?`<p class="lead"><strong>Best:</strong> ${WK[f[0][0]]}, ${Math.round(f[0][1]*100)}% great shots.<br><strong>Work on:</strong> ${WK[f[1][0]]}, ${Math.round(f[1][1]*100)}%.</p><button class="quiet" data-open="tips" data-arg="${TIPI[f[1][0]]}">Tips for that</button>`:'<p class="lead">Play a few points and this page will show what you do best and what to work on.</p>'}${lvRow()}
  ${on?'':`<button class="go" data-n="send">Send Joshua my stats<small>Also your save code for another phone</small></button>`}${Folks.owner?'<button class="go" data-open="all">Everyone\'s stats</button>':''}<div class="two"><button class="quiet" data-n="switch">Switch player</button><button class="quiet" data-done="1">Done</button></div>`}
function allHTML(){if(!crowd){Folks.all().then(L=>{crowd=L;if(open==='all')sheet('all')},()=>{crowd=[];if(open==='all')sheet('all')})}
  const L=(crowd||[]).slice().sort((a,b)=>(b.save.elo?.r||0)-(a.save.elo?.r||0));
  return`<h2>Everyone's stats</h2>${!crowd?'<p class="lead">Loading</p>':L.length?`<table class="vs all"><tr><th>Name</th><th>Level</th><th>W-L</th><th>Points</th><th>Weakest</th></tr>${L.map(q=>{const a=q.save.agg||{},m=a.m||[0,0],p=ratio(a.p),f=form(a);return`<tr><td>${esc(q.name)}<small>${q.at?day(q.at):''}</small></td><td>${club(q.save.elo?.r).at}</td><td>${m[0]}-${m[1]}</td><td>${p==null?'':p+'%'}</td><td>${f?({def:'Defense',neu:'Rally',att:'Attack',net:'Net',serve:'Serve'})[f[1][0]]:''}</td></tr>`}).join('')}</table>`:'<p class="lead">Nobody yet. Names show up here as people play, or paste a code they send you.</p>'}
  <form class="code" id="codeF"><label for="pc"><span>Paste a code someone sent you</span></label><input id="pc" autocomplete="off" spellcheck="false"><p class="note" id="pcMsg" role="status">${esc(said)}</p><button class="quiet" type="submit">Add them</button></form><button class="go" data-done="1">Done</button>`}
// the same pages on the website and in the app, where every player has a number so two Sams never mix
let isNew=false;
const SAVES=`<p class="note">Your name and how you play are saved to make the game better. <a href="privacy.html">Privacy</a></p>`;
function nameNet(){
  if(found){const e=Math.round(found.save?.elo?.r||1000);return`<h2>Welcome back, ${esc(found.name)}</h2><p class="lead">Level ${club(e).at}. Last played ${day(found.at)}.</p><button class="go" data-n="yes">That's me</button><button class="quiet" data-n="other">I'm a different ${esc(found.name)}</button>`}
  // the name is taken. It's usually somebody coming back, so their own game comes first and starting over comes second
  if(isNew)return`<h2>Played before, ${esc(typed)}?</h2><form class="code" id="noF"><label for="no"><span>Type your player number</span></label><input id="no" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="4 digits"><p class="note" id="noMsg" role="status">On the phone you played on, tap your name to see it. Or tap "Text me my link" there and open the link here.</p><button class="go" type="submit">Open my game</button></form><button class="quiet" data-n="new">No, I'm new here</button>`;
  const H=Folks.here();return`<h2>Your first name?</h2><p class="lead">Your progress and level are saved under it.</p><form class="code" id="nameF"><label for="nm"><span>First name</span></label><input id="nm" autocomplete="given-name" autocapitalize="words" spellcheck="false" maxlength="16" enterkeyhint="go" value="${esc(typed)}"><p class="note" id="nmMsg" role="status">${esc(said)}</p><button class="go" type="submit">Let's play</button></form>${H.length?`<div class="${H.length>1?'two':''}">${H.map(n=>`<button class="quiet" data-n="as" data-arg="${esc(n)}">I'm ${esc(n)}</button>`).join('')}</div>`:''}<button class="quiet" data-n="skip">Play without a name</button>${SAVES}`}
function meNet(){const a=st.agg||{},f=form(a),m=a.m||[0,0],p=ratio(a.p),F=Folks.me;
  return`<h2>Hi, ${esc(F.name)}</h2><div class="three"><p><b>${club(st.elo.r).at}</b>Level</p><p><b>${m[0]}-${m[1]}</b>Matches</p><p><b>${p==null?'None yet':p+'%'}</b>Points won</p></div>${f?`<p class="lead"><strong>Best:</strong> ${WK[f[0][0]]}, ${Math.round(f[0][1]*100)}% great shots.<br><strong>Work on:</strong> ${WK[f[1][0]]}, ${Math.round(f[1][1]*100)}%.</p>`:''}
  <div class="way"><i style="width:${Math.round(club(st.elo.r).part*100)}%"></i></div><p class="note">${pctTo(club(st.elo.r))}. Levels go from 2.0 to 7.0, like club tennis, but only count in this game.</p>${lvRow()}
  <p class="lead">${F.no?`Your player number is <strong>${F.no}</strong>. On another phone, type ${esc(F.name)} and that number, or open your link.`:'Your player number shows up here once you\'re online.'}</p>
  ${F.no?'<button class="quiet" data-n="mine">Text me my link<small>Opens your game on any phone</small></button>':''}  ${phoneRow()}<button class="go" data-done="1">Done</button><button class="quiet" data-open="mix">Sound mixer<small>${Mixer.say()}</small></button><div class="two three"><button class="quiet" data-tell="me">Share my level</button><button class="quiet" data-n="switch">Switch player</button><button class="quiet" data-open="note">Send feedback</button></div><p class="note"><a href="privacy.html">Privacy</a> <a href="help.html" style="margin-left:14px">Help</a> <button class="txt" data-open="erase">Delete my data</button></p>`}
// two boards: today's tiebreak, where everybody starts level each morning, and everybody's level. If you're further down, your own line goes at the bottom
let ladder={};const boardOf=async k=>{if(ladder[k]&&!ladder[k].error)return ladder[k];ladder[k]={wait:1};try{ladder[k]=await Folks.board(k==='day'?DAY:0,k==='week'?wkShown():0)}catch(e){ladder[k]={error:e.error||'It didn\'t load. Try again.'}}return ladder[k]};
const wkShown=()=>wk().n,BK=a=>['level','week'].includes(a)?a:'day';
function boardHTML(){const k=BK(arg),D=ladder[k];if(!D)boardOf(k).then(()=>{if(open==='board'&&BK(arg)===k)sheet('board',k)});
  const B=D||{wait:1},L=B.top||[],n=innerHeight<720?6:innerHeight<840?8:9,top=L.slice(0,n),me=L.slice(n).find(p=>p.me)||B.mine,row=p=>`<tr class="${p.me?'me':''}"><td>${p.place|0}</td><td>${esc(p.name)}</td>${k==='day'?`<td>${p.us|0}-${p.him|0}</td><td>${p.score|0}</td>`:k==='week'?`<td>${p.won>2?'Champion':p.out?['Quarterfinal','Semifinal','Final'][p.won]:'Still in it'}</td><td>${p.score|0}</td>`:`<td>${club(p.r).at}</td><td>${p.w|0}-${p.l|0}</td>`}</tr>`,c=CREW[ofDay(DAY).riv].name;
  return`<h2>Leaderboard</h2><div class="tabs t3">${[['day','Today'],['week','Weekend'],['level','Levels']].map(([i,t])=>`<button data-open="board" data-arg="${i}" aria-pressed="${k===i}">${t}</button>`).join('')}</div>
  <p class="lead">${k==='day'?`Today's tiebreak against ${c}, who plays at your level. Anybody can win the day.`:k==='week'?`${wk().on?'This weekend\'s':'Last weekend\'s'} cup: ${Cups.weekend(wkShown()).rule.toLowerCase()}. First runs only.`:'Levels go from 2.0 to 7.0. Beat tougher rivals to move up.'}</p>${B.wait?'<p class="lead">Loading</p>':B.error?`<p class="lead">${esc(B.error)}</p>`:L.length?`<table class="vs board"><tr><th></th><th>Name</th>${k==='day'?'<th>Result</th><th>Shots</th>':k==='week'?'<th>Got to</th><th>Shots</th>':'<th>Level</th><th>Won-lost</th>'}</tr>${(me?top.slice(0,-1):top).map(row).join('')}${me?row(me):''}</table>`:`<p class="lead">${k==='day'?'Nobody has played it yet. Go first.':k==='week'?'Nobody has entered yet. Go first.':'Nobody yet. Finish a match and you\'re first.'}</p>`}
  ${L.length&&!L.some(p=>p.me)&&!B.mine&&!Folks.me?'<p class="lead">Add your name to get on it.</p>':''}${k==='day'&&!B.wait&&!today()&&st.coached&&g.phase==='home'?big('daily','Play today\'s tiebreak'):'<button class="go" data-done="1">Done</button>'}<p class="note">See a name that shouldn't be here? <button class="txt" data-open="note">Tell us</button></p>`}
// how you did against everybody else today, once your result is in
function rankMe(){if(!Folks.site||!Folks.me)return;const m=match;ladder={};setTimeout(()=>boardOf('day').then(r=>{const L=r.top||[],q=L.find(p=>p.me)||r.mine;if(!q||match!==m)return;m.place=r.n>1?`${nth(q.place)} of ${r.n} today`:'First one in today';if(g.phase==='final'&&$('place')){$('place').textContent=m.place;Snd.play('rank',{v:.38})}}),700)}
/* ---------- only in the iPhone app: a reminder at a time you pick, and Game Center ---------- */
const bell=()=>{try{return/^\d\d:\d\d$/.test(localStorage.roosBell)?localStorage.roosBell:''}catch{return''}},clockOf=t=>{const[h,m]=t.split(':').map(Number);return`${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const RING={lobbo:'Lobbo is on court, fixing his hair.',nova:'Nova is on court, signing her own racket.',chip:'Chip is at the net already. Nobody has served.',ace:'Ace ran the numbers. He says you won\'t show up.',hana:'Miko is hitting against the wall. The wall looks tired.',dasi:'Kay has been on court since five. She\'s counting.'};
// two weeks ahead, one for each day, and none for a day you've already played. Stop opening the game and they stop too
async function ring(ask){if(!window.Native?.remind)return false;const t=bell(),L=[];if(t){const[h,m]=t.split(':').map(Number);for(let i=0;i<14;i++){const d=new Date;d.setDate(d.getDate()+i);d.setHours(h,m,0,0);const k=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();if(d<Date.now()+6e4||k===DAY&&today())continue;L.push({at:+d,title:'Today\'s tiebreak is up',body:RING[ofDay(k).riv]})}}try{return await Native.remind(L,ask)}catch{return false}}
const remindHTML=()=>`<h2>Daily reminder</h2><p class="lead">One a day, only when you haven't played today's tiebreak.</p><form class="code" id="bellF"><label for="bl"><span>What time?</span></label><input id="bl" type="time" required value="${bell()||'18:00'}"><p class="note" id="blMsg" role="status">${esc(said)}</p><button class="go" type="submit">${bell()?'Change the time':'Turn it on'}</button></form>${bell()?'<button class="quiet" data-n="bell0">Turn it off</button>':'<button class="quiet" data-done="1">Not now</button>'}`;
const phoneRow=()=>window.Native?.remind?`<div class="two"><button class="quiet" data-open="remind">Daily reminder<small>${bell()?clockOf(bell()):'Off'}</small></button>${Native.boards?'<button class="quiet" data-n="gc">Game Center<small>Friends and awards</small></button>':'<button class="quiet" data-open="how">How to play<small>Aim, flick, and the glow</small></button>'}</div>`:'';
// what Game Center hears about after a match
function brag(){if(!window.Native?.games)return;const l=M.Elo.counts(st.lv,st.elo.n|0)?+club(st.elo.r).at:0,m=match;Native.games({level:l,shot:m.day1?m.score:null,ids:[m.won>2&&'first.win',...TOUR.map(s=>starsOf(s.id)>0&&'beat.'+s.id),TOUR.every(s=>starsOf(s.id)>2)&&'all.stars',...[3,4,5].map(n=>l>=n&&'level.'+n),fresh()>=7&&'week',m.mode==='daily'&&m.fin?.[0]===5&&!m.fin[1]&&'shutout'].filter(Boolean)})}
const eraseHTML=()=>`<h2>Delete everything?</h2><p class="lead">This removes ${esc(Folks.me.name)}'s name, level, stars and every saved shot, here and on our server. You can't undo it.</p><p class="note" id="erMsg" role="status"></p><button class="go" data-open="me">Keep my data</button><button class="quiet" data-n="erase">Delete it all</button>`;
const noteHTML=()=>`<h2>Send feedback</h2><form class="code" id="noteF"><label for="nt"><span>What's fun? What's broken?</span></label><textarea class="out" id="nt" rows="4" maxlength="4000"></textarea><label for="rp"><span>Want an answer? Add your email or phone</span></label><input id="rp" autocomplete="email" autocapitalize="off" maxlength="120" placeholder="Optional"><p class="note" id="ntMsg" role="status"></p><button class="go" type="submit">Send it</button></form>`;
// switches the whole game over to a player's saved progress
function become(save){const keep={mute:st.mute,music:st.music,mix:st.mix};for(const k in BLANK)st[k]=JSON.parse(JSON.stringify(BLANK[k]));Object.assign(st,keep);adopt(save||{});mend();paint2();guest=null;dress();if(g.phase==='home'){Art.set(st.ven,HOMETIME);theme()}muteUI()}
function carryOn(){said='';found=null;typed='';isNew=false;const a=askFor;askFor=null;shut();side();if(a){newMatch(...a)}else if(g.phase==='home')ui()}
async function signIn(name){name=Folks.clean(name);if(name===name.toLowerCase())name=name.replace(/(^|[\s-])\p{L}/gu,c=>c.toUpperCase());if(!name){said='Type your first name to start.';return sheet('name')}
  typed=name;const m=$('nmMsg');if(m)m.textContent='Looking for your progress.';const rec=await Folks.find(name);if(open!=='name'||typed!==name)return;if(rec){found=rec;return sheet('name')}
  if(Folks.site){const n=await Folks.taken(name);if(open!=='name'||typed!==name)return;if(n){isNew=true;return sheet('name')}}
  start(name)}
function start(name){
  // somebody new. Anything already done on this phone without a name comes along, somebody else's doesn't
  if(Folks.me)become(null);st.anon=0;Folks.enter(name);save();carryOn()}
async function folksDo(a,b){
  if(a==='gc'){b.disabled=true;const ok=await Native.boards().catch(()=>false);b.disabled=false;if(!ok)b.querySelector('small').textContent='Sign in from your phone\'s Settings';return}
  if(a==='mine')return sendMine(b);
  if(a==='stay'){tidy();return shut()}
  if(a==='walk'){b.disabled=true;return walkIn(ticket())}
  if(a==='bell0'){try{delete localStorage.roosBell}catch{}ring();said='';return sheet('me')}
  if(a==='other'){typed=found.name;found=null;isNew=true;return sheet('name')}
  if(a==='new'){const n=typed||found.name;found=null;return start(n)}
  if(a==='erase'){b.disabled=true;try{await Folks.erase();become(null);save();home();side();said='All gone. Type a name to start again.';found=null;typed='';return sheet('name')}catch(e){b.disabled=false;$('erMsg').textContent=e.error||'It didn\'t work. Try again.';return}}
  if(a==='yes'){become(found.save);st.anon=0;Folks.enter(found.name,found);save();Folks.sync();if(st.coached&&['lesson','train'].includes(askFor?.[0]))askFor=null;carryOn()}
  else if(a==='no'){said=`Add your last initial, like ${typed.split(' ')[0]} R.`;found=null;sheet('name');$('nm').focus()}
  else if(a==='as'){typed=b.dataset.arg;signIn(typed)}
  else if(a==='skip'){if(!Folks.me)st.anon=1;save();carryOn()}
  else if(a==='switch'){found=null;isNew=false;typed=said='';sheet('name');$('nm').focus()}
  else if(a==='code'){const f=$('nameF');f.dataset.code=1;f.querySelector('label span').textContent='Paste your save code';$('nm').value='';$('nm').removeAttribute('maxlength');$('nm').autocapitalize='off';$('nm').focus()}
  else if(a==='send'){const c=await Folks.code(),t=`Swing Theory Tennis stats for ${Folks.me.name}\n${c}`,old=b.innerHTML,ok=x=>{Folks.sent();chipName();b.textContent=x;setTimeout(()=>{if(b.isConnected)b.innerHTML=old},2500)},copy=()=>navigator.clipboard?.writeText(t).then(()=>ok('Copied. Paste it to Joshua'),()=>showText(t))??showText(t);
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:t}).then(()=>ok('Sent. Thank you!'),e=>{if(e?.name!=='AbortError')copy()});else copy()}}
$('sheet').addEventListener('submit',async e=>{e.preventDefault();
  if(e.target.id==='noF'){try{const r=await Folks.back(typed,$('no').value);become(r.save);st.anon=0;save();if(st.coached&&['lesson','train'].includes(askFor?.[0]))askFor=null;carryOn()}catch(x){$('noMsg').textContent=x.error||'That didn\'t work. Try again.'}return}
  if(e.target.id==='bellF'){const was=bell();try{localStorage.roosBell=$('bl').value}catch{}if(await ring(true)){said='';sheet('me')}else{try{was?localStorage.roosBell=was:delete localStorage.roosBell}catch{}$('blMsg').textContent='Your phone is blocking reminders. Turn on notifications for Swing Theory in Settings, then try again.'}return}
  if(e.target.id==='noteF'){const b=e.target.querySelector('button');b.disabled=true;try{await Folks.note($('nt').value,$('rp').value);$('sheetIn').innerHTML='<h2>Got it. Thank you!</h2><button class="go" data-done="1">Back to the game</button>'}catch(x){b.disabled=false;$('ntMsg').textContent=x.error}return}
  if(e.target.id==='nameF'){const v=$('nm').value;if(e.target.dataset.code||/BP[ZU]-/.test(v)){const r=await Folks.read(v);if(!r){$('nmMsg').textContent='That code didn\'t work. Paste the whole message.';return}typed=r.name;const mine=await Folks.find(r.name);found=mine?Folks.merge(r,mine):r;return sheet('name')}signIn(v)}
  else if(e.target.id==='codeF'){const r=await Folks.read($('pc').value);if(!r){$('pcMsg').textContent='That code didn\'t work. Paste the whole message.';return}try{await Folks.add(r);said=`Added ${r.name}.`;crowd=null;sheet('all')}catch{$('pcMsg').textContent='It didn\'t save. Check your connection and try again.'}}});
// the server's own sum of your level, once every match is in. It only steps in between matches
Folks.level=e=>{if(!['home','final'].includes(g.phase)||!(e?.r>0)||Math.abs(e.r-st.elo.r)<.05&&Math.abs(e.f-st.elo.f)<.005)return;st.elo={r:e.r,f:e.f,n:e.n};save()};
Folks.changed=()=>{chipName();if($('sheet').open&&open==='me')sheet('me')};
Folks.apply=o=>{if(g.phase!=='home')return;become(o);Box.set('roos',JSON.stringify({...o,mute:st.mute,music:st.music,mix:st.mix}));side()};
// real tennis, a page at a time
const TIPT={neu:'In a rally',def:'On defense',att:'On the attack',net:'At the net and serving',any:'The big picture'};
function tipsHTML(i){const K=Object.keys(TIPT),k=K[i%K.length],L=Talk.TIPS.filter(t=>t[0]===k||k==='net'&&t[0]==='toss'),q=Talk.PROS.length?Talk.PROS[(i*2+1)%Talk.PROS.length]:null;
  return`<p class="sub">Tennis tips, ${i%K.length+1} of ${K.length}</p><h2>${TIPT[k]}</h2><div class="tips">${L.map(t=>`<p><b>${t[1]}</b>${t[2]}</p>`).join('')}</div>${q?talkHTML({text:q[0],by:q[1]}):''}<button class="go" data-open="tips" data-arg="${i+1}">Next page</button><button class="quiet" data-done="1">Done</button>`}
// challenges
function duelHTML(c){const d=c&&Duel.read(c);return d?`<h2>You've been challenged</h2><div class="face"><img class="v" src="img/${homeOf(d.riv)}.jpg" alt="" width="300" height="200"><img class="p" src="img/p-${d.riv}.png" alt="" width="222" height="252"></div><p class="lead">Your friend ${d.fin[0]>d.fin[1]?'beat':'lost to'} ${CREW[d.riv].name} <strong>${d.fin[0]>d.fin[1]?sc(d.fin):`${d.fin[1]}-${d.fin[0]}`}</strong> with a shot score of <strong>${d.score}</strong>. You get the same tiebreak, from the first serve.</p><button class="go" data-duel="${Duel.code(d)}">Play it</button>`
  :`<h2>Play a friend</h2><p class="lead">Finish a tiebreak, then send your code. Your friend plays the same rival on the same court and tries to beat your score.</p><label class="code"><span>Got a code? Type it here</span><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="C27QP-15341" ${c?`value="${esc(c)}"`:''}></label><p class="note" id="codeMsg" role="status">${c?'That code didn\'t work. Check it and try again.':''}</p><button class="go" data-code="1">Take the challenge</button>`}
const pick=(q,l='Play this next',own)=>`<button class="go rec" ${q.at}${own?' data-auto="1"':''}>${own?'<span class="fuse"></span>':''}<i class="pick${own?' cnt':''}"${own?` data-off="${l}"`:''}>${l}</i><span>${q.t}</span><small>${q.s}</small></button>`;
function homeHTML(){
  const d=today(),L=st.live;
  if(!st.taught)return`${narrow()?'<p class="lead">Aim where it\'s green, get back into position, and attack when you get a short ball.</p>':`<h2>How to play</h2><div class="how" style="margin-bottom:10px">${steps3()}</div>`}${pick({at:'data-a="learn"',t:'Start playing',s:'A practice point, three spins, then your first match.'},'Start here',true)}<button class="quiet" data-open="name">Played before? Open your game</button>`;
  if(!st.coached)return`<p class="lead">See what the three spins do, then play your first match.</p>${pick({at:'data-a="spins"',t:'See what spin does',s:'Three shots, about 30 seconds.'},'Do this next')}${LOCKS}${qt('learn','Do the first point again')}`;
  // one suggestion, and everything else underneath it
  const q=suggest(),w=d&&d.fin[0]>d.fin[1],more=(freeSite()?[['day',d?qt('share','Challenge a friend',`You ${w?`won today ${sc(d.fin)}`:`lost today ${d.fin[1]}-${d.fin[0]}`}`):qt('daily','Today\'s tiebreak','')],['train',qt('train','Coached points','Five, start to finish')],['spins',qt('spins','Three spins','What each flick does')]]:[['day',d?qt('share','Challenge a friend',`You ${w?`won today ${sc(d.fin)}`:`lost today ${d.fin[1]}-${d.fin[0]}`}`):qt('daily','Today\'s tiebreak',`First to 5 against ${CREW[ofDay(DAY).riv].name}`)],['map',`<button class="quiet" data-open="tour">World tour<small>${total()?`${total()} of ${3*TOUR.length} stars`:'Six rivals'}</small></button>`],['cup',`<button class="quiet" data-open="cups">Tournaments<small>${trophies()?`${trophies()} ${trophies()===1?'trophy':'trophies'}`:wk().on?'Weekend Cup is on':'Five trophies'}</small></button>`],['drill',`<button class="quiet" data-open="drills">Practice<small>${(w=>w?'Fix your '+WK[w]:'Drills and escapes')(weakOf(st.agg))}</small></button>`]]).filter(x=>x[0]!==q.id).slice(0,4);
  return`${pick(q)}${forgets()}<div class="two ${more.length===3?'three':''}">${more.map(x=>x[1]).join('')}</div>
  <div class="links l4">${[['level','Level',lvAt(st.elo.r)],['court','Court',Art.V[st.ven].short],['who','Player',me()],['duel','Friend','Code']].map(([o,a,b])=>`<button data-open="${o}"><small>${a}</small>${b}</button>`).join('')}</div>`;
}
// one shot from the point: the best thing you did, or the one worth changing
// how often a shot like that wins the point, and how often the best one would have
const oddsOf=q=>{const l=q?.l;if(!l||l.sig||!l.o||!l.best)return null;const f=match.foe||[580,900,1200,1500][match.lvl]||1000,p=v=>Math.round(M.real(l.k,v,f)*100),a=l.late?null:p(l.o),b=Math.max(a||0,p(l.best));return{a,b,top:a!=null&&b-a<3}};
const oddsSay=q=>{const o=oddsOf(q);return!o?'':o.a==null?`<p class="od">The best shot there wins ${o.b}% of the time.</p>`:o.top?`<p class="od">That wins the point <b>${o.a}%</b> of the time. Nothing beat it.</p>`:`<p class="od">That wins the point <b>${o.a}%</b> of the time. The best shot wins <b>${o.b}%</b>.</p>`};
function oddsUp(q){const e=$('odds'),o=set()&&!LAB?oddsOf(q):null;e.classList.remove('off');e.hidden=!o;if(!o)return;Snd.play(o.top?'best':'odds',{v:o.top?.32:.24,when:.35});const row=(n,v,c)=>`<div class="${c}"><span>${n}</span><i><u style="width:${v}%"></u></i><b>${v}%</b></div>`;
  e.innerHTML=`<p>${esc(q.shot.replace(/\.$/,''))}<small>Chance to win the point</small></p>${o.a==null?'<div class="you"><span>You</span><em>Too slow</em></div>':row('You',o.a,'you')}${o.top?'<em class="ok">Nothing beat it</em>':row('Best',o.b,'best')}`}
// it stays up until the next point starts, then gets out of the way
const oddsOff=()=>$('odds').classList.add('off');
function keyHTML(){const q=g.key;if(!q)return'';return`<div class="key ${q.good?'good':'fix'}"><b>${q.title}</b>${set()&&match.game?`<button class="see" data-a="tape">${g.tape?'Back to the bench':'See it on court'}</button>`:''}<p><strong>${esc(q.shot)}</strong> ${esc(q.text)}</p>${oddsSay(q)}</div>`}
// a tip, or something silly from one of ours
const talkHTML=q=>!q?'':q.tip?`<div class="tk"><p><b>${esc(q.by)}</b>${esc(q.text)}</p></div>`:`<figure class="tk ${q.own?'own':''}">${q.own?`<img src="img/p-${q.by}.png" alt="" width="150" height="170">`:''}<div><blockquote>\u201c${esc(q.text)}\u201d</blockquote><figcaption>${esc(q.own?CREW[q.by].name:q.by)}</figcaption>${q.go?`<p class="try"><strong>Try it:</strong> ${esc(q.go)}</p>`:''}</div></figure>`;
// the situation that cost you most today: that's what the advice should be about
const weak=()=>{const f=form(st.agg);return f?{serve:'toss'}[f[1][0]]||f[1][0]:'neu'};
const talk=()=>{const l=g.key?.l,k=l?.k;return g.say2??=Talk.next({ph:k?k.why==='toss'?'toss':k.volley||k.smash?'net':k.ph:'neu',won:set()?match.won!==false&&match.won!==0:g.won,big:set()&&tb(),me:st.who,riv:riv()})};
const stat=l=>club(M.Elo.foe(st.elo.r,l,st.elo.n|0,st.hot|0,st.lv)).at,club=v=>M.Elo.club(+v||1000),rated=()=>`Level ${club(st.elo.r).at}`,pctTo=c=>c.next?`${Math.round(c.part*100)}% of the way to level ${c.next}`:'The top. Nobody\'s better';
// did this match move you to a new level?
const moved=()=>{const a=+club(match?.elo0??st.elo.r).at,b=+club(st.elo.r).at;return b>a?`Up to level ${b.toFixed(1)}!${M.sizeOf(st.elo.r)<M.sizeOf(match?.elo0??st.elo.r)-.015?' The court gets bigger from here.':''}`:b<a?`Down to level ${b.toFixed(1)}`:''},ratedBy=()=>moved()||`${rated()}. ${pctTo(club(st.elo.r))}`;
// the replay buttons sit next to the score here, because the words are at the bottom of the picture
const RVB=`<div class="rvb"><button data-a="replay"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Replay</button><button data-a="clip" aria-label="Save video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10M7.5 10 12 14.5 16.5 10M5 20h14"/></svg>Save</button></div>`;
function resultHTML(){
  if(spins()&&unplaced())return`<div class="q1">${quizHTML()}</div>`;
  if(spins())return`<h2>Same spot, three balls</h2><table class="spt">${[['top','Topspin','To rally','Safe, then it jumps up high'],['flat','Flat','To attack','Fast, but easier to miss'],['slice','Slice','To defend','Slow and low, buys you time']].map(([k,t,u,w])=>`<tr><th><i style="background:${SCOL[k]}"></i>${t}</th><td><b>${u}</b>${w}</td></tr>`).join('')}</table>${st.coached?pick(suggest()):big('train',st.step?'Back to your coach':'Now try it with a coach','Five real points, with tips while you play')}${qt('spins','See it again')}`;
  if(lesson())return`<h2>That's how you win one</h2><p class="lead">See which way he's going, hit the open side, then choose where ${me()} goes. That's the whole game.</p>${big('train','Practice with a coach','5 real points, with tips while you play')}<div class="two">${qt('spins','What spin does')}${qt('learn','Do it again')}</div>`;
  if(set()){const m=match,w=m.won;return`<div class="hd"><div><p class="sub">You ${m.games[0]}, {R} ${m.games[1]}</p><h2>${w?'Game to you':'Game to {R}'}</h2></div>${Rep.has()&&P3()?RVB:''}</div>${keyHTML()}${talkHTML(talk())}<button class="go" data-a="next" data-auto="1"><span class="fuse"></span><span>${tb()?'Play the tiebreak':'Next game'}</span><small>${tb()?'First to 5 points':nextServer()?'He serves':'You serve'}<span class="cnt"></span></small></button>`}
  const p=M.POINTS[match.pt];return`<p class="sub">${where()}</p><h2>${train()?(g.won?'You won it':'He got that one'):g.won?p.won:p.lost}</h2>${keyHTML()}${big('next',match.pt<4?'Next point':'See how you did')}${match.pt===0&&match.gate?cbBtn():''}`;
}
const BLURB={beach:'Sand, surf and sunburn. The owner says the tan is on purpose.',roof:'Sixty floors up, and somebody\'s grilling.',cliff:'White walls, blue sea, and a pool you can\'t afford.',neon:'It\'s always midnight up here. The noodles are excellent.',bath:'Steam, cold milk, and a cat asleep in the ball basket.',river:'Five in the morning. The bridge lights are going out.'};
function finalHTML(){
  if(drill())return drillHTML();if(cup())return cupFinal();if(esc_())return escHTML();
  const m=match,L=m.stats,q=L.n?L.good/L.n:0,line=`You picked a great shot ${L.good} of ${L.n} times.`,w=set()&&m.games[0]>m.games[1];
  if(train())return`<h2>${q>=.6?'You\'re ready':q>=.4?'You\'re getting it':'Good start'}</h2><p class="lead">${debut()?'Time for a real match. ':''}You won ${m.won} of ${m.done.filter(Boolean).length}. ${q>=.6?line:'Keep watching which way he goes before you press.'}</p>${st.duel?`<button class="go" data-open="duel" data-arg="${esc(st.duel)}">Play your friend<small>The challenge they sent you</small></button>`:goNext()}<div class="two">${qt('train','Practice again')}${qt('home','Home')}</div>`;
  // one tap, on the first match and then every fourth
  const played=(st.agg?.m||[0,0]).reduce((a,b)=>a+b,0),feel=m.rec&&!m.rec.feel&&Folks.site&&played%4===1?`<div class="feel" role="group" aria-label="How was that?"><b>How was that?</b>${['Too easy','Just right','Too hard'].map((t,i)=>`<button data-feel="${i+1}">${t}</button>`).join('')}</div>`:'';
  const score=(a,b)=>`<div class="pts"><span class="big">${m.score}</span><p><strong>${a}</strong>${b}</p></div>`,ab=f=>w?sc(f):sc([...f].reverse()),ln=ab(tie()?m.fin:m.games),deep=!tie()&&m.fin?`, ${ab(m.fin)} in the tiebreak`:'';
  if(m.mode==='duel'){const d=m.duel,me1={fin:m.fin,score:m.score},c=Duel.cmp(me1,d),f=d.fin[0]>d.fin[1]?`won ${sc(d.fin)}`:`lost ${d.fin[1]}-${d.fin[0]}`;
    return`<h2>${c>0?'You beat your friend':c<0?'Your friend takes it':'Dead level'}</h2><table class="vs"><tr><th></th><th>You</th><th>Friend</th></tr><tr><td>Tiebreak</td><td>${sc(m.fin)}</td><td>${sc(d.fin)}</td></tr><tr><td>Shot score</td><td>${m.score}</td><td>${d.score}</td></tr></table>${goNext()}<div class="two">${qt('share',c>0?'Rub it in':'Send yours back')}${qt('again','Try again')}</div>`}
  if(m.mode==='daily'){const n=fresh();return`<h2>${w?`You win ${ln}`:`{R} takes it ${ln}`}</h2>${score(verdict(m.score),`Shot score. ${line}`)}<p class="sub">${ratedBy()}${n>1?`. ${n} days in a row`:''}</p>${feel||talkHTML(g.say2??=w?Talk.ours(st.who,weak()):Talk.pro('lost')||Talk.ours(m.riv,weak()))}${goNext()}${window.Native?.remind&&!bell()&&m.first1?'<button class="quiet" data-open="remind">Remind me tomorrow</button>':''}<div class="two">${Folks.site?`<button class="quiet" data-open="board" data-arg="day">Leaderboard<small id="place">${m.first1?m.place||'See how everyone did':'See how everyone did'}</small></button>`:m.first1?`<button class="quiet" data-open="tour">World tour</button>`:qt('daily','Play it again')}${qt('share','Challenge a friend',Folks.site?'Same rival, same bounces':'')}</div>${m.first1?'':'<p class="note">Only your first try each day counts.</p>'}${offerCard()}`}
  // a tour match
  if(m.unlock){const c=CREW[m.unlock[2]],v=TOUR.find(s=>s.id===m.riv).ven;return`<p class="sub">You win ${ln}${deep}. ${moved()}</p><h2>${c.full} joins you</h2><p class="lead">${c.line} ${BLURB[v]}</p>${feel}${goNext()}${forgets()}<div class="two">${qt('take',`Play as ${c.name}`,'In the next match')}<button class="quiet" data-open="tour">Tour map</button></div>`}
  if(w&&m.gain)return`<p class="sub">You win ${ln}${deep}. ${moved()}</p><h2>${m.lvl===3?'{R} is beaten for good':`Star ${m.lvl} is yours`}</h2>${starRow(starsOf(m.riv),'lg')}<p class="lead">${m.bonus?`<strong>${Art.V[m.bonus].name} is open.</strong> `:''}${m.lvl<3?'He\'ll want a rematch, and he\'s been practicing.':'Three stars. He\'s asking for your autograph.'}</p>${feel}${goNext()}${forgets()}<div class="two"><button class="quiet" data-open="tour">Tour map</button>${qt('share','Copy my result')}</div>`;
  return`<h2>${w?'You win':'{R} wins'} ${ln}</h2><p class="lead">${deep?`It went ${deep.slice(2)}. `:''}${line} ${w?'':SCOUT[m.riv][1]}</p>${w||feel?'':fixBtn(weakMatch())}<p class="sub">${ratedBy()}</p>${feel||talkHTML(g.say2??=w?Talk.ours(st.who,weak()):Math.random()<.5&&Talk.pro('lost')||Talk.ours(m.riv,weak()))}${goNext()}${forgets()}<div class="two"><button class="quiet" data-open="tour">Tour map</button>${m.stop?qt('home','Home'):`<button class="quiet" data-host="${m.riv}">${w?'Play again':'Rematch'}</button>`}</div>`;
}
/* ---------- the little window: how to play, courts, styles ---------- */
const IC={star:'<path d="m22 6 4.800 10 11 1.500-8 7.600 2 10.900-9.800-5.300-9.800 5.300 2-10.900-8-7.600 11-1.500z" stroke="var(--bold)"/>',read:'<path d="M20 9a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM8 34c0-9 2-15 7-15s7 6 7 15"/><path d="M27 21h11m-5-5 5 5-5 5" stroke="var(--bold)"/>',press:'<ellipse cx="22" cy="31" rx="15" ry="6" stroke="var(--bold)"/><path d="M19 28V11a3 3 0 0 1 6 0v9l7 2c2 .6 3 2 2.600 4L33 33"/>',flick:'<path d="M14 24V8m-6 6 6-6 6 6" stroke="var(--bold)"/><path d="M31 16v16m-6-6 6 6 6-6"/>',net:'<path d="M5 34h34M5 24h34M5 24v12m34-12v12M13 24v10m9-10v10m9-10v10"/><path d="M22 18V5m-5 5 5-5 5 5" stroke="var(--bold)"/>'};
const li=(i,t,s)=>`<div class="st"><svg viewBox="0 0 44 44" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[i]}</svg><p><b>${t}</b>${s}</p></div>`;
const steps3=()=>[li('read','Watch the glow','Blue under your feet means defend. White is a rally. Gold means attack.'),li('press','Aim as soon as he hits','The colors on his side show how good each spot is.'+key4()),li('flick','Tap or flick','Up for topspin: high, then it dips and kicks. Tap for flat: low and fast. Down for slice: slow and low. The arrows on the map show which one. Ball by your knees? Slice it. Up at your shoulder? Hit it flat. In between, topspin. On gold, tap twice for power. If he\'s at the net, flick behind him to lob.'),li('net',`${me()} runs for you`,'Swipe to steer: up to the net, down to back up, or sideways to guess.'),...(st.coached?[li('star','Fill the star',`Five great shots charge ${SIG[st.who].name}. It goes off by itself ${SIG[st.who].auto}.`)]:[])].join('');
// the two shots each player hits best, and the one to avoid
const PLURAL={sf:'flat serves',ss:'slice serves',sk:'kick serves',fc:'crosscourt forehands',fl:'forehands down the line',bc:'crosscourt backhands',bl:'backhands down the line',ang:'short angles',vol:'volleys',drop:'drop shots',lob:'lobs'};
const best=r=>{const L=Object.keys(PLURAL).map((k,i)=>[r[k]-i*.01,k]).sort((a,b)=>b[0]-a[0]),w=L.at(-1);return Math.round(L[0][0])<=Math.round(w[0])?'':`<small>Great ${PLURAL[L[0][1]]} and ${PLURAL[L[1][1]]}.${w[0]<3?` Shaky ${PLURAL[w[1]]}.`:''}</small>`};
let open=null;
let arg='';function sheet(k,a){if(k&&!$('sheet').open)Snd.play('open',{v:.28});open=k||open;if(k)arg=a||'';const d=$('sheet'),b=$('sheetIn');
  b.innerHTML=open==='story'?storyHTML(arg):say(open==='how'?`<h2>How to play</h2><div class="how">${steps3()}</div><div class="two three">${qt('learn','First point')}${qt('spins','Three spins')}<button class="quiet" data-open="tips">Tennis tips</button></div><button class="quiet" data-open="mix">Sound mixer<small>${Mixer.say()}</small></button>${cbBtn()}${narrow()?'':'<p class="note">Use the mouse the same way. Or press 1 to 6 to aim, the up and down arrows to flick, and the space bar to tap.</p>'}<p class="note odds">Odds are estimates from a simulation. Movement is tuned on serve results from <a href="https://doi.org/10.30827/ijrss.33238" target="_blank" rel="noopener">Wong and Shimada, 2023</a>.</p>`
  :open==='court'?`<h2>Pick a court</h2><div class="ven three">${Object.entries(Art.V).map(([k,v])=>`<button data-v="${k}" ${has(k)?'':'disabled'} aria-pressed="${st.ven===k}"><img src="img/${k}.jpg" alt="" width="300" height="200" decoding="async"><span>${v.short}</span><small>${has(k)?v.place:need2(k)?PAD+need2(k)+' stars':PAD+'Beat '+CREW[TOUR.find(s=>s.ven===k).id].name}</small></button>`).join('')}</div><p class="note">Your home court. Tour matches are played at your rival's place.</p>`
  :open==='name'?nameHTML():open==='swap'?swapHTML():open==='me'?meHTML():open==='all'?allHTML():open==='board'?boardHTML():open==='note'?noteHTML():open==='erase'?eraseHTML():open==='pause'?pauseHTML():open==='mix'?Mixer.html():open==='remind'?remindHTML():open==='tips'?tipsHTML(+arg||0):open==='tour'?tourHTML():open==='stop'?stopHTML(arg):open==='offer'?offerHTML(arg):open==='thanks'?thanksHTML():open==='drills'?drillsHTML():open==='cups'?cupsHTML():open==='cup'?cupHTML(arg):open==='duel'?duelHTML(arg):open==='quiz'?quizHTML():open==='level'?levelHTML()
  :open==='who'?`<h2>Pick a player</h2>${(c=>`<div class="now"><img src="img/p-${st.who}.png" alt="" width="150" height="170"><div><strong>${c.full}</strong><p>${c.line}</p>${best(c.r||st.ratings)}${tale(st.who,'who','txt')}</div></div>`)(CREW[st.who])}${st.who==='chip'?`<button class="quiet" data-open="style">Change strengths: ${styleName()}</button>`:''}
  <p class="sigl"><b style="--c:${SIG[st.who].trail}">${SIG[st.who].name}</b> Pick five great shots to charge it. It goes off by itself ${SIG[st.who].auto}.</p><div class="path four faces" style="grid-template-columns:repeat(3,minmax(0,1fr))">${ROSTER.map(k=>{const c=CREW[k],o=has(k);return`<button data-w="${k}" class="pw ${o?'':'off'}" ${o?'':'disabled'} aria-pressed="${st.who===k}" aria-label="${o?c.full:c.name+', locked'}"><img src="img/p-${k}.png" alt="" width="222" height="252" decoding="async"><span>${o?c.name:PAD+'Beat '+(NAMES[k])}</span></button>`}).join('')}</div><button class="go" data-done="1">Play as ${me()}</button>`
  :`<h2>Your style</h2><p class="lead">What Chip is good at in your matches.</p><div class="sty">${Object.keys(STYLES).map(s=>`<button data-s="${s}" aria-pressed="${eq(STYLES[s])}">${s}<small>${{'All-rounder':'No weak spots','Big server':'Huge serve, shaky backhand','Counterpuncher':'Steady from the back, great lobs','Net rusher':'Volleys and drop shots'}[s]}</small></button>`).join('')}</div><details ${tune?'open':''}><summary>Change single shots</summary>${SHOTS.map(([k,n])=>`<div class="rate"><b>${n}</b><span>${[1,2,3,4,5].map(i=>`<button data-r="${k}" data-n="${i}" class="${i<=st.ratings[k]?'f':''}" aria-label="${n}, ${i} of 5" aria-pressed="${st.ratings[k]===i}"></button>`).join('')}</span></div>`).join('')}</details>`);
  if(!d.open){d.showModal?.()??d.setAttribute('open','');ring0(d)}d.scrollTop=0;Mixer.show(open==='mix');if(halted())Snd.sleep(open!=='mix')}
// an iPhone would put a bright ring round the X, as if you had picked it. The sheet itself takes the focus instead
function ring0(d){if(d.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;d.focus({preventScroll:true})}
let tune=false;
const shut=()=>{const d=$('sheet');if(d.open)d.close?.()??d.removeAttribute('open')};
/* ---------- the court on the result screen shows that one shot ---------- */
function tapePaint(){
  const l=g.key?.l||g.log.at(-1),k=l.k,sv=k.why==='toss',Y=stand({...k,sty:''}),r=runner(k,k.T),e=r.e,b=sv?[k.you[0]+.45,12.2,1]:inBall(k,1),C=Art,from=[k.you[0],(sv?12:k.you[1])-.3],B=l.best,o=l.o,sm=!!g.key?.good||same(l),O=oddsOf(g.key);
  scene({opp:r.o,ball:b,you:{mo:World.still('you',[Y[0],Y[1]],plainOf(k),sv?null:-.3)},
    under(){if(Math.abs(e.v)>.3)C.chev(e.x,-e.y+.2,Math.sign(e.v),0,T);if(!sm&&!l.late)C.arrow(from,[o.tx,-o.ty],'#fff',4,true);C.arrow(from,sm?[o.tx,-o.ty]:[B.tx,-B.ty],'#e6f034',6)},
    over(){const T0=sm?o:B,q=C.P(T0.tx,-T0.ty);C.label(q[0],q[1]-12,(sm?'Yours':'Better')+(O?` ${sm&&O.a!=null?O.a:O.b}%`:''),'#10264a',18,'#e6f034');if(!sm&&!l.late){const w=C.P(o.tx,-o.ty),near=Math.abs(w[0]-q[0])<78&&Math.abs(w[1]-q[1])<32;C.label(w[0],w[1]+(near?28:-12),'Yours'+(O?.a!=null?` ${O.a}%`:''),'#fff',18,'rgba(13,24,54,.92)')}}});
}
/* ---------- clicks ---------- */
const act=a=>{shut();
  if(['replay','clip','rbest','rlast'].includes(a))return a==='clip'?Rep.save():Rep.play(a==='rbest'?'best':a==='rlast'?'last':Rep.on?'same':'last');if(a==='rdone')return Rep.stop();Rep.stop();
  if(a==='learn')newMatch('lesson');else if(['daily','train','spins'].includes(a))newMatch(a);else if(a==='again')newMatch('duel',match.duel);else if(a==='resume')newMatch('set',st.live);
  else if(a==='next')set()?startPoint(match.n):match.pt<4?startPoint(match.pt+1):finishMatch();
  else if(a==='take'){guest=null;st.who=match.unlock[2];save();const q=nextUp();q.id?stop(q.id):newMatch('set',st.live)}
  else if(a==='tape'){g.tape=!g.tape;side();bug();ui()}
  else if(a==='home')home()};
const stop=(id,h)=>{shut();newMatch('set',{riv:id,...(h?{stop:false,host:1}:{})})};
// the same tiebreak for a friend: a code they can type in, and a link that carries it
function share(b){const m=match,td=today(),d=m?.fin&&tie()?{seed:m.seed,riv:m.riv,fin:m.fin,score:m.score,lvl:m.lvl,foe:m.foe}:!m&&td?{seed:DAY,riv:td.riv,fin:td.fin,score:td.score,lvl:td.lvl||2,foe:td.foe}:null;let t;
  const sqs=m?.av?.length?squares(m.av)+'\n':'';if(d){const c=Duel.code(d),w=d.fin[0]>d.fin[1];t=`Swing Theory Tennis: I ${w?'beat':'lost to'} ${CREW[d.riv].name} ${w?sc(d.fin):`${d.fin[1]}-${d.fin[0]}`} in the tiebreak, shot score ${d.score}.\n${sqs}Same rival, same bounces, your turn.\nCode ${c}\n${LINK}#${c}`}
  else{const w=m.games[0]>m.games[1];t=`Swing Theory Tennis: I ${w?'beat':'lost to'} ${CREW[m.riv].name} ${w?sc(m.games):sc([...m.games].reverse())} at ${Art.v.name}${m.stop?` (${LEVEL[m.lvl]})`:''}.\n${LINK}`}
  m?shareCard(b,'match',t):tell(b,t)}
function tell(b,t){
  const old=b.innerHTML,done=x=>{b.textContent=x;setTimeout(()=>{if(b.isConnected)b.innerHTML=old},1800)},copy=()=>navigator.clipboard?.writeText(t).then(()=>done('Copied. Paste it to a friend'),()=>{arg=t;done("Couldn't copy");showText(t)});
  if(window.Native?.share)Native.share(t).catch(()=>{});else if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:t}).catch(e=>{if(e?.name!=='AbortError')copy()});else copy()}
// your own link. It carries your name and number, so opening it on any phone brings your game back
const myLink=()=>`${LINK}#me=${Folks.me.id}`;
function sendMine(b){const t=`My Swing Theory Tennis game. Keep this link to yourself, it opens my progress.\n${myLink()}`,old=b.innerHTML,done=x=>{b.textContent=x;setTimeout(()=>{if(b.isConnected)b.innerHTML=old},2200)},copy=()=>navigator.clipboard?.writeText(t).then(()=>done('Copied. Paste it in a text to yourself'),()=>showText(t))??showText(t);
  if(window.Native?.share)Native.share(t).catch(()=>{});else if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:t}).catch(e=>{if(e?.name!=='AbortError')copy()});else copy()}
const numbered=()=>Folks.site&&!!Folks.me?.no,forgets=()=>!Box.ok&&numbered()?`<button class="quiet" data-a="mine">Text myself my link<small>This phone isn't saving your game. The link brings it back.</small></button>`:'';
// somebody opened their own link
const ticket=()=>{try{const m=/^me=(.{1,60})-(\d{4,5})$/.exec(decodeURIComponent(location.hash.slice(1)));return m&&{id:m[1]+'-'+m[2],name:m[1],no:m[2]}}catch{return null}};
const tidy=()=>{if(Box.ok)history.replaceState(null,'',location.pathname+location.search)};      // on a phone that forgets, the link stays put so a reload still works
async function walkIn(q){if(Folks.me?.id===q.id)return tidy();try{const r=await Folks.back(q.name,q.no);become(r.save);st.anon=0;save();tidy();shut();if(g.phase==='home')side();return true}catch(x){said=x?.status===404?'That link didn\'t match a saved game. Type your name instead.':x?.error||'That didn\'t work. Try the link again.';found=null;typed='';isNew=false;sheet('name')}}
const swapHTML=()=>{const q=ticket();return q?`<h2>Open ${esc(q.name[0].toUpperCase()+q.name.slice(1))}'s game?</h2><p class="lead">This link belongs to player ${esc(q.no)}. You're playing as ${esc(Folks.me?.name||'')}, and your own progress stays saved.</p><button class="go" data-n="walk">Yes, that's me</button><button class="quiet" data-n="stay">Stay as ${esc(Folks.me?.name||'')}</button>`:nameHTML()};
function showText(t){const d=$('sheet');$('sheetIn').innerHTML=`<h2>Copy this</h2><textarea class="out" readonly rows="5">${esc(t)}</textarea><button class="go" data-done="1">Done</button>`;if(!d.open)d.showModal?.();const x=d.querySelector('textarea');x.focus();x.select()}
$('side').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.shop)return shopDo(d.shop,b);if(d.q!=null)return void levelTap(d);if(modeTap(d,b))return;if(d.cb){recolor();side()}else if(d.feel){match.rec.feel=+d.feel;Folks.log(match.rec);b.parentElement.innerHTML=d.feel==='2'?'<b role="status">Thanks. That helps us tune it.</b>':`<b role="status">Thanks. Want ${d.feel==='1'?'tougher':'easier'} rivals?</b><button data-open="level">Change level</button>`}
  else if(d.open==='quiz')startQuiz();else if(d.open){lvSel=lvHold=null;sheet(d.open,d.arg)}else if(d.play)stop(d.play);else if(d.host)stop(d.host,true);
  else if(d.a==='share')share(b);else if(d.a==='mine')sendMine(b);
  else if(d.a)act(d.a);
});
$('sheet').addEventListener('click',e=>{const tk=e.target.closest('a[data-tick]');if(tk)return Folks.tick?.(tk.dataset.tick);const b=e.target.closest('button'),d=b?.dataset;if(e.target===$('sheet')||b?.id==='shut')return shut();if(!b)return;
  if(d.done)lvSel=lvHold=null;if((open==='quiz'||open==='level')&&levelTap(d))return;if(d.open==='quiz'){Snd.tick();return startQuiz()}if(d.open==='level')lvSel=lvHold=null;
  if(d.z){if(d.z==='home'){shut();return home()}d.z==='music'?st.music=!st.music:st.mute=!st.mute;muteUI();save();sheet('pause');return $('sheet').querySelector(`[data-z=${d.z}]`)?.focus()}
  if(d.n&&!d.r)return folksDo(d.n,b);if(d.shop)return shopDo(d.shop,b);if(modeTap(d,b))return;if(d.done)said='';
  if(d.stop)sheet('stop',d.stop);else if(d.play)stop(d.play);else if(d.host)stop(d.host,true);else if(d.duel){st.duel=null;save();const q=Duel.read(d.duel);shut();newMatch('duel',q)}else if(d.code){const c=$('code').value.trim();if(Duel.read(c))sheet('duel',c);else{$('codeMsg').textContent=c?'That code didn\'t work. Check it and try again.':'Type the code from your friend\'s message.';$('code').focus()}}
  else if(d.v){venue(d.v);shut();side()}
  else if(d.w){guest=null;st.who=d.w;save();dress();side();sheet('who')}else if(d.done)shut()
  else if(d.open)sheet(d.open,d.arg)
  else if(d.s){Object.assign(st.ratings,STYLES[d.s]);save();tune=false;shut();side()}
  else if(d.cb){recolor();sheet()}
  else if(d.r){st.ratings[d.r]=+d.n;tune=true;save();sheet();$('sheet').querySelector(`[data-r=${d.r}][data-n="${d.n}"]`).focus({preventScroll:true});if(g.phase==='home')side()}
  else if(d.a)act(d.a)});
$('repB').addEventListener('click',e=>{const b=e.target.closest('button');if(b){Snd.wake();act(b.dataset.a)}});
$('whoami').onclick=()=>{Snd.wake();said='';crowd=null;found=null;isNew=false;typed='';sheet(Folks.me?'me':'name');if(!Folks.me)$('nm').focus()};
$('ranks').onclick=()=>{Snd.wake();ladder={};Folks.flush();sheet('board','day')};
$('home').onclick=()=>{Snd.wake();home()};$('help').onclick=()=>sheet('how');
// the court is the one big download. The home screen works without it, and a match asked for early starts the moment it's in
let want=null,tries=0;
let tipT=0;const tipOn=()=>{const L=Talk.TIPS.filter(q=>q[0]!=='toss'),q=L[Math.floor(Math.random()*L.length)];$('tipL').innerHTML=hue(`<b>${esc(q[1])}</b> ${esc(q[2])}`)};
const wait=t=>{const e=$('load'),was=e.hidden;e.hidden=!t;e.querySelector('span').textContent=t||'';if(!t||no3d){clearInterval(tipT);tipT=0;$('tipL').textContent=''}else if(!tipT){tipOn();tipT=setInterval(tipOn,4500)}};
// some browsers have 3D switched off, and trying again won't change that
const flat=()=>{try{const c=document.createElement('canvas');return!(c.getContext('webgl2'))}catch{return true}};
let no3d=false;function broken(){Intro.ready();const no=no3d=flat();$('load').classList.toggle('stop',no);$('again').hidden=no;wait(no?'This browser can\'t show 3D. Try Safari or Chrome.':'The court didn\'t load.');want=null;$('poster').classList.remove('off')}
function load3(){
  $('again').hidden=true;const add=()=>new Promise((ok,no)=>{if(window.World)return ok();const s=document.createElement('script');s.src='world.js'+(tries++?'?'+tries:'');s.onload=ok;s.onerror=()=>no(Error('court download failed'));document.head.append(s)});
  add().then(()=>document.fonts?.load('400 40px "Passion One"').catch(()=>{})).then(()=>{dress();return World.start(Art,$('gl'),$('stage').clientWidth,cv.clientHeight,st.ven,HOMETIME)}).then(()=>{
    $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();lost=setTimeout(broken,2500)});$('gl').addEventListener('webglcontextrestored',()=>{clearTimeout(lost);$('again').hidden=true;wait('');$('poster').classList.add('off');World.revive()});
    ready3=Math.round(performance.now()/100)/10;Art.use3(World);sz='';resize();wait('');Snd.open();if(want){const m=want;want=null;m.mode?newMatch(m.mode,m.old):newMatch(m)}else Intro.then(hello);requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>Intro.ready())))}).catch(e=>{console.error(e);broken()})}
let lost;
$('again').onclick=()=>{if(P3())return location.reload();if(tries>1&&window.World)return location.reload();wait('Walking out onto court');load3()};
function venue(v){st.ven=v;save();Art.set(v);theme()}
function theme(){const v=Art.v,r=document.documentElement.style;r.setProperty('--wall',v.wall);r.setProperty('--court',{melb:'#1f66bd',paris:'#2f6b54',wimb:'#2f7d46',ny:'#2f5fc4',beach:'#0f7f93',lagoon:'#0f6f8a',roof:'#4a3fb8',neon:'#4a2ab0',cliff:'#2560b0',plaza:'#a8452c',bath:'#1f5f7a',river:'#5a4a8a'}[Art.id]);r.setProperty('--bold',{melb:'#d9531e',paris:'#c4511f',wimb:'#7a3f9d',ny:'#d9531e',beach:'#d9531e',lagoon:'#c4511f',roof:'#c42a78',neon:'#c42a8a',cliff:'#c4417f',plaza:'#23695a',bath:'#c0503a',river:'#d0427a'}[Art.id]);r.setProperty('--trim',v.trim);$('stage').style.background=v.sur}
const icon=(id,on,off,isOff,t)=>{$(id).innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${isOff?off:on}</svg>`;$(id).setAttribute('aria-label',`Turn ${t} ${isOff?'on':'off'}`);$(id).setAttribute('aria-pressed',!isOff)};
const SPK='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>',NOTE='<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="16.500" cy="16" r="2.500" fill="currentColor"/>';
const muteUI=()=>{icon('mute',SPK+'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',SPK+'<path d="m16 9.5 5 5m0-5-5 5"/>',st.mute,'sounds');icon('music',NOTE,NOTE+'<path d="M3 3l18 18"/>',!st.music,'music');Snd.mixer(st.mix||{});Snd.set(!st.mute);Snd.music(st.music)};
$('mute').onclick=()=>{st.mute=!st.mute;Snd.wake();muteUI();if(!st.mute)Snd.play('on',{v:.4});save()};$('music').onclick=()=>{st.music=!st.music;Snd.wake();Snd.play(st.music?'on':'off',{v:.4});muteUI();save()};
addEventListener('pointerdown',()=>{if(!halted())Snd.wake()},{passive:true});
// a phone only lets sound start as the finger lifts. That matters when the first point started by itself and nobody has tapped a button yet
for(const e of['pointerup','touchend'])addEventListener(e,()=>{if(match&&!halted()&&Snd.dozing)Snd.wake()},{passive:true,capture:true});
// a soft tap under every menu button. The sound and music buttons have their own
addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled&&!['mute','music','sig'].includes(b.id)&&!b.closest('#pvl'))Snd.play('tap',{v:.15})},true);document.addEventListener('visibilitychange',()=>Snd.sleep(document.hidden||halted()&&open!=='mix'));
const pauseHTML=()=>`<h2>Paused</h2><p class="lead">${set()?liveBy(match):where()}. ${said||(tie()?'The clock is stopped too.':'Take your time.')}</p><button class="go" data-done="1">Keep playing</button><div class="two"><button class="quiet" data-z="music">Music<small>${st.music?'On':'Off'}</small></button><button class="quiet" data-z="mute">Sounds<small>${st.mute?'Off':'On'}</small></button></div><button class="quiet" data-open="mix">Sound mixer<small>${Mixer.say()}</small></button>${lesson()||!st.coached?'':`<button class="quiet" data-open="level">Change your level<small>${lvAt(st.elo.r)} now. Starts with your next match</small></button>`}<button class="quiet" data-z="home">Go home<small>${cup()?'Your place in the draw is saved':set()&&!tie()&&!esc_()?st.live?'Your match is saved':'No points to save yet':'This one starts over next time'}</small></button>`;
$('pause').onclick=()=>{if(resting())sheet('pause')};$('sheet').addEventListener('close',()=>{Mixer.show(false);Snd.play('close',{v:.24});Snd.sleep(document.hidden);if(match)Snd.wake()});
/*MODES*/
/*SHOP*/
/* ---------- start ---------- */
// everything fits one screen: the court takes whatever the panel below it leaves
const need=()=>{const a=$('side'),h=a.style.flex;a.style.flex='none';const n=a.offsetHeight;a.style.flex=h;return n};
let sz='';function resize(){
  const w=$('stage').clientWidth,ph=g.phase,live=!['home','final','result'].includes(ph),top=$('stage').getBoundingClientRect().top+scrollY,room=innerHeight-top;if(!w)return;
  const h=Math.round(LAB?Lab.h(w,room):narrow()?live?clamp(room-(helped()||drill()?100:50)-(parseFloat(getComputedStyle($('row')).paddingBottom)||0),260,w*1.75):clamp(room-need(),Math.min(186,room*.4),w*1.45):Math.min(w*.86,room-(live?(helped()||drill()?100:56):0)-20));
  const k=w+'x'+Math.max(186,h);if(k!==sz){sz=k;Art.fit(w,Math.max(186,h))}}
const ro=new ResizeObserver(()=>resize());ro.observe($('stage').parentElement);ro.observe($('side'));
let iw=innerWidth;addEventListener('resize',()=>{const n=innerWidth!==iw;iw=innerWidth;sz='';resize();if(n)side()});
function boot(){
  paint2();Art.init(cv);Art.set(st.ven,HOMETIME);resize();theme();muteUI();side();ui();hint('');
  // in the app nobody has to tap anything before there's sound. A browser won't allow that
  if(window.Native&&!LAB)Snd.wake();Intro.start(()=>st.mute||!st.music);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Intro.on)Intro.then(()=>{if(resting()&&!$('sheet').open)sheet('pause')})});
  requestAnimationFrame(frame);load3();
  if(LAB)return Lab.boot();shopOpen();
  {const q=Folks.site&&ticket();if(q&&Folks.me&&Folks.me.id!==q.id){Folks.sync();sheet('swap')}else if(q)walkIn(q).finally(()=>Folks.sync());else Folks.sync()}if(bell())ring();
  const m={learn:'lesson',daily:'daily',train:'train',spins:'spins'}[window.early];if(m&&!st.coached)newMatch(m);else wait('');
  {const c=location.hash.slice(1),pk=pickOf(c);if(pk){newMatch('drill',{id:pk.id,ball:pk.n});return}if(Duel.read(c)&&st.coached)sheet('duel',c);else if(Duel.read(c)){st.duel=c;save()}}
}
window.__roo={hello(){touched=false;hello()},Rep,Snd,thumb,near3,party,become,mapSee,mapA,talk,chart,labBall,call,hint,wait,resize,nudge,muteUI,save,feed,open:openBall,phase,get mv(){return g.mv},tick(d){DT=RT=d;T+=d;step(d)},P3,get g(){return g},get match(){return match},st,press,drag,release,swing,quick,target,aimAt,emoteFor,swDown,swUp,swMove,hisOwn,CREW,TOUR,Duel,ofDay,has,sigArm,mapOn,headed,sheet,startQuiz,setLevel,ASKS,playOn,PK,left,ui,newMatch,step,paint,startPoint,venue,home,result,choose,moving,Gate,owns,gated,suggest,nextUp,shopOpen,drillBall,judge,cupHTML,cupsHTML,bracket,enter,cardFile,shareCard,pickOf,playCup,setup,wk,power,side,setPoint,setScore,finishMatch};
boot();
})();
