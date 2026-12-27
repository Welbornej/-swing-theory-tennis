// squeezes a character file for the web: node tools/pack.mjs in.json out.bin
import fs from'fs';import zlib from'zlib';import{createRequire}from'module';import{walk,guess}from'../engine/src/squeeze.js';
const{MeshoptEncoder:M}=await import(process.env.MESHOPT||'meshoptimizer');await M.ready;
const[,,src,dst]=process.argv,J=JSON.parse(fs.readFileSync(src)),B=zlib.inflateSync(Buffer.from(J.bin,'base64')),raw=B.buffer.slice(B.byteOffset,B.byteOffset+B.length),C={h:Int16Array,H:Uint16Array,i:Uint32Array,b:Int8Array,B:Uint8Array},rd=x=>new C[x[2]](raw,x[0],x[1]);
const FINE=+(process.env.FINE||6e-5),lanes={},lane=k=>lanes[k]??=[],size={};
const zz=v=>v>=0?v*2:-v*2-1;
function put(kind,A,near,n,k,hows=[0,1,2],wide=true){           // tries each way of guessing and keeps the smallest
  let best=null;for(const how of hows){const lo=Buffer.alloc(n*k),hi=Buffer.alloc(n*k);let ok=true;for(let j=0;j<k;j++)for(let v=0;v<n;v++){let r=A[v*k+j]-guess(A,near,v,k,j,how);if(!wide)r=r<<24>>24;const z=zz(r);if(z>65535)ok=false;lo[j*n+v]=z&255;hi[j*n+v]=z>>8}
    if(!ok)throw Error('too wide '+kind);const s=zlib.deflateSync(lo,{level:9}).length+(wide?zlib.deflateSync(hi,{level:9}).length:0);if(!best||s<best.s)best={s,how,lo,hi}}
  lane(kind).push(best.lo);if(wide)lane(kind+'+').push(best.hi);size[kind]=(size[kind]||0)+best.s;return best.how}
function encode(I,n){                                          // the mirror image of walk()
  const nt=I.length/3,code=[],far=[],E=new Int32Array(48),F=new Int32Array(16).fill(-1);let e=0,f=0,nx=0,last=0;
  const putFar=v=>{let z=zz(v-last);last=v;do{far.push(z&127|(z>127?128:0));z>>>=7}while(z)},pushV=v=>{F[f++&15]=v},pushE=(a,b,o)=>{const i=(e++&15)*3;E[i]=a;E[i+1]=b;E[i+2]=o},
    corner=v=>{if(v===nx){nx++;pushV(v);return 0}for(let k=1;k<15;k++)if(F[f-k&15]===v)return k;putFar(v);pushV(v);return 15};
  for(let t=0;t<nt;t++){const T=[I[t*3],I[t*3+1],I[t*3+2]];let hit=-1,r=0;for(let h=0;h<15&&hit<0;h++){if(h>=e)break;const i=(e-1-h&15)*3;for(let q=0;q<3;q++)if(T[q]===E[i]&&T[(q+1)%3]===E[i+1]){hit=h;r=q;break}}
    if(hit>=0){const a=T[r],b=T[(r+1)%3],d=T[(r+2)%3];code.push(hit<<4|corner(d));pushE(d,b,a);pushE(a,d,b)}
    else{let q=T.indexOf(nx);if(q<0)q=0;const a=T[q],b=T[(q+1)%3],d=T[(q+2)%3],c0=corner(a),c1=corner(b),c2=corner(d);code.push(15<<4|c0,c1<<4|c2);pushE(b,a,d);pushE(d,b,a);pushE(a,d,b)}}
  return{code:Uint8Array.from(code),far:Uint8Array.from(far)}}
const oct=(x,y,z)=>{const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;if(z<0){const a=(1-Math.abs(y))*(x>=0?1:-1),b=(1-Math.abs(x))*(y>=0?1:-1);x=a;y=b}return[x,y]},NQ=+(process.env.NQ||255);
let tris=0,pts=0;
J.parts=J.parts.map(p=>{
  const I0=rd(p.idx),n0=p.pos[1]/3,L=p.lod.map(([o,c])=>{const q=I0.slice(o,o+c);return q});
  // near triangles next to each other, points in the order they first show up
  const opt=q=>{const c=Uint32Array.from(q),[map]=M.reorderMesh(c,true,true);const back=new Uint32Array(n0);for(let i=0;i<n0;i++)if(map[i]!==0xffffffff)back[map[i]]=i;return c.map(v=>back[v])};
  const same=p.lod[1][1]===p.lod[0][1]&&L[1].every((v,i)=>v===L[0][i]),A=opt(L[0]),Z=same?null:opt(L[1]),map=new Int32Array(n0).fill(-1),ord=[],S0={};
  // walk the first version in the order it's written, so a corner that's new is always the next one along
  const E1=[];{const all=Z?[...A,...Z]:[...A];for(const v of all)if(map[v]<0){map[v]=ord.length;ord.push(v)}}
  const ix=Uint32Array.from(Z?[...A,...Z]:A,v=>map[v]),n=ord.length,nt=ix.length/3;
  // a triangle may start on any corner, so points get numbered as the walk meets them
  let cur=ix,enc,w;for(let pass=0;pass<4;pass++){enc=encode(cur,n);w=walk(n,enc,nt);const fix=new Int32Array(n).fill(-1);let c=0;for(const v of w.I)if(fix[v]<0)fix[v]=c++;let ok=true;for(let i=0;i<n;i++)if(fix[i]!==i){ok=false;break}if(ok)break;const o2=[];fix.forEach((to,i)=>{o2[to]=ord[i]});ord.splice(0,n,...o2);cur=w.I.map(v=>fix[v])}
  enc=encode(cur,n);w=walk(n,enc,nt);
  {const key=T=>{const m=Math.min(...T),r=T.indexOf(m);return[T[r],T[(r+1)%3],T[(r+2)%3]].join()},s=I=>{const o=[];for(let t=0;t<I.length;t+=3)o.push(key([I[t],I[t+1],I[t+2]]));return o};const a=s(cur),b=s(w.I);for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error(p.name+' triangle '+i)}
  lane('code').push(Buffer.from(enc.code));lane('far').push(Buffer.from(enc.far));tris+=nt;pts+=n;
  const q={name:p.name,mat:p.mat,lod:same?[[0,p.lod[0][1]],[0,p.lod[0][1]]]:[[0,L[0].length],[L[0].length,L[1].length]],n,t:nt,c:enc.code.length,f:enc.far.length};if(p.parent)q.parent=p.parent;if(p.at)q.at=p.at;
  const pick=(x,k)=>{const a=rd(x),r=new Array(n*k);for(let i=0;i<n;i++)for(let j=0;j<k;j++)r[i*k+j]=a[ord[i]*k+j];return r},near=w.near;
  {const P=pick(p.pos,3),range=p.ps*32767,st=Math.max(p.ps,Math.min(FINE,range/3000));q.po=p.po;q.ps=st;q.pos=put('pos',Int32Array.from(P,v=>Math.round(v*p.ps/st)),near,n,3)}
  const no=(x)=>{const a=pick(x,3),r=new Int32Array(n*2);for(let i=0;i<n;i++){const[u,v]=oct(a[i*3],a[i*3+1],a[i*3+2]);r[i*2]=Math.round(u*NQ);r[i*2+1]=Math.round(v*NQ)}return r};
  q.nor=put('nor',no(p.nor),near,n,2);if(p.tan)q.tan=put('nor',no(p.tan),near,n,2);
  if(p.uv){q.uo=p.uo;q.ur=p.ur;q.uv=put('uv',Int32Array.from(pick(p.uv,2),v=>Math.round(v/16)),near,n,2)}
  if(p.col){const c=pick(p.col,3),flat=c.every(v=>v===255);if(!flat)q.col=put('col',Int32Array.from(c,v=>Math.round(v/2)),near,n,3)}
  if(p.si){const S=pick(p.si,4),W=pick(p.sw,4);for(let i=0;i<n*4;i++)if(!W[i])S[i]=0;q.si=put('si',Int32Array.from(S),near,n,4,[2],false);const W3=[];for(let i=0;i<n;i++)W3.push(W[i*4+1],W[i*4+2],W[i*4+3]);q.sw=put('sw',Int32Array.from(W3),near,n,3,[1,2],true)}
  for(const k of['morph','mnor'])if(p[k]){q[k]={};for(const e in p[k]){const x=p[k][e],a=pick(x,3),st=k==='morph'?Math.max(x[3],+(process.env.MS||5e-5)):Math.max(x[3],+(process.env.MN||.012));q[k][e]=[put(k,Int32Array.from(a,v=>Math.round(v*x[3]/st)),near,n,3),st]}}
  return q});
const names=Object.keys(lanes),bufs=names.map(k=>Buffer.concat(lanes[k]));J.lanes=names.map((k,i)=>[k,bufs[i].length]);J.nq=NQ;delete J.bin;
for(const k in J.tex)J.tex[k]=J.tex[k].replace('.jpg','.webp');
const head=Buffer.from(JSON.stringify(J,(k,v)=>typeof v==='number'?+v.toPrecision(7):v)),H=Buffer.alloc(4);H.writeUInt32LE(head.length);
const out=zlib.deflateSync(Buffer.concat([H,head,...bufs]),{level:9,memLevel:8});fs.writeFileSync(dst,out);
console.log(src.split('/').pop(),'KB',(fs.statSync(src).size/1024|0),'->',(out.length/1024|0),'triangles',tris,'points',pts,names.map((k,i)=>k+' '+(zlib.deflateSync(bufs[i],{level:9}).length/1024).toFixed(0)).join(', '));
