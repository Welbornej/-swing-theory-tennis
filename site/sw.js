// keeps the game on the phone, so it opens fast and works offline. A new version replaces everything at once
const V='/*V*/',C='bp-'+V,LIST=/*LIST*/[];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(LIST.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||/^\/(stats|sw)/.test(u.pathname))return;
  if(e.request.mode==='navigate'){const p=u.pathname==='/index.html'?'/':u.pathname.replace(/\.html$/,'');return e.respondWith(Promise.race([fetch(e.request),new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>caches.match(p,{ignoreSearch:true}).then(r=>r||fetch(e.request))))}
  if(e.request.headers.has('range'))return;
  // soundtracks and courts are big, so each is kept the first time it's needed, not all at once
  if(/^\/[mc]-[a-z-]+\.mp3$/.test(u.pathname))return e.respondWith(caches.open(C).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(q=>{if(q.ok)c.put(e.request,q.clone());return q}))));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
