/* ---------- what gets said between points: real tips, real quotes from real players, and silly advice from ours ----------
   Every real quote here was checked against a published source. The last line of each is our own advice, never theirs. To drop them all, empty PROS */
const Talk=(()=>{
const PROS=[
  ['Pressure is a privilege.','Billie Jean King','big','On a big point, aim at the green and let him be the one who misses.'],
  ['Effortless is a myth.','Roger Federer, 2024','any','Get back into position after every shot. The easy balls come from that.'],
  ['Nobody beats Vitas Gerulaitis 17 times in a row.','Vitas Gerulaitis, 1980','lost','Change one thing. If he keeps beating you crosscourt, go behind him.'],
  ['I lost a tennis match. It was not a war. Nobody died.','Boris Becker, Wimbledon 1987','lost','Next game, play three safe yellows before you try anything clever.'],
  ['You cannot be serious.','John McEnroe, Wimbledon 1981','lost','Out balls come from aiming at the lines. Aim a step inside.'],
  ['I hate losing more than I love winning.','Jimmy Connors, 1975','any','So don\'t give points away. In trouble, slice it deep and make him hit one more.'],
  ['If you don\'t fight in a final, when do you fight?','Rafael Nadal','big','Flick up and go deep to his backhand side until a short ball comes.'],
  ['The moment of victory is much too short to live for that alone.','Martina Navratilova','won','Enjoy the good approach too. Deep to the open side, then swipe up.'],
  ['I hate to lose, but losing has brought me to here today.','Serena Williams, 2017','lost','Look at the shot above. Fix that one and leave the rest alone.'],
  ['Thank you to the people who didn\'t believe in me.','Coco Gauff, US Open 2023','won','Keep doing what won it. Don\'t get fancy while you\'re ahead.'],
  ['Always try to look like a winner, even if you are behind.','Arthur Ashe','lost','Take your time on the next serve, watch his lean, and go the other way.']];
// when: which part of the game it helps with
const TIPS=[
  ['neu','Crosscourt first','The net is six inches lower in the middle and the court is longer on the diagonal. More room, fewer misses.'],
  ['neu','Hold your direction','On a hard ball, send it back the way it came. Change direction when you have time.'],
  ['neu','Depth beats power','A ball near the baseline gives him nothing to attack. A fast one that lands short does.'],
  ['neu','Miss inside the lines','Aim a step in from the sideline. You still open the court, and you miss a lot less.'],
  ['att','Hit behind the runner','When he\'s sprinting, go back where he came from. Stopping and turning is the hard part.'],
  ['def','Buy time','Stretched wide? Slice it deep crosscourt. The slow ball gets you back in position.'],
  ['def','Survive first','You don\'t need a winner from the fence. Get one more ball deep and make him do it again.'],
  ['def','He\'s at the net','Go low at his feet. He has to hit up, and the next ball is yours.'],
  ['att','Short ball, big chance','Hit it deep to the open side, then follow it in. That\'s how most points are taken.'],
  ['att','Approach down the line','Coming in behind a straight ball leaves you less court to cover than a crosscourt one.'],
  ['att','Skip the drop shot','Off a short ball you\'re moving in, so he only has to flick it past you. Go deep.'],
  ['net','Follow your ball','At the net, move toward the side you hit to. It cuts off his best angle.'],
  ['toss','Serve plus one','Serve out wide, then hit the next ball into the space he left.'],
  ['toss','Kick the second one','Topspin on a second serve gives you room over the net and still jumps up at him.'],
  ['any','You can lose almost half','Roger Federer won nearly 80% of his singles matches with only 54% of the points. Forget the last one.'],
  ['any','Most points are short','At the 2015 Australian Open, 7 in 10 men\'s points ended within four shots. Start strong.']];
// ours are silly, but every one of them is good advice in this game
const OURS={
  chip:[['neu','Rally like you\'re waiting on a wave. Topspin deep, then ride the short one.'],['neu','Don\'t paddle at every ball. Yellow is fine. Wait for green.'],['def','Wiping out? Slice it deep crosscourt and paddle back to the middle.'],['att','Short ball? Surf\'s up. Go deep to the open side, then swipe up.'],['att','He\'s sprinting? Hit it behind him. Works on seagulls too.'],['net','Punch it to the empty side. Then act like you planned it.'],['net','Short lob coming down? Tap twice. That\'s not a ball, that\'s a pi\u00f1ata.'],['toss','He leans, you serve the other way. Rude, but legal.']],
  lobbo:[['neu','Flick up, aim deep, repeat. Even my hair respects patience.'],['neu','Aim a step inside the line. The line gets enough attention.'],['def','In trouble? Slice it slow and deep. It gives everyone time to admire you.'],['def','Running wide? Flick down, go crosscourt. Panic is so unflattering.'],['att','An easy ball is an invitation. Deep, open side, and walk in like you own the place.'],['net','He rushed the net? Go low at his feet. Nobody looks good down there.'],['net','If he has time to lob, swipe down and back up. Running backwards ruins hair.'],['toss','Second serve? Flick up. It kicks higher than my aunt at weddings.']],
  nova:[['neu','Crosscourt, crosscourt, then down the line. Verse, verse, key change.'],['neu','He\'s sprinting? Sing it straight back to where he came from.'],['def','Bad ball? Slow song. Slice it deep and catch your breath.'],['att','Gold under your feet? That\'s your solo. Open side, swipe up, take a bow.'],['att','Pull him wide first, then hit the open court. Never open with the hit single.'],['net','Front row rules: punch it to the empty seats.'],['toss','Serve wide, then hit the next one the other way. Two-part harmony.'],['toss','He leans before he moves. I watch the backup dancers. Same thing.']],
  ace:[['neu','I ran the numbers. Deep topspin wins. Fancy loses. I was hurt.'],['neu','Red means abort. Orange means ask yourself why.'],['def','When systems fail, slice deep. It buys time for repairs.'],['att','Only double tap when you\'re attacking. Full thrust from the parking lot ends badly.'],['att','Short ball: deep to the open side, then swipe up. That\'s the whole flight plan.'],['net','At the net, hit away from him. Basic collision avoidance.'],['toss','Serve wide, then hit the space he left. Stage one, stage two.'],['toss','Fast first serve, spinny second serve. Never launch without a backup.']]};
// before a match, every rival gives a little too much away
const BRAG={chip:'I follow every weak ball in. Please don\'t lob me. My neck is sunburnt.',lobbo:'Please don\'t move me wide and then come in. I would hate that. It works.',nova:'I lean one way and go the other. So wait for the arrow. Wait, did I say that out loud?',ace:'I start running early. Do not hit it behind me. This is not a hint.'};
const bag={};
// deals everything once before anything repeats
function deal(k,L){if(!L.length)return null;let b=bag[k];if(!b?.length){b=bag[k]=[...L.keys()];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}}return L[b.pop()]}
const tip=w=>{const q=deal('t'+w,TIPS.filter(t=>t[0]===w)),r=Math.random()<.75&&q?q:deal('tany',TIPS.filter(t=>t[0]==='any'));return r&&{tip:1,by:r[1],text:r[2]}};
const pro=m=>{const q=deal('p'+m,PROS.filter(p=>p[2]===m||p[2]==='any'));return q&&{text:q[0],by:q[1],go:q[3]}};
const ours=(who,ph)=>{const L=OURS[who]||OURS.chip,q=L.filter(o=>o[0]===ph);return{text:(q.length?deal('o'+who+ph,q):deal('o'+who,L))[1],by:who,own:1}},brag=who=>({text:BRAG[who]||BRAG.chip,by:who,own:1});
return{PROS,TIPS,OURS,BRAG,tip,pro,ours,brag,
  // between games: a tip that fits your last mistake, then somebody real, then one of ours
  n:0,next(o){const k=this.n++%3;return k===0?tip(o.ph||'neu'):k===1?ours(o.won?o.me:o.riv,o.ph):pro(o.big?'big':o.won?'won':'lost')||ours(o.riv,o.ph)}};
})();
if(typeof module!=='undefined')module.exports=Talk;
