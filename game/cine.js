// Big lettering for the moment a point is decided.
const Cine=(()=>{
const lerp=(a,b,t)=>a+(b-a)*t,S=(v,a,b)=>Math.max(a,Math.min(b,v)),INK='#10264a';
function stamp(c,W,H,txt,k,col,y=.27,x=.5){if(k<=0)return;const s=k<1?lerp(2.4,1,1-Math.pow(1-k,3)):1;c.save();c.translate(W*x,H*y);c.rotate(-.07);c.scale(s,s);c.globalAlpha=S(k*2,0,1);let f=Math.min(H*.2,W*.2);c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`;const w=c.measureText(txt).width;if(w>W*.86){f*=W*.86/w;c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`}c.textAlign='center';c.lineJoin='round';c.lineWidth=f*.17;c.strokeStyle=INK;c.strokeText(txt,0,f*.35);c.fillStyle=col;c.fillText(txt,0,f*.35);c.restore()}
// the word for how a point ended, small, rising off the court where it happened. x, y: that spot on the screen, t: seconds since, big: it settled a game
const LIFE_=1.05;
const sizeOf=(c,W,H,txt,big)=>{const z=S(Math.min(W/390,H/560),.85,1.7),f=(big?46:34)*z;c.save();c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`;const w=c.measureText(txt).width/2+f*.12;c.restore();return{z,f,w}};
// how far to slide it sideways, as a share of the screen, so it doesn't cover anybody. P: each player's [left, top, right, bottom] on the screen
function beside(c,W,H,txt,x,y,big,P){const{z,f,w}=sizeOf(c,W,H,txt,big),Y=y-36*z,lo=w+4,hi=W-w-4,X0=S(x,lo,hi),hit=X=>P.reduce((n,b)=>n+(Y>b[1]&&Y-f*1.1<b[3]?Math.max(0,Math.min(X+w,b[2])-Math.max(X-w,b[0])):0),0);let best=X0,v=hit(X0);for(let d=6;d<W*.55&&v>0;d+=6)for(const X of[X0-d,X0+d])if(X>=lo&&X<=hi){const q=hit(X);if(q<v-3){v=q;best=X}}return(best-x)/W}
function word(c,W,H,txt,t,col,x,y,big,dx=0,top=.1){if(t<=0||t>=LIFE_)return;x+=dx*W;const k=S(t/.14,0,1),z=S(Math.min(W/390,H/560),.85,1.7),f=(big?46:34)*z*(1.28-.28*ease(k));c.save();c.globalAlpha=Math.min(S(t/.07,0,1),S((LIFE_-t)/.28,0,1));c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';const w=c.measureText(txt).width/2+12;x=S(x,w,W-w);y=S(y-(26+20*ease(t/.9))*z,H*top+f,H-14);c.lineWidth=f*.2;c.strokeStyle=INK;c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y);c.restore()}
/* a framed ball gets its picture taken, and the picture goes up on a wall. t is seconds since the flash, q says who, which one this is and what's hanging there already */
const back=u=>{u=S(u,0,1)-1;return 1+2.5*u*u*u+1.5*u*u},ease=u=>{u=S(u,0,1);return 1-(1-u)**3},soft=(a,b,v)=>{v=S((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const LEN={gallery:2.7,nail:2.0,wall:2.6},TITLES=['Still Life with Rim','Ball, Leaving','Portrait of a Near Miss','Study in Edges','Strings, Unused'];
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)},grad=(c,x0,y0,x1,y1,L)=>{const g=c.createLinearGradient(x0,y0,x1,y1);L.forEach((k,i)=>g.addColorStop(i/(L.length-1),k));return g};
// the picture itself: z 0 is the whole screen, 1 is cut to the frame around whoever hit it
function photo(c,img,x,y,w,h,z){const iw=img.width,ih=img.height,s1=Math.min(iw*.8,ih*.9*w/h),sw=lerp(iw,s1,z),sh=lerp(ih,s1*h/w,z);c.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)}
const shade=(c,x,y,w,h,b,a,dy=.5)=>{c.save();c.shadowColor=`rgba(0,0,0,${a})`;c.shadowBlur=b;c.shadowOffsetY=b*dy;c.fillStyle='#000';c.fillRect(x,y,w,h);c.restore()};
function goldFrame(c,x,y,w,h,b){                 // carved and gilded, with a cream border inside
  shade(c,x-b,y-b,w+2*b,h+2*b,b*1.6,.55);c.fillStyle=grad(c,x-b,y-b,x+w+b,y+h+b,['#fff3bd','#d8a437','#8d5c12','#f0c95f','#b27a1f','#ffe79a']);rr(c,x-b,y-b,w+2*b,h+2*b,b*.18);c.fill();
  for(const[k,col,lw]of[[.90,'#7b4d0d',.07],[.72,'#fff0b4',.09],[.50,'#8d5c12',.07],[.34,'#ffe9a0',.08]]){c.strokeStyle=col;c.lineWidth=b*lw;rr(c,x-b*k,y-b*k,w+2*b*k,h+2*b*k,b*.12);c.stroke()}
  // little beads all the way round, and a flower in each corner
  c.fillStyle='#ffedb0';const n=Math.round(w/(b*.42)),m=Math.round(h/(b*.42)),d=b*.60;for(let i=1;i<n;i++)for(const q of[y-d,y+h+d]){c.beginPath();c.arc(x+w*i/n,q,b*.07,0,7);c.fill()}for(let i=1;i<m;i++)for(const q of[x-d,x+w+d]){c.beginPath();c.arc(q,y+h*i/m,b*.07,0,7);c.fill()}
  for(const[X,Y]of[[x-b*.5,y-b*.5],[x+w+b*.5,y-b*.5],[x-b*.5,y+h+b*.5],[x+w+b*.5,y+h+b*.5]]){for(let i=0;i<6;i++){const a=i*1.047;c.fillStyle=i%2?'#ffe493':'#dba83c';c.beginPath();c.arc(X+Math.cos(a)*b*.33,Y+Math.sin(a)*b*.33,b*.25,0,7);c.fill()}c.fillStyle='#fff6d2';c.beginPath();c.arc(X,Y,b*.22,0,7);c.fill()}}
function gallery(c,W,H,img,t,q,calm){
  const u=calm?1:ease(t/.5),k=Math.min(W,H*.92),w=k*.60,h=w*1.06,cx=W/2,cy=H*.505,x=lerp(0,cx-w/2,u),y=lerp(0,cy-h/2,u),pw=lerp(W,w,u),ph=lerp(H,h,u),b=k*.085,fl=H*.90,on=calm?1:soft(.62,.70,t)*(t<.80?.55+.45*Math.sin(t*95):1);
  c.fillStyle=grad(c,0,0,0,H,['#7a2436','#94303f','#661c2c']);c.fillRect(0,0,W,H);
  c.globalAlpha=.10;c.strokeStyle='#ffd9a0';c.lineWidth=k*.004;for(let j=0;j<9;j++)for(let i=0;i<8;i++){const X=(i+(j%2)*.5)*W/7,Y=j*H*.115;c.beginPath();c.arc(X,Y,k*.018,0,7);c.moveTo(X,Y-k*.045);c.lineTo(X,Y+k*.045);c.stroke()}c.globalAlpha=1;
  c.fillStyle=grad(c,0,fl,0,H,['#5b3720','#3a2112']);c.fillRect(0,fl,W,H-fl);c.fillStyle='#f3e3c4';c.fillRect(0,fl-k*.035,W,k*.035);c.fillStyle='#c9ae83';c.fillRect(0,fl-k*.008,W,k*.008);
  c.fillStyle=`rgba(24,6,14,${.42*(1-on*.55)})`;c.fillRect(0,0,W,H);
  if(on>0){const g=c.createRadialGradient(cx,cy-h*.35,0,cx,cy,k*.62);g.addColorStop(0,`rgba(255,236,186,${.62*on})`);g.addColorStop(.55,`rgba(255,214,140,${.26*on})`);g.addColorStop(1,'rgba(255,214,140,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(u>.55){c.globalAlpha=soft(.55,.8,u);goldFrame(c,x,y,pw,ph,b);c.globalAlpha=1}c.fillStyle='#f8f0de';c.fillRect(x-b*.16,y-b*.16,pw+b*.32,ph+b*.32);photo(c,img,x,y,pw,ph,u);
  if(u>.9){const s=soft(.9,1,u);c.globalAlpha=s;const ly=y-b*1.42;c.strokeStyle='#8d5c12';c.lineWidth=k*.012;c.beginPath();c.moveTo(cx,y-b*.9);c.lineTo(cx,ly);c.stroke();c.fillStyle=grad(c,0,ly-k*.02,0,ly+k*.02,['#fff1b5','#c08a28']);rr(c,cx-w*.24,ly-k*.018,w*.48,k*.036,k*.018);c.fill();if(on>.4){c.fillStyle='#fffbe2';rr(c,cx-w*.21,ly+k*.010,w*.42,k*.010,k*.005);c.fill()}
    // the little brass sign
    const g=back((t-.95)/.3);if(calm||t>.95){const pw2=k*.50,ph2=k*.105,py=y+ph+b*1.32,z=calm?1:Math.max(0,g);c.save();c.translate(cx,py+ph2/2);c.scale(z,z);shade(c,-pw2/2,-ph2/2,pw2,ph2,k*.02,.4);c.fillStyle=grad(c,-pw2/2,-ph2/2,pw2/2,ph2/2,['#ffeeb0','#d6a43e','#f7d777']);rr(c,-pw2/2,-ph2/2,pw2,ph2,k*.012);c.fill();c.textAlign='center';c.fillStyle='#3a2208';c.font=`400 ${k*.044}px "Passion One",sans-serif`;c.fillText(TITLES[q.n%TITLES.length],0,-k*.004);c.font=`600 ${k*.028}px Figtree,sans-serif`;c.fillText(`${q.name}, ${new Date().getFullYear()}. Ball on rim.`,0,k*.034);c.restore()}c.globalAlpha=1}
  // a velvet rope, so nobody touches it
  const r=calm?1:back((t-.35)/.4);if(r>0){const Y=H+(1-r)*k*.3,top=Y-k*.235;for(const X of[W*.07,W*.93]){c.fillStyle=grad(c,X-k*.012,0,X+k*.012,0,['#a8741d','#ffe9a0','#a8741d']);c.fillRect(X-k*.012,top,k*.024,k*.3);c.fillStyle='#ffdf85';c.beginPath();c.arc(X,top,k*.026,0,7);c.fill()}c.strokeStyle='#5e0f22';c.lineWidth=k*.036;c.lineCap='round';const rope=()=>{c.beginPath();c.moveTo(W*.07,top+k*.03);c.quadraticCurveTo(W/2,top+k*.23,W*.93,top+k*.03);c.stroke()};rope();c.strokeStyle='#d8354f';c.lineWidth=k*.024;rope()}
  if(t<.12&&!calm){c.fillStyle=`rgba(255,255,255,${1-t/.12})`;c.fillRect(0,0,W,H)}
}
function nail(c,W,H,img,t,q,calm){
  const u=calm?1:ease(t/.34),k=Math.min(W,H*.92),w=k*.60,h=w*1.0,cx=W/2,ny=H*.235,cy=H*.56,x=lerp(0,-w/2,u),b=k*.055;
  c.fillStyle='#8fd8cb';c.fillRect(0,0,W,H);c.fillStyle='#a5e4d8';for(let i=0;i<8;i++)c.fillRect(i*W/7-W*.035,0,W*.07,H);
  c.fillStyle='rgba(255,255,255,.75)';for(let j=0;j<10;j++)for(let i=0;i<8;i++){const X=(i+.5)*W/7,Y=(j+(i%2)*.5)*H*.115;c.save();c.translate(X,Y);c.rotate(.785);c.fillRect(-k*.010,-k*.010,k*.02,k*.02);c.restore()}
  const fl=H*.915;c.fillStyle='#fffaf0';c.fillRect(0,fl,W,H-fl);c.fillStyle='#d5cbb8';c.fillRect(0,fl,W,k*.008);c.fillRect(0,fl+k*.045,W,k*.004);
  // it swings, settles, and then the string slips
  const a1=calm?0:.20*Math.exp(-3.4*Math.max(0,t-.30))*Math.sin(11*Math.max(0,t-.30)),slip=calm?1:back((t-1.05)/.22),ang=a1+(t>1.05||calm?.115*slip:0)+(t>1.05&&!calm?.045*Math.exp(-6*(t-1.05))*Math.sin(26*(t-1.05)):0);
  if(u<1){c.save();const X=lerp(0,cx-w/2,u),Y=lerp(0,cy-h/2,u);wood(c,X,Y,lerp(W,w,u),lerp(H,h,u),b*u);photo(c,img,X,Y,lerp(W,w,u),lerp(H,h,u),u);c.restore()}
  else{c.save();c.translate(cx,ny);c.rotate(ang);const Y=cy-ny-h/2;c.strokeStyle='rgba(40,60,70,.25)';c.lineWidth=k*.008;c.beginPath();c.moveTo(-w*.36,Y-b+k*.012);c.lineTo(k*.004,k*.012);c.lineTo(w*.36,Y-b+k*.012);c.stroke();c.strokeStyle='#6b4a2a';c.beginPath();c.moveTo(-w*.36,Y-b);c.lineTo(0,0);c.lineTo(w*.36,Y-b);c.stroke();wood(c,x,Y,w,h,b);photo(c,img,x,Y,w,h,1);c.restore();
    c.fillStyle='#5b6472';c.beginPath();c.arc(cx,ny,k*.017,0,7);c.fill();c.fillStyle='#c9d1dc';c.beginPath();c.arc(cx-k*.005,ny-k*.005,k*.008,0,7);c.fill()}
  if(!calm&&t>.28&&t<.62){const s=(t-.28)/.34;c.strokeStyle='#fffbe0';c.lineWidth=k*.012*(1-s);c.lineCap='round';for(let i=0;i<8;i++){const a=i*.785,r0=k*(.05+.09*s),r1=r0+k*.05*(1-s);c.beginPath();c.moveTo(cx+Math.cos(a)*r0,ny+Math.sin(a)*r0);c.lineTo(cx+Math.cos(a)*r1,ny+Math.sin(a)*r1);c.stroke()}}
  if(t<.10&&!calm){c.fillStyle=`rgba(255,255,255,${1-t/.10})`;c.fillRect(0,0,W,H)}
}
function wood(c,x,y,w,h,b){if(b<1)return;shade(c,x-b,y-b,w+2*b,h+2*b,b*1.4,.35);c.fillStyle=grad(c,x-b,y-b,x+w,y+h+b,['#d9965a','#b0713a','#c98448']);rr(c,x-b,y-b,w+2*b,h+2*b,b*.22);c.fill();c.strokeStyle='rgba(92,52,20,.35)';c.lineWidth=b*.07;for(const s of[.32,.62]){c.strokeRect(x-b*s,y-b*s,w+2*b*s,h+2*b*s)}c.beginPath();for(const[X,Y,U,V]of[[x-b,y-b,x,y],[x+w+b,y-b,x+w,y],[x-b,y+h+b,x,y+h],[x+w+b,y+h+b,x+w,y+h]]){c.moveTo(X,Y);c.lineTo(U,V)}c.stroke()}
const SLOT=[[-.86,-.80,.56,'#ff5fb4'],[.86,.84,.56,'#36e4ff'],[.88,-.74,.52,'#ffd23f'],[-.88,.80,.52,'#ffffff'],[0,1.24,.54,'#7dffb0'],[-.80,1.42,.5,'#ff8a2e'],[.80,1.46,.5,'#ff5fb4'],[0,-1.10,.5,'#ffffff']];
function wall(c,W,H,img,t,q,calm){
  const u=calm?1:ease(t/.42),k=Math.min(W,H*.92),out=calm?1:soft(.62,1.35,t),z=lerp(1,.60,out),w=k*.66,h=w*1.0,cx=W/2,cy=H*lerp(.52,.55,out);
  c.fillStyle=grad(c,0,0,0,H,['#26306a','#1a2150']);c.fillRect(0,0,W,H);c.save();c.translate(cx,cy);c.scale(z,z);
  c.strokeStyle='rgba(120,140,220,.20)';c.lineWidth=k*.006;const bh=k*.10,bw=k*.24;for(let j=-13;j<13;j++){c.beginPath();c.moveTo(-k*1.6,j*bh);c.lineTo(k*1.6,j*bh);c.stroke();for(let i=-7;i<8;i++){const X=(i+(j&1)*.5)*bw;c.beginPath();c.moveTo(X,j*bh);c.lineTo(X,(j+1)*bh);c.stroke()}}
  const one=(im,X,Y,s,col,r)=>{const ww=w*s,hh=h*s,b=k*.05*s;c.save();c.translate(X,Y);c.rotate(r);shade(c,-ww/2-b,-hh/2-b,ww+2*b,hh+2*b,k*.03,.45);c.fillStyle=col;rr(c,-ww/2-b,-hh/2-b,ww+2*b,hh+2*b,b*.5);c.fill();c.strokeStyle='rgba(16,38,74,.30)';c.lineWidth=b*.16;c.strokeRect(-ww/2-b*.2,-hh/2-b*.2,ww+b*.4,hh+b*.4);if(im)photo(c,im,-ww/2,-hh/2,ww,hh,1);else{c.fillStyle='#e9edf7';c.fillRect(-ww/2,-hh/2,ww,hh)}c.restore()};
  q.old.slice(-SLOT.length).reverse().forEach((im,i)=>{const[X,Y,s,col]=SLOT[i];one(im,X*w,Y*h,s,col,Math.sin(i*5.3)*.06)});
  if(u<1){c.restore();const X=lerp(0,cx-w/2,u),Y=lerp(0,cy-h/2,u),pw=lerp(W,w,u),ph=lerp(H,h,u),b=k*.05*u;c.fillStyle='#e6f034';c.fillRect(X-b,Y-b,pw+2*b,ph+2*b);photo(c,img,X,Y,pw,ph,u)}
  else{one(img,0,0,1,'#e6f034',calm?0:.05*Math.exp(-5*(t-.42))*Math.sin(22*(t-.42)));const g=calm?1:back((t-1.0)/.28);if(calm||t>1){c.save();c.translate(w*.50,h*.50);c.rotate(.12);c.scale(g,g);c.fillStyle='#ff4f6d';c.beginPath();for(let i=0;i<24;i++){const r=k*(i%2?.108:.135),a=i*.2618;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.fillStyle='#fff';c.textAlign='center';c.font=`400 ${k*.12}px "Passion One",sans-serif`;c.fillText('#'+(q.n+1),0,k*.040);c.restore()}c.restore()}
  if(t<.10&&!calm){c.fillStyle=`rgba(255,255,255,${1-t/.10})`;c.fillRect(0,0,W,H)}
}
const STYLE={gallery,nail,wall},CUES={gallery:[[0,'shutter'],[.62,'click'],[.95,'ding']],nail:[[0,'shutter'],[.28,'bonk'],[1.05,'creak']],wall:[[0,'shutter'],[.42,'tap'],[1.0,'ding']]};
// once nothing moves any more, one drawing does for the rest
function framed(c,W,H,img,t,q,calm,col='#e6f034'){if(q.s==='gallery'&&t>1.4&&c.canvas){const a=c.canvas,k=[a.width,a.height,q.top].join();if(q.still?.k===k){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(q.still,0,0);return c.restore()}q.still=null;all(c,W,H,img,t,q,calm,col);const b=document.createElement('canvas');b.width=a.width;b.height=a.height;b.getContext('2d').drawImage(a,0,0);b.k=k;q.still=b;return}all(c,W,H,img,t,q,calm,col)}
function all(c,W,H,img,t,q,calm,col){c.save();c.textBaseline='alphabetic';STYLE[q.s](c,W,H,img,t,q,calm);c.restore();const at={gallery:.62,nail:.42,wall:.55}[q.s];stamp(c,W,H,'FRAMED!',calm?1:(t-at)/.2,col,q.top??{gallery:.088,nail:.115,wall:.115}[q.s])}
return{stamp,word,beside,framed,LEN,CUES};
})();
