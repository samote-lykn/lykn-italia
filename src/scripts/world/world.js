// LYKYOU's world (spec §51): puts together meadow, cabin, sky, games and LYKYOU, follows the finger and draws.
import * as T from 'three'
import {lykyou} from '../lykyou/engine.js'
import {loadModel,effects} from '../lykyou/scene.js'
import model from '../../assets/lykyou/lykyou.dat?url'
import lightweight from '../../assets/lykyou/lykyou-light.dat?url'
import {noise} from '../lykyou/style.js'
import {terrain,alt,blooming,BLOOM,LAKE} from './ground.js'
import {sky} from './sky.js'
import {home,FIREPLACE,TABLE} from './cabin.js'
import {particles,football,butterflies,RP} from './play.js'
import {items} from './items.js'
import {room,BED} from './room.js'
import {weather} from './weather.js'
import {kite} from './kite.js'
import {sounds} from './sounds.js'
import {life} from './life.js'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), V=(...a)=>new T.Vector3(...a)
export async function create(box,{calm,onLost,say,changed,stormy,pictures}){
  const stage=box.querySelector('.world-scene'),canvas=stage.querySelector('canvas'),small=matchMedia('(pointer:coarse)').matches||innerWidth<760
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor('#d3edff')
  
  canvas.addEventListener('webglcontextlost',()=>{still=true;onLost()})
  const [bytes,indices]=await Promise.all([loadModel(model),loadModel(lightweight)])
  const scene=new T.Scene(),NEAR=.15,FAR=700,cam=new T.PerspectiveCamera(38,1,NEAR,FAR),K=.1
  const u={tN:{value:noise()},uT:{value:0},uNight:{value:0},uWind:{value:calm?0:1},uWolf:{value:V(1.1,0,6.3)},uTint:{value:new T.Color(1,1,1)},uFog:{value:new T.Color()},uRings:{value:Array.from({length:8},()=>new T.Vector4(0,0,9,0))},uStains:{value:Array.from({length:8},()=>new T.Vector4(0,0,0,99))}}
  const skyCtl=sky(u,scene,calm),land=terrain(u,scene,small?{grass:5200,flowers:1900}:{grass:10500,flowers:3400}),cabin=home(u,scene),part=particles(u,scene,calm),sound=sounds()
  const play=(n,k)=>sound.play(n,k), ball=football(u,scene,{play,part}), bfly=butterflies(u,scene,calm), held=items(u,scene,{part,play}), kiteCtl=kite(u,scene,calm), roomCtl=room(u,{calm,pictures})
  const stormCtl=weather(u,scene,{calm,small,play,thunder:()=>being.thunder(),changed:on=>{stormy(on);if(on)say('storm')}})
  const motion={step:0,run:0,seated:false,head:[0,0,0],aim:null,kick:0,crossEyed:0,arms:null,muzzle:null,lids:0,fold:0,ears:0,fly:0}
  const corner=()=>Math.atan2(cam.position.x-wolf.root.position.x,cam.position.z-wolf.root.position.z)
  // how wide LYKYOU is on screen, in pixels: used to scratch him and to size the effects
  const screenWidth=()=>.62*stage.clientHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.8,distance))
  const fx=effects(stage,box,()=>Math.min(1,screenWidth()/(stage.clientWidth*.6)))
  const CRIES={achoo:'achoo',thud:'thud',waving:'hello',leap:'leap'}
  const wolf=lykyou(canvas,bytes,{calm,onEvent:(e,...a)=>{if(CRIES[e])play(CRIES[e]);fx[e]?.(...a)},world:{r,scene,cam,scaleBy:K,indices:new Uint16Array(indices),screenWidth,motion,front:da=>da+Math.atan2(Math.sin(corner()-da),Math.cos(corner()-da))}})
  wolf.u.uTint={value:new T.Color(1,1,1)} // outside it follows the sky, inside the fireplace
  // words and notes next to LYKYOU's head
  const word=n=>{const k=canvas.getBoundingClientRect(),v=wolf.point(1,[0,8.2,1]).project(cam),x=(v.x+1)/2,y=(1-v.y)/2,g=screenWidth()/k.width;if(n==='note')fx.note(x+(Math.random()<.5?-.5:.5)*g,y,Math.random()*3|0);else fx.word(clamp(x+.45*g,.03,.72),Math.max(.12,y-.35*screenWidth()/k.height),box.dataset[n],n==='awoo'?'lyk3d-long':'')}
  const glance=(g,a=.03)=>{yawTarget=yaw+Math.atan2(Math.sin(g-yaw),Math.cos(g-yaw));pitchTarget=a;zoomM=clamp(zoomM,.8,1.15)}
  const being=life({wolf,motion,ball,bfly,held,part,land,cam,play,say,night:skyCtl.night,word,glance,calm,kiteCtl,roomCtl,stormy:()=>stormCtl.on,crossing:{inside:()=>veil(true),outside:()=>veil(false),clear:()=>stormCtl.finish()}}),p=being.p; p.y=alt(p.x,p.z)
  // ---- framing: turns around LYKYOU
  let blanket=0,shift=0; let yaw=stage.clientWidth<stage.clientHeight?.2:-.16,pitch=.17,distance=6,zoom=1,yawTarget=yaw,pitchTarget=pitch,zoomM=zoom,freeFor=6,upward=0; const eye=V(p.x,p.y+.62,p.z),q=V(),w=V()
  const covered=(x,y,z)=>(Math.abs(x)<2.9&&z>-2.4&&z<2.3&&y<4.6-Math.abs(x)*.6)||y<alt(x,z)+.22||land.trunks().some(([a,b,s])=>y>alt(a,b)+1.1&&Math.hypot(x-a,z-b)<1.25*(s-.3)/.28)
  // going through the door: the screen is covered for a moment, the scene changes and it opens again
  let inside=false,heading=null,veilT=0,savedView=null; const aimPoint=V(),aimTarget=V()
  function veil(on){if(heading!==null||on===inside)return;heading=on;veilT=.42;box.dataset.veil=''}
  function crossDoor(){inside=heading;heading=null;delete box.dataset.veil;(inside?roomCtl.scene:scene).add(wolf.root)
    if(inside){savedView=[yawTarget,pitchTarget,zoomM];yaw=yawTarget=0;pitch=pitchTarget=being.activity==='storm'?.46:.13;zoom=zoomM=1;aimPoint.set(being.activity==='storm'?BED[0]*.6:0,1.05,-.8)}else{[yawTarget,pitchTarget,zoomM]=savedView;yaw=yawTarget=clamp(Math.atan2(Math.sin(yawTarget),Math.cos(yawTarget)),-.8,.8);pitch=pitchTarget;zoom=zoomM}
    box.toggleAttribute('data-inside',inside);being.entered(inside);if(!inside)eye.set(p.x,p.y+.62,p.z)}
  // inside the cabin we look from the open side: towards the bed or the fireplace
  function frameInside(dt){const e=1-Math.exp(-dt*(calm?6:9));yawTarget=clamp(yawTarget,-.55,.55);pitchTarget=clamp(pitchTarget,.02,.62);zoomM=clamp(zoomM,.62,1.5);yaw+=(yawTarget-yaw)*e;pitch+=(pitchTarget-pitch)*e;zoom+=(zoomM-zoom)*e
    const narrow=cam.aspect<.8,short=stage.clientHeight<480,k=narrow?1:.45,D=(narrow?4.7:short?4.3:5.3)*zoom,ca=Math.cos(pitch);being.toBed||being.activity==='storm'?aimTarget.set(BED[0]*k,short?1.02:1.22,-1):aimTarget.set(clamp(p.x,-1.2,1.5)*k,narrow?1.15:1.22,-1)
    aimPoint.lerp(aimTarget,1-Math.exp(-dt*2.6));cam.position.set(aimPoint.x+Math.sin(yaw)*ca*D,Math.max(.25,aimPoint.y+Math.sin(pitch)*D),aimPoint.z+Math.cos(yaw)*ca*D);if(upward){upward=0;measure()}cam.lookAt(aimPoint);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    distance=cam.position.distanceTo(p);wolf.u.uZ.value=2*FAR*NEAR/(FAR-NEAR)/Math.max(.5,distance)**2*K/.0215}
  // with the music box open, LYKYOU moves to the free space: at the top on phones, to the right on other screens
  function shiftView(dt){shift+=(blanket-shift)*(1-Math.exp(-dt*3));if(shift<.004){if(cam.view?.enabled)cam.clearViewOffset();return}
    const W=stage.clientWidth,H=stage.clientHeight,s=W<560&&W<H;cam.setViewOffset(W,H,s?0:-shift*clamp(Math.max(20,(W-1160)/2)+264+W*.11-W/2,0,190),s?shift*H*(H<560?.25:.15):0,W,H)}
  let closeness=1 // on phones, with the video below, the scene is shorter: we move closer so LYKYOU keeps the same size
  function frameView(dt){shiftView(dt);if(inside)return frameInside(dt);const e=calm?1-Math.exp(-dt*6):1-Math.exp(-dt*9);yaw+=(yawTarget-yaw)*e;pitch+=(pitchTarget-pitch)*e;zoom+=(zoomM-zoom)*e
    eye.lerp(q.set(p.x,p.y+.62,p.z),1-Math.exp(-dt*4.5));closeness+=(('music' in box.dataset&&stage.clientWidth<=760&&stage.clientWidth===box.clientWidth?.74:1)-closeness)*(1-Math.exp(-dt*3));const base=(cam.aspect<.8?6.6:6.8)*closeness,D=base*zoom,ca=Math.cos(pitch),dx=Math.sin(yaw)*ca,dy=Math.sin(pitch),dz=Math.cos(yaw)*ca
    let l=D;for(let i=3;i<=14;i++){const s=D*i/14;if(covered(eye.x+dx*s,eye.y+dy*s,eye.z+dz*s)){l=Math.max(1.7,s-D/14);break}}
    freeFor+=(l-freeFor)*(1-Math.exp(-dt*(l<freeFor?14:2.5)));distance=freeFor;cam.position.set(eye.x+dx*freeFor,eye.y+dy*freeFor,eye.z+dz*freeFor);const min=alt(cam.position.x,cam.position.z)+.25;if(cam.position.y<min)cam.position.y=min
    const i0=upward;upward+=((being.skyInView?(being.activity==='kite'?.62:1)*(stage.clientHeight<480?.75:cam.aspect<.8?.8:1.2):0)-upward)*(1-Math.exp(-dt*1.8));if(Math.abs(upward-i0)>1e-4){cam.fov=(cam.aspect<.8?46:38)+upward*(stage.clientHeight<480?20:5);cam.updateProjectionMatrix()}cam.lookAt(eye.x,eye.y+.16*zoom+upward*zoom,eye.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    wolf.u.uZ.value=2*FAR*NEAR/(FAR-NEAR)/Math.max(.5,distance)**2*K/.0215}
  // ---- finger and mouse
  const caster=new T.Raycaster(),nd=new T.Vector2(),fingers=new Map(),plane=new T.Plane();let gesture=null,pinch=0
  const aim=(x,y)=>{const b=canvas.getBoundingClientRect();caster.setFromCamera(nd.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),cam);return caster.ray}
  const ground=(x,y)=>{const g=aim(x,y);let t=.5,pr=0;for(let i=0;i<220;i++){g.at(t,w);const h=w.y-alt(w.x,w.z);if(h<0){for(let j=0;j<7;j++){const m=(pr+t)/2;g.at(m,w);w.y<alt(w.x,w.z)?t=m:pr=m}return w.clone()}pr=t;t+=Math.max(.12,h*.55);if(t>90)return null}return null}
  const hitSphere=(g,c,R)=>{const d=g.distanceSqToPoint(c);return d<R*R?c.distanceTo(g.origin):0}
  const cabinHit=g=>{const b=new T.Box3(V(-2.5,0,-2),V(2.5,4,3.2));return g.intersectBox(b,w)?w.distanceTo(g.origin):0}
  // the little table and the moon can be tapped like the other games
  const table=V(TABLE[0],.35,TABLE[1]), onMoon=g=>skyCtl.night()&&g.direction.dot(u.uSun.value)>.988
  const hit=(x,y)=>{if(inside)return being.toBed?hitSphere(aim(x,y),roomCtl.bedHeart,.82)?'blanket':'':wolf.hit(x,y)?'wolf':'';const g=aim(x,y),b=hitSphere(g,ball.p,RP*1.35),l=wolf.hit(x,y),dl=distance;if(b&&(!l||b<dl-.1))return'ball';if(l)return'wolf';for(const f of bfly.F)if(hitSphere(g,f.p,.24))return f;return''}
  // stroking the blanket calms him
  let hearts=0; const petting=(e,k,atOnce)=>{being.soothe(k);if(atOnce||(hearts-=k)<0){hearts=.10;const b=canvas.getBoundingClientRect();fx.heart((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height-.03)}}
  canvas.addEventListener('pointerdown',e=>{if(e.button)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){if(gesture?.n==='ball')ball.release(V());if(gesture?.n==='wolf')wolf.release();gesture=null;const[a,b]=[...fingers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);return}if(fingers.size>2)return
    const h=hit(e.clientX,e.clientY);gesture={n:['wolf','ball','blanket'].includes(h)?h:'backdrop',f:typeof h==='object'?h:null,x:e.clientX,y:e.clientY,t:performance.now(),wobble:0,v:V()}
    if(h==='wolf'){being.still();wolf.press(e)}else if(h==='ball'){ball.grabIt();if(being.activity!=='football')being.football();plane.setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),ball.p);canvas.style.cursor='grabbing'}})
  canvas.addEventListener('pointermove',e=>{const d=fingers.get(e.pointerId);if(!d){if(e.pointerType==='mouse'){const h=hit(e.clientX,e.clientY);canvas.style.cursor=h==='ball'?'grab':h?h==='blanket'?'grab':'pointer':'default'}return}
    const dx=e.clientX-d[0],dy=e.clientY-d[1];d[0]=e.clientX;d[1]=e.clientY
    if(fingers.size===2){const[a,b]=[...fingers.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomM=clamp(zoomM*pinch/(n||1),.5,2.3);pinch=n;return}if(!gesture)return
    gesture.wobble+=Math.abs(dx)+Math.abs(dy)
    if(gesture.n==='wolf')wolf.move(e)
    else if(gesture.n==='blanket')petting(e,Math.hypot(dx,dy)/screenWidth()*.13)
    else if(gesture.n==='ball'){if(aim(e.clientX,e.clientY).intersectPlane(plane,q)){q.y=Math.max(q.y,alt(q.x,q.z)+RP);const t=performance.now(),s=Math.max(.008,(t-gesture.t)/1000);gesture.t=t;gesture.v.lerp(w.copy(q).sub(ball.p).divideScalar(s),.45);ball.p.copy(q)}}
    else if(gesture.wobble>9){yawTarget-=dx/stage.clientWidth*(small?3.4:4.2);pitchTarget=clamp(pitchTarget+dy/stage.clientHeight*1.6,-.04,.95)}})
  const lifted=(e,cancel)=>{if(!fingers.delete(e.pointerId))return;const g=gesture;if(fingers.size||!g){if(!fingers.size)gesture=null;return}gesture=null;canvas.style.cursor='default'
    if(g.n==='wolf')wolf.release()
    else if(g.n==='blanket'){if(g.wobble<=9)petting(e,.14,true)}
    else if(inside)return
    else if(g.n==='ball'){const vv=performance.now()-g.t>110?V():g.v;if(g.wobble<8)ball.release(V(0,2.6,0));else{w.set(0,0,-1).applyQuaternion(cam.quaternion).setY(0).normalize();const strength=Math.max(0,vv.y);vv.addScaledVector(w,strength*.85);vv.y=Math.min(6,vv.y*.7+1);ball.release(vv.clampLength(0,9))}being.football()}
    else if(!cancel&&g.wobble<=9&&performance.now()-g.t<600){if(g.f)return void being.butterflies(g.f);const rg=aim(e.clientX,e.clientY);if(hitSphere(rg,table,.55))return void being.tea();const s=ground(e.clientX,e.clientY),h=cabinHit(aim(e.clientX,e.clientY));if(h&&(!s||h<s.distanceTo(cam.position)))return void being.home();if(!s){if(onMoon(aim(e.clientX,e.clientY)))being.moon();return}
      const lx=s.x-LAKE.x,lz=s.z-LAKE.z;if(alt(s.x,s.z)<LAKE.water&&Math.hypot(lx,lz)<8){const k=u.uRings.value;k.push(k.shift().set(s.x,s.z,0,1));play('plink');return void being.stones(s.x,s.z)}part.tap(s)
      if(s.distanceTo(p)>70)return;blooming(s.x,s.z)>BLOOM+.1?being.flowers(s.x,s.z):being.goTo(s.x,s.z)}}
  canvas.addEventListener('pointerup',e=>lifted(e));canvas.addEventListener('pointercancel',e=>lifted(e,true))
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoomM=clamp(zoomM*Math.exp(clamp(e.deltaY,-80,80)*.0022),.5,2.3)},{passive:false})
  // ---- size and rhythm
  let quality=1,still=false,vis=true,prev=0,slowFrames=0,tally=0,t=0,smoke=0
  const measure=()=>{const W=Math.max(1,stage.clientWidth),H=Math.max(1,stage.clientHeight);r.setPixelRatio(Math.max(.7,Math.min(devicePixelRatio||1,small?1.75:2)*Math.max(.45,quality)));r.setSize(W,H,false);cam.aspect=W/H;cam.fov=(cam.aspect<.8?46:38)+upward*(stage.clientHeight<480?20:5);cam.updateProjectionMatrix()}
  new ResizeObserver(()=>{measure();if(!prev)return;draw()}).observe(stage);measure();new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(stage)
  const rhythm=ms=>{if(ms>250)return;tally++;if(ms>27)slowFrames++;if(tally<50)return;if(slowFrames>26&&quality>.35){quality*=.78;measure();land.thinOut(Math.max(.4,quality))}tally=slowFrames=0}
  let solo=300+Math.random()*240
  function step(dt){t+=dt;u.uT.value=calm?t*.25:t;if(heading!==null&&(veilT-=dt)<0)crossDoor();stormCtl.step(dt,inside)
    // every now and then the storm comes by itself
    if(!stormCtl.on&&(solo-=dt)<0){solo=300+Math.random()*300;if(['idle','stroll','sniff','sit'].includes(being.activity))stormCtl.begin()}
    if(!calm)u.uWind.value+=(1+1.1*being.gust+.9*u.uStorm.value-u.uWind.value)*(1-Math.exp(-dt*2));const n=Math.max(1,Math.ceil(dt/.0085));being.step(dt,t);for(let i=0;i<n;i++){wolf.step(dt/n);ball.step(dt/n,land.trunks());held.step(dt/n)}
    {const l=inside&&stormCtl.on&&being.toBed;if(l!==('inbed'in box.dataset))box.toggleAttribute('data-inbed',l)}
    wolf.root.visible=!(inside&&roomCtl.st.full>.55);if(inside)roomCtl.step(dt,t);else{wolf.point(4,[2.75,2.7,.2],w);kiteCtl.step(dt,t,w,cam.position,being.wind,...being.string,1+being.gust)}
    u.uWolf.value.copy(p);land.follow(p.x,p.z);wolf.point(1,[0,6.25,3.3],q);bfly.step(dt,t,p,q);part.step(dt,t,p);if((smoke-=dt)<0){smoke=calm?2.2:1.05;if(Math.hypot(p.x,p.z)<60)part.smoke(q.set(FIREPLACE[0],FIREPLACE[1],FIREPLACE[2]))}
    u.uRings.value.forEach(k=>k.z+=dt);frameView(dt);skyCtl.step(dt,p);u.uCam.value.copy(cam.position);wolf.u.uTint.value.copy(inside?roomCtl.tint:u.uTint.value);cabin.step(t,cam,calm);sound.step(dt,u.uNight.value,u.uStorm.value,inside,being.gust)}
  const draw=()=>r.render(inside?roomCtl.scene:scene,cam)
  const loop=ms=>{requestAnimationFrame(loop);if(!vis||document.hidden||still){prev=0;return}if(prev)rhythm(ms-prev);const d=prev?Math.min(.05,(ms-prev)/1000):.016;prev=ms;step(d);draw()}
  document.addEventListener('visibilitychange',()=>sound.pause(document.hidden))
  step(.01);await r.compileAsync(scene,cam);step(.01);draw();requestAnimationFrame(loop);changed(skyCtl.time());setTimeout(()=>wolf.wave(),700)
  // the room is prepared calmly, so entering has no hiccup
  setTimeout(()=>{r.compileAsync(roomCtl.scene,cam).catch(()=>{})},1500)
  // asking for a game during the storm brings back the clear sky
  const game=f=>(...a)=>{stormCtl.finish();return f(...a)}
  return {flowers:game(()=>being.flowers()),butterflies:game(()=>being.butterflies()),football:game(()=>being.football()),home:game(()=>being.home()),tea:game(()=>being.tea()),stones:game(()=>being.stones()),kite:game(()=>being.kite()),dance:game(o=>being.dance(o)),silence:v=>sound.pause(v),space:v=>{blanket=v?1:0;if(v)zoomM=Math.min(zoomM,.74)},
    moon:game(()=>{if(being.moon()&&skyCtl.nightfall()){changed('night');play('magic')}}),
    storm(){if(stormCtl.on)stormCtl.finish();else stormCtl.begin();solo=360},
    sky(){const o=skyCtl.patch();changed(o);play('magic');say(o==='night'?'night':'day')},sounds:()=>sound.toggleSound(),time:skyCtl.time,
    _:{held,kiteCtl,roomCtl,stormCtl,get inside(){return inside},r,scene,cam,u,wolf,being,ball,bfly,skyCtl,motion,land,step,draw,p,hit,ground,seen:(g,a,z)=>{yaw=yawTarget=g;pitch=pitchTarget=a;zoom=zoomM=z},freeze:v=>{still=v},state:()=>({activity:being.activity,p:p.toArray(),quality,zoom:zoomM,yaw:yawTarget,...wolf.state(),tri:r.info.render.triangles,drawCalls:r.info.render.calls})}}
}
