/* ---------- a picture to send: the court as it looks right now, what you did, and how to answer it. build.py drops this inside game.js ---------- */
const listOf=L=>L.join(', ').replace(/, ([^,]*)$/,' and $1');
function cardWords(k){
  const m=match,w=m&&m.won>2;if(k==='cup')return{top:'Champion',big:m.cupN.replace(/^The /,''),sub:`Beat ${listOf(cupDraw(m.c).foes.map(q=>CREW[q].name))}`,num:m.shot,unit:'shot score'};
  if(k==='drill')return m.endless?{top:'Last ball standing',big:`${m.score} balls`,sub:'How long can you last?',sq:m.res.slice(0,40)}:{top:`${CREW[m.by].name}'s class`,big:m.d.name,sub:m.pass?starsWord(m.lvl):'Your turn',num:m.score,unit:'out of 100',sq:m.res};
  if(k==='esc')return{top:'Escape room',big:m.e.pts[0]?`Down ${m.e.pts.join('-')}. Won.`:m.e.game?'Down love-40. Held.':'Down 0-4. Won.',sub:`Against ${CREW[m.riv].name}${m.gain?m.try===1?', first try':`, on try ${m.try}`:''}`};
  if(k==='me'){const f=form(st.agg);return{top:Folks.me?.name||'My game',big:`Level ${club(st.elo.r).at}`,sub:f?`Best at ${WK[f[0][0]]}. Working on ${WK[f[1][0]]}.`:'Levels go from 2.0 to 7.0',num:total(),unit:'of 12 stars'}}
  const h=CREW[m.riv].name,f=tie()?m.fin:m.games;return{top:tie()?'Today\'s tiebreak':Art.V[Art.id].name,big:w?`I beat ${h} ${sc(f)}`:`${h} got me ${f[1]}-${f[0]}`,sub:tie()?'Same rival, same bounces. Your turn.':'Your turn.',num:m.score,unit:'shot score',sq:m.av}}
const starsWord=n=>`${n} star${n>1?'s':''}`;
async function cardFile(k){
  await document.fonts?.load('400 90px "Passion One"').catch(()=>{});paint();const src=await new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=World.shot()});
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),q=cardWords(k),s=getComputedStyle(document.documentElement),col=n=>s.getPropertyValue(n).trim(),wall=col('--wall')||'#123a78',f=(n,z)=>`${n>500?n:400} ${z}px ${n>500?'Figtree,system-ui,sans-serif':'"Passion One","Arial Narrow",sans-serif'}`;
  const hh=q.sq?860:900,r=Math.max(W/src.width,hh/src.height),dw=src.width*r,dh=src.height*r;x.fillStyle=wall;x.fillRect(0,0,W,H);x.drawImage(src,(W-dw)/2,Math.min(0,(hh-dh)*.35),dw,dh);x.fillStyle=wall;x.fillRect(0,hh,W,H-hh);const G=x.createLinearGradient(0,hh-150,0,hh);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,wall);x.fillStyle=G;x.fillRect(0,hh-150,W,151);
  const fit=(t,z,w)=>{do x.font=f(400,z);while(x.measureText(t).width>w&&(z-=4)>40);return z},out=(t,a,b,z,fill,lw=.15)=>{x.lineJoin='round';x.lineWidth=z*lw;x.strokeStyle='#10264a';x.strokeText(t,a,b);x.fillStyle=fill;x.fillText(t,a,b)};
  // the name of the game, up in the corner of the court
  x.textAlign='right';x.font=f(400,62);out('Swing Theory Tennis',W-44,92,62,'#fff',.2);x.textAlign='left';
  let y=hh+18;const nw=q.num!=null?250:0;x.font=f(400,44);x.fillStyle='#e6f034';x.fillText(q.top,56,y);y+=100;const z=fit(q.big,112,W-112-nw);x.fillStyle='#fff';x.fillText(q.big,56,y);y+=62;x.font=f(600,38);x.fillStyle='rgba(255,255,255,.86)';let t=q.sub;x.fillText(t,56,y,W-112-nw);
  if(nw){x.textAlign='center';x.font=f(400,170);x.fillStyle='#e6f034';x.fillText(q.num,W-160,hh+128);x.font=f(600,32);x.fillStyle='rgba(255,255,255,.86)';x.fillText(q.unit,W-160,hh+176);x.textAlign='left'}
  if(q.sq?.length){const n=Math.min(40,q.sq.length),per=n>20?20:Math.max(10,n),g=n>20?8:14,e=Math.min(78,(W-112-g*(per-1))/per);y+=46;q.sq.slice(0,40).forEach((p,i)=>{x.fillStyle=`rgb(${M.TINT[Drills.tier(p)]})`;x.beginPath();const a=56+(i%per)*(e+g),b=y+Math.floor(i/per)*(e+g);x.roundRect?x.roundRect(a,b,e,e,e*.2):x.rect(a,b,e,e);x.fill()})}
  x.font=f(600,34);x.fillStyle='rgba(255,255,255,.8)';x.fillText(Gate.ios?'On the App Store. Play free on the web:':'Play it free:',56,H-86);x.font=f(400,46);x.fillStyle='#fff';x.fillText(LINK.replace(/^https?:\/\//,'').replace(/\/$/,''),56,H-38,W-112);
  return new File([await new Promise(ok=>c.toBlob(ok,'image/jpeg',.92))],'swing-theory-tennis.jpg',{type:'image/jpeg'})}
// a picture where the phone can send one, otherwise just the words
async function shareCard(b,k,text){
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare){let f=null;try{f=await cardFile(k)}catch(e){console.warn(e)}if(f&&navigator.canShare({files:[f],text})){try{await navigator.share({files:[f],text});return}catch(e){if(e?.name==='AbortError')return}}}
  tell(b,text)}
/* ---------- one ball in a link. Whoever opens it gets that exact ball, with no names or menus first ---------- */
const pickOf=h=>{const q=/^pick=([a-z]{2,8})\.(\d{1,3})$/.exec(h||'');return q&&Drills.get(q[1])&&BANKS()[q[1]]?.[+q[2]]?{id:q[1],n:+q[2]}:null},pickLink=(id,n)=>`${LINK}#pick=${id}.${n}`;
const pickText=(id,n)=>`What would you hit here? One ball, one try.\n${pickLink(id,n)}`;
function pickHTML(){const m=match,l=m.last,t=Drills.tier(m.res[0]|0),r=m.crowd,all=r?r.t0+r.t1+r.t2+r.t3:0,right=all?Math.round(100*r.t3/all):0,[id,n]=m.one;
  return`<h2>${m.res[0]<Drills.OK&&t===2?'Too safe':['Not that one','Risky','Good pick','Great pick'][t]}</h2>${all>4?`<div class="pts"><span class="big">${right}%</span><p><strong>of players find it</strong>${all.toLocaleString('en-US')} have tried this ball.</p></div>`:''}<div class="key ${t===3?'good':'fix'}"><b>${t===3?'Why it works':'The better one'}</b><p>${say2(m.why||m.d.keep,m.riv)}</p></div>
  ${st.taught?big('daily','Today\'s tiebreak','First to 5, new every day'):big('learn','Start playing','A practice point, three spins, then your first match')}<div class="two"><button class="quiet" data-tell="pick">Send this ball</button><button class="quiet" data-drill="${id}" data-ball="${n}">Try it again</button></div>`}
async function pickDone(){const m=match;m.crowd=await Folks.pick?.(m.one.join('.'),Drills.tier(m.res[0]|0)).catch(()=>null);if(match===m&&g.phase==='final')side()}
