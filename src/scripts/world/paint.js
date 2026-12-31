// Watercolour of LYKYOU's world (spec §51): two-tone materials with grain and pencil outline, and a small shape builder.
import * as T from 'three'
export const c=h=>{const k=new T.Color(h);return `vec3(${[k.r,k.g,k.b].map(v=>v.toFixed(5)).join(',')})`}
export const INK=c('#4a3a4c')
export const COMMON=`
uniform float uT,uNight,uWind; uniform vec3 uWolf,uTint,uFog; uniform sampler3D tN; varying vec3 vW;
float ns(vec3 p){ return texture(tN,p/8.).r; }
float ss(float a,float b,float v){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
`
const FINALE=`
vec3 tones(vec3 b,float bw,float wob){ return b*mix(vec3(.70,.78,.95),vec3(1.),ss(.33,.42,bw+(wob-.5)*.22)); }
vec3 finale(vec3 o,float light){ float d=distance(cameraPosition,vW); return mix(mix(o*uTint,o,light),uFog,ss(26.,230.,d)*.96); }
`
let tally=0
// vert/pos/nor: pieces of the vertex shader; frag: writes "col" (and, if wanted, "alpha" and "light")
export function makeMaterial(u,{vert='',pos='',nor='',fr='',frag,...opts}){
  const m=new T.MeshLambertMaterial(opts), id='world'+tally++
  m.customProgramCacheKey=()=>id
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+COMMON+vert)
      .replace('#include <beginnormal_vertex>',nor||'#include <beginnormal_vertex>').replace('#include <begin_vertex>',pos||'#include <begin_vertex>')
      .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMMON+FINALE+fr)
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>',`float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.19; vec3 col=vec3(1.); float alpha=1., light=0.; ${frag} gl_FragColor=vec4(finale(col,light),alpha);`)}
  return m}
// colour per vertex (c4: rgb + how much stays lit at night)
export const propMat=(u,opts={})=>makeMaterial(u,{side:T.DoubleSide,vert:'attribute vec4 tint; varying vec4 vC; varying vec3 vO;'+(opts.vert||''),pos:'vec3 transformed=position; vC=tint; vO=position;'+(opts.pos||''),fr:'varying vec4 vC; varying vec3 vO;',
  frag:`float w=ns(vO*vec3(2.2,2.2,2.2)+3.), g=ns(vO*9.); col=tones(vC.rgb,bw,w); col*=1.+(w-.5)*.30+(g-.5)*.22;
  float t=abs(sin((vO.x+.55*vO.z-.8*vO.y)*24.+w*4.)); col=mix(col,${INK},ss(.18,.03,t)*ss(.30,.18,bw)*ss(.46,.56,ns(vO*1.7))*.28); light=vC.a*uNight; col=mix(col,${c('#ffdf8c')},light*.85);`})
export const edgeMat=(u,opts={})=>makeMaterial(u,{side:T.BackSide,vert:'attribute vec4 smoothed;'+(opts.vert||''),
  pos:`vec3 transformed=position; {vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
float d=length((modelViewMatrix*q).xyz); transformed+=smoothed.xyz*smoothed.w*clamp(d/6.,.75,6.);} `+(opts.pos||''),
  frag:`col=mix(${INK},${c('#75637a')},ss(.54,.70,ns(vW*5.)));`})
// ---- builder: adds coloured shapes and merges them into a single geometry, with the outline
export class Sketch{
  constructor(){this.p=[];this.n=[];this.t=[];this.l=[]}
  // o: { pos, rot, col, light, edge (thickness), wobble (shaky hand), smooth }
  put(g,{pos=[0,0,0],rot=[0,0,0],scaleBy=[1,1,1],col='#fff',light=0,edge=.018,wobble=.012,smooth=false}={}){
    g=g.index?g.toNonIndexed():g; const M=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scaleBy)); g.applyMatrix4(M)
    const P=g.attributes.position, k=new T.Color(col), keyOf=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*500)).join()
    const N0=g.attributes.normal, sums=new Map()
    for(let i=0;i<P.count;i+=3){const a=new T.Vector3().fromBufferAttribute(P,i),b=new T.Vector3().fromBufferAttribute(P,i+1),d=new T.Vector3().fromBufferAttribute(P,i+2),f=b.sub(a).cross(d.sub(a));const ar=f.length();if(!ar)continue;f.divideScalar(ar)
      for(let j=0;j<3;j++){const h=keyOf(i+j);let v=sums.get(h);if(!v)sums.set(h,v=[]);if(!v.some(x=>x.dot(f)>.98))v.push(f)}}
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=s=>Math.sin(x*91.7*s+y*47.3+z*73.1*s)*wobble
      this.p.push(x+r(1),y+r(1.7),z+r(2.3)); const s=(sums.get(keyOf(i))||[]).reduce((a,b)=>a.add(b),new T.Vector3()).normalize()
      if(smooth)this.n.push(s.x,s.y,s.z);else this.n.push(N0.getX(i),N0.getY(i),N0.getZ(i)); this.t.push(k.r,k.g,k.b,light); this.l.push(s.x,s.y,s.z,edge)}
    return this}
  box(w,h,d,o){return this.put(new T.BoxGeometry(w,h,d),o)}
  cyl(r1,r2,h,o,n=9){return this.put(new T.CylinderGeometry(r1,r2,h,n),{smooth:false,...o})}
  // slightly bumpy sphere, like a blot of colour
  ball(r,o,d=2,bumps=.1){const g=new T.IcosahedronGeometry(r,d),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)/r,y=P.getY(i)/r,z=P.getZ(i)/r,k=1+bumps*(Math.sin(x*4.1+y*2.3)+Math.sin(z*4.7-x*1.9)+Math.sin(y*5.3+z*2.1))/2;P.setXYZ(i,P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k)}return this.put(g,{smooth:true,wobble:0,...o})}
  shape(points,sp,o){const s=new T.Shape(points.map(a=>new T.Vector2(...a)));return this.put(new T.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false}),o)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('tint',new T.Float32BufferAttribute(this.t,4));g.setAttribute('smoothed',new T.Float32BufferAttribute(this.l,4));return g}
}
