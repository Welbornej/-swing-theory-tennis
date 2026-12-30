/* ---------- your level: a short quiz before the first match, and a page where you can change it anytime. build.py drops this inside game.js ----------
   The number itself is st.elo.r, and it still moves after every point. Choosing sets where it starts, and how strong your rivals start (Elo.foe). st.lv remembers the choice */
const LVLS=[['New to tennis','You\'re learning the basics, and most rallies are short.'],['Slow and friendly','You can keep a slow rally going. Now you\'re working on where the ball goes.'],['Steady','Medium-paced balls come back most of the time. Depth and direction come and go.'],['Picking your spots','You choose a side and hit it. Depth is the next step.'],['Deep and wide','You can go deep or wide off both sides, and you know when to come in.'],['Playing with a plan','You mix pace and spin, and you know what you want to do with each ball.'],['Finishing points','You see it coming and put short balls away. Angles, lobs and drop shots included.'],['Big weapons','You can hit through people off both sides. The ball comes at you fast here.'],['Hard and deep','Every ball is heavy, and nobody gives you a free point.'],['Almost a pro','Big topspin, big serves, and one quick look before you have to choose.'],['Full speed','As fast as this game goes. Pick your spot in a blink and swing.']];
const PK=TUNE.elo.pick,lvAt=r=>club(r).at,lvNow=()=>{const a=+lvAt(st.elo.r);return PK.findIndex(r=>+lvAt(r)===a)};
// on hold, rivals and ball speed stay at the level you chose. Your own level still moves with how you play
const held=()=>!!st.lv?.hold,lvPlay=()=>held()?st.lv.r:st.elo.r,lvTie=()=>M.Elo.base(st.elo.r,st.lv),lvAtPlay=()=>held()?PK.indexOf(st.lv.r):lvNow();
function setLevel(i,how,hold){
  const r=PK[i],was=st.elo.r,n=st.elo.n|0;st.lv={r,at:Date.now(),n,how,...(hold?{hold:1}:{}),...(n&&was-r>60?{low:1}:{})};st.elo={r,f:.5,n};st.hot=0;st.lvS=0;
  // an unfinished match picks up against somebody at the new level. One that's still on court finishes as it started
  if(!midMatch()){if(st.live){delete st.live.foe;delete st.live.sz}if(st.cup?.live){delete st.cup.live.foe;delete st.cup.live.sz}}
  save()}
// new here, nothing played yet: the quiz comes before the first match
const unplaced=()=>st.coached&&!st.lv&&!st.lvS&&!((st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0))&&!st.daily&&!total();
/* ---------- the one question ----------
   Tap the line that sounds like you and the match starts. No result page, no second question. If it's off, the first two games fix it (Elo.settle).
   The number is the level it starts you at: steps up from 2.0, half a level each */
const ASKS=[['New to it','Never, or just a few times',0],['For fun','Now and then',1],['Most weeks','I can keep a rally going',3],['Leagues or tournaments','I play to win',5]];
let lvSel=null,lvHold=null;
const startQuiz=()=>{lvSel=lvHold=null;sheet('quiz')};
const quizHTML=()=>`<h2 class="ask">How much tennis do you play?</h2><p class="lead">${midMatch()?'It counts from your next match.':unplaced()?'Tap one and your first match starts.':'Tap one and you\'re playing.'}</p><div class="sty ans two2">${ASKS.map(([t,u],i)=>`<button data-q="${i}">${t}<small>${u}</small></button>`).join('')}</div><button class="quiet" data-q="know">I know my level</button>`;
// a match is going on right now, so a new level has to wait for the next one
const midMatch=()=>!!match&&!['home','final'].includes(g.phase)&&set()&&!match.over,midPlay=()=>midMatch()||!!match&&(drill()||train())&&!['home','final'].includes(g.phase);
/* ---------- the setting ---------- */
const MANY=['','one','two','three','four','five','six','seven','eight'];
function levelHTML(){const cur=lvAtPlay(),i=lvSel??=(cur<0?PK.length-1:cur),r=PK[i],l=lvAt(r),now=lvAt(st.elo.r),here=i===cur,hold=lvHold??(here?held():!unplaced()),same=here&&hold===held()&&!unplaced(),played=(st.agg?.m?.[0]|0)+(st.agg?.m?.[1]|0)>0,up=r>=st.elo.r,sz=Math.round(M.sizeOf(r)*100),wt=MANY[clamp(Math.round(M.Elo.wait({r})/16),1,8)];
  return`<h2>Your level</h2><div class="lvls" role="group" aria-label="Pick a level">${PK.map((v,j)=>`<button data-lv="${j}" aria-pressed="${j===i}"${lvAt(v)===now?' class="cur"':''}>${lvAt(v)}${lvAt(v)===now?'<small>Now</small>':''}</button>`).join('')}</div>
  <div class="lvl"><strong>${LVLS[i][0]}</strong><p>${LVLS[i][1]}</p>${sz<97?`<p class="vs1">The court plays ${Math.round(1e4/sz)-100}% bigger here, so there's more to cover.</p>`:''}</div>
  <button class="quiet" data-lvhold="1" aria-pressed="${hold}">Stay at ${l}: ${hold?'On':'Off'}<small>${hold?`Every match is ${l}, win or lose`:'Matches move up and down with how you play'}</small></button>
  ${same?`<button class="go" data-done="1">Keep playing at ${l}</button>`:`<button class="go" data-lvset="${i}" data-how="pick">Play at ${l}<small>${midPlay()?'From your next match':unplaced()?'Starts your first match':`You're ${now} now`}</small></button>`}${unplaced()?'':'<button class="quiet" data-open="quiz">Not sure? Answer one question</button>'}
  <p class="note">Your stars, trophies and wins stay the same.${!same&&played&&Folks.site?` ${up?'Your spot on the Levels board comes':'Your results come'} back to the leaderboard${up?'':'s'} after about ${wt} matches.`:''}</p>`}
const lvRow=()=>`<button class="quiet" data-open="level">Change your level<small>${held()?`Playing at ${lvAt(st.lv.r)}, win or lose`:`You're ${lvAt(st.elo.r)}. Tap to pick another`}</small></button>`;
// everything tapped on those two pages
function levelTap(d){
  if(d.q==='know'){lvSel=null;sheet('level');return true}
  if(d.q!=null){setLevel(ASKS[+d.q][2],'quiz');Snd.go();playOn();return true}
  if(d.lvhold){lvHold=$('sheet').querySelector('[data-lvhold]')?.getAttribute('aria-pressed')!=='true';Snd.tick();sheet('level');$('sheet').querySelector('[data-lvhold]')?.focus({preventScroll:true});return true}
  if(d.lv!=null){lvSel=+d.lv;lvHold=null;Snd.tick();sheet('level');$('sheet').querySelector(`[data-lv="${d.lv}"]`)?.focus({preventScroll:true});return true}
  if(d.lvset!=null){setLevel(+d.lvset,'pick',$('sheet').querySelector('[data-lvhold]')?.getAttribute('aria-pressed')==='true');lvSel=lvHold=null;Snd.go();playOn();return true}
  return false}
/* a level is picked, so play. Straight into the next match, with nothing in between. In the middle of a match or a drill that one goes on, and a line on the court says when the new level starts */
function playOn(){const mid=midPlay();shut();
  if(mid){side();ui();return call(`Level ${lvAtPlayR()}`,midMatch()?'It starts with your next match.':'It starts with the next one you play.')}
  const q=nextUp(),p=/data-play="(\w+)"/.exec(q.at)?.[1],a=/data-a="(\w+)"/.exec(q.at)?.[1];if(p)stop(p);else if(a)act(a);else home()}
const lvAtPlayR=()=>lvAt(lvPlay());
