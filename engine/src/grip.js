// How a hand holds a racket. The racket sits where the shot needs it, the hand sits on the handle the way the grip says,
// and the wrist, forearm and elbow find the most comfortable way to get there.
//   bevels, right hander, racket on edge: 1 top, 2 continental, 3 eastern, 4 semi-western. 45 degrees each.
import{S,lerp}from'./geo.js';
export const GRIP={fh:{s:1,b:3.8},bh:{s:-1,b:2},sfh:{s:1,b:2.1},sbh:{s:-1,b:1.9},vfh:{s:1,b:2},vbh:{s:-1,b:2},serve:{s:1,b:2},smash:{s:1,b:2}};
Object.assign(GRIP,{fhW:GRIP.fh,bhW:GRIP.bh,sfhW:GRIP.sfh,sbhW:GRIP.sbh,dfh:GRIP.sfh,dbh:GRIP.sbh,xfh:GRIP.vfh,xbh:GRIP.vbh});       // the same hold at the end of a slide
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix=(a,ka,b,kb)=>[a[0]*ka+b[0]*kb,a[1]*ka+b[1]*kb,a[2]*ka+b[2]*kb],turn=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=dot(k,v)*(1-c),x=crs(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
export{dot,crs,mul,add,sub,len,nrm,mix,turn};
const D=Math.PI/180,sq=x=>x*x,over=(x,lo,hi)=>x<lo?lo-x:x>hi?x-hi:0;
// the arm: shoulder A, wrist W, swivel of the elbow round the line between them
export function arm(A,W,l1,l2,hint,psi){let d=sub(W,A),l=len(d);const m=(l1+l2)*1.0;let st=1;if(l>m){st=l/m;l1*=st;l2*=st}d=nrm(d);const a=S((l1*l1-l2*l2+l*l)/(2*l),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-a*a));let n=nrm(sub(hint,mul(d,dot(hint,d))));if(psi)n=turn(n,d,psi);return{E:add(add(A,mul(d,a)),mul(n,h)),st,h:n,n:nrm(crs(n,d))}}
// hand axes on the handle: U towards the first finger, F along the hand, P out of the palm
export function onHandle(side,rd,x,z,al,th,tru){const c=Math.cos(th),s=Math.sin(th),P=side<0?mix(x,-c,z,s):mix(z,-c,x,s),e=(side<0)!==!!tru?crs(rd,P):crs(P,rd),ca=Math.cos(al),sa=Math.sin(al);return{U:mix(rd,ca,e,-sa),F:mix(rd,sa,e,ca),P}}
export function wrist(H,f,n,side){const ext=Math.asin(S(dot(f,H.P),-1,1)),dev=Math.atan2(dot(f,H.U),dot(f,H.F)),pp=nrm(sub(H.P,mul(f,dot(H.P,f)))),nn=nrm(mul(sub(n,mul(f,dot(n,f))),side<0?-1:1));return{ext,dev,pro:Math.atan2(dot(crs(pp,nn),f),dot(pp,nn))}}
const wcost=q=>sq((q.ext-14*D)/(32*D))*.7+sq((q.dev-6*D)/(16*D))*.6+sq(q.pro/(62*D))*.35+60*(1.6*sq(over(q.ext,-52*D,64*D))+2*sq(over(q.dev,-20*D,32*D))+sq(over(q.pro,-86*D,86*D)));
/* A right shoulder, G where the middle of the fist goes, hd hand data, o: b bevel angle, tol how much the racket may give {roll,tilt,b}, prev, dt, body (elbow must stay out of the trunk) */
export function solve(side,A,G,rd0,rn0,hd,L1,L2,hint,o){
  const z0=nrm(sub(rn0,mul(rd0,dot(rn0,rd0)))),x0=crs(rd0,z0),tol=o.tol,along=o.along||0,gp=al=>{const k=S((al-hd.A.a)/(hd.B.a-hd.A.a),-.2,1.25);return mix(hd.A.q,1-k,hd.B.q,k)};
  const lim=[[.16,.78],[-.9,.9],[-2.2,2.2],[-3.1,3.1],[-1.2,1.2],[-1.2,1.2]],sig=[.55,tol.b,.75,tol.roll,tol.tilt,tol.tilt];
  const ev=(v,full)=>{let rd=rd0,x=x0,z=z0;let G0=G;if(v[4]||v[5]){rd=nrm(add(add(rd0,mul(x0,v[4])),mul(z0,v[5])));z=nrm(sub(z0,mul(rd,dot(z0,rd))));x=crs(rd,z);if(o.sweet)G0=sub(G,mul(sub(rd,rd0),o.sweet))}if(v[3]){x=turn(x,rd,v[3]);z=crs(x,rd)}
    const H=onHandle(side,rd,x,z,v[0],o.b+v[1],hd.tru),q=gp(v[0]),off=add(add(mul(H.U,q[0]),mul(H.F,q[1])),mul(H.P,q[2])),g=along?add(G0,mul(rd,along)):G0,W=sub(g,off),X=arm(A,W,L1,L2,hint,v[2]),f=nrm(sub(W,X.E)),w=wrist(H,f,X.n,side);
    let c=wcost(w)+sq((v[0]-.52)/sig[0])*.25;for(let i=1;i<6;i++)c+=sq(v[i]/sig[i])*(i===2?.5:1);if(X.st>1)c+=sq((X.st-1)*18);
    if(o.body){const e=o.body(X.E),wi=o.body(W);c+=e*30+wi*22}
    if(o.prev){const k=o.rate;if(o.pE){const m=len(sub(sub(X.E,A),o.pE));c+=sq(m/(o.step*1.0))*.35+sq(Math.max(0,m-o.step)/(o.step*.35))}for(let i=0;i<6;i++)if(i!==2)c+=sq((v[i]-o.prev[i])/(k*(i===3?3:i===2?1.5:1)))}
    return full?{c,v:v.slice(),rd,x,z,H,W,...X,f,w,al:v[0],g}:c};
  const run=(v,st,min)=>{let c=ev(v);while(st>min){let ok=false;for(let i=0;i<6;i++)for(const s of[1,-1]){const u=v.slice();u[i]=S(u[i]+s*st*(i===3?2:i===2?1.6:i>3?.5:1),...lim[i]);const k=ev(u);if(k<c){c=k;v=u;ok=true;break}}if(!ok)st*=.5}return[c,v]};
  let best;if(o.prev){best=run(o.prev.slice(),.16,.012);for(const d of[-.7,.7]){const u=o.prev.slice();u[2]=S(u[2]+d,-2.2,2.2);const q=run(u,.16,.02);if(q[0]<best[0])best=q}}else{for(const p of[-.8,0,.8])for(const r of tol.roll>.6?[-1.6,-.7,0,.7,1.6]:[0]){const q=run([.52,0,p,r,0,0],.3,.05);if(!best||q[0]<best[0])best=q}best=run(best[1],.08,.01)}
  const q=ev(best[1],1);q.rel=sub(q.E,A);return q}
