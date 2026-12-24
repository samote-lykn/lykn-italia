// Acquerello del mondo di LYKYOU (spec §51): materiali a due toni con grana e contorno a matita, e un piccolo costruttore di forme.
import * as T from 'three'
export const c=h=>{const k=new T.Color(h);return `vec3(${[k.r,k.g,k.b].map(v=>v.toFixed(5)).join(',')})`}
export const INK=c('#4a3a4c')
export const COMUNE=`
uniform float uT,uNotte,uVento; uniform vec3 uLupo,uTinta,uNebbia; uniform sampler3D tN; varying vec3 vW;
float ns(vec3 p){ return texture(tN,p/8.).r; }
float ss(float a,float b,float v){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
`
const FINALE=`
vec3 toni(vec3 b,float bw,float wob){ return b*mix(vec3(.70,.78,.95),vec3(1.),ss(.33,.42,bw+(wob-.5)*.22)); }
vec3 finale(vec3 o,float luce){ float d=distance(cameraPosition,vW); return mix(mix(o*uTinta,o,luce),uNebbia,ss(26.,230.,d)*.96); }
`
let conta=0
// vert/pos/nor: pezzi del vertex shader; frag: scrive "col" (e, volendo, "alfa" e "luce")
export function materiale(u,{vert='',pos='',nor='',fr='',frag,...opz}){
  const m=new T.MeshLambertMaterial(opz), id='mondo'+conta++
  m.customProgramCacheKey=()=>id
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+COMUNE+vert)
      .replace('#include <beginnormal_vertex>',nor||'#include <beginnormal_vertex>').replace('#include <begin_vertex>',pos||'#include <begin_vertex>')
      .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMUNE+FINALE+fr)
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>',`float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.19; vec3 col=vec3(1.); float alfa=1., luce=0.; ${frag} gl_FragColor=vec4(finale(col,luce),alfa);`)}
  return m}
// colore per vertice (c4: rgb + quanto resta acceso di notte)
export const matCose=(u,opz={})=>materiale(u,{side:T.DoubleSide,vert:'attribute vec4 tinta; varying vec4 vC; varying vec3 vO;'+(opz.vert||''),pos:'vec3 transformed=position; vC=tinta; vO=position;'+(opz.pos||''),fr:'varying vec4 vC; varying vec3 vO;',
  frag:`float w=ns(vO*vec3(2.2,2.2,2.2)+3.), g=ns(vO*9.); col=toni(vC.rgb,bw,w); col*=1.+(w-.5)*.30+(g-.5)*.22;
  float t=abs(sin((vO.x+.55*vO.z-.8*vO.y)*24.+w*4.)); col=mix(col,${INK},ss(.18,.03,t)*ss(.30,.18,bw)*ss(.46,.56,ns(vO*1.7))*.28); luce=vC.a*uNotte; col=mix(col,${c('#ffdf8c')},luce*.85);`})
export const matBordo=(u,opz={})=>materiale(u,{side:T.BackSide,vert:'attribute vec4 liscia;'+(opz.vert||''),
  pos:`vec3 transformed=position; {vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
float d=length((modelViewMatrix*q).xyz); transformed+=liscia.xyz*liscia.w*clamp(d/6.,.75,6.);} `+(opz.pos||''),
  frag:`col=mix(${INK},${c('#75637a')},ss(.54,.70,ns(vW*5.)));`})
// ---- costruttore: aggiunge forme colorate e le fonde in una sola geometria, con il contorno
export class Disegno{
  constructor(){this.p=[];this.n=[];this.t=[];this.l=[]}
  // o: { pos, rot, col, luce, bordo (spessore), mosso (tremolio della mano), liscio }
  metti(g,{pos=[0,0,0],rot=[0,0,0],scala=[1,1,1],col='#fff',luce=0,bordo=.018,mosso=.012,liscio=false}={}){
    g=g.index?g.toNonIndexed():g; const M=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scala)); g.applyMatrix4(M)
    const P=g.attributes.position, k=new T.Color(col), chiave=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*500)).join()
    const N0=g.attributes.normal, som=new Map()
    for(let i=0;i<P.count;i+=3){const a=new T.Vector3().fromBufferAttribute(P,i),b=new T.Vector3().fromBufferAttribute(P,i+1),d=new T.Vector3().fromBufferAttribute(P,i+2),f=b.sub(a).cross(d.sub(a));const ar=f.length();if(!ar)continue;f.divideScalar(ar)
      for(let j=0;j<3;j++){const h=chiave(i+j);let v=som.get(h);if(!v)som.set(h,v=[]);if(!v.some(x=>x.dot(f)>.98))v.push(f)}}
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=s=>Math.sin(x*91.7*s+y*47.3+z*73.1*s)*mosso
      this.p.push(x+r(1),y+r(1.7),z+r(2.3)); const s=(som.get(chiave(i))||[]).reduce((a,b)=>a.add(b),new T.Vector3()).normalize()
      if(liscio)this.n.push(s.x,s.y,s.z);else this.n.push(N0.getX(i),N0.getY(i),N0.getZ(i)); this.t.push(k.r,k.g,k.b,luce); this.l.push(s.x,s.y,s.z,bordo)}
    return this}
  box(w,h,d,o){return this.metti(new T.BoxGeometry(w,h,d),o)}
  cil(r1,r2,h,o,n=9){return this.metti(new T.CylinderGeometry(r1,r2,h,n),{liscio:false,...o})}
  // sfera un po' bozzuta, come una macchia di colore
  palla(r,o,d=2,bozze=.1){const g=new T.IcosahedronGeometry(r,d),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)/r,y=P.getY(i)/r,z=P.getZ(i)/r,k=1+bozze*(Math.sin(x*4.1+y*2.3)+Math.sin(z*4.7-x*1.9)+Math.sin(y*5.3+z*2.1))/2;P.setXYZ(i,P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k)}return this.metti(g,{liscio:true,mosso:0,...o})}
  forma(punti,sp,o){const s=new T.Shape(punti.map(a=>new T.Vector2(...a)));return this.metti(new T.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false}),o)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('tinta',new T.Float32BufferAttribute(this.t,4));g.setAttribute('liscia',new T.Float32BufferAttribute(this.l,4));return g}
}
