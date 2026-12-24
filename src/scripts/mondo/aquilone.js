// L'aquilone di LYKYOU (spec §51.3, tappa 3): sale con la corsa, balla nel vento e, con una raffica, lo solleva da terra.
import * as T from 'three'
import {Disegno,matCose,matBordo} from './pittura.js'
const V=(...a)=>new T.Vector3(...a), P=Math.PI
export function aquilone(u,scena,calmo){
  const d=new Disegno(),A=[0,.60],B=[.42,.10],C=[0,-.58],D=[-.42,.10],O=[0,.10],o=(col)=>({col,bordo:.012,mosso:.004})
  d.forma([O,B,A],.02,o('#7cc4ee')).forma([O,A,D],.02,o('#ffcb45')).forma([O,D,C],.02,o('#f28b95')).forma([O,C,B],.02,o('#fffdf6'))
  const cu=[];for(let i=0;i<20;i++){const a=i/20*2*P;cu.push([.105*Math.sin(a)**3,.11+.105*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16])}d.forma(cu.reverse(),.045,{pos:[0,0,-.01],col:'#e8707a',bordo:.007,mosso:0})
  const g=d.geo(),a=matCose(u),b=matBordo(u),m=new T.Mesh(g,a);m.castShadow=true;m.add(new T.Mesh(g,b));scena.add(m)
  // un nastro sottile che guarda sempre chi osserva: serve per il filo e per la coda
  const nastro=(n,largo,col)=>{const G=new T.BufferGeometry(),p=new Float32Array(n*6),I=[];for(let i=0;i<n-1;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}G.setAttribute('position',new T.BufferAttribute(p,3));G.setIndex(I);const q=new T.Mesh(G,new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));q.frustumCulled=false;scena.add(q);const tan=V(),lato=V(),base=new T.Color(col)
    return{m:q,passo(L,cam){q.material.color.copy(base).multiply(u.uTinta.value);for(let i=0;i<n;i++){tan.copy(L[Math.min(n-1,i+1)]).sub(L[Math.max(0,i-1)]);lato.copy(cam).sub(L[i]);const l=lato.length();lato.cross(tan).normalize().multiplyScalar(largo*Math.max(1,l/7));p.set([L[i].x+lato.x,L[i].y+lato.y,L[i].z+lato.z,L[i].x-lato.x,L[i].y-lato.y,L[i].z-lato.z],i*6)}G.attributes.position.needsUpdate=true}}}
  const F=Array.from({length:18},()=>V()),K=Array.from({length:13},()=>V()),filo=nastro(18,.0055,'#5d4a60'),coda=nastro(13,.017,'#e8707a')
  const fi=new Disegno();for(const s of[-1,1])fi.forma([[0,0],[s*.09,.05],[s*.09,-.05]],.012,{col:'#ffcb45',bordo:.006,mosso:0});const gf=fi.geo(),fiocchi=[3,6,9,12].map(()=>{const q=new T.Mesh(gf,a);q.add(new T.Mesh(gf,b));scena.add(q);return q})
  const p=m.position,meta=V(),q=V(),w=V();let s=0,vivo=false;m.rotation.order='YXZ'
  const tutti=[m,filo.m,coda.m,...fiocchi];tutti.forEach(x=>x.visible=false)
  return {p,get vivo(){return vivo},
    prendi(mano){if(!vivo){p.copy(mano);K.forEach(k=>k.copy(mano))}vivo=true},lascia(){vivo=false},
    // mano: dove tiene il filo; W: verso del vento; lontano e alto: quanto filo ha dato
    passo(dt,t,mano,cam,W,lontano,alto,forza=1){s+=((vivo?1:0)-s)*(1-Math.exp(-dt*(vivo?6:7)));const si=s>.02;tutti.forEach(x=>x.visible=si);if(!si)return
      const c=calmo?.25:1,o=Math.min(1,alto/2)*c;meta.set(mano.x+W.x*lontano-W.z*.55*o*Math.sin(t*.9),mano.y+alto+.24*o*Math.sin(t*1.7+1)*forza,mano.z+W.z*lontano+W.x*.55*o*Math.sin(t*.9));p.lerp(meta,1-Math.exp(-dt*3.2))
      m.scale.setScalar(Math.max(.001,s));m.rotation.y=Math.atan2(cam.x-p.x,cam.z-p.z)*1+.25*Math.sin(t*1.1)*c;m.rotation.x=-.28;m.rotation.z=(.16*Math.sin(t*2.1)+.10*Math.sin(t*5.3)*forza)*c
      m.updateMatrixWorld();q.set(0,.1,0).applyMatrix4(m.matrixWorld);for(let i=0;i<18;i++){const k=i/17;F[i].lerpVectors(mano,q,k);F[i].y-=Math.sin(k*P)*.16*(1.4-Math.min(1,forza*.8))*Math.min(1,lontano/2)}filo.passo(F,cam)
      K[0].set(0,-.57,0).applyMatrix4(m.matrixWorld);for(let i=1;i<13;i++){const k=K[i];k.x+=W.x*dt*1.1*forza;k.z+=W.z*dt*1.1*forza;k.y-=dt*.9;k.x+=-W.z*Math.sin(t*5-i*.7)*dt*.5*c;k.z+=W.x*Math.sin(t*5-i*.7)*dt*.5*c;w.copy(k).sub(K[i-1]);const l=w.length()||1;k.copy(K[i-1]).addScaledVector(w,.105*s/l)}coda.passo(K,cam)
      fiocchi.forEach((x,i)=>{const n=[3,6,9,12][i];x.position.copy(K[n]);x.rotation.set(0,m.rotation.y,.4*Math.sin(t*4-i));x.scale.setScalar(Math.max(.001,s))})}}
}
