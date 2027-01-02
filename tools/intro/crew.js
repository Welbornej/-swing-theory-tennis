window.Crew=(()=>{
const S=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{const u=S((v-a)/(b-a));return u*u*(3-2*u)},L=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>L(v,b[i],t)),{sin,cos,abs,max,PI}=Math,nm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
// camera: from one place to another over u 0..1. each place is [position, look at, lens]
const go=(a,b,u,e=1)=>{const k=e?u*u*(3-2*u)*.6+u*.4:u;return{w:1,p:mix(a[0],b[0],k),l:mix(a[1],b[1],k),f:L(a[2],b[2],k)}};
const cam=(c,o={})=>({rg:9,am:.006,bar:0,vg:.45,...c,...o});
// bodies
const walk=(t,w=5.4,m={})=>{const q=t*w,s=sin(q),c=cos(q);return{P:{py:.86+.018*abs(s),lean:.05,tw:.10*s,hyaw:-.10*s,hp:.02,roll:.02*s,R:[-.40,.90,.08-.17*s],rd:nm([-.12,-1,.18-.25*s]),L:[.40,.92,.08+.17*s],open:0,fR:[-.11,max(0,s)*.11,c*.27],fL:[.11,max(0,-s)*.11,-c*.27],fpR:.5*max(0,s),fpL:.5*max(0,-s)},mood:'set',brow:.45,blink:0,...m}};
const SP=(w,A=.27,z=1.5)=>2*A*z*w/PI;
const stare=(t,m={})=>{const b=sin(t*2.2)*.008;return{P:{py:.85+b,lean:.03,hp:.03,tw:-.10,R:[-.36,.98+b,.22],rd:nm([.35,.75,.5]),L:[.14,1.12+b,.40],open:0,fR:[-.20,0,-.04],fL:[.20,0,.06]},mood:'set',brow:.7,eyes:.82,blink:0,...m}};
const spin=(t,m={})=>{const a=t*9;return{P:{py:.85,lean:.04,hp:.05,tw:-.15,R:[-.20,1.02,.42],rd:nm([.10,1,.12]),rn:[cos(a),0,sin(a)],L:[.16,1.14,.40],open:0,fR:[-.20,0,-.04],fL:[.20,0,.06]},mood:'set',brow:.6,...m}};
let T0=5,env='';
async function place(me,riv,ven,tm='day',W=450,H=975){World.fit(W,H);World.who(me);World.rival(riv);Art.set(ven);Art.set(null,tm);World.size?.(1);await new Promise(r=>setTimeout(r,500));T0+=40;env=me+riv+ven+tm+T0}
const shot=()=>World.ren().domElement.toDataURL('image/jpeg',.95).slice(23);
function draw(o,t,dt=1/30,n=1){for(let i=0;i<n;i++)World.draw({cut:env,still:false,...o},T0+t,n>1?.033:dt);return shot()}
const head=w=>{const h=World.cast[w].head,v=h.position.clone();h.getWorldPosition(v);return[v.x,v.y,v.z]};
const V=new Proxy({},{get:()=>0});
return{S,sm,L,mix,go,cam,walk,SP,stare,spin,place,draw,shot,head,nm}})();
