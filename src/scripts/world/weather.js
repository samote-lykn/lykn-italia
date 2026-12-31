// Storm (spec R-MON-13 and R-MON-17): clouds, rain, distant thunder and, at the end, the rainbow. Lightning is a slow glow, never a flash.
import * as T from 'three'
import {c} from './paint.js'
import {LAKE} from './ground.js'
const rand=(a,b)=>a+Math.random()*(b-a)
export function weather(u,scene,{calm,small,play,thunder,changed}){
  const N=small?340:620,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,0,0,1,1,0,-1,1,0],3))
  g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(N*4).map(()=>Math.random()),4));g.instanceCount=N
  const rain=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 seed; uniform float uT,uStorm; uniform vec3 uCam; varying float vA; varying float vY;
      void main(){ vec3 B=vec3(17.,9.,17.), v=vec3(.9,-9.5,.4)*(.85+.3*seed.w), C=uCam+vec3(0.,.6,0.); vec3 p=mod(seed.xyz*B+v*uT-C,B)-B*.5+C; vec3 d=normalize(v), s=normalize(cross(d,cameraPosition-p)); float l=distance(cameraPosition,p);
      p+=d*-position.y*(.30+.22*seed.w)+s*position.x*(.0035+.0011*l); vA=smoothstep(1.2,2.6,l)*step(seed.w,uStorm*1.15-.12); vY=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader:`uniform float uNight; varying float vA,vY; void main(){ gl_FragColor=vec4(mix(${c('#f4f9ff')},${c('#c9d8f6')},uNight),vA*.85*smoothstep(0.,.25,vY)*smoothstep(1.,.6,vY));
      #include <colorspace_fragment>
    }`}));rain.frustumCulled=false;rain.renderOrder=6;rain.visible=false;scene.add(rain)
  let on=false,t=0,nextAt=0,flash=9,rumble=-1,rings=0,rainbow=0
  return {get on(){return on},get rainbow(){return rainbow},
    begin(){if(on)return;on=true;t=0;nextAt=3.2;rainbow=0;changed(true)},
    finish(){if(!on)return;on=false;rumble=-1;rainbow=26;changed(false)},
    step(dt,inside){t+=dt;const k=u.uStorm;k.value+=((on?1:0)-k.value)*(1-Math.exp(-dt*(on?.9:.7)));if(k.value<.004&&!on)k.value=0;rain.visible=!inside&&k.value>.12
      if(on){if((nextAt-=dt)<0){nextAt=rand(7,11);flash=0;rumble=calm?.1:rand(.6,1.1)}if(rumble>0&&(rumble-=dt)<=0){play('thunder',inside?.6:1);thunder()}if(t>60)this.finish()}
      // rises in almost half a second and fades in two: a glow, not a flash
      flash+=dt;u.uGlow.value=calm?0:Math.min(1,flash/.45)**2*Math.exp(-Math.max(0,flash-.45)*1.7)*.42*(flash<6?1:0)
      if(k.value>.4&&(rings-=dt)<0){rings=calm?.9:.22;const a=rand(0,6.28),r=rand(0,5.6),q=u.uRings.value;q.push(q.shift().set(LAKE.x+Math.cos(a)*r,LAKE.z+Math.sin(a)*r,0,.35))}
      rainbow=Math.max(0,rainbow-dt);const m=rainbow>0&&k.value<.45?Math.min(1,rainbow/4):0;u.uRainbow.value+=(m-u.uRainbow.value)*(1-Math.exp(-dt*.9))}}
}
