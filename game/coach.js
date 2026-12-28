// The coach. Reads the same situation the match engine does and says it in plain words.
const Coach=(()=>{
const LR=v=>v>0?'right':'left',pc=v=>Math.round(v*100)+'%',lastOf=k=>k.path.at(-1);
// five points, less help each time. help 2: stops the ball and shows the spot. 1: slows down and shades the area. 0: only speaks if you wait
const PLAN=[
  {title:'Go for green',stake:'Green is a great shot. Yellow is safe. Orange is risky. Red usually misses.',say:'I\'m your coach for these five. The colors on his side show how good each spot is.',help:2,want:['hunt'],spin:'top'},
  {title:'Serve where he isn\'t',stake:'He leans just before you hit.',say:'You serve. Watch him lean, then go the other way.',help:2,want:['T','wide']},
  {title:'Blue means defend',stake:'Stretched wide? Flick down. Slice floats, so you get time to recover.',say:'He\'s going to pull you wide. When the glow turns blue, flick down and slice it back deep.',help:2,spin:'slice',p:{role:'return',court:'deuce',n:2},force:{to:'wide',d:.76}},
  {title:'Gold means go',stake:'Rally with topspin until you get a short ball.',say:'Be patient. When the glow turns gold, hit a corner or an angle and swipe up.',help:1,want:['T','wide','set']},
  {title:'Your star shot',stake:'Great shots fill the star. Five of them, and it\'s ready.',say:'See the star fill up? In a match, great shots do that. Get this ball back and I\'ll show you what it\'s for.',help:0,star:1,p:{role:'return',court:'deuce',n:4},force:{to:'body',type:'hold',d:.15}}];
const side=b=>b.tx<-1?-1:b.tx>1?1:0;
// where to hit it and why
function tip(k,b){
  const[,ox,v,oy]=lastOf(k),s=side(b),av=Math.abs(v),d=LR(v),to=s?`to the ${LR(s)}`:'down the middle';
  if(k.why==='toss'){
    const w=k.court==='deuce'?-1:1,at={wide:'out wide',T:'down the middle line',body:'right at his body'}[b.to]||'in the box',lean=k.move==='wide'||k.move==='T'?k.move:null,away=lean&&b.to!==lean;
    const why=lean==='wide'?'He\'s leaning out wide':lean==='T'?'He\'s leaning to the middle':k.move==='deep'?'He backed way up':k.move==='step'?'He\'s creeping in to attack':'He isn\'t giving anything away';
    return{s,text:`${k.no===2?'Second serve. ':''}${why}${away||k.move==='deep'&&b.to==='wide'?', so serve ':'. Serve '}${at}. ${{top:'Flick up to kick it.',slice:'Flick down to slice it.',power:'Tap twice to hit it hard.'}[b.spin]||'Tap to hit it flat.'}`}}
  const behind=s&&av>.35&&s===-Math.sign(v),ahead=s&&av>.35&&s===Math.sign(v);
  if(k.smash)return{s,text:av>1.5&&behind?`Short lob! He's running ${d}, so tap twice and smash it behind him.`:`Short lob! Tap twice to smash it ${to}${s?', away from him':''}.`};
  if(b.kind==='drop'&&k.his==='drop')return{s,text:'He dropped it and stayed back. Drop it right back: press up by the net and flick down.'};
  if(b.kind==='drop')return{s,text:`He's way back. Press the front of his court ${s?`on the ${LR(s)} `:''}and flick down for a drop shot.`};
  if(k.volley)return{s,text:!s?'You\'re at the net. Punch it deep down the middle.':behind&&av>1.5?`He's running ${d} and can't stop. Volley behind him, ${to}.`:`You're at the net. The open side is ${to.replace('to the','on the')}.`};
  if(k.lobbed)return{s,text:`He lobbed you. Get back and hit it deep ${to}. You don't need a winner here.`};
  if(oy<8)return{s,text:b.kind==='lob'?'He\'s at the net. Aim deep, right over his head, for a lob.':b.kind==='feet'?'He\'s at the net. Drop it low at his feet.':`He's at the net. Pass him ${to.replace('to the','on the')}.`};
  if(k.ph==='def')return{s,text:b.spin==='slice'?`You're stretched, so slice it. Flick down, deep ${to}. That buys you time.`:`You're stretched. Just get it back deep ${to}, well inside the lines.`};
  if(k.ph==='att'&&k.you[1]<11.3)return{s,text:s?`Short ball! ${av>1.5&&s===-Math.sign(v)?`He's running ${d}, so hit it behind him, ${to}.`:b.ty<7?`Go for the angle ${to}.`:`Step in and hit the corner ${to}.`}`:'Short ball! Hit it hard and deep, then come in.'};
  const short=b.ty<7&&s?'short and wide ':'deep ';
  if(av>2.4)return{s,text:behind?`He's sprinting ${d} and can't stop. Hit it behind him, ${to}.`:ahead?`He's running ${d}, but he won't get there. Hit it ${to}.`:'He\'s sprinting across. Go deep down the middle and make him stop and turn.'};
  if(av>.35){
    if(behind)return{s,text:`He's sliding ${d}. Go the other way, ${short}${to}.`};
    if(ahead)return{s,text:ox*v<0?`He's slow getting back. The ${LR(s)} side is still open.`:`He's drifting ${d}, but there's still room ${to.replace('to the','on the')}.`};
    return{s,text:'He can cover both sides. Go deep down the middle and wait for a better ball.'}}
  if(s&&ox*s<-1.4)return{s,text:`He's stuck on the ${LR(ox)}. The ${LR(s)} side is wide open.`};
  return{s,text:s?`He's set, so be patient. Go ${short}${to}, a step inside the line.`:'He\'s set, so be patient. Go deep down the middle.'};
}
const FL={top:'flick up for topspin',slice:'flick down for slice',flat:'let go for a flat shot',power:'tap twice for power'},FK={top:'flick up to kick it',slice:'flick down to slice it',flat:'let go to hit it flat',power:'tap to serve it hard'};
// what to do with the finger that's already down
function how(k,spin,y){
  const t=(k.why==='toss'?FK:k.volley||k.smash?{...FL,flat:'let go to punch it',power:k.smash?'tap twice to smash it':'tap twice to put it away'}:y<4.7&&spin==='slice'?{slice:'flick down for a drop shot'}:FL)[spin]||FL[spin];return`Now ${t}. {Y} does the rest.`;
}
// one or two short sentences while your shot is in the air
function after(l){
  const{k,o,best:b}=l,gap=b.win-o.win,[,,v]=lastOf(k),s=side(b),os=side(o);
  let c;if(l.late)return'You waited too long. Pick your spot as soon as he hits it.';if(gap<.025)c='That was the best shot.';else if(gap<.06)c='Good choice.';
  else if(b.pin-o.pin>.12)c=`That spot only goes in ${pc(o.pin)} of the time, so aim further inside.`;
  else if(k.why!=='toss'&&os&&Math.abs(v)>1.6&&os===Math.sign(v)&&s!==os)c='He was already running that way.';
  else c=s&&s!==os?`The ${LR(s)} side was more open.`:!s&&os?'Down the middle was safer there.':`${b.ty>o.ty+1.2?'Deeper':'A different spin'} would have been better.`;
  return c;
}
// where to go next and why, before he hits
function move(k,he){
  if(k.volley||k.smash)return'Swipe left or right to cover a side, or down if you smell a lob.';
  if(he.weak)return'That came out short. Get ready, he\'ll attack it.';
  if(k.ph==='def')return he.ph==='att'?'He\'s going to attack. {Y} is getting back.':'That bought you time. {Y} is getting back to the middle.';
  if(he.ph==='def'||he.c<.3)return'He\'s stretched, so he can\'t do much. Swipe up and come in.';
  return'{Y} covers the middle. If you think you know where he\'s going, swipe that way.';
}
// why the best shot was the best shot, told afterwards
function because(k,b){
  const[,ox,v,oy]=lastOf(k),s=side(b),av=Math.abs(v),d=LR(v),S=s?LR(s):'';
  if(k.why==='toss')return{wide:'He leaned out wide, so the middle was open.',T:'He leaned to the middle, so out wide was open.',deep:'He backed up, so out wide was open.',step:'He crept in, so it had to go away from his swing.'}[k.move]||'He didn\'t lean, so a safe spot was the right play.';
  if(k.smash)return'It was a short lob, so the play was to put it away from him.';
  if(b.kind==='drop')return k.his==='drop'?'He dropped it and stayed back, so dropping it right back was the play.':oy>=TUNE.deep.at-.4?'He was pushed deep, so the front of the court was open.':'You were close to the net and he wasn\'t, so a drop shot was the play.';
  if(oy<8)return b.kind==='lob'?'He was at the net, so over his head was open.':b.kind==='feet'?'He was at the net, so low at his feet was the play.':s?`He was at the net, and the ${S} side was open.`:'He was at the net, so hard at his body was the play.';
  if(k.ph==='def')return b.spin==='slice'?'You were stretched, so a deep slice was the play. It buys time to get back.':'You were stretched, so deep and safe was the play.';
  if(k.ph==='att'&&k.you[1]<11.3&&s)return`It was a short ball, so it was time to attack the ${S} side.`;
  const behind=s&&av>.35&&s===-Math.sign(v),ahead=s&&av>.35&&s===Math.sign(v);
  if(av>2.4)return behind?`He was sprinting ${d} and couldn't stop, so behind him was open.`:ahead?`He was running ${d}, but he was too far away to get there.`:'He was sprinting across, so deep down the middle makes him stop and turn.';
  if(k.volley)return s?`The ${S} side was open.`:'With you at the net, deep down the middle was plenty.';
  if(av>.35)return behind?`He was sliding ${d}, so the ${S} side was open.`:ahead?`He was slow getting back, so the ${S} side was still open.`:'He had both sides covered, so deep down the middle was the play.';
  return s?`He was set in the middle, so deep to the ${S}, a step inside the line, was the play.`:'He was set, so deep down the middle was the play.';
}
const nth=(l,i)=>l.k.why==='toss'?(l.k.no===1?'first serve':'second serve'):l.k.why==='serve'?'return':l.k.smash?'smash':l.k.volley?'volley':['first','second','third','fourth','fifth','sixth','seventh','eighth'][i]?`${['first','second','third','fourth','fifth','sixth','seventh','eighth'][i]} shot`:'last shot';
// picks the one shot to show after a point: something you nailed if you won, the one to change if you didn't
function key(log,won){
  const A=log.map((l,i)=>{const gap=l.late?.4:Math.max(0,l.best.win-l.o.win);return{l,i,gap,cost:gap,shine:l.late?-1:-gap*6+l.o.win*.5+i*.03}}),worst=A.reduce((a,b)=>b.cost>a.cost?b:a),nice=A.filter(a=>a.gap<.03),best=nice.length?nice.reduce((a,b)=>b.shine>a.shine?b:a):null;
  if(best&&(won||worst.cost<.05)){const l=best.l;return{l,good:true,title:'Perfect shot',shot:`Your ${nth(l,best.i)}.`,text:because(l.k,l.best)+(won?'':' You did your part. He came up with a great one.')}}
  const{l,i,gap}=worst,o=l.o,b=l.best,q={l,good:false,title:'Could be better',shot:`Your ${nth(l,i)}.`};
  if(l.late)return{...q,text:'You waited too long to pick. You can aim as soon as he hits it.'};
  if(b.pin-o.pin>.12)return{...q,text:`That spot only goes in ${pc(o.pin)} of the time. Aim a step further inside the lines.`};
  if(side(b)===side(o)&&l.k.why!=='toss'&&b.kind!=='drop')return{...q,text:b.ty>o.ty+1?'Right side, but it landed short. Aim deeper.':b.ty<o.ty-1?'Right side, but a shorter angle pulls him off the court.':`Right side. ${{slice:'A flick down for slice',top:'A flick up for topspin',flat:'A tap for flat',power:'A double tap for power'}[b.spin]} was a little better there.`};
  return{...q,text:because(l.k,b)};
}
// a start to each point that suits what it teaches
function seeds(M,ratings,from){return PLAN.map((p,i)=>{if(p.p)return from+i;for(let s=from+i*977;s<from+i*977+900;s++)if(p.want.includes(M.start(s,i,ratings).move))return s;return from+i})}
return{PLAN,tip,move,how,after,key,because,seeds,side};
})();
if(typeof module!=='undefined')module.exports=Coach;
