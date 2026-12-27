/* ---------- your level. The game and the server both run this file, so they always agree ----------
   It moves after every single point, the way chess ratings do. r is the number behind the level you see. f is how your last dozen points went.
   Lose more than half of them and he quietly eases off, a little at a time. Win again and he's back.
   A rival has a rating too, called foe here. Anywhere below, 0 to 3 also works, for coach, Friendly, Serious and Legend */
const Rate=(()=>{
const T=typeof module!=='undefined'?require('./tune.js'):{TUNE},C=T.TUNE.elo,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,R=v=>v<=3?C.foe[v]:v;
// where a rating sits between the four levels: 900 is 1, 1050 is one and a half
const at=foe=>{foe=clamp(R(foe),C.foe[0],C.foe[3]);let i=0;while(i<2&&foe>=C.foe[i+1])i++;return i+(foe-C.foe[i])/(C.foe[i+1]-C.foe[i])},mid=(L,v)=>{const i=Math.min(2,Math.floor(v));return lerp(L[i],L[i+1],v-i)};
const E={at,mid,start:()=>({r:1000,f:.5,n:0}),odds:(e,foe,ease=0)=>1/(1+10**((lerp(R(foe),C.foe[0],ease)-e.r)/1000)),
  point(e,foe,won,ease=0){const x=E.odds(e,foe,ease),up=e.r+C.k*((won?1:0)-x);return{r:clamp(won?Math.max(e.r,Math.min(up,mid(C.cap,at(foe)))):up,500,2600),f:e.f+((won?1:0)-e.f)*C.memory,n:e.n+1}},
  // a new match starts closer to even
  fresh:e=>({...e,f:.5+(e.f-.5)*.6}),
  ease:(e,foe)=>clamp((C.below-e.f)/C.soon,0,1)*mid(C.help,at(foe)),
  // real beginners make about twice the mistakes the first version was tuned for, so everybody starts against somebody much easier. n is how many points they've played
  rookie:(r,n)=>n==null?0:C.rookie[0]*clamp(1-n/C.rookie[1],0,1)*clamp((C.rookie[2]-r)/80,0,1),
  // rivals grow with you. For somebody new, the next star is a small step up. For a strong player it's a big one
  // up is how many tour matches in a row you've won 2-0. Each one makes the next rival tougher
  foe(r,star,n,up=0){const q=C.star[clamp(star,1,3)-1];return Math.round(Math.min(C.foe[3],clamp(lerp(q[0],q[1],(r-1000)/550)-E.rookie(r,n),C.foe[0],q[1])+C.step*clamp(up|0,0,3)))},
  // the daily rival plays a touch under your level, in steps small enough to fit in a friend's code
  daily:(r,n)=>760+30*Math.round((clamp(clamp(r-90,880,1500)-E.rookie(r,n),580,1500)-760)/30),
  // what people see: club tennis levels, 2.0 for somebody new up to 7.0. Beating easy rivals only gets you so far (cap above)
  club(r=1000){const S=C.steps;let i=0;while(i<S.length&&r>=S[i])i++;const lo=i?S[i-1]:S[0]-140,hi=S[i];return{at:(2+i/2).toFixed(1),next:hi?(2.5+i/2).toFixed(1):null,part:hi?clamp((r-lo)/(hi-lo),0,.99):1}}};
return E})();
if(typeof module!=='undefined')module.exports=Rate;
