/* ---------- your level. The game and the server both run this file, so they always agree ----------
   It moves after every single point, the way chess ratings do. r is the number behind the level you see. f is how your last dozen points went.
   Lose more than half of them and he quietly eases off, a little at a time. Win again and he's back.
   A rival has a rating too, called foe here. Anywhere below, 0 to 3 also works, for coach, Friendly, Serious and Legend */
const Rate=(()=>{
const T=typeof module!=='undefined'?require('./tune.js'):{TUNE},C=T.TUNE.elo,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,R=v=>v<=3?C.foe[v]:v;
// where a rating sits between the four levels: 900 is 1, 1050 is one and a half
const at=foe=>{foe=clamp(R(foe),C.foe[0],C.foe[3]);let i=0;while(i<2&&foe>=C.foe[i+1])i++;return i+(foe-C.foe[i])/(C.foe[i+1]-C.foe[i])},mid=(L,v)=>{const i=Math.min(2,Math.floor(v));return lerp(L[i],L[i+1],v-i)};
const E={at,mid,start:()=>({r:1000,f:.5,n:0}),odds:(e,foe,ease=0)=>1/(1+10**((lerp(R(foe),C.foe[0],ease)-e.r)/1000)),
  // quick: you've only just chosen your level, so it moves twice as fast until it fits
  point(e,foe,won,ease=0,quick=false){const x=E.odds(e,foe,ease),up=e.r+C.k*(quick?2:1)*((won?1:0)-x);return{r:clamp(won?Math.max(e.r,Math.min(up,mid(C.cap,at(foe)))):up,500,2600),f:e.f+((won?1:0)-e.f)*C.memory,n:e.n+1}},
  // a new match starts closer to even
  fresh:e=>({...e,f:.5+(e.f-.5)*.6}),
  ease:(e,foe)=>clamp((C.below-e.f)/C.soon,0,1)*mid(C.help,at(foe)),
  // real beginners make about twice the mistakes the first version was tuned for, so everybody starts against somebody much easier. n is how many points they've played
  rookie:(r,n)=>n==null?0:C.rookie[0]*clamp(1-n/C.rookie[1],0,1)*clamp((C.rookie[2]-r)/80,0,1),
  /* a level somebody chose, in the quiz or in the settings: {r, at: when, n: how many points they'd played, how}. low is on when it was a step down.
     Only the ratings in C.pick can be chosen, 2.0 to 5.0. Anything higher has to be earned */
  chosen:l=>l&&typeof l==='object'&&C.pick.includes(l.r)&&l.at>0?{r:l.r,at:Math.round(l.at),n:Math.max(0,Math.round(+l.n||0)),how:l.how==='quiz'?'quiz':'pick',...(l.low?{low:1}:{})}:null,
  settling:(l,n)=>!!l&&(n|0)-l.n<C.settle,
  // rivals grow with you. For somebody new, the next star is a small step up. For a strong player it's a big one
  // up is how many tour matches in a row you've won 2-0. Each one makes the next rival tougher
  // l: a level somebody chose. Rivals start next to it, so a 4.0 doesn't have to win through the easy ones first. If you turn out weaker they come down with you.
  // Until the level fits, nobody starts above you, whichever star it's for
  foe(r,star,n,up=0,l=null){const own=l?.r||0,s=clamp(star,1,3)-1,q=C.star[s],a=clamp(lerp(q[0],q[1],(r-1000)/550)-E.rookie(r,n),C.foe[0],q[1]),b=own>1000?Math.min(own,r)+C.near[s]:0,v=Math.max(a,b);return Math.round(Math.min(C.foe[3],(E.settling(l,n)?Math.min(v,r+C.near[1]):v)+C.step*clamp(up|0,0,3)))},
  // the daily rival plays a touch under your level, in steps small enough to fit in a friend's code
  daily:(r,n)=>760+30*Math.round((clamp(clamp(r-90,880,1500)-E.rookie(r,n),580,1500)-760)/30),
  // what people see: club tennis levels, 2.0 for somebody new up to 7.0. Beating easy rivals only gets you so far (cap above)
  club(r=1000){const S=C.steps;let i=0;while(i<S.length&&r>=S[i])i++;const lo=i?S[i-1]:S[0]-140,hi=S[i];return{at:(2+i/2).toFixed(1),next:hi?(2.5+i/2).toFixed(1):null,part:hi?clamp((r-lo)/(hi-lo),0,.99):1}}};
return E})();
if(typeof module!=='undefined')module.exports=Rate;
