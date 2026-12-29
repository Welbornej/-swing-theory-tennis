/* ---------- your level: a short quiz before the first match, and a page where you can change it anytime. build.py drops this inside game.js ----------
   The number itself is st.elo.r, and it still moves after every point. Choosing sets where it starts, and how strong your rivals start (Elo.foe). st.lv remembers the choice */
const LVLS=[['New to tennis','You\'re learning the basics, and most rallies are short.'],['Slow and friendly','You can keep a slow rally going. Now you\'re working on where the ball goes.'],['Steady','Medium-paced balls come back most of the time. Depth and direction come and go.'],['Picking your spots','You choose a side and hit it. Depth is the next step.'],['Deep and wide','You can go deep or wide off both sides, and you know when to come in.'],['Playing with a plan','You mix pace and spin, and you know what you want to do with each ball.'],['Finishing points','You see it coming and put short balls away. Angles, lobs and drop shots included.']];
const PK=TUNE.elo.pick,lvAt=r=>club(r).at,lvNow=()=>{const a=+lvAt(st.elo.r);return PK.findIndex(r=>+lvAt(r)===a)};
function setLevel(i,how){
  const r=PK[i],was=st.elo.r,n=st.elo.n|0;st.lv={r,at:Date.now(),n,how,...(n&&was-r>60?{low:1}:{})};st.elo={r,f:.5,n};st.hot=0;st.lvS=0;
  // an unfinished match picks up against somebody at the new level. One that's still on court finishes as it started
  if(!match){if(st.live){delete st.live.foe;delete st.live.sz}if(st.cup?.live){delete st.cup.live.foe;delete st.cup.live.sz}}
  save()}
// new here, nothing played yet: the quiz comes before the first match
const unplaced=()=>st.coached&&!st.lv&&!st.lvS&&!((st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0))&&!st.daily&&!total();
/* ---------- the quiz ----------
   Three questions, and two for somebody who has never played. Two about your tennis and one about what you'd do on court, because this game is about picking shots.
   v: steps up from 2.0, half a level each. The last one adds to that or takes a little away */
const QZ=[
  {id:'play',q:'How much tennis have you played?',a:[['None, or just a few times',0],['Now and then, for fun',.8],['Most weeks',2.5],['Leagues or tournaments',4]]},
  {id:'pace',q:'How does a rally usually go for you?',a:[['It\'s over after a shot or two',0],['Slow, a handful of shots each',1],['Medium pace, and I keep it going',3],['Hard and deep, and I change the spin',5]]},
  {id:'deep',q:'Your rival is way back behind the baseline. What do you hit?',a:[['A drop shot',.5],['Hard, right at them',-.4],['A high lob',-.4],['Not sure',-.3]]}];
let qz=null,lvSel=null;
const qList=()=>QZ.filter(q=>qz.a.play!==0||q.id!=='pace');      // never played? Then there's nothing to ask about your rallies
// 0 is level 2.0, 6 is 5.0. Never played: 2.5 at most, however well the rest goes
function placeOf(a){const v=id=>{const q=QZ.find(q=>q.id===id),i=a[id];return i==null?0:q.a[i][1]},real=(.9*v('play')+1.5*v('pace'))/2.4;return clamp(Math.round(real+v('deep')),0,6)}
const startQuiz=()=>{qz={i:0,a:{}};lvSel=null;sheet('quiz')};
function quizHTML(){if(!qz)qz={i:0,a:{}};const L=qList(),q=L[qz.i];if(!q)return placedHTML();
  return`<p class="sub">Question ${qz.i+1} of ${L.length}</p><h2 class="ask">${q.q}</h2><div class="sty ans">${q.a.map(([t],i)=>`<button data-q="${i}" aria-pressed="${qz.a[q.id]===i}">${t}</button>`).join('')}</div>${qz.i?'<button class="quiet" data-q="back">Back</button>':`<div class="two"><button class="quiet" data-q="know">I know my level</button>${unplaced()?'<button class="quiet" data-q="skip">Skip this</button>':'<button class="quiet" data-done="1">Not now</button>'}</div>`}`}
function placedHTML(){const i=qz.at??=placeOf(qz.a),r=PK[i],l=lvAt(r),first=unplaced();
  return`<p class="sub">Your level</p><h2>You're a ${l}</h2><p class="lead"><strong>${LVLS[i][0]}.</strong> ${LVLS[i][1]}</p>
  <button class="go" data-lvset="${i}" data-how="quiz">Play at ${l}<small>${first?'Then your first match':+lvAt(st.elo.r)===+l?'The level you\'re at now':`You're ${lvAt(st.elo.r)} now`}</small></button><div class="two"><button class="quiet" data-q="again">Start over</button><button class="quiet" data-q="know">Pick another</button></div><p class="note">Your level moves with every point you play.</p>`}
/* ---------- the setting ---------- */
function levelHTML(){const cur=lvNow(),i=lvSel??=qz?.at??(cur<0?6:cur),r=PK[i],l=lvAt(r),now=lvAt(st.elo.r),same=l===now,played=(st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0)>0,up=!same&&r>st.elo.r,sz=Math.round(M.sizeOf(r)*100);
  return`<h2>Your level</h2><div class="lvls" role="group" aria-label="Pick a level">${PK.map((v,j)=>`<button data-lv="${j}" aria-pressed="${j===i}"${lvAt(v)===now?' class="cur"':''}>${lvAt(v)}${lvAt(v)===now?'<small>Now</small>':''}</button>`).join('')}</div>
  <div class="lvl"><strong>${LVLS[i][0]}</strong><p>${LVLS[i][1]}</p>${sz<97?`<p class="vs1">Players are ${100-sz}% smaller here, so there's more court to cover.</p>`:''}</div>
  ${same?'<button class="go" data-done="1">Stay at '+now+'</button>':`<button class="go" data-lvset="${i}" data-how="pick">Play at ${l}<small>${unplaced()?'Then your first match':`You're ${now} now`}</small></button>`}<button class="quiet" data-open="quiz">Not sure? Take the quiz<small>Three quick questions</small></button>
  <p class="note">${+now>5?'You earned '+now+'. ':''}Levels above 5.0 have to be earned. Your stars, trophies and wins stay the same.${!same&&played&&Folks.site?` ${up?'Your spot on the Levels board comes':'Your results come'} back to the leaderboard${up?'':'s'} after about two matches.`:''}</p>`}
const lvRow=()=>`<button class="quiet" data-open="level">Change your level<small>You're ${lvAt(st.elo.r)}. Pick another or take the quiz</small></button>`;
// everything tapped on those two pages
function levelTap(d){
  if(d.q!=null){if(d.q==='back'){qz.i=Math.max(0,qz.i-1);delete qz.at}else if(d.q==='again')qz={i:0,a:{}};else if(d.q==='know'){lvSel=qz?.at??null;sheet('level');return true}else if(d.q==='skip'){st.lvS=1;save();qz=null;onward();return true}
    else{const L=qList(),q=L[qz.i];qz.a[q.id]=+d.q;if(q.id==='play'&&+d.q===0)delete qz.a.pace;delete qz.at;qz.i++;Snd.tick()}
    sheet('quiz');return true}
  if(d.lv!=null){lvSel=+d.lv;Snd.tick();sheet('level');$('sheet').querySelector(`[data-lv="${d.lv}"]`)?.focus({preventScroll:true});return true}
  if(d.lvset!=null){const first=unplaced(),on=!!match&&!['home','final'].includes(g.phase);setLevel(+d.lvset,d.how==='quiz'?'quiz':'pick');qz=null;lvSel=null;Snd.go();
    if(on){said=`Level ${lvAt(st.elo.r)} starts with your next match.`;sheet('pause')}else if(first)onward();else{shut();side()}return true}
  return false}
// from the quiz straight into whatever comes next, which for somebody new is the first match
function onward(){shut();const q=suggest(),p=/data-play="(\w+)"/.exec(q.at)?.[1],a=/data-a="(\w+)"/.exec(q.at)?.[1];if(p)stop(p);else if(a)act(a);else side()}
