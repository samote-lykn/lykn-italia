// Lo stile acquerello di Blender riscritto per il browser: due toni con bordo irregolare, grana, tratteggio, contorno a matita
import * as T from 'three'
const c=h=>{const k=new T.Color(h);return `vec3(${[k.r,k.g,k.b].map(v=>v.toFixed(5)).join(',')})`}
const INK=c('#4a3a4c')
export function rumore(n=64,per=8){ // rumore di Perlin ripetibile, tre ottave
  const g=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647
  const P=new Uint8Array(512);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i]
  for(let i=0;i<256;i++){const z=r()*2-1,a=r()*6.2832,q=Math.sqrt(1-z*z);g.push(q*Math.cos(a),q*Math.sin(a),z)}
  const f=t=>t*t*t*(t*(t*6-15)+10),d=new Uint8Array(n*n*n)
  const pn=(x,y,z,m)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=f(x),v=f(y),w=f(z);let o=0
    for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,e=i>>2,h=P[P[P[(X+a)%m]+(Y+b)%m]+(Z+e)%m]*3;o+=(a?u:1-u)*(b?v:1-v)*(e?w:1-w)*(g[h]*(x-a)+g[h+1]*(y-b)+g[h+2]*(z-e))}return o}
  let i=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){let o=0,a=1,t=0;for(let k=1;k<=4;k*=2){const m=per*k;o+=a*pn(x/n*m,y/n*m,z/n*m,m);t+=a;a*=.55}d[i++]=Math.max(0,Math.min(255,(.5+o/t*.95)*255))}
  const x=new T.Data3DTexture(d,n,n,n);x.format=T.RedFormat;x.minFilter=x.magFilter=T.LinearFilter;x.wrapS=x.wrapT=x.wrapR=T.RepeatWrapping;x.unpackAlignment=1;x.needsUpdate=true;return x}
const VERT=`
attribute vec4 nrm4; attribute vec4 osso; uniform mat4 uB[27]; uniform vec4 uPup; uniform float uZ, uStra, uAsc, uBra; varying vec3 vP; varying float vM, vT;
mat4 bm(){ float w=osso.z/255.;
  // braccia: cinque ossa lungo il braccio, sfumate una nell'altra
  if(osso.x<.5&&osso.y>3.5&&osso.y<5.5&&w>.004){ float l=osso.y<4.5?1.:-1., s=dot(vec3(position.x*l-1.45,position.y-3.62,position.z),vec3(.8273,-.5539,.0935)), k=s<.65?(s-.2)/.45:s<1.45?1.+(s-.65)/.4:3.+(s-1.45)/.35;
    k=clamp(k,0.,3.999); int i=int(k)+(l>0.?17:22); return uB[0]*(1.-w)+(uB[i]*(1.-fract(k))+uB[i+1]*fract(k))*w; }
  return uB[int(osso.x+.5)]*(1.-w)+uB[int(osso.y+.5)]*w; }
vec3 legato(){ vec3 p=position;
  // braccio piegato: la pelle dell'ascella si raccoglie verso la spalla, altrimenti resta tirata a triangolo
  if(uAsc>.001&&osso.x<.5&&osso.y>3.5&&osso.y<5.5){ float w=osso.z/255., l=osso.y<4.5?1.:-1.; vec3 a=vec3(.8273*l,-.5539,.0935), c=vec3(1.45*l,3.62,0.); float s=dot(p-c,a), k=4.*w*(1.-w)*uAsc; vec3 t=p-c-a*s; p=c+a*s*(1.-.75*k)+t*(1.-.12*k); }
   if(osso.w>12.5&&osso.w<14.5){ p.x-=sign(position.x)*uStra; float k=osso.w<13.5?1.:.35; p.xy+=uPup.xy*k; if(osso.w<13.5){ vec2 c=vec2(sign(position.x)*1.5,6.65); p.xy=c+uPup.xy+(position.xy-c)*uPup.z; p.x-=sign(position.x)*uStra; } p.z+=.05*abs(uPup.x)*sign(-uPup.x*position.x)+.012; } return p; }
`
// stessa cosa per il braccio piegato a spigolo (uAsc)
// da seduto la pelle si piega dove le gambe entrano nel corpo: li' il contorno passa dietro, altrimenti spunta a righette (uPup.w = quanto e' seduto)
const PIEGA='\nif(osso.x<.5&&(osso.y<5.5||(osso.y>13.5&&osso.y<15.5))){float d=smoothstep(-.2,.3,position.z)*(1.-smoothstep(1.,1.35,abs(position.x)));gl_Position.z+=uZ*mix(.014,.03,d)*uPup.w*smoothstep(.15,.5,position.y)*(1.-smoothstep(1.3+.6*d,1.95+.65*d,position.y))*gl_Position.w;}\nif(osso.x<.5&&osso.y>3.5&&osso.y<5.5)gl_Position.z+=uZ*mix(.012,.002,smoothstep(.9,1.4,dot(position-vec3(osso.y<4.5?1.45:-1.45,3.62,0.),vec3(osso.y<4.5?.8273:-.8273,-.5539,.0935))))*uAsc*smoothstep(0.,.1,osso.z/255.)*gl_Position.w;'
const PITTURA=`
varying vec3 vP; varying float vM, vT; uniform sampler3D tN; uniform vec4 uOcchi; uniform float uRosso, uAmm; uniform vec3 uTinta;
float ns(vec3 p,float s){ return texture(tN,p*s/8.).r; }
float ss(float v,float a,float b){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
float macchia(vec3 p,vec2 c,vec2 r,float w){ vec2 q=(p.xz-c)/r; return length(q)+w*.18; }
vec3 pelo(vec3 p,float bw,int m){
  float wob=ns(p,1.6)-.5, lit=bw+wob*.28, luce=ss(lit,.33,.42);
  vec3 b=${c('#efe1d8')}, sh=${c('#e2d8ea')}; float riga=0., grana=.10; bool tratti=true;
  if(m==0){ tratti=false; float fr=ss(p.y,.2,-.4);
    b=mix(b,${c('#ecd2bf')},ss(macchia(p,vec2(0.,7.65),vec2(1.9,.75),wob),1.18,.4)*.29*fr);
    b=mix(b,${c('#fff1e6')},ss(macchia(p,vec2(0.,5.45),vec2(1.62,.98),wob),1.015,.95)*fr);
    float g=macchia(vec3(abs(p.x),p.yz),vec2(2.3,5.85),vec2(.58,.55)*(1.+.12*uRosso),wob); float y=(p.y+1.45)/.8; g=sqrt(g*g+y*y);
    b=mix(b,mix(${c('#f3a3aa')},${c('#ee7f8d')},uRosso),ss(g,1.015,.95)*.9*fr); }
  else if(m==1) b=mix(b,${c('#fff1e6')},ss(p.z+wob*.12,.94,.90));
  else if(m==2){ float z=abs(fract((.8*p.x+.6*p.z+.9*p.y+20.)/.92)*2.-1.)*.46; z=.46-z; float q=-.6*p.x+.8*p.z-3.62-z*1.75+wob*.12;
    float w=ss(q,-.02,.02); b=mix(b,${c('#dac7bc')},ss(q,-1.9,-.1)); b=mix(b,${c('#fffefa')},w); sh=mix(sh,${c('#f3f1fb')},w); riga=ss(abs(q),.075,.05); }
  else { tratti=false;
    if(m==3){ b=${c('#f4a3a8')}; sh=${c('#e9b9c6')}; }
    else if(m==4){ b=${c('#574459')}; sh=${c('#b3a3b8')}; grana=.2; }
    else if(m==5){ b=${c('#584460')}; sh=${c('#85779a')}; grana=.04; }
    else if(m==7){ b=${c('#ffcb45')}; sh=${c('#ffe2a0')}; grana=.12; }
    else { b=${c('#9dd0ee')}; sh=${c('#cfe3f2')}; grana=.12; } }
  vec3 o=mix(mix(b*sh,b,luce),${INK},riga);
  o*=1.-(ns(p,2.2)*.75+ns(p,17.)*.25)*grana*1.2-ns(p,22.)*grana+grana*1.1;
  if(tratti){ float w=p.x+.55*p.z-.8*p.y, l=abs(sin(w*19.+wob*3.)); o=mix(o,${INK},ss(l,.16,.02)*ss(lit,.27,.16)*ss(ns(p,1.3),.48,.56)*.34*(1.-vT)); }
  if(m==1||m==2) o=mix(o,${c('#d0c4c8')}*mix(.93,1.,luce),vT);
  return o; }
vec3 colora(float bw){
  vec3 p=vec3(vP.x,-vP.z,vP.y); int m=int(vM+.5);
  // palpebre: x = chiusura dall'alto, y = sorriso dal basso
  if(m==7||m==8||(m>=12&&m<=14)){
    float oy=max(uOcchi.y,uAmm*step(0.,p.x)); // l'occhiolino chiude un occhio solo
    vec2 e=vec2(abs(p.x)-1.5,p.z-6.75); float su=mix(1.05,-.30,uOcchi.x)+.55*e.x*e.x*uOcchi.x, giu=mix(-1.05,.16,oy)-.85*e.x*e.x*oy;
    if(uOcchi.z>.5){ if(m>12) discard; if(m==12) return ${INK}; float rr=length(e/vec2(.66,.70)), an=atan(e.y,e.x*sign(p.x))/6.28318; float sp=abs(fract(rr*2.3-an-uOcchi.w)-.5); if(rr<.93&&sp<.17) return ${INK}; return pelo(p,bw,m); }
    bool chiuso=(uOcchi.x>.01&&e.y>su)||(oy>.01&&e.y<giu);
    float t=min(uOcchi.x>.01?abs(e.y-su):9.,oy>.01?abs(e.y-giu):9.);
    if(m==12){ if((uOcchi.x>.01&&e.y>su+.02)||uOcchi.x>.88||oy>.7||(oy>.01&&e.y<giu)) discard; return ${INK}; }
    if(m==13||m==14){ if(chiuso||uOcchi.x>.88||oy>.6||t<.05||length(e/vec2(.655,.695))>1.) discard; return m==13?${INK}:${c('#fffefb')}; }
    if(t<.062) return ${INK};
    if(chiuso||uOcchi.x>.88||(oy>.7&&e.y>giu)) return pelo(p,bw,0); }
  if(m==6) return ${INK}; if(m==9) return ${c('#fffefb')}; if(m==10) return ${c('#d9606f')}; if(m==11) return mix(${c('#8f7f8d')},vec3(1.),ns(p,5.)*.2);
  return pelo(p,bw,m); }
`
const BW='float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.19;'
const cambia=(m,u,v,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);if(v)s.vertexShader=v(s.vertexShader);if(f)s.fragmentShader=f(s.fragmentShader)};return m}
export function materiali(u){
  const vert=(hull,ombra)=>s=>s.replace('#include <common>','#include <common>\n'+VERT)
    .replace('#include <project_vertex>','#include <project_vertex>\nif(osso.w>12.5&&osso.w<14.5)gl_Position.z-=uZ*.006*gl_Position.w;'+(hull?PIEGA:''))
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mat3(bm())*nrm4.xyz);')
    .replace('#include <begin_vertex>',`mat4 M=bm(); vP=position; vM=osso.w; vT=osso.x<.5&&osso.y>3.5&&osso.y<5.5?smoothstep(.12,.5,osso.z/255.)*uBra:0.; // quando balla le braccia sono grigie e lisce: i disegni del pelo si stirerebbero\n vec3 transformed=(M*vec4(legato(),1.)).xyz;${hull?'transformed+=normalize(mat3(M)*nrm4.xyz)*nrm4.w*.2;':''}${ombra?'if((osso.w>6.5&&osso.w<8.5)||osso.w>9.5)transformed=vec3(0.,1.5,0.);':''}`)
  const pelle=cambia(new T.MeshLambertMaterial({side:T.DoubleSide}),u,vert(false),s=>s.replace('#include <common>','#include <common>\n'+PITTURA)
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
    .replace('#include <opaque_fragment>',BW+'gl_FragColor=vec4(colora(bw)*uTinta,1.);'))
  const contorno=cambia(new T.MeshBasicMaterial({side:T.BackSide}),u,vert(true),s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP; varying float vM; uniform sampler3D tN; uniform vec3 uTinta;')
    .replace('#include <opaque_fragment>',`gl_FragColor=vec4(mix(${INK},${c('#75637a')},smoothstep(.56,.72,texture(tN,vP*3.).r))*uTinta,1.);`))
  const ombra=cambia(new T.MeshDepthMaterial({side:T.DoubleSide}),u,vert(false,true))
  const terra=cambia(new T.MeshLambertMaterial({transparent:true,depthWrite:false}),u,s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;').replace('#include <common>','#include <common>\nuniform vec4 uPup;').replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z+=.04*uPup.w*gl_Position.w;'),
    s=>s.replace('#include <common>','#include <common>\nvarying vec3 vP; uniform sampler3D tN;').replace('#include <opaque_fragment>',BW+`gl_FragColor=vec4(${c('#a9d2ef')},1.-smoothstep(.34,.56,bw+(texture(tN,vP*.12).r-.5)*.5));`))
  return {pelle,contorno,ombra,terra}}
