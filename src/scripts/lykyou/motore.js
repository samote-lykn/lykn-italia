// LYKYOU in 3D (spec §50): guarda il puntatore, si fa grattare, si lascia prendere la coda, saluta, salta, starnutisce e cade.
// Il modello nasce da design/lykyou-3d/ (lykyou.py crea la scena in Blender, esporta.py la scrive in lykyou.dat, compresso con gzip).
import {ballo as leggi} from './balli/ballo.js'
import {CHARM} from './balli/charm.js'
import * as T from 'three'
import {materiali,rumore} from './stile.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t
const NODI=[[-.3,1.75,-.9],[-1.117,1.603,-1.239],[-1.993,1.6,-1.414],[-2.87,1.766,-1.447],[-3.598,2.279,-1.462],[-4.113,3.005,-1.424],[-4.341,3.868,-1.339],[-4.5,4.75,-1.3]].map(a=>V(...a)), NN=NODI.length
const TAN=NODI.map((p,i)=>NODI[Math.min(NN-1,i+1)].clone().sub(NODI[Math.max(0,i-1)]).normalize())
class Molla{constructor(x=0,k=120,d=14){this.x=this.m=x;this.v=0;this.k=k;this.d=d}passo(t){this.v+=((this.m-this.x)*this.k-this.v*this.d)*t;this.x+=this.v*t;return this.x}}
// mondo (spec §51): se c'è, scena, camera e passi arrivano da fuori e LYKYOU non ha un'inquadratura sua.
// { r, scena, cam, scala, indici, fronte(a): verso di chi guarda, moto: { passo, corsa, seduto, testa:[x,y,z], mira, calcio, strabico } }
export function lykyou(canvas,dati,{calmo=false,suEvento=()=>{},mondo=null}={}){
  const r=mondo?mondo.r:new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'}), K=mondo?.scala||1, mo=mondo?.moto; if(!mondo){r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; r.setClearColor(0,0)}
  // ---- modello
  const h=new Uint32Array(dati,0,2),n=h[0],ni=h[1]; let o=8; const pos=new Int16Array(dati,o,n*3); o+=Math.ceil(n*6/4)*4; const nr=new Int8Array(dati,o,n*4); o+=n*4; const os=new Uint8Array(dati,o,n*4); o+=n*4; const ix=mondo?.indici||new Uint16Array(dati,o,ni)
  const P=new Float32Array(n*3); for(let i=0;i<P.length;i++)P[i]=pos[i]/32767*12
  // muso (osso 16): naso, bocca e denti insieme, per le smorfie; sfuma verso guance e occhi
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1]-5.5,m=os[i*4+3];if(os[i*4]!==1||os[i*4+2]>8||P[i*3+2]<1.2||m===7||m===8||m>11)continue;const a=clamp((1-Math.hypot(x/2,y/(y>0?.98:1.05)))/.5,0,1);if(a>0){os[i*4+1]=16;os[i*4+2]=Math.round(255*a*a*(3-2*a))}}
  // gambe: nel modello fanno parte del corpo; qui ricevono due ossa (14 destra, 15 sinistra) che sfumano verso la pancia
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1];if(os[i*4]!==0||os[i*4+1]>5||os[i*4+2]>8||y>1.75)continue;const a=clamp((1.75-y)/.95,0,1),b=clamp((Math.abs(x)-.04)/.34,0,1);os[i*4+1]=x>0?14:15;os[i*4+2]=Math.round(255*a*a*(3-2*a)*Math.max(b*b*(3-2*b),clamp((.6-y)/.25,0,1)))}
  const attr={normal:new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr,4),3,0,true),position:new T.BufferAttribute(P,3),nrm4:new T.BufferAttribute(nr,4,true),osso:new T.BufferAttribute(os,4)}
  const geo=i=>{const g=new T.BufferGeometry();for(const k in attr)g.setAttribute(k,attr[k]);g.setIndex(new T.BufferAttribute(i,1));return g}
  const c=[];for(let i=0;i<ix.length;i+=3){const[a,b,d]=[ix[i],ix[i+1],ix[i+2]];if(nr[a*4+3]||nr[b*4+3]||nr[d*4+3])c.push(a,b,d)}
  const B=Array.from({length:27},()=>new T.Matrix4()), u={uB:{value:B},tN:{value:rumore()},uPup:{value:new T.Vector4(0,0,1,0)},uOcchi:{value:new T.Vector4()},uRosso:{value:0},uTinta:{value:new T.Color(1,1,1)},uZ:{value:1},uStra:{value:0},uAmm:{value:0},uAsc:{value:0},uBra:{value:0}}
  const M=materiali(u), scena=mondo?mondo.scena:new T.Scene(), radice=new T.Group(), corpo=new T.Group(), pelle=new T.Mesh(geo(ix),M.pelle), bordo=new T.Mesh(geo(new Uint16Array(c)),M.contorno)
  pelle.castShadow=pelle.receiveShadow=true; pelle.customDepthMaterial=M.ombra; pelle.frustumCulled=bordo.frustumCulled=false; corpo.add(pelle,bordo); radice.scale.setScalar(K); radice.add(corpo); scena.add(radice)
  const terra=new T.Mesh(new T.PlaneGeometry(80,60),M.terra); terra.rotation.x=-Math.PI/2; terra.position.y=-.13; terra.receiveShadow=true; if(!mondo)scena.add(terra)
  // stelline dello stordimento
  const stella=R=>{const g=new T.Shape();for(let i=0;i<=10;i++){const a=Math.PI/2+i*Math.PI/5,q=(i%2?.50:1)*R;g[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}return new T.ShapeGeometry(g)}
  const stelle=new T.Group(), gS=stella(.46), gB=stella(.70), mS=new T.MeshBasicMaterial({color:'#ffcb45'}), mB=new T.MeshBasicMaterial({color:'#4a3a4c'})
  for(let i=0;i<6;i++){const g=new T.Group(),a=new T.Mesh(gB,mB),b=new T.Mesh(gS,mS);b.position.z=.03;g.add(a,b);stelle.add(g)} stelle.visible=false; scena.add(stelle)
  const sole=new T.DirectionalLight(0xffffff,2.9); sole.position.set(-.261*20,.766*20,.587*20); sole.castShadow=true; sole.shadow.mapSize.set(1024,1024); Object.assign(sole.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:45}); sole.shadow.normalBias=.06; sole.shadow.bias=-.0008; sole.shadow.radius=2; if(!mondo)scena.add(sole)
  const cam=mondo?mondo.cam:new T.PerspectiveCamera(25,1,10,70); if(!mondo){cam.position.set(0,8.4,33); cam.lookAt(0,5.85,0)}
  // ---- stato
  const giro=new Molla(-.28,60,13), testaY=new Molla(0,70,13), testaX=new Molla(0,70,13), testaZ=new Molla(0,60,9), occX=new Molla(0,260,26), occY=new Molla(0,260,26), schiaccia=new Molla(1,260,15), inclina=new Molla(0,90,10)
  const orD=new Molla(0,170,9), orS=new Molla(0,170,9), brD=new Molla(0,130,12), brS=new Molla(0,130,12), felice=new Molla(0,140,22), rosso=new Molla(0,40,12), pupilla=new Molla(1,160,14)
  const RX=new Molla(0,260,26),RY=new Molla(0,260,26),RZ=new Molla(0,260,26),ROT=[RX,RY,RZ],qr=new T.Quaternion(),ax=V(),t3=V(); const SM=[0,0,0,1,1].map(x=>new Molla(x,190,17)); const coda=NODI.map(p=>({p:p.clone(),v:V()})), mira={x:0,y:0,quando:-9,ultimo:-9}
  let vis=true, tempo=0, saltoY=0, saltoV=0, fase='', faseT=0, saluto=-1, carezza=0, piacere=0, cuore=0, mano=[0,0], daSolo=0, spin=0, piro=0, giri=0, giroPrima=-.28, cad='', cadT=0, tilt=0, tiltV=0, scossa=0, etciu=-1, sbam=false, verso=0, blink=2.5, presa=null, rigida=0, vaga=[0,0,0]
  // casa = verso dove guarda da fermo; quieto = secondi senza che nessuno lo tocchi; rientro = si è accorto di dare le spalle e torna
  let fronte=0, siedeM=0, corre=0, avD=0, avS=0, piega=0; let casa=-.28, quieto=0, rientro='', rT=0, da=0, base=0, ballo=-1, sfuma=0, danza=null, musica=null, D=null, battito=-1, passi=0, ampio=0, salti=0, ultimoSalto=-99, stanco=-1, siede=0, noT=0, sbuffo=0, indietro=0, atterra=false, avanti=false; const via=[0,0], GIRO=2*Math.PI, ETCIU=2.0
  const avvolgi=a=>Math.atan2(Math.sin(a),Math.cos(a)), dolce=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}, sullaTesta=()=>{t3.set(0,9.2,0).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld).project(cam);return[(t3.x+1)/2,(1-t3.y)/2]}
  const tocca=()=>{quieto=0;rientro='';ballo=-1;pupilla.m=1}
  // ---- zone sensibili: elissoidi legati alle ossa
  const ZONE=[['orecchio',2,[1.43,9.3,.05],[.75,1.6,.6]],['orecchio',3,[-1.43,9.3,.05],[.75,1.6,.6]],['naso',1,[0,5.93,2.65],[.72,.58,.72]],['testa',1,[0,6.45,.1],[3.7,2.35,2.6]],['zampa',21,[2.6,2.85,.13],[.95,.85,.8]],['zampa',26,[-2.6,2.85,.13],[.95,.85,.8]],['corpo',0,[0,2.4,0],[1.95,2.5,1.6]],...NODI.slice(2).map((p,i)=>['coda',8+i,[p.x,p.y,p.z],[.95,.95,.95],i+2])]
  const raggio=new T.Raycaster(), nd=new T.Vector2(), inv=new T.Matrix4(), q=V(), dd=V()
  const ndc=(x,y)=>{const b=canvas.getBoundingClientRect();return nd.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2)}
  function colpo(x,y){raggio.setFromCamera(ndc(x,y),cam);let best=null;for(const z of ZONE){inv.multiplyMatrices(corpo.matrixWorld,B[z[1]]).invert();q.copy(raggio.ray.origin).applyMatrix4(inv);dd.copy(raggio.ray.direction).transformDirection(inv);const R=V(...z[3]);q.sub(V(...z[2])).divide(R);dd.divide(R);const a=dd.dot(dd),b=q.dot(dd),e=q.dot(q)-1,k=b*b-a*e;if(k<0)continue;const t=(-b-Math.sqrt(k))/a;if(!best||t<best.t)best={t,zona:z[0],nodo:z[4],osso:z[1]}}return best}
  // ---- azioni
  // stanco: per 20 secondi scuote la testa e non fa niente di quello che gli si chiede
  const RIPOSO=20, rifiuta=()=>{if(stanco<0)return false;if(noT<=0){noT=.8;suEvento('no')}return true}
  const occupato=()=>cad||fase||piro||etciu>=0
  const az={
    salta(libero){if(rifiuta())return;if(occupato())return;if(!libero)tocca();if(tempo-ultimoSalto>12)salti=0;if(!libero)salti++;ultimoSalto=tempo;fase='giu';faseT=0;suEvento('salto')},
    saluta(){if(rifiuta())return;if(saluto>=0||cad||piro)return;tocca();saluto=0;suEvento('saluto')},
    accarezza(){if(rifiuta())return;if(cad||piro)return;tocca();daSolo=2.6},
    // il tasto Gira: accelera da solo finché arriva il capogiro (con "riduci animazioni" solo le stelline)
    piroetta(){if(rifiuta())return;if(occupato()||giu)return;tocca();if(calmo)return az.stordisci();daSolo=spin=0;piro=.001},
    gira(d){if(rifiuta())return;if(cad||giu||piro)return;tocca();giro.m+=d*1.05},
    // orologio: a che secondo della coreografia è la musica (null quando finisce); senza, il tempo lo tiene lui
    balla(orologio){if(rifiuta())return;if(occupato()||giu||ballo>=0)return;tocca();danza=leggi(CHARM,calmo);musica=typeof orologio==='function'?orologio:null;daSolo=spin=0;saluto=-1;piacere=carezza=0;ballo=0;battito=-1;casa=0;base=mondo?mondo.fronte(giro.m):GIRO*Math.round(giro.m/GIRO)},
    starnuta(){if(rifiuta())return;if(occupato())return;tocca();etciu=0;sbam=atterra=false;daSolo=0;piacere=carezza=0;suEvento('solletico')},
    stordisci(){if(cad)return;tocca();etciu=-1;cad='barcolla';cadT=0;if(mondo)fronte=mondo.fronte(giro.m);giu=presa=null;spin=piro=giri=daSolo=0;saluto=-1;piacere=carezza=0;suEvento('barcolla')},
    orecchio(i){(i===2?orD:orS).v+=i===2?-5:5;pupilla.v+=2}}
  let giu=null, ultX=0, ultY=0, ultT=0, su=null
  // d = quanto si è mosso il dito sulla testa, in pixel
  const gratta=(x,y,d)=>{const b=canvas.getBoundingClientRect();mano=[(x-b.left)/b.width,(y-b.top)/b.height];const g=mondo?d/mondo.larghezza():d/b.width;carezza=.55;piacere=Math.min(1,piacere+g*.55)
    if(piacere>.45){cuore-=g;if(cuore<0){suEvento('cuore',mano[0]+(Math.random()-.5)*(mondo?.02:.10),mano[1]-.03);cuore=.35+Math.random()*1.5}}}
  const guarda=(x,y)=>{ndc(x,y);mira.x=nd.x;mira.y=nd.y;mira.quando=tempo}
  const muovi=e=>{if(!vis&&!giu)return;guarda(e.clientX,e.clientY)
    if(presa){raggio.setFromCamera(ndc(e.clientX,e.clientY),cam);raggio.ray.intersectPlane(presa.piano,q)&&presa.m.copy(corpo.worldToLocal(q.clone()));return}
    if(giu?.zona==='sfondo'){const g=(e.clientX-ultX)/canvas.clientWidth*6.6,t=performance.now();giro.m+=g;spin=lerp(spin,g/Math.max(.008,(t-ultT)/1000),.4);ultT=t;ultX=e.clientX;return}
    if(e.target!==canvas&&!giu)return
    const h=colpo(e.clientX,e.clientY); su=h?.zona; if(!mondo||h)canvas.style.cursor=h?(h.zona==='coda'?'grab':'pointer'):'ew-resize'
    const d=Math.hypot(e.clientX-ultX,e.clientY-ultY); if(d>3){if(giu&&(h?.zona==='testa'||h?.zona==='orecchio')&&giu.zona!=='corpo'&&giu.zona!=='zampa'&&giu.zona!=='naso')gratta(e.clientX,e.clientY,Math.min(d,60));ultX=e.clientX;ultY=e.clientY}}
  const premi=e=>{if(e.button||cad||rifiuta())return;tocca();spin=piro=0;ultT=performance.now();ultX=e.clientX;ultY=e.clientY;guarda(ultX,ultY);const h=colpo(ultX,ultY);giu=h||{zona:'sfondo'};canvas.setPointerCapture(e.pointerId)
    if(h?.zona==='coda'){const w=corpo.localToWorld(coda[h.nodo].p.clone());raggio.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),w),q);const pr=corpo.worldToLocal(q.clone());presa={k:h.nodo,m:pr,s:pr.clone().sub(coda[h.nodo].p),piano:new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),w)};canvas.style.cursor='grabbing';pupilla.m=.72;suEvento('coda')}
    else if(h?.zona==='naso')az.starnuta(); else if(h?.zona==='testa'){carezza=.35;testaX.v+=.9} else if(h?.zona==='orecchio'){az.orecchio(h.osso)}}
  const lascia=()=>{if(!giu)return;if(giu.zona!=='sfondo'||performance.now()-ultT>90)spin=0;if(giu.zona==='corpo')az.salta();if(giu.zona==='zampa')az.saluta();if(presa){presa=null;pupilla.m=1;canvas.style.cursor='grab'}giu=null}
  // sul telefono la pagina deve poter scorrere: si blocca solo se il dito è su LYKYOU
  const tocco=e=>{const t=e.touches[0];if(e.touches.length===1&&colpo(t.clientX,t.clientY))e.preventDefault()}
  if(!mondo){addEventListener('pointermove',muovi,{passive:true}); canvas.addEventListener('pointerdown',premi); addEventListener('pointerup',lascia); addEventListener('pointercancel',lascia); canvas.addEventListener('touchstart',tocco,{passive:false}); canvas.style.touchAction='pan-y'}
  // ---- movimento
  const m1=new T.Matrix4(),m2=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),riposo=NODI.map(()=>V()),t1=V(),t2=V()
  const perno=(out,base,p,x,y,z)=>{m1.makeTranslation(p.x,p.y,p.z);m2.makeRotationFromEuler(eu.set(x,y,z,'YXZ'));out.copy(base).multiply(m1).multiply(m2).multiply(m1.makeTranslation(-p.x,-p.y,-p.z))}
  const COLLO=V(0,4.35,0),ORD=V(1.43,8.5,0),ORS=V(-1.43,8.5,0),SPD=V(1.45,3.62,0),SPS=V(-1.45,3.62,0),MUSO=V(0,5.5,2.2),ANCAD=V(.78,1.25,0),ANCAS=V(-.78,1.25,0)
  // braccio piegato. MANI: dove va la zampa rispetto al corpo (x verso il suo lato, y, z avanti) e da che parte punta il gomito (su +, giù -)
  const MANI=Array.from({length:8},()=>new Molla(0,300,27)), SULB=[.2,.65,1.05,1.45,1.8], ASSE=V(1.15,-.77,.13).normalize(), bz=Array.from({length:5},()=>V()), as=V(), at=V(), bu=V(), bm=V(), go=V(), qb=new T.Quaternion(), qg=new T.Quaternion()
  const NODO=1.05/1.8, CICCIA=[.06,.14,.2,.2,.14], TUBO=[.12,.02,-.05,-.03,.03]; let mani=0
  // niente braccia dentro la pancia o la testa: un punto che ci finisce viene spinto fuori
  const fuori=(p,y,rx,ry,rz)=>{const a=p.x/rx,b=(p.y-y)/ry,c=p.z/rz,d=Math.hypot(a,b,c);if(d<1){const f=Math.sqrt(Math.max(0,1-a*a-b*b));p.z=Math.max(p.z,rz*f)}}
  function braccio(da,primo,lato,spalla,o){
    if(mani<=.004){for(let i=0;i<5;i++)B[primo+i].copy(B[da]);return}
    bm.set(MANI[o].x*lato,MANI[o+1].x,MANI[o+2].x);fuori(bm,2.4,2.2,2.6,2.1);fuori(bm,6.45,3.9,2.4,2.75)
    // gomito: a metà strada, spostato in fuori quanto basta perché il braccio non sia mai teso del tutto
    at.copy(bm).sub(spalla);const d=at.length(),L=Math.max(3.3-.1*(D?.netto||0),d*1.12);at.divideScalar(d||1);go.set(lato,MANI[o+3].x,.15);go.addScaledVector(at,-go.dot(at)).normalize().multiplyScalar(Math.sqrt(L*L-d*d)/2).add(t1.copy(spalla).add(bm).multiplyScalar(.5))
    for(let i=0;i<5;i++){const t=SULB[i]/1.8,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t;const F=.92 // curva con il gomito ben segnato
      bz[i].set(0,0,0).addScaledVector(spalla,a+(b)*(1-F)).addScaledVector(go,(b+c)*F).addScaledVector(bm,e+c*(1-F))}
    // gomito netto: la curva si avvicina a due segmenti dritti (non del tutto: lo spigolo vivo fa una punta di pelle)
    const n=D?.netto||0;if(n)for(let i=0;i<5;i++){const t=SULB[i]/1.8;at.copy(t<NODO?spalla:go).lerp(t<NODO?go:bm,t<NODO?t/NODO:(t-NODO)/(1-NODO));bz[i].lerp(at,n*.35)}
    as.copy(ASSE);as.x*=lato
    for(let i=0;i<5;i++){at.copy(i<4?bz[i+1]:bm);if(i<4)at.sub(i?bz[i-1]:spalla);else at.sub(bz[3]);at.normalize()
      if(i===0){bu.copy(as);qb.identity()} qg.setFromUnitVectors(bu,at);qb.premultiply(qg);bu.copy(at)
      m1.makeRotationFromQuaternion(qb);m1.setPosition(bz[i]);t1.copy(spalla).addScaledVector(as,SULB[i]);// quando balla il braccio si allunga: lo ingrosso, altrimenti sembra tirato. Piegato (netto) resta di spessore pari, altrimenti riempie la piega e diventa un triangolo
      {const r=1+CICCIA[i]+(TUBO[i]-CICCIA[i])*n,q=1-r,{x,y,z}=as;m2.set(r+q*x*x,q*x*y,q*x*z,0,q*x*y,r+q*y*y,q*y*z,0,q*x*z,q*y*z,r+q*z*z,0,0,0,0,1);m1.multiply(m2)}
      m2.makeTranslation(-t1.x,-t1.y,-t1.z);m1.multiply(m2).premultiply(B[0])
      const E=B[primo+i].elements,A=B[da].elements,Z=m1.elements;for(let k=0;k<16;k++)E[k]=A[k]+(Z[k]-A[k])*mani}
  }
  function passo(dt){
    tempo+=dt; const vivo=calmo?0:1, resp=Math.sin(tempo*2.1)*vivo
    if(fase){faseT+=dt
      if(fase==='giu'){schiaccia.m=.80;if(faseT>.17){fase='su';saltoV=10.2;schiaccia.m=1.10;schiaccia.v=2.5;orD.v-=2;orS.v+=2}}
      else if(fase==='su'){saltoV-=36*dt;saltoY+=saltoV*dt;if(saltoV<0)schiaccia.m=1.03;if(saltoY<=0){saltoY=0;fase='arrivo';faseT=0;schiaccia.m=.84;schiaccia.v=-3.2;orD.v+=2.5;orS.v-=2.5}}
      else if(faseT>.10){schiaccia.m=1;if(faseT>.3){fase='';if(salti>4){salti=0;stanco=0;sbuffo=.25;saluto=-1;daSolo=0;piacere=carezza=0}}}}
    // troppi giri: barcolla, cade di lato con un tonfo, resta stordito e si rialza
    if(!giu&&!cad&&spin){giro.m+=clamp(spin,-9,9)*dt;spin*=Math.exp(-2.4*dt);if(Math.abs(spin)<.15)spin=0}
    if(piro){piro+=dt;giro.m+=Math.min(15,2+piro*8)*dt}
    if(!cad){giri=Math.max(0,giri+Math.abs(giro.x-giroPrima)-dt*1.1);if(giri>21)az.stordisci()} giroPrima=giro.x
    if(cad){cadT+=dt;const g=mondo?fronte-.12:-.12+6.28318*Math.round((giro.m+.12)/6.28318);giro.m=g
      if(cad==='barcolla'){tilt=calmo?0:-Math.sin(cadT*8.5)*.13*Math.min(1,cadT*2);if(cadT>1.1){cad=calmo?'terra':'cade';cadT=0;tiltV=.5}}
      else if(cad==='cade'){tiltV+=(2.5+15*Math.max(0,tilt))*dt;tilt+=tiltV*dt;if(tilt>=1.13){tilt=1.13;if(tiltV>1){if(tiltV>3){scossa=1;const p=V(...[4.2,6.6,0]).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld).project(cam);suEvento('tonfo',(p.x+1)/2,mondo?(1-p.y)/2:.80)}schiaccia.v-=tiltV*.45;orD.v-=tiltV*.6;orS.v-=tiltV*.6;testaZ.v-=tiltV*.3;tiltV*=-.24}else{cad='terra';cadT=0;tiltV=0}}}
      else if(cad==='terra'){if(cadT>(calmo?2.2:3.6)){cad='alza';cadT=0}}
      else{const k=clamp(cadT/.75,0,1),q=k*k*(3-2*k);tilt=calmo?0:1.13*(1-q)-.10*Math.sin(k*Math.PI)*k;if(k>=1){cad='';tilt=0;giri=0;schiaccia.v-=2;testaY.v+=9;orD.v+=3;orS.v-=3}}}
    // se resta di spalle e nessuno lo tocca, se ne accorge, si sorprende e torna camminando
    if(giu||cad||piro||fase||spin||saluto>=0||etciu>=0||daSolo>0||ballo>=0||rientro||stanco>=0)quieto=0; else quieto+=dt
    let bob=0, roll=0, posa=null, gioia=0, voltata=null; const cammino=[0,0]
    if(!mondo&&!rientro&&!calmo&&quieto>3&&Math.abs(avvolgi(giro.x))>1.15){rientro='sorpresa';rT=0;da=avvolgi(giro.x);casa=0;pupilla.m=.6;orD.v-=4;orS.v+=4;schiaccia.v+=2.2;suEvento('sorpresa',...sullaTesta())}
    if(rientro){rT+=dt
      if(rientro==='sorpresa'){bob=.55*Math.sin(Math.PI*clamp(rT/.34,0,1));const k=1-dolce((rT-.8)/.35);posa=[1.15*k,1.15*k];voltata=-Math.sign(da)*.95;if(rT>1.15){rientro='cammina';rT=0;pupilla.m=1;base=giro.m-avvolgi(giro.m);da=avvolgi(giro.m)}}
      else{const T=1.2+Math.abs(da)*.75,e=dolce(rT/T),g=Math.abs(da)*(1-e),R=1.5*Math.min(1,Math.abs(da)/2),d=Math.abs(da);giro.m=base+Math.sign(da)*g
        cammino[0]=Math.sign(da)*R*(Math.cos(g)-Math.cos(d)-e*(1-Math.cos(d)));cammino[1]=R*(Math.sin(d)-Math.sin(g)-e*Math.sin(d))
        voltata=-Math.sign(da)*Math.min(.6,g*.6)
        if(rT>=T){rientro='';schiaccia.v-=1.5;saluto=0;suEvento('saluto')}}}
    const Dp=D; D=null
    if(ballo>=0){const ora=musica?musica():ballo+dt;ballo=ora===null||ora>=danza.durata?-1:Math.max(0,ora)}
    if(ballo>=0){const{mD,mS}=danza.posa(ballo+(musica?.anticipo??.08));[...mD,...mS].forEach((v,i)=>MANI[i].m=v);if(mani<.02)MANI.forEach(m=>{m.x=m.m;m.v=0}); /* le zampe hanno una molla: partono un attimo prima */ D=danza.posa(ballo); const q=Math.floor(ballo/danza.battito)
      if(q!==battito&&ballo>0&&ballo<danza.durata-1){battito=q;const[x,y]=sullaTesta();suEvento('nota',x+(q%2?.17:-.17),y+.08,q)}
      posa=[.1,.1];gioia=D.felice>.5?1:0;roll=D.storto;bob=D.salto-D.giu;giro.m=base+D.gira;sfuma=1}
    // interrotto a metà: la posa si scioglie in un attimo invece di sparire
    else if(Dp&&(sfuma*=Math.exp(-dt*15))>.02){const k=Math.exp(-dt*15);D=Dp;for(const v in D)if(v!=='mD'&&v!=='mS')D[v]*=k;roll=D.storto;bob=D.salto-D.giu}
    // starnuto: il naso prude e si scuote, inspira, etciù con un saltello all'indietro, poi torna avanti a passi
    if(etciu>=0){etciu+=dt;const e=etciu;if(e<ETCIU)verso=giro.x
      if(e<ETCIU){const k=dolce((e-1.2)/.7);posa=[.05+.75*k,.05+.75*k]}
      else if(e<ETCIU+.42){const k=(e-ETCIU)/.42;posa=[1.05,1.05];if(!calmo){bob=.75*4*k*(1-k);indietro=3.4*(1-(1-k)**2)}}
      else{posa=[.08,.08];indietro=calmo?0:3.4*(1-dolce((e-ETCIU-1.35)/1.5))}
      if(e>=ETCIU+.42&&!atterra){atterra=true;if(!calmo){schiaccia.v-=3;orD.v+=2.5;orS.v-=2.5}}
      avanti=!calmo&&e>ETCIU+1.35&&e<ETCIU+2.75
      if(e>ETCIU+(calmo?1.1:2.9)){etciu=-1;indietro=0;avanti=false}
      cammino[0]=-Math.sin(verso)*indietro;cammino[1]=-Math.cos(verso)*indietro}else{indietro=0;avanti=false}
    // passi: una gamba si alza mentre l'altra spinge
    const inPasso=!calmo&&(rientro==='cammina'||avanti)
    if(!mo?.passo)ampio=lerp(ampio,inPasso?1:0,1-Math.exp(-dt*9)); if(rientro==='cammina'||avanti)passi+=dt*9.5;
    // nel mondo i passi seguono la velocità: di corsa si inclina in avanti e rimbalza
    if(mo){const p=ballo>=0||etciu>=0||cad?0:clamp(mo.passo*2.2,0,1);corre=lerp(corre,p?mo.corsa:0,1-Math.exp(-dt*6));if(p){ampio=lerp(ampio,p*(1+.9*corre),1-Math.exp(-dt*9));passi+=dt*lerp(8.5,17,corre)*(.5+.5*p);const s=Math.sin(passi),a=Math.min(1,ampio);bob=a*lerp(.12,.95,corre)*Math.abs(s);roll=a*lerp(.065,.075,corre)*s;posa=[lerp(.12,.85,corre)+lerp(.22,.4,corre)*s,lerp(.12,.85,corre)-lerp(.22,.4,corre)*s]}
      siedeM=lerp(siedeM,mo.seduto&&!fase&&!cad&&etciu<0&&ballo<0?1:0,1-Math.exp(-dt*7));if(siedeM>.3&&saluto<0)posa=[.05,.05]}
    if(rientro==='cammina'||avanti){bob=.10*Math.abs(Math.sin(passi))*ampio;roll=.065*Math.sin(passi)*ampio;posa=[.12+.22*Math.sin(passi),.12-.22*Math.sin(passi)]}
    if(rientro==='cammina'||etciu>=0){via[0]=cammino[0];via[1]=cammino[1]}else{const k=Math.exp(-dt*7);via[0]*=k;via[1]*=k}
    // più di quattro salti: sbuffa, si siede e per un po' non vuole saperne
    if(stanco>=0){stanco+=dt;noT=Math.max(0,noT-dt);sbuffo-=dt;posa=[.10-.06*siede,.10-.06*siede]
      if(sbuffo<0&&stanco<RIPOSO-1.5){t1.set(0,5.35,3.1).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld);t2.set(0,5.0,6).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld);t1.project(cam);t2.project(cam);if(Math.abs(avvolgi(giro.x))<1.5)suEvento('sbuffo',(t1.x+1)/2,(1-t1.y)/2,(t2.x-t1.x)/2,(t1.y-t2.y)/2,stanco<1);schiaccia.v-=1.1;testaX.v+=1.6;sbuffo=stanco<2?1.5:3.4+Math.random()*1.5}
      if(stanco>RIPOSO){stanco=-1;schiaccia.v+=2.5;orD.v-=2.5;orS.v+=2.5}}
    siede=dolce(stanco>=0?Math.min((stanco-1.3)/.6,(RIPOSO-stanco)/.6):0); if(mo)siede=Math.max(siede,siedeM<.01?0:siedeM)
    const affanno=stanco>=0?vivo*Math.sin(stanco*7.5)*Math.max(.35,1-stanco/9):0
    const stord=cad==='cade'||cad==='terra'; scossa*=Math.exp(-dt*7)
    const aria=fase==='su'?clamp(saltoY/1.2,0,1):0
    // braccia e saluto
    const vola=piro?Math.min(.8,piro*.6):0; let bd=.05*resp+.95*aria+vola, bs=.05*resp+.95*aria+vola, tz=0; if(posa){[bd,bs]=posa} if(mo){const b=!cad&&etciu<0&&ballo<0&&saluto<0?mo.braccia:null,e=1-Math.exp(-dt*11);avD=lerp(avD,b?.[0]?b[0][0]:0,e);avS=lerp(avS,b?.[1]?b[1][0]:0,e);if(b?.[0])bd=b[0][1];if(b?.[1])bs=b[1][1];piega=lerp(piega,mo.piega,e)} {const e=1-Math.exp(-dt*14);if(D||!mo){avD=lerp(avD,0,e);avS=lerp(avS,0,e);piega=lerp(piega,D?D.china:0,e)}} if(saluto>=0){saluto+=dt;const e=Math.min(1,saluto/.25)*Math.min(1,Math.max(0,(2.3-saluto)/.3));bd=e*(1.16+.30*Math.sin(saluto*13));tz=-.10*e;if(saluto>2.3)saluto=-1}
    if(cad==='barcolla'||cad==='cade'){bd=1.05+.35*Math.sin(tempo*19);bs=1.05+.35*Math.cos(tempo*17)}else if(cad==='terra'){bd=1.0;bs=.35+.05*resp} brD.m=bd;brS.m=bs;brD.passo(dt);brS.passo(dt)
    // carezza
    if(daSolo>0){daSolo-=dt;const b=canvas.getBoundingClientRect(),p=V(Math.sin(tempo*9)*.8,8.3,1).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld).project(cam);gratta(b.left+(p.x+1)/2*b.width,b.top+(1-p.y)/2*b.height,(mondo?mondo.larghezza():b.width)*dt*1.3)}
    carezza=Math.max(0,carezza-dt); if(carezza<=0)piacere=Math.max(0,piacere-dt*.7); const fel=gioia||(piacere>.22&&(carezza>0||piacere>.6))?1:0, spinge=carezza>0?clamp((mano[0]-.5)*2.2,-1,1):0; tz-=spinge*.10; felice.m=fel;felice.passo(dt);rosso.m=fel;rosso.passo(dt); if(fel){tz+=.05*Math.sin(tempo*7);orD.m=-.30;orS.m=.30}else{orD.m=-.02*resp;orS.m=.02*resp}
    orD.passo(dt);orS.passo(dt)
    // sguardo
    let gx,gy; const rec=tempo-mira.quando<4
    if(presa){t1.copy(coda[presa.k].p).applyMatrix4(corpo.matrixWorld).project(cam);gx=t1.x;gy=t1.y}
    else if(rec){gx=mira.x;gy=mira.y}else{if((vaga[2]-=dt)<0)vaga=[(Math.random()-.5)*1.6*vivo,(Math.random()*.6)*vivo,1.5+Math.random()*2.5];[gx,gy]=vaga}
    const asp=cam.aspect, hy=.12; let yw=Math.atan2(clamp(gx*asp,-3,3),1.05), pt=Math.atan2(clamp(gy-hy,-2.5,2.5),1.5)
    if(mondo&&!presa){if(mo.mira){t1.copy(mo.mira).sub(radice.position);yw=Math.atan2(t1.x,t1.z);pt=Math.atan2(t1.y/K-6.5,Math.hypot(t1.x,t1.z)/K)}else{yw=giro.x+vaga[0]*.8;pt=vaga[1]*.3}}
    let rel=yw-giro.x; rel=Math.atan2(Math.sin(rel),Math.cos(rel)); if(Math.abs(rel)>1.9)rel=0
    testaY.m=clamp(rel*.55,-.62,.62)*(calmo?.4:1);testaX.m=clamp(-pt*.38,-.20,.26)+.02*resp-.10*fel*-1;testaZ.m=tz; if(cad){testaY.m=stord?.10:0;testaX.m=stord?-.04:0;testaZ.m=cad==='terra'?.05*Math.sin(tempo*2.6):cad==='barcolla'?.16*vivo*Math.sin(tempo*8.5+1):0}
    if(voltata!==null)testaY.m=voltata;if(mo&&!cad&&etciu<0){testaX.m+=mo.testa[0]-.26*corre;testaY.m+=mo.testa[1];testaZ.m+=mo.testa[2];if(corre>.3){orD.m=-.34*corre;orS.m=.34*corre}}if(D){testaX.m=D.tX+.02*resp;testaY.m=D.tY;testaZ.m=D.tZ}
    if(stanco>=0){testaY.m=noT>0?.34*Math.sin(noT*20):testaY.m*.35;testaX.m=(noT>0?.02:.15)+.03*affanno;testaZ.m=noT>0?0:.05*siede;orD.m=-.16;orS.m=.16}
    if(mo?.orecchie){orD.m=lerp(orD.m,-.95,mo.orecchie);orS.m=lerp(orS.m,.95,mo.orecchie)}
    let palp=mo?.palpebre||0; if(stanco>=0)palp=noT>0?1:.46+.05*affanno
    let sm=mo?.muso||[0,0,0,1,1] // smorfia: spostamento x e y, rotazione, larghezza, altezza
    if(etciu>=0){const e=etciu,d=e-ETCIU;testaY.m*=e<ETCIU?.3:.6
      if(e<1.25){const k=Math.sin(Math.PI*clamp(e/1.25,0,1));sm=e<.10||e>1.16?[0,.03,0,1,1]:e<.63?[-.30,.10,-.20,.74,1.12]:[.30,.10,.20,.74,1.12];testaX.m=.02;testaZ.m=e<.63?.05*k:-.05*k;palp=.16+.26*k}
      else if(d<0){const k=clamp((e-1.25)/.7,0,1);testaX.m=-.10-.32*k;sm=[0,.16*k,0,1-.26*k,1-.14*k];palp=.3+.6*k*k+.10*Math.sin(e*30);schiaccia.m=1+.08*k;orD.m=-.24*k;orS.m=.24*k}
      else if(d<.42){if(!sbam){sbam=true;testaX.v+=10;orD.v+=6;orS.v-=6;scossa=.35;coda.forEach((c,k)=>c.v.y+=k*1.6);t1.set(0,5.75,3).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld);t2.set(0,4.4,6.5).applyMatrix4(corpo.matrixWorld);t1.project(cam);t2.project(cam);suEvento('etciu',(t1.x+1)/2,(1-t1.y)/2,(t2.x-t1.x)/2,(t1.y-t2.y)/2)}testaX.m=.36;schiaccia.m=1;palp=1;sm=[0,-.04,0,1.14,1.18]}
      else{schiaccia.m=1;testaX.m=0;if(d<1.15){const k=1-(d-.42)/.73;testaY.m=.28*Math.sin((d-.42)*22)*k;sm=d<.8?[.14,.05,.10,.86,1.05]:[0,0,0,1,1];palp=d<.7?1:0}}}
    SM.forEach((m,i)=>{m.m=sm[i];m.passo(dt)})
    testaY.passo(dt);testaX.passo(dt);testaZ.passo(dt);occX.m=clamp((rel-testaY.x)*.42,-.20,.20);occY.m=clamp((pt+testaX.x)*.36,-.17,.19);{const l=Math.hypot(occX.m,occY.m);if(l>.19){occX.m*=.19/l;occY.m*=.19/l}}if(etciu>=0&&etciu<1.25){occX.m=0;occY.m=-.17} occX.passo(dt);occY.passo(dt);pupilla.passo(dt)
    if(!mondo&&!rientro&&quieto>2.5&&(calmo||Math.abs(avvolgi(giro.x))<=1.15)){const g=casa+GIRO*Math.round((giro.m-casa)/GIRO);giro.m=lerp(giro.m,g,dt*.5)}
    giro.passo(dt);schiaccia.passo(dt);inclina.m=presa?clamp((presa.m.x-NODI[presa.k].x)*-.03,-.10,.10):0;inclina.passo(dt)
    // palpebre
    blink-=dt; const b=blink<.18?Math.sin(clamp((.18-blink)/.18,0,1)*Math.PI):0; if(blink<0)blink=1.8+Math.random()*3.5
    u.uOcchi.value.set(felice.x>.05?0:clamp(Math.max(b*vivo,palp),0,1),clamp(felice.x,0,1),stord?1:0,(tempo*.55)%1);u.uRosso.value=clamp(rosso.x,0,1);u.uAmm.value=D?D.ammicca:0;if(mo)u.uStra.value=lerp(u.uStra.value,mo.strabico,1-Math.exp(-dt*10));u.uPup.value.set(occX.x,occY.x,clamp(pupilla.x,.6,1.25),0)
    // ossa
    const s=schiaccia.x*(1+.006*resp+.018*affanno),l=1/Math.sqrt(s); m1.makeRotationZ(inclina.x+roll);if(corre>.01||mo?.calcio>0||piega>.005)m1.multiply(m2.makeRotationX(piega+.36*corre-.16*Math.sin(Math.PI*clamp(mo?.calcio||0,0,1))));m2.makeScale(l,s,l);B[0].makeTranslation(D?D.lato:0,saltoY+bob-.46*siede,0).multiply(m1).multiply(m2)
    // i fianchi vanno per conto loro: il corpo gira attorno al collo e la testa resta dov'è
    if(D)B[0].multiply(m1.makeTranslation(0,4.2,0)).multiply(m1.makeRotationZ(Math.atan2(D.fianchi,3))).multiply(m1.makeRotationX(Math.atan2(D.bacino,3))).multiply(m1.makeTranslation(0,-4.2,0))
    t1.copy(COLLO).applyMatrix4(B[0]).sub(COLLO); const sq=lerp(1,s,.45),sl=1/Math.sqrt(sq); m1.makeTranslation(t1.x,t1.y,t1.z);m2.makeTranslation(0,COLLO.y,0).multiply(new T.Matrix4().makeScale(sl,sq,sl)).multiply(new T.Matrix4().makeTranslation(0,-COLLO.y,0));const H=new T.Matrix4().multiplyMatrices(m1,m2)
    perno(B[1],H,COLLO,testaX.x,testaY.x,testaZ.x+inclina.x+roll*.4);perno(B[16],B[1],MUSO,0,SM[0].x*.35,SM[2].x);B[16].multiply(m1.makeTranslation(MUSO.x+SM[0].x,MUSO.y+SM[1].x,MUSO.z)).multiply(m2.makeScale(SM[3].x,SM[4].x,1)).multiply(m1.makeTranslation(-MUSO.x,-MUSO.y,-MUSO.z)); perno(B[2],B[1],ORD,0,0,orD.x);perno(B[3],B[1],ORS,0,0,orS.x);perno(B[4],B[0],SPD,0,-avD,brD.x);perno(B[5],B[0],SPS,0,avS,-brS.x)
    // nel ballo le braccia si piegano: da spalla a zampa c'è una catena di cinque ossa (17-21 destra, 22-26 sinistra)
    mani=lerp(mani,ballo>=0?1:0,1-Math.exp(-dt*12)); if(mani>.004)MANI.forEach(m=>m.passo(dt))
    u.uBra.value=mani>.004?mani:0;u.uAsc.value=u.uBra.value;braccio(4,17,1,SPD,0);braccio(5,22,-1,SPS,4)
    {const p=Math.sin(passi),q=Math.cos(passi);perno(B[14],B[0],ANCAD,-p*.42*ampio-1.34*siede-(mo?.calcio>0?1.5*Math.sin(Math.PI*mo.calcio)-.7*Math.sin(Math.PI*2*Math.min(.5,mo.calcio)):0),.26*siede,0);perno(B[15],B[0],ANCAS,p*.42*ampio-1.34*siede,-.26*siede,0)
      const su=q*.42*ampio;B[14].multiply(m1.makeTranslation(0,Math.max(0,su),0));B[15].multiply(m1.makeTranslation(0,Math.max(0,-su),0))
      // nel ballo i piedi restano a terra: la gamba si inclina e si accorcia per arrivarci
      if(D){[[14,ANCAD,D.pD,D.gD,D.alzaD],[15,ANCAS,-D.pS,D.gS,D.alzaS]].forEach(([i,a,fuori,gin,alza])=>{t1.copy(a).applyMatrix4(B[0]);const dx=a.x+fuori-t1.x,h=Math.max(.5,t1.y-D.salto-saltoY-alza);B[i].makeTranslation(t1.x,t1.y+.3*gin,t1.z).multiply(m1.makeRotationZ(Math.atan2(dx,h)*(1-gin))).multiply(m1.makeRotationX(-1.3*gin)).multiply(m1.makeScale(1,lerp(clamp(Math.hypot(dx,h)/a.y,.45,1.5),1,gin),1)).multiply(m1.makeTranslation(-a.x,-a.y,-a.z))})}
      u.uPup.value.w=siede
      if(siede){const k=1-.16*siede;[[14,ANCAD],[15,ANCAS]].forEach(([i,a])=>B[i].premultiply(m1.makeTranslation(-.2*Math.sign(a.x)*siede,0,0)).multiply(m1.makeTranslation(a.x,a.y,a.z)).multiply(m2.makeScale(k,k,k)).multiply(m1.makeTranslation(-a.x,-a.y,-a.z)))}}
    // coda: catena di punti con molle
    const allegra=fel||saluto>=0||ballo>=0, w=Math.sin(tempo*(allegra?9:1.7))*(allegra?.20:.07)*vivo*(1-rigida)
    if(presa){t1.copy(NODI[presa.k]).sub(NODI[0]).normalize();t2.copy(presa.m).sub(presa.s).sub(NODI[0]);t2.z=Math.min(t2.z,.1);t2.normalize();qr.setFromUnitVectors(t1,t2);const a=2*Math.acos(clamp(qr.w,-1,1)),s=Math.sin(a/2)||1;RX.m=clamp(qr.x/s*a,-.45,.45);RY.m=clamp(qr.y/s*a,-.5,.5);RZ.m=clamp(qr.z/s*a,-.85,.42)}else ROT.forEach(m=>m.m=0)
    ROT.forEach(m=>{m.k=presa?300:130;m.d=presa?28:8;m.passo(dt)}); ax.set(RX.x,RY.x,RZ.x);const ang=ax.length();qr.setFromAxisAngle(ang?ax.multiplyScalar(1/ang):ax.set(0,0,1),ang)
    rigida=presa||ang>.05||Math.hypot(RX.v,RY.v,RZ.v)>.35?Math.min(1,rigida+dt*12):Math.max(0,rigida-dt*2.2)
    for(let k=0;k<NN;k++){const f=k/(NN-1),a=w*f*1.4,p=riposo[k].copy(NODI[k]);t1.copy(p).sub(NODI[0]);p.set(NODI[0].x+t1.x*Math.cos(a)-t1.y*Math.sin(a),NODI[0].y+t1.x*Math.sin(a)+t1.y*Math.cos(a),p.z+w*f*1.2);p.sub(NODI[0]).applyQuaternion(qr).add(NODI[0]);p.applyMatrix4(B[0])
      const c=coda[k];if(k===0){c.p.copy(p);continue}const kk=lerp(420,95,f);t1.copy(p).sub(c.p).multiplyScalar(kk);c.v.addScaledVector(t1,dt).multiplyScalar(Math.exp(-dt*7));c.p.addScaledVector(c.v,dt)}
    for(let g=0;g<6;g++)for(let k=1;k<NN;k++){const a=coda[k-1].p,b=coda[k].p,L=NODI[k].distanceTo(NODI[k-1]);t1.copy(b).sub(a);const d=t1.length()||1,e=(d-L)/d*.9,fa=k===1?0:.5,fb=1-fa;a.addScaledVector(t1,e*fa);b.addScaledVector(t1,-e*fb)
      if(k>1){const x=b.x/2.35,y=(b.y-2.4-saltoY-bob)/2.9,z=b.z/2.0,rr=Math.hypot(x,y,z);if(rr<1)b.z-=(1-rr)*1.2}}
    if(rigida)for(let k=1;k<NN;k++){coda[k].p.lerp(riposo[k],rigida);coda[k].v.multiplyScalar(1-rigida)}
    for(let k=0;k<NN;k++){t1.copy(coda[Math.min(NN-1,k+1)].p).sub(coda[Math.max(0,k-1)].p).normalize();if(k===0){B[6].copy(B[0]);continue}qt.setFromUnitVectors(TAN[k],t1);if(rigida)qt.slerp(qr,rigida);B[6+k].makeTranslation(coda[k].p.x,coda[k].p.y,coda[k].p.z).multiply(m1.makeRotationFromQuaternion(qt)).multiply(m2.makeTranslation(-NODI[k].x,-NODI[k].y,-NODI[k].z))}
    // inclinazione attorno al bordo del piede; intanto i piedi scivolano, così resta nell'inquadratura
    const PX=1.35,sc=-5.0*clamp(tilt/1.13,0,1)**1.3; corpo.quaternion.setFromAxisAngle(ax.set(0,0,1),-tilt).multiply(qt.setFromAxisAngle(ax.set(0,1,0),giro.x-(mondo?fronte:0)))
    if(mondo){const x=PX+sc-PX*Math.cos(tilt);corpo.quaternion.premultiply(qt.setFromAxisAngle(ax.set(0,1,0),fronte));corpo.position.set(x*Math.cos(fronte)+via[0],PX*Math.sin(tilt)*(tilt>0?1:0),via[1]-x*Math.sin(fronte));radice.updateMatrixWorld()}
    else{corpo.position.set(PX+sc-PX*Math.cos(tilt)+via[0],PX*Math.sin(tilt)*(tilt>0?1:0),via[1]); corpo.updateMatrixWorld()}
    stelle.visible=stord||(cad==='alza'&&cadT<.35)
    if(stelle.visible){const e=cad==='terra'?Math.min(1,cadT*4+.3):cad==='alza'?Math.max(0,1-cadT/.35):.3;t3.set(0,6.9,0).applyMatrix4(B[1]).applyMatrix4(corpo.matrixWorld);stelle.children.forEach((g,i)=>{const a=tempo*2.5+i*Math.PI/3;g.position.set(t3.x+K*Math.cos(a)*3.9,t3.y+K*(3.1+Math.sin(a)*-.75+Math.sin(tempo*5+i*2)*.18),t3.z+K*Math.sin(a)*3.9);g.quaternion.copy(cam.quaternion);g.rotateZ(Math.sin(tempo*3+i)*.35);g.scale.setScalar(K*e*(1+.12*Math.sin(tempo*6+i*1.7)))})}
    if(!mondo)cam.position.y=8.4+Math.sin(tempo*62)*.22*scossa*vivo}
  if(mondo)return {...az,radice,u,K,giro,passo,colpo,premi,muovi,lascia,
    basta(){saluto=-1}, libero:()=>!(cad||fase||piro||etciu>=0||ballo>=0||stanco>=0||saluto>=0||giu), inAria:()=>!!fase, toccato:()=>!!giu||daSolo>0||piacere>.3,
    punto:(b,p,out=V())=>out.set(...p).applyMatrix4(B[b]).applyMatrix4(corpo.matrixWorld), fermaBallo(){ballo=-1}, inBallo:()=>ballo>=0, stato:()=>({cad,fase,piro,etciu,ballo,stanco,saluto,siede,corre,ampio,giro:giro.x})}
  let nitido=1;function misura(){const b=canvas.getBoundingClientRect(),w=Math.max(1,b.width),hh=Math.max(1,b.height);r.setPixelRatio(Math.max(.75,Math.min(devicePixelRatio||1,2)*nitido));r.setSize(w,hh,false);cam.aspect=w/hh;cam.fov=w<hh?2*Math.atan(Math.tan(13.3*Math.PI/180)*hh/w)*180/Math.PI:26.6;cam.updateProjectionMatrix()}
  new ResizeObserver(misura).observe(canvas);misura()
  let lenti=0,conta=0;const misuraRitmo=ms=>{if(ms>250)return;conta++;if(ms>27)lenti++;if(conta<45)return;if(lenti>25&&nitido>.4){nitido*=.75;misura()}conta=lenti=0}
  let prima=0;new IntersectionObserver(e=>{vis=e[0].isIntersecting;prima=0}).observe(canvas)
  const disegna=()=>r.render(scena,cam)
  let fermo=false;const ciclo=t=>{requestAnimationFrame(ciclo);if(!vis||document.hidden||fermo){prima=0;return}if(prima)misuraRitmo(t-prima);let d=prima?Math.min(.05,(t-prima)/1000):.016;prima=t;for(const k=Math.ceil(d/.0085),e=d/k;d>1e-5;d-=e)passo(e);disegna()}
  canvas.addEventListener('webglcontextlost',()=>{fermo=true;suEvento('perso')})
  // prima si preparano i materiali, poi si parte dalla stessa posa dell'immagine ferma
  const pronto=r.compileAsync(scena,cam).then(()=>{passo(1/120);disegna();requestAnimationFrame(ciclo)})
  return {...az,pronto,_:{passo,disegna,ferma:v=>fermo=v,colpo,stato:()=>({stanco,siede,salti,rientro,ballo,quieto,via:[...via],saltoY,saluto,carezza,piacere,etciu,cad,tilt,giri,rigida,rot:[RX.x,RY.x,RZ.x],fase,presa:!!presa,giro:giro.x,testa:[testaY.x,testaX.x],occhi:[occX.x,occY.x],coda:coda[NN-1].p.toArray(),info:r.info.render}),schermo:(b,p)=>{const w=V(...p).applyMatrix4(B[b]).applyMatrix4(corpo.matrixWorld).project(cam),k=canvas.getBoundingClientRect();return[k.left+(w.x+1)/2*k.width,k.top+(1-w.y)/2*k.height]},coda,giro,NODI}}}
