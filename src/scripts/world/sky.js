// Sky, mountains and light (spec R-MON-6…8): follows the viewer's time, or the day or night chosen with the button.
import * as T from 'three'
import {c,INK} from './paint.js'
const PALETTE={ // top and bottom of the sky, fog at the end of the meadow, tint over everything
  day:['#a4dafb','#e9f7ff','#dcf0f6','#ffffff'], dawn:['#b5cdf3','#ffdccb','#f3dbd8','#ffeeea'], dusk:['#b9b9ea','#ffd0a6','#f6d2b8','#ffe6d2'], night:['#4d6cb4','#a3b8e8','#8ea6da','#a8baec'] }
const STORMY={day:['#8ea3c4','#cfd8e4','#c3cedb','#dbe1ee'],dawn:['#8f9fc4','#d6d3de','#c9c8d6','#dcdcea'],dusk:['#8d92bf','#d8cbd2','#cbc2cf','#dcd6e6'],night:['#465a94','#8595c2','#7b8bb8','#98a6d6']}
const RAINBOW=['#f2838d','#f7b26a','#fbe08a','#9fd79b','#8cc4f0','#b9a6e6']
// daylight hours roughly right for Italy, month by month
export function moment(d=new Date()){const g=(d-new Date(d.getFullYear(),0,0))/864e5,k=Math.cos(2*Math.PI*(g-172)/365),up=6.7-k,down=18.9+2.1*k,h=d.getHours()+d.getMinutes()/60
  return h<up-.6||h>down+.8?'night':h<up+.9?'dawn':h>down-.8?'dusk':'day'}
export function sky(u,scene,calm){
  Object.assign(u,{uTop:{value:new T.Color()},uBottom:{value:new T.Color()},uSun:{value:new T.Vector3()},uCam:{value:new T.Vector3()},uStorm:{value:0},uGlow:{value:0},uRainbow:{value:0}})
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:u,vertexShader:'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }',
    fragmentShader:`precision highp sampler3D; varying vec3 vD; uniform vec3 uTop,uBottom,uFog,uTint,uSun; uniform float uT,uNight,uStorm,uGlow,uRainbow; uniform sampler3D tN;
    float ns(vec3 p){ return texture(tN,p/8.).r; } float ss(float a,float b,float v){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
    void main(){ vec3 d=normalize(vD); float e=d.y, a=atan(d.x,-d.z), g=ns(d*22.), w=ns(d*5.);
      vec3 o=mix(uBottom,uTop,ss(.0,.62,e+(w-.5)*.16)); o*=1.+(g-.5)*.05;
      // sun or moon, with a pencil outline
      float s=acos(clamp(dot(d,uSun),-1.,1.)); vec3 ux=normalize(cross(vec3(0.,1.,0.),uSun)), uy=cross(uSun,ux); vec2 q=vec2(dot(d,ux),dot(d,uy))/.075; float R=1.+(w-.5)*.06, l=length(q);
      o=mix(o,mix(${c('#fff3c4')},${c('#dfe8ff')},uNight),ss(.42,.06,s)*mix(.55,.38,uNight)*(1.-uStorm));
      if(l<R&&dot(d,uSun)>0.){ vec3 astro=mix(${c('#ffd862')},${c('#fff6dc')},uNight); float cr=max(ss(.30,.24,length(q-vec2(-.32,.25))),max(ss(.20,.15,length(q-vec2(.36,-.30))),ss(.15,.10,length(q-vec2(.22,.42))))); astro=mix(astro,${c('#ecdcc0')},cr*uNight); o=mix(o,mix(astro,${INK},ss(.93,.97,l/R)*.75),1.-ss(.2,.8,uStorm)); }
      // drawn stars, only at night
      if(uNight>.05&&e>.06){ vec2 p=vec2(a*6.,e*13.), id=floor(p), f=fract(p)-.5; float h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.54); f-=.5*(vec2(fract(h*37.),fract(h*91.))-.5); f.x*=2.17; float an=atan(f.y,f.x), z=(.11+.17*fract(h*53.))*(.62+.38*cos(an*4.)); z*=.85+.15*sin(uT*1.5+h*40.); o=mix(o,${c('#fff2b8')},step(.60,h)*ss(z,z*.75,length(f))*uNight*ss(.06,.2,e)*step(R*1.4,l)*(1.-uStorm)); }
      // clouds
      { vec2 p=vec2(a*2.2+uT*.006,e*7.); float n=ns(vec3(p*vec2(1.,1.5),1.))*.72+ns(vec3(p*vec2(3.2,4.),5.))*.28, k=ss(.565-.13*uStorm,.60-.12*uStorm,n)*ss(.10,.22,e)*ss(.95,.6,e); vec3 nu=mix(vec3(1.),uBottom,.18+.35*ss(.66,.60,n)); nu=mix(nu,uBottom*1.12,uNight*.72); o=mix(o,nu,k*mix(.92,.55,uNight)); o=mix(o,${INK},k*ss(.60-.12*uStorm,.572-.12*uStorm,n)*ss(.48,.6,g)*.22);
        o=mix(o,vec3(1.,1.,.96),uGlow*(.55+.45*k)); }
      // colour-pencil rainbow
      if(uRainbow>.01){ float r=(acos(clamp(dot(d,normalize(vec3(.34,-.10,-1.))),-1.,1.))-.40)/.105+(w-.5)*.10; if(r>0.&&r<1.){ float f=(1.-r)*6.; vec3 z=f<1.?${c(RAINBOW[0])}:f<2.?${c(RAINBOW[1])}:f<3.?${c(RAINBOW[2])}:f<4.?${c(RAINBOW[3])}:f<5.?${c(RAINBOW[4])}:${c(RAINBOW[5])}; o=mix(o,z,uRainbow*mix(.80,.42,uNight)*(.72+.5*(g-.3))*ss(0.,.05,r)*ss(1.,.95,r)*ss(-.02,.10,e)); } }
      // mountains: two rows, with snow on top
      for(int i=0;i<2;i++){ float f=float(i); float h=(i==0?.118:.060)+(i==0?.040:.020)*sin(a*3.+f*2.)+.030*abs(sin(a*(i==0?7.:9.)+1.+f))*(i==0?1.6:.9)+.012*sin(a*19.+f*3.)+.006*sin(a*41.); float t=h-e;
        if(t>0.){ vec3 b=i==0?${c('#a9bfe0')}:${c('#9fcfb6')}; float ne=ss(.046,.034,t*(.75+.35*sin(a*23.))+(ns(vec3(a*9.,e*9.,2.))-.5)*.075); if(i==0)b=mix(b,${c('#fbfdff')},ne); b*=1.+(g-.5)*.12; float face=ns(vec3(a*30.,e*18.,f*3.)); b=mix(b,b*.86,ss(.52,.60,face)*.6); b*=uTint; b=mix(b,uFog,(i==0?.30:.36)+.55*ss(h*.9,0.,e)); o=mix(b,${INK},ss(.0036,.0010,t)*(.35+.4*ss(.40,.6,g))); } }
      o=mix(o,uFog,ss(.035,-.01,e)); gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }`})
  const dome=new T.Mesh(new T.SphereGeometry(50,32,20),m); dome.frustumCulled=false; dome.renderOrder=-10; scene.add(dome)
  const V=(...a)=>new T.Vector3(...a).normalize(), POS={day:V(-.42,.62,-.80),dawn:V(.62,.42,-.8),dusk:V(-.62,.42,-.8),night:V(-.24,.42,-1)}, LIGHT={day:V(-.42,.92,.46),dawn:V(.6,.85,.35),dusk:V(-.62,.85,.35),night:V(-.3,.92,-.32)}
  const lamp=new T.DirectionalLight(0xffffff,2.9), dir=LIGHT.day.clone(); lamp.castShadow=true; lamp.shadow.mapSize.set(1024,1024); Object.assign(lamp.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:50}); lamp.shadow.normalBias=.03; lamp.shadow.bias=-.0006; lamp.shadow.radius=2; scene.add(lamp,lamp.target)
  let choice=null, time=moment(), goal=time, first=true, t=0
  const k=new T.Color(), k2=new T.Color(), names=['uTop','uBottom','uFog','uTint'], base=names.map(()=>new T.Color())
  return {lamp,
    time:()=>goal, night:()=>goal==='night',
    // a tap changes it; if the choice matches the real time, it goes back to following it
    patch(){const v=moment();const n=goal==='night'?(v==='night'?'day':v):'night';choice=n===v?null:n;goal=n;return goal},
    // brings the night, if it isn't here yet
    nightfall(){if(goal==='night')return false;choice=moment()==='night'?null:'night';goal='night';return true},
    setTime(x){choice=x;goal=x||moment();first=true},
    step(dt,center){t+=dt;if(t>20){t=0;if(!choice)goal=moment()}const e=first||calm?1:1-Math.exp(-dt*1.1);first=false
      const L=u.uGlow.value;PALETTE[goal].forEach((h,i)=>{base[i].lerp(k.set(h).lerp(k2.set(STORMY[goal][i]),u.uStorm.value),e);u[names[i]].value.copy(base[i]).lerp(k2.set(0xffffff),i<3?L*.5:0).multiplyScalar(i<3?1:1+L*.45)});u.uNight.value+=((goal==='night'?1:0)-u.uNight.value)*e
      u.uSun.value.lerp(POS[goal],e).normalize();dir.lerp(LIGHT[goal],e).normalize()
      // the light moves in small steps, so the shadow edges don't shake
      const g=18/1024*4,x=Math.round(center.x/g)*g,z=Math.round(center.z/g)*g;lamp.target.position.set(x,center.y,z);lamp.position.copy(dir).multiplyScalar(24).add(lamp.target.position)}}
}
