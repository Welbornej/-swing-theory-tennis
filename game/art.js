// Venues, the skyline, and everything drawn on top of the 3D court: aiming, the timing ring, arrows and labels.
const Art=(()=>{
const S=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const V={
 melb:{name:'Sunscreen Park',short:'Sunscreen',place:'Summer hard court',court:'#2b76cf',alt:'#2670c8',sur:'#5db1e8',alt2:'#54a8e0',mark:'#1c57a4',puff:'#d6ecfb',wall:'#123a78',trim:'#ffd23f',seat:'#1d57a8',sky:{day:['#2fa5e4','#bfe9fb'],late:['#3aa0dd','#ffe6b0'],gold:['#5a9fd6','#ffc58a'],dusk:['#4a5fae','#ff9e8a'],night:['#0c1a45','#3a3f86']},
  you:{a:'#ffd23f',b:'#0f7f8c',t:'#0f7f8c',n:'#fff',style:'sash'},opp:{a:'#e8475f',b:'#ffffff',t:'#ffd23f',style:'bar'},judge:{kit:{a:'#fff',b:'#1d63bd',t:'#1d63bd',style:'hoops'},hat:'sun'},kid:{kit:{a:'#ffd23f',b:'#1d63bd',t:'#1d63bd'},hat:'sun'},words:'SUNSCREEN PARK'},
 paris:{name:'The Dust Bowl',short:'Dust Bowl',place:'Red clay',court:'#cf6b3c',alt:'#c86336',sur:'#c96537',alt2:'#c15e32',mark:'#a84a22',puff:'#e79a6c',wall:'#1f4b3c',trim:'#f0b64a',seat:'#8a6a4e',sky:{day:['#8cc3e6','#fbe6d2'],late:['#8fbbe0','#ffd9b0'],gold:['#a9a5d6','#ffb98f'],dusk:['#6a5aa0','#ff927c'],night:['#1a1c48','#5a3f7c']},
  you:{a:'#ffffff',b:'#2456b0',t:'#2456b0',n:'#d9412e',style:'bar'},opp:{a:'#20355e',b:'#f0b64a',t:'#f0b64a',style:'sash'},judge:{kit:{a:'#f4e8cd',b:'#dfcda2',t:'#2b3f73'},hat:'beret'},kid:{kit:{a:'#1f4b3c',b:'#f0b64a',t:'#d9412e',style:'hoops'},hat:'beret'},words:'THE DUST BOWL'},
 wimb:{name:'The Good Lawn',short:'Good Lawn',place:'Grass',court:'#69ab4b',alt:'#5c9e41',sur:'#4f9139',alt2:'#4a8a35',mark:'#b9a765',puff:'#cfe6a6',wall:'#17432c',trim:'#e9dff5',seat:'#2b6a45',sky:{day:['#8fbfe2','#e8f1f6'],late:['#9ac0de','#f6eed8'],gold:['#9fb2d6','#ffd7a6'],dusk:['#7270ae','#f7a99a'],night:['#1b2450','#4b4a86']},
  you:{a:'#ffffff',b:'#e6e9f2',t:'#2f8a55',n:'#2f8a55',style:'bar'},opp:{a:'#ffffff',b:'#e6e0f0',t:'#6d3f98',style:'bar'},judge:{kit:{a:'#fff',b:'#2d4a8c',t:'#2d4a8c',style:'blazer'},hat:'boater'},kid:{kit:{a:'#27407c',b:'#fff',t:'#6d3f98'},hat:'cap'},words:'THE GOOD LAWN'},
 ny:{name:'Midnight Park',short:'Midnight',place:'Big city at night',court:'#2d63cf',alt:'#2a5cc4',sur:'#3c8a62',alt2:'#37825b',mark:'#1e4690',puff:'#d5e2f7',wall:'#101a3c',trim:'#ff7a45',seat:'#26346e',sky:{day:['#1c2f74','#f08f7c'],late:['#1a2866','#d9708a'],gold:['#151f55','#a9568f'],dusk:['#101846','#6a4391'],night:['#0a1034','#343a86']},
  you:{a:'#ffd400',b:'#141c42',t:'#141c42',n:'#141c42',style:'bar'},opp:{a:'#ff5a36',b:'#ffffff',t:'#ffffff',style:'hoops'},judge:{kit:{a:'#26305e',b:'#ff7a45',t:'#ff7a45'},hat:'cap'},kid:{kit:{a:'#ffffff',b:'#ff7a45',t:'#2f5fb8',style:'hoops'},hat:'cap'},words:'MIDNIGHT PARK'},
 beach:{free:1,name:'Chip\'s Cove',short:'Chip\'s Cove',place:'Sand, surf and sunburn',tex:'beach',court:'#1c6fc9',alt:'#1c6fc9',lane:'#3f8bdc',sur:'#efca88',alt2:'#e8c084',mark:'#144f96',puff:'#fbe8c2',line:'#ffffff',wall:'#0f7f93',trim:'#ffd23f',seat:'#19b5c9',sea:[['#2ec4cf','#1b8fd0','#b4f2ea'],['#7a78c0','#4f4f98','#f0a8b0'],['#1c3a78','#101f52','#3f62a8']],sky:{day:['#3f9fee','#c9efff'],late:['#58a4e6','#ffe3c0'],gold:['#7d86d0','#ffb08a'],dusk:['#5a4aa0','#ff8a86'],night:['#0c1240','#3a2f80']},
  you:{a:'#ffffff',b:'#2f7fd0',t:'#2f7fd0',n:'#2f7fd0',style:'hoops'},opp:{a:'#19b5c9',b:'#ffd23f',t:'#ff6f59',style:'loud'},words:'COPABOUNCANA PIER'},
 lagoon:{free:1,name:'Lobb Lagoon',short:'The lagoon',place:'Tiki bar, hammocks, a turtle',tex:'deck',court:'#14708c',alt:'#126a86',sur:'#cf9d66',alt2:'#c08d56',mark:'#8a5a30',puff:'#f0d8ac',line:'#fff6dc',wall:'#7a4a26',trim:'#ff8a4a',seat:'#38b8b0',sea:[['#2fd0c4','#159fb4','#7ff0dc'],['#4f8fb8','#3a6a9c','#a8a8c8'],['#16506e','#0c2a50','#2f86a0']],sky:{day:['#3aa6e8','#d2f4f2'],late:['#4aa6dc','#fbefc8'],gold:['#5f9cd0','#ffcf98'],dusk:['#4a57a4','#ffa08a'],night:['#081a40','#235080']},
  you:{a:'#ffffff',b:'#ff8a4a',t:'#ff8a4a',n:'#14708c',style:'sash'},opp:{a:'#ff8a4a',b:'#fff0c4',t:'#14708c',style:'loud'},words:'LOBB LAGOON'},
 roof:{free:1,name:'Skylob Tower',short:'Rooftop',place:'Cookout, sixty floors up',tex:'mural',court:'#4a3fb8',alt:'#4438ad',sur:'#1f9fae',alt2:'#1b94a3',mark:'#2f2688',puff:'#dfe3ff',wall:'#1a2147',trim:'#ff4f9a',seat:'#39457c',sky:{day:['#4a9fe0','#d9eefb'],late:['#5a97d8','#ffe3b8'],gold:['#5b7cc8','#ffb48a'],dusk:['#3a3f94','#ff8a9a'],night:['#080e30','#2f3580']},
  you:{a:'#ffffff',b:'#ff4f9a',t:'#2a2f6e',n:'#2a2f6e',style:'sash'},opp:{a:'#5b35c9',b:'#ff4f9a',t:'#19c3d6',style:'loud'},words:'SKYLOB TOWER'},
 bath:{free:1,name:'The Bathhouse',short:'Bathhouse',place:'Steam, cold milk and a cat',tex:'tile',court:'#2b7f8c',alt:'#277886',sur:'#c9b99c',alt2:'#bfae90',mark:'#1c5a64',puff:'#efe6d0',line:'#fffaf0',wall:'#2a4a6a',trim:'#ff8a5a',seat:'#6a7f94',sea:[['#4fa3c4','#2a6f9c','#a8d8e4'],['#6f7cb8','#454f94','#e0a6b0'],['#1c3574','#0e1a48','#3a5a9c']],sky:{day:['#5aa6dc','#f3efe2'],late:['#6aa0d6','#ffe0b8'],gold:['#8a8ecb','#ffbb92'],dusk:['#5f559c','#ff9a8c'],night:['#0b1240','#3f3f80']},
  you:{a:'#ffffff',b:'#4fb79c',t:'#2a4f9a',n:'#c0503a',style:'bar'},opp:{a:'#2a4f9a',b:'#ffffff',t:'#c0503a',style:'loud'},words:'THE BATHHOUSE'},
 river:{free:1,fix:'dusk',name:'Riverside, 5 a.m.',short:'Riverside',place:'Han River, before the city wakes',tex:'count',court:'#5a55b4',alt:'#5550ac',sur:'#d08a9c',alt2:'#c97f92',mark:'#3a3684',puff:'#ffe0e4',line:'#ffffff',wall:'#4a3f7a',trim:'#ffb35a',seat:'#7a78b0',sea:[['#8f9fd8','#6a74bc','#ffc9c0'],['#8a92d0','#5f68b4','#ffc0b8'],['#2a3678','#161f54','#5a6ab0']],sky:{day:['#6a7ccc','#ffc9b4'],late:['#6a7ccc','#ffc9b4'],gold:['#6a7ccc','#ffc9b4'],dusk:['#6a7ccc','#ffc9b4'],night:['#6a7ccc','#ffc9b4']},
  you:{a:'#ffffff',b:'#ff6f9f',t:'#5a4a8a',n:'#3fae7a',style:'bar'},opp:{a:'#5a4a8a',b:'#ffb9c8',t:'#3fae7a',style:'loud'},words:'FROM THE TOP'},
 neon:{free:1,fix:'night',name:'Neon Heights',short:'Neon',place:'Arcade, noodles, dance floor',tex:'grid',court:'#241a66',alt:'#201760',sur:'#120f38',alt2:'#100d32',mark:'#0c0a28',puff:'#c8d2ff',line:'#6ff2ff',rough:.5,wall:'#14143a',trim:'#ff3fb4',seat:'#2c3070',sky:{day:['#070820','#3a1a6a'],late:['#070820','#3a1a6a'],gold:['#070820','#3a1a6a'],dusk:['#070820','#3a1a6a'],night:['#070820','#3a1a6a']},
  you:{a:'#e8f8ff',b:'#36e4ff',t:'#1b1c4a',n:'#1b1c4a',style:'sash'},opp:{a:'#1b1c4a',b:'#ff3fb4',t:'#ffe14a',style:'loud'},words:'NEON HEIGHTS'},
 cliff:{free:1,name:'Santo Lobbo',short:'Island',place:'Infinity pool, yachts, cats',tex:'flag',court:'#2a6fcc',alt:'#2768c2',sur:'#dcd6cc',alt2:'#c4bcb0',mark:'#1f4f9a',puff:'#e8eef8',line:'#ffffff',wall:'#1f5fc4',trim:'#f06aa8',seat:'#f2e6cf',sea:[['#1f78c8','#0f4f98','#46a8dc'],['#6a68b8','#3f3f90','#e09ab0'],['#1a3474','#0d1a48','#35549c']],sky:{day:['#2f8fe6','#dff2fb'],late:['#4a92dc','#ffe6d0'],gold:['#6f8ad0','#ffb890'],dusk:['#5f4fa8','#ff8f8f'],night:['#0b1442','#37458f']},
  you:{a:'#ffffff',b:'#f06aa8',t:'#f06aa8',n:'#1f5fc4',style:'bar'},opp:{a:'#ffffff',b:'#ffd92e',t:'#2f6fc0',style:'loud'},words:'SANTO LOBBO'},
 plaza:{free:1,name:'Piazza Lobbo',short:'Old town',place:'Espresso, scooters, a fountain',tex:'cobble',court:'#c25a3c',alt:'#ba5437',sur:'#d2bd98',alt2:'#c6b08a',mark:'#8a3a22',puff:'#efdcb8',line:'#fff8e6',wall:'#6b2f2a',trim:'#2f7d6a',seat:'#8a6a4e',sea:[['#2a8ec4','#17689c','#66c8d8'],['#6a74b4','#444a90','#d8a0a8'],['#1a3474','#0d1a48','#35549c']],sky:{day:['#4a9fe4','#f6efdc'],late:['#5f9cd8','#ffe2b4'],gold:['#7a8ecc','#ffb988'],dusk:['#6a4f98','#ff9080'],night:['#0b1242','#40387f']},
  you:{a:'#ffffff',b:'#2f7d6a',t:'#2f7d6a',n:'#c8322b',style:'bar'},opp:{a:'#c8322b',b:'#ffd23f',t:'#2f7d6a',style:'loud'},words:'PIAZZA LOBBO'}};
let cv,c,W=0,H=0,dpr=1,ven='melb',time='day',standY=0;
function init(el){cv=el;c=el.getContext('2d')}
let w3=null,skyH=0;
const P=(x,y,z=0)=>w3?w3.P(x,y,z):[W/2,H/2,20];
// screen point back to a point on the court
const unP=(sx,sy)=>w3?w3.unP(sx,sy):null;
function fit(w,h){W=w;H=h;dpr=Math.min(2.25,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';if(w3){w3.fit(w,h);w3.set(ven,time)}}
function set(v,t){if(v)ven=v;if(t)time=t;if(w3)w3.set(ven,time)}
const use3=w=>{w3=w};
function flat(){c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1}
function clear(){c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H)}
// the skyline on its own, for the 3D stadium's backdrop
function sky(g,w,h,k,t){const K=[W,H,standY,ven,time,skyH];W=w;H=h;standY=h*.8-8;ven=k;time=t;skyH=h*.36;const v=V[k],s=v.sky[t],G=g.createLinearGradient(0,h*.3,0,h*.82);G.addColorStop(0,s[0]);G.addColorStop(1,s[1]);g.fillStyle=G;g.fillRect(0,0,w,h);skyline(g,v,Match.rng(k.length*91+7));[W,H,standY,ven,time,skyH]=K}
const quad=(g,pts,col)=>{g.beginPath();pts.forEach((p,i)=>{const q=P(...p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fillStyle=col;g.fill()};
const circ=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const dark=()=>ven==='ny'||time==='night'||time==='dusk';
function motif(g,x,y,r,v){
  if(ven==='melb'){circ(g,x,y,r*.5,v.trim);g.strokeStyle=v.trim;g.lineWidth=r*.14;for(let i=0;i<8;i++){const a=i*.785;g.beginPath();g.moveTo(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke()}}
  else if(ven==='paris'){g.strokeStyle=v.trim;g.lineCap=g.lineJoin='round';g.lineWidth=r*.42;g.beginPath();g.moveTo(x,y+r*.8);g.lineTo(x,y-r*.8);g.stroke();g.lineWidth=r*.28;g.beginPath();g.moveTo(x,y+r*.35);g.lineTo(x-r*.62,y+r*.35);g.lineTo(x-r*.62,y-r*.2);g.moveTo(x,y+r*.1);g.lineTo(x+r*.62,y+r*.1);g.lineTo(x+r*.62,y-r*.45);g.stroke()}      // a cactus
  else if(ven==='wimb'){for(let i=0;i<8;i++){const a=i*.785;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#ffffff';g.beginPath();g.ellipse(r*.6,0,r*.42,r*.22,0,0,7);g.fill();g.restore()}circ(g,x,y,r*.32,'#ffd23f')}      // a daisy
  else{g.fillStyle=v.trim;g.beginPath();g.moveTo(x,y-r);for(let i=1;i<10;i++){const a=-Math.PI/2+i*.6283,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
}
function tree(g,x,y,s,cols,R,trunk='#e9dccb'){g.strokeStyle=trunk;g.lineCap='round';g.lineWidth=s*.09;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.08,y-s*.4,x-s*.02,y-s*.75);g.moveTo(x+s*.04,y-s*.4);g.lineTo(x+s*.3,y-s*.72);g.moveTo(x+s*.02,y-s*.35);g.lineTo(x-s*.27,y-s*.66);g.stroke();
  for(const[k,dy]of[[0,.02],[1,0],[2,-.05]])for(const[a,b,r]of[[0,-.92,.3],[.34,-.78,.24],[-.32,-.74,.25],[.13,-1.06,.2],[-.16,-1.02,.21]])circ(g,x+a*s-(k*.05*s),y+(b+dy)*s,r*s*(1-k*.27),cols[k])}
const cloud=(g,x,y,s,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,s*1.3,s*.32,0,0,7);g.ellipse(x-s*.4,y-s*.22,s*.42,s*.36,0,0,7);g.ellipse(x+s*.22,y-s*.36,s*.55,s*.46,0,0,7);g.ellipse(x+s*.75,y-s*.12,s*.36,s*.26,0,0,7);g.fill()};
function skyline(g,v,R){
  const y=standY+8,h=skyH||Math.max(46,standY),o0=y-h-8,n=time==='night'||ven==='ny',cl=n?'rgba(150,150,220,.22)':time==='day'||time==='late'?'rgba(255,255,255,.88)':'rgba(255,225,215,.7)';
  if(n)for(let i=0;i<70;i++){g.globalAlpha=.3+R()*.6;circ(g,R()*W,o0+R()*h*.7,.5+R()*.9,'#fff')}g.globalAlpha=1;
  const sx=W*(skyH?.62:.8),sy=o0+h*(time==='day'?.3:time==='late'?.4:time==='gold'?.62:time==='dusk'?.8:.28);
  if(ven==='ny'||time==='night'){circ(g,sx,o0+h*.28,h*.12,'#fdf6d8');circ(g,sx+h*.05,o0+h*.25,h*.105,v.sky[time][0])}else{const q=g.createRadialGradient(sx,sy,2,sx,sy,h*.7);q.addColorStop(0,'rgba(255,244,190,.95)');q.addColorStop(.25,'rgba(255,232,160,.45)');q.addColorStop(1,'rgba(255,232,160,0)');g.fillStyle=q;g.fillRect(0,0,W,y);circ(g,sx,sy,h*.13,time==='day'?'#fff3b8':'#ffdf8e')}
  cloud(g,W*(skyH?.36:.16),o0+h*.26,h*.17,cl);cloud(g,W*.52,o0+h*.17,h*.12,cl);cloud(g,W*(skyH?.7:.95),o0+h*.46,h*.13,cl);
  const far=mix(v.sky[time][1],n?'#0a1034':'#5d86b8',n?.55:.42),near=mix(v.sky[time][1],n?'#080c2a':'#3f6a9c',n?.75:.62);
  const win=(x,yy,w,hh,p)=>{if(!dark())return;g.fillStyle='#ffdc86';for(let a=x+2;a<x+w-2;a+=3.6)for(let b=yy+4;b<yy+hh;b+=4.6)if(R()<p)g.fillRect(a,b,1.6,2)};
  if(ven==='melb'){
    for(let i=0,x=W*.26;x<W*.74;i++){const w=h*(.07+R()*.07),q=h*(.24+R()*.34);g.fillStyle=i%2?far:near;g.beginPath();g.roundRect(x,y-q,w,q+4,[w*.25,w*.25,0,0]);g.fill();win(x,y-q,w,q,.4);x+=w*(.95+R()*.35)}
    g.fillStyle=near;g.beginPath();g.moveTo(W*.5-h*.07,y);g.lineTo(W*.5-h*.045,y-h*.72);g.lineTo(W*.5+h*.03,y-h*.78);g.lineTo(W*.5+h*.07,y);g.fill();g.fillRect(W*.5-h*.006,y-h*.93,h*.012,h*.2);
    const T=n?['#1d3f3c','#25504a','#2e6057']:time==='dusk'?['#3d5f58','#4b7467','#5d8a78']:['#4f8a5b','#69a56d','#8cc186'];for(const[x,s]of[[.03,.95],[.13,.72],[.22,.55],[.78,.55],[.88,.78],[.985,.98]])tree(g,W*x,y+4,h*s*.86,T,R,n?'#6d6a7c':'#eee0cf');
  }else if(ven==='paris'){
    for(const[a,q,w]of[[.30,.62,.34],[.70,.46,.42]]){g.fillStyle=n?'#3a2f58':mix(near,'#c0683c',.55);g.beginPath();g.moveTo(W*a-h*w,y+4);g.lineTo(W*a-h*w*.62,y-h*q);g.lineTo(W*a+h*w*.58,y-h*q);g.lineTo(W*a+h*w,y+4);g.fill()}      // flat-topped red rock
    for(let i=0,x=-6;x<W;i++){const w=h*(.24+R()*.16),q=h*(.2+R()*.12),bd=n?'#4a4470':mix('#f3e3cb',v.sky[time][1],.25),rf=n?'#272a55':'#7486a5';g.fillStyle=bd;g.fillRect(x,y-q,w,q+4);g.fillStyle=rf;g.beginPath();g.moveTo(x-1.5,y-q);g.lineTo(x+w*.08,y-q-h*.1);g.lineTo(x+w*.92,y-q-h*.1);g.lineTo(x+w+1.5,y-q);g.fill();g.fillStyle=n?'#3a3358':'#c98d70';g.fillRect(x+w*.68,y-q-h*.15,w*.1,h*.07);for(let a=x+4;a<x+w-4;a+=7){g.fillStyle=dark()&&R()<.7?'#ffdc86':n?'#322d58':'#9db0c9';g.fillRect(a,y-q+3,2.6,4.6);g.fillRect(a,y-q-h*.065,2.4,3.4)}x+=w+.5}
    const T=n?['#1d3a33','#274a3e','#31594a']:['#56814a','#6f9a59','#92b873'];for(const x of[.03,.13,.56,.68,.9,.99])tree(g,W*x,y+5,h*.5,T,R,'#8b7460');
  }else if(ven==='wimb'){
    for(const[a,q,col]of[[.3,.3,mix(v.sky[time][1],'#5d9a62',.45)],[.75,.22,mix(v.sky[time][1],'#3f7f4c',.62)]]){g.fillStyle=n?mix(col,'#0f1c3a',.6):col;g.beginPath();g.moveTo(0,y+6);g.quadraticCurveTo(W*a,y-h*q*2.1,W,y+6);g.fill()}
    const x=W*.3,b=y-h*.12,s=h*.8,st=n?'#4b4e76':'#cfc6b4';g.fillStyle=st;g.fillRect(x-s*.08,b-s*.4,s*.16,s*.5);g.fillRect(x+s*.08,b-s*.16,s*.36,s*.26);g.fillStyle=n?'#2c2f57':'#7b7f92';g.beginPath();g.moveTo(x-s*.1,b-s*.4);g.lineTo(x,b-s*.86);g.lineTo(x+s*.1,b-s*.4);g.fill();g.beginPath();g.moveTo(x+s*.06,b-s*.16);g.lineTo(x+s*.13,b-s*.3);g.lineTo(x+s*.4,b-s*.3);g.lineTo(x+s*.47,b-s*.16);g.fill();g.fillStyle=dark()?'#ffdc86':'#6d7ea0';g.fillRect(x-s*.022,b-s*.32,s*.044,s*.09);for(let i=0;i<3;i++)g.fillRect(x+s*(.15+i*.1),b-s*.1,s*.035,s*.08);
    const T=n?['#173a2a','#204a35','#2a5a41']:['#2f7040','#43894f','#64a764'];for(const[a,q]of[[.02,.8],[.12,.62],[.2,.5],[.52,.5],[.62,.62],[.74,.52],[.87,.74],[.98,.86]])tree(g,W*a,y+6,h*q*.72,T,R,'#7a5b41');
  }else{
    for(const[k,col]of[[0,'#26306e'],[1,'#141b48']]){for(let x=-8,i=0;x<W;i++){const w=h*(.1+R()*.1),q=h*(k?.22+R()*.36:.42+R()*.4);g.fillStyle=col;g.fillRect(x,y-q,w,q+6);if(R()<.35)g.fillRect(x+w*.25,y-q-h*.05,w*.5,h*.06);win(x,y-q,w,q,k?.42:.26);x+=w+(k?R()*h*.07:1)}}
    const x=W*.4;g.fillStyle='#1c2560';for(const[w,q]of[[.17,.6],[.12,.78],[.07,.9]])g.fillRect(x-h*w/2,y-h*q,h*w,h*q+4);g.beginPath();g.moveTo(x-h*.02,y-h*.9);g.lineTo(x,y-h*1.06);g.lineTo(x+h*.02,y-h*.9);g.fill();win(x-h*.08,y-h*.6,h*.16,h*.58,.6);g.fillStyle='#ff9b5e';g.fillRect(x-h*.035,y-h*.9,h*.07,h*.035);
  }
  if(dark()&&!skyH)for(const a of[.07,.93]){const x=W*a,t=h*.18;g.strokeStyle='#2b335e';g.lineWidth=3;g.beginPath();g.moveTo(x,y+6);g.lineTo(x,t);g.stroke();g.fillStyle='#39426f';g.fillRect(x-h*.12,t-h*.07,h*.24,h*.13);for(let i=0;i<4;i++)for(let j=0;j<2;j++)circ(g,x-h*.09+i*h*.06,t-h*.036+j*h*.065,h*.021,'#fffbe0');const q=g.createRadialGradient(x,t,2,x,t,h*.62);q.addColorStop(0,'rgba(255,250,214,.75)');q.addColorStop(1,'rgba(255,250,214,0)');g.fillStyle=q;g.fillRect(x-h,0,h*2,y)}
}
const judges=[{x:-7,y:-13.6,line:'base'},{x:6.95,y:-6.4,line:'side'},{x:-7.2,y:-8.2,line:'side'},{x:7.1,y:-13.6,line:'side'}];
function spot(x,y,txt,on,small){
  const p=P(x,y),r=Math.max(txt?11:7.5,(small?.46:.52)*p[2]);c.beginPath();c.ellipse(p[0],p[1],r*1.12,r*.72,0,0,7);c.fillStyle=on?'#e6f034':'rgba(255,255,255,.2)';c.fill();c.lineWidth=on?3:1.7;c.strokeStyle=on?'#10264a':'rgba(255,255,255,.9)';c.stroke();if(txt)label(p[0],p[1]+5,txt,on?'#10264a':'#fff',15);
}
// what somebody is saying, above their head
/* What somebody says between games, along the bottom of the picture like on TV, so it never covers a face. lift: how far up, when something else is down there */
function caption(name,t,col,k=1,lift=0){if(k<=0)return;const fs=Math.max(15,Math.min(20,W*.041)),F=`700 ${fs}px Figtree,system-ui,sans-serif`,N=`800 ${fs}px Figtree,system-ui,sans-serif`,lh=fs*1.28,mw=Math.min(W-44,560);c.save();c.textBaseline='alphabetic';c.textAlign='left';c.font=N;const nw=c.measureText(name+'  ').width;c.font=F;
  const fit=m=>{const L=[];let q='',x=nw;for(const w of t.split(' ')){const n=q?q+' '+w:w;if(c.measureText(n).width+x>m&&q){L.push([q,x]);q=w;x=0}else q=n}L.push([q,x]);return L};let L=fit(mw);if(L.length>1){let lo=mw*.5,hi=mw;const n=L.length;for(let i=0;i<9;i++){const m=(lo+hi)/2;fit(m).length>n?lo=m:hi=m}L=fit(hi)}
  const ws=L.map(([q,x])=>x+c.measureText(q).width),bw=Math.max(...ws)+26,bh=L.length*lh+13,x0=(W-bw)/2,y0=H-10-lift-bh;c.globalAlpha=k;c.fillStyle='rgba(10,18,44,.86)';c.beginPath();c.roundRect(x0,y0,bw,bh,11);c.fill();
  L.forEach(([q,x],i)=>{const X=(W-ws[i])/2,Y=y0+6.5+lh*(i+.78);if(!i){c.font=N;c.fillStyle=col;c.fillText(name,X,Y)}c.font=F;c.fillStyle='#fff';c.fillText(q,X+x,Y)});c.restore();return y0}
function label(x,y,t,col='#fff',size=16,box){c.font=`700 ${size}px "Passion One","Arial Narrow",sans-serif`;c.font=`400 ${size+2}px "Passion One","Arial Narrow",sans-serif`;c.textAlign='center';const w=c.measureText(t).width+14;x=S(x,w/2+4,W-w/2-4);if(box){c.fillStyle=box;c.beginPath();c.roundRect(x-w/2,y-size,w,size*1.42,6);c.fill()}c.fillStyle=col;c.fillText(t,x,y+1)}
function arrow(a,b,col,w=4,dash){const p=P(...a),q=P(...b),an=Math.atan2(q[1]-p[1],q[0]-p[0]),h=w*2.7;c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.lineCap='butt';if(dash)c.setLineDash([9,7]);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0]-Math.cos(an)*h*.8,q[1]-Math.sin(an)*h*.8);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0]-Math.cos(an-.5)*h,q[1]-Math.sin(an-.5)*h);c.lineTo(q[0]-Math.cos(an+.5)*h,q[1]-Math.sin(an+.5)*h);c.fill();c.restore()}
// where you're aiming: the oval is where the shot tends to land, so you can see it spill over a line
function reticle(x,y,rx,ry,col,pw=0,on){
  const n=40,path=k=>{c.beginPath();for(let i=0;i<=n;i++){const t=i/n*6.2832,p=P(x+Math.cos(t)*rx*k,y+Math.sin(t)*ry*k);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}};
  path(1);c.globalAlpha=on?.42:.3;c.fillStyle=col;c.fill();c.globalAlpha=1;c.lineWidth=3;c.strokeStyle=col;c.stroke();
  if(pw>0){c.lineWidth=5;c.strokeStyle='#ff6a45';c.beginPath();for(let i=0;i<=n*pw;i++){const t=-Math.PI/2+i/n*6.2832,p=P(x+Math.cos(t)*rx*1.22,y+Math.sin(t)*ry*1.22);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke()}
  const p=P(x,y);circ(c,p[0],p[1],5.5,'#10264a');circ(c,p[0],p[1],3.6,'#fff');
}
// the service box you're aiming at, outlined so it shows on sand too
function frame4(pts,al,col='#e6f034'){c.save();c.globalAlpha=al;c.lineJoin='round';for(const[w,k]of[[8,'#10264a'],[4,col]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();pts.forEach((q,i)=>{const p=P(...q);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath();c.stroke()}c.restore()}
function area(pts,col,al=1){c.globalAlpha=al;quad(c,pts,col);c.globalAlpha=1}
function beacon(x,y,t,sp){                  // the glowing spot in the practice point
  for(let i=0;i<3;i++){const k=(t*.8+i/3)%1,p=P(x,y),r=(.35+1.5*k)*p[2];c.globalAlpha=1-k;c.lineWidth=4;c.strokeStyle='#e6f034';c.beginPath();c.ellipse(p[0],p[1],r,r*.5,0,0,7);c.stroke()}c.globalAlpha=1;
  if(sp)return badge(x,y,sp,1,t,1.55);
  const p=P(x,y),u=Math.max(15,p[2]*.7),by=p[1]-u*(.9+.35*Math.abs(Math.sin(t*4)));c.fillStyle='#e6f034';c.strokeStyle='#10264a';c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(p[0],by+u*.55);c.lineTo(p[0]-u*.62,by-u*.2);c.lineTo(p[0]-u*.24,by-u*.2);c.lineTo(p[0]-u*.24,by-u*.95);c.lineTo(p[0]+u*.24,by-u*.95);c.lineTo(p[0]+u*.24,by-u*.2);c.lineTo(p[0]+u*.62,by-u*.2);c.closePath();c.stroke();c.fill();
}
// one of the places Chip can go: a ring on the court and a button on it. on is true once picked, false if another was
// a ring around the player you're about to move, and a hand that shows how
function ring2(a,t){const y=a[1]+16;c.save();for(let i=0;i<2;i++){const k=(t*.9+i/2)%1;c.globalAlpha=(1-k)*.9;c.lineWidth=5;c.strokeStyle='#e6f034';c.beginPath();c.ellipse(a[0],y,22+30*k,(22+30*k)*.45,0,0,7);c.stroke()}c.restore()}
function finger(a,b,u){const e=u<.18?0:u>.72?1:(q=>q*q*(3-2*q))((u-.18)/.54),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e,al=S(u/.10,0,1)*S((1-u)/.14,0,1),dn=u>.10&&u<.80;c.save();c.globalAlpha=al;c.lineCap='round';if(e>.02)for(const[w,k]of[[13,'rgba(16,38,74,.75)'],[7,'#e6f034']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(x,y);c.stroke()}
  if(dn){c.globalAlpha=al*.5;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,19,0,7);c.fill();c.globalAlpha=al}
  c.translate(x,y+(dn?0:-7));c.rotate(-.22);c.lineJoin='round';c.fillStyle='#ffffff';c.strokeStyle='#10264a';c.lineWidth=3.5;c.beginPath();c.moveTo(-7,3);c.arc(0,0,7,Math.PI,0);c.lineTo(7,20);c.quadraticCurveTo(13,17,16,22);c.quadraticCurveTo(22,20,24,26);c.quadraticCurveTo(31,25,31,33);c.lineTo(29,47);c.quadraticCurveTo(26,57,14,57);c.lineTo(6,57);c.quadraticCurveTo(-3,56,-8,46);c.lineTo(-17,34);c.quadraticCurveTo(-16,26,-7,31);c.closePath();c.fill();c.stroke();c.lineWidth=2.5;c.beginPath();c.moveTo(16,23);c.lineTo(16,33);c.moveTo(24,27);c.lineTo(24,35);c.stroke();c.restore()}
// the line from him to where you're sending him
function run(a,b,t){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<46)return;const A=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(a[0],a[1]);c.rotate(A);c.lineCap=c.lineJoin='round';const n=Math.max(2,Math.floor((L-34)/24));for(let i=0;i<n;i++){const x=26+((i+t*2.2%1)/n)*(L-44);for(const[w,k]of[[11,'#10264a'],[6,'#e6f034']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(x-5,-9);c.lineTo(x+4,0);c.lineTo(x-5,9);c.stroke()}}c.restore()}
function place(x,y,name,on,best,t,dx=0,way=null,calm){
  const p=P(x,y),r=.95*p[2],b=on==null?Math.sin(t*6)*1.5:0;c.save();c.globalAlpha=on===false?.35:1;c.lineWidth=4;c.strokeStyle=best||on?'#e6f034':'#ffffff';c.fillStyle=best||on?'rgba(230,240,52,.35)':'rgba(255,255,255,.20)';c.beginPath();c.ellipse(p[0],p[1],r,r*.46,0,0,7);c.fill();c.stroke();
  const q=P(x,y+(y>11?1.1:0)),f=19;c.font=`400 ${f}px "Passion One","Arial Narrow",sans-serif`;const w=Math.max(74,c.measureText(name).width+24)+(way==null?0:20),h=36,X=S(q[0]+dx,w/2+4,W-w/2-4),Y=S(q[1]+b,h/2+4,H-h/2-4);
  c.beginPath();c.roundRect(X-w/2,Y-h/2,w,h,11);c.fillStyle=on||best?'#e6f034':'#ffffff';c.fill();c.lineWidth=3;c.strokeStyle='#10264a';c.stroke();c.fillStyle='#10264a';c.textAlign='center';c.fillText(name,X+(way==null?0:9),Y+f*.34);if(way!=null){c.save();c.translate(X-w/2+17,Y);c.rotate(way);c.beginPath();c.moveTo(8,0);c.lineTo(-5,-7.5);c.lineTo(-5,7.5);c.closePath();c.fill();c.restore()}
  if(best&&!calm){const u=13,by=Y-h/2-8-6*Math.abs(Math.sin(t*4));c.beginPath();c.moveTo(X,by);c.lineTo(X-u,by-u);c.lineTo(X-u*.4,by-u);c.lineTo(X-u*.4,by-u*2);c.lineTo(X+u*.4,by-u*2);c.lineTo(X+u*.4,by-u);c.lineTo(X+u,by-u);c.closePath();c.fillStyle='#e6f034';c.lineWidth=4;c.lineJoin='round';c.stroke();c.fill()}c.restore()}
// how far the flick arrows sit from your finger
const dialR=()=>S(Math.min(W,H)*.165,58,72),dialAt=(x,y)=>{const r=dialR()+17;return[S(x,r,W-r),S(y,r+46,H-r-8)]};
// what each flick does, drawn around your finger
// od: how safe each spin is here, for coloring the names
function flicks(x,y,names,only,t,tap,od,hot){
  if(tap&&(!only||only==='power')){const p=dialAt(x,y),sd=p[0]<W/2?1:-1;label(p[0]+sd*(dialR()+50),p[1]+4,tap,od?od[2]:'#ffffff',14,'rgba(13,24,54,.86)')}
  const p=dialAt(x,y),d=dialR()+27,b=Math.sin(t*7)*4;for(let[i,s,col,k]of[[0,-1,'#ffb347','top'],[1,1,'#86dcff','slice']]){if(only&&only!==k)continue;if(od)col=od[i];const hi=hot===k,cy=p[1]+s*(d+(hi?b*1.8:b)),q=hi?15:9;c.lineCap=c.lineJoin='round';for(const[lw,sc]of hi?[[13,'#10264a'],[7,col]]:[[8,'#10264a'],[4,col]]){c.lineWidth=lw;c.strokeStyle=sc;c.beginPath();for(const o of hi?[0,14]:[0,9]){c.moveTo(p[0]-q,cy+s*(o-q*.7));c.lineTo(p[0],cy+s*o);c.lineTo(p[0]+q,cy+s*(o-q*.7))}c.stroke()}label(p[0]+44,cy+4,names[i],od?od[i]:col,14,'rgba(13,24,54,.86)')}
}
// arrows marching across the court in the direction he's going
function chev(x,y,dx,dy,t){c.save();c.lineCap=c.lineJoin='round';for(let i=0;i<3;i++){const d=1.15+i*.74,p=P(x+dx*d,y+dy*d*1.25),q=P(x+dx*(d+.1),y+dy*(d+.1)*1.25),s=Math.max(8,.40*p[2]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),k=.35+.65*Math.pow(.5+.5*Math.cos(t*7-i*1.5),2);c.save();c.translate(p[0],p[1]);c.rotate(a);for(const[w,col,al]of[[Math.max(6,s*.75),'#10264a',Math.min(1,k+.25)],[Math.max(3,s*.40),'#e6f034',k]]){c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-s*.5,-s*.8);c.lineTo(s*.4,0);c.lineTo(-s*.5,s*.8);c.stroke()}c.restore()}c.restore()}
function pop(txt,col,t,at){const k=S(t/.16,0,1),q=at?dialAt(...at):[W/2,H*.62],y=q[1]+12-t*22,X=S(q[0],96,W-96),f=30*(1.5-.5*k);c.save();c.globalAlpha=S((1-t)*3,0,1);c.font=`400 ${f}px "Passion One","Arial Narrow",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#10264a';c.strokeText(txt,X,y);c.fillStyle=col;c.fillText(txt,X,y);c.restore()}
function burst(x,y,z,k,col,big){const p=P(x,y,z),r=(big?1.5:.95)*Math.max(0,p[2])*(.35+.9*Math.sqrt(k));c.save();c.globalAlpha=1-k;c.strokeStyle=col;c.lineWidth=(big?6:4)*(1-k)+1;c.beginPath();c.arc(p[0],p[1],r,0,7);c.stroke();if(big){c.lineCap='round';for(let i=0;i<9;i++){const a=i*.698+.3;c.beginPath();c.moveTo(p[0]+Math.cos(a)*r*1.1,p[1]+Math.sin(a)*r*1.1);c.lineTo(p[0]+Math.cos(a)*r*(1.25+.5*k),p[1]+Math.sin(a)*r*(1.25+.5*k));c.stroke()}}c.restore()}
let trailCol=null;
const RAMP=t=>t<.55?mix('#33145c','#ff6a45',t/.55):mix('#ff6a45','#f0fa4a',(t-.55)/.45);
function heat(h){let lo=1,hi=0;for(const q of h.H){lo=Math.min(lo,q[2]);hi=Math.max(hi,q[2])}lo=Math.max(lo,hi-.45);for(const[x,y,w]of h.H){const t=S((w-lo)/(hi-lo||1),0,1);quad(c,[[x-h.w/2,-y-h.h/2,0],[x+h.w/2+.03,-y-h.h/2,0],[x+h.w/2+.03,-y+h.h/2+.04,0],[x-h.w/2,-y+h.h/2+.04,0]].map(q=>q),RAMP(t)+'c8')}}
function ring(x,y,f){const p=P(x,y),r=.98*p[2];c.lineCap='round';c.lineWidth=6;c.strokeStyle='rgba(12,20,60,.28)';c.beginPath();c.ellipse(p[0],p[1],r,r*.46,0,0,7);c.stroke();c.strokeStyle=f<.3?'#ff6b3d':'#e6f034';c.beginPath();c.ellipse(p[0],p[1],r,r*.46,0,-Math.PI/2,-Math.PI/2+6.2832*f);c.stroke()}
// a little button pinned to the court: flick up, flick down, or tap
function badge(x,y,sp,al,t,big=1){const p=P(x,y),r=S(p[2]*.62,13,19)*big,b=sp==='flat'?0:(sp==='top'?-1:1)*(1.5+1.5*Math.sin(t*6)),col={top:'#ffb347',slice:'#86dcff',flat:'#ffffff'}[sp];c.save();c.globalAlpha=al;c.translate(S(p[0],r+3,W-r-3),p[1]);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#10264a';c.fill();c.lineWidth=2.5;c.strokeStyle='#ffffff';c.stroke();
  if(sp==='flat'){c.beginPath();c.arc(0,0,r*.30,0,7);c.fillStyle=col;c.fill();c.lineWidth=2;c.strokeStyle=col;c.beginPath();c.arc(0,0,r*.60,0,7);c.stroke()}
  else{const s=sp==='top'?-1:1;c.translate(0,b);c.lineCap=c.lineJoin='round';c.lineWidth=r*.26;c.strokeStyle=col;c.beginPath();c.moveTo(0,-s*r*.5);c.lineTo(0,s*r*.5);c.moveTo(-r*.40,s*r*.10);c.lineTo(0,s*r*.52);c.lineTo(r*.40,s*r*.10);c.stroke()}c.restore()}
return{badge,frame4,flat,burst,chev,flicks,pop,get trailCol(){return trailCol},set trailCol(v){trailCol=v},use3,clear,sky,motif,get w3(){return w3},V,unP,reticle,area,beacon,place,run,ring2,finger,heat,init,fit,set,spot,label,caption,arrow,ring,P,mix,circ,judges,get c(){return c},get v(){return V[ven]},get id(){return ven},get time(){return time},dark,size:()=>[W,H]};
})();
