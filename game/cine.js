// Big lettering for the moment a point is decided.
const Cine=(()=>{
const lerp=(a,b,t)=>a+(b-a)*t,S=(v,a,b)=>Math.max(a,Math.min(b,v)),INK='#10264a';
function stamp(c,W,H,txt,k,col,y=.27,x=.5){if(k<=0)return;const s=k<1?lerp(2.4,1,1-Math.pow(1-k,3)):1;c.save();c.translate(W*x,H*y);c.rotate(-.07);c.scale(s,s);c.globalAlpha=S(k*2,0,1);let f=Math.min(H*.2,W*.2);c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`;const w=c.measureText(txt).width;if(w>W*.86){f*=W*.86/w;c.font=`400 ${f}px "Passion One","Arial Black",sans-serif`}c.textAlign='center';c.lineJoin='round';c.lineWidth=f*.17;c.strokeStyle=INK;c.strokeText(txt,0,f*.35);c.fillStyle=col;c.fillText(txt,0,f*.35);c.restore()}
return{stamp};
})();
