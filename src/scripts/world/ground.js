// The endless meadow (spec §51.2): hills, pond, grass and flowers. The same formulas serve the drawing (GLSL) and LYKYOU (JS).
import * as T from 'three'
import {c,INK,makeMaterial,Sketch,propMat,edgeMat} from './paint.js'
const S=Math.sin,C=Math.cos, ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const LAKE={x:12.5,z:7.5,r:6.3,water:-.28}
// ground height: flat around the cabin and the lake, then higher and higher hills
export function alt(x,z){const r=Math.hypot(x,z),d=Math.hypot(x-LAKE.x,z-LAKE.z)
  const H=(2.2*S(x*.031+1.3)*C(z*.027-.6)+1.1*S(x*.061-z*.043+2)+.45*S(x*.11+z*.13))*(.45+1.5*ss(20,110,r))
  const h=H*ss(7,24,r)*ss(8,20,d), k=ss(3.6,7.6,d+.5*S(Math.atan2(z-LAKE.z,x-LAKE.x)*3+1)); return -1.05+(h+1.05)*k}
export const blooming=(x,z)=>(S(x*.16+.9*S(z*.09))*S(z*.15+1.1)+.4*S(x*.37+z*.29))*ss(4.5,7,Math.hypot(x,z-1))*ss(7.2,8.4,Math.hypot(x-LAKE.x,z-LAKE.z))
export const BLOOM=.34
export const slope=(x,z,e=.3)=>[(alt(x+e,z)-alt(x-e,z))/(2*e),(alt(x,z+e)-alt(x,z-e))/(2*e)]
const f=v=>v.toFixed(3)
const GL=`
uniform vec4 uStains[8];
float alt(vec2 p){ float r=length(p); vec2 q=p-vec2(${f(LAKE.x)},${f(LAKE.z)}); float d=length(q);
  float H=(2.2*sin(p.x*.031+1.3)*cos(p.y*.027-.6)+1.1*sin(p.x*.061-p.y*.043+2.)+.45*sin(p.x*.11+p.y*.13))*(.45+1.5*ss(20.,110.,r));
  float h=H*ss(7.,24.,r)*ss(8.,20.,d), k=ss(3.6,7.6,d+.5*sin(atan(q.y,q.x)*3.+1.)); return -1.05+(h+1.05)*k; }
float bloom(vec2 p){ return (sin(p.x*.16+.9*sin(p.y*.09))*sin(p.y*.15+1.1)+.4*sin(p.x*.37+p.y*.29))*ss(4.5,7.,length(p-vec2(0.,1.)))*ss(7.2,8.4,length(p-vec2(${f(LAKE.x)},${f(LAKE.z)}))); }
float home(vec2 p){ vec2 q=abs(p-vec2(0.,.75))-vec2(2.35,2.55); return length(max(q,0.))+min(max(q.x,q.y),0.); }
float path(vec2 p){ float m=p.x*.5; float w=abs(p.y-(4.2+.35*sin(p.x*.8)+p.x*.17)); return min(ss(.62,.38,w+.25*(ns(vec3(p*1.7,2.))-.5))*ss(-1.6,-.9,p.x)*ss(7.2,6.,p.x),1.); }
vec3 meadow(vec2 p){ float a=ns(vec3(p*.32,1.)), b=ns(vec3(p*.055,4.)), g=ns(vec3(p*2.4,7.));
  vec3 o=mix(${c('#a3d58b')},${c('#8ccb7c')},ss(.42,.58,a)); o=mix(o,${c('#c9e39a')},ss(.50,.66,b)*.75); o=mix(o,${c('#7dc08a')},ss(.46,.32,b)*.55);
  // spilled tea
  for(int i=0;i<8;i++){ vec4 m=uStains[i]; if(m.w<26.){ vec2 q=p-m.xy; float d=length(q); if(d<m.z*1.6){ float R=m.z*(1.+.45*(ns(vec3(q*9.,m.x))-.5)+.12*sin(atan(q.y,q.x)*5.+m.x*9.)); float k=ss(R,R*.86,d)*ss(26.,14.,m.w)*ss(0.,.25,m.w); o=mix(o,${c('#c98f4a')}*(.92+.2*ss(R*.6,R*.95,d)),k*.82); } } }
  return o*(1.+(g-.5)*.16); }
`
export function terrain(u,scene,{grass=9000,flowers=1500}={}){
  // ---- ground: grid that follows LYKYOU, dense nearby and wide far away
  const n=150,g=new T.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);{const P=g.attributes.position,k=t=>t*(26+300*Math.abs(t)**2.6);for(let i=0;i<P.count;i++)P.setXYZ(i,k(P.getX(i)),0,k(P.getZ(i)))}
  const ground=new T.Mesh(g,makeMaterial(u,{vert:GL,
    nor:'vec2 xz=(modelMatrix*vec4(position,1.)).xz; float e=.35; vec3 objectNormal=normalize(vec3(alt(xz-vec2(e,0.))-alt(xz+vec2(e,0.)),2.*e,alt(xz-vec2(0.,e))-alt(xz+vec2(0.,e))));',
    pos:'vec3 transformed=vec3(position.x,alt(xz),position.z);',fr:GL,
    frag:`vec2 p=vW.xz; float w=ns(vec3(p*1.3,3.)); col=meadow(p); float pathK=path(p); col=mix(col,${c('#ecd9b0')}*(1.+(w-.5)*.35),pathK*.9);
      float shore=ss(.30,-.02,vW.y-(${f(LAKE.water)})+(w-.5)*.16)*ss(9.5,8.,distance(p,vec2(${f(LAKE.x)},${f(LAKE.z)}))); col=mix(col,${c('#efdcb4')}*(1.+(w-.5)*.3),shore);
      col=mix(col,col*vec3(.80,.86,.86),ss(.55,.0,home(p)));
      float ff=bloom(p); col=mix(col,mix(${c('#f7e3a1')},${c('#f3b7c0')},ss(.42,.58,ns(vec3(p*.5,9.)))),ss(${f(BLOOM)},.9,ff)*ss(.5,.62,ns(vec3(p*2.1,5.)))*ss(12.,24.,distance(p,uWolf.xz))*.8);
      col=tones(col,bw,w); float tr=ns(vec3(p.x*5.,p.y*1.2,1.)); col=mix(col,col*.80,ss(.64,.70,tr)*(1.-pathK)*(1.-shore)*.6);`}))
  ground.receiveShadow=true; ground.frustumCulled=false; scene.add(ground)
  // ---- grass and flowers: every plant repeats in a square that moves with LYKYOU, so the meadow never ends
  const WRAP=L=>`vec2 q=mod(place.xy*${f(L)}-uWolf.xz+${f(L/2)},${f(L)})-${f(L/2)}; vec2 xz=q+uWolf.xz; float farD=length(q);
    vec2 away=xz-uWolf.xz; float ld=length(away), sp=ss(.62,.12,ld)*ss(.7,.1,abs(uWolf.y-alt(xz))); away/=max(ld,.001);
    float sway=sin(uT*1.6+xz.x*.35+xz.y*.22)*.6+sin(uT*2.7+xz.x*.9)*.4;`
  const inst=(base,howMany,seed)=>{const b=new T.InstancedBufferGeometry();b.setAttribute('position',base.attributes.position);b.setAttribute('normal',base.attributes.normal);if(base.attributes.uv)b.setAttribute('uv',base.attributes.uv);let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;const a=new Float32Array(howMany*4);for(let i=0;i<a.length;i++)a[i]=r();b.setAttribute('place',new T.InstancedBufferAttribute(a,4));b.instanceCount=howMany;return b}
  const tuft=()=>{const p=[];for(let i=0;i<6;i++){const a=i*2.4,r=.10*Math.sqrt(i/5),x=C(a)*r,z=S(a)*r,l=.011+.006*(i%3),h=.7+.3*((i*7)%5)/4,k=C(a*1.3)*.10,j=S(a*1.3)*.07;p.push(x-l,0,z,x+l,0,z,x+k,h,z+j)}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));return b}
  const L1=30, gE=inst(tuft(),grass,7), mE=makeMaterial(u,{side:T.DoubleSide,vert:'attribute vec4 place; varying float vH; varying float vR; varying vec2 vQ;'+GL,nor:'vec3 objectNormal=vec3(0.,1.,0.);',
    pos:WRAP(L1)+`float hh=(.13+.17*place.z*place.z)*(.75+.6*ns(vec3(xz*.35,2.)))*ss(${f(L1/2)},${f(L1/2-6)},farD)*ss(.05,.3,home(xz))*(1.-path(xz))*ss(${f(LAKE.water+.10)},${f(LAKE.water+.34)},alt(xz)); sway*=uWind;
      float an=place.w*6.283, ca=cos(an), sa=sin(an); vec2 b=mat2(ca,-sa,sa,ca)*position.xz*(.8+place.z*.7); float y=position.y; vec2 inc=b+(vec2(.05*sway,.03*sway)+away*sp*.20)*y*y;
      vec3 transformed=vec3(xz.x+inc.x,alt(xz)-.01+hh*y*(1.-.62*sp),xz.y+inc.y); if(hh<.02)transformed.y-=1.; vH=y; vR=place.z; vQ=xz;`,
    fr:'varying float vH; varying float vR; varying vec2 vQ;'+GL,
    frag:`vec3 b=meadow(vQ); col=mix(b*.93,mix(b*1.10,${c('#d9eda6')},.35+.3*vR),vH); if(vR>.95)col=mix(col,${INK},.24); col=tones(col,bw,ns(vec3(vQ*1.3,3.)));`})
  const meadow=new T.Mesh(gE,mE); meadow.frustumCulled=false; meadow.receiveShadow=true; scene.add(meadow)
  // flower: stem + corolla drawn on a small square facing the viewer
  const stem=()=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([-.008,0,0,.008,0,0,0,1,0, -.004,.3,0,.004,.42,0,.09,.58,0, -1,-1,1,1,-1,1,1,1,1, -1,-1,1,1,1,1,-1,1,1],3));b.setAttribute('normal',new T.Float32BufferAttribute(new Array(36).fill(0).map((_,i)=>i%3===1?1:0),3));return b}
  const L2=28, mF=makeMaterial(u,{side:T.DoubleSide,vert:'attribute vec4 place; varying vec3 vF; varying vec4 vR; varying float vL;'+GL,nor:'vec3 objectNormal=vec3(0.,1.,0.);',
    pos:WRAP(L2)+`float fi=bloom(xz), rare=step(.975,place.z); float grow=max(ss(${f(BLOOM-.12)},${f(BLOOM+.14)},fi+(place.z-.5)*.2),rare*.9)*ss(${f(L2/2)},${f(L2/2-6)},farD)*ss(.25,.5,home(xz))*(1.-path(xz))*ss(${f(LAKE.water+.2)},${f(LAKE.water+.4)},alt(xz)); sway*=uWind;
      float hh=(.20+.24*place.w)*grow; vec2 fold=vec2(.05,.03)*sway+away*sp*.24; vec3 treeTop=vec3(xz.x+fold.x,alt(xz)+hh*(1.-.55*sp),xz.y+fold.y); vec3 transformed; vF=vec3(position.xy,position.z);
      if(position.z>.5){ vec3 dx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), dy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float g=(.075+.055*fract(place.z*7.7))*grow; transformed=treeTop+(dx*position.x+dy*position.y)*g; }
      else transformed=vec3(xz.x,alt(xz)-.01,xz.y)+vec3(position.x+fold.x*position.y*position.y,position.y*hh*(1.-.55*sp),fold.y*position.y*position.y);
      if(grow<.05)transformed.y-=2.; vR=vec4(place.zw,fract(place.x*13.7+place.y*5.1),ns(vec3(xz*.35,9.))); vL=ss(3.6,.4,ld)*uNight;`,
    fr:'varying vec3 vF; varying vec4 vR; varying float vL;',
    frag:`if(vF.z<.5){ col=tones(${c('#6fae6c')},bw,.5); } else { float r=length(vF.xy), a=atan(vF.y,vF.x)+vR.y*6.; int k=int(mod(vR.z*2.6+vR.w*9.,4.)); float n=k==0?9.:k==1?5.:k==2?6.:5.;
      float o=(k==0?.74:.70)+(k==0?.20:.24)*cos(a*n); if(r>o) discard; vec3 p=k==0?${c('#fffdf6')}:k==1?${c('#f59db0')}:k==2?${c('#ffd25e')}:${c('#8fb6ee')}; col=p*(.90+.12*ss(.2,.8,r)); col=mix(col,${INK},ss(.13,.05,o-r)*.85);
      float q=k==0?.30:.24; col=mix(col,k==2?${c('#e8953f')}:${c('#ffcb45')},ss(q+.04,q-.04,r)); col=mix(col,${INK},ss(.06,.02,abs(r-q))*.5); col=tones(col,max(bw,.36),.5); light=vL*.85; col+=vL*.12; }`})
  const field=new T.Mesh(inst(stem(),flowers,11),mF); field.frustumCulled=false; field.receiveShadow=true; scene.add(field)
  // ---- water
  const gA=new T.CircleGeometry(8.6,48);gA.rotateX(-Math.PI/2); const water=new T.Mesh(gA,makeMaterial(u,{transparent:true,vert:GL,fr:GL+'uniform vec4 uRings[8]; uniform vec3 uBottom;',
    frag:`vec2 p=vW.xz; float pr=${f(LAKE.water)}-alt(p), w=ns(vec3(p*.7,uT*.10)), z=ns(vec3(p.x*.5,p.y*1.6,uT*.16+2.)); if(pr<0.) discard; col=mix(${c('#b9e6f2')},${c('#7cc4e4')},ss(.0,.55,pr+(w-.5)*.3)); col=mix(col,${c('#f4fcff')},ss(.60,.64,z)*.75);
      float on=0.; for(int i=0;i<8;i++){ vec4 q=uRings[i]; float d=distance(p,q.xy), t=q.z; if(t<2.5&&t>0.) for(int j=0;j<3;j++){ float R=t*1.3-float(j)*.32; if(R>0.) on=max(on,ss(.05,.015,abs(d-R))*(1.-t/2.5)*q.w); } } col=mix(col,vec3(1.),on);
      col=mix(col,vec3(1.),ss(.09,.04,pr+(w-.5)*.05)); col=mix(col,${INK},ss(.022,.008,pr)*.6); col=tones(col,bw,w); alpha=.94;`}))
  water.position.set(LAKE.x,LAKE.water,LAKE.z); water.receiveShadow=true; scene.add(water)
  // ---- trees: one per cell, always the same, only those near LYKYOU
  const round=new Sketch().cyl(.13,.24,1.7,{pos:[0,.8,0],col:'#b88a68',edge:.022},8).cyl(.05,.08,.8,{pos:[.36,1.6,0],rot:[0,0,-.8],col:'#b88a68',edge:.018},6)
    .ball(1.15,{pos:[0,2.7,0],col:'#8fcb80',edge:.03},3).ball(.82,{pos:[.85,2.25,.25],col:'#a5d886',edge:.03},3).ball(.78,{pos:[-.82,2.35,-.1],col:'#7fc07c',edge:.03},3).ball(.7,{pos:[.1,3.55,.1],col:'#b4e08f',edge:.03},3).geo()
  const pine=new Sketch().cyl(.12,.2,1,{pos:[0,.45,0],col:'#a97c60',edge:.022},8)
  ;[[1.15,1.5,1.45,'#6fb38a'],[.92,1.35,2.25,'#7cbf92'],[.66,1.2,3.0,'#8ccb9b']].forEach(([r,h,y,col],i)=>pine.put(new T.ConeGeometry(r,h,11,1),{pos:[0,y,0],rot:[0,i*.7,0],col,edge:.03,wobble:.05,smooth:true}))
  const CELL=15,REACH=7,MAX=130, wind={vert:'',pos:'{float k=smoothstep(1.,3.5,position.y); vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); transformed.x+=k*.07*sin(uT*1.1+o.x)*uWind; float d=distance(o.xz,uWolf.xz); transformed*=smoothstep(104.,84.,d); }'}
  const mA=propMat(u,wind),mB=edgeMat(u,wind), woods=[round,pine.geo()].map(g=>{const a=new T.InstancedMesh(g,mA,MAX),b=new T.InstancedMesh(g,mB,MAX);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;a.receiveShadow=true;scene.add(a,b);return[a,b]})
  // round shadow under the trees: a blot is enough, without recomputing the shadows of the whole wood
  const gO=new T.CircleGeometry(1.5,18);gO.rotateX(-Math.PI/2);const shades=new T.InstancedMesh(gO,makeMaterial(u,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vert:'varying vec2 vO;'+GL,pos:'vec4 oo=instanceMatrix*vec4(0.,0.,0.,1.); vec3 transformed=position; vO=position.xz; {vec2 xz=(instanceMatrix*vec4(position,1.)).xz; transformed.y=(alt(xz)+.03-oo.y)/instanceMatrix[0][0];}',fr:'varying vec2 vO;',frag:`col=${c('#5f9b7f')}; alpha=.42*ss(1.45,1.2,length(vO)+(ns(vW*1.5)-.5)*.6)*ss(100.,60.,distance(vW,uWolf));`}),MAX*2);shades.frustumCulled=false;scene.add(shades)
  const rand=(i,j,k)=>{const v=S(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)}
  let cell='',trunks=[]; const M=new T.Matrix4(),qq=new T.Quaternion(),axis=new T.Vector3(0,1,0)
  function plant(x,z){const I=Math.round(x/CELL),J=Math.round(z/CELL),k=I+','+J;if(k===cell)return;cell=k;trunks=[];const nn=[0,0];let no=0
    for(let i=I-REACH;i<=I+REACH;i++)for(let j=J-REACH;j<=J+REACH;j++){if(rand(i,j,1)<.42)continue;const a=(i+(rand(i,j,2)-.5)*.8)*CELL,b=(j+(rand(i,j,3)-.5)*.8)*CELL;if(Math.hypot(a,b)<9.5||Math.hypot(a-LAKE.x,b-LAKE.z)<10||(Math.abs(a)<5&&b>0&&b<16)||blooming(a,b)>BLOOM)continue
      const t=rand(i,j,4)<.55+.35*S(i*.7+j*.5)?0:1,s=.85+.75*rand(i,j,5);if(nn[t]>=MAX)continue;M.compose(new T.Vector3(a,alt(a,b)-.08,b),qq.setFromAxisAngle(axis,rand(i,j,6)*6.28),new T.Vector3(s,s,s));woods[t][0].setMatrixAt(nn[t]++,M);shades.setMatrixAt(no++,M);trunks.push([a,b,.28*s+.3])}
    woods.forEach(([a,b],t)=>{a.count=b.count=nn[t];a.instanceMatrix.needsUpdate=true});shades.count=no;shades.instanceMatrix.needsUpdate=true}
  return {ground,meadow,field,
    follow(x,z){ground.position.set(Math.round(x/2)*2,0,Math.round(z/2)*2);plant(x,z)},
    trunks:()=>trunks, thinOut(k){gE.instanceCount=Math.round(grass*k);field.geometry.instanceCount=Math.round(flowers*Math.max(.5,k))}}
}
