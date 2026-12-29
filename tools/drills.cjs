// fills game/drills.json: real balls for the practice courts, each one checked by playing it out. usage: node tools/drills.cjs [balls per drill] [drill ids]
// run it again after changing how the game plays (game/tune.js, match.js, sim.js, phys.js)
const fs=require('fs'),B=__dirname+'/../game/',src=f=>fs.readFileSync(B+f,'utf8').replace(/typeof module!=='undefined'/g,'false');
const G=new Function(['tune.js','phys.js','sim.js','elo.js','match.js','drills.js'].map(src).join('\n')+';return{M:Match,P:Phys,D:Drills}')(),{M,P,D}=G,per=+process.argv[2]||40,only=process.argv.slice(3);
const HOUSE={sf:3,ss:4,sk:2,fc:4,fl:3,bc:3,bl:3,ang:3,vol:3,drop:2,lob:3},EX={auto:1,e:0,raw:0,G:1,P:1,dir:1},ROLLS=+process.env.ROLLS||160;
const gs=r=>Math.sqrt(-2*Math.log(r()||1e-9))*Math.cos(6.2832*r()),X=[-3.3,-2.1,-.6,.6,2.1,3.3],Y=[5,8.4,10];
const cand=k=>{if(k.why==='toss')return M.options(k);const L=[];for(const x of X)for(const y of Y)for(const s of['top','slice','flat'])L.push(M.aim(k,x,y,s));for(const x of[-2.6,0,2.6])L.push(M.aim(k,x,2,'slice'));if(M.sitter(k)>.45)for(const x of[-3,3])L.push(M.aim(k,x,7.5,'power'));return L};
function out(k,r){for(let c=0;c<40;c++){let b=null,bv=-9;for(const o of cand(k)){const v=o.win+.10*gs(r);if(v>bv)bv=v,b=o}const x=M.play(k,b,EX);if(x.end)return x.won;k=x.next}return false}
const roll=(k,x,y,sp)=>{let w=0;for(let i=0;i<ROLLS;i++){const r=M.rng(i*77+3),q={...k,seed:90001+i*13},z=M.play(q,M.aim(q,x,y,sp),EX);if(z.end?z.won:out(z.next,r))w++}return w/ROLLS};
const SV={wide:3.3,T:.7},spin=(k,x,y)=>['top','slice','flat'].map(s=>M.aim(k,x,y,s)).sort((a,b)=>b.win-a.win)[0];
const FILE=process.env.OUT||B+'drills.json',O=fs.existsSync(FILE)?JSON.parse(fs.readFileSync(FILE)):{};P.surface('hard');
for(const d of D.LIST){if(only.length&&!only.includes(d.id))continue;M.mePlay('chip');M.rival(d.by,2);const L=[],t0=Date.now();let tried=0,wrong=0,flat=0;
  for(const f of D.find(M,d,HOUSE,d.id.length*991+d.id.charCodeAt(0)*17+(+process.env.SEED||0),1e6)){if(!f)continue;const{k,b,e}=f;tried++;
    // the wrong ideas: the mirror image, the middle, and the other depth. The right one has to beat them all when it's played out, and one of them by a clear margin
    const alt=k.why==='toss'?(w=>[[(Math.abs(b.tx)>2?.7:3.3)*w,5.4],[2*w,5.4]])(k.court==='deuce'?-1:1):[[-b.tx,b.ty],[0,9.6],[b.tx,b.ty>7?4.8:9.8],[-Math.sign(b.tx||1)*3.3,5]],A=alt.map(([x,y])=>spin(k,x,y)).filter(o=>Math.hypot(o.tx-b.tx,o.ty-b.ty)>1.6);
    if(b.win-Math.min(...A.map(o=>o.win))<.12){flat++;continue}const w=roll(k,b.tx,b.ty,b.spin),V=A.map(o=>roll(k,o.tx,o.ty,o.spin));
    const sv=k.why==='toss'||k.why==='serve';     // a serve or a return only sets up the point, so the right one wins by less
    if(sv?w<V.reduce((a,b)=>a+b,0)/V.length+(k.why==='toss'?.03:.015):w<Math.max(...V)-.03||w-Math.min(...V)<.12){wrong++;if(tried<per*12)continue;break}L.push(e);if(L.length>=per||Date.now()-t0>(+process.env.MAX||9e5))break}
  O[d.id]=L;fs.writeFileSync(FILE,JSON.stringify(O));console.log(d.id,L.length,'kept of',tried,'too flat',flat,'answer not proven',wrong,Math.round((Date.now()-t0)/1000)+'s')}
