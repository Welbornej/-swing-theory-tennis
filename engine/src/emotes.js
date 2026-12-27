// The silly bits after a point. Each emote is worked out from the time alone, so it can loop or be paused.
// Directions are the player's own: his right hand is -x, up is +y, toward the camera is +z.
// P is the pose, mv/spin/tip/up move his whole body, rk puts the racket somewhere other than his hand,
// fx is a list of little shapes: [kind, x, y, z, size, color, turn]
import{S,lerp,sm}from'./geo.js';
const{sin,cos,abs,PI,floor,exp,atan2,min,max}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),B=2.2,fr=x=>x-floor(x),nm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const FEET={fR:[-.2,0,0],fL:[.2,0,0]};
const pick=(a,u)=>a[((floor(u)%a.length)+a.length)%a.length];
// a puff of dust that spreads along the floor
const dust=(t,x=0,z=0,k=1,n=11,col='#f3f6ff')=>t<0||t>.75?[]:Array.from({length:n},(_,i)=>{const a=i*2.399,r=(.18+.75*(1-exp(-t*5)))*k*(.7+.3*sin(i*7));return['ball',x+cos(a)*r,.07+.22*t*(1+sin(i*3)*.5),z+sin(a)*r*.7,.088*k*(1-t/.75)*(1.1-.4*abs(sin(i*5))),col,0]});
const stars=(t,x,y,z,n=5,r=.34)=>Array.from({length:n},(_,i)=>{const a=t*4.2+i*TAU/n;return['star',x+cos(a)*r,y+.05*sin(t*6+i*2),z+sin(a)*r*.55,.085,i%2?'#ffe04a':'#fff6b8',t*3+i]});
const pops=(t,x,y,z,n=8,col='#ffe04a')=>t<0||t>.55?[]:Array.from({length:n},(_,i)=>{const a=i*TAU/n+.3,r=.12+.75*(1-exp(-t*6));return['star',x+cos(a)*r,y+sin(a)*r,z,.11*(1-t/.55),col,a+t*5]});
const walk=(q,A=.16,H=.12)=>({fR:[-.13,max(0,sin(q))*H,cos(q)*A],fL:[.13,max(0,-sin(q))*H,-cos(q)*A]});

export const EMOTE={
/* ---------- winning ---------- */
guitar(t){                                         // the racket is a guitar, and then he drops to his knees for the solo
  const b=t*B,u=t%5.2,k=sm(1.25,1.6,u)*(1-sm(3.9,4.3,u)),h=sin(b*TAU),d=nm([-.56,-.27,.05]),p=mix([.42,1.27,.34],[.42,1.36,.30],k),fret=.06*sin(b*PI*1.5),g=[p[0]+d[0]*(.12+fret),p[1]+d[1]*(.12+fret),p[2]+.05];
  return{mv:[0,k*.55],up:-.075*k,P:{py:lerp(.80+.025*abs(h),.46,k),lean:lerp(.12+.1*h,-.34+.05*h,k),tw:.10*sin(b*PI),roll:.05*sin(b*PI),hp:lerp(.25*h,-.12+.16*h,k),L:g,R:[p[0]+d[0]*.60,p[1]+d[1]*.60+.12*sin(b*TAU*2),p[2]+.12],open:0,fR:mix([-.27,0,.06],[-.26,0,-.40],k),fL:mix([.27,.07*max(0,h),.02],[.26,0,-.38],k),fpR:k*1.35||undefined,fpL:k*1.35||undefined},
    rk:{p,d,n:[0,.1,1]},mood:k>.5?'joy':'grit',eyes:k>.4?.55:1,brow:k>.4?-.3:.5,fx:notes(t)}},
disco(t){                                          // point up, point down, spin
  const b=(t*B)%8,n=floor(b),e=sm(0,.42,b%1),sp=sm(6,7.3,b),up=n>5?1:n%2?1-e:e,hip=lerp(-.09,.09,up);
  return{spin:sp*TAU,P:{py:.80+.03*sin(b*TAU),px:hip,roll:-hip*.9,tw:lerp(.35,-.25,up),lean:.02,hp:lerp(.12,-.22,up),hy:lerp(.3,-.3,up),R:mix([.24,.84,.36],[-.62,1.88,.12],up),rd:nm(mix([.55,-.72,.35],[-.5,.85,.08],up)),L:[.33,.94,.13],fR:[-.29,0,0],fL:[.29,.05*(1-up),.06],fpL:.45*(1-up)||undefined},mood:'joy',brow:-.1,browUp:.6,fx:notes(t)}},
robot(t){
  const Q=[[[-.52,1.18,.34],[.52,.86,.30],[0,1,0],.35,.5],[[-.52,.86,.30],[.52,1.18,.34],[0,-.6,.8],-.35,-.5],[[-.62,1.42,.10],[.62,1.42,.10],[-.1,1,0],0,0],[[-.62,1.42,.10],[.62,.92,.10],[-.1,1,0],.0,.7],[[-.62,.92,.10],[.62,1.42,.10],[0,-1,.1],.0,-.7],[[-.30,1.1,.52],[.30,1.1,.52],[0,1,.1],0,0]];
  const b=t*B*1.5,i=floor(b),f=b%1,e=sm(0,.24,f),w=1+.10*sin(f*30)*exp(-f*9),a=pick(Q,i-1),c=pick(Q,i),m=(x,y)=>mix(x,y,min(1,e)*w),sq=.035*exp(-f*8)*(i%2?1:-1);
  return{P:{py:.86+sq,lean:-.02,tw:lerp(a[3],c[3],e)*w,hy:lerp(a[4],c[4],e)*w,roll:0,R:m(a[0],c[0]),L:m(a[1],c[1]),rd:nm(m(a[2],c[2])),open:1,...FEET,el:.35},mood:'set',eyes:1.25,brow:0,blink:0}},
chicken(t){                                        // elbows out, and the racket makes a fine tail
  const b=t*B*1.5,f=abs(sin(b*PI)),pk=sm(.55,.75,fr(b/6))*(1-sm(.86,.98,fr(b/6))),q=b*PI,a=t*.9;
  return{mv:[.42*sin(a),.25*(cos(a)-1)],spin:.95*sin(a*1.6),P:{py:.68+.045*f-.05*pk,lean:.42+.55*pk,pz:.05,hp:-.1+.35*pk*abs(sin(t*22)),hy:.25*sin(b*PI*.5)*(1-pk),R:[-.245-.03*f,1.14+.03*f,.18],L:[.245+.03*f,1.14+.03*f,.18],el:.2+1.5*f,open:0,...walk(q,.12,.15)},rk:{p:[.0,.98,-.17],d:nm([.4*sin(b*PI),.85,-.55]),n:[0,.55,.85]},mood:'oh',eyes:1.3,brow:-.4,browUp:.5}},
pony(t){                                           // rides the racket around in a circle with an imaginary lasso
  const a=t*1.7,k=sm(0,.4,t),q=t*13,w=t*12,h=abs(sin(q/2));
  return{mv:[.85*sin(a),.5*(cos(a)-1)],spin:(PI/2+a)*k,hop:h*.75,P:{py:.76,lean:.12+.12*sin(q),tw:.15,hp:-.12,R:[-.05,1.0,.36],L:[.24+.24*cos(w),1.98,.02+.24*sin(w)],open:0,fR:[-.24,.10*max(0,sin(q)),.14*cos(q)],fL:[.24,.10*max(0,-sin(q)),-.14*cos(q)]},rk:{p:[0,1.10+h*.24,.44],d:nm([0,-.16,-1]),n:[0,1,-.16]},mood:'joy',brow:-.2,turnfx:1,fx:[...dust(fr(t*2.07)*.5,0,-.35,.55,6)]}},
toss(t){                                           // racket high in the air, a full turn, catch, ta-da
  const u=t%2.9,T0=.35,TF=.98,f=(u-T0)/TF,fly=f>0&&f<1,dn=sm(0,.28,u)*(1-sm(.28,.4,u)),ta=sm(T0+TF,T0+TF+.18,u)*(1-sm(2.7,3,u)),s=f*TF,a=f*TAU*3,up=sm(.28,.42,u),A=[-.38,1.0,.34],C=[-.46,1.92,.16];
  return{spin:TAU*sm(T0+.12,T0+TF-.12,u),hop:.5*abs(sin(S((u-T0-TF)/.3)*PI)),P:{py:.84-.16*dn+.02*ta,lean:.05-.16*ta,hp:fly?-.5:-.15,tw:-.25*ta,R:mix(mix(A,[-.36,1.55,.3],up*(1-ta)),C,ta),rd:nm(mix([-.2,.6,.7],[-.25,1,.05],ta)),L:mix([.36,1.0,.28],[.80,1.46,.16],max(ta,fly?.6:0)),open:1,fR:[-.17,0,0],fL:mix([.2,0,0],[.46,0,.12],ta),fpL:-.35*ta||undefined},
    rk:fly?{p:[-.36,1.5+LIFT+4.80*s-4.9*s*s,.32],d:[.25*sin(a),cos(a),sin(a)],n:[1,0,.2],c:1}:null,mood:ta>.5?'joy':'oh',brow:-.4,browUp:fly?.8:.2,fx:pops(u-T0-TF,-.62,2.5,.2)}},
bow(t){                                            // deep bow, then kisses for the crowd
  const u=t%4.4,k=sm(0,.4,u)*(1-sm(1.05,1.45,u)),v=max(0,u-1.55),n=min(2,floor(v/.95)),w=v>0&&n<3?fr(v/.95):0,f=v>0?sm(.3,.6,w)*(1-sm(.82,1,w)):0,hi=sm(1.4,1.6,u)*(1-sm(4.2,4.4,u)),dir=[1,-.6,.2][n],fx=[];
  if(v>0)for(let i=0;i<3;i++){const s=v-i*.95-.36;if(s>0&&s<1.3){const q=[1,-.6,.2][i];fx.push(['heart',.05+q*.95*s,1.78+LIFT+.42*s+.05*sin(s*9),.35+1.2*s,.17*sm(0,.2,s)*(1-sm(.9,1.3,s)),'#ff4f78',.25*sin(s*8)])}}
  return{P:{py:.85-.05*k,lean:1.05*k-.06,hp:.35*k,hy:.35*dir*f,tw:.2*dir*f,R:mix([-.38,.9,.1],[-.78,1.05,-.22],k),rd:nm(mix([-.3,-.9,.3],[-.8,.1,-.5],k)),L:mix(mix([.32,.92,.12],[.0,1.02,.36],k),mix([.05,1.60,.34],[.05+.55*dir,1.66,.62],f),hi),open:1,el:.5*hi,fR:[-.16,0,-.18*k],fL:[.16,0,.12*k]},mood:f>.2?'joy':hi>.5?'oh':'smile',eyes:hi>.5&&f<.3?.35:1,browUp:.3,fx}},
plane(t){                                          // arms out, engines on, figure eights
  const a=t*2.1,q=t*14,dx=1.05*cos(a),dz=1.1*cos(2*a),yw=(atan2(dx,dz)+TAU)%TAU,bank=.34*sin(a*2+.4),k=sm(0,.3,t),w=walk(q,.32,.22);
  return{mv:[1.0*sin(a),.42*sin(2*a)],spin:yw*k,P:{py:.80+.04*abs(sin(q)),lean:.42,roll:bank,hp:-.1,R:[-.84,1.42-bank*.7,.02],L:[.84,1.42+bank*.7,.02],rd:nm([-1,-bank*.6,.05]),rn:[0,1,0],open:1,...w,fpR:.5*max(0,sin(q)),fpL:.5*max(0,-sin(q))},mood:'oh',brow:-.1,browUp:.4,turnfx:1,fx:dust(fr(t*3)*.6,0,-.45,.5,5)}},
sprinkler(t){                                      // tick, tick, tick, tick, and back around
  const u=(t*B)%6,n=min(4,floor(u)),a=u<5?lerp(-1,1,(n+sm(0,.3,u-n))/5):lerp(1,-1,sm(5,5.75,u)),jt=u<5?exp(-(u-n)*7)*.08:0,d=[-cos(a)*.0+sin(a),.12,cos(a)],R=[sin(a)*.55-.12,1.40+jt,cos(a)*.52],fx=[];
  if(u<5)for(let i=0;i<9;i++){const s=fr(t*2.4+i/9),r=1.0+1.5*s;fx.push(['ball',(R[0]+d[0]*r),R[1]+LIFT+.25+.55*s-1.5*s*s+.05*sin(i*9),R[2]+d[2]*r+.05*sin(i*5),.05*(1-.5*s),'#a9e4ff',0])}
  return{P:{py:.82-jt,tw:a*.55,hyaw:a*.25,lean:.02,hy:a*.5,R,rd:nm(d),rn:[cos(a),0,-sin(a)],L:[.17,1.67,-.10],el:1.3,open:1,fR:[-.24,0,0],fL:[.24,0,.02]},mood:u<5?'oh':'joy',eyes:1.15,fx}},
twist(t){
  const a=t*B*PI,s=sin(a),dn=.5-.5*cos(t*B*PI/4);
  return{P:{py:.84-.20*dn,lean:.05+.12*dn,hyaw:.55*s,tw:-.38*s,fy:.75*s,hy:.3*s,R:[-.36,1.12,.30+.17*s],L:[.36,1.12,.30-.17*s],rd:nm([-.3*s,1,.25]),open:0,fR:[-.17,0,0],fL:[.17,0,.02],fpR:.42,fpL:.42},mood:'joy',brow:-.1,browUp:.4,fx:notes(t)}},
hula(t){                                           // hips one way, chain the other
  const a=t*B*PI,k=sm(4,5.2,(t*B)%8);
  return{spin:TAU*k,P:{px:.12*cos(a),pz:.09*sin(a),py:.80,hyaw:.3*sin(a),roll:.15*cos(a),lean:.02-.10*sin(a),tw:-.12*sin(a),hp:-.12,R:[-.27,1.70,-.08],L:[.27,1.70,-.08],rd:nm([-.55,.75,-.45]),el:1.35,open:1,fR:[-.28,0,0],fL:[.28,0,0]},mood:'joy',eyes:.6,browUp:.5}},
glide(t){                                          // slides backward as if the court were ice, then goes the other way
  const u=t%4.8,h=u<2.4,v=h?u:u-2.4,x=lerp(.36,-.36,sm(.1,2.05,v)),q=v*PI*1.7,a=sin(q),k=sm(0,.25,t),yaw=PI/2*(h?1:-1),turn=lerp(yaw,-yaw,0)+(v>2.05?(h?-1:1)*PI*sm(2.05,2.4,v):0);
  return{mv:[(h?x:-x)-.36,0],spin:turn*k,P:{py:.80-.03*abs(a),lean:.16,hp:-.02,tw:.12*a,R:[-.36,.95,.12-.08*a],rd:nm([-.2,-.75,.6]),L:mix([.17,1.62,.22],[.17,1.66,.24],abs(a)),open:1,fR:[-.12,0,.24*a],fL:[.12,0,-.24*a],fpR:.75*sm(-.1,.7,cos(q)),fpL:.75*sm(-.1,.7,-cos(q)),el:.5},mood:'smile',eyes:.7,brow:.1}},
nap(t){                                            // so easy he can hardly stay awake
  const y=sm(0,.35,t)*(1-sm(.95,1.3,t)),k=sm(1.05,1.5,t),z=max(0,t-1.6),nod=z>0?.5-.5*cos(z*2.4):0,jolt=sm(.93,1,fr(z/5.2))*(z>4?1:0),fx=[];
  if(z>0)for(let i=0;i<3;i++){const s=fr(z*.42+i/3);if(z*.42+i/3-s+s>.33*0+i*0&&z>i*.7)fx.push(['zed',.30+.40*s+.06*sin(s*9),2.02+.85*s,.22,.09+.13*s*(1-sm(.8,1,s)),'#ffffff',.2*sin(s*7)])}
  return{P:{py:.84-.02*nod,px:-.07*k,roll:.13*k,lean:lerp(-.14*y,.10,k),tw:.1*k,hp:lerp(-.35*y,.26+.24*nod,k)*(1-jolt),R:mix(mix([-.36,.95,.1],[-.42,1.98,.06],y),[-.52,.93,.16],k),L:mix(mix([.36,.95,.1],[.32,1.98,.06],y),[.32,.93,.13],k),rd:nm(mix([-.1,1,.1],[.02,-1,.02],k)),rn:[.3,0,1],open:0,fR:[-.17,0,0],fL:mix([.2,0,0],[-.34,0,.17],k),fpL:.95*k||undefined},mood:y>.3||jolt>.3?'oh':'smile',eyes:lerp(y>.3?.4:1,jolt>.2?1.3:0,k),browUp:.4*y,fx}},
/* ---------- losing ---------- */
timber(t){                                         // stiff as a board, and over he goes
  const T0=.62,T1=1.12,te=1-sm(T0-.05,T0+.1,t),f=S((t-T0)/(T1-T0)),fall=pow(f,2.3),b=t>T1?.13*exp(-(t-T1)*6)*abs(sin((t-T1)*11)):0,k=sm(T0,T1,t),l=sm(1.5,1.8,t),tw=l*max(0,sin(t*9))*(fr(t*.45)<.45?1:0);
  return{low:1,spin:.92*sm(0,.4,t),tip:-(PI/2)*fall+b+te*.07*sin(t*13),up:.21*fall,mv:[.80*k,0],P:{py:.875,lean:0,R:mix([-.55-.1*sin(t*15),1.3+.25*sin(t*17),.1],[-.30,.86,.02],max(k,1-te)),L:mix([.55+.1*cos(t*16),1.3-.25*sin(t*17),.1],[.30,.86,.02],max(k,1-te)),rd:[-.12,-.98,.08],open:1,fR:[-.12,0,0],fL:[.12,0,l*.42+.05*tw],fpL:.5*tw,hp:0},mood:'oh',eyes:t<T1?1.35:.18,brow:-.7,turnfx:1,fx:[...dust(t-T1,0,-.85,1.5,14),...(t>T1+.15?stars(t,0,.42,-1.72):[])]}},
flop(t){                                           // face first, then pounds the court
  const T0=.55,T1=.98,f=S((t-T0)/(T1-T0)),fall=pow(f,2.2),b=t>T1?.10*exp(-(t-T1)*7)*abs(sin((t-T1)*12)):0,k=sm(T0,T1,t),kn=sm(0,.5,t)*(1-k),p=t>T1+.35?1:0,q=t*13,h=p*max(0,sin(q)),h2=p*max(0,-sin(q));
  return{low:1,spin:-.92*sm(0,.4,t),tip:(PI/2)*fall-b,up:.24*fall,mv:[.80*k,0],P:{py:.86-.07*kn*abs(sin(t*18)),lean:.05,hyaw:.12*kn*sin(t*18),R:mix([-.42,1.05,.2],[-.44,1.52,.22-.30*h],k),L:mix([.42,1.05,.2],[.44,1.52,.22-.30*h2],k),rd:nm(mix([-.1,-.9,.3],[-.2,.98,.02],k)),rn:[0,0,1],open:0,fR:[-.13,h2*.34,-.36*h2],fL:[.13,h*.34,-.36*h],fpR:.6*h2||undefined,fpL:.6*h||undefined,hp:-.18*k,hy:.5*k},mood:'oh',eyes:t<T1?1.35:.3,brow:-.8,turnfx:1,fx:[...dust(t-T1,0,.85,1.4,13),...(p?dust(fr(q/TAU)*.6,-.5,1.55,.5,5):[])]}},
sulk(t){                                           // sits down hard, folds his arms and won't look at anyone
  const k=sm(.08,.42,t),b=.10*exp(-max(0,t-.42)*8)*abs(sin((t-.42)*13))*(t>.42?1:0),c=sm(.55,.85,t),pk=sm(2.5,2.75,t%5)*(1-sm(3.5,3.7,t%5)),tr=sm(.95,1.25,t),ft=max(0,sin(t*11))*tr;
  return{low:.85,P:{py:lerp(.84,.045,k)+b,lean:lerp(.1,-.03,k),tw:-.35*tr*(1-pk),hy:lerp(-.85*tr,.15*tr,pk),hp:-.10*tr,R:mix([-.40,1.0,.22],[.13,.44,.31],c).map((v,i)=>i===1?v-(1-c)*.55*k:v),L:mix([.40,1.0,.22],[-.13,.38,.34],c).map((v,i)=>i===1?v-(1-c)*.55*k:v),open:0,fR:mix([-.15,0,0],[-.20,0,.80],k),fL:mix([.15,0,0],[.20,0,.80],k),fpR:-1.15*k||undefined,fpL:(-1.15-.35*ft)*k||undefined,hyaw:0},rk:k>.3?{p:[-.62,.04,-.12],d:nm([-.35,0,1]),n:[0,1,0]}:null,mood:'sad',brow:1,eyes:pk>.4?1:.7,gazeX:-.3*pk,fx:dust(t-.42,0,0,1.0,11)}},
scold(t){                                          // it was the racket's fault. Then he says sorry to it
  const u=t%6,sh=sm(2.1,2.3,u)*(1-sm(2.9,3.1,u)),hg=sm(3.3,3.8,u)*(1-sm(5.6,6,u)),w=sin(t*13);
  return{spin:-.45*(1-hg),P:{py:.83,lean:lerp(.16,-.03,hg),roll:.09*hg*sin(t*2.6),tw:.12,hp:.05,hy:lerp(.0,-.12,hg),R:mix([-.13+.05*sh*w,1.12+.10*sh*sin(t*31),.46+.06*sh*w],[-.02,.98,.28],hg),rd:nm(mix([.10+.10*sh*w,1,-.02],[-.10,1,-.02],hg)),rn:[.1,0,-1],L:mix([.27+.07*w*(1-sh),1.40,.46],[-.06,1.26,.40],hg),open:0,...FEET,fL:[.2,.06*max(0,sin(t*13))*(1-hg),.05]},mood:hg>.5?'sad':fr(t*3)<.5?'oh':'grit',brow:lerp(1,-.9,hg),eyes:lerp(.85,.2,hg),fx:hg>.6?[['heart',.05,2.35+.25*fr(t*.6),.2,.13*(1-fr(t*.6)),'#ff7a9a',0]]:[]}},
cry(t){                                            // a proper cartoon fountain
  const k=sm(0,.4,t),s=sin(t*15),fx=[];if(t>.3)for(let i=0;i<22;i++){const a=fr(t*1.35+i/22),sd=i%2?1:-1;if(t-.3<a/1.35)continue;fx.push(['ball',sd*(.09+.95*a+.04*sin(i*5)),1.78+LIFT+1.15*a-3.1*a*a,.22+.28*a,.055+.03*sin(i*4),i%3?'#7fd2ff':'#c8efff',0])}
  const r=min(1.05,max(0,t-.8)*.32);if(r>.02)fx.push(['pool',0,.012,.2,r,'#79cdf7',0]);
  return{P:{py:.80+.012*s,lean:-.10*k,tw:.06*s,roll:.05*sin(t*7),hp:-.34*k,R:[-.40,.86+.05*s,.16],L:[.40,.86-.05*s,.16],rd:nm([-.35,-.85,.3]),open:0,...FEET,fR:[-.22,.05*max(0,sin(t*9)),.0],fL:[.22,.05*max(0,-sin(t*9)),.0]},mood:'oh',eyes:.12,brow:-1,browUp:.4,fx}},
detective(t){                                      // the ball was in, and he can prove it
  const u=t%5.6,k=sm(.05,.45,u)*(1-sm(3.1,3.5,u)),h=sm(3.45,3.75,u)*(1-sm(5.3,5.6,u)),x=sin(u*2.6)*k;
  return{low:.55*k,mv:[.28*x,.12*k],P:{py:lerp(.85,.38,k),lean:lerp(.0,.86,k),tw:.25*x,hp:lerp(-.05,.42,k),hy:.25*x,roll:.10*h,R:mix(mix([-.36,.92,.12],[-.10+.12*x,.66,.62],k),[-.62,1.14,.30],h),rd:nm(mix(mix([-.3,-.9,.3],[.12,-.30,.9],k),[-.7,.5,.4],h)),rn:mix([.2,0,1],[0,.95,.3],k),L:mix(mix([.32,.92,.12],[.26,.52,.42],k),[.62,1.14,.30],h),open:1,flat:0,fR:mix([-.18,0,0],[-.22,0,-.42],k),fL:mix([.18,0,0],[.24,0,.26],k),fpR:1.25*k||undefined},mood:h>.4?'oh':'set',eyes:h>.4?1.25:k>.5?1.3:1,brow:lerp(.8,-.9,h),browUp:h}},
toe(t){                                            // kicks the court. The court wins
  const w=sm(0,.22,t),kc=sm(.24,.36,t),o=sm(.46,.72,t),q=(t-.5)*8.2,h=t>.55?abs(sin(q)):0,yw=t>.55?(t-.55)*1.15:0,dr=S((t-.42)/.35);
  return{mv:t>.5?[.28*sin((t-.5)*2.3),.12*sin((t-.5)*3.1)]:[0,0],spin:yw,hop:h*.62,P:{py:.80,lean:lerp(.05,.30,o)-.1*w*(1-kc),roll:.12*o*sin(q*.5),tw:.1,hp:-.1,R:mix([-.42,1.05,.1],[-.08,.80,.44],o),L:mix([.42,1.05,.1],[.10,.80,.44],o),rd:[-.4,-.6,.5],open:0,fR:mix(mix([-.15,0,0],[-.15,.16,-.36],w),mix([-.13,.05,.46],[-.02,.56,.40],o),kc),fL:[.10,0,.0],fpR:o>.5?-.25:w*(1-kc)*.7||.01},
    rk:t>.42?{p:[-.45-.3*dr,lerp(1.05+LIFT,.04,dr*dr),.1+.15*dr],d:nm(mix([-.4,-.6,.5],[-.5,0,.8],dr)),n:[0,1,.01]}:null,mood:o>.3?'oh':'grit',brow:lerp(1,-.9,o),eyes:o>.3?1.35:.9,turnfx:1,fx:[...pops(t-.36,-.13,.2,.75,9,'#ff6a45'),...(o>.5?[['star',-.02,.98+LIFT*.5,.62,.07+.03*sin(t*14),'#ff6a45',t*4]]:[])]}},
hide(t){                                           // if he can't see you, you can't see him
  const u=t%3.6,l=sm(.9,1.1,u)*(1-sm(1.6,1.75,u)),r=sm(2.2,2.4,u)*(1-sm(3.1,3.25,u)),s=r-l,k=sm(0,.3,t),tr=.008*sin(t*34);
  return{P:{py:.76-.05*k,px:.10*s,lean:.10*k,roll:-.20*s,hy:.0,hp:.0,R:[-.03+tr,1.06+.02*k,.44],rd:[.03,1,-.02],rn:[0,0,1],L:[.03+tr,.98,.44],open:0,fR:[-.13,0,0],fL:[.13,0,0],hyaw:.05*s},rs:1.3,mood:l+r>.4?'oh':'sad',eyes:1.3,brow:-1,browUp:.5}},
raincloud(t){                                      // his own private weather
  const a=t*.85,q=t*5.5,k=sm(0,.5,t),fx=[],cy=2.62+.03*sin(t*2);for(const[x,y,z,r,c]of[[-.34,0,0,.21,'#8e9bb3'],[-.10,.08,.04,.27,'#a7b3c8'],[.18,.06,-.02,.25,'#98a5bc'],[.40,-.01,.02,.19,'#8794ad'],[.03,-.06,.10,.22,'#7f8ca6']])fx.push(['ball',x,cy+y+(1-k)*.8,z,r*k,c,0]);
  if(t>.5)for(let i=0;i<16;i++){const s=fr(t*1.5+i*.618);fx.push(['drop',-.40+.82*fr(i*.381),lerp(cy-.12,.02,s),-.10+.28*fr(i*.77),.05,'#9fdcff',0])}
  if(t>1&&fr(t/2.6)<.07)fx.push(['zap',.12,cy-.42,.12,.36,'#ffe94a',0]);
  return{mv:[.42*sin(a),.28*(cos(a)-1)],spin:(PI/2+a-PI/2*(1-k))*.0+.75*sin(a+1.1)*k,P:{py:.76,lean:.50*k,hp:.32*k,tw:.08*sin(q),R:[-.32,.72,-.02],rd:nm([-.12,-.62,-.75]),L:[.30,.72,.10+.06*sin(q)],open:1,...walk(q,.15,.07)},mood:'sad',brow:-1,eyes:.6,fx}},
smash(t){                                          // the rare one. The racket doesn't make it
  const H=[.92,1.42,1.92],up=x=>sm(x-.42,x-.16,t),dn=x=>sm(x-.10,x,t),A=[-.05,2.02,-.06],D=[-.05,.42,.64];let k=0;for(const h of H)k=t<h-.42?k:lerp(up(h),0,dn(h))||0;
  const low=t>H[0]-.1&&t<H[2]+.35?1-k:0,sl=t>H[2]+.25?1-sm(H[2]+.25,H[2]+.6,t):low,i=H.findIndex(h=>t<h),n=i<0?3:i,la=n?t-H[n-1]:9,look=sm(2.35,2.65,t),fix=sm(3.15,3.55,t),boing=t>3.72,hide=sm(4.55,4.9,t),tr=t<.5?.02*sin(t*55):0;
  const wob=(s,a,w=17,d=4)=>s>0?a*sin(s*w)*exp(-s*d):0,bend=n===0?0:n===1?.16+wob(la,.2):n===2?.62+wob(la,.25):boing?1.95+wob(t-3.72,1.0,19,3.2):lerp(2.0+wob(la,.5),.22,fix);
  let R=mix(mix([-.30+tr,1.10,.46],A,max(k,0)),D,sl*(1-k)),rd=nm(mix(mix([-.05,1,.06],[.0,.35,-1],k),[0,-.64,.78],sl*(1-k)));R=mix(R,[-.24,1.16,.50],look);rd=nm(mix(rd,[-.08,1,.04],look));R=mix(R,[-.16,.98,-.24],hide);rd=nm(mix(rd,[.35,.3,-.9],hide));
  const fx=[];for(const h of H)fx.push(...dust(t-h,0,1.0,h===H[2]?1.25:.8,h===H[2]?13:8));fx.push(...pops(t-H[2],0,.55,1.15,10));if(t>H[2])for(let j=0;j<7;j++){const s=t-H[2],a=j*2.4,y=.3+(2.6+.5*sin(j*3))*s-4.9*s*s;fx.push(['chip',cos(a)*(.4+1.0*min(s,.75)),max(.03,y),1.0+sin(a)*.8*min(s,.75),.055,j%2?'#ffffff':'#ffce3a',a+min(s,.8)*14])}
  const two=k>.4||sl>.5?1:0;
  return{bend,broke:n===3,shake:la<.16?(n===3?.16:.09)*(1-la/.16):0,low:.25*sl,P:{py:lerp(lerp(.82+.05*k,.60,sl),.84,look),lean:lerp(lerp(.12-.30*k,.98,sl*(1-k)),.02,look),tw:.0,hp:lerp(lerp(.0,-.15,k),.0,look),hy:look*(1-hide)*-.12+hide*(.45*sin((t-4.9)*2)*sm(4.9,5.1,t)),R,rd,rn:[0,0,1],L:mix(mix([.34,1.05,.24],[R[0]+.08,R[1]-.03,R[2]+.02],two),fix>.02&&!boing?mix([.20,1.30,.56],[-.10,1.86,.60],fix):hide>.05?mix([.34,1.0,.24],[.14,.94,-.24],hide):[.36,1.0,.26],look),open:look>.5?1:0,two:0,el:.3*k,fR:[-.27,0,0],fL:[.27,.16*k*(1-look),.05],roll:.05*look*sin(t*2)},
    mood:hide>.4?'joy':n<3&&t>.3?'grit':n<3?'set':'oh',brow:lerp(lerp(1,-.8,look),-.3,hide),browUp:look*.6,eyes:lerp(1,boing||look>.5?1.4:1.1,look)-hide*.35,fx}}
};
const pow=Math.pow,LIFT=.13;
export{B,LIFT,mix,fr,nm,pick,FEET,dust,stars,pops,walk,notes,TAU};
/* ---------- the opening photo shoot ---------- */
// each pose gives both players and says who has the cup. y is Chip, o is Lobbo
const back=(sd)=>({p:[sd*.24,1.66+LIFT,-.17],d:nm([-sd*.42,-.9,-.04]),n:[0,.1,1]}),br=(t,k=1)=>.007*k*sin(t*2.1);
export const SHOOT=[
 t=>({cup:{floor:[.02,0,10.9],turn:t*.35},                        // back to back, arms folded, shades on
  y:{mv:[.36,0],spin:-1.02,shades:1,P:{py:.86+br(t),lean:-.07,hy:.80,hp:-.10,tw:.10,R:[.11,1.13+br(t,2),.27],rd:nm([-.20,1,-.02]),rn:[.3,0,1],L:[-.13,1.05+br(t,2),.31],open:0,fR:[-.15,0,-.04],fL:[.15,0,.12]},mood:'smile',brow:-.1,browUp:.35},
  o:{mv:[-.36,.30],spin:1.0,shades:1,P:{py:.86+br(t+1),lean:-.08,hy:-.78,hp:-.10,tw:-.10,R:[.13,1.07+br(t+1,2),.36],rd:nm([-.30,1,.02]),rn:[-.3,0,1],L:[-.15,1.15+br(t+1,2),.33],open:0,fR:[-.18,0,.10],fL:[.18,0,-.04]},mood:'smile',brow:.4}}),
 t=>({cup:{on:'y',p:[0,2.03+LIFT+br(t,2),.10],turn:.25*sin(t*.8)},          // Chip holds it up. Lobbo presents him, not very happily
  y:{mv:[.10,.12],rk:back(1),P:{py:.88+.012*sin(t*3),lean:-.10,hp:-.22,hy:.05,R:[-.19,1.97+br(t,2),.10],L:[.19,1.97+br(t,2),.10],open:1,fR:[-.24,0,0],fL:[.24,0,.05]},mood:'joy',browUp:.4,brow:-.2},
  o:{mv:[-.14,.05],spin:-.45,P:{py:.41,lean:.02,hy:.35,hp:-.05,tw:-.1,R:[-.74,1.02+br(t,3),.16],rd:nm([-.8,.75,.1]),L:[.50,.52,.40],open:1,fR:[-.22,0,-.42],fL:[.24,0,.26],fpR:1.25,hyaw:0},mood:'grit',brow:.5,browUp:.2,gazeX:.2}}),
 t=>({cup:{floor:[.02,0,10.9],turn:-t*.35},                       // racket across the shoulders, and the muscles
  y:{mv:[.04,0],spin:.10,rk:{p:[-.62,1.60+LIFT,-.09],d:[1,.02,0],n:[0,.2,1]},P:{py:.86+br(t),px:.07,roll:-.09,lean:-.06,hy:-.28,hp:-.14,R:[-.56,1.60,-.05],L:[.56,1.62,-.05],el:.35,open:0,fR:[-.14,0,0],fL:[.24,0,.16],hyaw:.12},mood:'smile',brow:-.2,browUp:.5,eyes:.85},
  o:{mv:[0,.1],shades:1,P:{py:.85+br(t),lean:.0,tw:.10*sin(t*1.6),hp:-.06,hy:-.2,R:[-.50,1.60+.03*sin(t*5),.08],L:[.50,1.60+.03*sin(t*5+1),.08],rd:nm([-.15,1,-.2]),el:.9,open:0,fR:[-.27,0,0],fL:[.27,0,.05]},mood:'joy'}}),
 t=>({cup:{on:'o',p:[.02,.74+LIFT,.42],turn:.12*sin(t*2),tilt:.10*sin(t*2.2)},     // Lobbo and the cup would like some privacy
  o:{mv:[-.02,.18],spin:-.12,rk:back(-1),P:{py:.84,lean:-.02,hp:.30,hy:-.06,roll:.07*sin(t*2.2),R:[-.23,.98,.40],L:[.23,.98,.40],open:1,fR:[-.2,0,0],fL:[.2,0,.04]},mood:'smile',eyes:.02,brow:-.6,browUp:.3,fx:Array.from({length:3},(_,i)=>{const s=fr(t*.42+i/3);return['heart',(i-1)*.42+.07*sin(s*8+i),2.0+.95*s,.35,.12*sm(0,.2,s)*(1-sm(.75,1,s)),'#ff4f78',.3*sin(s*7)]})},
  y:{mv:[-.02,0],spin:.22,P:{py:.85+br(t),px:-.06,roll:.11,lean:.03,tw:.1,hy:.0,hp:-.02,R:[-.50,.93,.18],rd:nm([.02,-1,.02]),rn:[.3,0,1],L:[.31,.93,.14],open:0,fR:[-.17,0,0],fL:[-.33,0,.17],fpL:.95},mood:'smile',brow:-.5,browUp:.8,gazeX:.3,tilt:-.10}}),
 t=>({cup:{floor:[.02,0,10.9],turn:t*.35},                        // the look through the strings, and the big point
  y:{mv:[.02,.05],spin:.16,rs:1.18,P:{py:.85+br(t),lean:.05,roll:.05,tw:.16,hy:-.10,hp:.0,R:[-.10,1.10+br(t,2),.46],rd:nm([.12,1,-.05]),rn:[.1,0,1],L:[.32,.94,.12],open:0,fR:[-.16,0,-.05],fL:[.22,0,.14]},tilt:.12,mood:'set',brow:-.3,browUp:.6,eyes:.8},
  o:{mv:[-.02,.12],spin:-.12,shades:1,P:{py:.82+br(t),lean:.10,tw:.42,hy:-.34,hp:-.05,R:[-.24,1.42+br(t,2),.60],rd:nm([.10,.36,.93]),rn:[0,.95,-.35],L:[.40,.96,-.06],open:0,fR:[-.24,0,.16],fL:[.28,0,-.10]},mood:'joy',brow:.3}}),
 t=>({cup:{on:'y',p:[.02,.84+LIFT+br(t,2),.46],turn:.25*sin(t*.8)},          // the same, with the cup held out in front
  y:{mv:[.10,.12],rk:back(1),P:{py:.88+.012*sin(t*3),lean:-.08,hp:-.12,hy:-.10,R:[-.23,1.09+br(t,2),.44],L:[.27,1.09+br(t,2),.44],open:1,fR:[-.24,0,0],fL:[.24,0,.05]},mood:'joy',browUp:.4,brow:-.2},
  o:{mv:[-.14,.05],spin:-.45,P:{py:.41,lean:.02,hy:.35,hp:-.05,tw:-.1,R:[-.74,1.02+br(t,3),.16],rd:nm([-.8,.75,.1]),L:[.50,.52,.40],open:1,fR:[-.22,0,-.42],fL:[.24,0,.26],fpR:1.25,hyaw:0},mood:'grit',brow:.5,browUp:.2,gazeX:.2}})];
function notes(t){const o=[];for(let i=0;i<3;i++){const s=fr(t*.55+i/3);if(t*.55<1&&t*.55+i/3-1<0&&s>t*.55)continue;const sd=i%2?1:-1;o.push(['note',sd*(.62+.16*sin(s*7+i)),1.7+1.0*s,.1,.13*sm(0,.15,s)*(1-sm(.75,1,s)),['#ffe04a','#ff7a9a','#7fe3ff'][i],.25*sin(s*9+i)])}return o}
// how each one is used. cues are sounds, len is how long it's worth watching, still ones stay put for the final picture
export const META={
 guitar:{win:1,tune:'rock',len:3.6,still:1},disco:{win:1,tune:'funk',len:3.4,still:1},robot:{win:1,tune:'robot',len:3.0,still:1},chicken:{win:1,tune:'cluck',len:3.2,still:1},pony:{win:1,tune:'gallop',len:3.4},toss:{win:1,len:2.7,still:1,cues:[[.36,'whoosh'],[1.35,'tada']]},bow:{win:1,len:3.4,still:1,cues:[[1.9,'kiss'],[2.85,'kiss'],[3.8,'kiss']]},plane:{win:1,tune:'plane',len:3.4},sprinkler:{win:1,tune:'tick',len:2.9,still:1},twist:{win:1,tune:'funk',len:3.0,still:1},hula:{win:1,tune:'hula',len:3.2,still:1},glide:{win:1,tune:'funk',len:3.0},nap:{win:1,len:3.6,still:1,cues:[[.25,'yawn'],[2.0,'snore'],[3.4,'snore']]},
 timber:{win:0,low:1,len:2.6,flat:1,cues:[[.05,'uhoh'],[.62,'fall'],[1.12,'thud']]},flop:{win:0,low:1,len:2.6,flat:1,cues:[[.05,'uhoh'],[.98,'thud'],[1.45,'tap'],[1.7,'tap'],[1.94,'tap'],[2.18,'tap']]},sulk:{win:0,len:2.7,flat:1,still:1,cues:[[.42,'thud'],[.95,'hmph']]},scold:{win:0,len:3.0,still:1,cues:[[.2,'grumble'],[.9,'grumble'],[1.6,'grumble']]},cry:{win:0,len:3.0,still:1,cues:[[.3,'waah'],[1.5,'waah'],[2.7,'waah']]},detective:{win:0,len:3.2,flat:1,cues:[[.6,'hmm'],[2.0,'hmm'],[3.6,'huh']]},toe:{win:0,len:2.9,cues:[[.36,'bonk'],[.62,'yelp'],[1.5,'yelp']]},hide:{win:0,len:3.2,still:1,cues:[[1.0,'peek'],[2.3,'peek']]},raincloud:{win:0,len:3.2,still:1,cues:[[.6,'rain'],[2.6,'zap']]},
 smash:{win:0,rare:1,len:5.4,cues:[[.92,'crack'],[1.42,'crack'],[1.92,'smash'],[3.72,'boing'],[4.95,'whistle']]}};
