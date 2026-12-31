// The things LYKYOU holds: teapot and tea cup, hot chocolate, stones (spec §51.3, step 2).
import * as T from 'three'
import {Sketch,propMat,edgeMat} from './paint.js'
import {alt,LAKE} from './ground.js'
import {TABLE} from './cabin.js'
const V=(...a)=>new T.Vector3(...a)
export const TABLE_TOP=.375 // height of the little table
export function items(u,scene,{part,play}){
  const a=propMat(u),b=edgeMat(u), make=(d,home)=>{const g=d.geo(),m=new T.Mesh(g,a);m.castShadow=true;m.receiveShadow=true;m.add(new T.Mesh(g,b));m.rotation.order='YXZ';scene.add(m)
    const o={m,home,mode:home?'home':'away',v:V(),t:0,s:home?1:0,meta:V(),r:[0,0,0],onGround:null};if(home)m.position.copy(home);return o}
  const [x,z]=TABLE,y=alt(x,z)+TABLE_TOP
  const handle=(d,pos,R,col)=>d.put(new T.TorusGeometry(R,R*.26,6,12),{pos,col,edge:.006,smooth:true})
  const tea=new Sketch().ball(.13,{pos:[0,.12,0],scaleBy:[1,.92,1],col:'#8ec9ea',edge:.011},2,0).cyl(.05,.07,.04,{pos:[0,.245,0],col:'#8ec9ea',edge:.008},10)
    .ball(.026,{pos:[0,.29,0],col:'#ffcb45',edge:.006},1,0).cyl(.018,.032,.17,{pos:[.15,.17,0],rot:[0,0,-.9],col:'#8ec9ea',edge:.008},7)
  const teapot=make(handle(tea,[-.14,.13,0],.065,'#8ec9ea'),V(x+.24,y,z-.12))
  const mug=(r,h,col,inside,extra)=>{const d=new Sketch().cyl(r,r*.8,h,{pos:[0,h/2,0],col,edge:.009},14).cyl(r*.86,r*.86,.008,{pos:[0,h+.001,0],col:inside,edge:0,wobble:0},14);extra?.(d);return handle(d,[r*1.15,h*.52,0],h*.3,col)}
  const cup=make(mug(.062,.075,'#fffdf6','#d99a4e'),V(x-.12,y,z-.16))
  const cocoa=make(mug(.082,.13,'#e8707a','#7a4a34',d=>{for(const[a,c,k]of[[-.03,.02,.4],[.03,.03,1.1],[.005,-.035,2]])d.box(.034,.03,.034,{pos:[a,.142,c],rot:[.2*k,k,.1],col:'#fffaf0',edge:.004,wobble:.002})}),null)
  const stone=make(new Sketch().ball(.05,{scaleBy:[1.25,.55,1],col:'#b7b0c4',edge:.009},1,.2),null)
  const all=[teapot,cup,cocoa,stone], q=V(), stains=u.uStains.value
  // tea stains: they stay on the meadow (ground and grass) and dry slowly
  const stain=(px,pz,r)=>{const m=stains.shift();m.set(px,pz,r,0);stains.push(m)}
  const circle=(px,pz,k=1)=>{const c=u.uRings.value;c.push(c.shift().set(px,pz,0,k))}
  let jumps=0
  const inLake=p=>Math.hypot(p.x-LAKE.x,p.z-LAKE.z)<7.8&&alt(p.x,p.z)<LAKE.water
  return {teapot,cup,cocoa,stone,stain,circle,
    // in hand: point and tilt are given every time
    hold(o,p,rx=0,ry=0,rz=0){if(o.mode!=='hand'){o.mode='hand';if(!o.home||o.s<.05)o.m.position.copy(p)}o.meta.copy(p);o.r[0]=rx;o.r[1]=ry;o.r[2]=rz},
    launch(o,v,onGround){o.mode='fly';o.v.copy(v);o.t=0;o.onGround=onGround;jumps=0},
    // when a game ends, everything goes back to its place
    pose(){for(const o of all)if(o.mode==='hand')o.mode=o.home?'home':'away'},
    step(dt){for(const m of stains)m.w+=dt
      for(const o of all){const m=o.m,e=1-Math.exp(-dt*12);o.t+=dt
        if(o.mode==='home'){if(o.home.distanceTo(m.position)>3){m.position.copy(o.home);o.s=0}m.position.lerp(o.home,1-Math.exp(-dt*7));for(const k of['x','y','z'])m.rotation[k]*=Math.exp(-dt*8);o.s+=(1-o.s)*e}
        else if(o.mode==='hand'){m.position.lerp(o.meta,1-Math.exp(-dt*16));m.rotation.x+=(o.r[0]-m.rotation.x)*e;m.rotation.y+=Math.atan2(Math.sin(o.r[1]-m.rotation.y),Math.cos(o.r[1]-m.rotation.y))*e;m.rotation.z+=(o.r[2]-m.rotation.z)*e;o.s+=(1-o.s)*e}
        else if(o.mode==='fly'){o.v.y-=9*dt;m.position.addScaledVector(o.v,dt);m.rotation.x+=dt*7;m.rotation.z+=dt*4;const p=m.position
          if(o===stone){if(p.y<LAKE.water+.02&&inLake(p)&&o.v.y<0){const vo=Math.hypot(o.v.x,o.v.z);circle(p.x,p.z,jumps?.8:1);part.splashes(q.copy(p),jumps?5:8,.7);play('plink',1-jumps*.15);if(vo>1.9&&jumps<5){jumps++;p.y=LAKE.water+.03;o.v.x*=.76;o.v.z*=.76;o.v.y=1.15*vo/5+.55}else o.mode='away'}else if(p.y<alt(p.x,p.z)&&!inLake(p))o.mode='away'}
          else if(p.y<alt(p.x,p.z)+.05){p.y=alt(p.x,p.z)+.05;o.mode='land';o.t=0;m.rotation.z=1.45;o.onGround?.(p)}}
        else if(o.mode==='land'){if(o.t>18){o.s-=dt*4;if(o.s<=0){o.s=0;o.mode='home';m.position.copy(o.home);m.rotation.set(0,0,0)}}}
        else o.s*=Math.exp(-dt*14)
        m.visible=o.s>.02;m.scale.setScalar(Math.max(.001,o.s))}},
    inFlight:()=>stone.mode==='fly',
    spout:out=>out.set(.23,.235,0).applyMatrix4(teapot.m.matrixWorld)}
}
