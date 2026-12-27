import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const S=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=S((v-a)/(b-a));return t*t*(3-2*t)},gs=(x,m,s)=>Math.exp(-((x-m)*(x-m))/(2*s*s));
export const C=h=>new T.Color(h),mixc=(a,b,t)=>C(a).lerp(C(b),t);
export const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// every mesh carries position, normal, uv and colour, so parts can be merged into one draw
export function paint(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3),p=g.attributes.position,q=typeof c==='function'?null:C(c);for(let i=0;i<n;i++){const k=q||c(p.getX(i),p.getY(i),p.getZ(i),i);a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
export function flatUV(g,u=.002,v=.002){const n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=u;a[i*2+1]=v}g.setAttribute('uv',new T.BufferAttribute(a,2));return g}
export const put=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),typeof s==='number'?new T.Vector3(s,s,s):new T.Vector3(...s));g.applyMatrix4(m);return g};
const mend=g=>{const N=g.attributes.normal;if(N)for(let i=0;i<N.count;i++){const l=Math.hypot(N.getX(i),N.getY(i),N.getZ(i));if(!(l>1e-3))N.setXYZ(i,0,1,0)}return g};
export const join=l=>{l=l.map(g=>{mend(g);if(g.index)g=g;else{const n=g.attributes.position.count,ix=[];for(let i=0;i<n;i++)ix.push(i);g.setIndex(ix)}for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)flatUV(g);return g});return mergeGeometries(l)};
export const ball=(r,c,w=16,h=12)=>flatUV(paint(new T.SphereGeometry(r,w,h),c));
export const cap=(r,l,c,s=10)=>flatUV(paint(new T.CapsuleGeometry(r,l,5,s),c));
// smooth body shape from a stack of oval rings [y, rx, rz, x, z, power, colour]
export function loft(keys,seg=20,sub=4,uv=false){
  const R=[],cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  for(let i=0;i<keys.length-1;i++){const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];for(let j=0;j<sub;j++){const t=j/sub;R.push([0,1,2,3,4,5].map(k=>cr(a[k]??(k===5?2:0),b[k]??(k===5?2:0),c[k]??(k===5?2:0),d[k]??(k===5?2:0),t)).concat(b[6]))}}
  const L=keys.at(-1);R.push([L[0],L[1],L[2],L[3]||0,L[4]||0,L[5]||2,L[6]]);
  const P=[],U=[],K=[],I=[],n=seg+1;
  R.forEach((r,i)=>{const c=C(r[6]||'#fff');for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,co=Math.sin(a+Math.PI),si=Math.cos(a+Math.PI),e=2/r[5];P.push(r[3]+Math.sign(co)*Math.pow(Math.abs(co),e)*Math.max(r[1],.0001),r[0],r[4]+Math.sign(si)*Math.pow(Math.abs(si),e)*Math.max(r[2],.0001));U.push(uv?j/seg:.002,uv?i/(R.length-1):.002);K.push(c.r,c.g,c.b)}});
  for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const a=i*n+j,b=a+n;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let i=0;i<R.length;i++){const a=i*n,b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  return mend(g);
}
// soft rim light and a little warmth through the edges, which is most of what makes cartoon skin and cloth look soft
export const RIM={value:new T.Color('#bcd8ff').multiplyScalar(.34)},WARM={value:1};
export function soft(m,skin=.0){
  m.onBeforeCompile=s=>{s.uniforms.uRim=RIM;s.uniforms.uWarm=WARM;
    s.fragmentShader='uniform vec3 uRim;uniform float uWarm;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float nv=saturate(dot(normalize(normal),normalize(vViewPosition)));float f=pow(1.-nv,2.4);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;outgoingLight+=uRim*f*(.3+.7*saturate(dot(normal,up)*.6+.4))*(.35+diffuseColor.rgb);outgoingLight+=diffuseColor.rgb*vec3(.30,.085,.05)*${skin.toFixed(2)}*uWarm*(f*.8+.12);}
    if(!(dot(outgoingLight,vec3(1.))>=0.&&dot(outgoingLight,vec3(1.))<200.))outgoingLight=diffuseColor.rgb*.5;
    #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'soft'+skin;return m;
}
// when an iPhone takes the 3D view away it can wipe every drawn picture too. Each one remembers how it was drawn, so it can be drawn again
const DRAWN=new Set;
export function drawn(t,fn){const o={t:new WeakRef(t),fn};DRAWN.add(o);t.addEventListener('dispose',()=>DRAWN.delete(o));return t}
export function redraw(){for(const o of DRAWN){const t=o.t.deref();if(!t){DRAWN.delete(o);continue}const e=t.image;e.width=e.width;o.fn(e.getContext('2d'),e.width,e.height);t.needsUpdate=true}return DRAWN.size}
export function canvas(w,h,fn){const e=document.createElement('canvas');e.width=w;e.height=h;fn(e.getContext('2d'),w,h);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return drawn(t,fn)}
