// plays the Android app with real taps on a simulated phone, and writes down what happened
import{_android as android}from'playwright';import fs from'fs';
const out=process.argv[2]||'out',L=[],say=(...a)=>{const t=a.map(v=>typeof v==='string'?v:JSON.stringify(v)).join(' ');L.push(t);console.log(t);fs.writeFileSync(out+'/report.txt',L.join('\n')+'\n')},nap=ms=>new Promise(r=>setTimeout(r,ms)),PKG='app.swingtheory.tennis';
const[d]=await android.devices();say(d.model(),'Android',(await d.shell('getprop ro.build.version.release')).toString().trim(),'web view',(await d.shell('dumpsys package com.google.android.webview | grep versionName | head -1')).toString().trim());
await d.shell('settings put global window_animation_scale 0');await d.shell(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);await nap(4000);await d.screenshot({path:out+'/0-open.png'});
const w=await d.webView({pkg:PKG}),p=await w.page(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));p.on('console',m=>m.type()==='error'&&errs.push('log: '+m.text().slice(0,200)));
let n=0;const pic=async t=>{await d.screenshot({path:`${out}/${++n}-${t}.png`});say(n,t,errs.length?errs.splice(0):'')},until=async(f,s=60)=>{for(let i=0;i<s*2;i++){if(await p.evaluate(f).catch(()=>0))return true;await nap(500)}return false};
// where something on the page is on the glass
const dpr=await p.evaluate('devicePixelRatio'),glass=async(sel)=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]},sel);return r&&{x:Math.round(r[0]*dpr),y:Math.round(r[1]*dpr)}},tap=async sel=>{const q=await glass(sel);if(!q){say('nothing at',sel);return false}await d.input.tap(q);await nap(900);return true};
say('court ready',await until('window.__roo&&window.World&&World.ready',150));await nap(2500);await pic('home');
say('phone parts',await p.evaluate('Object.keys(window.Native||{}).join()'),'size',await p.evaluate('[innerWidth,innerHeight,devicePixelRatio].join()'),'top',await p.evaluate("getComputedStyle(document.body).paddingTop"));
say('store',await p.evaluate("Native.store.state().then(q=>JSON.stringify(q),e=>'error '+(e.message||e))"),'full',await p.evaluate('__roo.st.full'));
await tap('#side .go');say('first lesson',await until("__roo.match&&__roo.match.mode==='lesson'",60));await until("__roo.g.phase==='aim'&&__roo.g.frozen",40);await pic('lesson');
// the coached serve: press the glowing spot and flick down
{const q=await p.evaluate("(()=>{const o=__roo.target(),r=document.getElementById('stage').getBoundingClientRect(),z=World.P(o.tx,-o.ty,0);return[r.left+z[0],r.top+z[1]]})()"),a={x:Math.round(q[0]*dpr),y:Math.round(q[1]*dpr)};await d.shell(`input swipe ${a.x} ${a.y} ${a.x} ${a.y+260} 120`)}
await nap(2500);say('after a flick',await p.evaluate("[__roo.g.phase,__roo.g.log.length].join()"));await pic('flick');
await p.evaluate("Object.assign(__roo.st,{taught:true,spun:1,coached:true,anon:1});__roo.save();__roo.home()");await nap(1500);await pic('home2');
for(const[m,o,t]of[['drill',"{id:'open',lvl:1}",'drill'],['daily','{}','daily']]){await p.evaluate(`void __roo.newMatch('${m}',${o})`);await until('__roo.match&&__roo.g.phase!=="home"',60);await nap(3500);await pic(t);say(t,'ms a frame',await p.evaluate("new Promise(r=>{let n=0,t0=performance.now();const f=()=>{if(++n<60)return requestAnimationFrame(f);r(Math.round((performance.now()-t0)/60))};requestAnimationFrame(f)})"))}
await p.evaluate("__roo.home();__roo.sheet('cups')");await nap(900);await pic('tournaments');await d.shell('input keyevent 4');await nap(800);say('back closes the window',await p.evaluate("!document.getElementById('sheet').open"));
await p.evaluate("void __roo.enter('sand')");await until("__roo.match&&__roo.match.mode==='cup'",60);await nap(3000);await pic('cup');await d.shell('input keyevent 4');await nap(1200);say('back goes home',await p.evaluate("__roo.g.phase"));
await d.shell('input keyevent 3');await nap(1500);await d.shell(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);await nap(2500);await pic('back-again');say('errors',errs);
fs.writeFileSync(out+'/crash.txt',(await d.shell('logcat -d -b crash')).toString().slice(-6000));fs.writeFileSync(out+'/log.txt',(await d.shell("logcat -d | grep -iE 'swingtheory|Capacitor|chromium' | tail -120")).toString());await d.close();process.exit(0);
