// Il mondo di LYKYOU (spec §51): mette insieme prato, baita, cielo, giochi e LYKYOU, segue il dito e disegna.
import * as T from 'three'
import {lykyou} from '../lykyou/motore.js'
import {scarica,effetti} from '../lykyou/scena.js'
import modello from '../../assets/lykyou/lykyou.dat?url'
import leggero from '../../assets/lykyou/lykyou-leggero.dat?url'
import {rumore} from '../lykyou/stile.js'
import {terreno,alt,fioritura,FIORITO,LAGO} from './terreno.js'
import {cielo} from './cielo.js'
import {casa,CAMINO,TAVOLO} from './casa.js'
import {particelle,pallone,farfalle,RP} from './giochi.js'
import {oggetti} from './oggetti.js'
import {stanza,LETTO} from './stanza.js'
import {tempo} from './tempo.js'
import {aquilone} from './aquilone.js'
import {suoni} from './suoni.js'
import {vita} from './vita.js'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), V=(...a)=>new T.Vector3(...a)
export async function crea(box,{calmo,perso,dire,cambio,burrasca,quadri}){
  const quadro=box.querySelector('.mondo-scena'),canvas=quadro.querySelector('canvas'),piccolo=matchMedia('(pointer:coarse)').matches||innerWidth<760
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor('#d3edff')
  
  canvas.addEventListener('webglcontextlost',()=>{fermo=true;perso()})
  const [dati,indici]=await Promise.all([scarica(modello),scarica(leggero)])
  const scena=new T.Scene(),NEAR=.15,FAR=700,cam=new T.PerspectiveCamera(38,1,NEAR,FAR),K=.1
  const u={tN:{value:rumore()},uT:{value:0},uNotte:{value:0},uVento:{value:calmo?0:1},uLupo:{value:V(1.1,0,6.3)},uTinta:{value:new T.Color(1,1,1)},uNebbia:{value:new T.Color()},uCerchi:{value:Array.from({length:8},()=>new T.Vector4(0,0,9,0))},uMacchie:{value:Array.from({length:8},()=>new T.Vector4(0,0,0,99))}}
  const cie=cielo(u,scena,calmo),terra=terreno(u,scena,piccolo?{erba:5200,fiori:1900}:{erba:10500,fiori:3400}),bai=casa(u,scena),part=particelle(u,scena,calmo),su=suoni()
  const suona=(n,k)=>su.suona(n,k), palla=pallone(u,scena,{suona,part}), farf=farfalle(u,scena,calmo), ogg=oggetti(u,scena,{part,suona}), aqui=aquilone(u,scena,calmo), stan=stanza(u,{calmo,quadri})
  const tem=tempo(u,scena,{calmo,piccolo,suona,tuono:()=>viv.tuono(),cambio:si=>{burrasca(si);if(si)dire('temporale')}})
  const moto={passo:0,corsa:0,seduto:false,testa:[0,0,0],mira:null,calcio:0,strabico:0,braccia:null,muso:null,palpebre:0,piega:0,orecchie:0,vola:0}
  const angolo=()=>Math.atan2(cam.position.x-lupo.radice.position.x,cam.position.z-lupo.radice.position.z)
  // quanto è largo LYKYOU sullo schermo, in pixel: serve a grattarlo e a dare la misura agli effetti
  const larghezza=()=>.62*quadro.clientHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.8,distanza))
  const fx=effetti(quadro,box,()=>Math.min(1,larghezza()/(quadro.clientWidth*.6)))
  const VERSI={etciu:'etciu',tonfo:'tonfo',saluto:'ciao',salto:'salto'}
  const lupo=lykyou(canvas,dati,{calmo,suEvento:(e,...a)=>{if(VERSI[e])suona(VERSI[e]);fx[e]?.(...a)},mondo:{r,scena,cam,scala:K,indici:new Uint16Array(indici),larghezza,moto,fronte:da=>da+Math.atan2(Math.sin(angolo()-da),Math.cos(angolo()-da))}})
  lupo.u.uTinta={value:new T.Color(1,1,1)} // fuori segue il cielo, dentro il camino
  // parole e note accanto alla testa di LYKYOU
  const parola=n=>{const k=canvas.getBoundingClientRect(),v=lupo.punto(1,[0,8.2,1]).project(cam),x=(v.x+1)/2,y=(1-v.y)/2,g=larghezza()/k.width;if(n==='nota')fx.nota(x+(Math.random()<.5?-.5:.5)*g,y,Math.random()*3|0);else fx.parola(clamp(x+.45*g,.03,.72),Math.max(.12,y-.35*larghezza()/k.height),box.dataset[n],n==='auuu'?'tred-lungo':'')}
  const occhiata=(g,a=.03)=>{giroM=giro+Math.atan2(Math.sin(g-giro),Math.cos(g-giro));alzaM=a;zoomM=clamp(zoomM,.8,1.15)}
  const viv=vita({lupo,moto,palla,farf,ogg,part,terra,cam,suona,dire,notte:cie.notte,parola,occhiata,calmo,aqui,stan,burrasca:()=>tem.on,attraversa:{dentro:()=>velo(true),fuori:()=>velo(false),sereno:()=>tem.finisci()}}),p=viv.p; p.y=alt(p.x,p.z)
  // ---- inquadratura: gira attorno a LYKYOU
  let coperta=0,sale=0; let giro=quadro.clientWidth<quadro.clientHeight?.2:-.16,alza=.17,distanza=6,zoom=1,giroM=giro,alzaM=alza,zoomM=zoom,libera=6,insu=0; const occhio=V(p.x,p.y+.62,p.z),q=V(),w=V()
  const coperto=(x,y,z)=>(Math.abs(x)<2.9&&z>-2.4&&z<2.3&&y<4.6-Math.abs(x)*.6)||y<alt(x,z)+.22||terra.tronchi().some(([a,b,s])=>y>alt(a,b)+1.1&&Math.hypot(x-a,z-b)<1.25*(s-.3)/.28)
  // passaggio dalla porta: lo schermo si copre un attimo, si cambia scena e si riapre
  let dentro=false,verso=null,velT=0,prima3=null; const mirino=V(),mirinoM=V()
  function velo(si){if(verso!==null||si===dentro)return;verso=si;velT=.42;box.dataset.velo=''}
  function varca(){dentro=verso;verso=null;delete box.dataset.velo;(dentro?stan.scena:scena).add(lupo.radice)
    if(dentro){prima3=[giroM,alzaM,zoomM];giro=giroM=0;alza=alzaM=viv.cosa==='temporale'?.46:.13;zoom=zoomM=1;mirino.set(viv.cosa==='temporale'?LETTO[0]*.6:0,1.05,-.8)}else{[giroM,alzaM,zoomM]=prima3;giro=giroM=clamp(Math.atan2(Math.sin(giroM),Math.cos(giroM)),-.8,.8);alza=alzaM;zoom=zoomM}
    box.toggleAttribute('data-dentro',dentro);viv.entrato(dentro);if(!dentro)occhio.set(p.x,p.y+.62,p.z)}
  // dentro la baita si guarda dal lato aperto: verso il letto o verso il camino
  function inquadraDentro(dt){const e=1-Math.exp(-dt*(calmo?6:9));giroM=clamp(giroM,-.55,.55);alzaM=clamp(alzaM,.02,.62);zoomM=clamp(zoomM,.62,1.5);giro+=(giroM-giro)*e;alza+=(alzaM-alza)*e;zoom+=(zoomM-zoom)*e
    const stretto=cam.aspect<.8,basso=quadro.clientHeight<480,k=stretto?1:.45,D=(stretto?4.7:basso?4.3:5.3)*zoom,ca=Math.cos(alza);viv.aLetto||viv.cosa==='temporale'?mirinoM.set(LETTO[0]*k,basso?1.02:1.22,-1):mirinoM.set(clamp(p.x,-1.2,1.5)*k,stretto?1.15:1.22,-1)
    mirino.lerp(mirinoM,1-Math.exp(-dt*2.6));cam.position.set(mirino.x+Math.sin(giro)*ca*D,Math.max(.25,mirino.y+Math.sin(alza)*D),mirino.z+Math.cos(giro)*ca*D);if(insu){insu=0;misura()}cam.lookAt(mirino);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    distanza=cam.position.distanceTo(p);lupo.u.uZ.value=2*FAR*NEAR/(FAR-NEAR)/Math.max(.5,distanza)**2*K/.0215}
  // con il riquadro per scegliere la musica aperto, LYKYOU si sposta nello spazio libero: in alto sul telefono, a destra sugli altri schermi
  function scosta(dt){sale+=(coperta-sale)*(1-Math.exp(-dt*3));if(sale<.004){if(cam.view?.enabled)cam.clearViewOffset();return}
    const W=quadro.clientWidth,H=quadro.clientHeight,s=W<560&&W<H;cam.setViewOffset(W,H,s?0:-sale*clamp(Math.max(20,(W-1160)/2)+264+W*.11-W/2,0,190),s?sale*H*(H<560?.25:.15):0,W,H)}
  let vicino=1 // sul telefono, con il video sotto, la scena è più bassa: ci si avvicina perché LYKYOU resti grande uguale
  function inquadra(dt){scosta(dt);if(dentro)return inquadraDentro(dt);const e=calmo?1-Math.exp(-dt*6):1-Math.exp(-dt*9);giro+=(giroM-giro)*e;alza+=(alzaM-alza)*e;zoom+=(zoomM-zoom)*e
    occhio.lerp(q.set(p.x,p.y+.62,p.z),1-Math.exp(-dt*4.5));vicino+=(('musica' in box.dataset&&quadro.clientWidth<=760&&quadro.clientWidth===box.clientWidth?.74:1)-vicino)*(1-Math.exp(-dt*3));const base=(cam.aspect<.8?6.6:6.8)*vicino,D=base*zoom,ca=Math.cos(alza),dx=Math.sin(giro)*ca,dy=Math.sin(alza),dz=Math.cos(giro)*ca
    let l=D;for(let i=3;i<=14;i++){const s=D*i/14;if(coperto(occhio.x+dx*s,occhio.y+dy*s,occhio.z+dz*s)){l=Math.max(1.7,s-D/14);break}}
    libera+=(l-libera)*(1-Math.exp(-dt*(l<libera?14:2.5)));distanza=libera;cam.position.set(occhio.x+dx*libera,occhio.y+dy*libera,occhio.z+dz*libera);const min=alt(cam.position.x,cam.position.z)+.25;if(cam.position.y<min)cam.position.y=min
    const i0=insu;insu+=((viv.cieloInVista?(viv.cosa==='aquilone'?.62:1)*(quadro.clientHeight<480?.75:cam.aspect<.8?.8:1.2):0)-insu)*(1-Math.exp(-dt*1.8));if(Math.abs(insu-i0)>1e-4){cam.fov=(cam.aspect<.8?46:38)+insu*(quadro.clientHeight<480?20:5);cam.updateProjectionMatrix()}cam.lookAt(occhio.x,occhio.y+.16*zoom+insu*zoom,occhio.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    lupo.u.uZ.value=2*FAR*NEAR/(FAR-NEAR)/Math.max(.5,distanza)**2*K/.0215}
  // ---- dito e mouse
  const rag=new T.Raycaster(),nd=new T.Vector2(),dita=new Map(),piano=new T.Plane();let gesto=null,pizzico=0
  const mira=(x,y)=>{const b=canvas.getBoundingClientRect();rag.setFromCamera(nd.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),cam);return rag.ray}
  const suolo=(x,y)=>{const g=mira(x,y);let t=.5,pr=0;for(let i=0;i<220;i++){g.at(t,w);const h=w.y-alt(w.x,w.z);if(h<0){for(let j=0;j<7;j++){const m=(pr+t)/2;g.at(m,w);w.y<alt(w.x,w.z)?t=m:pr=m}return w.clone()}pr=t;t+=Math.max(.12,h*.55);if(t>90)return null}return null}
  const sfera=(g,c,R)=>{const d=g.distanceSqToPoint(c);return d<R*R?c.distanceTo(g.origin):0}
  const casaHit=g=>{const b=new T.Box3(V(-2.5,0,-2),V(2.5,4,3.2));return g.intersectBox(b,w)?w.distanceTo(g.origin):0}
  // il tavolino e la luna si toccano come gli altri giochi
  const tavolo=V(TAVOLO[0],.35,TAVOLO[1]), sullaLuna=g=>cie.notte()&&g.direction.dot(u.uSole.value)>.988
  const colpo=(x,y)=>{if(dentro)return viv.aLetto?sfera(mira(x,y),stan.cuoreLetto,.82)?'coperta':'':lupo.colpo(x,y)?'lupo':'';const g=mira(x,y),b=sfera(g,palla.p,RP*1.35),l=lupo.colpo(x,y),dl=distanza;if(b&&(!l||b<dl-.1))return'palla';if(l)return'lupo';for(const f of farf.F)if(sfera(g,f.p,.24))return f;return''}
  // accarezzare la coperta lo calma
  let cuori=0; const carezza=(e,k,subito)=>{viv.coccola(k);if(subito||(cuori-=k)<0){cuori=.10;const b=canvas.getBoundingClientRect();fx.cuore((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height-.03)}}
  canvas.addEventListener('pointerdown',e=>{if(e.button)return;canvas.setPointerCapture(e.pointerId);dita.set(e.pointerId,[e.clientX,e.clientY]);if(dita.size===2){if(gesto?.n==='palla')palla.lascia(V());if(gesto?.n==='lupo')lupo.lascia();gesto=null;const[a,b]=[...dita.values()];pizzico=Math.hypot(a[0]-b[0],a[1]-b[1]);return}if(dita.size>2)return
    const h=colpo(e.clientX,e.clientY);gesto={n:['lupo','palla','coperta'].includes(h)?h:'sfondo',f:typeof h==='object'?h:null,x:e.clientX,y:e.clientY,t:performance.now(),mosso:0,v:V()}
    if(h==='lupo'){viv.fermo();lupo.premi(e)}else if(h==='palla'){palla.prendi();if(viv.cosa!=='pallone')viv.pallone();piano.setFromNormalAndCoplanarPoint(cam.getWorldDirection(V()).negate(),palla.p);canvas.style.cursor='grabbing'}})
  canvas.addEventListener('pointermove',e=>{const d=dita.get(e.pointerId);if(!d){if(e.pointerType==='mouse'){const h=colpo(e.clientX,e.clientY);canvas.style.cursor=h==='palla'?'grab':h?h==='coperta'?'grab':'pointer':'default'}return}
    const dx=e.clientX-d[0],dy=e.clientY-d[1];d[0]=e.clientX;d[1]=e.clientY
    if(dita.size===2){const[a,b]=[...dita.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomM=clamp(zoomM*pizzico/(n||1),.5,2.3);pizzico=n;return}if(!gesto)return
    gesto.mosso+=Math.abs(dx)+Math.abs(dy)
    if(gesto.n==='lupo')lupo.muovi(e)
    else if(gesto.n==='coperta')carezza(e,Math.hypot(dx,dy)/larghezza()*.13)
    else if(gesto.n==='palla'){if(mira(e.clientX,e.clientY).intersectPlane(piano,q)){q.y=Math.max(q.y,alt(q.x,q.z)+RP);const t=performance.now(),s=Math.max(.008,(t-gesto.t)/1000);gesto.t=t;gesto.v.lerp(w.copy(q).sub(palla.p).divideScalar(s),.45);palla.p.copy(q)}}
    else if(gesto.mosso>9){giroM-=dx/quadro.clientWidth*(piccolo?3.4:4.2);alzaM=clamp(alzaM+dy/quadro.clientHeight*1.6,-.04,.95)}})
  const alzato=(e,annulla)=>{if(!dita.delete(e.pointerId))return;const g=gesto;if(dita.size||!g){if(!dita.size)gesto=null;return}gesto=null;canvas.style.cursor='default'
    if(g.n==='lupo')lupo.lascia()
    else if(g.n==='coperta'){if(g.mosso<=9)carezza(e,.14,true)}
    else if(dentro)return
    else if(g.n==='palla'){const vv=performance.now()-g.t>110?V():g.v;if(g.mosso<8)palla.lascia(V(0,2.6,0));else{w.set(0,0,-1).applyQuaternion(cam.quaternion).setY(0).normalize();const forza=Math.max(0,vv.y);vv.addScaledVector(w,forza*.85);vv.y=Math.min(6,vv.y*.7+1);palla.lascia(vv.clampLength(0,9))}viv.pallone()}
    else if(!annulla&&g.mosso<=9&&performance.now()-g.t<600){if(g.f)return void viv.farfalle(g.f);const rg=mira(e.clientX,e.clientY);if(sfera(rg,tavolo,.55))return void viv.te();const s=suolo(e.clientX,e.clientY),h=casaHit(mira(e.clientX,e.clientY));if(h&&(!s||h<s.distanceTo(cam.position)))return void viv.casa();if(!s){if(sullaLuna(mira(e.clientX,e.clientY)))viv.luna();return}
      const lx=s.x-LAGO.x,lz=s.z-LAGO.z;if(alt(s.x,s.z)<LAGO.acqua&&Math.hypot(lx,lz)<8){const k=u.uCerchi.value;k.push(k.shift().set(s.x,s.z,0,1));suona('plin');return void viv.sassi(s.x,s.z)}part.tocco(s)
      if(s.distanceTo(p)>70)return;fioritura(s.x,s.z)>FIORITO+.1?viv.fiori(s.x,s.z):viv.vai(s.x,s.z)}}
  canvas.addEventListener('pointerup',e=>alzato(e));canvas.addEventListener('pointercancel',e=>alzato(e,true))
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoomM=clamp(zoomM*Math.exp(clamp(e.deltaY,-80,80)*.0022),.5,2.3)},{passive:false})
  // ---- misura e ritmo
  let qualita=1,fermo=false,vis=true,prima=0,lenti=0,conta=0,t=0,fumo=0
  const misura=()=>{const W=Math.max(1,quadro.clientWidth),H=Math.max(1,quadro.clientHeight);r.setPixelRatio(Math.max(.7,Math.min(devicePixelRatio||1,piccolo?1.75:2)*Math.max(.45,qualita)));r.setSize(W,H,false);cam.aspect=W/H;cam.fov=(cam.aspect<.8?46:38)+insu*(quadro.clientHeight<480?20:5);cam.updateProjectionMatrix()}
  new ResizeObserver(()=>{misura();if(!prima)return;disegna()}).observe(quadro);misura();new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(quadro)
  const ritmo=ms=>{if(ms>250)return;conta++;if(ms>27)lenti++;if(conta<50)return;if(lenti>26&&qualita>.35){qualita*=.78;misura();terra.meno(Math.max(.4,qualita))}conta=lenti=0}
  let solo=300+Math.random()*240
  function passo(dt){t+=dt;u.uT.value=calmo?t*.25:t;if(verso!==null&&(velT-=dt)<0)varca();tem.passo(dt,dentro)
    // ogni tanto il temporale arriva da solo
    if(!tem.on&&(solo-=dt)<0){solo=300+Math.random()*300;if(['ozio','passeggia','annusa','siedi'].includes(viv.cosa))tem.inizia()}
    if(!calmo)u.uVento.value+=(1+1.1*viv.raffica+.9*u.uTempo.value-u.uVento.value)*(1-Math.exp(-dt*2));const n=Math.max(1,Math.ceil(dt/.0085));viv.passo(dt,t);for(let i=0;i<n;i++){lupo.passo(dt/n);palla.passo(dt/n,terra.tronchi());ogg.passo(dt/n)}
    {const l=dentro&&tem.on&&viv.aLetto;if(l!==('letto'in box.dataset))box.toggleAttribute('data-letto',l)}
    lupo.radice.visible=!(dentro&&stan.st.tutto>.55);if(dentro)stan.passo(dt,t);else{lupo.punto(4,[2.75,2.7,.2],w);aqui.passo(dt,t,w,cam.position,viv.vento,...viv.filo,1+viv.raffica)}
    u.uLupo.value.copy(p);terra.segui(p.x,p.z);lupo.punto(1,[0,6.25,3.3],q);farf.passo(dt,t,p,q);part.passo(dt,t,p);if((fumo-=dt)<0){fumo=calmo?2.2:1.05;if(Math.hypot(p.x,p.z)<60)part.fumo(q.set(CAMINO[0],CAMINO[1],CAMINO[2]))}
    u.uCerchi.value.forEach(k=>k.z+=dt);inquadra(dt);cie.passo(dt,p);u.uCam.value.copy(cam.position);lupo.u.uTinta.value.copy(dentro?stan.tinta:u.uTinta.value);bai.passo(t,cam,calmo);su.passo(dt,u.uNotte.value,u.uTempo.value,dentro,viv.raffica)}
  const disegna=()=>r.render(dentro?stan.scena:scena,cam)
  const ciclo=ms=>{requestAnimationFrame(ciclo);if(!vis||document.hidden||fermo){prima=0;return}if(prima)ritmo(ms-prima);const d=prima?Math.min(.05,(ms-prima)/1000):.016;prima=ms;passo(d);disegna()}
  document.addEventListener('visibilitychange',()=>su.pausa(document.hidden))
  passo(.01);await r.compileAsync(scena,cam);passo(.01);disegna();requestAnimationFrame(ciclo);cambio(cie.ora());setTimeout(()=>lupo.saluta(),700)
  // la stanza si prepara con calma, così entrando non c'è un singhiozzo
  setTimeout(()=>{r.compileAsync(stan.scena,cam).catch(()=>{})},1500)
  // chiedere un gioco durante il temporale fa tornare il sereno
  const gioco=f=>(...a)=>{tem.finisci();return f(...a)}
  return {fiori:gioco(()=>viv.fiori()),farfalle:gioco(()=>viv.farfalle()),pallone:gioco(()=>viv.pallone()),casa:gioco(()=>viv.casa()),te:gioco(()=>viv.te()),sassi:gioco(()=>viv.sassi()),aquilone:gioco(()=>viv.aquilone()),balla:gioco(o=>viv.balla(o)),silenzio:v=>su.pausa(v),spazio:v=>{coperta=v?1:0;if(v)zoomM=Math.min(zoomM,.74)},
    luna:gioco(()=>{if(viv.luna()&&cie.annotta()){cambio('notte');suona('magia')}}),
    temporale(){if(tem.on)tem.finisci();else tem.inizia();solo=360},
    cielo(){const o=cie.cambia();cambio(o);suona('magia');dire(o==='notte'?'notte':'giorno')},suoni:()=>su.commuta(),ora:cie.ora,
    _:{ogg,aqui,stan,tem,get dentro(){return dentro},r,scena,cam,u,lupo,viv,palla,farf,cie,moto,terra,passo,disegna,p,colpo,suolo,vista:(g,a,z)=>{giro=giroM=g;alza=alzaM=a;zoom=zoomM=z},ferma:v=>{fermo=v},stato:()=>({cosa:viv.cosa,p:p.toArray(),qualita,zoom:zoomM,giro:giroM,...lupo.stato(),tri:r.info.render.triangles,chiamate:r.info.render.calls})}}
}
