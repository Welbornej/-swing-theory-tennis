// The game's server. The game files themselves are served straight from public/, this only answers /api
const APPS=['capacitor://localhost','https://localhost'],DAY=864e5,YEAR=365*86400;
// names that shouldn't show up on a public board stay off it. The player can still play. Kept scrambled so nobody has to read them here
const RUDE='fuvg shpx phag ovgpu avtt sntt juber fyhg encr uvgyre anmv cbea cravf intvan chffl pbpx nffubyr onfgneq xvxr fcvp ergneq'.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' '),rude=n=>{const t=slug(n).replace(/[^a-z0-9]/g,'').replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s');return RUDE.some(w=>w.length>4||['shit','fuck','cunt','nigg','fagg'].includes(w)?t.includes(w):t===w)};
// what the board needs from a save: rating, wins and losses, kept inside sensible limits
const rank=s=>{const n=(v,a,b)=>Math.round(Math.min(b,Math.max(a,+v||0)));return[n(s?.elo?.r||1000,500,2600),n(s?.agg?.m?.[0],0,99999),n(s?.agg?.m?.[1],0,99999)]};
const json=(o,status=200,h={})=>new Response(typeof o==='string'?o:JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
const bad=(status,error)=>{throw{status,error}};
const clean=n=>String(n||'').replace(/[<>&"\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,16).trim();
const slug=n=>{const s=clean(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return s||[...clean(n)].map(c=>c.codePointAt(0).toString(16)).join('-')};
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),hash=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const same=async(a,b)=>{const[x,y]=await Promise.all([hash('k'+a),hash('k'+b)]);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0};
async function body(req,max){if(+(req.headers.get('content-length')||0)>max*4)bad(413,'That was too big to save.');const t=await req.text();if(t.length>max)bad(413,'That was too big to save.');try{const o=JSON.parse(t);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch{}bad(400,'That didn\'t look right.')}
const keyOf=req=>(/^Bearer ([a-f0-9]{48})$/.exec(req.headers.get('authorization')||'')||/(?:^|; )bp=([a-f0-9]{48})/.exec(req.headers.get('cookie')||'')||[])[1];
async function who(req,env,need=true){const t=keyOf(req);const p=t&&await env.DB.prepare('select p.id,p.name,p.no,p.save,p.at from tokens t join players p on p.id=t.player where t.h=?').bind(await hash(t)).first();if(!p&&need)bad(401,'Sign in again.');return p?{...p,token:t}:null}
async function newKey(env,player){const t=hex(crypto.getRandomValues(new Uint8Array(24)));await env.DB.prepare('insert into tokens(h,player,made) values(?,?,?)').bind(await hash(t),player,Date.now()).run();return t}
const cookie=(req,t)=>APPS.includes(req.headers.get('origin'))?{}:{'set-cookie':`bp=${t||''}; Path=/api; Max-Age=${t?YEAR:0}; HttpOnly; SameSite=Lax${new URL(req.url).protocol==='https:'?'; Secure':''}`};
const saveOf=s=>{const t=JSON.stringify(s&&typeof s==='object'&&!Array.isArray(s)?s:{});if(t.length>6e4)bad(413,'That was too big to save.');return t},when=v=>Math.min(Date.now()+DAY,Math.max(0,+v||Date.now()));

const R={
  // is anybody here called that already?
  'GET taken':async(req,env,url)=>({n:(await env.DB.prepare('select count(*) n from players where slug=?').bind(slug(url.searchParams.get('name'))).first()).n}),
  // somebody new: they get a number, so two Sams never mix
  'POST join':async(req,env)=>{const b=await body(req,7e4),name=clean(b.name);if(!name)bad(400,'Type your first name to start.');const s=slug(name),save=saveOf(b.save),at=when(b.at),n=(await env.DB.prepare('select count(*) n from players where slug=?').bind(s).first()).n,wide=n>3000;
    for(let i=0;i<8;i++){const no=wide?1e4+crypto.getRandomValues(new Uint32Array(1))[0]%9e4:1e3+crypto.getRandomValues(new Uint32Array(1))[0]%9e3,id=`${s}-${no}`;
      const r=await env.DB.prepare('insert or ignore into players(id,slug,no,name,save,at,made,src,r,w,l,hidden) values(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,s,no,name,save,at,Date.now(),APPS.includes(req.headers.get('origin'))?'app':'web',...rank(b.save),rude(name)?1:0).run();
      if(r.meta.changes){const token=await newKey(env,id);return json({id,name,no,token},200,cookie(req,token))}}bad(503,'Try again in a moment.')},
  // somebody back on another phone: name and number
  'POST back':async(req,env)=>{const b=await body(req,1e3),s=slug(b.name),no=parseInt(b.no,10)||0,now=Date.now(),t=await env.DB.prepare('select n,till from tries where k=?').bind(s).first();if(t&&t.till>now&&t.n>=20)bad(429,'Too many tries. Wait 15 minutes.');
    const p=await env.DB.prepare('select id,name,no,save,at from players where slug=? and no=?').bind(s,no).first();
    if(!p){await env.DB.prepare('insert into tries(k,n,till) values(?1,1,?2) on conflict(k) do update set n=case when till<?3 then 1 else n+1 end,till=?2').bind(s,now+9e5,now).run();bad(404,'That number doesn\'t match. Check it on your other phone.')}
    const token=await newKey(env,p.id);return json({...p,save:JSON.parse(p.save),token},200,cookie(req,token))},
  'GET me':async(req,env)=>{const p=await who(req,env,!!req.headers.get('authorization'));return p?json({...p,save:JSON.parse(p.save)},200,cookie(req,p.token)):{}},
  'PUT me':async(req,env)=>{const p=await who(req,env),b=await body(req,7e4),at=when(b.at);await env.DB.prepare('update players set save=?,at=?,r=?,w=?,l=? where id=?').bind(saveOf(b.save),at,...rank(b.save),p.id).run();return{at}},
  // the leaderboard: names, ratings and results of everybody who has finished a match. Never the player number, that's their way back in
  'GET board':async(req,env)=>{const me=await who(req,env,false),L=(await env.DB.prepare('select id,name,r,w,l from players where hidden=0 and w+l>0 order by r desc,w desc,at limit 50').all()).results,mine=me&&!L.some(p=>p.id===me.id)?await env.DB.prepare('select a.name,a.r,a.w,a.l,(select count(*)+1 from players b where b.hidden=0 and b.w+b.l>0 and b.r>a.r) place from players a where a.id=? and a.w+a.l>0').bind(me.id).first():null;
    return{top:L.map((p,i)=>({place:i+1,name:p.name,r:p.r,w:p.w,l:p.l,...(p.id===me?.id?{me:1}:{})})),mine:mine?{...mine,me:1}:null}},
  // everything about you, gone
  'DELETE me':async(req,env)=>{const p=await who(req,env);await env.DB.batch(['matches','tokens','notes'].map(t=>env.DB.prepare(`delete from ${t} where player=?`).bind(p.id)).concat(env.DB.prepare('delete from players where id=?').bind(p.id)));return json({gone:true},200,cookie(req,''))},
  'PUT match':async(req,env,url,id)=>{const p=await who(req,env);if(!id.startsWith(p.id+'-')||!/^[\w-]{5,80}$/.test(id))bad(400,'That didn\'t look right.');const b=await body(req,3e5);b.id=id;b.who=p.id;b.name=p.name;await env.DB.prepare('insert into matches(id,player,at,rec) values(?1,?2,?3,?4) on conflict(id) do update set at=?3,rec=?4').bind(id,p.id,when(b.at),JSON.stringify(b)).run();return{ok:true}},
  'POST note':async(req,env)=>{const p=await who(req,env,false),b=await body(req,6e3),t=String(b.text||'').trim().slice(0,4000);if(!t)bad(400,'Type a message first.');await env.DB.prepare('insert into notes(at,player,text,reply) values(?,?,?,?)').bind(Date.now(),p?.id||null,t,String(b.reply||'').trim().slice(0,120)||null).run();return{ok:true}},
  // the owner's page. A one-time link lets him pick the password, and signing in gives that browser a key for 30 days
  'POST owner':async(req,env,url,what)=>{const b=await body(req,1e3),pass=String(b.pass||''),val=k=>env.DB.prepare('select v from owner where k=?').bind(k).first('v');
    if(what==='setup'){const c=await val('setup');if(!c||!await same(c,await hash('setup'+String(b.code||''))))bad(403,'This setup link was already used.');if(pass.length<8)bad(400,'Use at least 8 characters.');const salt=hex(crypto.getRandomValues(new Uint8Array(16)));await env.DB.batch([env.DB.prepare("insert or replace into owner(k,v) values('pass',?)").bind(salt+':'+await hash(salt+pass)),env.DB.prepare("delete from owner where k='setup'"),env.DB.prepare('delete from tokens where player=?').bind(BOSS)]);return{token:await newKey(env,BOSS)}}
    if(what==='login'){const h=await val('pass');if(!h)bad(503,'Open your setup link first.');const[salt,v]=h.split(':');if(!await same(v,await hash(salt+pass)))bad(403,'Wrong password.');return{token:await newKey(env,BOSS)}}
    if(what==='hide'){await boss(req,env);await env.DB.prepare('update players set hidden=? where id=?').bind(b.hidden?1:0,String(b.id||'')).run();return{ok:true}}bad(404,'Not here.')},
  // rows go out as they are, so this stays quick however much there is
  'GET owner':async(req,env,url,what)=>{await boss(req,env);
    if(what==='players'){const r=(await env.DB.prepare('select id,name,no,at,made,src,hidden,save from players order by at desc limit 2000').all()).results;return json('['+r.map(({save,...p})=>JSON.stringify(p).slice(0,-1)+',"save":'+save+'}').join(',')+']')}
    if(what==='matches'){const after=+url.searchParams.get('after')||0,r=(await env.DB.prepare('select rowid r,rec from matches where rowid>? order by rowid limit 60').bind(after).all()).results;return json(`{"next":${r.length===60?r.at(-1).r:0},"rows":[${r.map(m=>m.rec).join(',')}]}`)}
    if(what==='notes')return(await env.DB.prepare('select n.id,n.at,n.text,n.reply,p.name,p.no from notes n left join players p on p.id=n.player order by n.at desc limit 200').all()).results;bad(404,'Not here.')},
  'DELETE owner':async(req,env,url,what)=>{await boss(req,env);const id=url.searchParams.get('id')||'';if(what!=='players'||!id||id===BOSS)bad(404,'Not here.');await env.DB.batch(['matches','tokens','notes'].map(t=>env.DB.prepare(`delete from ${t} where player=?`).bind(id)).concat(env.DB.prepare('delete from players where id=?').bind(id)));return{gone:true}}};
const BOSS='*owner';async function boss(req,env){const t=keyOf(req),r=t&&await env.DB.prepare('select made from tokens where h=? and player=?').bind(await hash(t),BOSS).first();if(!r||r.made<Date.now()-30*DAY)bad(401,'Sign in again.')}
const SLOW=new Set(['POST join','POST back','POST note','POST owner']);

export default{async fetch(req,env){
  const url=new URL(req.url),o=req.headers.get('origin'),cors=APPS.includes(o)?{'access-control-allow-origin':o,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,DELETE','access-control-max-age':'86400',vary:'origin'}:{};
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  let r;try{const[,,a,b='']=url.pathname.split('/'),k=req.method+' '+a,f=R[k];if(!f)bad(404,'Not here.');
    if(SLOW.has(k)&&env.SLOW&&!(await env.SLOW.limit({key:k+(req.headers.get('cf-connecting-ip')||'')})).success)bad(429,'Slow down a little and try again.');
    r=await f(req,env,url,decodeURIComponent(b));if(!(r instanceof Response))r=json(r)}
  catch(e){if(!e?.status)console.error(JSON.stringify({at:url.pathname,method:req.method,error:String(e?.stack||e)}));r=json({error:e?.status?e.error:'Something went wrong. Try again.'},e?.status||500)}
  for(const h in cors)r.headers.set(h,cors[h]);return r}};
