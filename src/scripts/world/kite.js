// LYKYOU's kite (spec §51.3, step 3): rises with the run, dances in the wind and, with a gust, lifts him off the ground.
import * as T from 'three'
import {Sketch,propMat,edgeMat} from './paint.js'
const V=(...a)=>new T.Vector3(...a), P=Math.PI
export function kite(u,scene,calm){
  const d=new Sketch(),A=[0,.60],B=[.42,.10],C=[0,-.58],D=[-.42,.10],O=[0,.10],o=(col)=>({col,edge:.012,wobble:.004})
  d.shape([O,B,A],.02,o('#7cc4ee')).shape([O,A,D],.02,o('#ffcb45')).shape([O,D,C],.02,o('#f28b95')).shape([O,C,B],.02,o('#fffdf6'))
  const cu=[];for(let i=0;i<20;i++){const a=i/20*2*P;cu.push([.105*Math.sin(a)**3,.11+.105*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16])}d.shape(cu.reverse(),.045,{pos:[0,0,-.01],col:'#e8707a',edge:.007,wobble:0})
  const g=d.geo(),a=propMat(u),b=edgeMat(u),m=new T.Mesh(g,a);m.castShadow=true;m.add(new T.Mesh(g,b));scene.add(m)
  // a thin ribbon always facing the viewer: used for the string and the tail
  const ribbon=(n,wide,col)=>{const G=new T.BufferGeometry(),p=new Float32Array(n*6),I=[];for(let i=0;i<n-1;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}G.setAttribute('position',new T.BufferAttribute(p,3));G.setIndex(I);const q=new T.Mesh(G,new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));q.frustumCulled=false;scene.add(q);const tan=V(),side=V(),base=new T.Color(col)
    return{m:q,step(L,cam){q.material.color.copy(base).multiply(u.uTint.value);for(let i=0;i<n;i++){tan.copy(L[Math.min(n-1,i+1)]).sub(L[Math.max(0,i-1)]);side.copy(cam).sub(L[i]);const l=side.length();side.cross(tan).normalize().multiplyScalar(wide*Math.max(1,l/7));p.set([L[i].x+side.x,L[i].y+side.y,L[i].z+side.z,L[i].x-side.x,L[i].y-side.y,L[i].z-side.z],i*6)}G.attributes.position.needsUpdate=true}}}
  const F=Array.from({length:18},()=>V()),K=Array.from({length:13},()=>V()),string=ribbon(18,.0055,'#5d4a60'),tail=ribbon(13,.017,'#e8707a')
  const fi=new Sketch();for(const s of[-1,1])fi.shape([[0,0],[s*.09,.05],[s*.09,-.05]],.012,{col:'#ffcb45',edge:.006,wobble:0});const gf=fi.geo(),bows=[3,6,9,12].map(()=>{const q=new T.Mesh(gf,a);q.add(new T.Mesh(gf,b));scene.add(q);return q})
  const p=m.position,meta=V(),q=V(),w=V();let s=0,live=false;m.rotation.order='YXZ'
  const all=[m,string.m,tail.m,...bows];all.forEach(x=>x.visible=false)
  return {p,get live(){return live},
    grabIt(hand){if(!live){p.copy(hand);K.forEach(k=>k.copy(hand))}live=true},release(){live=false},
    // hand: where he holds the string; W: wind direction; far and high: how much string he let out
    step(dt,t,hand,cam,W,farAway,high,strength=1){s+=((live?1:0)-s)*(1-Math.exp(-dt*(live?6:7)));const yes=s>.02;all.forEach(x=>x.visible=yes);if(!yes)return
      const c=calm?.25:1,o=Math.min(1,high/2)*c;meta.set(hand.x+W.x*farAway-W.z*.55*o*Math.sin(t*.9),hand.y+high+.24*o*Math.sin(t*1.7+1)*strength,hand.z+W.z*farAway+W.x*.55*o*Math.sin(t*.9));p.lerp(meta,1-Math.exp(-dt*3.2))
      m.scale.setScalar(Math.max(.001,s));m.rotation.y=Math.atan2(cam.x-p.x,cam.z-p.z)*1+.25*Math.sin(t*1.1)*c;m.rotation.x=-.28;m.rotation.z=(.16*Math.sin(t*2.1)+.10*Math.sin(t*5.3)*strength)*c
      m.updateMatrixWorld();q.set(0,.1,0).applyMatrix4(m.matrixWorld);for(let i=0;i<18;i++){const k=i/17;F[i].lerpVectors(hand,q,k);F[i].y-=Math.sin(k*P)*.16*(1.4-Math.min(1,strength*.8))*Math.min(1,farAway/2)}string.step(F,cam)
      K[0].set(0,-.57,0).applyMatrix4(m.matrixWorld);for(let i=1;i<13;i++){const k=K[i];k.x+=W.x*dt*1.1*strength;k.z+=W.z*dt*1.1*strength;k.y-=dt*.9;k.x+=-W.z*Math.sin(t*5-i*.7)*dt*.5*c;k.z+=W.x*Math.sin(t*5-i*.7)*dt*.5*c;w.copy(k).sub(K[i-1]);const l=w.length()||1;k.copy(K[i-1]).addScaledVector(w,.105*s/l)}tail.step(K,cam)
      bows.forEach((x,i)=>{const n=[3,6,9,12][i];x.position.copy(K[n]);x.rotation.set(0,m.rotation.y,.4*Math.sin(t*4-i));x.scale.setScalar(Math.max(.001,s))})}}
}
