/* ---------- who's playing: a first name, its saved progress, and a record of every point ----------
   On this phone: roosMe is who's playing now, roosP every name used here, roosQ matches still waiting to be sent.
   Inside Claude, players/<id> holds progress, rating and running totals. matches/<id>-<time> holds every shot of one match.
   The shared copy only opens for Joshua and people he invites as editors. Everyone else can send a code instead */
// Where things are kept on this phone. Some phones are set to block all cookies, and then nothing is stored at all.
// On those it goes in the tab's own name instead, which lives through a reload but not much longer. ok says which kind this is
const Box=(()=>{let ok=false,M={};try{localStorage.roosT='1';ok=localStorage.roosT==='1';delete localStorage.roosT}catch{}
  const tab=typeof window!=='undefined'&&!ok;if(tab)try{if(String(window.name).startsWith('roos{'))M=JSON.parse(window.name.slice(4))||{}}catch{}
  const keep=()=>{if(tab)try{window.name='roos'+JSON.stringify(M)}catch{}};
  return{ok,get(k){try{return ok?localStorage[k]:M[k]}catch{return undefined}},set(k,v){try{if(ok)localStorage[k]=v;else{M[k]=String(v);keep()}}catch{}},del(k){try{if(ok)delete localStorage[k];else{delete M[k];keep()}}catch{}}}})();
const Folks=(()=>{
const get=(k,d)=>{try{return JSON.parse(Box.get(k)||'null')??d}catch{return d}},put=(k,v)=>v==null?Box.del(k):Box.set(k,JSON.stringify(v));
const cp=o=>JSON.parse(JSON.stringify(o)),clean=n=>String(n||'').replace(/[<>&"\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,16).trim();
const slug=n=>{const s=clean(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return s||[...clean(n)].map(c=>c.codePointAt(0).toString(16)).join('-')};
// the website and the app talk to our own server at this address. Inside Claude it stays null
const API=/*API*/null;
// two copies of one player: the newer one wins, but nobody ever loses a star, a rating or a finished lesson
function merge(a,b){if(!a)return b;if(!b)return a;const[n,o]=(a.at||0)>=(b.at||0)?[a,b]:[b,a],s=cp(n.save||{}),z=o.save||{};
  s.stars={...(s.stars||{})};for(const k in z.stars||{})s.stars[k]=Math.max(s.stars[k]|0,z.stars[k]|0);
  for(const k of['taught','coached','spun','full'])s[k]=s[k]||z[k]||s[k];s.wins=Math.max(s.wins|0,z.wins|0);
  // whoever chose their level last has the right one. With the same choice, more points played wins
  const la=s.lv?.at||0,lb=z.lv?.at||0;if(lb>la){s.lv=z.lv;if(z.elo)s.elo=z.elo}else if(lb===la&&(z.elo?.n|0)>(s.elo?.n|0))s.elo=z.elo;
  const c=q=>(q?.p?.[0]|0)+(q?.p?.[1]|0);if(c(z.agg)>c(s.agg))s.agg=z.agg;return{name:n.name||o.name,save:s,at:Math.max(a.at||0,b.at||0)}}
const ok=d=>d&&typeof d==='object'&&d.save&&typeof d.save==='object'?{name:clean(d.name),save:d.save,at:+d.at||0}:null;
/* running totals, kept with the player. ph: shots, score given up, great shots, for each situation */
const tally=(a,x)=>{a??={};a.p??=[0,0];a.m??=[0,0];a.ph??={};a.sp??={};a.end??={};a.lv??={};a.rv??={};a.el??=[];a.late|=0;a.pick??=[0,0];a.d0??=Date.now();a.d1=Date.now();
  if(x.point){const w=x.point.won?0:1;a.p[w]++;a.end[x.point.end]=(a.end[x.point.end]|0)+1;const L=a.lv[x.lvl]??=[0,0,0,0];L[w]++;for(const s of x.point.s){const q=a.ph[s.ph]??=[0,0,0];q[0]++;q[1]=+(q[1]+s.gap).toFixed(3);if(s.good)q[2]++;if(s.late)a.late++;else a.sp[s.sp]=(a.sp[s.sp]|0)+1;if(s.t>=0){a.pick[0]++;a.pick[1]=+(a.pick[1]+s.t).toFixed(2)}}}
  if(x.match){const w=x.match.won?0:1;a.m[w]++;(a.lv[x.lvl]??=[0,0,0,0])[2+w]++;(a.rv[x.riv]??=[0,0])[w]++;a.el=[...a.el,Math.round(x.match.r)].slice(-40)}return a};

/* ---------- on the website and in the app ---------- */
if(API!==null){const N={site:true,me:get('roosMe',null),state:'wait',owner:false,changed(){},apply(){},level(){}};let far=null,P=get('roosP',{}),Q=get('roosQ',[]),t0=0,busy=false,again=false;
  if(!P||typeof P!=='object')P={};if(!Array.isArray(Q))Q=[];if(!N.me?.id||!N.me.name||!P[N.me.id])N.me=null;const keep=()=>{put('roosP',P);put('roosMe',N.me)};
  async function call(m,p,b,o={}){const c=new AbortController,t=setTimeout(()=>c.abort(),o.ms||12000),k=o.key===undefined?P[N.me?.id]?.token:o.key;let r;
    try{r=await fetch(API+'/api/'+p,{method:m,signal:c.signal,keepalive:!!o.keep,headers:{...(b?{'content-type':'application/json'}:{}),...(k?{authorization:'Bearer '+k}:{})},body:b?JSON.stringify(b):undefined})}catch{N.state='off';throw{status:0,error:'You\'re offline. Connect and try again.'}}finally{clearTimeout(t)}
    let d={};try{d=await r.json()}catch{}if(!r.ok)throw{status:r.status,error:d.error||'Something went wrong. Try again.'};N.state='on';return d}
  // a new name plays straight away. The server hands out its number as soon as there's a connection
  async function join(id){const p=P[id],r=await call('POST','join',{name:p.name,save:p.save,at:p.at},{key:null}),n=P[id];if(!n)return;delete P[id];P[r.id]={...n,name:r.name,no:r.no,token:r.token};if(N.me?.id===id)N.me={id:r.id,name:r.name,no:r.no};for(const m of Q)if(m.who===id)own(m,r.id,r.name);put('roosQ',Q);keep();N.changed()}
  const own=(m,id,name)=>{m.id=id+'-'+m.id.split('-').pop();m.who=id;m.name=name};
  // sends whatever is waiting: a new name, then progress, then matches. One round at a time, and it tries again later if the connection drops
  async function send(){if(busy){again=true;return}const id=N.me?.id;if(!id)return;busy=true;try{if(!P[id].token)await join(id);const p=P[N.me?.id];if(p&&p.sent!==p.at){const at=p.at;await call('PUT','me',{save:p.save,at},{keep:document.hidden});p.sent=at;keep()}
      for(const m of[...Q]){if(m.done===m.v)continue;const q=P[m.who];if(!q?.token){if(!q&&m.who!=='guest')Q=Q.filter(z=>z!==m);continue}const v=m.v,r=await call('PUT','match/'+m.id,m,{key:q.token,keep:document.hidden&&(m.pts?.length|0)<60});if(r.elo&&m.who===N.me?.id)far=r.elo;const z=Q.find(z=>z.id===m.id);if(z&&z.v===v){if(z.over)Q=Q.filter(y=>y!==z);else z.done=v}put('roosQ',Q)}
      // everything is in, so the server's level is the real one
      if(far&&!Q.some(z=>z.who===N.me?.id&&z.done!==z.v))N.level(far);far=null}
    catch(e){if(e?.status===401&&N.me){delete P[N.me.id];N.me=null;keep();N.changed()}else if(e?.status>=400&&e.status<500&&e.status!==429&&Q.length){Q.shift();put('roosQ',Q)}else soonSend(20000+Math.random()*20000)}
    busy=false;if(again){again=false;soonSend(300)}}
  const soonSend=ms=>{clearTimeout(t0);t0=setTimeout(send,ms)};
  N.keep=save=>{const id=N.me?.id;if(!id)return;P[id]={...P[id],name:N.me.name,save,at:Date.now()};keep();soonSend(1800)};
  // somebody playing without a name keeps their matches on the phone. They're only sent if they add a name later
  N.log=m=>{const id=N.me?.id||'guest',q=JSON.parse(JSON.stringify(m));own(q,id,N.me?.name||'Guest');q.v=(q.pts?.length||0)+(q.over?.5:0)+(q.feel?.25:0)+(q.left?.125:0);const i=Q.findIndex(z=>z.id===q.id);if(i<0)Q.push(q);else if(Q[i].v!==q.v)Q[i]=q;Q=Q.filter(z=>z.done!==z.v||z.id===q.id).slice(-40);put('roosQ',Q);soonSend(300)};
  N.flush=()=>{clearTimeout(t0);send()};
  const played=p=>(p.save?.agg?.p||[0,0]).reduce((a,b)=>a+b,0);
  N.on=name=>Object.entries(P).filter(([id,p])=>slug(p.name)===slug(name)).map(([id,p])=>({...p,id})).sort((a,b)=>played(b)-played(a)||(b.at||0)-(a.at||0));
  N.find=async name=>N.on(name)[0]||null;
  N.taken=async name=>{try{return(await call('GET','taken?name='+encodeURIComponent(name),null,{key:null,ms:3500})).n|0}catch{return 0}};
  // rec: somebody already on this phone. Without it, a brand new player
  N.enter=(name,rec)=>{name=clean(name);if(rec?.id&&P[rec.id]){N.me={id:rec.id,name:rec.name,no:rec.no};Q=Q.filter(m=>m.who!=='guest')}else{const id=slug(name)+'-new'+Math.random().toString(36).slice(2,8);P[id]={name,save:{},at:Date.now()};N.me={id,name};for(const m of Q)if(m.who==='guest')own(m,id,name)}put('roosQ',Q);keep();N.changed();soonSend(200)};
  N.back=async(name,no)=>{const r=await call('POST','back',{name,no},{key:null}),mine=P[r.id];const w=merge(mine?{name:r.name,save:mine.save,at:mine.at}:null,{name:r.name,save:r.save,at:r.at});P[r.id]={...w,no:r.no,token:r.token};N.me={id:r.id,name:r.name,no:r.no};for(const[id,p]of Object.entries(P))if(id!==r.id&&slug(p.name)===slug(r.name)&&!played(p)&&!Q.some(m=>m.who===id))delete P[id];Q=Q.filter(m=>m.who!=='guest');put('roosQ',Q);keep();N.changed();return P[r.id]};
  N.leave=()=>{N.me=null;keep();N.changed()};N.unsent=()=>0;
  N.here=()=>Object.entries(P).filter(([id])=>id!==N.me?.id).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).slice(0,2).map(([,p])=>p.name);
  // wipes a player here and on the server
  N.erase=async()=>{const id=N.me.id;if(P[id].token)await call('DELETE','me');delete P[id];Q=Q.filter(m=>m.who!==id);N.me=null;put('roosQ',Q);keep();N.changed()};
  N.pick=async(b,t)=>N.site?call('POST','pick',{b,t},{key:null}):null;
  N.tick=k=>{if(N.site)call('POST','tick',{k},{key:null}).catch(()=>{})};
  N.board=async(day,cup)=>{if(P[N.me?.id]?.sent!==P[N.me?.id]?.at||Q.some(m=>m.who===N.me?.id&&m.done!==m.v))await send();return call('GET','board'+(day?'?day='+day:cup?'?cup='+cup:''))};
  N.note=(text,reply)=>call('POST','note',{text,reply});
  // on the way in: bring over anything newer from another phone. Browsers clear old saves, so a cookie can bring a name back too
  N.sync=async()=>{try{if(!N.me){if(API)return;const r=await call('GET','me',null,{key:null});if(!r.id||N.me)return;P[r.id]={name:r.name,no:r.no,token:r.token,save:r.save,at:r.at,sent:r.at};N.me={id:r.id,name:r.name,no:r.no};keep();N.changed();N.apply(r.save);return}
      const id=N.me.id;if(P[id].token){const r=await call('GET','me'),p=P[id];if(N.me?.id!==id||!p)return;const w=merge({name:p.name,save:p.save,at:p.at},{name:r.name,save:r.save,at:r.at});if(r.elo&&!Q.some(m=>m.who===id&&m.done!==m.v)&&(w.save.lv?.at||0)<=(r.save?.lv?.at||0))w.save.elo=r.elo;if(JSON.stringify(w.save)!==JSON.stringify(p.save)){P[id]={...p,save:w.save,at:Date.now()};keep();N.apply(w.save)}}send()}catch(e){if(e?.status===401){delete P[N.me?.id];N.me=null;keep();N.changed()}else soonSend(30000)}};
  if(typeof window!=='undefined'){addEventListener('online',()=>send());document.addEventListener('visibilitychange',()=>{if(document.hidden)N.flush()})}
  return Object.assign(N,{clean,slug,merge,tally})}

/* ---------- inside Claude ---------- */
const F={me:get('roosMe',null),db:null,state:'wait',owner:false,changed(){},apply(){}};if(!F.me?.id||!F.me.name)F.me=null;
let P=get('roosP',{}),Q=get('roosQ',[]);if(!P||typeof P!=='object')P={};if(!Array.isArray(Q))Q=[];
/* writing: one write at a time for each document, a moment after the last change */
const J={};let bad=0;
function write(path,body,wait=0){const j=J[path]??={};j.body=body;clearTimeout(j.t);j.t=setTimeout(async()=>{if(!F.db)return;if(j.busy)return write(path,j.body,400);j.busy=1;const b=j.body;try{await F.db.doc(path).set(cp(b()));bad=0;if(F.state!=='on'){F.state='on';F.changed()}j.done?.()}catch(e){
    if(e?.code==='invalid_argument'||e?.code==='not_granted'||e?.code==='revoked'||++bad>4){F.db=null;F.state='off';F.changed()}else setTimeout(()=>write(path,b,0),3000+Math.random()*4000)}j.busy=0},wait)}
const pushMe=(wait=1800)=>{const id=F.me?.id;if(id&&F.db)write('players/'+id,()=>({...P[id],name:P[id].name}),wait)};
const pushQ=()=>{if(!F.db)return;for(const m of Q){const p='matches/'+m.id;(J[p]??={}).done=()=>{if(m.over){Q=Q.filter(q=>q.id!==m.id);put('roosQ',Q)}};write(p,()=>m,300)}};
F.keep=save=>{if(!F.me)return;P[F.me.id]={name:F.me.name,save,at:Date.now()};put('roosP',P);pushMe()};
// a match so far. Sent after every game, and again when it ends
F.log=m=>{if(!F.me)return;const i=Q.findIndex(q=>q.id===m.id);m=cp(m);if(i<0)Q.push(m);else Q[i]=m;Q=Q.slice(-25);put('roosQ',Q);pushQ()};
F.flush=()=>{pushMe(0);pushQ()};
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(undefined),ms))]);
F.find=async(name,ms=4000)=>{const id=slug(name),mine=ok(P[id]);if(F.state==='wait')await soon(ready,ms);let far=null;if(F.db)try{const s=await soon(F.db.doc('players/'+id).get(),ms);if(s?.exists)far=ok(cp(s.data()))}catch{}return merge(mine,far)};
F.enter=(name,rec)=>{name=clean(name);F.me={id:slug(name),name:rec?.name||name};put('roosMe',F.me);if(rec){P[F.me.id]=rec;put('roosP',P)}pushMe(0);F.changed()};
F.leave=()=>{F.me=null;put('roosMe',null);F.changed()};
F.here=()=>Object.entries(P).filter(([id])=>id!==F.me?.id).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).slice(0,4).map(([,p])=>p.name);
F.all=async()=>{if(!F.db)return[];const s=await F.db.collection('players').get();return s.docs.map(d=>({id:d.id,...ok(cp(d.data()))})).filter(p=>p.save)};
F.add=async rec=>{const id=slug(rec.name),s=await F.db.doc('players/'+id).get(),r=merge(ok(rec),s.exists?ok(cp(s.data())):null);await F.db.doc('players/'+id).set(cp(r));return r};
/* the code: a name and its progress, squeezed small enough to text */
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
F.code=async()=>{const p=P[F.me.id],u=new TextEncoder().encode(JSON.stringify([F.me.name,p.at,p.save]));try{return'BPZ-'+b64(await pipe(u,CompressionStream))}catch{return'BPU-'+b64(u)}};
F.read=async t=>{const m=/BP([ZU])-([\w-]{20,20000})/.exec(String(t||'').replace(/\s+(?=[\w-]{20,})/g,''));if(!m)return null;try{let u=un64(m[2]);if(m[1]==='Z')u=await pipe(u,DecompressionStream);const[name,at,save]=JSON.parse(new TextDecoder().decode(u));return clean(name)?ok({name,at,save}):null}catch{return null}};
F.sent=()=>put('roosSent',{...get('roosSent',{}),[F.me.id]:games()});const games=()=>{const m=P[F.me?.id]?.save?.agg?.m;return m?m[0]+m[1]:0};F.unsent=()=>F.me&&F.state!=='on'?games()-(get('roosSent',{})[F.me.id]|0):0;
/* the shared copy */
const ready=(async()=>{if(typeof window==='undefined'||!window.claude?.use){F.state='off';return}
  let d=null;try{d=await soon(window.claude.use('db'),65000)}catch{}F.db=d||null;F.state=d?'try':'off';
  try{const u=await soon(window.claude.use('user'),65000);F.owner=!!(await u?.isOwner?.())}catch{}
  F.changed()})();
// once it opens, bring in whatever this player did on another phone
F.sync=async()=>{await ready;if(!F.db||!F.me)return;const id=F.me.id;try{const s=await F.db.doc('players/'+id).get();if(F.me?.id!==id)return;if(s.exists&&!s.metadata?.fromCache){const far=ok(cp(s.data())),r=merge(ok(P[id]),far);if(JSON.stringify(r?.save)!==JSON.stringify(P[id]?.save)){P[id]=r;put('roosP',P);F.apply(r.save)}}pushMe(0);pushQ()}catch{}};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)F.flush()});
return Object.assign(F,{clean,slug,merge,tally,ready})})();
if(typeof module!=='undefined')module.exports=Folks;
