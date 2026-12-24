// Le cose che LYKYOU prende in mano: teiera e tazzina del tè, cioccolata calda, sassi (spec §51.3, tappa 2).
import * as T from 'three'
import {Disegno,matCose,matBordo} from './pittura.js'
import {alt,LAGO} from './terreno.js'
import {TAVOLO} from './casa.js'
const V=(...a)=>new T.Vector3(...a)
export const PIANO=.375 // altezza del tavolino
export function oggetti(u,scena,{part,suona}){
  const a=matCose(u),b=matBordo(u), nuovo=(d,casa)=>{const g=d.geo(),m=new T.Mesh(g,a);m.castShadow=true;m.receiveShadow=true;m.add(new T.Mesh(g,b));m.rotation.order='YXZ';scena.add(m)
    const o={m,casa,modo:casa?'casa':'via',v:V(),t:0,s:casa?1:0,meta:V(),r:[0,0,0],suTerra:null};if(casa)m.position.copy(casa);return o}
  const [x,z]=TAVOLO,y=alt(x,z)+PIANO
  const manico=(d,pos,R,col)=>d.metti(new T.TorusGeometry(R,R*.26,6,12),{pos,col,bordo:.006,liscio:true})
  const te=new Disegno().palla(.13,{pos:[0,.12,0],scala:[1,.92,1],col:'#8ec9ea',bordo:.011},2,0).cil(.05,.07,.04,{pos:[0,.245,0],col:'#8ec9ea',bordo:.008},10)
    .palla(.026,{pos:[0,.29,0],col:'#ffcb45',bordo:.006},1,0).cil(.018,.032,.17,{pos:[.15,.17,0],rot:[0,0,-.9],col:'#8ec9ea',bordo:.008},7)
  const teiera=nuovo(manico(te,[-.14,.13,0],.065,'#8ec9ea'),V(x+.24,y,z-.12))
  const tazza=(r,h,col,dentro,extra)=>{const d=new Disegno().cil(r,r*.8,h,{pos:[0,h/2,0],col,bordo:.009},14).cil(r*.86,r*.86,.008,{pos:[0,h+.001,0],col:dentro,bordo:0,mosso:0},14);extra?.(d);return manico(d,[r*1.15,h*.52,0],h*.3,col)}
  const tazzina=nuovo(tazza(.062,.075,'#fffdf6','#d99a4e'),V(x-.12,y,z-.16))
  const cioccolata=nuovo(tazza(.082,.13,'#e8707a','#7a4a34',d=>{for(const[a,c,k]of[[-.03,.02,.4],[.03,.03,1.1],[.005,-.035,2]])d.box(.034,.03,.034,{pos:[a,.142,c],rot:[.2*k,k,.1],col:'#fffaf0',bordo:.004,mosso:.002})}),null)
  const sasso=nuovo(new Disegno().palla(.05,{scala:[1.25,.55,1],col:'#b7b0c4',bordo:.009},1,.2),null)
  const tutti=[teiera,tazzina,cioccolata,sasso], q=V(), macchie=u.uMacchie.value
  // macchie di tè: restano sul prato (suolo ed erba) e si asciugano piano
  const macchia=(px,pz,r)=>{const m=macchie.shift();m.set(px,pz,r,0);macchie.push(m)}
  const cerchio=(px,pz,k=1)=>{const c=u.uCerchi.value;c.push(c.shift().set(px,pz,0,k))}
  let salti=0
  const inLago=p=>Math.hypot(p.x-LAGO.x,p.z-LAGO.z)<7.8&&alt(p.x,p.z)<LAGO.acqua
  return {teiera,tazzina,cioccolata,sasso,macchia,cerchio,
    // in mano: si dà ogni volta il punto e l'inclinazione
    tieni(o,p,rx=0,ry=0,rz=0){if(o.modo!=='mano'){o.modo='mano';if(!o.casa||o.s<.05)o.m.position.copy(p)}o.meta.copy(p);o.r[0]=rx;o.r[1]=ry;o.r[2]=rz},
    lancia(o,v,suTerra){o.modo='vola';o.v.copy(v);o.t=0;o.suTerra=suTerra;salti=0},
    // finito un gioco, ogni cosa torna al suo posto
    posa(){for(const o of tutti)if(o.modo==='mano')o.modo=o.casa?'casa':'via'},
    passo(dt){for(const m of macchie)m.w+=dt
      for(const o of tutti){const m=o.m,e=1-Math.exp(-dt*12);o.t+=dt
        if(o.modo==='casa'){if(o.casa.distanceTo(m.position)>3){m.position.copy(o.casa);o.s=0}m.position.lerp(o.casa,1-Math.exp(-dt*7));for(const k of['x','y','z'])m.rotation[k]*=Math.exp(-dt*8);o.s+=(1-o.s)*e}
        else if(o.modo==='mano'){m.position.lerp(o.meta,1-Math.exp(-dt*16));m.rotation.x+=(o.r[0]-m.rotation.x)*e;m.rotation.y+=Math.atan2(Math.sin(o.r[1]-m.rotation.y),Math.cos(o.r[1]-m.rotation.y))*e;m.rotation.z+=(o.r[2]-m.rotation.z)*e;o.s+=(1-o.s)*e}
        else if(o.modo==='vola'){o.v.y-=9*dt;m.position.addScaledVector(o.v,dt);m.rotation.x+=dt*7;m.rotation.z+=dt*4;const p=m.position
          if(o===sasso){if(p.y<LAGO.acqua+.02&&inLago(p)&&o.v.y<0){const vo=Math.hypot(o.v.x,o.v.z);cerchio(p.x,p.z,salti?.8:1);part.spruzzi(q.copy(p),salti?5:8,.7);suona('plin',1-salti*.15);if(vo>1.9&&salti<5){salti++;p.y=LAGO.acqua+.03;o.v.x*=.76;o.v.z*=.76;o.v.y=1.15*vo/5+.55}else o.modo='via'}else if(p.y<alt(p.x,p.z)&&!inLago(p))o.modo='via'}
          else if(p.y<alt(p.x,p.z)+.05){p.y=alt(p.x,p.z)+.05;o.modo='terra';o.t=0;m.rotation.z=1.45;o.suTerra?.(p)}}
        else if(o.modo==='terra'){if(o.t>18){o.s-=dt*4;if(o.s<=0){o.s=0;o.modo='casa';m.position.copy(o.casa);m.rotation.set(0,0,0)}}}
        else o.s*=Math.exp(-dt*14)
        m.visible=o.s>.02;m.scale.setScalar(Math.max(.001,o.s))}},
    inVolo:()=>sasso.modo==='vola',
    beccuccio:out=>out.set(.23,.235,0).applyMatrix4(teiera.m.matrixWorld)}
}
