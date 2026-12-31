// Blender's watercolour style rewritten for the browser: two tones with an irregular edge, grain, hatching, pencil outline
import * as T from 'three'
const c=h=>{const k=new T.Color(h);return `vec3(${[k.r,k.g,k.b].map(v=>v.toFixed(5)).join(',')})`}
const INK=c('#4a3a4c')
export function noise(n=64,per=8){ // repeatable Perlin noise, three octaves
  const g=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647
  const P=new Uint8Array(512);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i]
  for(let i=0;i<256;i++){const z=r()*2-1,a=r()*6.2832,q=Math.sqrt(1-z*z);g.push(q*Math.cos(a),q*Math.sin(a),z)}
  const f=t=>t*t*t*(t*(t*6-15)+10),d=new Uint8Array(n*n*n)
  const pn=(x,y,z,m)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=f(x),v=f(y),w=f(z);let o=0
    for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,e=i>>2,h=P[P[P[(X+a)%m]+(Y+b)%m]+(Z+e)%m]*3;o+=(a?u:1-u)*(b?v:1-v)*(e?w:1-w)*(g[h]*(x-a)+g[h+1]*(y-b)+g[h+2]*(z-e))}return o}
  let i=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){let o=0,a=1,t=0;for(let k=1;k<=4;k*=2){const m=per*k;o+=a*pn(x/n*m,y/n*m,z/n*m,m);t+=a;a*=.55}d[i++]=Math.max(0,Math.min(255,(.5+o/t*.95)*255))}
  const x=new T.Data3DTexture(d,n,n,n);x.format=T.RedFormat;x.minFilter=x.magFilter=T.LinearFilter;x.wrapS=x.wrapT=x.wrapR=T.RepeatWrapping;x.unpackAlignment=1;x.needsUpdate=true;return x}
const VERT=`
attribute vec4 nrm4; attribute vec4 bone; uniform mat4 uB[27]; uniform vec4 uPupils; uniform float uZ, uCross, uArmpit, uArms; varying vec3 vP; varying float vM, vT;
mat4 bm(){ float w=bone.z/255.;
  // arms: five bones along the arm, blended into one another
  if(bone.x<.5&&bone.y>3.5&&bone.y<5.5&&w>.004){ float l=bone.y<4.5?1.:-1., s=dot(vec3(position.x*l-1.45,position.y-3.62,position.z),vec3(.8273,-.5539,.0935)), k=s<.65?(s-.2)/.45:s<1.45?1.+(s-.65)/.4:3.+(s-1.45)/.35;
    k=clamp(k,0.,3.999); int i=int(k)+(l>0.?17:22); return uB[0]*(1.-w)+(uB[i]*(1.-fract(k))+uB[i+1]*fract(k))*w; }
  return uB[int(bone.x+.5)]*(1.-w)+uB[int(bone.y+.5)]*w; }
vec3 bound(){ vec3 p=position;
  // bent arm: the armpit skin gathers towards the shoulder, otherwise it stays stretched into a triangle
  if(uArmpit>.001&&bone.x<.5&&bone.y>3.5&&bone.y<5.5){ float w=bone.z/255., l=bone.y<4.5?1.:-1.; vec3 a=vec3(.8273*l,-.5539,.0935), c=vec3(1.45*l,3.62,0.); float s=dot(p-c,a), k=4.*w*(1.-w)*uArmpit; vec3 t=p-c-a*s; p=c+a*s*(1.-.75*k)+t*(1.-.12*k); }
   if(bone.w>12.5&&bone.w<14.5){ p.x-=sign(position.x)*uCross; float k=bone.w<13.5?1.:.35; p.xy+=uPupils.xy*k; if(bone.w<13.5){ vec2 c=vec2(sign(position.x)*1.5,6.65); p.xy=c+uPupils.xy+(position.xy-c)*uPupils.z; p.x-=sign(position.x)*uCross; } p.z+=.05*abs(uPupils.x)*sign(-uPupils.x*position.x)+.012; } return p; }
`
// same thing for the sharply bent arm (uArmpit)
// when seated the skin folds where the legs enter the body: there the outline goes behind, otherwise it pokes out in stripes (uPup.w = how seated he is)
const FOLD='\nif(bone.x<.5&&(bone.y<5.5||(bone.y>13.5&&bone.y<15.5))){float d=smoothstep(-.2,.3,position.z)*(1.-smoothstep(1.,1.35,abs(position.x)));gl_Position.z+=uZ*mix(.014,.03,d)*uPupils.w*smoothstep(.15,.5,position.y)*(1.-smoothstep(1.3+.6*d,1.95+.65*d,position.y))*gl_Position.w;}\nif(bone.x<.5&&bone.y>3.5&&bone.y<5.5)gl_Position.z+=uZ*mix(.012,.002,smoothstep(.9,1.4,dot(position-vec3(bone.y<4.5?1.45:-1.45,3.62,0.),vec3(bone.y<4.5?.8273:-.8273,-.5539,.0935))))*uArmpit*smoothstep(0.,.1,bone.z/255.)*gl_Position.w;'
const PAINT=`
varying vec3 vP; varying float vM, vT; uniform sampler3D tN; uniform vec4 uEyes; uniform float uBlush, uWink; uniform vec3 uTint;
float ns(vec3 p,float s){ return texture(tN,p*s/8.).r; }
float ss(float v,float a,float b){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
float stain(vec3 p,vec2 c,vec2 r,float w){ vec2 q=(p.xz-c)/r; return length(q)+w*.18; }
vec3 fur(vec3 p,float bw,int m){
  float wob=ns(p,1.6)-.5, lit=bw+wob*.28, light=ss(lit,.33,.42);
  vec3 b=${c('#efe1d8')}, sh=${c('#e2d8ea')}; float line=0., grain=.10; bool hatching=true;
  if(m==0){ hatching=false; float fr=ss(p.y,.2,-.4);
    b=mix(b,${c('#ecd2bf')},ss(stain(p,vec2(0.,7.65),vec2(1.9,.75),wob),1.18,.4)*.29*fr);
    b=mix(b,${c('#fff1e6')},ss(stain(p,vec2(0.,5.45),vec2(1.62,.98),wob),1.015,.95)*fr);
    float g=stain(vec3(abs(p.x),p.yz),vec2(2.3,5.85),vec2(.58,.55)*(1.+.12*uBlush),wob); float y=(p.y+1.45)/.8; g=sqrt(g*g+y*y);
    b=mix(b,mix(${c('#f3a3aa')},${c('#ee7f8d')},uBlush),ss(g,1.015,.95)*.9*fr); }
  else if(m==1) b=mix(b,${c('#fff1e6')},ss(p.z+wob*.12,.94,.90));
  else if(m==2){ float z=abs(fract((.8*p.x+.6*p.z+.9*p.y+20.)/.92)*2.-1.)*.46; z=.46-z; float q=-.6*p.x+.8*p.z-3.62-z*1.75+wob*.12;
    float w=ss(q,-.02,.02); b=mix(b,${c('#dac7bc')},ss(q,-1.9,-.1)); b=mix(b,${c('#fffefa')},w); sh=mix(sh,${c('#f3f1fb')},w); line=ss(abs(q),.075,.05); }
  else { hatching=false;
    if(m==3){ b=${c('#f4a3a8')}; sh=${c('#e9b9c6')}; }
    else if(m==4){ b=${c('#574459')}; sh=${c('#b3a3b8')}; grain=.2; }
    else if(m==5){ b=${c('#584460')}; sh=${c('#85779a')}; grain=.04; }
    else if(m==7){ b=${c('#ffcb45')}; sh=${c('#ffe2a0')}; grain=.12; }
    else { b=${c('#9dd0ee')}; sh=${c('#cfe3f2')}; grain=.12; } }
  vec3 o=mix(mix(b*sh,b,light),${INK},line);
  o*=1.-(ns(p,2.2)*.75+ns(p,17.)*.25)*grain*1.2-ns(p,22.)*grain+grain*1.1;
  if(hatching){ float w=p.x+.55*p.z-.8*p.y, l=abs(sin(w*19.+wob*3.)); o=mix(o,${INK},ss(l,.16,.02)*ss(lit,.27,.16)*ss(ns(p,1.3),.48,.56)*.34*(1.-vT)); }
  if(m==1||m==2) o=mix(o,${c('#d0c4c8')}*mix(.93,1.,light),vT);
  return o; }
vec3 colorize(float bw){
  vec3 p=vec3(vP.x,-vP.z,vP.y); int m=int(vM+.5);
  // eyelids: x = closing from above, y = smile from below
  if(m==7||m==8||(m>=12&&m<=14)){
    float oy=max(uEyes.y,uWink*step(0.,p.x)); // the wink closes one eye only
    vec2 e=vec2(abs(p.x)-1.5,p.z-6.75); float up=mix(1.05,-.30,uEyes.x)+.55*e.x*e.x*uEyes.x, down=mix(-1.05,.16,oy)-.85*e.x*e.x*oy;
    if(uEyes.z>.5){ if(m>12) discard; if(m==12) return ${INK}; float rr=length(e/vec2(.66,.70)), an=atan(e.y,e.x*sign(p.x))/6.28318; float sp=abs(fract(rr*2.3-an-uEyes.w)-.5); if(rr<.93&&sp<.17) return ${INK}; return fur(p,bw,m); }
    bool closed=(uEyes.x>.01&&e.y>up)||(oy>.01&&e.y<down);
    float t=min(uEyes.x>.01?abs(e.y-up):9.,oy>.01?abs(e.y-down):9.);
    if(m==12){ if((uEyes.x>.01&&e.y>up+.02)||uEyes.x>.88||oy>.7||(oy>.01&&e.y<down)) discard; return ${INK}; }
    if(m==13||m==14){ if(closed||uEyes.x>.88||oy>.6||t<.05||length(e/vec2(.655,.695))>1.) discard; return m==13?${INK}:${c('#fffefb')}; }
    if(t<.062) return ${INK};
    if(closed||uEyes.x>.88||(oy>.7&&e.y>down)) return fur(p,bw,0); }
  if(m==6) return ${INK}; if(m==9) return ${c('#fffefb')}; if(m==10) return ${c('#d9606f')}; if(m==11) return mix(${c('#8f7f8d')},vec3(1.),ns(p,5.)*.2);
  return fur(p,bw,m); }
`
const BW='float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.19;'
const patch=(m,u,v,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);if(v)s.vertexShader=v(s.vertexShader);if(f)s.fragmentShader=f(s.fragmentShader)};return m}
export function makeMaterials(u){
  const vert=(hull,shade)=>s=>s.replace('#include <common>','#include <common>\n'+VERT)
    .replace('#include <project_vertex>','#include <project_vertex>\nif(bone.w>12.5&&bone.w<14.5)gl_Position.z-=uZ*.006*gl_Position.w;'+(hull?FOLD:''))
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mat3(bm())*nrm4.xyz);')
    .replace('#include <begin_vertex>',`mat4 M=bm(); vP=position; vM=bone.w; vT=bone.x<.5&&bone.y>3.5&&bone.y<5.5?smoothstep(.12,.5,bone.z/255.)*uArms:0.; /* while he dances the arms are grey and smooth: the fur drawings would stretch */\n vec3 transformed=(M*vec4(bound(),1.)).xyz;${hull?'transformed+=normalize(mat3(M)*nrm4.xyz)*nrm4.w*.2;':''}${shade?'if((bone.w>6.5&&bone.w<8.5)||bone.w>9.5)transformed=vec3(0.,1.5,0.);':''}`)
  const skin=patch(new T.MeshLambertMaterial({side:T.DoubleSide}),u,vert(false),s=>s.replace('#include <common>','#include <common>\n'+PAINT)
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
    .replace('#include <opaque_fragment>',BW+'gl_FragColor=vec4(colorize(bw)*uTint,1.);'))
  const outline=patch(new T.MeshBasicMaterial({side:T.BackSide}),u,vert(true),s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP; varying float vM; uniform sampler3D tN; uniform vec3 uTint;')
    .replace('#include <opaque_fragment>',`gl_FragColor=vec4(mix(${INK},${c('#75637a')},smoothstep(.56,.72,texture(tN,vP*3.).r))*uTint,1.);`))
  const shade=patch(new T.MeshDepthMaterial({side:T.DoubleSide}),u,vert(false,true))
  const land=patch(new T.MeshLambertMaterial({transparent:true,depthWrite:false}),u,s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;').replace('#include <common>','#include <common>\nuniform vec4 uPupils;').replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z+=.04*uPupils.w*gl_Position.w;'),
    s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP; uniform sampler3D tN;').replace('#include <opaque_fragment>',BW+`gl_FragColor=vec4(${c('#a9d2ef')},1.-smoothstep(.34,.56,bw+(texture(tN,vP*.12).r-.5)*.5));`))
  return {skin,outline,shade,land}}
