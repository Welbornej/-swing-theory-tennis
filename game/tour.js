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
// where they came from. Kept out of about(), which would swap he for she whenever Nova is the rival
const STORY={
  chip:{type:'The Optimist',his:'his',text:['Chip was the lifeguard at the cove for ten summers, and he never waited to see if a swimmer was truly in trouble. He just went. By his own count he saved 212 people, and four of them needed it.','When the club next door was a player short for a charity match, he played tennis the same way. He ran at the net, got lobbed eleven times and came in a twelfth. That one he won. He says you can\'t help anybody from the baseline. The four still send him a card every Christmas, usually with sunscreen in it.']},
  lobbo:{type:'The Charmer',his:'his',text:['Lobbo waited tables at the island\'s only hotel for twenty-two years, one tray held high, never a spilled glass. Staff weren\'t allowed on the tennis court, so he played after midnight with the lights off. You can\'t see a fast ball in the dark. You can see a high one when it crosses the moon, so that\'s where he learned to put it.','At forty-five he bet the hotel\'s owner one set against the keys, and won it in front of the whole terrace. The court is open to everybody now, staff first. He still clears his own table. He\'d like it known that the hair was always this good.']},
  nova:{type:'The Performer',his:'her',text:['Nobody would book Nova, so she booked herself. She rented a dead arcade, hung every neon light by hand, and then read the lease, which said sporting use only. So she painted a tennis court on the dance floor and sang between points.','Eleven people came to opening night. Three of them were lost. She played it like a stadium. The speakers stood where most people aim, which is how she learned to hit around things. Today she owns the building, the songs and the noodle stand, and the line goes around the block. The lease hangs in the lobby. She calls it her first hit.']},
  ace:{type:'The Dreamer',his:'his',text:['Ace grew up so far north that the sun leaves in November. When he was seven he decided to go and get it. Rocket one reached the neighbor\'s sauna. Rocket twelve reached the neighbor.','He took up the serve to study launch angles, and it turned out to be the fastest in the country. These days he works on the roof, sixty floors up, where there\'s less to hit. He\'s on rocket sixty-two. He has a notebook with sixty-one failures in it and can tell you what each one taught him. Every February, when the sun comes back to his hometown, he calls his mother and they both say hello to it.']}};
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
