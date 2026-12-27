/* ---------- the free game, the full game, and the way from one to the other. build.py drops this inside game.js ---------- */
const inApp=()=>!!window.Native,owns=()=>!!st.full||(inApp()?DAY<=Gate.until:Gate.web==='all'),gated=(mode,old)=>Gate.part(mode,old,{own:owns(),app:inApp()}),freeSite=()=>!inApp()&&!owns();
let price=Gate.price,shopSay='';const saw={},count=k=>{if(!saw[k]){saw[k]=1;Folks.tick?.(k)}};
// the app asks the phone's store what this person already has. Founding players are marked once and it stays with their save
async function shopOpen(){
  if(!inApp())return;if(!st.full&&DAY<=Gate.until){st.full='founder';st.fnew=1;save()}
  try{Native.store?.changed?.(q=>{if(q.owned&&!st.full){st.full='bought';save();thanks()}})}catch{}
  try{const q=await Native.store?.state();if(!q)return;if(q.price)price=q.price;if(!st.full&&(q.owned||q.founder)){st.full=q.owned?'bought':'founder';save();if(g.phase==='home')side()}}catch{}}
/* ---------- the offer. It opens with the career, because that's what people want next ---------- */
const LEADS={career:()=>{const r=stop1();return[`${CREW[r.id].name} is waiting`,`Beat every rival on their own court, and each one joins you.`]},cups:()=>['Go win something','Three rounds, one loss and you\'re out. Five trophies, and a new Weekend Cup every Friday.'],drills:()=>{const w=weakOf(st.agg);return w?[`Fix your ${WK[w]}`,`Ten balls on the thing that's costing you points, with ${CREW[fixFor(w).by].name} as your coach.`]:['Get better, ten balls at a time','Twelve drills with the four of them as coaches, and five nearly lost matches to escape from.']}};
const HAVE=k=>`<ul class="have">${[['career',`<b>The career</b>Four rivals, 12 stars, 10 courts`],['cups','<b>Tournaments</b>Five trophies and the Weekend Cup'],['drills','<b>Practice courts</b>12 drills, escapes, and the endless one']].sort((a,b)=>(b[0]===k)-(a[0]===k)).map(([,t])=>`<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg><p>${t}</p></li>`).join('')}</ul>`;
const crewRow=()=>`<div class="crew">${TOUR.map(s=>{const o=has(s.id);return`<div class="${o?'':'off'}"><img class="v" src="img/${s.ven}.jpg" alt="" width="300" height="200"><img class="p" src="img/p-${s.id}.png" alt="${CREW[s.id].name}" width="150" height="170"></div>`}).join('')}</div>`;
function offerHTML(k){
  k=LEADS[k]?k:'career';if(!inApp())return appHTML(k);const[h,t]=LEADS[k]();count('see-offer-'+k);
  return`<h2>${h}</h2>${crewRow()}<p class="lead">${t}</p>${HAVE(k)}<button class="go" data-shop="buy">Get the full game<small>${price}, once. No subscription and no ads</small></button><p class="note" id="shopMsg" role="status">${esc(shopSay)}</p><div class="two"><button class="quiet" data-shop="restore">Restore purchase</button><button class="quiet" data-done="1">Not now</button></div><p class="note">Today's tiebreak, the lessons and Lobbo stay free.</p>`}
/* ---------- on the website: three ways to say it, shown at random and counted, to see which one works ---------- */
const ASK={rival:()=>{const r=TOUR.find(s=>!starsOf(s.id))||TOUR[1];return[`${CREW[r.id].name} is waiting in the app`,'Four rivals, each on their own court. Beat them and they join you.']},streak:()=>{const n=fresh();return[n>1?`Keep your ${n}-day run going`:'Never miss a day','The app reminds you when today\'s tiebreak is up. One a day, only if you haven\'t played.']},iq:()=>[`Keep your level ${club(st.elo.r).at}`,'The app picks up right where you are, with your level, your run and your stats.']};
const askKind=()=>st.ask??=Object.keys(ASK)[Math.floor(Math.random()*3)],early_=()=>DAY<=Gate.until;
const badge=(k,u,t)=>u?`<a class="go shop" href="${u}" target="_blank" rel="noopener" data-tick="tap-${k}-${askKind()}">${t}<small>${early_()?`Free for good if you get it by ${Gate.untilSay}`:'Free to start'}</small></a>`:'';
function appHTML(){
  const k=askKind(),[h,t]=ASK[k](),ios=/iPhone|iPad/.test(navigator.userAgent),and=/Android/.test(navigator.userAgent);count('see-app-'+k);
  return`<h2>${h}</h2>${crewRow()}<p class="lead">${t}</p>${HAVE('career')}${and?'':badge('ios',Gate.ios,'Get it for iPhone')}${ios?'':badge('android',Gate.android,'Get it for Android')}${and&&!Gate.android||!Gate.ios&&!Gate.android?'<p class="lead"><strong>The Android app is on its way.</strong> Today\'s tiebreak is here every day until then.</p>':''}
  <p class="note">${early_()?`Founding players keep the full game free. From ${Gate.after} it's ${Gate.price}, once.`:`The full game is ${Gate.price}, once. No subscription and no ads.`}${Folks.me?.no?` In the app, type ${esc(Folks.me.name)} and ${Folks.me.no} to bring your game with you.`:''}</p><button class="quiet" data-done="1">Keep playing here</button>`}
const appCard=()=>{const k=askKind(),[h,t]=ASK[k]();count('see-card-'+k);return`<button class="go" data-open="offer" data-arg="career">${h}<small>${early_()?`In the app. Free for good if you get it by ${Gate.untilSay}`:'In the app'}</small></button>`};
/* ---------- a founding player hears it once, right after their first win ---------- */
const founderCard=()=>`<div class="found"><p><b>Founding player</b>The full game is yours for good. From ${Gate.after} it's ${Gate.price}.</p><button class="quiet" data-shop="tell">Tell a friend</button></div>`,founderNow=()=>inApp()&&st.full==='founder'&&!!st.fnew&&DAY<=Gate.until&&((st.agg?.m||[0,0])[0]>0);
// the three moments: right after the first rival falls, after the third daily, and when a loss shows a weak spot
const offerCard=()=>{if(owns()||!inApp())return'';const m=match,c=(k,h,t)=>{count('see-card-'+k);return`<button class="quiet fixit" data-open="offer" data-arg="${k}">${h}<small>${t}</small></button>`};if(m.mode==='daily'&&(st.days|0)===3)return c('career','Three days in. Ready for more?','See what\'s in the full game');return''};
async function shopDo(a,b){
  if(a==='tell'){st.fnew=0;save();return tell(b,`I'm playing Swing Theory Tennis. If you get it by ${Gate.untilSay}, the whole game is free for good.\n${Gate.ios||LINK}`)}
  if(!window.Native?.store){shopSay='The store isn\'t answering. Try again in a minute.';return sheet('offer',arg)}
  const old=b.innerHTML;b.disabled=true;shopSay='';try{
    if(a==='buy'){count('tap-buy');const r=await Native.store.buy();if(r.owned){st.full='bought';save();count('buy-full');return thanks()}shopSay=r.pending?'Waiting for approval. It unlocks by itself once that\'s done.':''}
    else{const r=await Native.store.restore();if(r.owned||r.founder){st.full=r.owned?'bought':'founder';save();return thanks()}shopSay='Nothing to restore on this account.'}
  }catch{shopSay='That didn\'t go through. You weren\'t charged. Try again.'}
  b.disabled=false;b.innerHTML=old;const m=$('shopMsg');if(m)m.textContent=shopSay}
function thanks(){shopSay='';Snd.cheer(1.4);sheet('thanks')}
const thanksHTML=()=>{const r=stop1();return`<h2>It's all yours</h2>${crewRow()}<p class="lead">Every rival, every court, every trophy. Thank you for backing a small game.</p><button class="go" data-play="${r.id}">Play ${CREW[r.id].name}<small>${Art.V[r.ven].name}</small></button><div class="two"><button class="quiet" data-open="cups">Tournaments</button><button class="quiet" data-open="drills">Practice courts</button></div>`};
// Apple and Google decide whether to show their rating box. We only ask after a good moment, and not more than once in two months
function rateMe(){const n=(st.agg?.m||[0,0]).reduce((a,b)=>a+b,0);if(!window.Native?.store?.review||n<8||match?.won<3||Date.now()-(st.rated||0)<60*864e5)return;st.rated=Date.now();save();setTimeout(()=>{if(g.phase==='final')Native.store.review().catch(()=>{})},3500)}
