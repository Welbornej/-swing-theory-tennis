// an older engine on a machine without a graphics chip: plays with a tiny picture, so what's tested is the game and not the drawing. usage: node why.mjs folder out name
import http from'http';import fs from'fs';import path from'path';const[,,dir,out,name]=process.argv,{webkit}=await import('playwright');fs.mkdirSync(out,{recursive:true});
const T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',bin:'application/octet-stream'};let steps=[],last=Date.now();const t0=Date.now();
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/log?')){last=Date.now();steps.push(((last-t0)/1000).toFixed(1)+' '+decodeURIComponent(q.url.slice(5)));r.writeHead(200);return r.end()}const p=path.join(dir,q.url.split('?')[0]==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));if(q.url.startsWith('/api/')||!fs.existsSync(p)){r.writeHead(503);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/plain'});fs.createReadStream(p).pipe(r)}).listen(0,'127.0.0.1');await new Promise(r=>setTimeout(r,300));
const log=t=>{fs.appendFileSync(`${out}/why.txt`,`${name}: ${t}\n`);console.log(name,t)},b=await webkit.launch();log('engine '+b.version());
const c=await b.newContext({viewport:{width:375,height:667},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>log('error '+e));p.on('console',m=>m.type()==='error'&&!/503/.test(m.text())&&log('console '+m.text().slice(0,200)));
const probe=fs.readFileSync(new URL('./probe.js',import.meta.url),'utf8').replace("fetch(S+'/state'","Promise.reject('')&&fetch(S+'/state'");
// on Linux these two old engines never get round to timers while they're busy drawing. iPhones do. So here the drawing waits its turn too
await p.addInitScript(()=>{Object.defineProperty(window,'devicePixelRatio',{get:()=>.15});window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),25);window.cancelAnimationFrame=clearTimeout});
await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction(()=>window.World&&World.ready,null,{timeout:120000});
await p.evaluate(()=>{let n=0;const R=window.requestAnimationFrame;window.requestAnimationFrame=cb=>R(t=>{n++;cb(t)});
  setInterval(()=>{const B=__roo,g=B.g,m=B.match,x=new XMLHttpRequest;x.open('GET','/log?'+encodeURIComponent([`frames ${n}`,m?.mode,B.Rep.on?'replay':g.phase,'point '+(m?.pt??'-'),'games '+(m?.games||''),'pts '+(m?.pts||''),document.getElementById('sheet').open?'sheet: '+(document.getElementById('nmMsg')?.textContent||'open'):'',document.getElementById('hint')?.textContent.slice(0,50)].join(' | ')),false);try{x.send()}catch{}},2000)});
await p.waitForTimeout(2000);await p.click('#side .go',{timeout:120000});await p.waitForTimeout(1500);await p.fill('#nm','Tess');await p.click('#nameF button[type=submit]',{timeout:120000});log('pressed');
await p.evaluate(s=>{(0,eval)(s);__auto(1)},probe);
for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,5000));if(Date.now()-last>40000){log('quiet for 40 s');break}}
log('last: '+steps.at(-1));fs.writeFileSync(`${out}/${name}-steps.txt`,steps.join('\n'));process.exit(0);
