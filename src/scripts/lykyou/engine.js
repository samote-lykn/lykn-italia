// LYKYOU in 3D (spec §50): looks at the pointer, gets scratched, lets his tail be grabbed, waves, jumps, sneezes and falls.
// The model comes from design/lykyou-3d/ (lykyou.py builds the scene in Blender, export.py writes it to lykyou.dat, gzip-compressed).
import {dance as readDance} from './dances/dance.js'
import {CHARM} from './dances/charm.js'
import * as T from 'three'
import {makeMaterials,noise} from './style.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t
const NODES=[[-.3,1.75,-.9],[-1.117,1.603,-1.239],[-1.993,1.6,-1.414],[-2.87,1.766,-1.447],[-3.598,2.279,-1.462],[-4.113,3.005,-1.424],[-4.341,3.868,-1.339],[-4.5,4.75,-1.3]].map(a=>V(...a)), NN=NODES.length
const TAN=NODES.map((p,i)=>NODES[Math.min(NN-1,i+1)].clone().sub(NODES[Math.max(0,i-1)]).normalize())
class Spring{constructor(x=0,k=120,d=14){this.x=this.m=x;this.v=0;this.k=k;this.d=d}step(t){this.v+=((this.m-this.x)*this.k-this.v*this.d)*t;this.x+=this.v*t;return this.x}}
// world (spec §51): if given, scene, camera and steps come from outside and LYKYOU has no framing of his own.
// { r, scene, cam, scale, indices, front(a): towards the viewer, motion: { step, run, seated, head:[x,y,z], aim, kick, crossEyed } }
export function lykyou(canvas,bytes,{calm=false,onEvent=()=>{},world=null}={}){
  const r=world?world.r:new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'}), K=world?.scaleBy||1, mo=world?.motion; if(!world){r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; r.setClearColor(0,0)}
  // ---- model
  const h=new Uint32Array(bytes,0,2),n=h[0],ni=h[1]; let o=8; const pos=new Int16Array(bytes,o,n*3); o+=Math.ceil(n*6/4)*4; const nr=new Int8Array(bytes,o,n*4); o+=n*4; const os=new Uint8Array(bytes,o,n*4); o+=n*4; const ix=world?.indices||new Uint16Array(bytes,o,ni)
  const P=new Float32Array(n*3); for(let i=0;i<P.length;i++)P[i]=pos[i]/32767*12
  // muzzle (bone 16): nose, mouth and teeth together, for the faces he makes; fades towards cheeks and eyes
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1]-5.5,m=os[i*4+3];if(os[i*4]!==1||os[i*4+2]>8||P[i*3+2]<1.2||m===7||m===8||m>11)continue;const a=clamp((1-Math.hypot(x/2,y/(y>0?.98:1.05)))/.5,0,1);if(a>0){os[i*4+1]=16;os[i*4+2]=Math.round(255*a*a*(3-2*a))}}
  // legs: in the model they are part of the body; here they get two bones (14 right, 15 left) that fade towards the belly
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1];if(os[i*4]!==0||os[i*4+1]>5||os[i*4+2]>8||y>1.75)continue;const a=clamp((1.75-y)/.95,0,1),b=clamp((Math.abs(x)-.04)/.34,0,1);os[i*4+1]=x>0?14:15;os[i*4+2]=Math.round(255*a*a*(3-2*a)*Math.max(b*b*(3-2*b),clamp((.6-y)/.25,0,1)))}
  const attr={normal:new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr,4),3,0,true),position:new T.BufferAttribute(P,3),nrm4:new T.BufferAttribute(nr,4,true),bone:new T.BufferAttribute(os,4)}
  const geo=i=>{const g=new T.BufferGeometry();for(const k in attr)g.setAttribute(k,attr[k]);g.setIndex(new T.BufferAttribute(i,1));return g}
  const c=[];for(let i=0;i<ix.length;i+=3){const[a,b,d]=[ix[i],ix[i+1],ix[i+2]];if(nr[a*4+3]||nr[b*4+3]||nr[d*4+3])c.push(a,b,d)}
  const B=Array.from({length:27},()=>new T.Matrix4()), u={uB:{value:B},tN:{value:noise()},uPupils:{value:new T.Vector4(0,0,1,0)},uEyes:{value:new T.Vector4()},uBlush:{value:0},uTint:{value:new T.Color(1,1,1)},uZ:{value:1},uCross:{value:0},uWink:{value:0},uArmpit:{value:0},uArms:{value:0}}
  const M=makeMaterials(u), scene=world?world.scene:new T.Scene(), root=new T.Group(), body=new T.Group(), skin=new T.Mesh(geo(ix),M.skin), edge=new T.Mesh(geo(new Uint16Array(c)),M.outline)
  skin.castShadow=skin.receiveShadow=true; skin.customDepthMaterial=M.shade; skin.frustumCulled=edge.frustumCulled=false; body.add(skin,edge); root.scale.setScalar(K); root.add(body); scene.add(root)
  const land=new T.Mesh(new T.PlaneGeometry(80,60),M.land); land.rotation.x=-Math.PI/2; land.position.y=-.13; land.receiveShadow=true; if(!world)scene.add(land)
  // dizziness stars
  const star=R=>{const g=new T.Shape();for(let i=0;i<=10;i++){const a=Math.PI/2+i*Math.PI/5,q=(i%2?.50:1)*R;g[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}return new T.ShapeGeometry(g)}
  const stars=new T.Group(), kL=star(.46), gB=star(.70), hL=new T.MeshBasicMaterial({color:'#ffcb45'}), mB=new T.MeshBasicMaterial({color:'#4a3a4c'})
  for(let i=0;i<6;i++){const g=new T.Group(),a=new T.Mesh(gB,mB),b=new T.Mesh(kL,hL);b.position.z=.03;g.add(a,b);stars.add(g)} stars.visible=false; scene.add(stars)
  const sun=new T.DirectionalLight(0xffffff,2.9); sun.position.set(-.261*20,.766*20,.587*20); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:45}); sun.shadow.normalBias=.06; sun.shadow.bias=-.0008; sun.shadow.radius=2; if(!world)scene.add(sun)
  const cam=world?world.cam:new T.PerspectiveCamera(25,1,10,70); if(!world){cam.position.set(0,8.4,33); cam.lookAt(0,5.85,0)}
  // ---- state
  const yaw=new Spring(-.28,60,13), headY=new Spring(0,70,13), headX=new Spring(0,70,13), headZ=new Spring(0,60,9), eyeX=new Spring(0,260,26), eyeY=new Spring(0,260,26), squash=new Spring(1,260,15), tiltBy=new Spring(0,90,10)
  const earR=new Spring(0,170,9), earL=new Spring(0,170,9), armR=new Spring(0,130,12), armL=new Spring(0,130,12), happy=new Spring(0,140,22), blush=new Spring(0,40,12), pupil=new Spring(1,160,14)
  const RX=new Spring(0,260,26),RY=new Spring(0,260,26),RZ=new Spring(0,260,26),ROT=[RX,RY,RZ],qr=new T.Quaternion(),ax=V(),t3=V(); const SM=[0,0,0,1,1].map(x=>new Spring(x,190,17)); const tail=NODES.map(p=>({p:p.clone(),v:V()})), aim={x:0,y:0,when:-9,last:-9}
  let vis=true, clockT=0, jumpY=0, jumpV=0, phase='', phaseT=0, waving=-1, petting=0, pleasure=0, heart=0, hand=[0,0], selfTurn=0, spin=0, spinPhase=0, spins=0, yawBefore=-.28, fallPhase='', fallT=0, tilt=0, tiltV=0, jolt=0, achoo=-1, banged=false, heading=0, blink=2.5, grip=null, stiff=0, wander=[0,0,0]
  // home = where he looks when still; quiet = seconds without being touched; comeback = he noticed he's facing away and turns back
  let front=0, sittingTarget=0, running=0, armFwdR=0, armFwdL=0, fold=0; let home=-.28, quiet=0, comeback='', rT=0, da=0, base=0, dancing=-1, fade=0, choreo=null, music=null, D=null, beat=-1, steps=0, stride=0, jumps=0, lastJump=-99, tired=-1, sitting=0, noTimer=0, puff=0, backwards=0, landed=false, forward=false; const travel=[0,0], TURN=2*Math.PI, ACHOO=2.0
  const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a)), gentle=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}, onHead=()=>{t3.set(0,9.2,0).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld).project(cam);return[(t3.x+1)/2,(1-t3.y)/2]}
  const touch=()=>{quiet=0;comeback='';dancing=-1;pupil.m=1}
  // ---- sensitive areas: ellipsoids tied to the bones
  const ZONES=[['ear',2,[1.43,9.3,.05],[.75,1.6,.6]],['ear',3,[-1.43,9.3,.05],[.75,1.6,.6]],['nose',1,[0,5.93,2.65],[.72,.58,.72]],['head',1,[0,6.45,.1],[3.7,2.35,2.6]],['paw',21,[2.6,2.85,.13],[.95,.85,.8]],['paw',26,[-2.6,2.85,.13],[.95,.85,.8]],['body',0,[0,2.4,0],[1.95,2.5,1.6]],...NODES.slice(2).map((p,i)=>['tail',8+i,[p.x,p.y,p.z],[.95,.95,.95],i+2])]
  const caster=new T.Raycaster(), nd=new T.Vector2(), inv=new T.Matrix4(), q=V(), dd=V()
  const ndc=(x,y)=>{const b=canvas.getBoundingClientRect();return nd.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2)}
  function hit(x,y){caster.setFromCamera(ndc(x,y),cam);let best=null;for(const z of ZONES){inv.multiplyMatrices(body.matrixWorld,B[z[1]]).invert();q.copy(caster.ray.origin).applyMatrix4(inv);dd.copy(caster.ray.direction).transformDirection(inv);const R=V(...z[3]);q.sub(V(...z[2])).divide(R);dd.divide(R);const a=dd.dot(dd),b=q.dot(dd),e=q.dot(q)-1,k=b*b-a*e;if(k<0)continue;const t=(-b-Math.sqrt(k))/a;if(!best||t<best.t)best={t,zone:z[0],node:z[4],bone:z[1]}}return best}
  // ---- actions
  // tired: for 20 seconds he shakes his head and does nothing he's asked
  const REST=20, refuse=()=>{if(tired<0)return false;if(noTimer<=0){noTimer=.8;onEvent('no')}return true}
  const busy=()=>fallPhase||phase||spinPhase||achoo>=0
  const az={
    jump(free){if(refuse())return;if(busy())return;if(!free)touch();if(clockT-lastJump>12)jumps=0;if(!free)jumps++;lastJump=clockT;phase='down';phaseT=0;onEvent('leap')},
    wave(){if(refuse())return;if(waving>=0||fallPhase||spinPhase)return;touch();waving=0;onEvent('waving')},
    cuddle(){if(refuse())return;if(fallPhase||spinPhase)return;touch();selfTurn=2.6},
    // the Spin button: speeds up on its own until he gets dizzy (with reduced motion only the stars)
    spinAround(){if(refuse())return;if(busy()||down)return;touch();if(calm)return az.makeDizzy();selfTurn=spin=0;spinPhase=.001},
    turn(d){if(refuse())return;if(fallPhase||down||spinPhase)return;touch();yaw.m+=d*1.05},
    // clock: which second of the choreography the music is at (null when it ends); without it, he keeps time himself
    dance(clock){if(refuse())return;if(busy()||down||dancing>=0)return;touch();choreo=readDance(CHARM,calm);music=typeof clock==='function'?clock:null;selfTurn=spin=0;waving=-1;pleasure=petting=0;dancing=0;beat=-1;home=0;base=world?world.front(yaw.m):TURN*Math.round(yaw.m/TURN)},
    sneeze(){if(refuse())return;if(busy())return;touch();achoo=0;banged=landed=false;selfTurn=0;pleasure=petting=0;onEvent('tickle')},
    makeDizzy(){if(fallPhase)return;touch();achoo=-1;fallPhase='stagger';fallT=0;if(world)front=world.front(yaw.m);down=grip=null;spin=spinPhase=spins=selfTurn=0;waving=-1;pleasure=petting=0;onEvent('stagger')},
    ear(i){(i===2?earR:earL).v+=i===2?-5:5;pupil.v+=2}}
  let down=null, lastX=0, lastY=0, lastT=0, up=null
  // d = how far the finger moved on the head, in pixels
  const scratch=(x,y,d)=>{const b=canvas.getBoundingClientRect();hand=[(x-b.left)/b.width,(y-b.top)/b.height];const g=world?d/world.screenWidth():d/b.width;petting=.55;pleasure=Math.min(1,pleasure+g*.55)
    if(pleasure>.45){heart-=g;if(heart<0){onEvent('heart',hand[0]+(Math.random()-.5)*(world?.02:.10),hand[1]-.03);heart=.35+Math.random()*1.5}}}
  const lookAtPoint=(x,y)=>{ndc(x,y);aim.x=nd.x;aim.y=nd.y;aim.when=clockT}
  const move=e=>{if(!vis&&!down)return;lookAtPoint(e.clientX,e.clientY)
    if(grip){caster.setFromCamera(ndc(e.clientX,e.clientY),cam);caster.ray.intersectPlane(grip.plane,q)&&grip.m.copy(body.worldToLocal(q.clone()));return}
    if(down?.zone==='backdrop'){const g=(e.clientX-lastX)/canvas.clientWidth*6.6,t=performance.now();yaw.m+=g;spin=lerp(spin,g/Math.max(.008,(t-lastT)/1000),.4);lastT=t;lastX=e.clientX;return}
    if(e.target!==canvas&&!down)return
    const h=hit(e.clientX,e.clientY); up=h?.zone; if(!world||h)canvas.style.cursor=h?(h.zone==='tail'?'grab':'pointer'):'ew-resize'
    const d=Math.hypot(e.clientX-lastX,e.clientY-lastY); if(d>3){if(down&&(h?.zone==='head'||h?.zone==='ear')&&down.zone!=='body'&&down.zone!=='paw'&&down.zone!=='nose')scratch(e.clientX,e.clientY,Math.min(d,60));lastX=e.clientX;lastY=e.clientY}}
  const press=e=>{if(e.button||fallPhase||refuse())return;touch();spin=spinPhase=0;lastT=performance.now();lastX=e.clientX;lastY=e.clientY;lookAtPoint(lastX,lastY);const h=hit(lastX,lastY);down=h||{zone:'backdrop'};canvas.setPointerCapture(e.pointerId)
    if(h?.zone==='tail'){const w=body.localToWorld(tail[h.node].p.clone());caster.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),w),q);const pr=body.worldToLocal(q.clone());grip={k:h.node,m:pr,s:pr.clone().sub(tail[h.node].p),plane:new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),w)};canvas.style.cursor='grabbing';pupil.m=.72;onEvent('tail')}
    else if(h?.zone==='nose')az.sneeze(); else if(h?.zone==='head'){petting=.35;headX.v+=.9} else if(h?.zone==='ear'){az.ear(h.bone)}}
  const release=()=>{if(!down)return;if(down.zone!=='backdrop'||performance.now()-lastT>90)spin=0;if(down.zone==='body')az.jump();if(down.zone==='paw')az.wave();if(grip){grip=null;pupil.m=1;canvas.style.cursor='grab'}down=null}
  // on phones the page must be able to scroll: it's blocked only if the finger is on LYKYOU
  const tap=e=>{const t=e.touches[0];if(e.touches.length===1&&hit(t.clientX,t.clientY))e.preventDefault()}
  if(!world){addEventListener('pointermove',move,{passive:true}); canvas.addEventListener('pointerdown',press); addEventListener('pointerup',release); addEventListener('pointercancel',release); canvas.addEventListener('touchstart',tap,{passive:false}); canvas.style.touchAction='pan-y'}
  // ---- movement
  const m1=new T.Matrix4(),m2=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),rest=NODES.map(()=>V()),t1=V(),t2=V()
  const pivot=(out,base,p,x,y,z)=>{m1.makeTranslation(p.x,p.y,p.z);m2.makeRotationFromEuler(eu.set(x,y,z,'YXZ'));out.copy(base).multiply(m1).multiply(m2).multiply(m1.makeTranslation(-p.x,-p.y,-p.z))}
  const NECK=V(0,4.35,0),EAR_R=V(1.43,8.5,0),EAR_L=V(-1.43,8.5,0),SHOULDER_R=V(1.45,3.62,0),SHOULDER_L=V(-1.45,3.62,0),MUZZLE=V(0,5.5,2.2),HIP_R=V(.78,1.25,0),HIP_L=V(-.78,1.25,0)
  // bent arm. HANDS: where the paw goes relative to the body (x towards its side, y, z forward) and where the elbow points (up +, down -)
  const HANDS=Array.from({length:8},()=>new Spring(0,300,27)), ALONG=[.2,.65,1.05,1.45,1.8], ARM_AXIS=V(1.15,-.77,.13).normalize(), bz=Array.from({length:5},()=>V()), as=V(), at=V(), bu=V(), bm=V(), go=V(), qb=new T.Quaternion(), qg=new T.Quaternion()
  const ELBOW=1.05/1.8, PLUMP=[.06,.14,.2,.2,.14], TUBE=[.12,.02,-.05,-.03,.03]; let hands=0
  // no arms inside the belly or the head: a point that ends up there is pushed out
  const outside=(p,y,rx,ry,rz)=>{const a=p.x/rx,b=(p.y-y)/ry,c=p.z/rz,d=Math.hypot(a,b,c);if(d<1){const f=Math.sqrt(Math.max(0,1-a*a-b*b));p.z=Math.max(p.z,rz*f)}}
  function arm(da,first,side,shoulder,o){
    if(hands<=.004){for(let i=0;i<5;i++)B[first+i].copy(B[da]);return}
    bm.set(HANDS[o].x*side,HANDS[o+1].x,HANDS[o+2].x);outside(bm,2.4,2.2,2.6,2.1);outside(bm,6.45,3.9,2.4,2.75)
    // elbow: halfway, moved outwards just enough that the arm is never fully stretched
    at.copy(bm).sub(shoulder);const d=at.length(),L=Math.max(3.3-.1*(D?.sharp||0),d*1.12);at.divideScalar(d||1);go.set(side,HANDS[o+3].x,.15);go.addScaledVector(at,-go.dot(at)).normalize().multiplyScalar(Math.sqrt(L*L-d*d)/2).add(t1.copy(shoulder).add(bm).multiplyScalar(.5))
    for(let i=0;i<5;i++){const t=ALONG[i]/1.8,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t;const F=.92 // curve with a well-marked elbow
      bz[i].set(0,0,0).addScaledVector(shoulder,a+(b)*(1-F)).addScaledVector(go,(b+c)*F).addScaledVector(bm,e+c*(1-F))}
    // sharp elbow: the curve gets close to two straight segments (not fully: a hard edge makes a spike of skin)
    const n=D?.sharp||0;if(n)for(let i=0;i<5;i++){const t=ALONG[i]/1.8;at.copy(t<ELBOW?shoulder:go).lerp(t<ELBOW?go:bm,t<ELBOW?t/ELBOW:(t-ELBOW)/(1-ELBOW));bz[i].lerp(at,n*.35)}
    as.copy(ARM_AXIS);as.x*=side
    for(let i=0;i<5;i++){at.copy(i<4?bz[i+1]:bm);if(i<4)at.sub(i?bz[i-1]:shoulder);else at.sub(bz[3]);at.normalize()
      if(i===0){bu.copy(as);qb.identity()} qg.setFromUnitVectors(bu,at);qb.premultiply(qg);bu.copy(at)
      m1.makeRotationFromQuaternion(qb);m1.setPosition(bz[i]);t1.copy(shoulder).addScaledVector(as,ALONG[i]);// when he dances the arm gets longer: thicken it, otherwise it looks stretched. When bent (sharp) it keeps an even thickness, otherwise it fills the fold and turns into a triangle
      {const r=1+PLUMP[i]+(TUBE[i]-PLUMP[i])*n,q=1-r,{x,y,z}=as;m2.set(r+q*x*x,q*x*y,q*x*z,0,q*x*y,r+q*y*y,q*y*z,0,q*x*z,q*y*z,r+q*z*z,0,0,0,0,1);m1.multiply(m2)}
      m2.makeTranslation(-t1.x,-t1.y,-t1.z);m1.multiply(m2).premultiply(B[0])
      const E=B[first+i].elements,A=B[da].elements,Z=m1.elements;for(let k=0;k<16;k++)E[k]=A[k]+(Z[k]-A[k])*hands}
  }
  function step(dt){
    clockT+=dt; const live=calm?0:1, resp=Math.sin(clockT*2.1)*live
    if(phase){phaseT+=dt
      if(phase==='down'){squash.m=.80;if(phaseT>.17){phase='up';jumpV=10.2;squash.m=1.10;squash.v=2.5;earR.v-=2;earL.v+=2}}
      else if(phase==='up'){jumpV-=36*dt;jumpY+=jumpV*dt;if(jumpV<0)squash.m=1.03;if(jumpY<=0){jumpY=0;phase='arrival';phaseT=0;squash.m=.84;squash.v=-3.2;earR.v+=2.5;earL.v-=2.5}}
      else if(phaseT>.10){squash.m=1;if(phaseT>.3){phase='';if(jumps>4){jumps=0;tired=0;puff=.25;waving=-1;selfTurn=0;pleasure=petting=0}}}}
    // too many spins: he staggers, falls sideways with a thud, stays dizzy and gets up
    if(!down&&!fallPhase&&spin){yaw.m+=clamp(spin,-9,9)*dt;spin*=Math.exp(-2.4*dt);if(Math.abs(spin)<.15)spin=0}
    if(spinPhase){spinPhase+=dt;yaw.m+=Math.min(15,2+spinPhase*8)*dt}
    if(!fallPhase){spins=Math.max(0,spins+Math.abs(yaw.x-yawBefore)-dt*1.1);if(spins>21)az.makeDizzy()} yawBefore=yaw.x
    if(fallPhase){fallT+=dt;const g=world?front-.12:-.12+6.28318*Math.round((yaw.m+.12)/6.28318);yaw.m=g
      if(fallPhase==='stagger'){tilt=calm?0:-Math.sin(fallT*8.5)*.13*Math.min(1,fallT*2);if(fallT>1.1){fallPhase=calm?'land':'falls';fallT=0;tiltV=.5}}
      else if(fallPhase==='falls'){tiltV+=(2.5+15*Math.max(0,tilt))*dt;tilt+=tiltV*dt;if(tilt>=1.13){tilt=1.13;if(tiltV>1){if(tiltV>3){jolt=1;const p=V(...[4.2,6.6,0]).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld).project(cam);onEvent('thud',(p.x+1)/2,world?(1-p.y)/2:.80)}squash.v-=tiltV*.45;earR.v-=tiltV*.6;earL.v-=tiltV*.6;headZ.v-=tiltV*.3;tiltV*=-.24}else{fallPhase='land';fallT=0;tiltV=0}}}
      else if(fallPhase==='land'){if(fallT>(calm?2.2:3.6)){fallPhase='raise';fallT=0}}
      else{const k=clamp(fallT/.75,0,1),q=k*k*(3-2*k);tilt=calm?0:1.13*(1-q)-.10*Math.sin(k*Math.PI)*k;if(k>=1){fallPhase='';tilt=0;spins=0;squash.v-=2;headY.v+=9;earR.v+=3;earL.v-=3}}}
    // if he stays facing away and nobody touches him, he notices, is surprised and walks back round
    if(down||fallPhase||spinPhase||phase||spin||waving>=0||achoo>=0||selfTurn>0||dancing>=0||comeback||tired>=0)quiet=0; else quiet+=dt
    let bob=0, roll=0, pose=null, joy=0, turnedAway=null; const walking=[0,0]
    if(!world&&!comeback&&!calm&&quiet>3&&Math.abs(wrapAngle(yaw.x))>1.15){comeback='surprise';rT=0;da=wrapAngle(yaw.x);home=0;pupil.m=.6;earR.v-=4;earL.v+=4;squash.v+=2.2;onEvent('surprise',...onHead())}
    if(comeback){rT+=dt
      if(comeback==='surprise'){bob=.55*Math.sin(Math.PI*clamp(rT/.34,0,1));const k=1-gentle((rT-.8)/.35);pose=[1.15*k,1.15*k];turnedAway=-Math.sign(da)*.95;if(rT>1.15){comeback='walks';rT=0;pupil.m=1;base=yaw.m-wrapAngle(yaw.m);da=wrapAngle(yaw.m)}}
      else{const T=1.2+Math.abs(da)*.75,e=gentle(rT/T),g=Math.abs(da)*(1-e),R=1.5*Math.min(1,Math.abs(da)/2),d=Math.abs(da);yaw.m=base+Math.sign(da)*g
        walking[0]=Math.sign(da)*R*(Math.cos(g)-Math.cos(d)-e*(1-Math.cos(d)));walking[1]=R*(Math.sin(d)-Math.sin(g)-e*Math.sin(d))
        turnedAway=-Math.sign(da)*Math.min(.6,g*.6)
        if(rT>=T){comeback='';squash.v-=1.5;waving=0;onEvent('waving')}}}
    const Dp=D; D=null
    if(dancing>=0){const time=music?music():dancing+dt;dancing=time===null||time>=choreo.duration?-1:Math.max(0,time)}
    if(dancing>=0){const{hR,hL}=choreo.pose(dancing+(music?.anticipation??.08));[...hR,...hL].forEach((v,i)=>HANDS[i].m=v);if(hands<.02)HANDS.forEach(m=>{m.x=m.m;m.v=0}); /* the paws have a spring: they start a moment earlier */ D=choreo.pose(dancing); const q=Math.floor(dancing/choreo.beat)
      if(q!==beat&&dancing>0&&dancing<choreo.duration-1){beat=q;const[x,y]=onHead();onEvent('note',x+(q%2?.17:-.17),y+.08,q)}
      pose=[.1,.1];joy=D.happy>.5?1:0;roll=D.lean;bob=D.leap-D.down;yaw.m=base+D.turn;fade=1}
    // interrupted halfway: the pose melts in a moment instead of vanishing
    else if(Dp&&(fade*=Math.exp(-dt*15))>.02){const k=Math.exp(-dt*15);D=Dp;for(const v in D)if(v!=='hR'&&v!=='hL')D[v]*=k;roll=D.lean;bob=D.leap-D.down}
    // sneeze: the nose itches and shakes, he breathes in, achoo with a hop backwards, then steps forward again
    if(achoo>=0){achoo+=dt;const e=achoo;if(e<ACHOO)heading=yaw.x
      if(e<ACHOO){const k=gentle((e-1.2)/.7);pose=[.05+.75*k,.05+.75*k]}
      else if(e<ACHOO+.42){const k=(e-ACHOO)/.42;pose=[1.05,1.05];if(!calm){bob=.75*4*k*(1-k);backwards=3.4*(1-(1-k)**2)}}
      else{pose=[.08,.08];backwards=calm?0:3.4*(1-gentle((e-ACHOO-1.35)/1.5))}
      if(e>=ACHOO+.42&&!landed){landed=true;if(!calm){squash.v-=3;earR.v+=2.5;earL.v-=2.5}}
      forward=!calm&&e>ACHOO+1.35&&e<ACHOO+2.75
      if(e>ACHOO+(calm?1.1:2.9)){achoo=-1;backwards=0;forward=false}
      walking[0]=-Math.sin(heading)*backwards;walking[1]=-Math.cos(heading)*backwards}else{backwards=0;forward=false}
    // steps: one leg lifts while the other pushes
    const inStep=!calm&&(comeback==='walks'||forward)
    if(!mo?.step)stride=lerp(stride,inStep?1:0,1-Math.exp(-dt*9)); if(comeback==='walks'||forward)steps+=dt*9.5;
    // in the world the steps follow the speed: when running he leans forward and bounces
    if(mo){const p=dancing>=0||achoo>=0||fallPhase?0:clamp(mo.step*2.2,0,1);running=lerp(running,p?mo.run:0,1-Math.exp(-dt*6));if(p){stride=lerp(stride,p*(1+.9*running),1-Math.exp(-dt*9));steps+=dt*lerp(8.5,17,running)*(.5+.5*p);const s=Math.sin(steps),a=Math.min(1,stride);bob=a*lerp(.12,.95,running)*Math.abs(s);roll=a*lerp(.065,.075,running)*s;pose=[lerp(.12,.85,running)+lerp(.22,.4,running)*s,lerp(.12,.85,running)-lerp(.22,.4,running)*s]}
      sittingTarget=lerp(sittingTarget,mo.seated&&!phase&&!fallPhase&&achoo<0&&dancing<0?1:0,1-Math.exp(-dt*7));if(sittingTarget>.3&&waving<0)pose=[.05,.05]}
    if(comeback==='walks'||forward){bob=.10*Math.abs(Math.sin(steps))*stride;roll=.065*Math.sin(steps)*stride;pose=[.12+.22*Math.sin(steps),.12-.22*Math.sin(steps)]}
    if(comeback==='walks'||achoo>=0){travel[0]=walking[0];travel[1]=walking[1]}else{const k=Math.exp(-dt*7);travel[0]*=k;travel[1]*=k}
    // more than four jumps: he puffs, sits down and won't hear of it for a while
    if(tired>=0){tired+=dt;noTimer=Math.max(0,noTimer-dt);puff-=dt;pose=[.10-.06*sitting,.10-.06*sitting]
      if(puff<0&&tired<REST-1.5){t1.set(0,5.35,3.1).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld);t2.set(0,5.0,6).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld);t1.project(cam);t2.project(cam);if(Math.abs(wrapAngle(yaw.x))<1.5)onEvent('puff',(t1.x+1)/2,(1-t1.y)/2,(t2.x-t1.x)/2,(t1.y-t2.y)/2,tired<1);squash.v-=1.1;headX.v+=1.6;puff=tired<2?1.5:3.4+Math.random()*1.5}
      if(tired>REST){tired=-1;squash.v+=2.5;earR.v-=2.5;earL.v+=2.5}}
    sitting=gentle(tired>=0?Math.min((tired-1.3)/.6,(REST-tired)/.6):0); if(mo)sitting=Math.max(sitting,sittingTarget<.01?0:sittingTarget)
    const panting=tired>=0?live*Math.sin(tired*7.5)*Math.max(.35,1-tired/9):0
    const dizzy=fallPhase==='falls'||fallPhase==='land'; jolt*=Math.exp(-dt*7)
    const aria=phase==='up'?clamp(jumpY/1.2,0,1):0
    // arms and wave
    const fly=spinPhase?Math.min(.8,spinPhase*.6):0; let bd=.05*resp+.95*aria+fly, bs=.05*resp+.95*aria+fly, tz=0; if(pose){[bd,bs]=pose} if(mo){const b=!fallPhase&&achoo<0&&dancing<0&&waving<0?mo.arms:null,e=1-Math.exp(-dt*11);armFwdR=lerp(armFwdR,b?.[0]?b[0][0]:0,e);armFwdL=lerp(armFwdL,b?.[1]?b[1][0]:0,e);if(b?.[0])bd=b[0][1];if(b?.[1])bs=b[1][1];fold=lerp(fold,mo.fold,e)} {const e=1-Math.exp(-dt*14);if(D||!mo){armFwdR=lerp(armFwdR,0,e);armFwdL=lerp(armFwdL,0,e);fold=lerp(fold,D?D.bend:0,e)}} if(waving>=0){waving+=dt;const e=Math.min(1,waving/.25)*Math.min(1,Math.max(0,(2.3-waving)/.3));bd=e*(1.16+.30*Math.sin(waving*13));tz=-.10*e;if(waving>2.3)waving=-1}
    if(fallPhase==='stagger'||fallPhase==='falls'){bd=1.05+.35*Math.sin(clockT*19);bs=1.05+.35*Math.cos(clockT*17)}else if(fallPhase==='land'){bd=1.0;bs=.35+.05*resp} armR.m=bd;armL.m=bs;armR.step(dt);armL.step(dt)
    // cuddle
    if(selfTurn>0){selfTurn-=dt;const b=canvas.getBoundingClientRect(),p=V(Math.sin(clockT*9)*.8,8.3,1).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld).project(cam);scratch(b.left+(p.x+1)/2*b.width,b.top+(1-p.y)/2*b.height,(world?world.screenWidth():b.width)*dt*1.3)}
    petting=Math.max(0,petting-dt); if(petting<=0)pleasure=Math.max(0,pleasure-dt*.7); const happyT=joy||(pleasure>.22&&(petting>0||pleasure>.6))?1:0, pushes=petting>0?clamp((hand[0]-.5)*2.2,-1,1):0; tz-=pushes*.10; happy.m=happyT;happy.step(dt);blush.m=happyT;blush.step(dt); if(happyT){tz+=.05*Math.sin(clockT*7);earR.m=-.30;earL.m=.30}else{earR.m=-.02*resp;earL.m=.02*resp}
    earR.step(dt);earL.step(dt)
    // gaze
    let gx,gy; const rec=clockT-aim.when<4
    if(grip){t1.copy(tail[grip.k].p).applyMatrix4(body.matrixWorld).project(cam);gx=t1.x;gy=t1.y}
    else if(rec){gx=aim.x;gy=aim.y}else{if((wander[2]-=dt)<0)wander=[(Math.random()-.5)*1.6*live,(Math.random()*.6)*live,1.5+Math.random()*2.5];[gx,gy]=wander}
    const asp=cam.aspect, hy=.12; let yw=Math.atan2(clamp(gx*asp,-3,3),1.05), pt=Math.atan2(clamp(gy-hy,-2.5,2.5),1.5)
    if(world&&!grip){if(mo.aim){t1.copy(mo.aim).sub(root.position);yw=Math.atan2(t1.x,t1.z);pt=Math.atan2(t1.y/K-6.5,Math.hypot(t1.x,t1.z)/K)}else{yw=yaw.x+wander[0]*.8;pt=wander[1]*.3}}
    let rel=yw-yaw.x; rel=Math.atan2(Math.sin(rel),Math.cos(rel)); if(Math.abs(rel)>1.9)rel=0
    headY.m=clamp(rel*.55,-.62,.62)*(calm?.4:1);headX.m=clamp(-pt*.38,-.20,.26)+.02*resp-.10*happyT*-1;headZ.m=tz; if(fallPhase){headY.m=dizzy?.10:0;headX.m=dizzy?-.04:0;headZ.m=fallPhase==='land'?.05*Math.sin(clockT*2.6):fallPhase==='stagger'?.16*live*Math.sin(clockT*8.5+1):0}
    if(turnedAway!==null)headY.m=turnedAway;if(mo&&!fallPhase&&achoo<0){headX.m+=mo.head[0]-.26*running;headY.m+=mo.head[1];headZ.m+=mo.head[2];if(running>.3){earR.m=-.34*running;earL.m=.34*running}}if(D){headX.m=D.tX+.02*resp;headY.m=D.tY;headZ.m=D.tZ}
    if(tired>=0){headY.m=noTimer>0?.34*Math.sin(noTimer*20):headY.m*.35;headX.m=(noTimer>0?.02:.15)+.03*panting;headZ.m=noTimer>0?0:.05*sitting;earR.m=-.16;earL.m=.16}
    if(mo?.ears){earR.m=lerp(earR.m,-.95,mo.ears);earL.m=lerp(earL.m,.95,mo.ears)}
    let lid=mo?.lids||0; if(tired>=0)lid=noTimer>0?1:.46+.05*panting
    let sm=mo?.muzzle||[0,0,0,1,1] // face: x and y shift, rotation, width, height
    if(achoo>=0){const e=achoo,d=e-ACHOO;headY.m*=e<ACHOO?.3:.6
      if(e<1.25){const k=Math.sin(Math.PI*clamp(e/1.25,0,1));sm=e<.10||e>1.16?[0,.03,0,1,1]:e<.63?[-.30,.10,-.20,.74,1.12]:[.30,.10,.20,.74,1.12];headX.m=.02;headZ.m=e<.63?.05*k:-.05*k;lid=.16+.26*k}
      else if(d<0){const k=clamp((e-1.25)/.7,0,1);headX.m=-.10-.32*k;sm=[0,.16*k,0,1-.26*k,1-.14*k];lid=.3+.6*k*k+.10*Math.sin(e*30);squash.m=1+.08*k;earR.m=-.24*k;earL.m=.24*k}
      else if(d<.42){if(!banged){banged=true;headX.v+=10;earR.v+=6;earL.v-=6;jolt=.35;tail.forEach((c,k)=>c.v.y+=k*1.6);t1.set(0,5.75,3).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld);t2.set(0,4.4,6.5).applyMatrix4(body.matrixWorld);t1.project(cam);t2.project(cam);onEvent('achoo',(t1.x+1)/2,(1-t1.y)/2,(t2.x-t1.x)/2,(t1.y-t2.y)/2)}headX.m=.36;squash.m=1;lid=1;sm=[0,-.04,0,1.14,1.18]}
      else{squash.m=1;headX.m=0;if(d<1.15){const k=1-(d-.42)/.73;headY.m=.28*Math.sin((d-.42)*22)*k;sm=d<.8?[.14,.05,.10,.86,1.05]:[0,0,0,1,1];lid=d<.7?1:0}}}
    SM.forEach((m,i)=>{m.m=sm[i];m.step(dt)})
    headY.step(dt);headX.step(dt);headZ.step(dt);eyeX.m=clamp((rel-headY.x)*.42,-.20,.20);eyeY.m=clamp((pt+headX.x)*.36,-.17,.19);{const l=Math.hypot(eyeX.m,eyeY.m);if(l>.19){eyeX.m*=.19/l;eyeY.m*=.19/l}}if(achoo>=0&&achoo<1.25){eyeX.m=0;eyeY.m=-.17} eyeX.step(dt);eyeY.step(dt);pupil.step(dt)
    if(!world&&!comeback&&quiet>2.5&&(calm||Math.abs(wrapAngle(yaw.x))<=1.15)){const g=home+TURN*Math.round((yaw.m-home)/TURN);yaw.m=lerp(yaw.m,g,dt*.5)}
    yaw.step(dt);squash.step(dt);tiltBy.m=grip?clamp((grip.m.x-NODES[grip.k].x)*-.03,-.10,.10):0;tiltBy.step(dt)
    // eyelids
    blink-=dt; const b=blink<.18?Math.sin(clamp((.18-blink)/.18,0,1)*Math.PI):0; if(blink<0)blink=1.8+Math.random()*3.5
    u.uEyes.value.set(happy.x>.05?0:clamp(Math.max(b*live,lid),0,1),clamp(happy.x,0,1),dizzy?1:0,(clockT*.55)%1);u.uBlush.value=clamp(blush.x,0,1);u.uWink.value=D?D.wink:0;if(mo)u.uCross.value=lerp(u.uCross.value,mo.crossEyed,1-Math.exp(-dt*10));u.uPupils.value.set(eyeX.x,eyeY.x,clamp(pupil.x,.6,1.25),0)
    // bones
    const s=squash.x*(1+.006*resp+.018*panting),l=1/Math.sqrt(s); m1.makeRotationZ(tiltBy.x+roll);if(running>.01||mo?.kick>0||fold>.005)m1.multiply(m2.makeRotationX(fold+.36*running-.16*Math.sin(Math.PI*clamp(mo?.kick||0,0,1))));m2.makeScale(l,s,l);B[0].makeTranslation(D?D.side:0,jumpY+bob-.46*sitting,0).multiply(m1).multiply(m2)
    // the hips move on their own: the body turns around the neck and the head stays where it is
    if(D)B[0].multiply(m1.makeTranslation(0,4.2,0)).multiply(m1.makeRotationZ(Math.atan2(D.hips,3))).multiply(m1.makeRotationX(Math.atan2(D.pelvis,3))).multiply(m1.makeTranslation(0,-4.2,0))
    t1.copy(NECK).applyMatrix4(B[0]).sub(NECK); const sq=lerp(1,s,.45),sl=1/Math.sqrt(sq); m1.makeTranslation(t1.x,t1.y,t1.z);m2.makeTranslation(0,NECK.y,0).multiply(new T.Matrix4().makeScale(sl,sq,sl)).multiply(new T.Matrix4().makeTranslation(0,-NECK.y,0));const H=new T.Matrix4().multiplyMatrices(m1,m2)
    pivot(B[1],H,NECK,headX.x,headY.x,headZ.x+tiltBy.x+roll*.4);pivot(B[16],B[1],MUZZLE,0,SM[0].x*.35,SM[2].x);B[16].multiply(m1.makeTranslation(MUZZLE.x+SM[0].x,MUZZLE.y+SM[1].x,MUZZLE.z)).multiply(m2.makeScale(SM[3].x,SM[4].x,1)).multiply(m1.makeTranslation(-MUZZLE.x,-MUZZLE.y,-MUZZLE.z)); pivot(B[2],B[1],EAR_R,0,0,earR.x);pivot(B[3],B[1],EAR_L,0,0,earL.x);pivot(B[4],B[0],SHOULDER_R,0,-armFwdR,armR.x);pivot(B[5],B[0],SHOULDER_L,0,armFwdL,-armL.x)
    // when dancing the arms bend: from shoulder to paw there is a chain of five bones (17-21 right, 22-26 left)
    hands=lerp(hands,dancing>=0?1:0,1-Math.exp(-dt*12)); if(hands>.004)HANDS.forEach(m=>m.step(dt))
    u.uArms.value=hands>.004?hands:0;u.uArmpit.value=u.uArms.value;arm(4,17,1,SHOULDER_R,0);arm(5,22,-1,SHOULDER_L,4)
    {const p=Math.sin(steps),q=Math.cos(steps);pivot(B[14],B[0],HIP_R,-p*.42*stride-1.34*sitting-(mo?.kick>0?1.5*Math.sin(Math.PI*mo.kick)-.7*Math.sin(Math.PI*2*Math.min(.5,mo.kick)):0),.26*sitting,0);pivot(B[15],B[0],HIP_L,p*.42*stride-1.34*sitting,-.26*sitting,0)
      const up=q*.42*stride;B[14].multiply(m1.makeTranslation(0,Math.max(0,up),0));B[15].multiply(m1.makeTranslation(0,Math.max(0,-up),0))
      // when dancing the feet stay on the ground: the leg tilts and shortens to reach them
      if(D){[[14,HIP_R,D.fR,D.kR,D.raiseR],[15,HIP_L,-D.fL,D.kL,D.raiseL]].forEach(([i,a,outside,knee,raise])=>{t1.copy(a).applyMatrix4(B[0]);const dx=a.x+outside-t1.x,h=Math.max(.5,t1.y-D.leap-jumpY-raise);B[i].makeTranslation(t1.x,t1.y+.3*knee,t1.z).multiply(m1.makeRotationZ(Math.atan2(dx,h)*(1-knee))).multiply(m1.makeRotationX(-1.3*knee)).multiply(m1.makeScale(1,lerp(clamp(Math.hypot(dx,h)/a.y,.45,1.5),1,knee),1)).multiply(m1.makeTranslation(-a.x,-a.y,-a.z))})}
      u.uPupils.value.w=sitting
      if(sitting){const k=1-.16*sitting;[[14,HIP_R],[15,HIP_L]].forEach(([i,a])=>B[i].premultiply(m1.makeTranslation(-.2*Math.sign(a.x)*sitting,0,0)).multiply(m1.makeTranslation(a.x,a.y,a.z)).multiply(m2.makeScale(k,k,k)).multiply(m1.makeTranslation(-a.x,-a.y,-a.z)))}}
    // tail: chain of points with springs
    const cheerful=happyT||waving>=0||dancing>=0, w=Math.sin(clockT*(cheerful?9:1.7))*(cheerful?.20:.07)*live*(1-stiff)
    if(grip){t1.copy(NODES[grip.k]).sub(NODES[0]).normalize();t2.copy(grip.m).sub(grip.s).sub(NODES[0]);t2.z=Math.min(t2.z,.1);t2.normalize();qr.setFromUnitVectors(t1,t2);const a=2*Math.acos(clamp(qr.w,-1,1)),s=Math.sin(a/2)||1;RX.m=clamp(qr.x/s*a,-.45,.45);RY.m=clamp(qr.y/s*a,-.5,.5);RZ.m=clamp(qr.z/s*a,-.85,.42)}else ROT.forEach(m=>m.m=0)
    ROT.forEach(m=>{m.k=grip?300:130;m.d=grip?28:8;m.step(dt)}); ax.set(RX.x,RY.x,RZ.x);const ang=ax.length();qr.setFromAxisAngle(ang?ax.multiplyScalar(1/ang):ax.set(0,0,1),ang)
    stiff=grip||ang>.05||Math.hypot(RX.v,RY.v,RZ.v)>.35?Math.min(1,stiff+dt*12):Math.max(0,stiff-dt*2.2)
    for(let k=0;k<NN;k++){const f=k/(NN-1),a=w*f*1.4,p=rest[k].copy(NODES[k]);t1.copy(p).sub(NODES[0]);p.set(NODES[0].x+t1.x*Math.cos(a)-t1.y*Math.sin(a),NODES[0].y+t1.x*Math.sin(a)+t1.y*Math.cos(a),p.z+w*f*1.2);p.sub(NODES[0]).applyQuaternion(qr).add(NODES[0]);p.applyMatrix4(B[0])
      const c=tail[k];if(k===0){c.p.copy(p);continue}const kk=lerp(420,95,f);t1.copy(p).sub(c.p).multiplyScalar(kk);c.v.addScaledVector(t1,dt).multiplyScalar(Math.exp(-dt*7));c.p.addScaledVector(c.v,dt)}
    for(let g=0;g<6;g++)for(let k=1;k<NN;k++){const a=tail[k-1].p,b=tail[k].p,L=NODES[k].distanceTo(NODES[k-1]);t1.copy(b).sub(a);const d=t1.length()||1,e=(d-L)/d*.9,act=k===1?0:.5,fb=1-act;a.addScaledVector(t1,e*act);b.addScaledVector(t1,-e*fb)
      if(k>1){const x=b.x/2.35,y=(b.y-2.4-jumpY-bob)/2.9,z=b.z/2.0,rr=Math.hypot(x,y,z);if(rr<1)b.z-=(1-rr)*1.2}}
    if(stiff)for(let k=1;k<NN;k++){tail[k].p.lerp(rest[k],stiff);tail[k].v.multiplyScalar(1-stiff)}
    for(let k=0;k<NN;k++){t1.copy(tail[Math.min(NN-1,k+1)].p).sub(tail[Math.max(0,k-1)].p).normalize();if(k===0){B[6].copy(B[0]);continue}qt.setFromUnitVectors(TAN[k],t1);if(stiff)qt.slerp(qr,stiff);B[6+k].makeTranslation(tail[k].p.x,tail[k].p.y,tail[k].p.z).multiply(m1.makeRotationFromQuaternion(qt)).multiply(m2.makeTranslation(-NODES[k].x,-NODES[k].y,-NODES[k].z))}
    // tilt around the edge of the foot; meanwhile the feet slide, so he stays in frame
    const PX=1.35,sc=-5.0*clamp(tilt/1.13,0,1)**1.3; body.quaternion.setFromAxisAngle(ax.set(0,0,1),-tilt).multiply(qt.setFromAxisAngle(ax.set(0,1,0),yaw.x-(world?front:0)))
    if(world){const x=PX+sc-PX*Math.cos(tilt);body.quaternion.premultiply(qt.setFromAxisAngle(ax.set(0,1,0),front));body.position.set(x*Math.cos(front)+travel[0],PX*Math.sin(tilt)*(tilt>0?1:0),travel[1]-x*Math.sin(front));root.updateMatrixWorld()}
    else{body.position.set(PX+sc-PX*Math.cos(tilt)+travel[0],PX*Math.sin(tilt)*(tilt>0?1:0),travel[1]); body.updateMatrixWorld()}
    stars.visible=dizzy||(fallPhase==='raise'&&fallT<.35)
    if(stars.visible){const e=fallPhase==='land'?Math.min(1,fallT*4+.3):fallPhase==='raise'?Math.max(0,1-fallT/.35):.3;t3.set(0,6.9,0).applyMatrix4(B[1]).applyMatrix4(body.matrixWorld);stars.children.forEach((g,i)=>{const a=clockT*2.5+i*Math.PI/3;g.position.set(t3.x+K*Math.cos(a)*3.9,t3.y+K*(3.1+Math.sin(a)*-.75+Math.sin(clockT*5+i*2)*.18),t3.z+K*Math.sin(a)*3.9);g.quaternion.copy(cam.quaternion);g.rotateZ(Math.sin(clockT*3+i)*.35);g.scale.setScalar(K*e*(1+.12*Math.sin(clockT*6+i*1.7)))})}
    if(!world)cam.position.y=8.4+Math.sin(clockT*62)*.22*jolt*live}
  if(world)return {...az,root,u,K,yaw,step,hit,press,move,release,
    stop(){waving=-1}, free:()=>!(fallPhase||phase||spinPhase||achoo>=0||dancing>=0||tired>=0||waving>=0||down), inAir:()=>!!phase, touched:()=>!!down||selfTurn>0||pleasure>.3,
    point:(b,p,out=V())=>out.set(...p).applyMatrix4(B[b]).applyMatrix4(body.matrixWorld), stopDancing(){dancing=-1}, isDancing:()=>dancing>=0, state:()=>({fallPhase,phase,spinPhase,achoo,dancing,tired,waving,sitting,running,stride,yaw:yaw.x})}
  let sharpness=1;function measure(){const b=canvas.getBoundingClientRect(),w=Math.max(1,b.width),hh=Math.max(1,b.height);r.setPixelRatio(Math.max(.75,Math.min(devicePixelRatio||1,2)*sharpness));r.setSize(w,hh,false);cam.aspect=w/hh;cam.fov=w<hh?2*Math.atan(Math.tan(13.3*Math.PI/180)*hh/w)*180/Math.PI:26.6;cam.updateProjectionMatrix()}
  new ResizeObserver(measure).observe(canvas);measure()
  let slowFrames=0,tally=0;const measurePace=ms=>{if(ms>250)return;tally++;if(ms>27)slowFrames++;if(tally<45)return;if(slowFrames>25&&sharpness>.4){sharpness*=.75;measure()}tally=slowFrames=0}
  let prev=0;new IntersectionObserver(e=>{vis=e[0].isIntersecting;prev=0}).observe(canvas)
  const draw=()=>r.render(scene,cam)
  let still=false;const loop=t=>{requestAnimationFrame(loop);if(!vis||document.hidden||still){prev=0;return}if(prev)measurePace(t-prev);let d=prev?Math.min(.05,(t-prev)/1000):.016;prev=t;for(const k=Math.ceil(d/.0085),e=d/k;d>1e-5;d-=e)step(e);draw()}
  canvas.addEventListener('webglcontextlost',()=>{still=true;onEvent('onLost')})
  // materials are prepared first, then he starts from the same pose as the still image
  const ready=r.compileAsync(scene,cam).then(()=>{step(1/120);draw();requestAnimationFrame(loop)})
  return {...az,ready,_:{step,draw,freeze:v=>still=v,hit,state:()=>({tired,sitting,jumps,comeback,dancing,quiet,travel:[...travel],jumpY,waving,petting,pleasure,achoo,fallPhase,tilt,spins,stiff,rot:[RX.x,RY.x,RZ.x],phase,grip:!!grip,yaw:yaw.x,head:[headY.x,headX.x],eyes:[eyeX.x,eyeY.x],tail:tail[NN-1].p.toArray(),info:r.info.render}),screen:(b,p)=>{const w=V(...p).applyMatrix4(B[b]).applyMatrix4(body.matrixWorld).project(cam),k=canvas.getBoundingClientRect();return[k.left+(w.x+1)/2*k.width,k.top+(1-w.y)/2*k.height]},tail,yaw,NODES}}}
