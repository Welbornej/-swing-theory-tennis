/* ---------- your level. The game and the server both run this file, so they always agree ----------
   It moves after every single point, the way chess ratings do. r is the number behind the level you see. f is how your last dozen points went.
   Lose more than half of them and he quietly eases off, a little at a time. Win again and he's back.
   A rival has a rating too, called foe here. Anywhere below, 0 to 3 also works, for coach, Friendly, Serious and Legend. The fifth strength, TOP, is the 7.0 game */
const Rate=(()=>{
const T=typeof module!=='undefined'?require('./tune.js'):{TUNE},C=T.TUNE.elo,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,R=v=>v<=3?C.foe[v]:v,N=C.foe.length-1,TOP=C.foe[N];
// what beating him is worth. From Legend up to the 7.0 game the ball gets much faster, but a robot that sees everything only does a little worse, so he counts for less than his number says.
// Without this, anybody could pick 7.0, lose most points and still be rated a 6.5
const worth=f=>f>C.worth[0]?C.worth[0]+(f-C.worth[0])*C.worth[1]:f;
// where a rating sits between the strengths: 900 is 1, 1050 is one and a half
const at=foe=>{foe=clamp(R(foe),C.foe[0],TOP);let i=0;while(i<N-1&&foe>=C.foe[i+1])i++;return i+(foe-C.foe[i])/(C.foe[i+1]-C.foe[i])},mid=(L,v)=>{const i=Math.min(N-1,Math.floor(v));return lerp(L[i],L[i+1],v-i)};
const E={at,mid,TOP,start:()=>({r:1000,f:.5,n:0}),odds:(e,foe,ease=0)=>1/(1+10**((lerp(worth(R(foe)),C.foe[0],ease)-e.r)/1000)),
  // l: a level you've only just chosen moves faster until it fits
  point(e,foe,won,ease=0,l=null){const x=E.odds(e,foe,ease),up=e.r+C.k*(1+2*E.fresh2(l,e.n))*((won?1:0)-x);return{r:clamp(won?Math.max(e.r,Math.min(up,mid(C.cap,at(foe)))):up,500,2600),f:e.f+((won?1:0)-e.f)*C.memory,n:e.n+1}},
  // a new match starts closer to even
  fresh:e=>({...e,f:.5+(e.f-.5)*.6}),
  // he eases off when you're losing. And in the first couple of games at a level you chose, he starts out easier than he looks
  ease:(e,foe,l=null)=>{const w=l?.hold?0:E.fresh2(l,e.n),f=R(foe);return Math.max(clamp((C.below-e.f)/C.soon,0,1)*mid(C.help,at(foe)),w?clamp(w*lerp(C.warm[0],C.warm[1],clamp((l.r-880)/710,0,1))/Math.max(60,f-C.foe[0]),0,.92):0)},
  // real beginners make about twice the mistakes the first version was tuned for, so everybody starts against somebody much easier. n is how many points they've played
  rookie:(r,n)=>n==null?0:C.rookie[0]*clamp(1-n/C.rookie[1],0,1)*clamp((C.rookie[2]-r)/80,0,1),
  /* a level somebody chose, in the quiz or in the settings: {r, at: when, n: how many points they'd played, how}. low is on when it was a step down.
     Only the ratings in C.pick can be chosen, 2.0 to 7.0. hold is on when rivals should stay right there, however the matches go */
  chosen:l=>l&&typeof l==='object'&&C.pick.includes(l.r)&&l.at>0?{r:l.r,at:Math.round(l.at),n:Math.max(0,Math.round(+l.n||0)),how:l.how==='quiz'?'quiz':'pick',...(l.low?{low:1}:{}),...(l.hold?{hold:1}:{})}:null,
  // how many points before a level somebody chose counts on the board. Past 5.0 it takes longer, so nobody can just pick a 7.0 and sit at the top
  wait:l=>Math.round(C.board+Math.max(0,l.r-C.high[0])*C.high[1]),
  // 1 right after choosing, down to 0 a couple of games later
  fresh2:(l,n)=>l?clamp(1-((n|0)-l.n)/C.settle,0,1):0,settling:(l,n)=>!!l&&(n|0)-l.n<C.settle,counts:(l,n)=>!l||(n|0)-l.n>=E.wait(l),
  // rivals grow with you. For somebody new, the next star is a small step up. For a strong player it's a big one
  // up is how many tour matches in a row you've won 2-0. Each one makes the next rival tougher
  // l: a level somebody chose. Rivals stay right around your own rating from then on, up or down, so a 4.0 doesn't have to win through the easy ones first. On hold, they stay around the one you chose
  // once you're past 5.0, everybody keeps getting stronger with you, all the way to TOP
  foe(r,star,n,up=0,l=null){const s=clamp(star,1,3)-1,q=C.star[s],v=l?(l.hold?l.r:r)+C.near[s]:clamp(lerp(q[0],q[1],(r-1000)/550)-E.rookie(r,n),C.foe[0],q[1])+Math.max(0,r-1550);return Math.round(clamp((!l?.hold&&E.settling(l,n)?Math.min(v,r+C.near[1]):v)+(l?.hold?0:C.step*clamp(up|0,0,3)),C.foe[0],TOP))},
  // the rating tiebreaks and tournaments go by. Staying at a level above your own counts here too. Staying at one below doesn't, or the daily board would be easy to win
  base:(r,l)=>l?.hold?Math.max(r,l.r):r,
  // the daily rival plays a touch under your level, in steps small enough to fit in a friend's code
  daily:(r,n)=>760+30*Math.round((clamp(clamp(r-90,880,TOP)-E.rookie(r,n),580,TOP-10)-760)/30),
  // what people see: club tennis levels, 2.0 for somebody new up to 7.0. Beating easy rivals only gets you so far (cap above)
  club(r=1000){const S=C.steps;let i=0;while(i<S.length&&r>=S[i])i++;const lo=i?S[i-1]:S[0]-140,hi=S[i];return{at:(2+i/2).toFixed(1),next:hi?(2.5+i/2).toFixed(1):null,part:hi?clamp((r-lo)/(hi-lo),0,.99):1}}};
return E})();
if(typeof module!=='undefined')module.exports=Rate;
