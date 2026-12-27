/* The packed form of a character. tools/pack.mjs writes it and life.js reads it.
   Triangles are sorted so each one touches the last few, which leaves about a byte each. Every point is then guessed from the triangle next door,
   and only how wrong the guess was gets saved. This file holds the half that both sides need */
// walks the triangles. S.code: one byte each, edge in the high half and corner in the low half. S.far: corners that aren't nearby. near[v] says who v is guessed from
export function walk(n,S,nt){
  const I=new Uint32Array(nt*3),near=new Int32Array(n*3).fill(-1),E=new Int32Array(48),F=new Int32Array(16).fill(-1);let e=0,f=0,nx=0,c=0,x=0,last=0;
  const far=()=>{let v=0,s=0,b;do{b=S.far[x++];v|=(b&127)<<s;s+=7}while(b&128);v=v&1?-(v+1>>1):v>>1;return last+=v},pushV=v=>{F[f++&15]=v},pushE=(a,b,o)=>{const i=(e++&15)*3;E[i]=a;E[i+1]=b;E[i+2]=o},
    corner=(k,a,b,o)=>{let v;if(k===0){v=nx++;near[v*3]=a;near[v*3+1]=b;near[v*3+2]=o;pushV(v)}else if(k<15)v=F[f-k&15];else{v=far();pushV(v)}return v};
  for(let t=0;t<nt;t++){const q=S.code[c++],h=q>>4,k=q&15;let a,b,d;
    if(h<15){const i=(e-1-h&15)*3;a=E[i];b=E[i+1];d=corner(k,a,b,E[i+2]);pushE(d,b,a);pushE(a,d,b)}
    else{const q2=S.code[c++];a=corner(k,nx-1,-1,-1);b=corner(q2>>4,a,-1,-1);d=corner(q2&15,a,b,-1);pushE(b,a,d);pushE(d,b,a);pushE(a,d,b)}
    I[t*3]=a;I[t*3+1]=b;I[t*3+2]=d}
  return{I,near}}
// the guess for value j of point v. how 0: carry the slope on across the shared edge. 1: halfway along it. 2: same as next door
export const guess=(A,near,v,k,j,how)=>{const a=near[v*3];if(a<0)return 0;const b=near[v*3+1],c=near[v*3+2],x=A[a*k+j];if(how===2||b<0)return x;const y=A[b*k+j];return how===0&&c>=0?x+y-A[c*k+j]:x+y>>1};
export const unfold=(x,y,o,i)=>{const z=1-Math.abs(x)-Math.abs(y),t=Math.max(0,-z);x+=x>=0?-t:t;y+=y>=0?-t:t;const l=Math.hypot(x,y,z)||1;o[i]=x/l;o[i+1]=y/l;o[i+2]=z/l};
