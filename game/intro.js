/* ---------- the promo when the app opens ----------
   Ten short films in the style of a TV promo before a big match (app/intro, made in tools/intro). One plays when the iPhone app starts fresh, or when it comes back after half an hour away.
   Come back sooner than that and you're right where you left off. The film covers the court while it loads, and ends on the name of the game, which flies to its place on the home screen.
   A tap skips it. Not on the website: a browser won't play sound before the first tap */
const Intro=(()=>{
const ALL=['night','beach','rocket','sorry','again','clay','quiet','point','world','six'],BEAT=60/124,NAME=12*BEAT,OUT=14.3*BEAT,AWAY=30*60e3,$=i=>document.getElementById(i),B=$('intro');
let on=false,wait=[],left=0,quiet=()=>false,end=()=>{};
// every film comes up once before any of them comes back
function next(){let L=[];try{L=JSON.parse(localStorage.promos||'[]').filter(n=>ALL.includes(n))}catch{}const last=L.last;if(!L.length){L=[...ALL];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}let w='';try{w=localStorage.promoWas}catch{}if(L[L.length-1]===w)L.unshift(L.pop())}const n=L.pop();try{localStorage.promos=JSON.stringify(L);localStorage.promoWas=n}catch{}return n}
// the app hands over its own files without a length, and a video won't start from that, so it's read whole first
const get=async f=>{for(const o of[{},{headers:{Range:'bytes=0-'}}])try{const b=await(await fetch(f,o)).arrayBuffer();if(b.byteLength>1e5)return URL.createObjectURL(new Blob([b],{type:'video/mp4'}))}catch{}throw Error(f)};
const able=()=>!!window.Native&&!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!window.early;
function play(name=next()){
  if(on)return;on=true;B.hidden=false;B.innerHTML='<div class="film"><video playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="auto"></video></div><p>Tap to skip</p>';B.setAttribute('role','button');B.setAttribute('aria-label','Opening film. Tap to skip');
  const film=B.firstChild,v=film.firstChild,logo=$('logo'),home=()=>logo&&logo.getClientRects().length>0;let url='',title=null,big='',done=false,was=0,idle=0,raf=0;
  if(navigator.audioSession)try{navigator.audioSession.type='ambient'}catch{}
  Snd.veil(true);v.muted=quiet();
  // the name of the game: laid exactly over the one on the home screen, and only drawn bigger and further down. So at the end it just goes home
  const name_=()=>{if(title||!home())return;const r=logo.getBoundingClientRect();title=logo.cloneNode(true);title.removeAttribute('id');title.className='logoT';Object.assign(title.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',fontSize:getComputedStyle(logo).fontSize});B.append(title);logo.style.opacity=0;
    const q=document.createRange();q.selectNodeContents(title);const w=q.getBoundingClientRect().width||200,s=Math.min(2,innerWidth*.88/w),y=innerHeight*.215-(r.top+r.height/2);big=`translateY(${y}px) scale(${s})`;
    title.animate([{transform:`translateY(${y}px) scale(${s*1.9})`,opacity:0},{transform:big,opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'});title.style.transform=big};
  // a film that hasn't moved for two and a half seconds of drawn frames isn't coming. Time when the phone was too busy to draw doesn't count
  let at=-1;const look=n=>{if(done)return;const t=v.currentTime;idle=t===at?idle+Math.min(50,n-was||0):0;at=t;was=n;if(t>=NAME)name_();if(t>=OUT||v.ended)return end();if(idle>2500)return end(true);raf=requestAnimationFrame(look)};
  end=(now)=>{if(done)return;done=true;cancelAnimationFrame(raf);const D=now?420:760,E='cubic-bezier(.3,.7,.2,1)',go=(e,k,o={})=>e?.animate?.(k,{duration:D,easing:E,fill:'backwards',...o});if(now)v.muted=true;
    Snd.veil(false,now?.35:.9);if(!title&&!now&&home())name_();B.querySelector('p')?.remove();B.style.background='none';B.style.pointerEvents='none';
    go(film,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.05)'}]);film.style.opacity=0;
    if(title){go(title,[{transform:big},{transform:'none'}],{duration:D+60});title.style.transform='none'}
    go(document.querySelector('header'),[{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'none'}],{delay:90});go($('side'),[{opacity:0,transform:'translateY(54px)'},{opacity:1,transform:'none'}],{delay:90});
    setTimeout(()=>{logo&&(logo.style.opacity='');B.hidden=true;B.innerHTML='';B.style.cssText='';v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);on=false;const L=wait;wait=[];for(const f of L)try{f()}catch(e){console.error(e)}},D+80)};
  get(`intro/${name}.mp4`).then(u=>{if(done)return URL.revokeObjectURL(u);url=u;v.src=u;return v.play().catch(()=>{v.muted=true;return v.play()})}).then(()=>{if(!done)raf=requestAnimationFrame(look)}).catch(()=>end(true));
  setTimeout(()=>B.querySelector('p')?.classList.add('on'),1400)}
B?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();end(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();if(on)end(true)}else if(left&&Date.now()-left>AWAY&&able()&&!document.querySelector('dialog[open]'))play()});
return{get on(){return on},ALL,play,able,start(mute){quiet=mute;if(able())play();else if(B)B.hidden=true},
  // what has to wait until the film is over
  then(f){on?wait.push(f):f()}}})();
