// L'interno della baita (spec R-MON-14): letto con la coperta a quadri, camino acceso, finestra e quadretti dei LYKN.
// È una scena a parte: quando LYKYOU è dentro si disegna solo questa.
import * as T from 'three'
import {c,INK,Disegno,matCose,matBordo,materiale} from './pittura.js'
const V=(...a)=>new T.Vector3(...a), P=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const LETTO=[-1.05,.50,-1.18], FUOCO=[1.30,0,-.42], SOGLIA=[.75,0,1.05]
const LEGNO=['#e3bb8c','#d9ae7e','#e9c69b']
function arredo(){const d=new Disegno(),W=3.3,Z=-2
  // pavimento, pareti di assi e travi del tetto: come una casetta aperta davanti
  for(let i=0;i<11;i++)d.box(.62,.08,3.9,{pos:[-3.1+i*.62,-.04,-.1],col:['#cf9f70','#c79566','#d6a97b'][i*2%3],bordo:.006,mosso:.004})
  for(let i=0;i<10;i++){const y=.14+i*.28;d.box(W*2,.27,.1,{pos:[0,y,Z-.05],col:LEGNO[i%3],bordo:.006,mosso:.006});for(const s of[-1,1])d.box(.1,.27,3.4-.0*i,{pos:[s*(W+.05),y,Z+1.7],col:LEGNO[(i+1)%3],bordo:.008,mosso:.006})}
  d.forma([[-W-.1,0],[W+.1,0],[0,1.5]],.08,{pos:[0,2.8,Z-.1],col:'#ecd0a8'})
  const an=Math.atan2(1.5,W+.1),L=Math.hypot(1.5,W+.1)+.3;for(const s of[-1,1]){d.box(L,.16,.5,{pos:[s*(W+.25)/2,2.8+.72,Z+.15],rot:[0,0,-s*an],col:'#e8707a',bordo:.016})}
  d.box(W*2,.12,.06,{pos:[0,.06,Z+.03],col:'#b98a60',bordo:.008})
  // letto
  const[x,,z]=LETTO;d.box(1.62,.2,2.0,{pos:[x,.24,z+.22],col:'#c08a62'});d.box(1.72,1.05,.11,{pos:[x,.55,Z+.10],col:'#cf9c6c'});d.box(1.72,.52,.1,{pos:[x,.3,z+1.26],col:'#cf9c6c'})
  for(const s of[-1,1]){d.palla(.09,{pos:[x+s*.8,1.13,Z+.10],col:'#e8707a',bordo:.01},1,0);d.palla(.08,{pos:[x+s*.8,.62,z+1.26],col:'#e8707a',bordo:.01},1,0)}
  d.box(1.5,.18,1.94,{pos:[x,.41,z+.22],col:'#fffaf0',mosso:.01});d.palla(.5,{pos:[x,.68,z-.52],scala:[1.15,.46,.36],col:'#fffdf6',bordo:.012},2,.12)
  // camino di sassi: il fuoco sta nella nicchia
  const fx=2.05;d.box(1.5,.12,.72,{pos:[fx,.05,Z+.38],col:'#aaa2b6'});for(const s of[-1,1])for(let i=0;i<4;i++)d.box(.34,.27,.5,{pos:[fx+s*.53,.23+i*.275,Z+.27],col:['#c9c3d2','#b7b0c4','#d6d0dc'][(i+(s>0?1:0))%3],bordo:.010,mosso:.03})
  d.box(1.0,1.1,.05,{pos:[fx,.6,Z+.05],col:'#8d7a86',bordo:0});d.box(1.55,.13,.62,{pos:[fx,1.24,Z+.31],col:'#c08a62'})
  for(let i=0;i<6;i++){const y=1.44+i*.27,k=.62-i*.035;d.box(k*1.5,.27,.36,{pos:[fx,y,Z+.18],col:['#c9c3d2','#d6d0dc','#bdb6c9'][i%3],bordo:.010,mosso:.03})}
  for(const[a,b,r]of[[-.12,.19,.25],[.13,.19,-.3],[0,.27,.05]])d.cil(.055,.06,.56,{pos:[fx+a,b,Z+.32],rot:[0,r,P/2],col:'#a87a56',bordo:.008},7)
  // sulla mensola: una tazza, un vasetto e una stella
  d.cil(.06,.05,.12,{pos:[fx-.5,1.37,Z+.36],col:'#7cc4ee',bordo:.008},10);d.cil(.07,.05,.11,{pos:[fx+.5,1.36,Z+.36],col:'#e8707a',bordo:.008},9);for(let i=0;i<4;i++)d.palla(.055,{pos:[fx+.44+i*.04,1.46+.04*(i%2),Z+.36+.03*(i%3)],col:i%2?'#8fcb80':'#a9d98f',bordo:.006},1)
  // tappeto, cuscino, comodino con la lampada
  d.cil(.92,.92,.02,{pos:[FUOCO[0],.012,FUOCO[2]+.15],col:'#f3b6bd',bordo:.012,mosso:.001},28);d.cil(.70,.70,.02,{pos:[FUOCO[0],.022,FUOCO[2]+.15],col:'#fff4e2',bordo:0,mosso:.001},24);d.cil(.46,.46,.02,{pos:[FUOCO[0],.032,FUOCO[2]+.15],col:'#a9d6ee',bordo:0,mosso:.001},20)
  d.box(.44,.46,.42,{pos:[x+1.14,.25,Z+.32],col:'#cf9c6c'});d.palla(.03,{pos:[x+1.14,.30,Z+.55],col:'#ffcb45',bordo:.005},1,0);d.cil(.06,.08,.05,{pos:[x+1.14,.51,Z+.32],col:'#7cc4ee',bordo:.006});d.cil(.02,.02,.2,{pos:[x+1.14,.62,Z+.32],col:'#c08a62',bordo:.005},6);d.cil(.10,.18,.2,{pos:[x+1.14,.80,Z+.32],col:'#ffe6a6',luce:.7,bordo:.010},12)
  // finestra
  d.box(1.02,1.02,.08,{pos:[.42,1.62,Z+.05],col:'#fff4e2',mosso:.005});d.box(1.12,.07,.2,{pos:[.42,1.08,Z+.12],col:'#e0b384'});for(const s of[-1,1])for(let i=0;i<3;i++)d.box(.085,1.12,.05,{pos:[.42+s*(.46+i*.075),1.64,Z+.12+.02*(i%2)],col:i%2?'#f28b95':'#f7b3b9',bordo:.006})
  d.cil(.022,.022,1.5,{pos:[.42,2.23,Z+.14],rot:[0,0,P/2],col:'#c08a62',bordo:.006},6)
  return d.geo()}
export function stanza(u,{calmo,quadri=[]}){
  const scena=new T.Scene();scena.background=new T.Color('#f6e6cf')
  const tinta=new T.Color('#fff0de'),v={...u,uTinta:{value:tinta},uNotte:{value:1},uNebbia:{value:new T.Color('#f6e6cf')},uSu:{value:0},uBrivido:{value:new T.Vector2()}}
  const a=matCose(v),b=matBordo(v),g=arredo(),m=new T.Mesh(g,a);m.castShadow=m.receiveShadow=true;m.add(new T.Mesh(g,b));scena.add(m)
  const luce=new T.DirectionalLight(0xffffff,2.9);luce.position.set(2.6,8,9);luce.target.position.set(0,.6,-.8);luce.castShadow=true;luce.shadow.mapSize.set(1024,1024);Object.assign(luce.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:1,far:20});luce.shadow.normalBias=.03;luce.shadow.bias=-.0006;luce.shadow.radius=2;scena.add(luce,luce.target)
  // vetro: il cielo di fuori, con le gocce che scendono
  const vetro=new T.Mesh(new T.PlaneGeometry(.88,.88),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vU; void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vU; uniform vec3 uAlto,uBasso; uniform float uT,uTempo,uLampo,uNotte; float h(float n){return fract(sin(n*91.7)*43758.5);}
    void main(){ vec3 o=mix(uBasso,uAlto,smoothstep(.1,.95,vU.y)); o=mix(o,mix(${c('#9fd18c')},${c('#5f86a8')},uNotte),step(vU.y,.20+.05*sin(vU.x*7.)));
      for(int i=0;i<2;i++){ float f=float(i),x=vU.x*(11.+f*6.)+vU.y*.8,n=floor(x),y=fract(vU.y*1.4+uT*(1.3+h(n+f*9.))+h(n*3.1)); float k=smoothstep(.16,.02,abs(fract(x)-.5))*smoothstep(.0,.10,y)*smoothstep(.34,.10,y); o=mix(o,mix(vec3(1.),${c('#7d97c4')},.45),k*uTempo*.75); }
      o=mix(o,vec3(1.,1.,.96),uLampo*.7); vec2 q=abs(vU-.5); o=mix(o,${c('#fff4e2')},step(min(q.x,q.y),.022)); gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }`}));vetro.position.set(.42,1.62,-1.885);scena.add(vetro)
  // fuoco
  const fuoco=new T.Mesh(new T.PlaneGeometry(.74,.86),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:'varying vec2 vU; void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`precision highp sampler3D; varying vec2 vU; uniform float uT; uniform sampler3D tN; float n(vec3 p){return texture(tN,p/8.).r;}
    void main(){ vec2 p=vec2(vU.x*2.-1.,vU.y); float w=n(vec3(p.x*3.,p.y*2.6-uT*1.7,uT*.5))-.5; p.x+=w*.9*p.y; float r=abs(p.x)/(.80*pow(max(0.,1.-p.y),.75)*smoothstep(-.12,.16,p.y)+.001)+w*.35; if(r>1.) discard;
      vec3 o=r>.90?${INK}:r>.62?${c('#f2805f')}:r>.34?${c('#ffb545')}:${c('#fff0b0')}; gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }`}));fuoco.position.set(2.05,.62,-1.66);scena.add(fuoco)
  // quadretti: la foto se c'è, altrimenti nome e cuore nel colore del membro
  const posti=[[-1.34,2.24,.50],[-2.02,2.04,.40],[-.66,2.02,.40],[-2.62,1.60,.40],[-2.98,2.16,.34],[1.30,2.30,.34]]
  const cornici=new Disegno();quadri.slice(0,6).forEach((k,i)=>{const[x,y,l]=posti[i];cornici.box(l+.09,l*1.2+.09,.05,{pos:[x,y,-1.965],mosso:.004,rot:[0,0,.03*Math.sin(i*5)],col:['#ffcb45','#e8707a','#7cc4ee','#8fcb80','#f59db0','#c08a62'][i],bordo:.010})
    const t=document.createElement('canvas');t.width=250;t.height=300;const s=t.getContext('2d'),tex=new T.CanvasTexture(t);tex.colorSpace=T.SRGBColorSpace
    const disegno=()=>{s.fillStyle='#fffaf0';s.fillRect(0,0,250,300);s.fillStyle=k.col;s.strokeStyle='#17305c';s.lineWidth=6;s.lineJoin='round';s.beginPath();for(let j=0;j<=40;j++){const a=j/40*2*P,X=125+86*Math.sin(a)**3,Y=118-5.4*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));j?s.lineTo(X+Math.sin(j*3)*1.5,Y):s.moveTo(X,Y)}s.fill();s.stroke();s.fillStyle='#17305c';s.textAlign='center';let f=62;do{s.font=`700 ${f}px ${getComputedStyle(document.documentElement).getPropertyValue('--display')||'sans-serif'}`;f-=4}while(s.measureText(k.n).width>220);s.fillText(k.n,125,272);tex.needsUpdate=true}
    disegno();document.fonts?.ready.then(disegno)
    if(k.img){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const q=Math.max(250/im.width,300/im.height),w=im.width*q,h=im.height*q;s.drawImage(im,(250-w)/2,(300-h)*.25,w,h);try{s.getImageData(0,0,1,1);tex.needsUpdate=true}catch{}};document.fonts?.ready.then(()=>{im.src=k.img})}
    const q=new T.Mesh(new T.PlaneGeometry(l,l*1.2),new T.MeshBasicMaterial({map:tex}));q.position.set(x,y,-1.918);q.rotation.z=.03*Math.sin(i*5);scena.add(q)})
  const gc=cornici.geo(),mc=new T.Mesh(gc,a);mc.receiveShadow=true;mc.add(new T.Mesh(gc,b));scena.add(mc)
  // ---- coperta: un foglio che prende la forma di LYKYOU, orecchie comprese
  const NX=44,NZ=46,gq=new T.PlaneGeometry(1,1,NX,NZ),pos=gq.attributes.position,uv=gq.attributes.uv,tela={side:T.DoubleSide,vert:'uniform vec2 uBrivido; varying vec2 vQ;',pos:'vec3 transformed=position; vQ=uv; transformed.xy+=uBrivido*ss(.58,1.15,position.y);',fr:'varying vec2 vQ;'}
  const coperta=new T.Mesh(gq,materiale(v,{...tela,frag:`vec2 q=vQ*vec2(9.,11.); vec2 k=step(.5,fract(q)); float w=ns(vW*3.),g=ns(vW*14.); vec3 b=mix(${c('#fff6e8')},${c('#f0929b')},(k.x+k.y)*.5); b=mix(b,${c('#d9606d')},k.x*k.y*.7);
    float bo=min(min(vQ.x,1.-vQ.x)*1.7,min(vQ.y,1.-vQ.y)*2.); b=mix(${c('#fffaf0')},b,ss(.045,.055,bo+(w-.5)*.01)); col=toni(b,bw,w)*(1.+(g-.5)*.16); col=mix(col,${INK},ss(.012,.004,bo)*.85+ss(.006,.002,abs(bo-.05))*.4);`}))
  coperta.castShadow=coperta.receiveShadow=true;coperta.frustumCulled=false;scena.add(coperta)
  const orlo=new T.Mesh(gq,materiale(v,{side:T.BackSide,vert:'uniform vec2 uBrivido;',pos:'vec3 transformed=position+normal*.013; transformed.xy+=uBrivido*ss(.58,1.15,position.y);',frag:`col=${INK};`}));orlo.frustumCulled=false;coperta.add(orlo)
  const st={tutto:0,tuttoM:0,trema:0,tremaM:0}
  const Q=(x,l)=>Math.exp(-((x/l)**4))
  // una gobba morbida: centro, mezzi assi, altezza, rotazione
  const gobba=(x,z,[a,b,l,m,h,r=0])=>{const X=x-a,Z=z-b,c=Math.cos(r),s=Math.sin(r),k=((X*c+Z*s)/l)**2+((Z*c-X*s)/m)**2;return h*Math.exp(-(k**2.4)*.7)}
  // LYKYOU sdraiato di traverso, a pancia in giù, con la testa dove stanno i piedi: x dal centro del letto, z dal suo posto
  const TESTA=[.24,.62], CORPO=[[TESTA[0],TESTA[1],.40,.33,.62],[TESTA[0]+.03,TESTA[1]+.27,.16,.15,.36],[TESTA[0]-.36,TESTA[1]+.04,.14,.13,.30],[TESTA[0]+.36,TESTA[1]+.04,.14,.13,.30],[-.10,.20,.40,.27,.38,-.75],[-.38,-.10,.29,.27,.46],[-.68,.22,.24,.10,.22,1.1],[-.10,-.38,.32,.10,.20,.3],[-.42,.66,.30,.09,.18,-.25],[.62,.10,.10,.30,.19,.3]]
  const ORECCHIE=[[TESTA[0]-.21,TESTA[1]-.06,-.06],[TESTA[0]+.21,TESTA[1]-.06,.06]]
  const sagoma=(x,z)=>{let k=0;for(const g of CORPO)k+=gobba(x,z,g)**5;let y=k**.2;for(const[a,b,p]of ORECCHIE){const d=Math.hypot(x-a-p*.4,(z-b)/.85);y=Math.max(y,.92-Math.sqrt(d*d+.0012)*2.7)}return y}
  function stendi(){const[lx,ly,lz]=LETTO;let i=0
    for(let j=0;j<=NZ;j++)for(let k=0;k<=NX;k++,i++){const X=(k/NX-.5)*1.9,n=j/NZ,z=lerp(lerp(lz+.36,lz-.52,st.tutto),lz+1.20,n),ax=Math.abs(X),fuori=Math.max(0,ax-.78)
      let y=ly+.045+lerp(.08*Q(X,.55)*Q(z-lz-.75,.4),sagoma(X,z-lz)*Q(X,.95)*Math.min(1,(1-n)*7),st.tutto)+.012*Math.sin(X*9+z*5)+.008*Math.sin(z*17-X*6);y-=fuori*2.6;const x=lx+Math.sign(X)*(Math.min(ax,.78)+fuori*.25)
      pos.setXYZ(i,x,y,z);uv.setXY(i,k/NX,1-n)}
    pos.needsUpdate=true;gq.computeVertexNormals()}
  const lerp=(x,y,k)=>x+(y-x)*k
  stendi()
  let steso=-1; const cuoreLetto=V(LETTO[0]+.1,.82,LETTO[2]+.5)
  return {scena,st,tinta,cuoreLetto,brivido:v.uBrivido,
    passo(dt,t){
      // piccoli brividi, con una pausa tra l'uno e l'altro: smettono con la prima carezza
      st.trema+=((calmo?0:st.tremaM)-st.trema)*(1-Math.exp(-dt*4));const b=st.trema*st.tutto*Math.min(1,Math.max(0,Math.sin(t*2.6)*1.6));v.uBrivido.value.set(b*.0075*Math.sin(t*31),b*.003*Math.sin(t*43))
      if(st.tutto!==steso){const d=st.tuttoM-st.tutto;st.tutto=Math.abs(d)<.002?st.tuttoM:st.tutto+d*(1-Math.exp(-dt*10));stendi();steso=st.tutto===st.tuttoM?st.tutto:-1}else if(st.tuttoM!==st.tutto)steso=-1
      const k=calmo?0:.022*Math.sin(t*9)+.018*Math.sin(t*23.7);tinta.setRGB(1,.915+k*.5,.80+k).lerp(BIANCO,.35).multiplyScalar(1+.10*u.uLampo.value)}}
}
const BIANCO=new T.Color(1,1,1)
