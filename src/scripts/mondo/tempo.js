// Temporale (spec R-MON-13 e R-MON-17): nuvole, pioggia, tuoni lontani e, alla fine, l'arcobaleno. I lampi sono schiarite lente, mai flash.
import * as T from 'three'
import {c} from './pittura.js'
import {LAGO} from './terreno.js'
const caso=(a,b)=>a+Math.random()*(b-a)
export function tempo(u,scena,{calmo,piccolo,suona,tuono,cambio}){
  const N=piccolo?340:620,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,0,0,1,1,0,-1,1,0],3))
  g.setAttribute('seme',new T.InstancedBufferAttribute(new Float32Array(N*4).map(()=>Math.random()),4));g.instanceCount=N
  const pioggia=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 seme; uniform float uT,uTempo; uniform vec3 uCam; varying float vA; varying float vY;
      void main(){ vec3 B=vec3(17.,9.,17.), v=vec3(.9,-9.5,.4)*(.85+.3*seme.w), C=uCam+vec3(0.,.6,0.); vec3 p=mod(seme.xyz*B+v*uT-C,B)-B*.5+C; vec3 d=normalize(v), s=normalize(cross(d,cameraPosition-p)); float l=distance(cameraPosition,p);
      p+=d*-position.y*(.30+.22*seme.w)+s*position.x*(.0035+.0011*l); vA=smoothstep(1.2,2.6,l)*step(seme.w,uTempo*1.15-.12); vY=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader:`uniform float uNotte; varying float vA,vY; void main(){ gl_FragColor=vec4(mix(${c('#f4f9ff')},${c('#c9d8f6')},uNotte),vA*.85*smoothstep(0.,.25,vY)*smoothstep(1.,.6,vY));
      #include <colorspace_fragment>
    }`}));pioggia.frustumCulled=false;pioggia.renderOrder=6;pioggia.visible=false;scena.add(pioggia)
  let on=false,t=0,prossimo=0,lampo=9,rombo=-1,cerchi=0,arco=0
  return {get on(){return on},get arco(){return arco},
    inizia(){if(on)return;on=true;t=0;prossimo=3.2;arco=0;cambio(true)},
    finisci(){if(!on)return;on=false;rombo=-1;arco=26;cambio(false)},
    passo(dt,dentro){t+=dt;const k=u.uTempo;k.value+=((on?1:0)-k.value)*(1-Math.exp(-dt*(on?.9:.7)));if(k.value<.004&&!on)k.value=0;pioggia.visible=!dentro&&k.value>.12
      if(on){if((prossimo-=dt)<0){prossimo=caso(7,11);lampo=0;rombo=calmo?.1:caso(.6,1.1)}if(rombo>0&&(rombo-=dt)<=0){suona('tuono',dentro?.6:1);tuono()}if(t>60)this.finisci()}
      // sale in quasi mezzo secondo e svanisce in due: una schiarita, non un flash
      lampo+=dt;u.uLampo.value=calmo?0:Math.min(1,lampo/.45)**2*Math.exp(-Math.max(0,lampo-.45)*1.7)*.42*(lampo<6?1:0)
      if(k.value>.4&&(cerchi-=dt)<0){cerchi=calmo?.9:.22;const a=caso(0,6.28),r=caso(0,5.6),q=u.uCerchi.value;q.push(q.shift().set(LAGO.x+Math.cos(a)*r,LAGO.z+Math.sin(a)*r,0,.35))}
      arco=Math.max(0,arco-dt);const m=arco>0&&k.value<.45?Math.min(1,arco/4):0;u.uArco.value+=(m-u.uArco.value)*(1-Math.exp(-dt*.9))}}
}
