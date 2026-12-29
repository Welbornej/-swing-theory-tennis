/* ---------- tournaments. Three rounds, and one loss sends you home ----------
   The phone and the server both run this file, so they agree on who you play, how strong they are, and what counts.
   win is how often you'd be expected to take a point in each round at your own level. .60 is comfortable, .52 is a fight.
   Tiebreaks to 5 until the final of the bigger ones. Every cup changes one rule, and the rule is what you have to learn */
const Cups=(()=>{
const LIST=[
  {id:'sand',name:'Sandcastle Open',ven:'beach',time:'day',rule:'Three tiebreaks to 5',how:'No tricks. Win three in a row.',win:[.62,.59,.56],riv:['lobbo','nova','chip']},
  {id:'moon',name:'Moonlight Cup',ven:'lagoon',time:'night',rule:'Your star starts full',how:'You open every round with your star shot ready. So plan for it.',win:[.60,.57,.54],riv:['chip','lobbo','nova'],star:1},
  {id:'neon',name:'Neon Blackout',ven:'neon',time:'night',rule:'No colors on the court',how:'The map is off. Read them yourself and trust your eyes.',win:[.61,.58,.55],riv:['lobbo','ace','nova'],dark:1},
  {id:'roof',name:'Rooftop Comeback',ven:'roof',time:'dusk',rule:'You start 0-2 down',how:'Every round starts with you two points behind. Dig out.',win:[.64,.62,.60],riv:['nova','chip','ace'],down:2},
  {id:'grand',name:'The Grand Lobbo',ven:'plaza',time:'gold',rule:'Full matches',how:'First to 2 games in every round. He named it after himself.',win:[.57,.55,.53],riv:['chip','ace','lobbo'],full:1}];
// the weekend one moves around, and borrows a different rule each time
const WEEK=[['beach','day','No tricks',{}],['lagoon','night','Your star starts full',{star:1}],['roof','gold','No colors on the court',{dark:1}],['cliff','day','No tricks',{}],['neon','night','You start 0-2 down',{down:2}],['plaza','dusk','Your star starts full',{star:1}],['cliff','gold','No colors on the court',{dark:1}]];
const HOWS={'No tricks':'Three tiebreaks to 5. Same draw for everybody.','Your star starts full':'You open every round with your star shot ready.','No colors on the court':'The map is off. Trust your eyes.','You start 0-2 down':'Every round starts with you two points behind.'};
const DAY=864e5,num=(y,m,d)=>Math.floor(Date.UTC(y,m,d)/DAY),ofYmd=n=>num(Math.floor(n/1e4),Math.floor(n/100)%100-1,n%100);
// weekends run Friday to Sunday, by the calendar on your phone. n counts them from the first Friday of 1970
const week=ymd=>{const d=ofYmd(ymd)-1,n=Math.floor(d/7),in_=d-n*7;return{n,on:in_<3,left:in_<3?3-in_:0,wait:in_<3?0:7-in_}};     // Jan 2, 1970 was a Friday
const seedR=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const deal=(L,r)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
function weekend(n){const r=seedR(n*7717+11),W=WEEK[n%WEEK.length];return{id:'week',n,name:'Weekend Cup',ven:W[0],time:W[1],rule:W[2],how:HOWS[W[2]],win:W[3].down?[.64,.62,.60]:[.61,.58,.55],riv:deal(['lobbo','nova','chip','ace'],r).slice(0,3),seed:n*1009+7,...W[3]}}
const get=(id,n)=>id==='week'?weekend(n):LIST.find(c=>c.id===id);
// nobody plays themselves. If you're one of the rivals, whoever isn't in it takes their place
const foes=(c,me)=>{const spare=['chip','lobbo','nova','ace'].find(k=>k!==me&&!c.riv.includes(k));return c.riv.map(k=>k===me?spare||'lobbo':k)};
/* ---------- everybody else in the draw. They never get past the people you'll meet ---------- */
const CROWD=['Dropshot Dot','Moonball Marv','Baseline Bet','Count Slice','Tiebreak Tina','Gustaf Grunt','Sweatband Sam','Let-Cord Larry','Footfault Phil','Ziggy Kick','Two-Hand Hank','Ad-Out Audrey','Grip-Tape Greg','Sunscreen Sue','Doubles Dave','Overgrip Olga','Challenge Cal','Uncle Backspin'];
const SCORES=[[5,0],[5,1],[5,2],[5,3],[5,4],[5,2],[5,3]];
function draw(c,seed,me){
  const r=seedR(seed*31+5),N=deal(CROWD,r),F=foes(c,me),s=()=>SCORES[Math.floor(r()*SCORES.length)];
  // eight names. You and the first rival, then the second and third come through their own halves
  return{foes:F,first:[['you',F[0]],[F[1],N[0],s()],[F[2],N[1],s()],[N[2],N[3],r()<.5?s():[...s()].reverse()]],
    semi(){const a=this.first[3],w=a[2][0]>a[2][1]?a[0]:a[1];return[['you',F[1]],[F[2],w,s()]]}}}
const ROUND=['Quarterfinal','Semifinal','Final'];
// a rival's rating for a round, from your level. The same sum as the ratings use, turned around
const foe=(c,rd,r,n,E)=>{const p=c.win[Math.min(2,rd)];return Math.round(Math.max(580,Math.min(E.TOP,r-E.rookie(r,n)-1000*Math.log10(p/(1-p))))/10)*10};
return{LIST,ROUND,CROWD,week,weekend,get,foes,draw,foe}})();
if(typeof module!=='undefined')module.exports=Cups;
