/* ---------- the cast, the tour, signature shots and challenge codes ---------- */
const ROSTER=['chip','lobbo','nova','ace'];
// each rival hosts you at home, easiest first. Win there once and they join you, and their court opens
const TOUR=[
  {id:'lobbo',ven:'cliff',tag:'Lobs, slices and a loud shirt.'},
  {id:'nova',ven:'neon',tag:'Sharp angles. Leans early, on purpose.'},
  {id:'chip',ven:'beach',tag:'Follows everything to the net.'},
  {id:'ace',ven:'roof',tag:'Huge first strike. Loves the line.'}];
const BONUS=[[2,'melb'],[4,'paris'],[6,'wimb'],[8,'lagoon'],[10,'ny'],[12,'plaza']];      // more courts, for stars
const LEVEL=['','Friendly','Serious','Legend'];
// one showpiece each. It fills up when you pick good shots
const SIG={
  chip:{name:'Riptide',line:'Pulls them one way, leaves the other',when:'At the net',not:'Riptide works when you\'re coming in or at the net.',auto:'when you come in or get to the net',how:'Coming in, or at the net',trail:'#35e0ee',leave:o=>({v:Math.max(19,o.sp*1.25),top:40,side:120,clr:.10})},
  lobbo:{name:'Moonlobb',line:'Up past the moon, down on the line',when:'On defense',not:'Moonlobb works when you\'re defending.',auto:'when you\'re defending',how:'When you\'re defending',trail:'#ffd23f',leave:()=>({el:.92,top:210})},
  nova:{name:'The Encore',line:'You thought the show was over',when:'On a wide ball',not:'The Encore works when you\'re pulled wide.',auto:'when you\'re pulled wide',how:'When you\'re pulled wide',trail:'#ff5fb4',leave:o=>({v:o.sp*1.28,top:270,side:-150,clr:.16})},
  ace:{name:'Lift-Off',line:'Three, two, one',when:'On the attack',not:'Lift-Off works on an attacking ball from the back.',auto:'on an attacking ball',how:'On an attacking ball',trail:'#ff9a3c',leave:o=>({v:Math.min(52,o.sp*1.45),top:35,clr:.10})}};
// words about the other player change with who it is
const SHE={nova:1};
const NAMES={lobbo:'Lobbo',nova:'Nova',ace:'Ace',chip:'Chip'};
function about(t,riv,names){if(!t)return t||'';t=t.replace(/\{R\}/g,NAMES[riv]);
  if(SHE[riv]&&!names)t=t.replace(/\b(He|he|His|his|Him|him|Himself|himself)\b/g,w=>({He:'She',he:'she',His:'Her',his:'her',Him:'Her',him:'her',Himself:'Herself',himself:'herself'})[w]);return t}
// a challenge is the same tiebreak: same rival, same court, same bounces, plus the score to beat
const Duel={
  code(d){return`${d.seed.toString(36)}-${ROSTER.indexOf(d.riv)}${d.fin[0]}${d.fin[1]}${d.score.toString(36).padStart(2,'0')}${d.foe>=1525?'Z'+Math.round((d.foe-1510)/30).toString(36):d.foe>=745?String.fromCharCode(65+Math.round((d.foe-760)/30)):d.foe>=580?4+Math.round((d.foe-580)/30):d.lvl>=1&&d.lvl<=3?d.lvl:''}`.toUpperCase()},
  read(s){const m=/([0-9A-Z]{1,7})-([0-3])([0-5])([0-5])([0-9A-Z]{2})(Z[1-9A-Z]|[1-9A-Z])?\b/.exec(String(s||'').toUpperCase());if(!m)return null;const seed=parseInt(m[1],36),score=parseInt(m[5],36),fin=[+m[3],+m[4]];if(!(seed>0&&seed<1e8)||score>100||Math.max(...fin)!==5||fin[0]===fin[1])return null;const L=m[6]||'2',foe=L[1]?1510+30*parseInt(L[1],36):+L>3?580+30*(L-4):+L?TUNE.elo.foe[L]:760+30*(L.charCodeAt(0)-65);return{seed,riv:ROSTER[+m[2]],fin,score,foe,lvl:Math.max(1,Math.min(3,Math.round(Rate.at(foe))))}},
  // the last letter is how strong the rival was (Z and one more past 5.0), so your friend gets the same one. More points ahead wins. Level on that, the better shot picks win
  cmp(a,b){const d=q=>q.fin[0]-q.fin[1];return Math.sign(d(a)-d(b)||a.score-b.score)}};
// the rival of the day changes daily, and so does the light
const ofDay=day=>{const n=Math.floor(Date.UTC(Math.floor(day/1e4),Math.floor(day/100)%100-1,day%100)/864e5);return{riv:TOUR[n%4].id,time:['day','late','gold','dusk','day','night'][n%6]}};
const homeOf=id=>TOUR.find(s=>s.id===id).ven;
if(typeof module!=='undefined')module.exports={Duel,ofDay,about,TOUR};
