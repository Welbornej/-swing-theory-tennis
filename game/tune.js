// Every number that shapes a rally, in one place. The lab turns these like dials. The game ships with them as they are here.
const LAB=/*LAB*/false;
const TUNE={
  // the rival, one entry per level: with the coach, Friendly, Serious, Legend.
  // aid: how steady your own hand is, 1 is no help. sit: how often a ball from an even rally sits up short, yours to attack. legs: how fast he runs, 1 is normal. start: seconds before he moves. v and react: the same two, but only for judging
  // whether a winner was clean or he got a racket on it. miss: how often he misses. un: how often a good shot of yours is too good for him.
  // wit: how well he picks the shot that hurts. d: how awkward his ball is for you. pace: how hard he hits. att: how soon he attacks
  lvl:[{sit:.60,aid:.34,legs:.83,start:.31,v:6.1,react:.20,miss:.072,un:.98,wit:.1,d:0,pace:.79,att:-.17},{sit:.10,aid:.58,legs:.95,start:.22,v:6.1,react:.20,miss:.018,un:.22,wit:.8,d:0,pace:.95,att:-.05},{sit:.08,aid:.81,legs:1,start:.20,v:6.6,react:.17,miss:.015,un:.24,wit:2.2,d:.04,pace:1.03,att:.05},{sit:.06,aid:.955,legs:1,start:.20,v:7.1,react:.14,miss:.007,un:.165,wit:4.3,d:.04,pace:1.10,att:.06}],
  // the easiest rival anybody meets in a match, for somebody's first few and for when he eases off. Slow and kind, but he gets the ball back
  soft:{sit:.12,aid:.42,legs:.95,start:.24,v:6.1,react:.20,miss:.02,un:.12,wit:.1,d:0,pace:.80,att:-.17},
  /* How each of them likes to play. att: how easy a ball has to be before he attacks it. err: how much he misses. def: how well he digs.
     ang, line, lob, slice, net: how much he likes each of those. v: extra pace */
  ways:{lobbo:{att:.13,err:.72,def:.6,ang:.7,line:.6,lob:1.9,slice:.45,net:.12,v:-1},nova:{att:.34,err:.67,def:.85,ang:2,line:1,lob:.4,slice:.12,net:.25,v:0},ace:{att:.38,err:1.42,def:1.25,ang:.6,line:1.9,lob:.3,slice:.05,net:.2,v:1.6},chip:{att:.36,err:.80,def:1,ang:.9,line:1,lob:.7,slice:.35,net:.85,v:0}},
  // the rally: where each phase begins, and what running does to your next ball
  rally:{defAt:.58,attAt:.24,runBase:.90,runK:.80,hisDefAt:.56,shortK:1.15,neuWin:.08,atkPace:33.2,passPace:28.5,comeIn:9.3,tiredAt:10,press:.05,rash:.01,reset:1},
  // your legs
  you:{v:6.1,back:5.3},
  // how wild each spin is in each phase. Lower is safer
  wild:{def:{top:1.55,flat:1.75,slice:1.02,power:2.6},neu:{top:.95,flat:1.16,slice:1.10,power:1.7},att:{top:.80,flat:.90,slice:1.08,power:1.15}},
  /* what each spin is worth. def: what slice adds when you're defending, first in a little trouble, then in a lot. neu: what deep topspin and slice add in an even rally.
     heavy: how many more short balls deep topspin earns you there. float: the same for slice. push: how much deep topspin hurries him. hang: how much of the sting a rally slice still takes out of his next ball, 1 is none */
  spin:{def:[-.02,.09],neu:[.02,-.05],heavy:1.6,float:.5,hang:.9,push:.09},
  aim:{spread:1,line:1.28,tight:1.1,net:.17,weak:.55},
  // the clock: how slow the ball gets while you're still choosing, per level, and when that starts
  clock:{tempo:1,slow:[.10,.13,.19,.26],from:1.02,to:.40},
  /* the map on his side. good: the score a spot needs to be green, a great shot. okay: how often it has to go in to be yellow, safe.
     red: under this it's almost surely out. In between it's orange.
     strong: how solid the map looks. It sits on its own pale layer, so the four colors match on every court.
     faint: how solid the green areas are once you've been winning and only they are left */
  map:{good:.72,okay:.87,red:.30,strong:.90,faint:.80,show:'always'},
  // the ball itself
  ball:{kick:.72,skid:1.4,topSpin:320,topV:1.22,flatV:1.30,sliceV:1.40},
  // the rating. foe: what each level is rated (first is the easiest he ever gets). k: how far one point moves you. memory: how fast form fades.
  // star: how strong a rival is for his first, second and third star, for somebody at 2.5 and then at 4.5. He grows with you in between
  // below: the share of points where help starts, soon: how fast it comes, help: the most he eases off, per level
  // step: how much stronger the next tour rival is for each match in a row you've won 2-0, up to three. Lose one and it starts over
  // rookie: how much easier rivals are for somebody's very first point, how many points until that's gone, and the level where it doesn't apply
  elo:{foe:[560,900,1200,1500],star:[[900,1150],[1010,1360],[1130,1500]],cap:[1300,1430,1745,2600],steps:[940,1080,1200,1320,1440,1550,1650,1750,1850,1950],k:26,memory:.12,below:.5,soon:.18,help:[0,.80,.42,.30],step:120,rookie:[320,90,1080]},
  // net cords: how many balls that hit the tape crawl over, and how many of those sit up instead of dying
  cord:{often:.10,up:.5},
  // the rival's misses off the rim get their picture taken
  framed:true,
  // specials get their own camera at court level. Phones set to less motion never do
  starcam:true,
  // the star: great shots to fill it, and how often each special ends the point
  star:{need:5,chip:.72,lobbo:.16,nova:.46,ace:.66}};
const TUNE0=JSON.parse(JSON.stringify(TUNE));
if(typeof module!=='undefined')module.exports={TUNE,TUNE0};
