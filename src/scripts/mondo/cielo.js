// Cielo, montagne e luce (spec R-MON-6…8): segue l'ora di chi guarda, oppure il giorno o la notte scelti con il pulsante.
import * as T from 'three'
import {c,INK} from './pittura.js'
const TAVOLA={ // alto e basso del cielo, nebbia in fondo al prato, tinta su tutte le cose
  giorno:['#a4dafb','#e9f7ff','#dcf0f6','#ffffff'], alba:['#b5cdf3','#ffdccb','#f3dbd8','#ffeeea'], tramonto:['#b9b9ea','#ffd0a6','#f6d2b8','#ffe6d2'], notte:['#4d6cb4','#a3b8e8','#8ea6da','#a8baec'] }
const BURRASCA={giorno:['#8ea3c4','#cfd8e4','#c3cedb','#dbe1ee'],alba:['#8f9fc4','#d6d3de','#c9c8d6','#dcdcea'],tramonto:['#8d92bf','#d8cbd2','#cbc2cf','#dcd6e6'],notte:['#465a94','#8595c2','#7b8bb8','#98a6d6']}
const IRIDE=['#f2838d','#f7b26a','#fbe08a','#9fd79b','#8cc4f0','#b9a6e6']
// ore di luce circa giuste per l'Italia, mese per mese
export function momento(d=new Date()){const g=(d-new Date(d.getFullYear(),0,0))/864e5,k=Math.cos(2*Math.PI*(g-172)/365),su=6.7-k,giu=18.9+2.1*k,h=d.getHours()+d.getMinutes()/60
  return h<su-.6||h>giu+.8?'notte':h<su+.9?'alba':h>giu-.8?'tramonto':'giorno'}
export function cielo(u,scena,calmo){
  Object.assign(u,{uAlto:{value:new T.Color()},uBasso:{value:new T.Color()},uSole:{value:new T.Vector3()},uCam:{value:new T.Vector3()},uTempo:{value:0},uLampo:{value:0},uArco:{value:0}})
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:u,vertexShader:'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }',
    fragmentShader:`precision highp sampler3D; varying vec3 vD; uniform vec3 uAlto,uBasso,uNebbia,uTinta,uSole; uniform float uT,uNotte,uTempo,uLampo,uArco; uniform sampler3D tN;
    float ns(vec3 p){ return texture(tN,p/8.).r; } float ss(float a,float b,float v){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
    void main(){ vec3 d=normalize(vD); float e=d.y, a=atan(d.x,-d.z), g=ns(d*22.), w=ns(d*5.);
      vec3 o=mix(uBasso,uAlto,ss(.0,.62,e+(w-.5)*.16)); o*=1.+(g-.5)*.05;
      // sole o luna, con il contorno a matita
      float s=acos(clamp(dot(d,uSole),-1.,1.)); vec3 ux=normalize(cross(vec3(0.,1.,0.),uSole)), uy=cross(uSole,ux); vec2 q=vec2(dot(d,ux),dot(d,uy))/.075; float R=1.+(w-.5)*.06, l=length(q);
      o=mix(o,mix(${c('#fff3c4')},${c('#dfe8ff')},uNotte),ss(.42,.06,s)*mix(.55,.38,uNotte)*(1.-uTempo));
      if(l<R&&dot(d,uSole)>0.){ vec3 astro=mix(${c('#ffd862')},${c('#fff6dc')},uNotte); float cr=max(ss(.30,.24,length(q-vec2(-.32,.25))),max(ss(.20,.15,length(q-vec2(.36,-.30))),ss(.15,.10,length(q-vec2(.22,.42))))); astro=mix(astro,${c('#ecdcc0')},cr*uNotte); o=mix(o,mix(astro,${INK},ss(.93,.97,l/R)*.75),1.-ss(.2,.8,uTempo)); }
      // stelline disegnate, solo di notte
      if(uNotte>.05&&e>.06){ vec2 p=vec2(a*6.,e*13.), id=floor(p), f=fract(p)-.5; float h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.54); f-=.5*(vec2(fract(h*37.),fract(h*91.))-.5); f.x*=2.17; float an=atan(f.y,f.x), z=(.11+.17*fract(h*53.))*(.62+.38*cos(an*4.)); z*=.85+.15*sin(uT*1.5+h*40.); o=mix(o,${c('#fff2b8')},step(.60,h)*ss(z,z*.75,length(f))*uNotte*ss(.06,.2,e)*step(R*1.4,l)*(1.-uTempo)); }
      // nuvole
      { vec2 p=vec2(a*2.2+uT*.006,e*7.); float n=ns(vec3(p*vec2(1.,1.5),1.))*.72+ns(vec3(p*vec2(3.2,4.),5.))*.28, k=ss(.565-.13*uTempo,.60-.12*uTempo,n)*ss(.10,.22,e)*ss(.95,.6,e); vec3 nu=mix(vec3(1.),uBasso,.18+.35*ss(.66,.60,n)); nu=mix(nu,uBasso*1.12,uNotte*.72); o=mix(o,nu,k*mix(.92,.55,uNotte)); o=mix(o,${INK},k*ss(.60-.12*uTempo,.572-.12*uTempo,n)*ss(.48,.6,g)*.22);
        o=mix(o,vec3(1.,1.,.96),uLampo*(.55+.45*k)); }
      // arcobaleno a matite colorate
      if(uArco>.01){ float r=(acos(clamp(dot(d,normalize(vec3(.34,-.10,-1.))),-1.,1.))-.40)/.105+(w-.5)*.10; if(r>0.&&r<1.){ float f=(1.-r)*6.; vec3 z=f<1.?${c(IRIDE[0])}:f<2.?${c(IRIDE[1])}:f<3.?${c(IRIDE[2])}:f<4.?${c(IRIDE[3])}:f<5.?${c(IRIDE[4])}:${c(IRIDE[5])}; o=mix(o,z,uArco*mix(.80,.42,uNotte)*(.72+.5*(g-.3))*ss(0.,.05,r)*ss(1.,.95,r)*ss(-.02,.10,e)); } }
      // montagne: due file, con la neve in cima
      for(int i=0;i<2;i++){ float f=float(i); float h=(i==0?.118:.060)+(i==0?.040:.020)*sin(a*3.+f*2.)+.030*abs(sin(a*(i==0?7.:9.)+1.+f))*(i==0?1.6:.9)+.012*sin(a*19.+f*3.)+.006*sin(a*41.); float t=h-e;
        if(t>0.){ vec3 b=i==0?${c('#a9bfe0')}:${c('#9fcfb6')}; float ne=ss(.046,.034,t*(.75+.35*sin(a*23.))+(ns(vec3(a*9.,e*9.,2.))-.5)*.075); if(i==0)b=mix(b,${c('#fbfdff')},ne); b*=1.+(g-.5)*.12; float ver=ns(vec3(a*30.,e*18.,f*3.)); b=mix(b,b*.86,ss(.52,.60,ver)*.6); b*=uTinta; b=mix(b,uNebbia,(i==0?.30:.36)+.55*ss(h*.9,0.,e)); o=mix(b,${INK},ss(.0036,.0010,t)*(.35+.4*ss(.40,.6,g))); } }
      o=mix(o,uNebbia,ss(.035,-.01,e)); gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }`})
  const volta=new T.Mesh(new T.SphereGeometry(50,32,20),m); volta.frustumCulled=false; volta.renderOrder=-10; scena.add(volta)
  const V=(...a)=>new T.Vector3(...a).normalize(), POS={giorno:V(-.42,.62,-.80),alba:V(.62,.42,-.8),tramonto:V(-.62,.42,-.8),notte:V(-.24,.42,-1)}, LUCE={giorno:V(-.42,.92,.46),alba:V(.6,.85,.35),tramonto:V(-.62,.85,.35),notte:V(-.3,.92,-.32)}
  const luce=new T.DirectionalLight(0xffffff,2.9), dir=LUCE.giorno.clone(); luce.castShadow=true; luce.shadow.mapSize.set(1024,1024); Object.assign(luce.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:50}); luce.shadow.normalBias=.03; luce.shadow.bias=-.0006; luce.shadow.radius=2; scena.add(luce,luce.target)
  let scelta=null, ora=momento(), meta=ora, prima=true, t=0
  const k=new T.Color(), k2=new T.Color(), nomi=['uAlto','uBasso','uNebbia','uTinta'], base=nomi.map(()=>new T.Color())
  return {luce,
    ora:()=>meta, notte:()=>meta==='notte',
    // un tocco cambia; se la scelta coincide con l'ora vera, si torna a seguirla
    cambia(){const v=momento();const n=meta==='notte'?(v==='notte'?'giorno':v):'notte';scelta=n===v?null:n;meta=n;return meta},
    // fa scendere la notte, se non c'è già
    annotta(){if(meta==='notte')return false;scelta=momento()==='notte'?null:'notte';meta='notte';return true},
    metti(x){scelta=x;meta=x||momento();prima=true},
    passo(dt,centro){t+=dt;if(t>20){t=0;if(!scelta)meta=momento()}const e=prima||calmo?1:1-Math.exp(-dt*1.1);prima=false
      const L=u.uLampo.value;TAVOLA[meta].forEach((h,i)=>{base[i].lerp(k.set(h).lerp(k2.set(BURRASCA[meta][i]),u.uTempo.value),e);u[nomi[i]].value.copy(base[i]).lerp(k2.set(0xffffff),i<3?L*.5:0).multiplyScalar(i<3?1:1+L*.45)});u.uNotte.value+=((meta==='notte'?1:0)-u.uNotte.value)*e
      u.uSole.value.lerp(POS[meta],e).normalize();dir.lerp(LUCE[meta],e).normalize()
      // la luce si sposta a scatti piccoli, così i bordi delle ombre non tremano
      const g=18/1024*4,x=Math.round(centro.x/g)*g,z=Math.round(centro.z/g)*g;luce.target.position.set(x,centro.y,z);luce.position.copy(dir).multiplyScalar(24).add(luce.target.position)}}
}
