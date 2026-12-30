// How a tennis player moves. Strokes are timed in seconds from contact (0 is the hit), from published motion capture:
//   forehand (Landlinger 2010): hips and shoulders fully turned .24 to .21 s before contact, racket furthest back at .146, hips fastest at .075,
//   shoulders fastest at .057, racket head fastest at contact, brushing up hardest .04 after it.
//   serve (Kovacs & Ellenbecker 2011, Jacquier-Bret 2024): knees about 65 degrees in the trophy position, racket lowest .09 s before contact, elbow nearly straight at contact.
//   split step (Leskosek 2017): lands about .3 s after the other player hits, .25 at the net.
// Pictures below are drawn in body space: facing +z, right hand on -x, feet on y=0, about 2 units tall.
import{S,lerp,sm}from'./geo.js';
const PI=Math.PI,rotY=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]},add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
export const RK=.56;                             // hand to sweet spot
// where a shoulder is for a given trunk position. Same order of turns the rig uses.
export function shoulder(P,side,sx){let x=side*sx,y=.4,z=-.004;const cr=Math.cos(P.roll),sr=Math.sin(P.roll);[x,y]=[x*cr-y*sr,x*sr+y*cr];const cl=Math.cos(P.lean),sl=Math.sin(P.lean);[y,z]=[y*cl-z*sl,y*sl+z*cl];const v=rotY([x,y,z],P.tw);return[v[0]+P.px+Math.sin(P.tw)*P.lean*.05,v[1]+P.py+.11,v[2]+P.pz+P.lean*.03]}
const NUM=['px','py','pz','hyaw','lean','roll','tw','two','open'],REF=.19;
const DEF={px:0,py:.9,pz:0,hyaw:0,lean:.14,roll:0,tw:0,two:0,open:0,L:null};
// L null keeps the free hand on the racket throat
const k=(t,o)=>({t,...DEF,...o});
const RAW={
 fh:{out:[.36,.78],keys:[
  k(-.85,{tw:-.75,hyaw:-.45,py:.82,R:[-.30,1.22,.26],rd:[.12,.96,.02],rn:[.75,0,.65],two:.22}),
  k(-.52,{tw:-1.45,hyaw:-1.0,py:.785,px:-.06,lean:.16,R:[-.50,1.42,-.14],rd:[.02,.98,-.10],rn:[.95,0,-.1],L:[-.42,1.32,.44]}),
  k(-.30,{tw:-1.86,hyaw:-1.28,py:.725,px:-.11,lean:.18,R:[-.60,1.31,-.42],rd:[-.22,.66,-.72],rn:[.9,.1,-.4],L:[-.52,1.27,.42]}),
  k(-.21,{tw:-1.80,hyaw:-1.06,py:.725,px:-.10,lean:.19,R:[-.67,1.06,-.46],rd:[-.32,.08,-.94],rn:[.85,.35,-.3],L:[-.36,1.24,.48]}),
  k(-.145,{tw:-1.50,hyaw:-.72,py:.765,px:-.06,lean:.18,R:[-.73,.92,-.30],rd:[-.36,-.28,-.89],rn:[.82,.42,-.42],L:[-.08,1.21,.50]}),
  k(-.075,{tw:-.80,hyaw:-.18,py:.84,px:-.01,lean:.15,R:[-.75,.905,.00],rd:[-.52,-.30,-.80],rn:[.78,.30,-.55],L:[.17,1.20,.40]}),
  k(-.03,{tw:-.26,hyaw:.12,py:.90,px:.01,lean:.13,R:[-.65,.955,.24],rd:[-.88,-.20,-.36],rn:[.42,.12,.90],L:[.27,1.22,.27]}),
  k(0,{tw:-.03,hyaw:.24,py:.935,px:.02,lean:.12,R:[-.53,1.00,.37],rd:[-.98,-.06,.12],rn:[.12,-.10,.99],L:[.31,1.23,.18]}),
  k(.04,{tw:.26,hyaw:.35,py:.965,px:.025,lean:.10,R:[-.36,1.13,.51],rd:[-.80,.36,.48],rn:[-.30,-.34,.89],L:[.33,1.25,.12]}),
  k(.10,{tw:.66,hyaw:.48,py:.970,px:.03,lean:.09,R:[-.09,1.36,.54],rd:[-.20,.86,.47],rn:[-.86,-.28,.42],L:[.33,1.27,.10]}),
  k(.19,{tw:1.10,hyaw:.60,py:.915,px:.03,lean:.11,R:[.22,1.47,.38],rd:[.52,.66,-.54],rn:[-.62,-.12,-.78],L:[.35,1.32,.10]}),
  k(.30,{tw:1.24,hyaw:.62,py:.855,px:.03,lean:.15,R:[.32,1.40,.22],rd:[.42,.02,-.91],rn:[-.86,.10,-.50],L:[.36,1.34,.07]}),
  k(.5,{tw:.95,hyaw:.40,py:.825,px:.02,lean:.18,R:[.24,1.28,.30],rd:[.40,.18,-.90],rn:[-.86,.15,-.44],L:[.32,1.22,.16]})],
  R:[[-.36,-.46,0,-.10,-1.15],[-.05,-.46,0,-.06,-1.0],[.05,-.42,.07,.00,-.6],[.14,-.38,.06,.10,-.35],[.26,-.33,0,.22,-.2],[.42,-.31,0,.24,-.15]],
  L:[[-.24,.23,0,.26,-.45],[.0,.23,0,.26,-.3],[.08,.22,.05,.24,-.2],[.19,.21,0,.20,-.1],[.42,.24,0,.20,0]]},
 bh:{out:[.36,.78],keys:[                        // two hands on it, so the trunk does more of the work
  k(-.85,{tw:.75,hyaw:.45,py:.82,two:.13,R:[.02,1.12,.38],rd:[.28,.94,.05],rn:[-.8,0,.6]}),
  k(-.52,{tw:1.48,hyaw:1.0,py:.785,px:.06,lean:.16,two:.13,R:[.34,1.18,.06],rd:[.18,.90,-.40],rn:[-.95,0,-.2]}),
  k(-.30,{tw:1.96,hyaw:1.28,py:.725,px:.10,lean:.19,two:.13,R:[.46,1.06,-.24],rd:[.26,.46,-.85],rn:[-.92,.1,-.35]}),
  k(-.21,{tw:1.86,hyaw:1.04,py:.725,px:.09,lean:.20,two:.13,R:[.51,.91,-.25],rd:[.30,-.10,-.95],rn:[-.88,.35,-.32]}),
  k(-.145,{tw:1.52,hyaw:.74,py:.765,px:.06,lean:.19,two:.13,R:[.54,.83,-.09],rd:[.42,-.34,-.84],rn:[-.82,.38,-.42]}),
  k(-.075,{tw:.90,hyaw:.30,py:.84,px:.02,lean:.16,two:.13,R:[.49,.865,.18],rd:[.72,-.30,-.62],rn:[-.62,.18,.70]}),
  k(-.03,{tw:.45,hyaw:.04,py:.895,px:-.01,lean:.14,two:.13,R:[.38,.94,.34],rd:[.93,-.19,-.28],rn:[-.30,.05,.95]}),
  k(0,{tw:.24,hyaw:-.06,py:.93,px:-.02,lean:.13,two:.13,R:[.29,1.00,.42],rd:[.98,-.05,.12],rn:[-.12,-.10,.99]}),
  k(.04,{tw:.00,hyaw:-.18,py:.955,px:-.02,lean:.12,two:.13,R:[.15,1.11,.52],rd:[.80,.36,.48],rn:[.30,-.34,.89]}),
  k(.10,{tw:-.42,hyaw:-.32,py:.955,px:-.03,lean:.10,two:.13,R:[-.06,1.33,.53],rd:[.18,.88,.44],rn:[.86,-.28,.42]}),
  k(.19,{tw:-.88,hyaw:-.44,py:.905,px:-.03,lean:.11,two:.13,R:[-.24,1.44,.36],rd:[-.46,.70,-.54],rn:[.66,-.12,-.74]}),
  k(.32,{tw:-1.04,hyaw:-.46,py:.855,px:-.03,lean:.15,two:.13,R:[-.33,1.39,.20],rd:[-.42,.06,-.90],rn:[.86,.10,-.50]}),
  k(.5,{tw:-.75,hyaw:-.28,py:.825,px:-.02,lean:.18,two:.13,R:[-.24,1.26,.32],rd:[-.30,.20,-.93],rn:[.88,.10,-.46]})],
  R:[[-.23,-.12,0,.36,.35],[.02,-.12,0,.36,.2],[.10,-.14,.04,.32,.15],[.20,-.18,0,.26,.1],[.42,-.22,0,.24,.0]],
  L:[[-.38,.45,0,-.12,1.15],[-.05,.45,0,-.10,1.0],[.05,.43,.05,-.04,.7],[.15,.38,.08,.08,.45],[.27,.33,0,.20,.25],[.44,.31,0,.23,.15]]},
 sfh:{out:[.44,.86],keys:[                       // high to low, face a little open, long reach forward
  k(-.85,{tw:-.7,hyaw:-.4,py:.88,R:[-.30,1.30,.26],rd:[.08,.97,.0],rn:[.75,.1,.6],two:.22}),
  k(-.46,{tw:-1.42,hyaw:-.9,py:.80,px:-.06,R:[-.48,1.52,-.10],rd:[.02,.92,-.38],rn:[.85,.25,.2],L:[-.28,1.34,.44]}),
  k(-.24,{tw:-1.55,hyaw:-.92,py:.755,px:-.06,lean:.21,R:[-.52,1.50,-.20],rd:[-.16,.80,-.58],rn:[.80,.40,.35],L:[-.18,1.30,.48]}),
  k(-.12,{tw:-1.22,hyaw:-.66,py:.75,px:-.02,pz:.02,lean:.21,R:[-.58,1.34,.00],rd:[-.52,.66,-.54],rn:[.55,.52,.65],L:[.04,1.26,.46]}),
  k(-.05,{tw:-.86,hyaw:-.48,py:.76,px:.0,pz:.03,lean:.24,R:[-.56,1.15,.23],rd:[-.83,.46,-.30],rn:[.28,.48,.83],L:[.16,1.24,.38]}),
  k(0,{tw:-.62,hyaw:-.38,py:.775,px:.01,pz:.04,lean:.25,R:[-.48,1.01,.42],rd:[-.95,.28,.06],rn:[.10,.36,.93],L:[.24,1.22,.28]}),
  k(.06,{tw:-.42,hyaw:-.3,py:.78,px:.01,pz:.05,lean:.26,R:[-.35,.91,.58],rd:[-.84,.12,.50],rn:[.26,.66,.70],L:[.29,1.20,.18]}),
  k(.15,{tw:-.18,hyaw:-.2,py:.785,px:.01,pz:.05,lean:.25,R:[-.14,.88,.68],rd:[-.48,.05,.88],rn:[.20,.86,.47],L:[.33,1.19,.08]}),
  k(.30,{tw:.05,hyaw:-.08,py:.80,pz:.04,lean:.21,R:[.05,.98,.62],rd:[-.05,.30,.95],rn:[.10,.90,.40],L:[.35,1.20,.04]}),
  k(.5,{tw:.08,hyaw:0,py:.82,pz:.02,lean:.17,R:[.06,1.06,.52],rd:[.10,.48,.87],rn:[.15,.80,.50],L:[.32,1.18,.14]})],
  R:[[-.38,-.36,0,-.16,-1.05],[.02,-.36,0,-.16,-1.0],[.14,-.36,.01,-.13,-.7],[.30,-.32,.09,.06,-.4],[.46,-.27,0,.20,-.25]],
  L:[[-.20,.10,0,.38,-.35],[.12,.10,0,.38,-.3],[.42,.10,0,.38,-.1]]},
 sbh:{out:[.46,.90],keys:[                       // one hand: shoulders stay sideways and the left arm goes back for balance
  k(-.85,{tw:.75,hyaw:.45,py:.88,two:.24,R:[.04,1.22,.36],rd:[.30,.94,-.02],rn:[-.7,.1,.7]}),
  k(-.46,{tw:1.62,hyaw:1.0,py:.80,px:.04,two:.24,R:[.34,1.48,.06],rd:[.10,.86,-.48],rn:[-.8,.3,.2]}),
  k(-.24,{tw:1.88,hyaw:1.15,py:.755,px:.05,lean:.21,two:.24,R:[.40,1.52,-.02],rd:[.12,.72,-.68],rn:[-.80,.42,.30]}),
  k(-.12,{tw:1.64,hyaw:1.02,py:.75,px:.02,pz:.02,lean:.21,R:[.44,1.36,.12],rd:[.46,.66,-.59],rn:[-.55,.55,.62],L:[.42,1.40,-.26]}),
  k(-.05,{tw:1.38,hyaw:.92,py:.76,px:.0,pz:.04,lean:.24,R:[.38,1.16,.32],rd:[.80,.48,-.34],rn:[-.28,.50,.82],L:[.48,1.24,-.40]}),
  k(0,{tw:1.18,hyaw:.85,py:.775,pz:.05,lean:.25,R:[.27,1.01,.47],rd:[.95,.28,.06],rn:[-.10,.36,.93],L:[.52,1.12,-.46]}),
  k(.06,{tw:1.04,hyaw:.78,py:.78,pz:.06,lean:.26,R:[.12,.91,.62],rd:[.84,.12,.50],rn:[-.26,.66,.70],L:[.54,1.08,-.48]}),
  k(.15,{tw:.88,hyaw:.70,py:.785,pz:.06,lean:.25,R:[-.10,.90,.72],rd:[.44,.08,.89],rn:[-.20,.86,.47],L:[.55,1.10,-.48]}),
  k(.30,{tw:.70,hyaw:.55,py:.80,pz:.04,lean:.21,R:[-.27,1.04,.68],rd:[.04,.38,.92],rn:[-.10,.88,.44],L:[.52,1.16,-.42]}),
  k(.5,{tw:.50,hyaw:.35,py:.82,pz:.02,lean:.17,R:[-.26,1.10,.56],rd:[.10,.55,.83],rn:[-.12,.78,.55],L:[.42,1.18,-.20]})],
  R:[[-.18,-.02,0,.46,.75],[.16,-.02,0,.46,.6],[.42,-.02,0,.46,.2]],
  L:[[-.38,.38,0,-.18,1.2],[.02,.38,0,-.18,1.2],[.18,.36,.02,-.12,.9],[.36,.32,.09,.06,.5],[.52,.28,0,.20,.25]]},
 vfh:{out:[.28,.62],keys:[                       // short and firm: turn, step across, punch. The racket never goes past the shoulder
  k(-.62,{tw:-.35,hyaw:-.2,py:.86,lean:.18,R:[-.32,1.30,.36],rd:[-.02,.98,.08],rn:[.45,.05,.9],two:.22}),
  k(-.30,{tw:-.80,hyaw:-.45,py:.84,px:-.04,lean:.18,R:[-.46,1.42,.12],rd:[-.18,.95,-.16],rn:[.45,.15,.85],L:[-.02,1.32,.46]}),
  k(-.13,{tw:-.86,hyaw:-.45,py:.77,px:-.02,pz:.02,lean:.20,R:[-.48,1.42,.13],rd:[-.24,.93,-.20],rn:[.40,.20,.88],L:[.04,1.30,.46]}),
  k(-.05,{tw:-.58,hyaw:-.30,py:.745,pz:.05,lean:.24,R:[-.47,1.35,.34],rd:[-.46,.86,-.10],rn:[.22,.18,.95],L:[.16,1.27,.42]}),
  k(0,{tw:-.40,hyaw:-.20,py:.735,pz:.08,lean:.26,R:[-.42,1.26,.52],rd:[-.62,.77,.04],rn:[.08,.18,.98],L:[.24,1.24,.36]}),
  k(.07,{tw:-.28,hyaw:-.12,py:.735,pz:.10,lean:.27,R:[-.35,1.18,.66],rd:[-.60,.74,.26],rn:[.10,.42,.90],L:[.30,1.22,.28]}),
  k(.18,{tw:-.18,hyaw:-.05,py:.81,pz:.09,lean:.24,R:[-.29,1.14,.66],rd:[-.46,.80,.36],rn:[.12,.46,.87],L:[.32,1.20,.24]}),
  k(.34,{tw:-.1,py:.85,pz:.05,lean:.19,R:[-.26,1.14,.50],rd:[-.18,.90,.36],rn:[.15,.30,.94],L:[.24,1.20,.30]})],
  R:[[-.34,-.36,0,-.06,-.75],[.06,-.36,0,-.06,-.6],[.22,-.33,.07,.12,-.35],[.38,-.28,0,.26,-.2]],
  L:[[-.30,.20,0,.06,-.2],[-.24,.20,.0,.06,-.2],[-.10,.10,.10,.32,-.25],[.03,.02,0,.52,-.25],[.34,.02,0,.52,-.1]]},
 vbh:{out:[.28,.62],keys:[
  k(-.62,{tw:.35,hyaw:.2,py:.86,lean:.18,two:.24,R:[-.04,1.26,.42],rd:[.22,.96,.05],rn:[-.35,.05,.93]}),
  k(-.30,{tw:.85,hyaw:.5,py:.84,px:.04,lean:.18,two:.24,R:[.20,1.38,.24],rd:[.24,.93,-.22],rn:[-.45,.15,.85]}),
  k(-.13,{tw:.96,hyaw:.55,py:.77,px:.02,pz:.02,lean:.20,two:.24,R:[.24,1.38,.24],rd:[.28,.90,-.26],rn:[-.42,.20,.88]}),
  k(-.05,{tw:.76,hyaw:.45,py:.745,pz:.05,lean:.24,R:[.25,1.32,.40],rd:[.48,.85,-.10],rn:[-.22,.18,.95],L:[.42,1.40,.12]}),
  k(0,{tw:.62,hyaw:.38,py:.735,pz:.08,lean:.26,R:[.21,1.24,.55],rd:[.62,.77,.04],rn:[-.08,.18,.98],L:[.48,1.32,-.08]}),
  k(.07,{tw:.52,hyaw:.32,py:.735,pz:.10,lean:.27,R:[.12,1.16,.68],rd:[.60,.74,.26],rn:[-.10,.42,.90],L:[.52,1.24,-.18]}),
  k(.18,{tw:.42,hyaw:.25,py:.81,pz:.09,lean:.24,R:[.04,1.13,.68],rd:[.46,.80,.36],rn:[-.12,.46,.87],L:[.50,1.22,-.14]}),
  k(.34,{tw:.2,hyaw:.12,py:.85,pz:.05,lean:.19,R:[-.08,1.13,.54],rd:[.30,.88,.36],rn:[-.10,.30,.94],L:[.34,1.22,.12]})],
  R:[[-.30,-.20,0,.06,.2],[-.24,-.20,0,.06,.2],[-.10,-.06,.10,.32,.35],[.03,.04,0,.52,.4],[.34,.04,0,.52,.2]],
  L:[[-.34,.36,0,-.06,.85],[.06,.36,0,-.06,.7],[.22,.33,.07,.12,.4],[.38,.28,0,.26,.2]]},
 serve:{out:[.55,1.0],in:[-1.75,-1.45],go:[-.28,.26,.68],keys:[
  k(-1.45,{tw:-1.2,hyaw:-1.1,py:.95,lean:.10,R:[-.04,1.10,.42],rd:[.12,.20,.97],rn:[.8,.5,-.2],L:[.10,1.08,.46],open:1}),
  k(-1.18,{tw:-1.28,hyaw:-1.12,py:.94,px:.0,pz:-.05,lean:.12,R:[-.10,.98,.34],rd:[.0,-.15,.98],rn:[.9,.3,.0],L:[.12,.98,.44],open:1}),
  k(-1.0,{tw:-1.38,hyaw:-1.15,py:.93,pz:-.04,lean:.08,R:[-.26,.86,.08],rd:[-.18,-.78,.45],rn:[.95,.1,.2],L:[.12,1.18,.48],open:1}),
  k(-.84,{tw:-1.5,hyaw:-1.15,py:.92,pz:-.01,lean:.02,roll:.06,R:[-.42,.92,-.18],rd:[-.36,-.55,-.72],rn:[.9,-.1,-.3],L:[.12,1.62,.46],open:1}),
  k(-.70,{tw:-1.56,hyaw:-1.15,py:.90,pz:.02,lean:-.04,roll:.14,R:[-.52,1.10,-.34],rd:[-.36,.05,-.93],rn:[.9,-.2,-.35],L:[.10,1.98,.34],open:1}),
  k(-.48,{tw:-1.64,hyaw:-1.15,py:.795,pz:.07,lean:-.12,roll:.26,R:[-.52,1.40,-.36],rd:[-.12,.82,-.52],rn:[.95,.1,-.1],L:[.08,2.04,.28],open:1}),
  k(-.31,{tw:-1.66,hyaw:-1.08,py:.695,pz:.11,lean:-.18,roll:.34,R:[-.46,1.53,-.30],rd:[.14,.96,-.12],rn:[.9,-.1,.3],L:[.10,1.98,.28],open:1}),
  k(-.20,{tw:-1.42,hyaw:-.78,py:.82,pz:.11,lean:-.14,roll:.30,R:[-.42,1.56,-.32],rd:[.10,.50,-.84],rn:[.95,-.1,.1],L:[.16,1.76,.32],open:1}),
  k(-.09,{tw:-.86,hyaw:-.30,py:1.00,pz:.10,lean:-.06,roll:.06,R:[-.40,1.70,-.18],rd:[-.10,-.94,-.30],rn:[.92,-.15,.30],L:[.24,1.46,.34],open:.5}),
  k(-.055,{tw:-.56,hyaw:-.10,py:1.04,pz:.09,lean:.02,roll:-.10,R:[-.40,1.84,-.06],rd:[-.36,-.60,-.71],rn:[.90,-.35,-.20],L:[.26,1.36,.32]}),
  k(-.025,{tw:-.32,hyaw:.06,py:1.075,pz:.085,lean:.10,roll:-.24,R:[-.34,1.99,.12],rd:[-.42,.30,-.86],rn:[.72,.45,-.40],L:[.25,1.28,.30]}),
  k(0,{tw:-.10,hyaw:.18,py:1.09,pz:.08,lean:.18,roll:-.34,R:[-.24,2.07,.30],rd:[-.04,.97,.20],rn:[.12,-.20,.97],L:[.22,1.24,.28]}),
  k(.045,{tw:.22,hyaw:.32,py:1.07,pz:.08,lean:.32,roll:-.30,R:[-.16,1.92,.54],rd:[-.10,.30,.94],rn:[-.55,-.80,.20],L:[.18,1.18,.26]}),
  k(.11,{tw:.55,hyaw:.45,py:1.0,pz:.07,lean:.46,roll:-.18,R:[.00,1.48,.72],rd:[.04,-.56,.82],rn:[-.80,-.50,-.30],L:[.16,1.14,.24]}),
  k(.20,{tw:.85,hyaw:.55,py:.88,pz:.05,lean:.52,roll:-.06,R:[.26,1.04,.58],rd:[.34,-.90,.20],rn:[-.90,-.35,.0],L:[.18,1.16,.20]}),
  k(.34,{tw:1.0,hyaw:.55,py:.82,pz:.03,lean:.44,R:[.40,.86,.34],rd:[.42,-.62,-.66],rn:[-.88,-.1,-.45],L:[.20,1.18,.22]}),
  k(.52,{tw:.8,hyaw:.38,py:.86,pz:.02,lean:.28,R:[.34,.94,.32],rd:[.36,-.38,-.85],rn:[-.9,.1,-.42],L:[.22,1.16,.28]})],
  // drives up off both feet, lands on the left one inside the court, right leg kicks back then steps through
  R:[[-1.6,-.10,0,-.34,-1.5],[-.66,-.10,0,-.34,-1.5],[-.52,-.10,.05,-.12,-1.35],[-.40,-.10,0,.04,-1.2],[-.12,-.10,.02,.05,-1.0],[.0,-.13,.24,.06,-.7],[.12,-.16,.48,.10,-.45],[.24,-.18,.50,.26,-.3],[.42,-.22,.16,.84,-.15],[.54,-.24,0,1.02,-.1]],
  L:[[-1.6,.06,0,.20,-.75],[-.12,.06,0,.20,-.7],[.0,.08,.20,.32,-.5],[.10,.10,.15,.60,-.35],[.20,.11,0,.84,-.3],[.44,.11,0,.84,-.1]]}
};
RAW.smash={out:[.5,.95],in:[-1.25,-.85],go:[-.22,.24,.30],keys:RAW.serve.keys.filter(q=>q.t>-.6).map(q=>({...q})),
  R:[[-.48,-.18,0,-.26,-1.4],[-.12,-.18,0,-.26,-1.2],[0,-.16,.18,-.14,-.8],[.12,-.18,.30,.12,-.45],[.28,-.22,0,.42,-.2]],
  L:[[-.42,.10,0,.24,-.7],[-.12,.10,0,.24,-.6],[.0,.12,.16,.16,-.4],[.12,.14,.14,.02,-.3],[.24,.14,0,-.02,-.3],[.44,.16,.06,.14,-.2],[.6,.18,0,.34,-.1]]};
RAW.smash.keys.unshift(k(-.95,{tw:-1.3,hyaw:-1.0,py:.9,R:[-.42,1.34,-.12],rd:[-.02,.95,-.25],rn:[.95,0,.1],L:[-.05,1.72,.44],open:1}));
/* ---------- hitting at the end of a slide ----------
   What the pros do: get low, spread the feet, keep the knees bent and the chest back against the slide. The outside foot leads and the other one drags behind on its toe.
   Topspin waits until the slide is nearly over. A slice or a scoop is hit while still sliding.
   lead and trail are drawn along the way he's going: [time, ahead, toward the open side, height, turn, tilt of the foot], measured from his body */
export const SLIDE={
 W:{t:.40,q:.14,lead:[[-.42,.34,.0,.03,.55,-.30],[-.33,.46,0,0,.55,-.12],[-.12,.60,0,0,.5,0],[0,.61,0,0,.45,0],[.16,.60,0,0,.35,0],[.30,.54,0,0,.2,0]],
      trail:[[-.36,-.40,.03,.05,-.2,.7],[-.28,-.58,.05,0,-.2,.75],[-.12,-.80,.06,0,-.25,.95],[0,-.82,.06,0,-.2,1.0],[.14,-.66,.06,0,-.1,.9],[.26,-.44,.04,.05,0,.6],[.36,-.24,.02,0,0,0]]},
 D:{t:.54,q:.42,out:.35,lead:[[-.56,.28,-.05,.05,.9,-.40],[-.46,.42,-.06,0,.9,-.18],[-.16,.67,-.08,0,.9,0],[0,.73,-.08,0,.9,0],[.20,.72,-.08,0,.9,0],[.36,.62,-.06,0,.8,0]],
      trail:[[-.48,-.32,.14,.07,.55,.7],[-.38,-.56,.20,0,.5,.95],[-.16,-.84,.24,0,.45,1.1],[0,-.90,.25,0,.45,1.15],[.20,-.82,.24,0,.45,1.1],[.34,-.50,.12,.06,.4,.8],[.46,-.22,.10,0,.3,0]]},
 X:{t:.42,q:.42,lead:[[-.44,.32,.0,.04,.75,-.35],[-.35,.46,0,0,.75,-.15],[-.10,.72,0,0,.7,0],[0,.80,0,0,.7,0],[.20,.80,0,0,.7,0],[.42,.66,0,0,.6,0],[.55,.52,0,0,.5,0]],
      trail:[[-.38,-.36,.05,.06,.1,.7],[-.28,-.60,.07,0,.1,.95],[-.10,-.86,.08,0,.05,1.1],[0,-.92,.08,0,0,1.15],[.22,-.84,.08,0,0,1.1],[.42,-.50,.06,.05,.1,.8],[.56,-.20,.04,0,.2,0]]}};
const sit=(t,a)=>t<-.5?0:t<-.24?a*(t+.5)/.26:t<.18?a:t<.5?a*(.5-t)/.32:0;
const wide=(id,lead,o)=>{const q=RAW[id];RAW[id+'W']={...q,out:[.46,.92],slide:'W',lead,keys:q.keys.map(x=>{const d=sit(x.t,o.dip),h=x.hyaw*(o.open??1)+(o.turn||0),e=d/o.dip;return{...x,py:x.py-d,hyaw:x.hyaw+(h-x.hyaw)*e,lean:x.lean-.03*e,roll:x.roll+(o.roll||0)*e,R:[x.R[0]+(o.out||0)*e,x.R[1]-d*.55,x.R[2]],...(x.L?{L:[x.L[0],x.L[1]-d*.6,x.L[2]]}:{})}})}};
wide('fh','R',{dip:.115,open:.55,roll:-.10,out:-.04});wide('bh','L',{dip:.115,open:.55,roll:.10,out:.04});
wide('sfh','R',{dip:.10,open:.7,roll:-.04,out:-.06});wide('sbh','R',{dip:.10,open:1,roll:.04,out:.06});
// the scoop: a long lunge onto the right foot, racket out in front and under the ball, left arm thrown back for balance
RAW.dfh={out:[.50,.95],in:[-.80,-.42],slide:'D',lead:'R',keys:[
  k(-.85,{tw:-.30,hyaw:-.12,py:.83,lean:.30,R:[-.36,1.08,.36],rd:[-.15,.85,.50],rn:[.50,.20,.80],L:[.30,1.04,.30]}),
  k(-.42,{tw:-.55,hyaw:-.22,py:.735,lean:.36,roll:.04,R:[-.50,.97,.34],rd:[-.45,.45,.77],rn:[.34,.78,.45],L:[.24,1.08,.38]}),
  k(-.24,{tw:-.56,hyaw:-.24,py:.64,lean:.44,roll:.12,R:[-.60,.80,.40],rd:[-.76,.12,.64],rn:[.24,.94,.24],L:[.56,1.16,.04]}),
  k(-.12,{tw:-.46,hyaw:-.20,py:.59,pz:.02,lean:.49,roll:.15,R:[-.58,.67,.53],rd:[-.74,-.14,.66],rn:[.10,.96,.26],L:[.70,1.20,-.10]}),
  k(0,{tw:-.30,hyaw:-.14,py:.57,pz:.03,lean:.52,roll:.15,R:[-.50,.63,.67],rd:[-.68,-.12,.72],rn:[.05,.93,.36],L:[.76,1.22,-.20]}),
  k(.08,{tw:-.14,hyaw:-.08,py:.57,pz:.03,lean:.51,roll:.13,R:[-.40,.74,.77],rd:[-.50,.20,.84],rn:[.05,.97,-.15],L:[.76,1.24,-.22]}),
  k(.20,{tw:.06,hyaw:-.04,py:.605,pz:.02,lean:.47,roll:.06,R:[-.20,.92,.79],rd:[-.15,.55,.82],rn:[.0,.82,-.55],L:[.58,1.08,-.24]}),
  k(.40,{tw:.08,py:.70,lean:.36,R:[-.20,1.02,.60],rd:[.10,.72,.68],rn:[.10,.69,-.72],L:[.44,1.06,.02]}),
  k(.62,{tw:.02,py:.80,lean:.27,R:[-.16,1.04,.46],rd:[.30,.76,.56],rn:[.15,.55,-.82],L:[.28,1.04,.28]})]};
RAW.dbh={out:[.50,.95],in:[-.80,-.42],slide:'D',lead:'R',keys:[
  k(-.85,{tw:.35,hyaw:.20,py:.83,lean:.30,two:.24,R:[.0,1.08,.42],rd:[.20,.88,.42],rn:[-.50,.20,.80]}),
  k(-.42,{tw:.98,hyaw:.55,py:.735,lean:.36,roll:-.04,two:.24,R:[.32,1.02,.34],rd:[.34,.58,.74],rn:[-.34,.78,.45]}),
  k(-.24,{tw:1.10,hyaw:.60,py:.64,lean:.44,roll:-.12,R:[.50,.82,.40],rd:[.72,.14,.68],rn:[-.24,.94,.24],L:[.40,1.24,-.30]}),
  k(-.12,{tw:1.08,hyaw:.58,py:.59,pz:.02,lean:.49,roll:-.15,R:[.50,.68,.53],rd:[.72,-.13,.68],rn:[-.10,.96,.26],L:[.24,1.26,-.56]}),
  k(0,{tw:.98,hyaw:.54,py:.57,pz:.03,lean:.52,roll:-.15,R:[.44,.64,.66],rd:[.68,-.12,.72],rn:[-.05,.93,.36],L:[.12,1.26,-.66]}),
  k(.08,{tw:.86,hyaw:.50,py:.57,pz:.03,lean:.51,roll:-.13,R:[.34,.74,.77],rd:[.50,.20,.84],rn:[-.05,.97,-.15],L:[.12,1.26,-.66]}),
  k(.20,{tw:.66,hyaw:.44,py:.605,pz:.02,lean:.47,roll:-.06,R:[.12,.92,.78],rd:[.15,.55,.82],rn:[.0,.82,-.55],L:[.51,1.08,-.44]}),
  k(.40,{tw:.38,hyaw:.26,py:.70,lean:.36,R:[-.04,1.02,.60],rd:[.02,.72,.69],rn:[-.10,.69,-.72],L:[.44,1.06,-.16]}),
  k(.62,{tw:.10,hyaw:.08,py:.80,lean:.27,R:[-.10,1.04,.46],rd:[.25,.78,.56],rn:[-.10,.55,-.82],L:[.28,1.04,.26]})]};
// flat out for one he can't get to: everything he's got, the ball goes by, and he looks back at it
RAW.xfh={out:[.72,1.20],in:[-.62,-.26],slide:'X',lead:'R',keys:[
  k(-.62,{tw:-.40,hyaw:-.55,py:.82,lean:.28,R:[-.40,1.10,.30],rd:[-.30,.85,.42],rn:[.5,.1,.85],L:[.26,1.06,.28]}),
  k(-.26,{tw:-.38,hyaw:-.50,py:.70,px:-.08,lean:.28,roll:.22,R:[-.66,1.00,.30],rd:[-.76,.40,.50],rn:[.45,-.1,.88],L:[.34,1.22,.02]}),
  k(-.09,{tw:-.32,hyaw:-.44,py:.605,px:-.15,lean:.27,roll:.40,R:[-.90,.88,.30],rd:[-.95,.02,.30],rn:[.28,.0,.96],L:[.44,1.36,-.10]}),
  k(0,{tw:-.30,hyaw:-.42,py:.575,px:-.19,lean:.27,roll:.47,R:[-.99,.80,.30],rd:[-.98,-.08,.16],rn:[.15,-.05,.98],L:[.48,1.38,-.14]}),
  k(.13,{tw:-.55,hyaw:-.46,py:.575,px:-.20,lean:.31,roll:.45,R:[-.97,.72,.14],rd:[-.93,-.30,-.18],rn:[-.10,-.1,.98],L:[.42,1.30,.02]}),
  k(.34,{tw:-1.00,hyaw:-.60,py:.61,px:-.14,lean:.40,roll:.26,R:[-.76,.72,-.06],rd:[-.62,-.74,-.25],rn:[-.3,-.1,.94],L:[.02,1.02,.42]}),
  k(.62,{tw:-1.05,hyaw:-.66,py:.72,px:-.04,lean:.40,roll:.08,R:[-.50,.80,-.04],rd:[-.36,-.90,.05],rn:[-.5,.1,.85],L:[-.06,.84,.42]}),
  k(1.0,{tw:-.70,hyaw:-.45,py:.85,lean:.22,R:[-.40,.86,.06],rd:[-.25,-.90,.30],rn:[-.5,.1,.85],L:[.16,.86,.30]})]};
RAW.xbh={out:[.72,1.20],in:[-.62,-.26],slide:'X',lead:'R',keys:[
  k(-.62,{tw:.60,hyaw:.55,py:.82,lean:.28,R:[.10,1.10,.40],rd:[.30,.85,.42],rn:[-.5,.1,.85],L:[.30,1.06,.20]}),
  k(-.26,{tw:.95,hyaw:.70,py:.70,px:.08,lean:.28,roll:-.22,R:[.52,1.00,.36],rd:[.76,.40,.50],rn:[-.45,-.1,.88],L:[.34,1.18,-.22]}),
  k(-.09,{tw:1.05,hyaw:.72,py:.605,px:.15,lean:.27,roll:-.40,R:[.78,.88,.34],rd:[.95,.02,.30],rn:[-.28,.0,.96],L:[.20,1.30,-.52]}),
  k(0,{tw:1.05,hyaw:.72,py:.575,px:.19,lean:.27,roll:-.47,R:[.88,.80,.33],rd:[.98,-.08,.16],rn:[-.15,-.05,.98],L:[.14,1.34,-.58]}),
  k(.13,{tw:1.22,hyaw:.76,py:.575,px:.20,lean:.31,roll:-.45,R:[.88,.72,.17],rd:[.93,-.30,-.18],rn:[.10,-.1,.98],L:[.10,1.28,-.56]}),
  k(.34,{tw:1.45,hyaw:.86,py:.61,px:.14,lean:.40,roll:-.26,R:[.70,.72,.02],rd:[.62,-.74,-.25],rn:[.3,-.1,.94],L:[.26,1.02,-.34]}),
  k(.62,{tw:1.25,hyaw:.80,py:.72,px:.04,lean:.40,roll:-.08,R:[.40,.80,.16],rd:[.36,-.90,.05],rn:[.5,.1,.85],L:[.40,.86,-.06]}),
  k(1.0,{tw:.70,hyaw:.45,py:.85,lean:.22,R:[-.06,.86,.32],rd:[.10,-.90,.36],rn:[.3,.1,.9],L:[.38,.86,.06]})]};
for(const id in RAW){const q=RAW[id];if(!q.slide)continue;const Z=SLIDE[q.slide];q.R=[[Math.min(Z.lead[0][0],Z.trail[0][0]),0,0,0,0],[.36,0,0,0,0]];q.L=q.R}
/* ---------- smooth curves through the pictures. The arm is stored relative to the shoulder and turns with the trunk, so the hand travels in arcs ---------- */
export const STROKE={};
const VEC=['A','rd','rn','B'];
for(const id in RAW){const q=RAW[id];const K=q.keys.map(o=>{const s=shoulder(o,-1,REF),l=shoulder(o,1,REF),two=o.two;const rd=nrm(o.rd),Lh=o.L||add(o.R,rd.map(v=>v*two));return{t:o.t,...Object.fromEntries(NUM.map(n=>[n,o[n]])),two:o.L?0:1,grip:two||0,A:rotY(sub(o.R,s),-o.tw),rd:rotY(rd,-o.tw),rn:rotY(nrm(o.rn),-o.tw),B:rotY(sub(Lh,l),-o.tw)}});
  let gp=K.find(o=>o.grip)?.grip||.11;for(const o of K){if(o.grip)gp=o.grip;else o.grip=gp}
  STROKE[id]={...q,K,in:q.in||[K[0].t-.12,K[0].t+.26]}}
// which face of the racket is which, carried back and forward from the hit, so the hand never has to swap sides
const FACE={fh:1,sfh:1,vfh:1,serve:1,smash:1,bh:-1,sbh:-1,vbh:-1,fhW:1,sfhW:1,dfh:1,xfh:1,bhW:-1,sbhW:-1,dbh:-1,xbh:-1},X3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
for(const id in STROKE){const K=STROKE[id].K;let c=0;K.forEach((o,i)=>{if(Math.abs(o.t)<Math.abs(K[c].t))c=i});const flat=o=>{const d=D3(o.rn,o.rd);o.rn=nrm(o.rn.map((x,i)=>x-o.rd[i]*d))};K.forEach(flat);if(FACE[id]<0)K[c].rn=K[c].rn.map(x=>-x);
  const carry=(a,b)=>{const ax=X3(a.rd,b.rd),s=Math.hypot(...ax),co=D3(a.rd,b.rd);let n=a.rn;if(s>1e-4){const k=ax.map(x=>x/s),u=X3(k,n),d=D3(k,n)*(1-co);n=n.map((x,i)=>x*co+u[i]*s+k[i]*d)}if(D3(n,b.rn)<0)b.rn=b.rn.map(x=>-x);b.rn=nrm(b.rn.map((x,i)=>x*.45+n[i]*.55));flat(b)};
  for(let i=c;i>0;i--)carry(K[i],K[i-1]);for(let i=c;i<K.length-1;i++)carry(K[i],K[i+1])}
const N2=[...NUM,'grip'];
const herm=(p0,p1,p2,p3,t0,t1,t2,t3,u)=>{const h=t2-t1,m1=t0==null?(p2-p1):((p1-p0)/(t1-t0)*(t2-t1)+(p2-p1)/(t2-t1)*(t1-t0))/(t2-t0)*h,m2=t3==null?0:((p2-p1)/(t2-t1)*(t3-t2)+(p3-p2)/(t3-t2)*(t2-t1))/(t3-t1)*h,a=u*u,b=a*u;return(2*b-3*a+1)*p1+(b-2*a+u)*m1*(t0==null?.0:1)+(-2*b+3*a)*p2+(b-a)*m2};
export function stroke(id,f,sx=REF){             // the body at f seconds from contact
  const{K}=STROKE[id],n=K.length;f=S(f,K[0].t,K[n-1].t);let i=0;while(i<n-2&&f>K[i+1].t)i++;const a=K[i-1],b=K[i],c=K[i+1],d=K[i+2],u=(f-b.t)/(c.t-b.t),g=(x,y,z,w)=>herm(x,y,z,w,a?.t,b.t,c.t,d?.t,u),P={};
  for(const q of N2)P[q]=g(a?.[q]??0,b[q],c[q],d?.[q]??0);P.two=lerp(b.two,c.two,S(u*1.6-.3));P.open=S(P.open);
  for(const q of VEC)P[q]=[0,1,2].map(j=>g(a?.[q][j]??0,b[q][j],c[q][j],d?.[q][j]??0));
  const w=v=>rotY(v,P.tw);P.R=add(shoulder(P,-1,sx),w(P.A));P.L=add(shoulder(P,1,sx),w(P.B));P.rd=nrm(w(P.rd));P.rn=nrm(w(P.rn));return P;
}
export const sweet=(id,f=0,sx=REF)=>{const P=stroke(id,f,sx);return add(P.R,P.rd.map(v=>v*RK))};
export const shift=(id,f)=>{const g=STROKE[id].go;return g?g[2]*sm(g[0],g[1],f):0};
/* ---------- footwork: every step is planned, so a foot on the ground stays where it is ---------- */
const W0=.335,clampA=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Plan{
  // o: at(t)->[x,y] the body's path on the court, T, face, s scale, feet {R,L:[x,y,yaw]}, split [take off, land], prev/hit {id,t,at:[x,y],dir}
  //    first: which way he goes out of the split. walk: when he stops running and walks. turn [t0,t1,angle]: he turns round on the spot. dir is the way he slides
  constructor(o){
    Object.assign(this,o);const s=o.s,V=[],n=Math.ceil((o.T+(o.tail??.9))/.02)+1;this.n=n;const wk=o.walk??1e9,tn=o.turn;
    for(let i=0;i<n;i++){const v=this.vel(i*.02+.05),sp=Math.hypot(...v),a=clampA(Math.atan2(v[0],v[1])-o.face),t=i*.02,w=sm(wk,wk+.35,t),run=lerp(sm(1.25*s,2.7*s,sp),sm(.22*s,.7*s,sp),w);V.push([run*S(a,-2.7,2.7)*lerp(.8,1,w)+(tn?tn[2]*sm(tn[0],tn[1],t)*(1-w*run):0),sp])}
    this.Y=V.map((_,i)=>{let q=0,w=0;for(let j=-7;j<=7;j++){const e=V[S(i+j,0,n-1)],k=8-Math.abs(j);q+=e[0]*k;w+=k}return q/w});
    {const Y=this.Y,A=[...Y],B=[...Y],m=.17;for(let i=1;i<n;i++)A[i]=S(Y[i],A[i-1]-m,A[i-1]+m);for(let i=n-2;i>=0;i--)B[i]=S(Y[i],B[i+1]-m,B[i+1]+m);for(let i=0;i<n;i++)Y[i]=(A[i]+B[i])/2}       // nobody spins round in an instant
    this.F={R:[],L:[]};this.end={R:null,L:null};let t0=o.t0??0;
    const init={R:o.feet?.R,L:o.feet?.L},off=(f,t,m=1)=>{const y=this.yaw(t),p=this.at(t),sd=f==='R'?-1:1,q=rotY([sd*W0*s*m,0,0],y);return[p[0]+q[0],p[1]+q[2],y]};
    for(const f of['R','L'])init[f]??=off(f,t0);
    const slide=(st,f)=>{const S2=STROKE[st.id],Z=SLIDE[S2.slide],lead=f===S2.lead,L=Z[lead?'lead':'trail'],d=st.dir,m=FACE[st.id]>0?1:-1,p=[d[1]*m,-d[0]*m],a=clampA(Math.atan2(d[0],d[1])-o.face),out=[],e=L.at(-1)[0],n=Math.ceil((e-L[0][0])/.03);
      for(let i=0;i<=n;i++){const u=L[0][0]+(e-L[0][0])*i/n;let j=0;while(j<L.length-2&&u>L[j+1][0])j++;const A=L[j],B=L[j+1],v=S((u-A[0])/(B[0]-A[0])),g=k=>lerp(A[k],B[k],v*v*(3-2*v)*.5+v*.5),q=this.at(st.t+u);out.push([st.t+u,q[0]+(d[0]*g(1)+p[0]*g(2))*s,q[1]+(d[1]*g(1)+p[1]*g(2))*s,o.face+a*g(4)+(lead?0:(Z.out||0)*(f==='L'?1:-1)),g(3)*s,g(5),lead?.85:.2])}return out};
    const key=(st,f)=>{const S2=STROKE[st.id],A=st.at;if(S2.slide&&st.dir)return slide(st,f);const back=S2.R[0][0]<S2.L[0][0]?'R':'L',q=st.run?S2[f].map((r,i)=>i?r:[Math.min(Math.max(r[0],f===back?-.17:-.06),S2[f][1][0]-.03),...r.slice(1)]):S2[f],out=[];   // hitting on the run plants later
      for(const r of q){const w=rotY([r[1]*s,0,r[3]*s],o.face);out.push([st.t+r[0],A[0]+w[0],A[1]+w[2],o.face+r[4],r[2]*s])}return out};
    const put=(f,a,b,t0,t1,h,k,x)=>this.F[f].push({a,b,t0,t1,h,k,x}),ex=(a,b)=>a.length>5?[a[5],b[5],a[6]]:null;
    let from=t0;const cur={R:{p:init.R,free:t0},L:{p:init.L,free:t0}};
    if(o.prev)for(const f of['R','L']){const q=key(o.prev,f);let last=cur[f].p;const away=t=>{const p=this.at(t);let c=q[0];for(const r of q)if(r[0]<=t)c=r;return Math.hypot(c[1]-p[0],c[2]-p[1])>.60*s};for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(b[0]<=t0)continue;if(a.length<6&&a[0]>.14&&(away(a[0])||away(b[0])&&b[0]-a[0]>.2))break;
        // he's already off after the next ball: the foot comes up as soon as the body has left it behind
        if(a.length<6&&b[0]>.12&&away(b[0])){let tc=Math.max(a[0],.10);while(tc<b[0]&&!away(tc))tc+=.01;if(tc<b[0]-.02){const u=S((tc-a[0])/(b[0]-a[0])),e=u*u*(3-2*u),m=[1,2,3].map(j=>lerp(a[j],b[j],e)),h=lerp(a[4],b[4],e);if(tc>a[0]+.02)put(f,a.slice(1,4),m,a[0],tc,[a[4],h],1);cur[f].free=Math.max(cur[f].free,tc);last=m;break}}
        put(f,a.slice(1,4),b.slice(1,4),a[0],b[0],[a[4],b[4]],1,ex(a,b));cur[f].free=Math.max(cur[f].free,b[0]);last=b.slice(1,4)}cur[f].p=last}
    const plant={};if(o.hit)for(const f of['R','L']){const q=key(o.hit,f);plant[f]={q,t:q[0][0],p:q[0].slice(1,4)}}
    let sp0=o.split,done={},last=null;const stop=o.hit&&!o.on?Math.max(plant.R.t,plant.L.t):o.T+(o.tail??.9)-.1;
    const rows=(f,q)=>{for(let i=0;i<q.length-1;i++)put(f,q[i].slice(1,4),q[i+1].slice(1,4),q[i][0],q[i+1][0],[q[i][4],q[i+1][4]],1,ex(q[i],q[i+1]));cur[f].p=q.at(-1).slice(1,4);cur[f].free=q.at(-1)[0]};
    for(let t=t0;t<stop+.005;t+=.01){
      const v=this.vel(t+.09),sp=Math.hypot(...v)/s,wa=sm(wk,wk+.35,t),run=sm(1.25,2.7,sp)*(1-wa),D=lerp(lerp(.27,.19,S(sp/3.4)),.40,wa);
      if(sp0&&t>=sp0[0]){const l=sp0[1];for(const f of['R','L']){if(done[f]||cur[f].free>t+.05)continue;if(plant[f]&&plant[f].t<l+.12)continue;const go=o.first?S(clampA(Math.atan2(o.first[0],o.first[1])-o.face),-1.6,1.6):0,near=go&&(f==='L')===(go>0),p=off(f,l+.04,1.26),tl=l+(near?.035:-.015);if(near)p[2]+=go*.42;put(f,cur[f].p,p,Math.max(t,cur[f].free),tl,0);cur[f].p=p;cur[f].free=tl}sp0=null;last=null;continue}
      for(const f of['R','L'])if(plant[f]&&!done[f]){const d=Math.min(.24,Math.max(.10,plant[f].t-cur[f].free)),e=Math.hypot(plant[f].p[0]-cur[f].p[0],plant[f].p[1]-cur[f].p[1]);if(t>=plant[f].t-d-.005){done[f]=1;const a=Math.max(cur[f].free,Math.min(t,plant[f].t-.06));put(f,cur[f].p,plant[f].p,a,plant[f].t,Math.min(.10,.03+e/s*.12)*s);cur[f].p=plant[f].p;cur[f].free=plant[f].t;last=f;if(o.on){rows(f,plant[f].q);plant[f]=null;done[f]=0}}}
      if(sp0&&t>sp0[0]-.16)continue;
      const DF=f=>plant[f]?Math.min(D,plant[f].t-.12-t):D,C=['R','L'].filter(f=>!done[f]&&cur[f].free<=t&&DF(f)>=.11).map(f=>{const tl=t+DF(f),p=off(f,tl+D*.5*S(sp),lerp(lerp(1,.42,run),.34,wa*S(sp*1.6)));return{f,p,e:Math.hypot(p[0]-cur[f].p[0],p[1]-cur[f].p[1])/s}}).sort((a,b)=>b.e-a.e);
      let c=C[0];if(c&&c.f===last&&C[1]&&C[1].e>.10)c=C[1];if(!c||c.e<lerp(.15,.1,S(sp)))continue;
      const o2=c.f==='R'?'L':'R',lf=cur[o2].free-t,over=lerp(0,.075,S((sp-1.6)/1.4))*(1-wa);if(lf>over)continue;
      const d=DF(c.f);put(c.f,cur[c.f].p,c.p,t,t+d,(.035+.07*S(c.e)+.15*run)*s*S(d/D,.5,1));cur[c.f].p=c.p;cur[c.f].free=t+d;last=c.f;
    }
    for(const f of['R','L'])if(plant[f]){if(!done[f])cur[f].p=plant[f].p;rows(f,plant[f].q)}
    this.init=init;
  }
  vel(t){const a=this.at(Math.max(0,t-.03)),b=this.at(Math.max(0,t-.03)+.06);return[(b[0]-a[0])/.06,(b[1]-a[1])/.06]}
  acc(t){const a=this.vel(t-.05),b=this.vel(t+.07);return[(b[0]-a[0])/.12,(b[1]-a[1])/.12]}
  turn(t){const q=S(t/.02,0,this.n-1.01),i=Math.floor(q);return lerp(this.Y[i],this.Y[i+1],q-i)}
  yaw(t){return this.face+this.turn(t)}
  foot(f,t){                                     // {x,y,h,yaw,pitch,w} w is how much weight it can take
    const L=this.F[f];let c=null;for(const q of L)if(q.t0<=t)c=q;if(!c){const p=this.init[f];return{x:p[0],y:p[1],h:0,yaw:p[2],pitch:0,w:1}}
    if(t>=c.t1){const h=Array.isArray(c.h)?c.h[1]:0;return{x:c.b[0],y:c.b[1],h,yaw:c.b[2],pitch:h>.02?.5:0,w:h>.02?0:1}}
    const u=(t-c.t0)/(c.t1-c.t0),dy=clampA(c.b[2]-c.a[2]);
    if(c.k){const X=c.x,e=X?u:u*u*(3-2*u),h=lerp(c.h[0],c.h[1],e),mv=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1])/this.s;if(X)return{x:lerp(c.a[0],c.b[0],e),y:lerp(c.a[1],c.b[1],e),h,yaw:c.a[2]+dy*e,pitch:lerp(X[0],X[1],e),w:h>.02*this.s?0:X[2],slide:1,v:mv/(c.t1-c.t0)};return{x:lerp(c.a[0],c.b[0],e),y:lerp(c.a[1],c.b[1],e),h,yaw:c.a[2]+dy*e,pitch:S(h/this.s*2.4,0,.95)*(c.h[1]<c.h[0]?.6:1),w:h>.03*this.s?0:mv>.05?.6:1}}
    const e=u*u*u*(u*(u*6-15)+10),d=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1])/this.s;
    return{x:lerp(c.a[0],c.b[0],e),y:lerp(c.a[1],c.b[1],e),h:c.h*Math.pow(Math.sin(PI*Math.pow(u,.9)),.9),yaw:c.a[2]+dy*e,pitch:(.75*Math.sin(PI*Math.min(1,u*1.5))-.28*Math.sin(PI*S((u-.55)/.45)))*S(d*1.4,.15,1),w:u>.86?(u-.86)/.14:u<.12?1-u/.12:0}
  }
}
