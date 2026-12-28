/* ---------- the practice courts. Ten balls, one lesson ----------
   Each of the four coaches the thing they're best at. Every ball is a real one: it came up in a rally the engine played, and the answer was checked by playing it out hundreds of times (tools/drills.cjs).
   Three stars each. One: with the colors on. Two: colors off until you've hit. Three: colors off, tougher partner, less time */
const Drills=(()=>{
const mid=k=>k.why!=='toss'&&k.why!=='serve'&&!k.volley&&!k.smash&&!k.lobbed&&k.his!=='drop',at=k=>k.path[k.path.length-1];
const LIST=[
  {id:'volley',by:'chip',name:'Put it away',line:'You\'re at the net. End it.',ph:'net',keep:'At the net, hit to the side he just left. Tap twice when the ball sits up.',want:(k,b)=>(k.volley&&k.d<.62||k.smash)&&b.kind!=='drop'},
  {id:'pass',hard:1,by:'chip',name:'Pass or lob',line:'He\'s at the net. Go by him, or over him.',ph:'neu',keep:'When he crowds the net, go low at the open side or lob over his head.',want:k=>mid(k)&&at(k)[3]<8},
  {id:'short',by:'chip',name:'Short ball',line:'It landed short. Step in and take it.',ph:'att',keep:'A short ball is your chance. Hit a corner or an angle, then come in.',want:(k,b)=>mid(k)&&k.ph==='att'&&k.you[1]<11.2&&b.kind!=='drop'},
  {id:'def',hard:1,by:'lobbo',name:'Buy some time',line:'Stretched wide? Float it back deep.',ph:'def',keep:'In trouble, slice it deep. It floats, and you get back to the middle.',want:k=>mid(k)&&k.ph==='def'},
  {id:'calm',hard:1,by:'lobbo',name:'Stay patient',line:'Nothing is open, so don\'t force it.',ph:'neu',keep:'When he\'s set, go deep and wait. The chance comes later.',want:(k,b)=>mid(k)&&k.ph==='neu'&&Math.abs(at(k)[2])<.35&&Math.abs(at(k)[1])<1.4&&at(k)[3]>10&&b.ty>7.4},
  {id:'lob',by:'lobbo',name:'Moonball',line:'He sent it to the moon. Wait for it.',ph:'def',keep:'After a lob, just get it back deep. You don\'t need a winner.',want:k=>!!k.lobbed},
  {id:'behind',by:'nova',name:'Wrong foot',line:'He\'s sprinting. Go behind him.',ph:'neu',keep:'Somebody running flat out can\'t turn around. Hit where they came from.',want:(k,b)=>mid(k)&&k.ph!=='def'&&Math.abs(at(k)[2])>2.2&&Math.sign(b.tx)===-Math.sign(at(k)[2])&&Math.abs(b.tx)>1},
  {id:'open',hard:1,by:'nova',name:'Open court',line:'Find the empty side.',ph:'neu',keep:'Look at your rival, not the ball. The empty side is the shot.',want:(k,b)=>mid(k)&&k.ph!=='def'&&Math.abs(at(k)[1])>1.5&&Math.abs(at(k)[2])<1.5&&at(k)[3]>9&&b.tx*at(k)[1]<0&&Math.abs(b.tx)>1.2},
  {id:'angle',by:'nova',name:'Short angles',line:'Shorter and wider than you think.',ph:'att',keep:'A short angle pulls them off the court. Aim for the side line, not the back.',want:(k,b)=>mid(k)&&k.ph!=='def'&&b.ty<7.2&&Math.abs(b.tx)>2.5&&b.kind!=='drop'},
  {id:'serve',by:'ace',name:'Read and serve',line:'He leans just before you hit.',ph:'serve',keep:'Watch the lean, then serve the other way.',want:k=>k.why==='toss'&&k.no===1&&k.move!=='set'},
  {id:'ret',hard:1,by:'ace',name:'Big returns',line:'Big serve. Small swing.',ph:'neu',keep:'On the return, deep is enough. Get into the point first.',want:k=>k.why==='serve'},
  {id:'plus',by:'ace',name:'Serve plus one',line:'Two shots, one plan.',ph:'serve',keep:'A good serve gives you an easy next ball. Know where it\'s going before you serve.',len:2,want:k=>k.why==='toss'&&k.no===1&&(k.move==='wide'||k.move==='T')}];
const COACHES=[['chip','Net school'],['lobbo','Staying alive'],['nova','Reading the rival'],['ace','First strike']];
// the score you need for each star, out of 100
// some lessons are harder than others, so those ask for a little less (tools/drills.cjs has the numbers)
const PASS=[75,70,80],N=10,need=(d,l)=>PASS[l-1]-(d.hard?8:0);
// what each kind of ball should be practiced with, for the weak spot on your page
const FIX={def:'def',neu:'open',att:'short',net:'volley',serve:'serve'};
const get=id=>LIST.find(d=>d.id===id);
// plays the saved rally up to the ball that counts. If a phone's math comes out different, the ball is skipped
function build(M,e,R){const[s,r,c,n,sum,...mv]=e,P={role:r?'serve':'return',court:c?'ad':'deuce',n};let k=M.start(s,P,R);for(const[x,y,p]of mv){const o=M.aim(k,x/10,y/10,['top','slice','flat','power'][p]),z=M.play(k,o,{auto:1,e:0,raw:0,G:1,P:1,dir:1});if(!z.next)return null;k=z.next}return check(k)===sum?{...k,fly:null}:null}
const check=k=>Math.round(k.you[0]*10)*100+Math.round(at(k)[1]*10);
// finds one from scratch. Used to fill the list, and as a spare
function*find(M,d,R,seed,max=4000){
  const A=M.rng(seed),SP=['top','slice','flat','power'];
  for(let i=0;i<max;i++){const s=1+Math.floor(A()*9e6),r=d.want({why:'serve',path:[[0,0,0,12]],you:[0,12]},{tx:0,ty:0})?0:A()<.5?1:0,c=A()<.5?1:0,n=Math.floor(A()*40),mv=[];let k=M.start(s,{role:r?'serve':'return',court:c?'ad':'deuce',n},R),st=0;if(['serve','plus'].includes(d.id)&&!r)continue;
    while(st++<9){let b=null;if(d.want.length<2?d.want(k):d.want(k,{tx:9,ty:0})||mid(k)){b=M.best(k);if(d.want(k,b)){yield{k,b,e:[s,r,c,n,check(k),...mv]};break}}
      const L=(k.why==='toss'?M.options(k).map(o=>[Math.round(o.tx*10),Math.round(o.ty*10),SP.indexOf(o.spin)]):[0,1,2].map(j=>[Math.round((3.6-7.2*A())*10),Math.round((j===2?4.5+3*A():8+2.6*A())*10),j===2?0:A()<.6?0:1]));let q=L[0],w=-1;for(const m of L){const v=M.aim(k,m[0]/10,m[1]/10,SP[m[2]]).win+.12*A();if(v>w){w=v;q=m}}
      const z=M.play(k,M.aim(k,q[0]/10,q[1]/10,SP[q[2]]),{auto:1,e:0,raw:0,G:1,P:1,dir:1});if(!z.next||z.fault)break;mv.push(q);k=z.next}
    yield null}}
// 0 to 3 for one shot: red, orange, yellow, green
const tier=p=>p>=90?3:p>=45?2:p>=20?1:0,OK=60,SQ=['\u{1F7E5}','\u{1F7E7}','\u{1F7E8}','\u{1F7E9}'],WORD=[['Not there','#ff8a78'],['Risky','#ffb13d'],['Good','#ffe14a'],['Great!','#7dffb0']];
/* ---------- the escape room: matches that are nearly lost. Get out ---------- */
const ESC=[
  {id:'e1',riv:'lobbo',name:'Two match points',say:'3-4 in the tiebreak. He needs one.',pts:[3,4],win:.62},
  {id:'e2',riv:'nova',name:'The encore',say:'2-4 in the tiebreak. She\'s already waving.',pts:[2,4],win:.63},
  {id:'e3',riv:'chip',name:'Love-40',say:'You\'re serving at love-40. Hold.',pts:[0,3],game:1,win:.65},
  {id:'e4',riv:'ace',name:'A long way back',say:'A game down, 15-40. Win the match.',pts:[1,3],games:[0,1],win:.66},
  {id:'e5',riv:'lobbo',name:'The impossible one',say:'0-4 in the tiebreak. Five in a row, or it\'s over.',pts:[0,4],win:.66}];
return{LIST,COACHES,PASS,need,OK,N,FIX,get,build,find,check,tier,SQ,WORD,ESC,mid,BANK:/*BANK*/{}}})();
if(typeof module!=='undefined')module.exports=Drills;
