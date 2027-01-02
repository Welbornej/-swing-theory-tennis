/* ---------- the promo when the app opens ----------
   Ten short films in the style of a TV promo before a big match (app/intro, made in tools/intro). One plays when the iPhone app starts fresh, or when it comes back after half an hour away.
   Come back sooner than that and you're right where you left off. The film waits for the court to load behind it, and ends on the name of the game, which flies to its place on the home screen.
   A tap skips it. Not on the website: a browser won't play sound before the first tap.
   The first version used an ordinary video on the page. It played on Apple's simulator and never showed on a real iPhone. So the pictures now come straight from the phone's own decoder (the half of
   WebCodecs that saved replays don't use) onto a canvas, and the sound goes out the way the game's does. An ordinary video is what's left if a phone has no such decoder. Intro.note says how it went, and it's saved with the phone's details */
const Intro=(()=>{
const ALL=['night','beach','rocket','sorry','again','clay','quiet','point','world','six'],BEAT=60/124,NAME=12*BEAT,OUT=14.3*BEAT,AWAY=30*60e3,$=i=>document.getElementById(i),B=$('intro');
let on=false,wait=[],left=0,quiet=()=>false,end=()=>{},turn=()=>{},courtIn=false,court=[],cover=false,note=null;
// every film comes up once before any of them comes back
function next(){let L=[];try{L=JSON.parse(localStorage.promos||'[]').filter(n=>ALL.includes(n))}catch{}if(!L.length){L=[...ALL];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}let w='';try{w=localStorage.promoWas}catch{}if(L[L.length-1]===w)L.unshift(L.pop())}const n=L.pop();try{localStorage.promos=JSON.stringify(L);localStorage.promoWas=n}catch{}return n}
// the app hands over its own files without a status (0, not 200), so what counts is whether the file is really there
const get=async(f,least)=>{for(const o of[{},{headers:{Range:'bytes=0-'}}])try{const b=await(await fetch(f,o)).arrayBuffer();if(b.byteLength>least)return b}catch{}throw Error('no file '+f)},
  nap=ms=>new Promise(y=>setTimeout(y,ms)),within=(p,ms,what)=>{let t;return Promise.race([p,new Promise((_,n)=>{t=setTimeout(()=>n(Error(what)),ms)})]).finally(()=>clearTimeout(t))};
const able=()=>!!window.Native&&!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!window.early;
// takes an mp4 apart: where each picture sits in the file, when it's shown, and what the decoder has to know first
function apart(buf){
  const d=new DataView(buf),u=new Uint8Array(buf),kids=(a,b)=>{const L=[];while(a+8<=b){const n=d.getUint32(a);if(n<8)break;L.push([String.fromCharCode(u[a+4],u[a+5],u[a+6],u[a+7]),a+8,a+n]);a+=n}return L},
    find=(r,...p)=>{for(const k of p){r=r&&kids(r[1],r[2]).find(x=>x[0]===k)}return r},moov=find([0,0,buf.byteLength],'moov'),
    tr=kids(moov[1],moov[2]).find(t=>{const h=t[0]==='trak'&&find(t,'mdia','hdlr');return h&&d.getUint32(h[1]+8)===0x76696465}),
    stbl=find(tr,'mdia','minf','stbl'),box=k=>find(stbl,k),I=(k,i)=>d.getUint32(box(k)[1]+i),scale=d.getUint32(find(tr,'mdia','mdhd')[1]+12),
    entry=kids(box('stsd')[1]+8,box('stsd')[2])[0],avcC=kids(entry[1]+78,entry[2]).find(x=>x[0]==='avcC'),el=find(tr,'edts','elst'),shift=el?Math.max(0,d.getInt32(el[1]+12)):0,
    n=I('stsz',8),L=[];
  for(let i=0;i<n;i++)L.push({size:I('stsz',4)||I('stsz',12+i*4),key:false});
  // which chunk each one is in, and how far along
  const C=I('stsc',4),chunks=I('stco',4);let s=0;for(let c=0,q=0;c<chunks;c++){while(q+1<C&&I('stsc',8+(q+1)*12)<=c+1)q++;let at=I('stco',8+c*4);for(let k=I('stsc',12+q*12);k-->0&&s<n;s++){L[s].at=at;at+=L[s].size}}
  let t=0;s=0;for(let i=0;i<I('stts',4);i++)for(let k=I('stts',8+i*8);k-->0&&s<n;s++){L[s].ts=t;t+=I('stts',12+i*8)}
  if(box('ctts')){s=0;for(let i=0;i<I('ctts',4);i++)for(let k=I('ctts',8+i*8);k-->0&&s<n;s++)L[s].ts+=d.getInt32(box('ctts')[1]+12+i*8)}
  if(box('stss'))for(let i=0;i<I('stss',4);i++)L[I('stss',8+i*4)-1].key=true;else for(const q of L)q.key=true;
  const h=i=>u[avcC[1]+i].toString(16).padStart(2,'0');
  return{w:d.getUint16(entry[1]+24),h:d.getUint16(entry[1]+26),codec:'avc1.'+h(1)+h(2)+h(3),description:u.slice(avcC[1],avcC[2]),len:t/scale,L:L.map(q=>({type:q.key?'key':'delta',timestamp:Math.round((q.ts-shift)*1e6/scale),data:u.subarray(q.at,q.at+q.size)}))}}
// the film as pictures on a canvas. Only a few are kept ready at a time, because each one takes two megabytes
async function reel(buf){
  if(!window.VideoDecoder)throw Error('no decoder');const m=apart(buf),base={codec:m.codec,codedWidth:m.w,codedHeight:m.h,description:m.description};let conf=null;
  for(const o of[{},{hardwareAcceleration:'prefer-software'}]){try{if((await within(VideoDecoder.isConfigSupported({...base,...o}),900,'slow answer')).supported){conf={...base,...o};break}}catch{}}if(!conf)throw Error('cannot decode '+m.codec);
  const c=document.createElement('canvas');c.width=m.w;c.height=m.h;const x=c.getContext('2d',{alpha:false}),Q=[];let v=null,i=0,out=0,bad=null,last=-1,drawn=0,dead=false,flushed=false;
  const pump=()=>{if(dead||bad||v.state!=='configured')return;try{while(i<m.L.length&&Q.length<6&&i-out<9)v.decode(new EncodedVideoChunk(m.L[i++]));if(i>=m.L.length&&!flushed){flushed=true;v.flush().catch(()=>{})}}catch(e){bad=e}};
  v=new VideoDecoder({output(f){out++;if(dead)return f.close();Q.push(f);Q.sort((a,b)=>a.timestamp-b.timestamp);pump()},error(e){bad=e}});v.configure(conf);pump();
  const P={how:'canvas',el:c,len:m.len,get bad(){return bad},get drawn(){return drawn},
    draw(t){const u=t*1e6+2e3;while(Q.length>1&&Q[1].timestamp<=u)Q.shift().close();const f=Q[0];if(f&&f.timestamp!==last&&(f.timestamp<=u||last<0)){last=f.timestamp;x.drawImage(f,0,0,m.w,m.h);drawn++}pump()},
    stop(){dead=true;for(const f of Q)f.close();Q.length=0;try{if(v.state!=='closed')v.close()}catch{}}};
  const t0=performance.now();while(!Q.length){if(bad){P.stop();throw Error('decoder: '+(bad.message||bad))}if(performance.now()-t0>2200){P.stop();throw Error('decoder says nothing')}await nap(15)}P.draw(0);return P}
// an ordinary video, for a phone without a decoder. It keeps its own time and has its own sound
async function plain(src,mute){
  const v=document.createElement('video');for(const k of['playsinline','webkit-playsinline','disablepictureinpicture','disableremoteplayback'])v.setAttribute(k,'');v.preload='auto';v.muted=mute;v.src=src;B.querySelector('.film').append(v);
  try{await within(v.play().catch(()=>{v.muted=true;return v.play()}),2600,'video says nothing')}catch(e){v.remove();throw e}
  return{how:'video',el:v,own:true,get len(){return v.duration||8},get t(){return v.currentTime},get over(){return v.ended},get drawn(){return Math.round(v.currentTime*30)},draw(){},pause(){v.pause()},go(){v.play().catch(()=>{})},hush(){v.muted=true},stop(){v.pause();v.removeAttribute('src');v.load()}}}
function play(name=next()){
  if(on)return;on=true;cover=false;note={name,how:'none'};B.hidden=false;B.innerHTML='<div class="film"></div><i class="ball"></i><p>Tap to skip</p>';B.setAttribute('role','button');B.setAttribute('aria-label','Opening film. Tap to skip');
  const film=B.firstChild,logo=$('logo'),home=()=>logo&&logo.getClientRects().length>0,born=performance.now();let P=null,snd=null,T0=0,off=0,title=null,big='',done=false,was=0,idle=0,seen=0,raf=0,worst=0,url='';
  Snd.veil(true);const clock=()=>P?.own?P.t:off?off:T0?Math.max(0,(performance.now()-T0)/1000):0,say=(k,v)=>{note[k]=v};
  // the name of the game: laid exactly over the one on the home screen, and only drawn bigger and further down. So at the end it just goes home
  const name_=()=>{if(title||!home())return;const r=logo.getBoundingClientRect();title=logo.cloneNode(true);title.removeAttribute('id');title.className='logoT';Object.assign(title.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',fontSize:getComputedStyle(logo).fontSize});B.append(title);logo.style.opacity=0;
    const q=document.createRange();q.selectNodeContents(title);const w=q.getBoundingClientRect().width||200,s=Math.min(2,innerWidth*.88/w),y=innerHeight*.215-(r.top+r.height/2);big=`translateY(${y}px) scale(${s})`;
    title.animate([{transform:`translateY(${y}px) scale(${s*1.9})`,opacity:0},{transform:big,opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'});title.style.transform=big};
  // no new picture for two and a half seconds of drawn frames means it isn't coming. Time when the phone was too busy to draw doesn't count
  const look=n=>{if(done)return;const gap=n-was||0;was=n;if(!off){const t=clock();P.draw(t);if(gap<4e3)worst=Math.max(worst,gap);idle=P.drawn===seen?idle+Math.min(50,gap):0;seen=P.drawn;cover=t<OUT-.7;
      if(t>=NAME)name_();if(t>=OUT||P.over){say('ok',1);return end()}if(P.bad||idle>2500){say('why',P.bad?'stopped: '+(P.bad.message||P.bad):'stuck at '+t.toFixed(1));return end(true)}}raf=requestAnimationFrame(look)};
  // the app was covered for a moment, by a call or a message from the phone: it waits, and carries on. Longer than ten seconds and it's over
  let hid=0;turn=h=>{if(done)return;if(h){hid=Date.now();if(T0||P?.own){off=clock()||.001;P.own?P.pause():(snd?.stop(.05))}}else if(hid){const gone=Date.now()-hid;hid=0;if(gone>1e4){say('why','left');return end(true)}if(off){const t=off;off=0;if(P.own)P.go();else{T0=performance.now()-t*1000;snd?.start(clock)}}}};
  end=now=>{if(done)return;done=true;cover=false;cancelAnimationFrame(raf);say('at',+clock().toFixed(1));say('gap',Math.round(worst));const D=now?420:760,E='cubic-bezier(.3,.7,.2,1)',go=(e,k,o={})=>e?.animate?.(k,{duration:D,easing:E,fill:'backwards',...o});if(now){P?.hush?.();snd?.stop(.12)}
    Snd.veil(false,now?.35:.9);if(!title&&!now&&home())name_();for(const e of B.querySelectorAll('p,.ball'))e.remove();B.style.background='none';B.style.pointerEvents='none';
    go(film,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.05)'}]);film.style.opacity=0;
    if(title){go(title,[{transform:big},{transform:'none'}],{duration:D+60});title.style.transform='none'}
    go(document.querySelector('header'),[{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'none'}],{delay:90});go($('side'),[{opacity:0,transform:'translateY(54px)'},{opacity:1,transform:'none'}],{delay:90});
    // the last of the sound rings out over the home screen
    setTimeout(()=>{logo&&(logo.style.opacity='');B.hidden=true;B.innerHTML='';B.style.cssText='';P?.stop();if(url)URL.revokeObjectURL(url);on=false;const L=wait;wait=[];for(const f of L)try{f()}catch(e){console.error(e)}},D+80)};
  (async()=>{
    const f=`intro/${name}`,mute=quiet();let buf=null;if(mute)say('mute',1);
    const sound=mute?null:get(f+'.mp3',2e4).then(b=>Snd.film(b)).catch(e=>{say('snd',String(e?.message||e).slice(0,60));return null});
    try{buf=await get(f+'.mp4',1e5);P=await reel(buf)}catch(e){say('why',String(e?.message||e).slice(0,90))}if(done)return P?.stop();
    // the court loads first, so nothing holds the film up once it's going. But nobody waits longer than three seconds for it
    if(!courtIn)await Promise.race([new Promise(y=>court.push(y)),nap(Math.max(0,3000-(performance.now()-born)))]);if(done)return P?.stop();
    if(!P)for(const src of[f+'.mp4',()=>url=URL.createObjectURL(new Blob([buf],{type:'video/mp4'}))]){if(typeof src!=='string'&&!buf)continue;try{P=await plain(typeof src==='string'?src:src(),mute);if(typeof src!=='string')P.how='blob';break}catch(e){say('why2',String(e?.message||e).slice(0,90))}if(done)return}
    if(done)return P?.stop();if(!P)return end(true);say('how',P.how);
    if(!P.own){snd=await Promise.race([sound,nap(1200).then(()=>null)]);if(!snd)sound?.then(s=>{if(s&&!done&&!P.own){snd=s;if(T0&&!off)s.start(clock)}});
      // sound gets a moment to wake up, so picture and sound start together. If it takes longer, it joins in where the film is
      if(snd)for(let k=0;k<16&&!Snd.awake;k++)await nap(50);if(done)return P.stop();film.append(P.el)}
    while(document.hidden&&!done)await nap(60);if(done)return P.stop();
    B.querySelector('.ball')?.remove();say('wait',Math.round(performance.now()-born));if(!P.own){T0=performance.now();snd?.start(clock);say('loud',snd&&Snd.awake?1:0)}was=performance.now();raf=requestAnimationFrame(look);setTimeout(()=>B.querySelector('p')?.classList.add('on'),1400)
  })().catch(e=>{say('why',String(e?.message||e).slice(0,90));end(true)})}
B?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(on&&note&&!note.ok)note.skip=1;end(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();turn(true)}else{if(on)return turn(false);if(left&&Date.now()-left>AWAY&&able()&&!document.querySelector('dialog[open]'))play()}});
return{get on(){return on},get covers(){return cover},get note(){return note},ALL,play,able,start(mute){quiet=mute;if(able())play();else{if(window.Native)note={how:'skipped',why:location.hash?'link':window.early?'early tap':'less motion'};if(B)B.hidden=true}},
  // the court is in, and has been drawn
  ready(){courtIn=true;const L=court;court=[];for(const f of L)f()},
  // what has to wait until the film is over
  then(f){on?wait.push(f):f()}}})();
