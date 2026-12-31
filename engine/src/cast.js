// Who is who. All original people.
// Chip Chargewell: lanky, sure of himself, always on his way to the net
export const CHIP={skin:'#eab493',hair:'swept',hairCol:'#c98a35',stache:1,stacheCol:'#b87324',browCol:'#8a5a22',eye:'#4f93b8',jaw:-.02,taper:.3,chin:.034,h:1.09,w:.94,cheek:.012,nose:1.12,browW:1.05,build:.82,shoulder:.96,waist:.8,hat:'tinyvisor',head:.9,tall:1.085,wide:.96};
// Lobbo Topspinelli: barrel chest, silver hair, plays to the crowd
export const LOBBO={skin:'#c98357',hair:'slick',hairCol:'#a9b2c4',browCol:'#3a3230',browW:1.75,eye:'#6b4a2a',jaw:.2,taper:.06,cheek:.03,chin:.036,chinDrop:.018,w:1.08,hairline:.6,peak:1.5,burns:.2,nape:-.6,nose:1.5,build:1.22,shoulder:1.3,waist:1.42,brow:.014,head:.98,chain:1,wide:1.04};
const lo=o=>({...o,lo:1});
export const CAST=[
 lo({skin:'#efc0a0',hair:'crop',hairCol:'#c4c0ba',eye:'#6d8aa8',build:1.05,waist:1.15,glasses:1,nose:1.25,jaw:.08,taper:.14,browCol:'#9d9a96'}),
 lo({skin:'#8d5a3c',hair:'bun',hairCol:'#1d1210',eye:'#3a2417',fem:1,shoulder:.86,waist:.86,build:.9,lips:'#a8323e',jaw:-.03,taper:.28,nose:.85,browW:.8}),
 lo({skin:'#c98a5e',hair:'pony',hairCol:'#2a1a12',eye:'#4a2f1c',fem:1,shoulder:.84,waist:.84,build:.86,head:1,lips:'#c04a4a',jaw:-.03,taper:.27,nose:.8,browW:.75}),
 lo({skin:'#5f3d2a',hair:'short',hairCol:'#17100d',eye:'#2c1b12',shoulder:.88,waist:.88,build:.9,head:1,nose:1.1,jaw:.02,taper:.2}),
 lo({skin:'#f2caae',hair:'bob',hairCol:'#d9a94f',eye:'#5a8fb0',fem:1,shoulder:.86,waist:.88,build:.9,lips:'#cc4450',jaw:-.03,taper:.28,nose:.8,browW:.75,browCol:'#9a7434'}),
 lo({skin:'#e3ab84',hair:'short',hairCol:'#1c1614',eye:'#2d1d12',build:.98,waist:.98,nose:.9,jaw:.04,taper:.2}),
 lo({skin:'#a9704a',hair:'curly',hairCol:'#20140f',eye:'#3b2414',build:.92,shoulder:.9,head:1,nose:1,taper:.22}),
 lo({skin:'#f0bf9f',hair:'crop',hairCol:'#8a4a22',eye:'#4d7a4a',beard:'stubble',build:1.08,waist:1.1,nose:1.15,jaw:.1,taper:.14}),
 lo({skin:'#7a4c32',hair:'crop',hairCol:'#2b2422',eye:'#2c1b12',build:1.1,waist:1.12,glasses:1,nose:1.15,jaw:.1,taper:.13})];
export const CROWD={
 skin:['#f4cfb4','#eeb896','#dc9c76','#c98a5e','#a9704a','#8d5a3c','#6b4430','#f0c3a2'],hair:['#1c1412','#3a241a','#5f3a22','#8a4a22','#d9a94f','#b9b6b2','#1c1412','#4a2c1a'],
 melb:{tops:['#ffd23f','#ffffff','#1f9e8f','#ff7a5c','#6fc3ee','#ffffff'],hats:['#f4dca6','#ffffff','#ffd23f'],hat:.42},
 paris:{tops:['#ffffff','#f2d3b8','#e8a93c','#8fabd0','#cf4a3a','#2b3f73'],hats:['#f6edd8','#2b3f73','#cf4a3a'],hat:.3},
 wimb:{tops:['#ffffff','#e6d6f0','#cfe6d4','#f3bccb','#b9c8e6','#ffffff'],hats:['#f7e6ba','#f3e2b4'],hat:.25},
 beach:{tops:['#ff6f59','#ffffff','#19b5c9','#ffd23f','#ff8fb0','#8fe0d0'],hats:['#f4dca6','#ffffff','#ff6f59'],hat:.5},
 roof:{tops:['#ff4f9a','#ffffff','#7a5cff','#19c3d6','#ffd23f','#2a2f6e'],hats:['#ff4f9a','#2a2f6e'],hat:.16},
 cliff:{tops:['#ffffff','#2f6fc0','#ffd92e','#ff9a6a','#e6f0fa','#d6337f'],hats:['#f7e6ba','#ffffff'],hat:.42},
 lagoon:{tops:['#ff8a4a','#ffffff','#38b8b0','#ffd23f','#ff6f59','#fff0c4'],hats:['#f4dca6','#ffffff','#38b8b0'],hat:.5},
 bath:{tops:['#ffffff','#8fd0c0','#2a4f9a','#f0b46a','#ff9fb0','#c9d9e6'],hats:['#ffffff','#2a4f9a'],hat:.12},
 river:{tops:['#ffffff','#ff9fc0','#b7a2ff','#3fae7a','#ffd98a','#8fb4e0'],hats:['#5a4a8a','#ffffff'],hat:.2},
 neon:{tops:['#ff3fb4','#36e4ff','#ffe14a','#8a5cff','#46e0b0','#ffffff'],hats:['#ff3fb4','#36e4ff'],hat:.14},
 plaza:{tops:['#ffffff','#c8322b','#2f7d6a','#f0b46a','#3a6ea5','#f6dca8'],hats:['#f7e6ba','#3a4668','#ffffff'],hat:.3},
 ny:{tops:['#ff7a45','#ffd400','#7a98e6','#ffffff','#e85d8a','#38c0a8'],hats:['#ff7a45','#2f5fb8','#ffffff'],hat:.28}};

// the ones you unlock. Each brings an outfit that stays the same at every court
import{NEW}from'./cast2.js';
export const PLAYERS={...NEW,
 // Tiny Thunderton: enormous lumberjack
 tiny:{look:{skin:'#f0b896',hair:'short',hairCol:'#b8481c',beard:'full',beardCol:'#b8481c',browCol:'#8f3514',browW:1.6,eye:'#4d7a4a',jaw:.16,taper:.08,cheek:.03,chin:.05,nose:1.35,build:1.34,shoulder:1.42,waist:1.3,head:.92,tall:1.24,wide:1.12},
  kit:{a:'#c8322b',b:'#2a1a20',t:'#2a1a20',style:'plaid',short:'#3a4f86',trim:'#f2c14e',sock:'#e9e2d2',sockBand:'#c8322b',high:1,shoe:'#c98a4b',band:'#f2c14e',racket:'#7a4a26',racket2:'#f2c14e'}},
 // Lord Slicington: plays in a blazer, slices everything including lunch
 lord:{look:{skin:'#f3cdb4',hair:'short',hairCol:'#dcd8d0',stache:1,stacheCol:'#cfcac0',browCol:'#a7a196',eye:'#5a8fb0',jaw:-.03,taper:.3,chin:.04,h:1.1,w:.92,nose:1.4,build:.84,shoulder:.98,waist:.86,head:.92,tall:1.1,wide:.96,hat:'boater',hatA:'#f4e3b0',hatB:'#8a2740',monocle:1},
  kit:{a:'#ffffff',b:'#27407c',t:'#8a2740',style:'blazer',long:1,sl:'#27407c',trouser:1,short:'#f3ead6',trim:'#f3ead6',shoe:'#8a4b2a',band:'#ffffff',racket:'#8a5a2b',racket2:'#f4e3b0'}},
 // Captain Moonball: lost his ship, kept the lobs
 captain:{look:{skin:'#d99a72',hair:'long',hairCol:'#4a3a34',beard:'full',beardCol:'#5a4840',browCol:'#33261f',browW:1.5,eye:'#3f7f8f',jaw:.1,taper:.1,cheek:.03,chin:.04,nose:1.5,build:1.1,shoulder:1.14,waist:1.16,head:.95,tall:1.04,wide:1.02,hat:'pirate',hatA:'#1c2140',hatB:'#ffffff',patch:1},
  kit:{a:'#ffffff',b:'#d8323c',t:'#1c2140',style:'hoops',short:'#1c2140',trim:'#f2c14e',sock:'#ffffff',sockBand:'#d8323c',high:1,shoe:'#4a2a1c',band:'#f2c14e',racket:'#4a2a1c',racket2:'#f2c14e'}},
 // Nonna Topspinelli: Lobbo's grandmother. She taught him everything but this
 nonna:{look:{skin:'#dba27c',hair:'bun',topBun:1,hairCol:'#e8e6ea',browCol:'#a9a4a8',browW:.9,eye:'#6b4a2a',glasses:1,fem:1,jaw:.1,taper:.12,cheek:.05,chin:.03,nose:1.35,build:1.02,shoulder:.98,waist:1.36,lips:'#c03a4a',head:1.06,tall:.8,wide:1.04},
  kit:{a:'#8f62bd',b:'#ffffff',t:'#ffd1dc',style:'apron',skirt:1,short:'#8f62bd',trim:'#ffffff',sock:'#f3ddc9',shoe:'#ff8fb0',band:'#ffd1dc',racket:'#d8323c',racket2:'#ffffff'}}};
