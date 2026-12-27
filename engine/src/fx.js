// little cartoon shapes that float around a player: dust, stars, hearts, tears, notes
import * as T from 'three';
const flat=pts=>{const s=new T.Shape;pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return new T.ShapeGeometry(s)};
const star=()=>flat(Array.from({length:10},(_,i)=>{const r=i%2?.45:1,a=i*Math.PI/5+Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r]}));
const heart=()=>{const s=new T.Shape;s.moveTo(0,-1);s.bezierCurveTo(-1.5,.1,-1,1.1,-.45,1);s.bezierCurveTo(-.15,.95,0,.7,0,.5);s.bezierCurveTo(0,.7,.15,.95,.45,1);s.bezierCurveTo(1,1.1,1.5,.1,0,-1);return new T.ShapeGeometry(s,8)};
const zed=()=>flat([[-.8,1],[.8,1],[.8,.6],[-.15,-.6],[.8,-.6],[.8,-1],[-.8,-1],[-.8,-.6],[.15,.6],[-.8,.6]]);
const zap=()=>flat([[.1,1],[-.45,.0],[-.05,.05],[-.25,-1],[.5,.2],[.1,.15],[.45,1]]);
const note=()=>{const s=new T.Shape;s.absellipse(-.3,-.75,.42,.3,0,6.2832,false,.35);const q=new T.Shape;q.moveTo(-.02,-.7);q.lineTo(.12,-.7);q.lineTo(.12,.55);q.quadraticCurveTo(.75,.35,.6,-.2);q.quadraticCurveTo(.95,.55,.12,1);q.lineTo(-.02,1);q.closePath();return new T.ShapeGeometry([s,q],8)};
const KIND={ball:[()=>new T.IcosahedronGeometry(1,2),130,1],glow:[()=>new T.IcosahedronGeometry(1,2),80],smoke:[()=>new T.IcosahedronGeometry(1,2),44,0,.2],cube:[()=>new T.BoxGeometry(1,1,1),70,1],coin:[()=>new T.CylinderGeometry(1,1,.22,16),40,1],star:[star,40],heart:[heart,16],zed:[zed,6],zap:[zap,12],note:[note,12],chip:[()=>new T.BoxGeometry(1.5,.45,.45),40,1],drop:[()=>new T.CapsuleGeometry(.22,1.1,3,6),36],pool:[()=>new T.CircleGeometry(1,28).rotateX(-Math.PI/2),5]};
export class FX{
  constructor(scene){this.m={};this.n={};this.o=new T.Object3D;this.c=new T.Color;for(const k in KIND){const[g,n,lit,see]=KIND[k],mat=lit?new T.MeshStandardMaterial({roughness:.85}):new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false,...(see?{transparent:true,opacity:see,depthWrite:false}:{})});const x=new T.InstancedMesh(g(),mat,n);x.frustumCulled=false;x.setColorAt(0,this.c);x.count=1;this.o.scale.setScalar(0);this.o.updateMatrix();x.setMatrixAt(0,this.o.matrix);if(k==='pool')x.renderOrder=1;this.m[k]=x;scene.add(x)}}
  begin(){for(const k in this.m){this.n[k]=0;this.m[k].visible=false}}
  // l uses the player's own directions. bx, bz is where he stands, s how big he is
  add(l,bx,bz,yaw,s,cam){const c=Math.cos(yaw),n=Math.sin(yaw),o=this.o;for(const[k,x,y,z,r,col,a]of l){const m=this.m[k],i=this.n[k];if(!m||i>=KIND[k][1]||!(r>.002))continue;o.position.set(bx+(x*c+z*n)*s,y*s,bz+(-x*n+z*c)*s);
      if(k==='pool'||k==='ball'||k==='drop'||k==='glow'||k==='smoke')o.rotation.set(0,0,0);else if(k==='chip'||k==='cube'||k==='coin')o.rotation.set(a,a*.7,a*1.3);else{o.quaternion.copy(cam.quaternion);o.rotateZ(a||0)}
      if(k==='pool')o.scale.set(r*s,1,r*s*.7);else o.scale.setScalar(r*s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,this.c.set(col));this.n[k]=i+1}}
  end(){for(const k in this.m){const m=this.m[k];m.count=this.n[k];m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}
}
