// Ball flight and bounce. Metres, seconds, radians. x across, y along the court (you are at +y), z is height above the court.
// Drag and lift: Cd about .53, Cl = 1/(2 + v/(r*spin)). Bounce: the ball slides, then grips, so spin and surface both change how it comes up.
const Phys=(()=>{
const R=.033,KA=1.21*Math.PI*R*R/(2*.0577),CD=.53,G=9.81,DT=1/120,AL=.55,EX=.15,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const SURF={hard:{e:.75,mu:.62},clay:{e:.82,mu:.8},grass:{e:.68,mu:.47}};
// The players are drawn half again as big as real people, so the net you see is too, and every ball you see goes over that one.
// The match engine works out who gets to what with a real one, so its numbers don't change with the picture. scale() switches between them
let TALL=1.5,nk=1;const size=k=>{TALL=1.5*k;nk=TALL},scale=k=>{const o=nk;nk=k;return o},netH=x=>nk*(.95+.13*Math.pow(Math.min(1,Math.abs(x)/6.05),1.6));
let sf=SURF.hard;const surface=k=>{sf=SURF[k]||SURF.hard};
// how hard the spin pulls. Past 400 rad/s it pulls harder than in real life, so a big topspin shot visibly dips
const lift=(w,v)=>{const a=Math.abs(w);return w?Math.sign(w)/(2+v/(R*a))*(1+TUNE.ball.dip*Math.max(0,a-400)/320):0};
// spin: top (+ is topspin, - is backspin) and side (+ curves toward +x for a ball going away from you), both in rad/s
function acc(vx,vy,vz,top,side,o){
  const v=Math.hypot(vx,vy,vz)||1e-6,h=Math.hypot(vx,vy)||1e-6,d=KA*CD*v,ct=lift(top,v),cs=side?Math.sign(side)/(2+v/(R*Math.abs(side))):0,L=KA*v*ct,s=KA*v*v*cs/h;
  o[0]=-d*vx+L*vz*vx/h-s*vy;o[1]=-d*vy+L*vz*vy/h+s*vx;o[2]=-d*vz-L*h-G;
}
const A=[0,0,0];
function bounce(s){
  const h=Math.hypot(s.vx,s.vy)||1e-6,vz=-s.vz,slip=h-R*s.top,grip=(1+EX)*slip*AL/(1+AL),j=Math.sign(slip)*Math.min(Math.abs(grip),sf.mu*(1+sf.e)*vz),k=Math.max(0,(h-j)/h);
  const sp=s.top;s.vx*=k;s.vy*=k;s.top+=j/AL/R;s.side*=.6;s.vz=vz*sf.e*(1-.004*vz)*(sp>0?1+Math.min(.24/.72*TUNE.ball.kick,.001*TUNE.ball.kick*sp):1+Math.max(-.30/1.4*TUNE.ball.skid,.001*TUNE.ball.skid*sp));   // topspin kicks up, slice stays down. Both a touch more than in real life, so you can see it
}
// full path. opt: T seconds, solid (the net and back walls stop the ball), max bounces
function sim(p,v,top=0,side=0,opt={}){
  const T=opt.T??4,dt=opt.dt||DT,n=Math.ceil(T/dt)+1,P=new Float32Array(n*3),B=[],s={vx:v[0],vy:v[1],vz:v[2],top,side};let x=p[0],y=p[1],z=p[2],hit=null,i=0,rest=false;
  for(;i<n;i++){P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;if(rest)continue;
    acc(s.vx,s.vy,s.vz,s.top,s.side,A);const ax=A[0],ay=A[1],az=A[2];acc(s.vx+ax*dt/2,s.vy+ay*dt/2,s.vz+az*dt/2,s.top,s.side,A);
    const nx=x+(s.vx+ax*dt/2)*dt,nz=z+(s.vz+az*dt/2)*dt,ny=y+(s.vy+ay*dt/2)*dt;s.vx+=A[0]*dt;s.vy+=A[1]*dt;s.vz+=A[2]*dt;
    if(opt.solid&&y*ny<0&&!hit){const u=y/(y-ny),cx=lerp(x,nx,u),cz=lerp(z,nz,u),hh=netH(cx);if(cz<hh&&Math.abs(cx)<6.1){hit={t:(i+u)*dt,x:cx,z:cz};const low=clamp((hh-cz)/.5,0,1);s.vy*=-lerp(.16,.07,low);s.vx*=.25;s.vz=Math.min(1.6,s.vz*.12+lerp(1.7,.2,low));s.top*=.1;s.side=0;x=cx;y=Math.sign(y)*.05;z=cz;continue}}
    if(opt.solid&&(ny<-18.3||ny>19.5)){s.vy*=-.35;s.vx*=.6}
    if(nz<0&&s.vz<0){const u=z/(z-nz||1);if(B.length>=(opt.max??9)){break}B.push({t:(i+u)*dt,x:lerp(x,nx,u),y:lerp(y,ny,u),v:-s.vz});if(-s.vz<.55){s.vz=0;s.vx*=.4;s.vy*=.4;if(Math.hypot(s.vx,s.vy)<.15)rest=true;x=nx;y=ny;z=0;continue}
      bounce(s);x=lerp(x,nx,u)+s.vx*dt*(1-u);y=lerp(y,ny,u)+s.vy*dt*(1-u);z=s.vz*dt*(1-u);continue}
    x=nx;y=ny;z=Math.max(0,nz)}
  return new Path(P,i,dt,B,hit,top,side);
}
class Path{
  constructor(P,n,dt,B,hit,top,side){Object.assign(this,{P,n,dt,B,hit,top,side});this.T=(n-1)*dt;this.fix=null}
  at(t){const q=clamp(t/this.dt,0,this.n-1.001),i=Math.floor(q),u=q-i,P=this.P,j=i*3;let a=P[j],b=P[j+1],c=P[j+2];const bt=this.B.find(b=>b.t>i*this.dt&&b.t<=(i+1)*this.dt);
    if(bt){const m=(bt.t/this.dt-i);if(u<m){const k=u/m;a=lerp(a,bt.x,k);b=lerp(b,bt.y,k);c=lerp(c,0,k)}else{const k=(u-m)/(1-m||1);a=lerp(bt.x,P[j+3],k);b=lerp(bt.y,P[j+4],k);c=lerp(0,P[j+5],k)}}
    else{a=lerp(a,P[j+3],u);b=lerp(b,P[j+4],u);c=lerp(c,P[j+5],u)}
    if(this.fix){const f=clamp(t/this.fix.T,0,1);a+=this.fix.d[0]*f;b+=this.fix.d[1]*f;c=Math.max(0,c+this.fix.d[2]*f*f)}return[a,b,c]}
  vel(t){const e=.012,a=this.at(Math.max(0,t-e)),b=this.at(t+e),k=1/(t+e-Math.max(0,t-e));return[(b[0]-a[0])*k,(b[1]-a[1])*k,(b[2]-a[2])*k]}
  land(i=0){return this.B[i]}
  // first time the ball gets this far down the court
  when(y,from=0){const s=Math.sign(this.P[(this.n-1)*3+1]-this.P[1])||1;for(let i=Math.floor(from/this.dt);i<this.n-1;i++)if((this.P[i*3+1]-y)*s<=0&&(this.P[i*3+4]-y)*s>0){const a=this.P[i*3+1],b=this.P[i*3+4];return(i+(y-a)/(b-a||1))*this.dt}return null}
}
const dirv=(az,el,v)=>[Math.sin(az)*Math.cos(el)*v,Math.cos(az)*Math.cos(el)*v,Math.sin(el)*v];
// quick flat version of the flight, used while solving: distance along the ground and height only
function lob2(z0,v,el,top,want,stop){          // want: 'land' or a distance; returns {d,t,z,b,clear at net}
  const dt=1/90;let x=0,z=z0,vh=v*Math.cos(el),vz=v*Math.sin(el),w=top,t=0,b=0,nc=null,lb=null,tb=null;const nd=stop.net;
  for(let i=0;i<420;i++){
    const sp=Math.hypot(vh,vz)||1e-6,d=KA*CD*sp,ct=lift(w,sp),L=KA*sp*ct,ax=-d*vh+L*vz,az=-d*vz-L*vh-G,nx=x+(vh+ax*dt/2)*dt,nz=z+(vz+az*dt/2)*dt;vh+=ax*dt;vz+=az*dt;
    if(nd!=null&&x<nd&&nx>=nd)nc=lerp(z,nz,(nd-x)/(nx-x));
    if(want!=='land'&&nx>=want){const u=(want-x)/(nx-x);if(nz>0||z*(1-u)+nz*u>0)return{z:lerp(z,nz,u),t:t+u*dt,b,nc,lb,tb,vz,vh}}
    if(nz<0&&vz<0){const u=z/(z-nz||1);if(want==='land')return{d:lerp(x,nx,u),t:t+u*dt,nc,vz};if(b>=1)return null;b++;lb=lerp(x,nx,u);tb=t+u*dt;const s={vx:vh,vy:0,vz,top:w,side:0};bounce(s);vh=s.vx;vz=s.vz;w=s.top;x=lb+vh*dt*(1-u);z=vz*dt*(1-u);t+=dt;continue}
    x=nx;z=nz;t+=dt;if(vh<.2)return null}
  return null;
}
const bis=(f,a,b,n=22)=>{let fa=f(a);for(let i=0;i<n;i++){const m=(a+b)/2,fm=f(m);if((fm>0)===(fa>0)){a=m;fa=fm}else b=m}return(a+b)/2};
const geo=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],D=Math.hypot(dx,dy);return{D,az:Math.atan2(dx,dy),net:p[1]*q[1]<0?D*Math.abs(p[1])/Math.abs(dy):null,xn:p[1]*q[1]<0?p[0]+dx*Math.abs(p[1])/Math.abs(dy):0}};
// send the ball from p so it lands at q. o: v launch speed or el launch angle, top, side, clr room over the tape
function shot(p,q,o={}){
  const g=geo(p,q);let top=o.top||0;const side=o.side||0,clr=o.clr??.2,stop={net:g.net},range=(v,e)=>(lob2(p[2],v,e,top,'land',stop)?.d??0),need=g.net!=null?netH(g.xn)+clr:0;let v=o.v||20,el;
  const solveV=e=>bis(v=>range(v,e)-g.D,3,62),okay=()=>{if(g.net==null)return true;const r=lob2(p[2],v,el,top,'land',stop);return(r?.nc??9)>=need};
  if(o.el!=null){el=o.el;v=solveV(el)}
  else{while(range(v,.62)<g.D&&v<60)v*=1.06;el=bis(e=>range(v,e)-g.D,-.5,.62)}
  for(let i=0;i<70&&!okay();i++){el+=.012;v=solveV(el)}
  // a ball dropping almost straight down behind the tape needs a soft, high arc
  if(!okay()||v>58||Math.abs(range(v,el)-g.D)>.6){top=clamp(top,-40,40);let ok=false;for(let e=.35;e<=1.42&&!ok;e+=.03){const w=bis(v=>range(v,e)-g.D,2,34);if(Math.abs(range(w,e)-g.D)<.3&&(g.net==null||(lob2(p[2],w,e,top,'land',stop)?.nc??0)>netH(g.xn)+.03)){v=w;el=e;ok=true}}if(!ok){el=1.3;v=bis(v=>range(v,el)-g.D,2,34)}}
  let az=g.az,P;for(let i=0;i<(side?5:2);i++){P=sim(p,dirv(az,el,v),top,side,{T:o.T??4});const l=P.B[0];if(!l)break;const a=Math.atan2(l.x-p[0],l.y-p[1]);az+=Math.atan2(Math.sin(g.az-a),Math.cos(g.az-a));}
  P=sim(p,dirv(az,el,v),top,side,{T:o.T??4,solid:o.solid});const l=P.B[0];P.v0=v;P.el=el;if(l){P.miss=[q[0]-l.x,q[1]-l.y];nudge(P,l.t,[q[0]-l.x,q[1]-l.y,0])}return P;
}
// tiny leftover error is spread over the flight so it lands exactly where the match engine says
function nudge(P,T,d){P.fix={T,d};for(const b of P.B){const f=Math.min(1,b.t/T);b.x+=d[0]*f;b.y+=d[1]*f}}
// bounce once and arrive at c=[x,y,z] about T seconds later. This is every ball that comes to be hit.
function meet(p,c,o={}){
  const g=geo(p,c),top=o.top||0,stop={net:g.net},need=g.net!=null?netH(g.xn)+(o.clr??.25):0,floor=g.net!=null?netH(g.xn)+.04:0,T=o.T||1.7,cosT=[],back=o.back||[2,6.2];let best=null;
  const f=(v,e)=>{const r=lob2(p[2],v,e,top,g.D,stop);return r&&r.b===1?r:null},lo=o.el?.[0]??-.2,hi=o.el?.[1]??.9,vs=o.v||[12,34],N=o.n||12;
  for(let i=0;i<N;i++){const v=lerp(vs[0],vs[1],i/(N-1));let pe=null,pr=null;
    for(let e=lo;e<=hi;e+=.03){const r=f(v,e);if(r&&pr&&(r.z-c[2])*(pr.z-c[2])<=0){const E=bis(q=>(f(v,q)?.z??0)-c[2],pe,e,14),R1=f(v,E);if(R1){const b=g.D-R1.lb,cost=Math.pow((R1.t-T)/.22,2)+(R1.nc!=null&&R1.nc<need?40+90*(need-R1.nc)+(R1.nc<floor?900:0):0)+Math.pow(Math.max(0,back[0]-b,b-back[1])/.6,2)+Math.pow(R1.vz/5.5,2)*(R1.vz>0?1:1.15);if(!best||cost<best.cost)best={cost,v,el:E,b,under:R1.nc!=null&&R1.nc<floor}}}pe=e;pr=r}}
  if(!best)return null;
  const P=sim(p,dirv(g.az,best.el,best.v),top,0,{T:o.keep??3.2}),t=P.when(c[1])??T,q=P.at(t);P.Tc=t;P.v0=best.v;P.el=best.el;P.cost=best.cost;P.under=best.under;P.miss=[c[0]-q[0],c[1]-q[1],c[2]-q[2]];nudge(P,t,P.miss);return P;
}
// his serve: over the net, down inside the box, and up to your strings. Tries spins and speeds until the bounce is clearly in
const BOX=[3.3,5.75];
// q: how much faster than usual it comes
// one try at a time, so the game can spread the work over the wait before the serve. serveIn does it all at once
function*serveTry(p,c,q=1){
  let best=null;for(const T of[1.2/q,1.42/q])for(const top of sf.e>.8?[40,-60,130,220,-160,320,420]:sf.e<.7?[300,400,200,480,100,560]:[130,220,40,310,-60,400]){
    const f=meet(p,c,{T,top,clr:.13,v:[17,40*q],el:[-.28,.34],back:[c[1]-5.55,c[1]-3.6],n:14});if(!f||!f.B[0]){yield 0;continue}
    const y=f.B[0].y,pen=Math.max(0,BOX[0]-y,y-BOX[1]),co=pen*40+(f.cost>25?60:f.cost*.2)+Math.abs(f.Tc-1.25/q);if(!best||co<best.co)best={co,f,top};if(!pen&&f.cost<2.5&&Math.abs(f.Tc-1.25/q)<.22){f.top=top;return f}yield 0}
  if(best)best.f.top=best.top;return best?.f||null;
}
function serveIn(p,c,q){const g=serveTry(p,c,q);let r;do r=g.next();while(!r.done);return r.value}
// through the air to c without a bounce: volleys, smashes
function air(p,c,o={}){
  const g=geo(p,c),top=o.top||0,stop={net:g.net},need=g.net!=null?netH(g.xn)+(o.clr??.25):0,floor=g.net!=null?netH(g.xn)+.04:0,T=o.T||1.1;let best=null;const f=(v,e)=>{const r=lob2(p[2],v,e,top,g.D,stop);return r&&r.b===0?r:null},vs=o.v||[8,30];
  for(let i=0;i<14;i++){const v=lerp(vs[0],vs[1],i/13);let pe=null,pr=null;for(let e=-.35;e<=1.32;e+=.045){const r=f(v,e);if(r&&pr&&(r.z-c[2])*(pr.z-c[2])<=0){const E=bis(q=>(f(v,q)?.z??-1)-c[2],pe,e,14),R1=f(v,E);if(R1){const cost=Math.pow((R1.t-T)/.15,2)+(R1.nc!=null&&R1.nc<need?40+90*(need-R1.nc)+(R1.nc<floor?900:0):0);if(!best||cost<best.cost)best={cost,v,el:E,under:R1.nc!=null&&R1.nc<floor}}}pe=e;pr=r}}
  if(!best)return null;const P=sim(p,dirv(g.az,best.el,best.v),top,0,{T:o.keep??3}),t=P.when(c[1])??T,q=P.at(t);P.Tc=t;P.v0=best.v;P.el=best.el;P.cost=best.cost;P.under=best.under;P.miss=[c[0]-q[0],c[1]-q[1],c[2]-q[2]];nudge(P,t,P.miss);return P;
}
// into the net at x, z high
function netted(p,x,z,o={}){
  const D=Math.hypot(x-p[0],p[1]),az=Math.atan2(x-p[0],-p[1]),v=o.v||22,top=o.top||0,st={net:null},el=bis(e=>(lob2(p[2],v,e,top,D,st)?.b===0?lob2(p[2],v,e,top,D,st).z:-1)-z,-.6,.6);
  return sim(p,dirv(az,el,v),top,0,{T:3.2,solid:true});
}
// clips the tape and crawls over, landing at q. up: it pops up and sits there. Otherwise it dies just past the net
function cord(p,q,o={}){
  const up=!!o.up,xn=p[0]+(q[0]-p[0])*Math.abs(p[1])/(Math.abs(p[1])+Math.abs(q[1])),sd=Math.sign(q[1])||-1,D=Math.hypot(xn-p[0],p[1]),az=Math.atan2(xn-p[0],-p[1]),v=o.v||24,top=o.top||0,st={net:null},z=netH(xn)+.035;
  const el=bis(e=>{const r=lob2(p[2],v,e,top,D,st);return(r&&r.b===0?r.z:-1)-z},-.6,.75),A=sim(p,dirv(az,el,v),top,0,{T:2.4}),t1=A.when(0)??D/v,n1=Math.max(2,Math.floor(t1/DT)),vz=up?3.9:1.9,T2=(vz+Math.sqrt(vz*vz+2*G*z))/G,s=[xn,sd*.05,z],N=Math.ceil(3.6/DT);
  const Q=new Float32Array((n1+N)*3),B=[];let x=s[0],y=s[1],h=z,vx=(q[0]-s[0])/T2,vy=(q[1]-s[1])/T2,w=vz,c=0;for(let i=0;i<n1;i++)for(let j=0;j<3;j++)Q[i*3+j]=A.P[i*3+j]+(s[j]-A.P[(n1-1)*3+j])*Math.pow(i/(n1-1),3);
  for(let i=0;i<N;i++){const j=(n1+i)*3;Q[j]=x;Q[j+1]=y;Q[j+2]=h;w-=G*DT;x+=vx*DT;y+=vy*DT;h+=w*DT;if(h<0){h=0;B.push({t:(n1+i+.9)*DT,x,y,v:-w});const e=(up?.80:.56)*(c++?.8:1);w=-w*e;if(w<.5){w=0;vx*=.9;vy*=.9}vx*=up?.92:.55;vy*=up?.92:.55}}
  const F=new Path(Q,n1+N,DT,B,null,top,0);F.v0=v;F.el=el;F.cordT=n1*DT;F.cordX=xn;return F;
}
// a ball thrown up from the hand at p that is back at c after T seconds
const toss=(p,c,T)=>{const vz=(c[2]-p[2]+G*T*T/2)/T;return t=>[lerp(p[0],c[0],t/T),lerp(p[1],c[1],t/T),p[2]+vz*t-G*t*t/2]};
// bouncing the ball by hand before a serve: pushed down, up off the court, caught. h is hand height, e the bounce
function dribble(t,h){const g2=2*G*h,e=sf.e,vi=Math.sqrt(g2)/e,v0=Math.sqrt(vi*vi-g2),d=(vi-v0)/G,u=vi*e/G,hold=.2,L=d+u+hold;t=((t%L)+L)%L;if(t<d)return{z:h-v0*t-G*t*t/2,held:0,k:t/d};t-=d;if(t<u)return{z:Math.max(0,vi*e*t-G*t*t/2),held:0,k:1};t-=u;const q=t/hold;return{z:h+.06*Math.sin(q*Math.PI)*(q<.5?1:.2),held:1,k:q}}
return{sim,shot,cord,meet,serveIn,serveTry,air,netted,toss,dribble,surface,netH,size,get TALL(){return TALL},scale,SURF,get sf(){return sf},G,R,lob2};
})();
if(typeof module!=='undefined')module.exports=Phys;
