// Ball, butterflies and everything that flies: pollen, petals, smoke, fireflies (spec §51.3).
import * as T from 'three'
import {c,INK,makeMaterial,Sketch,edgeMat} from './paint.js'
import {alt,slope,blooming,BLOOM,LAKE} from './ground.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), rand=(a,b)=>a+Math.random()*(b-a)
// types: 0 pollen, 1 petal, 2 smoke, 3 touch ring, 4 firefly, 5 drop, 6 tea
export function particles(u,scene,calm){
  const N=220,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute(new Array(18).fill(0).map((_,i)=>i%3===1?1:0),3))
  const A=new T.InstancedBufferAttribute(new Float32Array(N*4),4),B=new T.InstancedBufferAttribute(new Float32Array(N*4),4);A.usage=B.usage=T.DynamicDrawUsage;g.setAttribute('where',A);g.setAttribute('how',B)
  const m=new T.Mesh(g,makeMaterial(u,{side:T.DoubleSide,transparent:true,depthWrite:false,vert:'attribute vec4 where; attribute vec4 how; varying vec2 vF; varying vec4 vK;',nor:'vec3 objectNormal=vec3(0.,1.,0.);',
    pos:`vec3 dx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), dy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); if(how.x>2.5&&how.x<3.5){dx=vec3(1.,0.,0.);dy=vec3(0.,0.,1.);} float an=how.z, ca=cos(an), sa=sin(an); vec2 q=mat2(ca,-sa,sa,ca)*position.xy; if(how.x>.5&&how.x<1.5)q.x*=.35+.65*abs(cos(an*1.7)); vec3 transformed=where.xyz+(dx*q.x+dy*q.y)*where.w; vF=position.xy; vK=how;`,
    fr:'varying vec2 vF; varying vec4 vK;',frag:`int k=int(vK.x+.5); float r=length(vF), a=atan(vF.y,vF.x), w=.045*sin(a*5.+vK.w*40.)+.05*sin(a*3.+vK.w*17.); alpha=vK.y*(k==0||k==1?ss(1.2,3.,distance(cameraPosition,vW)):1.);
      if(k==0){ alpha*=ss(.95,.55,r+w); col=mix(${c('#ffe27a')},${c('#ffc83a')},ss(.3,.9,r)); col=mix(col,${c('#c98a2e')},ss(.10,.02,abs(r+w-.74))*.35); light=uNight*.5; }
      else if(k==1){ float e=length(vF/vec2(1.,.55)); if(e>1.) discard; col=vK.w<.33?${c('#f59db0')}:vK.w<.66?${c('#fffdf6')}:${c('#8fb6ee')}; col=mix(col,${INK},ss(.76,.92,e)*.7); }
      else if(k==2){ float e=r+w; if(e>.95) discard; col=mix(vec3(1.),${c('#dfe3f0')},ss(-.2,.8,-vF.y)); col=mix(col,${INK},ss(.80,.92,e)*.55); }
      else if(k==3){ float e=abs(r-.8+w*.2); if(e>.16) discard; col=mix(${c('#fffdf6')},${INK},ss(.06,.13,e)); light=.6; }
      else if(k==4){ alpha*=ss(1.,.0,r)*.8; if(r<.24) alpha=vK.y; col=mix(${c('#ffe88a')},vec3(1.,1.,.85),ss(.3,.1,r)); light=1.; }
      else { float e=length(vF*vec2(1.5,1.)); if(e>.9) discard; col=mix(vK.x>5.5?${c('#d99a4e')}:${c('#c4ecf8')},${INK},ss(.68,.85,e)*.6); }`}))
  m.frustumCulled=false;m.renderOrder=5;scene.add(m)
  const L=Array.from({length:N},()=>({k:0,t:9,life:1,p:V(),v:V(),s:.1,s1:.1,r:0,w:0,o:0,f:Math.random()}));let i=0
  const spawn=(k,p,v,s,s1,life,o=1)=>{const x=L[i=(i+1)%(N-26)];Object.assign(x,{k,t:0,life,s,s1,o,r:rand(0,6),w:rand(-2,2),f:Math.random()});x.p.copy(p);x.v.copy(v)}
  // the last 26 are fireflies: they live only at night around LYKYOU
  const LU=L.slice(N-26);LU.forEach(x=>{x.k=4;x.life=1e9;x.t=0;x.s=x.s1=.05})
  const q=V(),w=V()
  return {spawn,
    pollen(p,howMany,strength=1){for(let j=0;j<howMany;j++){q.set(p.x+rand(-.35,.35),p.y+rand(.12,.35),p.z+rand(-.35,.35));spawn(0,q,w.set(rand(-.5,.5),rand(.35,1.1)*strength,rand(-.5,.5)),rand(.03,.06),rand(.09,.20),rand(1.4,2.8),.9)}},
    petals(p,howMany){for(let j=0;j<howMany;j++){q.set(p.x+rand(-.3,.3),p.y+rand(.2,.4),p.z+rand(-.3,.3));spawn(1,q,w.set(rand(-.9,.9),rand(1,2.3),rand(-.9,.9)),.045,.045,rand(1.6,2.8))}},
    smoke(p){spawn(2,p,w.set(.10,.42,.05),.10,.42,5.5,.95)},
    tap(p){spawn(3,q.copy(p).setY(p.y+.06),w.set(0,0,0),.08,.42,.7)},
    splashes(p,howMany,f=1,tea){for(let j=0;j<howMany;j++)spawn(tea?6:5,p,w.set(rand(-1.2,1.2)*f,rand(1.6,3.2)*f,rand(-1.2,1.2)*f),.05*(tea?.7:1),.04,.8)},
    drop(p,v,tea){spawn(tea?6:5,p,v,tea?.022:.055,tea?.02:.045,tea?.32:1.1)},
    steam(p){spawn(2,q.set(p.x+rand(-.03,.03),p.y,p.z+rand(-.03,.03)),w.set(rand(-.03,.03),.22,0),.018,.075,1.5,.65)},
    step(dt,t,wolf){L.forEach((x,j)=>{x.t+=dt;const a=x.t/x.life
      if(x.k===4){if(x.p.distanceTo(wolf)>13||!x.g){x.g=1;const an=rand(0,6.28),r=rand(2,11);x.p.set(wolf.x+Math.cos(an)*r,0,wolf.z+Math.sin(an)*r)}const n=calm?.2:1;x.p.x+=Math.sin(t*.7+x.f*40)*.35*dt*n;x.p.z+=Math.cos(t*.6+x.f*63)*.35*dt*n;x.p.y=Math.max(alt(x.p.x,x.p.z),LAKE.water)+.55+.45*Math.sin(t*.5+x.f*20);x.o=u.uNight.value*Math.max(0,.55+.6*Math.sin(t*1.3+x.f*50))}
      else if(a<1){if(x.k===0){x.v.multiplyScalar(Math.exp(-dt*1.5));x.p.x+=Math.sin(t*2+x.f*30)*.12*dt;x.p.z+=.10*dt}else if(x.k===1){x.v.multiplyScalar(Math.exp(-dt*2.2));x.v.y-=dt*1.3;x.p.x+=Math.sin(t*4+x.f*30)*.4*dt;if(x.p.y<alt(x.p.x,x.p.z)+.05)x.v.y=Math.max(0,x.v.y)}else if(x.k>=5)x.v.y-=9*dt;x.p.addScaledVector(x.v,dt);x.r+=x.w*dt}
      const live=x.k===4||a<1,s=live?x.s+(x.s1-x.s)*Math.sqrt(Math.min(1,x.k===4?1:a)):0;A.setXYZW(j,x.p.x,x.p.y,x.p.z,s);B.setXYZW(j,x.k,live?(x.k===4?Math.min(1,x.o):x.o*Math.min(1,(1-a)*2.6)*Math.min(1,x.t*12)):0,x.r,x.f)});A.needsUpdate=B.needsUpdate=true}}
}
export const RP=.2
export function football(u,scene,{play,part}){
  const PHI=1.618034,v=[];for(const a of[-1,1])for(const b of[-PHI,PHI])v.push([0,a,b],[a,b,0],[b,0,a]);const n=Math.hypot(1,PHI)
  const g=new Sketch().ball(RP,{edge:.016},4,0).geo(),m=new T.Mesh(g,makeMaterial(u,{vert:'varying vec3 vO;',pos:'vec3 transformed=position; vO=normalize(position);',fr:'varying vec3 vO;',
    frag:`float d=0.; int k=0; ${v.map((p,i)=>`{float q=dot(vO,vec3(${p.map(x=>(x/n).toFixed(4)).join()})); if(q>d){d=q;k=${i%3};}}`).join('')} vec3 t=k==0?${c('#ffcb45')}:k==1?${c('#7cc4ee')}:${c('#f28b95')}; float w=ns(vO*2.); col=mix(${c('#fffdf6')},t,ss(.905,.915,d+(w-.5)*.03)); col=mix(col,${INK},ss(.012,.005,abs(d-.910+(w-.5)*.03))*.9); col=tones(col,bw,w)*(1.+(ns(vO*7.)-.5)*.16);`}))
  m.castShadow=true;m.add(new T.Mesh(g,edgeMat(u)));scene.add(m)
  const p=m.position,vel=V(),axis=V(),q=new T.Quaternion();p.set(2.6,1.4,7.4);let caught=false,underwater=false
  return {p,vel,m,get caught(){return caught},
    grabIt(){caught=true;vel.set(0,0,0)},release(v){caught=false;vel.copy(v)},shoot(a,f,up){vel.set(Math.sin(a)*f,up,Math.cos(a)*f);play('ball',1)},
    nearby(x,z){p.set(x,alt(x,z)+3.2,z);vel.set(0,0,0);caught=false},
    step(dt,trunks){if(caught)return
      const land=alt(p.x,p.z)+RP,water=LAKE.water+RP*.55,dl=Math.hypot(p.x-LAKE.x,p.z-LAKE.z),inWater=dl<8&&land-RP<LAKE.water-.05
      vel.y-=9.5*dt;p.addScaledVector(vel,dt)
      if(inWater&&p.y<water){if(!underwater&&vel.y<-1){play('splash');part.splashes(p,12);const k=u.uRings.value;k.push(k.shift().set(p.x,p.z,0,1))}underwater=true;vel.y+=(water-p.y)*40*dt+9.5*dt;vel.multiplyScalar(Math.exp(-dt*2.2));vel.x+=(p.x-LAKE.x)/(dl||1)*dt*1.5;vel.z+=(p.z-LAKE.z)/(dl||1)*dt*1.5}
      else{underwater=false;const h=alt(p.x,p.z)+RP;if(p.y<h){const[a,b]=slope(p.x,p.z),N=axis.set(-a,1,-b).normalize(),vn=vel.dot(N);p.y=h;if(vn<0){vel.addScaledVector(N,-vn*(vn<-1.1?1.58:1));if(vn<-1.4)play('ball',Math.min(1,-vn/7))}vel.x-=a*6*dt;vel.z-=b*6*dt;const f=Math.exp(-dt*(.75+(Math.hypot(vel.x,vel.z)<.5?2.5:0)));vel.x*=f;vel.z*=f}}
      const bumpInto=(x,z,r)=>{const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<r+RP&&d>0){const nx=dx/d,nz=dz/d,vn=vel.x*nx+vel.z*nz;p.x=x+nx*(r+RP);p.z=z+nz*(r+RP);if(vn<0){vel.x-=nx*vn*1.6;vel.z-=nz*vn*1.6;if(vn<-1.5)play('ball',.5)}}}
      for(const[x,z,r]of trunks)if(p.y<alt(x,z)+2)bumpInto(x,z,r*.5)
      // the cabin is a rectangle
      if(p.y<3){const ax=2.45+RP,z0=-2-RP,z1=3.3+RP;if(Math.abs(p.x)<ax&&p.z>z0&&p.z<z1){const l=[[ax-Math.abs(p.x),0],[p.z-z0,1],[z1-p.z,2]].sort((a,b)=>a[0]-b[0])[0][1];if(l===0){const s=Math.sign(p.x)||1;p.x=s*ax;vel.x=s*Math.abs(vel.x)*.6}else if(l===1){p.z=z0;vel.z=-Math.abs(vel.z)*.6}else{p.z=z1;vel.z=Math.abs(vel.z)*.6}}}
      const vv=Math.hypot(vel.x,vel.z);if(vv>.02){axis.set(vel.z/vv,0,-vel.x/vv);m.quaternion.premultiply(q.setFromAxisAngle(axis,vv*dt/RP))}}}
}
export function butterflies(u,scene,calm){
  const N=9,g=new T.InstancedBufferGeometry(),p=[];for(const s of[-1,1])p.push(0,0,-1,s,0,-1,s,0,1, 0,0,-1,s,0,1,0,0,1);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3))
  const D=new T.InstancedBufferAttribute(new Float32Array(N*4),4),A=new T.InstancedBufferAttribute(new Float32Array(N*4),4);D.usage=A.usage=T.DynamicDrawUsage;g.setAttribute('where',D);g.setAttribute('how',A)
  const m=new T.Mesh(g,makeMaterial(u,{side:T.DoubleSide,vert:'attribute vec4 where; attribute vec4 how; varying vec2 vF; varying float vK;',nor:'vec3 objectNormal=vec3(0.,1.,0.);',
    pos:'float al=how.x; vec3 q=vec3(position.x*cos(al),abs(position.x)*sin(al),position.z)*how.z; float ca=cos(where.w), sa=sin(where.w); vec3 transformed=where.xyz+vec3(q.x*ca+q.z*sa,q.y,q.z*ca-q.x*sa); vF=vec2(abs(position.x),position.z); vK=how.y;',
    fr:'varying vec2 vF; varying float vK;',frag:`float up=length((vF-vec2(.50,.38))/vec2(.52,.56)), down=length((vF-vec2(.40,-.42))/vec2(.42,.48)), co=length(vF/vec2(.09,.62)), e=min(up,down); if(min(e,co)>1.) discard; vec3 b=vK<.5?${c('#ffb84d')}:vK<1.5?${c('#8fc3f5')}:vK<2.5?${c('#f7a8bd')}:${c('#fff6d8')}; col=mix(b,${c('#fffdf6')},ss(.35,.2,e)); col=mix(col,${INK},max(ss(.74,.86,e),co<1.?1.:0.)*.9); col=tones(col,max(bw,.4),.5); light=.35;`}))
  m.frustumCulled=false;scene.add(m)
  const F=Array.from({length:N},(_,i)=>({p:V(0,-50,0),m:V(),v:V(),t:0,f:i*1.7,k:i%4,mode:'fly',g:0,ap:0})),q=V()
  const renew=(f,l,r0=3,r1=8)=>{let x,z,j=0;do{const a=rand(0,6.28),r=rand(r0,r1);x=l.x+Math.cos(a)*r;z=l.z+Math.sin(a)*r}while(blooming(x,z)<BLOOM&&++j<14);f.m.set(x,Math.max(alt(x,z),LAKE.water)+rand(.35,1.15),z);f.t=rand(2,5)}
  return {F,
    nearest(l){return F.reduce((a,b)=>b.p.distanceTo(l)<a.p.distanceTo(l)?b:a)},
    step(dt,t,l,nose){F.forEach((f,i)=>{f.t-=dt
      if(f.p.distanceTo(l)>17){renew(f,l,5,9);f.p.copy(f.m);f.p.y+=2}
      if(f.mode==='nose'){f.p.lerp(nose,1-Math.exp(-dt*9));f.ap=.55+.5*Math.sin(t*3)}
      else{if(f.mode==='fly'&&(f.t<0||f.p.distanceTo(f.m)<.25))renew(f,f.t<-3?l:f.p.distanceTo(l)<9?f.p:l,1,4)
        q.copy(f.m).sub(f.p);const d=q.length(),vm=f.mode==='flees'?3.2:calm?.4:.85;q.multiplyScalar(Math.min(vm,d*2)/(d||1));q.x+=Math.sin(t*2.3+f.f*3)*.45;q.z+=Math.cos(t*2.9+f.f*5)*.45;f.v.lerp(q,1-Math.exp(-dt*3.5));f.p.addScaledVector(f.v,dt);f.p.y=Math.max(f.p.y+Math.sin(t*(calm?2:7)+f.f)*.35*dt,alt(f.p.x,f.p.z)+.2);f.g=Math.atan2(f.v.x,f.v.z);f.ap=.25+.95*Math.sin(t*(calm?6:19)+f.f*2)}
      D.setXYZW(i,f.p.x,f.p.y,f.p.z,f.g);A.setXYZW(i,f.ap,f.k,.088,0)});D.needsUpdate=A.needsUpdate=true}}
}
