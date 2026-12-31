// Every number that shapes a rally, in one place. The lab turns these like dials. The game ships with them as they are here.
const LAB=/*LAB*/false;
const TUNE={
  // the rival, one entry per level: with the coach, Friendly, Serious, Legend, and the 7.0 game.
  // aid: how steady your own hand is, 1 is no help. sit: how often a ball from an even rally sits up short, yours to attack. legs: how fast he runs, 1 is normal. start: seconds before he moves. v and react: the same two, but only for judging
  // whether a winner was clean or he got a racket on it. miss: how often he misses. un: how often a good shot of yours is too good for him.
  // wit: how well he picks the shot that hurts. d: how awkward his ball is for you. pace: how hard he hits. att: how soon he attacks
  lvl:[{sit:.60,aid:.34,legs:.83,start:.31,v:6.1,react:.20,miss:.072,un:.98,wit:.1,d:0,pace:.79,att:-.17,touch:-1},{sit:.10,aid:.55,legs:.96,start:.22,v:6.1,react:.20,miss:.018,un:.22,wit:1,d:0,pace:.98,att:-.05,touch:-.5},{sit:.08,aid:.79,legs:1.04,start:.20,v:6.6,react:.17,miss:.015,un:.21,wit:2.7,d:.04,pace:1.07,att:.05,touch:0},{sit:.06,aid:.94,legs:1.04,start:.20,v:7.3,react:.13,miss:.007,un:.15,wit:4.8,d:.04,pace:1.10,att:.06,touch:.6},{sit:.05,aid:.92,legs:1.07,start:.18,v:7.8,react:.09,miss:.005,un:.12,wit:6.5,d:.04,pace:1.12,att:.10,touch:1}],
  // the easiest rival anybody meets in a match, for somebody's first few and for when he eases off. Slow and kind, but he gets the ball back
  soft:{sit:.12,aid:.40,legs:.95,start:.24,v:6.1,react:.20,miss:.02,un:.12,wit:.1,d:0,pace:.80,att:-.17,touch:-1},
  /* How each of them likes to play. att: how easy a ball has to be before he attacks it. err: how much he misses. def: how well he digs.
     ang, line, lob, slice, net: how much he likes each of those. v: extra pace. drop: his drop shot, 1 to 5. It decides how often he tries one and how good it is */
  ways:{lobbo:{drop:5,att:.13,err:.72,def:.6,ang:.7,line:.6,lob:1.9,slice:.45,net:.12,v:-1},nova:{drop:3,att:.34,err:.67,def:.85,ang:2,line:1,lob:.4,slice:.12,net:.25,v:0},ace:{drop:1,att:.38,err:1.42,def:1.25,ang:.6,line:1.9,lob:.3,slice:.05,net:.2,v:1.6},chip:{drop:3,att:.36,err:.80,def:1,ang:.9,line:1,lob:.7,slice:.35,net:.85,v:0},hana:{drop:2,att:.20,err:.48,def:.58,ang:.7,line:.75,lob:1.0,slice:.28,net:.08,v:-.5},dasi:{drop:2,att:.33,err:.70,def:.90,ang:1.35,line:.8,lob:.5,slice:.05,net:.15,v:.6}},
  // the rally: where each phase begins, and what running does to your next ball. hot: from this fast, his ball rushes you
  rally:{defAt:.58,attAt:.24,runBase:.90,runK:.80,hisDefAt:.56,shortK:1.15,neuWin:.08,atkPace:33.2,passPace:28.5,comeIn:9.3,hot:30.5,tiredAt:10,press:.05,rash:.01,reset:1},
  // your legs
  you:{v:6.1,back:5.3,run:[5.6,22,6.6]},      // run: top speed when you swipe him somewhere, how hard he pushes off and brakes, and top speed when it's a long way
  // how wild each spin is in each phase. Lower is safer
  wild:{def:{top:1.55,flat:1.75,slice:1.02,power:2.6},neu:{top:.95,flat:1.16,slice:1.10,power:1.7},att:{top:.80,flat:.90,slice:1.08,power:1.15}},
  /* what each spin is worth. def: what slice adds when you're defending, first in a little trouble, then in a lot. neu: what deep topspin and slice add in an even rally.
     heavy: how many more short balls deep topspin earns you there. float: the same for slice. push: how much deep topspin hurries him. hang: how much of the sting a rally slice still takes out of his next ball, 1 is none */
  spin:{def:[-.02,.09],neu:[.03,-.05],heavy:1.8,float:.5,hang:.9,push:.115},
  aim:{spread:1,line:1.28,tight:1.1,net:.17,weak:.55},
  // the clock: how slow the ball gets while you're still choosing, per level, and when that starts
  clock:{tempo:1,slow:[.10,.13,.19,.26,.38],from:1.02,to:.40},
  /* the map on his side. good: the score a spot needs to be green, a great shot. okay: how often it has to go in to be yellow, safe.
     red: under this it's almost surely out. In between it's orange.
     strong: how solid the map looks. It sits on its own pale layer, so the four colors match on every court.
     faint: how solid the green areas are once you've been winning and only they are left */
  map:{good:.72,okay:.87,red:.30,strong:.90,faint:.80,show:'always'},
  // short topspin angles. pace: how much faster than other topspin. pull: how sharply they dip, which is what gets a fast one down in time. his: his own, [speed, spin, clear]
  angle:{pace:1.17,pull:15.4,his:[21.8,350,.24]},
  /* drop shots. net: how often they find the net, more the further back you are. air: the same at the net. wild: how far they stray. pop: how often one sits up too high.
     wary: how many seconds sooner he runs for the next one, for each one you've hit lately, and fade: how much of that he still remembers a point later.
     bias: how much the other shots are really worth beyond what the map says there. re is off a drop shot of his, where they're worth less. worth: your chance if he only just gets there, and if he's there early, and how fast it falls between
     often: how likely he is to try one when it's on, before his own rating counts. It creeps up with every point he hasn't, and drops to `once` of that after one, so it comes to about one a match. slack: he only tries it when you'd have less time to spare than this, and calm: when he's in less trouble than this
     close: you come in behind yours if he has less time to spare than this. stay: how often he stays back after it, which is when dropping it right back is so good. back: how much he likes to drop one of yours right back */
  drop:{net:.26,air:.32,wild:1.6,pop:.13,wary:.14,fade:.85,bias:{net:.05,att:.15,neu:-.1,def:-.1,re:-.4},worth:[.80,.42,.6],pace:true,often:.13,calm:.42,once:.4,slack:.5,stay:.6,back:1.2,close:.2},
  // how far a deep topspin shot pushes him behind the baseline, how far a short ball pulls him in, and how slowly he gets back. at: this deep, it shows
  deep:{push:2.3,pull:2.4,back:.5,at:13.2},
  /* How fast the ball goes at the top. from and to: the ratings it climbs between, about 3.0 up to 7.0. The rest is how much quicker each thing is by the end of that:
     flat, slice, volley and serve are for the shots, his is his own serve, dip: how much more spin goes on all of it, which is what keeps a faster ball in. burst: how much harder he takes off, which is what gets him to your drop shots. legs: how much quicker your own feet are, and hands: how much sooner you react, in seconds. tempo: how much faster the whole point plays out */
  fast:{from:1100,to:2000,flat:.17,slice:.10,volley:.12,serve:.12,his:.24,dip:.36,tempo:.12,burst:.45,legs:.42,hands:.08},
  /* How topspin flies. Down the middle it goes up and over: heavy, safe, and quicker than it used to be. The wider you aim, the flatter and faster it leaves the strings, and the spin pulls it down in time.
     mid: extra speed for all of it, then how much more at 7.0. wide: the same again for a shot aimed wide. at: metres from the middle where wide starts, and where it's all the way there. angle: how much of the wide part a short angle gets
     pull: how much harder a wide one dips. wild: how much further it strays, which is what the speed costs. spin: rad/s in the ball you see, down the middle and out wide. clear: the least room it leaves over the net, the same two.
     push: how much further back a deep one down the middle shoves him. his: how much of the extra speed he gets */
  top:{mid:[.07,.18],wide:[.17,.12],at:[1.1,3],angle:.45,pull:2.6,wild:.10,spin:[400,720],clear:[.6,.16],push:.5,his:.65},
  /* The height you hit it at. By the knees, slice is the shot: you get under it. At the shoulder, flat is: you hit down through it. In between it's topspin.
     knee: at or under the first number it's all slice, over the second none of it. shoulder: the same for flat, going up. Metres, for somebody of normal size.
     steady: how much straighter the right spin goes. worth: how much more it hurts him, on the map, and bite: the same for how much trouble he's really in. pace: how much faster it goes. hit: the height you like to meet it at when there's a choice */
  height:{knee:[.55,.78],shoulder:[1.22,1.42],steady:{slice:.22,top:.05,flat:.30},worth:{slice:.10,top:.01,flat:.065},bite:{slice:.15,top:.02,flat:.10},hit:1.15,pace:{slice:.04,top:.02,flat:.06}},
  // the ball itself. dip: how much extra a really heavy topspin shot dives
  ball:{dip:.3,kick:.72,skid:1.4,topSpin:320,topV:1.32,flatV:1.40,sliceV:1.40},
  // the rating. foe: what each level is rated (first is the easiest he ever gets). k: how far one point moves you. memory: how fast form fades.
  // star: how strong a rival is for his first, second and third star, for somebody at 2.5 and then at 4.5. He grows with you in between
  // below: the share of points where help starts, soon: how fast it comes, help: the most he eases off, per level
  // step: how much stronger the next tour rival is for each match in a row you've won 2-0, up to three. Lose one and it starts over
  // pick: the rating behind each level you can choose, 2.0 to 7.0. near: how strong a rival is for his first, second and third star next to the level you chose.
  // settle: about two games. Right after choosing, rivals quietly play this much weaker (warm, for a 2.0 and for a 5.0) and your level moves up to three times as fast. Both fade out over these points
  // board: how many points before a level you chose counts on the leaderboard. high: past this rating, that many more for each point above it, so a 7.0 waits about seven matches. worth: past the first number, how much of a rival's rating counts when yours moves
  // rookie: how much easier rivals are for somebody's very first point, how many points until that's gone, and the level where it doesn't apply
  elo:{foe:[560,900,1200,1500,2000],star:[[900,1150],[1010,1360],[1130,1500]],cap:[1300,1430,1745,2600,2600],steps:[940,1080,1200,1320,1440,1550,1650,1750,1850,1950],k:26,memory:.12,below:.5,soon:.18,help:[0,.80,.42,.30,.22],step:120,rookie:[320,90,1080],pick:[880,1000,1130,1250,1370,1490,1590,1700,1800,1900,2000],near:[-25,25,100],settle:14,warm:[265,185],board:30,high:[1590,.22],worth:[1500,.3]},
  // net cords: how many balls that hit the tape crawl over, and how many of those sit up instead of dying
  cord:{often:.10,up:.5},
  // the rival's misses off the rim get their picture taken
  framed:true,
  // specials get their own camera at court level. Phones set to less motion never do
  starcam:true,
  /* Bigger tennis as you climb. Players start at full size (from) and shrink to `to` of it by the time you're a strong club player, so there's more open court.
     at: the two ratings that happens between. reach: how much of that his arms lose too, mine: the same for yours. legs: how much quicker you both are to make up for it.
     tight: how much easier a short angle gets to hit, pull: how much more it hurts him, open: how much of that the shot map counts on. wide: how much further out he aims. ang: how much more often he goes for an angle */
  // footsteps and slides: below the first speed (m/s) a step is barely heard, at the second it's as loud as steps get
  feet:[2.0,5.6],
  size:{on:true,at:[1000,1550],from:1,to:.74,reach:.8,mine:.05,legs:.4,tight:2.8,pull:2.6,open:.5,wide:.25,ang:1.6},
  // a thumb covers more court from a low camera than from a high one. A press takes the best spot within this many pixels of it, across and up. [0,0] is off
  thumb:[6,12],
  // what a spot at the edge of that has to make up in the rating, so it doesn't wander off for nothing
  thumbCost:.03,
  /* Locked in, once a match, when the other one is a single point from the game. aid: how much steadier your hand gets, lower is steadier. legs: quicker by this much.
     slow: how much further time slows while you choose, and from: how early that starts. foe: how strong a rival has to be before he gets his own, on your game point.
     his: the same for him. miss and un are multiplied, start is how much sooner he moves */
  lock:{on:true,aid:.66,legs:1.08,slow:.6,from:1.5,foe:1100,his:{miss:.35,un:.55,legs:1.05,start:.03}},
  // the percentage shown after a point, by situation. k: how much the map's own rating counts. vs: what each strength of rival adds or takes off, from the easiest to the 7.0 game. size: how much smaller players add
  odds:{serve:-.12,def:.03,neu:0,att:-.2,net:-.35,k:.18,vs:[.95,.70,0,-.12,-.18],size:.2},
  // the star: great shots to fill it, and how often each special ends the point
  star:{need:5,chip:.72,lobbo:.16,nova:.46,ace:.66,hana:.50,dasi:.46}};
const TUNE0=JSON.parse(JSON.stringify(TUNE));
if(typeof module!=='undefined')module.exports={TUNE,TUNE0};
