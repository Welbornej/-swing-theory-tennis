// The game's server. The game files themselves are served straight from public/, this only answers /api
import Elo from '../game/elo.js';
import Cups from '../game/cups.js';
import Gate from '../game/gate.js';
import Tuned from '../game/tune.js';
const{TUNE}=Tuned;
const APPS=['capacitor://localhost','https://localhost'],DAY=864e5,YEAR=365*86400;
// names that shouldn't show up on a public board stay off it. The player can still play. Kept scrambled so nobody has to read them here
const RUDE='fuvg shpx phag ovgpu avtt sntt juber fyhg encr uvgyre anmv cbea cravf intvan chffl pbpx nffubyr onfgneq xvxr fcvp ergneq'.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' '),rude=n=>{const t=slug(n).replace(/[^a-z0-9]/g,'').replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s');return RUDE.some(w=>w.length>4||['shit','fuck','cunt','nigg','fagg'].includes(w)?t.includes(w):t===w)};
/* ---------- levels. The phone shows its own sums right away, but only these count ----------
   Every saved match is replayed point by point with the same file the game uses. Whatever level a phone claims is ignored */
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),MOST={set:23,daily:9,duel:9,cup:23};
// the tournament a match belongs to, if it's a real one
const cupOf=m=>m.mode!=='cup'||![0,1,2].includes(m.rd)?null:m.cup==='week'?m.wk>2900&&m.wk<9999&&Number.isInteger(m.wk)?Cups.weekend(m.wk):null:Cups.LIST.find(c=>c.id===m.cup)||null;
function replay(m,c){                                // walks the score. Points after the end don't count
  const tie=c?!c.full:m.mode!=='set',s=m.pts[0]?.score,ok=(!tie||!!c)&&Array.isArray(s)&&s.length===4&&s.every(v=>Number.isInteger(v)&&v>=0)&&s[0]<2&&s[1]<2&&s[2]<(s[0]+s[1]===2?5:4)&&s[3]<(s[0]+s[1]===2?5:4)&&(!tie||s[0]+s[1]===2),g=tie?[1,1]:ok?s.slice(0,2):[0,0],q=ok?s.slice(2):[0,c?.down|0];let n=0,end=null;
  for(const p of m.pts.slice(0,MOST[m.mode])){const i=p?.won?0:1,t=g[0]===1&&g[1]===1;n++;if(++q[i]>=(t?5:4)){g[i]++;if(g[i]===2){end={won:i===0,us:t?q[0]:g[0],him:t?q[1]:g[1]};break}q[0]=q[1]=0}}
  return{n,end}}
// how good the shot choices were, 0 to 100, the way the game scores them
const shotScore=m=>{const P=m.pts.map(p=>{const L=(Array.isArray(p?.shots)?p.shots:[]).filter(Array.isArray).map(s=>s[12]?0:Math.round(Math.round(60*lim(1-((+s[7]||0)-(+s[6]||0))/.2,0,1))/.6));return L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length):null}).filter(v=>v!=null),v=P.length?Math.round(P.reduce((a,b)=>a+b,0)/P.length):0;return Math.abs((+m.shot||0)-v)<=2?lim(Math.round(+m.shot),0,100):v};
const ymd=t=>{const d=new Date(t);return d.getUTCFullYear()*1e4+(d.getUTCMonth()+1)*100+d.getUTCDate()};
function rate(p,m,old){
  const lv=chose(p.save),n0=p.n,o={e:{r:p.r,f:p.f,n:p.n},counted:old?.counted||0,foe:old?.foe||null,done:old?.done||0,w:0,l:0,day:null,cup:null},star=+m.lvl,c=cupOf(m);if(!MOST[m.mode]||m.mode==='cup'&&!c||!Array.isArray(m.pts)||!m.pts.length||![1,2,3].includes(star)||o.done)return o;
  const{n,end}=replay(m,c);if(n>o.counted){
    if(!o.foe){o.e=Elo.fresh(o.e);const want=c?Cups.foe(c,m.rd,Elo.base(o.e.r,lv),o.e.n,Elo):m.mode==='set'?Elo.foe(o.e.r,star,o.e.n,+m.up||0,lv):m.mode==='daily'?Elo.daily(Elo.base(o.e.r,lv),o.e.n):lim(Math.round(+m.foe)||1000,580,Elo.TOP),said=Math.round(+m.foe)||0;o.foe=Math.abs(said-want)<=60?said:want}
    // a match from before they chose a new level doesn't move the new one
    if(!(lv&&when(m.at)<lv.at))for(const q of m.pts.slice(o.counted,n))o.e=Elo.point(o.e,o.foe,!!q?.won,m.mode==='duel'?0:Elo.ease(o.e,o.foe,lv),lv);o.counted=n}
  const quiet=lv?.low&&!Elo.counts(lv,n0);      // somebody who just stepped down a level stays off the daily and weekend boards until it fits
  if(end&&m.over){o.done=1;end.won?o.w=1:o.l=1;const now=Date.now(),day=+m.day;if(m.mode==='daily'&&day>=ymd(now-7*DAY)&&day<=ymd(now+DAY)&&!quiet)o.day={day,us:end.us,him:end.him,score:shotScore(m)};if(c?.id==='week'&&m.first&&Math.abs(m.wk-Cups.week(ymd(now)).n)<2&&!quiet)o.cup={wk:m.wk,rd:m.rd,run:String(m.run||'').slice(0,20),won:end.won?1:0,score:shotScore(m)}}
  return o}
const json=(o,status=200,h={})=>new Response(typeof o==='string'?o:JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
const bad=(status,error)=>{throw{status,error}};
const clean=n=>String(n||'').replace(/[<>&"\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,16).trim();
const slug=n=>{const s=clean(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return s||[...clean(n)].map(c=>c.codePointAt(0).toString(16)).join('-')};
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),hash=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const same=async(a,b)=>{const[x,y]=await Promise.all([hash('k'+a),hash('k'+b)]);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0};
async function body(req,max){if(+(req.headers.get('content-length')||0)>max*4)bad(413,'That was too big to save.');const t=await req.text();if(t.length>max)bad(413,'That was too big to save.');try{const o=JSON.parse(t);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch{}bad(400,'That didn\'t look right.')}
const keyOf=req=>(/^Bearer ([a-f0-9]{48})$/.exec(req.headers.get('authorization')||'')||/(?:^|; )bp=([a-f0-9]{48})/.exec(req.headers.get('cookie')||'')||[])[1];
async function who(req,env,need=true){const t=keyOf(req);const p=t&&await env.DB.prepare('select p.id,p.name,p.no,p.save,p.at,p.r,p.f,p.n,p.own from tokens t join players p on p.id=t.player where t.h=?').bind(await hash(t)).first();if(!p&&need)bad(401,'Sign in again.');return p?{...p,token:t}:null}
async function newKey(env,player){const t=hex(crypto.getRandomValues(new Uint8Array(24)));await env.DB.prepare('insert into tokens(h,player,made) values(?,?,?)').bind(await hash(t),player,Date.now()).run();return t}
const cookie=(req,t)=>APPS.includes(req.headers.get('origin'))?{}:{'set-cookie':`bp=${t||''}; Path=/api; Max-Age=${t?YEAR:0}; HttpOnly; SameSite=Lax${new URL(req.url).protocol==='https:'?'; Secure':''}`};
// a save goes back out with the level the server worked out
const full=({save,r,f,n,own,...p})=>{const s=JSON.parse(save);if(own&&!s.full)s.full=own;if(n)s.elo={r,f,n};return{...p,save:s,elo:n?{r,f,n}:null}};
// some phones play their matches but never manage to save progress. Matches on file mean the lesson is behind them
const known=async(env,p)=>{const o=full(p);if(!o.save.taught){const m=await env.DB.prepare("select count(*) n,max(json_extract(rec,'$.mode')='train' and json_extract(rec,'$.over')=1) c from matches where player=?").bind(p.id).first();if(m.n){o.save.taught=true;if(m.c)o.save.coached=true}}return o};
// the level somebody chose, if there is one in their save
const chose=save=>{try{return Elo.chosen((typeof save==='string'?JSON.parse(save):save)?.lv)}catch{return null}};
/* A new choice sets the level the server keeps. One that's already in, or an older copy from another phone, changes nothing.
   n and low are filled in here, from the server's own count */
function choose(b,p){const s=b.save&&typeof b.save==='object'&&!Array.isArray(b.save)?b.save:{},was=chose(p?.save),now=chose(s),n=p?.n||0,r=p?.r||1000;if(now)now.at=when(now.at);
  if(now&&now.at>(was?.at||0)){s.lv={...now,n};if(p&&r-now.r>60)s.lv.low=1;else delete s.lv.low;b.save=s;return{r:now.r,f:.5,n}}
  if(was)s.lv=was;else delete s.lv;b.save=s;return p?{r:p.r,f:p.f,n:p.n}:{r:1000,f:.5,n:0}}
const saveOf=s=>{const t=JSON.stringify(s&&typeof s==='object'&&!Array.isArray(s)?s:{});if(t.length>6e4)bad(413,'That was too big to save.');return t},when=v=>Math.min(Date.now()+DAY,Math.max(0,+v||Date.now()));

// a level you chose has to fit before it counts on the board: about two matches, and up to seven or so past 5.0. The same sum as Elo.wait
const FITS=`coalesce(n-json_extract(save,'$.lv.n'),1e9)>=round(${TUNE.elo.board}+max(0,coalesce(json_extract(save,'$.lv.r'),0)-${TUNE.elo.high[0]})*${TUNE.elo.high[1]})`;
// somebody using the phone app by the deadline is a founding player
const early=req=>APPS.includes(req.headers.get('origin'))&&Date.now()<Gate.end?'founder':null;
const R={
  // is anybody here called that already?
  'GET taken':async(req,env,url)=>({n:(await env.DB.prepare('select count(*) n from players where slug=?').bind(slug(url.searchParams.get('name'))).first()).n}),
  // somebody new: they get a number, so two Sams never mix
  'POST join':async(req,env)=>{const b=await body(req,7e4),name=clean(b.name);if(!name)bad(400,'Type your first name to start.');const e=choose(b,null),s=slug(name),save=saveOf(b.save),at=when(b.at),n=(await env.DB.prepare('select count(*) n from players where slug=?').bind(s).first()).n,wide=n>3000;
    for(let i=0;i<8;i++){const no=wide?1e4+crypto.getRandomValues(new Uint32Array(1))[0]%9e4:1e3+crypto.getRandomValues(new Uint32Array(1))[0]%9e3,id=`${s}-${no}`;
      const r=await env.DB.prepare('insert or ignore into players(id,slug,no,name,save,at,made,src,hidden,own,r) values(?,?,?,?,?,?,?,?,?,?,?)').bind(id,s,no,name,save,at,Date.now(),APPS.includes(req.headers.get('origin'))?'app':'web',rude(name)?1:0,early(req),e.r).run();
      if(r.meta.changes){const token=await newKey(env,id);return json({id,name,no,token},200,cookie(req,token))}}bad(503,'Try again in a moment.')},
  // somebody back on another phone: name and number
  'POST back':async(req,env)=>{const b=await body(req,1e3),s=slug(b.name),no=parseInt(b.no,10)||0,now=Date.now(),t=await env.DB.prepare('select n,till from tries where k=?').bind(s).first();if(t&&t.till>now&&t.n>=20)bad(429,'Too many tries. Wait 15 minutes.');
    const p=await env.DB.prepare('select id,name,no,save,at,r,f,n,own from players where slug=? and no=?').bind(s,no).first();
    if(!p){await env.DB.prepare('insert into tries(k,n,till) values(?1,1,?2) on conflict(k) do update set n=case when till<?3 then 1 else n+1 end,till=?2').bind(s,now+9e5,now).run();bad(404,'That number doesn\'t match. Check it on your other phone.')}
    const token=await newKey(env,p.id);return json({...await known(env,p),token},200,cookie(req,token))},
  'GET me':async(req,env)=>{const p=await who(req,env,!!req.headers.get('authorization'));return p?json(await known(env,p),200,cookie(req,p.token)):{}},
  'PUT me':async(req,env)=>{const p=await who(req,env),b=await body(req,7e4),at=when(b.at),e=choose(b,p),L=chose(b.save);await env.DB.prepare('update players set save=?1,at=?2,own=coalesce(own,?3),r=case when ?5 then ?6 else r end,f=case when ?5 then ?7 else f end where id=?4').bind(saveOf(b.save),at,early(req),p.id,L&&L.at!==chose(p.save)?.at?1:0,e.r,e.f).run();return{at}},
  // the leaderboard: names, ratings and results of everybody who has finished a match. Never the player number, that's their way back in
  // ?day= gives everybody's first try at that day's tiebreak instead: widest win first, then the better shot score
  'GET board':async(req,env,url)=>{const me=await who(req,env,false),D=parseInt(url.searchParams.get('day'),10);
    if(D){const L=(await env.DB.prepare('select p.id,p.name,d.us,d.him,d.score from daily d join players p on p.id=d.player where d.day=? and p.hidden=0 order by d.us-d.him desc,d.score desc,d.at limit 200').bind(D).all()).results.map((p,i)=>({place:i+1,name:p.name,us:p.us,him:p.him,score:p.score,...(p.id===me?.id?{me:1}:{})}));return{day:D,n:L.length,top:L.slice(0,50),mine:L.slice(50).find(p=>p.me)||null}}
    // ?cup= is one weekend's tournament: rounds won first, then the better shot score. Only the first run counts
    const C=parseInt(url.searchParams.get('cup'),10);if(C){const L=(await env.DB.prepare('select p.id,p.name,c.rounds,c.n,c.sum from cups c join players p on p.id=c.player where c.wk=? and p.hidden=0 order by c.rounds desc,c.sum*1.0/c.n desc,c.at limit 200').bind(C).all()).results.map((p,i)=>({place:i+1,name:p.name,won:p.rounds,out:p.n>p.rounds?1:0,score:Math.round(p.sum/p.n),...(p.id===me?.id?{me:1}:{})}));return{cup:C,n:L.length,top:L.slice(0,50),mine:L.slice(50).find(p=>p.me)||null}}
    const L=(await env.DB.prepare(`select id,name,r,w,l from players where hidden=0 and w+l>0 and ${FITS} order by r desc,w desc,at limit 50`).all()).results,mine=me&&!L.some(p=>p.id===me.id)?await env.DB.prepare(`select a.name,a.r,a.w,a.l,(select count(*)+1 from players b where b.hidden=0 and b.w+b.l>0 and b.r>a.r and ${FITS.replaceAll('n-','b.n-').replaceAll('save','b.save')}) place from players a where a.id=? and a.w+a.l>0 and ${FITS.replaceAll('n-','a.n-').replaceAll('save','a.save')}`).bind(me.id).first():null;
    return{top:L.map((p,i)=>({place:i+1,name:p.name,r:p.r,w:p.w,l:p.l,...(p.id===me?.id?{me:1}:{})})),mine:mine?{...mine,me:1}:null}},
  // everything about you, gone
  'DELETE me':async(req,env)=>{const p=await who(req,env);await env.DB.batch(['matches','tokens','notes','daily','cups'].map(t=>env.DB.prepare(`delete from ${t} where player=?`).bind(p.id)).concat(env.DB.prepare('delete from players where id=?').bind(p.id)));return json({gone:true},200,cookie(req,''))},
  'PUT match':async(req,env,url,id)=>{const p=await who(req,env);if(!id.startsWith(p.id+'-')||!/^[\w-]{5,80}$/.test(id))bad(400,'That didn\'t look right.');const b=await body(req,3e5);b.id=id;b.who=p.id;b.name=p.name;
    const old=await env.DB.prepare('select counted,foe,done from matches where id=?').bind(id).first(),o=rate(p,b,old),had=old?.counted||0,news=o.counted!==had||o.done!==(old?.done||0),Q=[env.DB.prepare('insert into matches(id,player,at,rec,counted,foe,done) values(?1,?2,?3,?4,?5,?6,?7) on conflict(id) do update set at=?3,rec=?4,counted=?5,foe=?6,done=?7').bind(id,p.id,when(b.at),JSON.stringify(b),o.counted,o.foe,o.done)];
    // n is checked again here, so the same points can't count twice if two copies arrive together
    if(news)Q.push(env.DB.prepare('update players set r=?,f=?,n=?,w=w+?,l=l+? where id=? and n=?').bind(o.e.r,o.e.f,o.e.n,o.w,o.l,p.id,p.n));
    if(o.day)Q.push(env.DB.prepare('insert or ignore into daily(day,player,us,him,score,at) values(?,?,?,?,?,?)').bind(o.day.day,p.id,o.day.us,o.day.him,o.day.score,Date.now()));
    // a run at the weekend tournament grows one round at a time, and only while it's still alive
    if(o.cup)Q.push(o.cup.rd===0?env.DB.prepare('insert or ignore into cups(wk,player,run,rounds,n,sum,at) values(?,?,?,?,1,?,?)').bind(o.cup.wk,p.id,o.cup.run,o.cup.won,o.cup.score,Date.now()):env.DB.prepare('update cups set rounds=rounds+?,n=n+1,sum=sum+?,at=? where wk=? and player=? and run=? and n=? and rounds=?').bind(o.cup.won,o.cup.score,Date.now(),o.cup.wk,p.id,o.cup.run,o.cup.rd,o.cup.rd));
    await env.DB.batch(Q);return{ok:true,elo:o.e}},
  // how everybody did on a ball that was sent as a link
  'POST pick':async(req,env)=>{const q=await body(req,200),b=String(q.b||''),t=q.t|0;if(!/^[a-z]{2,8}\.\d{1,3}$/.test(b)||t<0||t>3)bad(400,'That didn\'t look right.');return await env.DB.prepare(`insert into picks(ball,t${t}) values(?,1) on conflict(ball) do update set t${t}=t${t}+1 returning t0,t1,t2,t3`).bind(b).first()},
  // counts a tap on an invite or an offer. Just the number, never who
  'POST tick':async(req,env)=>{const k=String((await body(req,200)).k||'');if(!/^(see|tap|buy)-[a-z0-9-]{1,30}$/.test(k))bad(400,'That didn\'t look right.');await env.DB.prepare('insert into ticks(day,k,n) values(?,?,1) on conflict(day,k) do update set n=n+1').bind(ymd(Date.now()),k).run();return{ok:true}},
  'POST note':async(req,env)=>{const p=await who(req,env,false),b=await body(req,6e3),t=String(b.text||'').trim().slice(0,4000);if(!t)bad(400,'Type a message first.');await env.DB.prepare('insert into notes(at,player,text,reply) values(?,?,?,?)').bind(Date.now(),p?.id||null,t,String(b.reply||'').trim().slice(0,120)||null).run();return{ok:true}},
  // the owner's page. A one-time link lets him pick the password, and signing in gives that browser a key for 30 days
  'POST owner':async(req,env,url,what)=>{const b=await body(req,1e3),pass=String(b.pass||''),val=k=>env.DB.prepare('select v from owner where k=?').bind(k).first('v');
    if(what==='setup'){const c=await val('setup');if(!c||!await same(c,await hash('setup'+String(b.code||''))))bad(403,'This setup link was already used.');if(pass.length<8)bad(400,'Use at least 8 characters.');const salt=hex(crypto.getRandomValues(new Uint8Array(16)));await env.DB.batch([env.DB.prepare("insert or replace into owner(k,v) values('pass',?)").bind(salt+':'+await hash(salt+pass)),env.DB.prepare("delete from owner where k='setup'"),env.DB.prepare('delete from tokens where player=?').bind(BOSS)]);return{token:await newKey(env,BOSS)}}
    if(what==='login'){const h=await val('pass');if(!h)bad(503,'Open your setup link first.');const[salt,v]=h.split(':');if(!await same(v,await hash(salt+pass)))bad(403,'Wrong password.');return{token:await newKey(env,BOSS)}}
    if(what==='hide'){await boss(req,env);await env.DB.prepare('update players set hidden=? where id=?').bind(b.hidden?1:0,String(b.id||'')).run();return{ok:true}}bad(404,'Not here.')},
  // rows go out as they are, so this stays quick however much there is
  'GET owner':async(req,env,url,what)=>{await boss(req,env);
    if(what==='players'){const r=(await env.DB.prepare('select id,name,no,at,made,src,hidden,r,w,l,save from players order by at desc limit 2000').all()).results;return json('['+r.map(({save,...p})=>JSON.stringify(p).slice(0,-1)+',"save":'+save+'}').join(',')+']')}
    if(what==='matches'){const after=+url.searchParams.get('after')||0,r=(await env.DB.prepare('select rowid r,rec from matches where rowid>? order by rowid limit 60').bind(after).all()).results;return json(`{"next":${r.length===60?r.at(-1).r:0},"rows":[${r.map(m=>m.rec).join(',')}]}`)}
    if(what==='ticks')return(await env.DB.prepare('select day,k,n from ticks order by day desc,k limit 600').all()).results;
    if(what==='notes')return(await env.DB.prepare('select n.id,n.at,n.text,n.reply,p.name,p.no from notes n left join players p on p.id=n.player order by n.at desc limit 200').all()).results;bad(404,'Not here.')},
  'DELETE owner':async(req,env,url,what)=>{await boss(req,env);const id=url.searchParams.get('id')||'';if(what!=='players'||!id||id===BOSS)bad(404,'Not here.');await env.DB.batch(['matches','tokens','notes','daily','cups'].map(t=>env.DB.prepare(`delete from ${t} where player=?`).bind(id)).concat(env.DB.prepare('delete from players where id=?').bind(id)));return{gone:true}}};
const BOSS='*owner';async function boss(req,env){const t=keyOf(req),r=t&&await env.DB.prepare('select made from tokens where h=? and player=?').bind(await hash(t),BOSS).first();if(!r||r.made<Date.now()-30*DAY)bad(401,'Sign in again.')}
const SLOW=new Set(['POST join','POST back','POST note','POST owner','POST tick','POST pick']);

export default{async fetch(req,env){
  const url=new URL(req.url),o=req.headers.get('origin'),cors=APPS.includes(o)?{'access-control-allow-origin':o,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,DELETE','access-control-max-age':'86400',vary:'origin'}:{};
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  let r;try{const[,,a,b='']=url.pathname.split('/'),k=req.method+' '+a,f=R[k];if(!f)bad(404,'Not here.');
    if(SLOW.has(k)&&env.SLOW&&!(await env.SLOW.limit({key:k+(req.headers.get('cf-connecting-ip')||'')})).success)bad(429,'Slow down a little and try again.');
    r=await f(req,env,url,decodeURIComponent(b));if(!(r instanceof Response))r=json(r)}
  catch(e){if(!e?.status)console.error(JSON.stringify({at:url.pathname,method:req.method,error:String(e?.stack||e)}));r=json({error:e?.status?e.error:'Something went wrong. Try again.'},e?.status||500)}
  for(const h in cors)r.headers.set(h,cors[h]);return r}};
