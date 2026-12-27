// runs only in the test build: plays the game by itself on a simulated iPhone, says when to take a picture, and reports what worked
(()=>{const say=(k,v)=>console.log(k+':'+(typeof v==='string'?v:JSON.stringify(v))),zz=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms=60000)=>{const t=performance.now();while(performance.now()-t<ms){try{const v=f();if(v)return v}catch{}await zz(60)}return null};
const shot=async n=>{say('SHOT',n);await zz(4500)};
addEventListener('error',e=>say('JSERR',(e.message||'')+' '+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>say('JSERR','promise '+String(e.reason&&e.reason.stack||e.reason).slice(0,300)));
const at=(B,o,s,id=7)=>{const q=Art.P(o.tx,-o.ty);if(!B.g.aim)B.press(q[0],q[1],id);if(B.g.aim)B.swing(s)};
// plays until something is true, pressing like a person would
async function play(stop,ms=90000){const B=window.__roo;return until(()=>{const g=B.g,m=B.match;if(stop(g,m,B))return true;if(g.held){document.getElementById('stage').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:200,clientY:400}));return}if(g.phase==='after'&&g.t>.7)B.result();if(g.phase==='result'){const b=document.querySelector('[data-a=next]')||document.querySelector('#side .go');b?.click();return}
  if((g.phase==='in'||g.phase==='aim')&&!g.pick&&(g.frozen||g.waiting||g.best&&g.t>.6)){const c=m.mode==='lesson'||m.mode==='spins',o=c?B.target():g.best||g.opts[1];if(o)at(B,o,c?(m.mode==='spins'?['top','flat','slice']:['slice','top','flat'])[g.log.length]:o.spin==='slice'?'slice':o.spin==='top'?'top':'flat')}
  if(g.phase==='out'&&g.need&&!g.pos&&g.t>.35)B.choose(B.headed(0,-90))},ms)}
async function go(){const t0=performance.now(),ok=await until(()=>window.__roo&&window.World&&World.ready,90000);
  const mr=window.MediaRecorder,f=mr&&new File([new Uint8Array(9)],'a.mp4',{type:'video/mp4'});
  say('INFO',{ready:!!ok,sec:+((performance.now()-t0)/1000).toFixed(1),w:innerWidth,h:innerHeight,dpr:devicePixelRatio,ua:navigator.userAgent,native:!!window.Native,plugins:Object.keys(window.Capacitor?.Plugins||{}),rec:!!mr,types:mr?['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm'].map(t=>mr.isTypeSupported(t)):[],share:!!navigator.share,canShareFile:!!(f&&navigator.canShare?.({files:[f]})),top:getComputedStyle(document.body).paddingTop});
  if(!ok)return say('DONE','not ready');const B=window.__roo;await zz(1500);await shot('01-first-open');
  localStorage.roosMe??='{"id":"tess","name":"Tess"}';B.st.anon=1;
  try{document.querySelector('#side .go').click();await zz(500);if(document.getElementById('sheet').open){await shot('02-name');[...document.querySelectorAll('#sheetIn button')].find(b=>/without a name|Skip/.test(b.textContent))?.click()}
    await play((g,m)=>m?.mode==='lesson'&&g.frozen);await shot('03-lesson');
    await play((g,m)=>m?.mode==='spins'&&g.held&&g.log.length===3,120000);await shot('04-spins');
    await play((g,m)=>m?.mode==='train'&&m.pt===0&&g.tip,60000);await shot('05-coach');
    Object.assign(B.st,{taught:true,coached:true,spun:1,step:0,agg:{m:[3,1],p:[30,20]},stars:{lobbo:1}});B.home();await zz(1500);await shot('06-home');
    B.newMatch('set',{riv:'nova'});await play((g,m)=>m?.mode==='set'&&m.pts[0]+m.pts[1]>0&&g.phase==='in'&&g.map&&g.t>.5,120000);await shot('07-match');
    const won=await play((g,m)=>g.phase==='after'&&g.t>.5,60000);await shot('08-dance');
    // the replay video, the one thing that can only be tried on Apple's own software
    await until(()=>B.Rep.last,20000);const t1=performance.now();B.Rep.play('last');const st=await until(()=>{const s=B.Rep.state();return(s.ready||s.fail)&&s},90000);await zz(300);const b=B.Rep.on?.blob;
    let meta=null;if(b)meta=await new Promise(r=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.onloadedmetadata=()=>r([v.videoWidth,v.videoHeight,+v.duration.toFixed(1)]);v.onerror=()=>r('bad file');v.src=URL.createObjectURL(b);setTimeout(()=>r('no answer'),6000)});
    say('REPLAY',{ready:!!st?.ready,fail:!!st?.fail,how:B.st.dev?.video||null,sec:+((performance.now()-t1)/1000).toFixed(1),size:b?.size||0,type:b?.type||'',meta});await shot('09-replay');act9(B)}catch(e){say('JSERR',String(e&&e.stack||e).slice(0,400))}
  let n=0;const f0=performance.now();await new Promise(r=>{const k=()=>{n++;performance.now()-f0<3000?requestAnimationFrame(k):r()};k()});say('FPS',(n/3).toFixed(0));say('DONE','ok')}
function act9(B){B.Rep.stop();B.home()}
go()})();
