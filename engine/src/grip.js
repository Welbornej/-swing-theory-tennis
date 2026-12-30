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
let turnN=0;        // looks for a better elbow on one side, then the other, a frame each
export function solve(side,A,G,rd0,rn0,hd,L1,L2,hint,o){
  const z0=nrm(sub(rn0,mul(rd0,dot(rn0,rd0)))),x0=crs(rd0,z0),tol=o.tol,along=o.along||0,gp=al=>{const k=S((al-hd.A.a)/(hd.B.a-hd.A.a),-.2,1.25);return mix(hd.A.q,1-k,hd.B.q,k)};
  const lim=[[.16,.78],[-.9,.9],[-2.2,2.2],[-3.1,3.1],[-1.2,1.2],[-1.2,1.2]],sig=[.55,tol.b,.75,tol.roll,tol.tilt,tol.tilt];
  const full=v=>{let rd=rd0,x=x0,z=z0;let G0=G;if(v[4]||v[5]){rd=nrm(add(add(rd0,mul(x0,v[4])),mul(z0,v[5])));z=nrm(sub(z0,mul(rd,dot(z0,rd))));x=crs(rd,z);if(o.sweet)G0=sub(G,mul(sub(rd,rd0),o.sweet))}if(v[3]){x=turn(x,rd,v[3]);z=crs(x,rd)}
    const H=onHandle(side,rd,x,z,v[0],o.b+v[1],hd.tru),q=gp(v[0]),off=add(add(mul(H.U,q[0]),mul(H.F,q[1])),mul(H.P,q[2])),g=along?add(G0,mul(rd,along)):G0,W=sub(g,off),X=arm(A,W,L1,L2,hint,v[2]),f=nrm(sub(W,X.E)),w=wrist(H,f,X.n,side);
    let c=wcost(w)+sq((v[0]-.52)/sig[0])*.25;for(let i=1;i<6;i++)c+=sq(v[i]/sig[i])*(i===2?.5:1);if(X.st>1)c+=sq((X.st-1)*18);
    if(o.body){const e=o.body(X.E),wi=o.body(W);c+=e*30+wi*22}
    if(o.prev){const k=o.rate;if(o.pE){const m=len(sub(sub(X.E,A),o.pE));c+=sq(m/(o.step*1.0))*.35+sq(Math.max(0,m-o.step)/(o.step*.35))}for(let i=0;i<6;i++)if(i!==2)c+=sq((v[i]-o.prev[i])/(k*(i===3?3:i===2?1.5:1)))}
    return{c,v:v.slice(),rd,x,z,H,W,...X,f,w,al:v[0],g}};
  // the same sum as full, with no new arrays: it runs a few hundred times a frame, and the garbage used to stop the game for a moment
  const[ax,ay,az]=A,[gx,gy,gz]=G,[R0,R1,R2]=rd0,[X0,X1,X2]=x0,[Z0,Z1,Z2]=z0,[hx,hy,hz]=hint,pa=hd.A.q,pb=hd.B.q,aa=hd.A.a,ab=hd.B.a-hd.A.a,neg=side<0,flip=neg!==!!hd.tru,sw=o.sweet,PV=o.prev,pE=o.pE,step=o.step,rate=o.rate,bod=o.body,sq0=Math.sqrt,PT=[0,0,0];
  const ev=v=>{let r0=R0,r1=R1,r2=R2,x0=X0,x1=X1,x2=X2,z0=Z0,z1=Z1,z2=Z2,g0=gx,g1=gy,g2=gz,t,c,s,k;const v4=v[4],v5=v[5];
    if(v4||v5){r0+=X0*v4+Z0*v5;r1+=X1*v4+Z1*v5;r2+=X2*v4+Z2*v5;t=1/(sq0(r0*r0+r1*r1+r2*r2)||1);r0*=t;r1*=t;r2*=t;t=Z0*r0+Z1*r1+Z2*r2;z0=Z0-r0*t;z1=Z1-r1*t;z2=Z2-r2*t;t=1/(sq0(z0*z0+z1*z1+z2*z2)||1);z0*=t;z1*=t;z2*=t;x0=r1*z2-r2*z1;x1=r2*z0-r0*z2;x2=r0*z1-r1*z0;if(sw){g0-=(r0-R0)*sw;g1-=(r1-R1)*sw;g2-=(r2-R2)*sw}}
    if(v[3]){c=Math.cos(v[3]);s=Math.sin(v[3]);t=(r0*x0+r1*x1+r2*x2)*(1-c);const a=x0*c+(r1*x2-r2*x1)*s+r0*t,b=x1*c+(r2*x0-r0*x2)*s+r1*t,d=x2*c+(r0*x1-r1*x0)*s+r2*t;x0=a;x1=b;x2=d;z0=x1*r2-x2*r1;z1=x2*r0-x0*r2;z2=x0*r1-x1*r0}
    c=Math.cos(o.b+v[1]);s=Math.sin(o.b+v[1]);const P0=neg?z0*s-x0*c:x0*s-z0*c,P1=neg?z1*s-x1*c:x1*s-z1*c,P2=neg?z2*s-x2*c:x2*s-z2*c;let e0=r1*P2-r2*P1,e1=r2*P0-r0*P2,e2=r0*P1-r1*P0;if(!flip){e0=-e0;e1=-e1;e2=-e2}
    c=Math.cos(v[0]);s=Math.sin(v[0]);const U0=r0*c-e0*s,U1=r1*c-e1*s,U2=r2*c-e2*s,F0=r0*s+e0*c,F1=r1*s+e1*c,F2=r2*s+e2*c;
    k=S((v[0]-aa)/ab,-.2,1.25);const q0=pa[0]*(1-k)+pb[0]*k,q1=pa[1]*(1-k)+pb[1]*k,q2=pa[2]*(1-k)+pb[2]*k;if(along){g0+=r0*along;g1+=r1*along;g2+=r2*along}
    const W0=g0-(U0*q0+F0*q1+P0*q2),W1=g1-(U1*q0+F1*q1+P1*q2),W2=g2-(U2*q0+F2*q1+P2*q2);
    let d0=W0-ax,d1=W1-ay,d2=W2-az,l1=L1,l2=L2,st=1;const l=sq0(d0*d0+d1*d1+d2*d2);if(l>l1+l2){st=l/(l1+l2);l1*=st;l2*=st}t=1/(l||1);d0*=t;d1*=t;d2*=t;const a=S((l1*l1-l2*l2+l*l)/(2*l),-l1,l1),h=sq0(Math.max(0,l1*l1-a*a));
    t=hx*d0+hy*d1+hz*d2;let n0=hx-d0*t,n1=hy-d1*t,n2=hz-d2*t;t=1/(sq0(n0*n0+n1*n1+n2*n2)||1);n0*=t;n1*=t;n2*=t;if(v[2]){c=Math.cos(v[2]);s=Math.sin(v[2]);t=(d0*n0+d1*n1+d2*n2)*(1-c);const a=n0*c+(d1*n2-d2*n1)*s+d0*t,b=n1*c+(d2*n0-d0*n2)*s+d1*t,e=n2*c+(d0*n1-d1*n0)*s+d2*t;n0=a;n1=b;n2=e}
    const E0=ax+d0*a+n0*h,E1=ay+d1*a+n1*h,E2=az+d2*a+n2*h;let m0=n1*d2-n2*d1,m1=n2*d0-n0*d2,m2=n0*d1-n1*d0;t=1/(sq0(m0*m0+m1*m1+m2*m2)||1);m0*=t;m1*=t;m2*=t;
    let f0=W0-E0,f1=W1-E1,f2=W2-E2;t=1/(sq0(f0*f0+f1*f1+f2*f2)||1);f0*=t;f1*=t;f2*=t;
    const fP=f0*P0+f1*P1+f2*P2,ext=Math.asin(S(fP,-1,1)),dev=Math.atan2(f0*U0+f1*U1+f2*U2,f0*F0+f1*F1+f2*F2);let p0=P0-f0*fP,p1=P1-f1*fP,p2=P2-f2*fP;t=1/(sq0(p0*p0+p1*p1+p2*p2)||1);p0*=t;p1*=t;p2*=t;
    t=m0*f0+m1*f1+m2*f2;m0-=f0*t;m1-=f1*t;m2-=f2*t;t=(neg?-1:1)/(sq0(m0*m0+m1*m1+m2*m2)||1);m0*=t;m1*=t;m2*=t;const pro=Math.atan2((p1*m2-p2*m1)*f0+(p2*m0-p0*m2)*f1+(p0*m1-p1*m0)*f2,p0*m0+p1*m1+p2*m2);
    let C=sq((ext-14*D)/(32*D))*.7+sq((dev-6*D)/(16*D))*.6+sq(pro/(62*D))*.35+60*(1.6*sq(over(ext,-52*D,64*D))+2*sq(over(dev,-20*D,32*D))+sq(over(pro,-86*D,86*D)))+sq((v[0]-.52)/sig[0])*.25;for(let i=1;i<6;i++)C+=sq(v[i]/sig[i])*(i===2?.5:1);if(st>1)C+=sq((st-1)*18);
    if(bod){PT[0]=E0;PT[1]=E1;PT[2]=E2;C+=bod(PT)*30;PT[0]=W0;PT[1]=W1;PT[2]=W2;C+=bod(PT)*22}
    if(PV){if(pE){const a=E0-ax-pE[0],b=E1-ay-pE[1],c=E2-az-pE[2],m=sq0(a*a+b*b+c*c);C+=sq(m/step)*.35+sq(Math.max(0,m-step)/(step*.35))}for(let i=0;i<6;i++)if(i!==2)C+=sq((v[i]-PV[i])/(rate*(i===3?3:i===2?1.5:1)))}
    return C};
  const run=(v,st,min)=>{let c=ev(v);while(st>min){let ok=false;for(let i=0;i<6;i++)for(let s=1;s>-2;s-=2){const was=v[i];v[i]=S(was+s*st*(i===3?2:i===2?1.6:i>3?.5:1),lim[i][0],lim[i][1]);const k=ev(v);if(k<c){c=k;ok=true;break}v[i]=was}if(!ok)st*=.5}return[c,v]};
  let best;if(o.prev){best=run(o.prev.slice(),.16,.012);{const u=o.prev.slice();u[2]=S(u[2]+(turnN++&2?.7:-.7),-2.2,2.2);const q=run(u,.16,.02);if(q[0]<best[0])best=q}}else{for(const p of[-.8,0,.8])for(const r of tol.roll>.6?[-1.6,-.7,0,.7,1.6]:[0]){const q=run([.52,0,p,r,0,0],.3,.05);if(!best||q[0]<best[0])best=q}best=run(best[1],.08,.01)}
  if(solve.check)solve.check(ev(best[1]),full(best[1]).c);
  const q=full(best[1]);q.rel=sub(q.E,A);return q}
