// Che cosa fa LYKYOU: vive da solo e, quando glielo si chiede, corre, gioca e torna a casa (spec §51.3).
import {alt,fioritura,FIORITO,LAGO} from './terreno.js'
import {TAVOLO} from './casa.js'
import {LETTO,FUOCO,SOGLIA} from './stanza.js'
const NIDO=[LETTO[0]+.24,LETTO[1]+.04,LETTO[2]+.60] // dove si rifugia
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), caso=(a,b)=>a+Math.random()*(b-a), corto=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const CASA=[.35,5.1]
export function vita({lupo,moto,palla,farf,ogg,part,terra,cam,suona,dire,notte,parola,occhiata,calmo,aqui,stan,burrasca,attraversa}){
  const p=lupo.radice.position, naso=p.clone(), mira=p.clone(), q=p.clone(), w=p.clone(); let t=0; p.set(1.1,0,6.3)
  let c={n:'ozio',t:3.2,fase:0}, v=0, bloccato=0, respira=0, scia=0, lontano=0, ultimo='', sosta=0, dentro=false, alto=0, raffica=0; const W={x:0,z:-1}, INTERNI={temporale:1,dentro:1,esce:1}
  const dist=(x,z)=>Math.hypot(x-p.x,z-p.z), versoCam=()=>Math.atan2(cam.position.x-p.x,cam.position.z-p.z)
  const ostacoli=()=>dentro?[]:[...(c.entra?[]:[[0,.7,3.35]]),[LAGO.x,LAGO.z,6.75],[TAVOLO[0],TAVOLO[1],.72],[3.1,4.75,.4],...terra.tronchi()]
  // un punto dentro la baita o nel lago si sposta sul bordo
  const libero=(x,z)=>{for(const[a,b,r]of ostacoli()){const d=Math.hypot(x-a,z-b);if(d<r+.2){const k=(r+.25)/(d||1);x=a+(x-a)*k;z=b+(z-b)*k||b+r+.25}}return[x,z]}
  const gira=(a,dt,k=7)=>{lupo.giro.m+=corto(a-lupo.giro.m)*(1-Math.exp(-dt*k))}
  // va verso il punto girando attorno agli ostacoli; dice quanto manca
  function vai(x,z,vel,dt,vicino=.25){let dx=x-p.x,dz=z-p.z;const d=Math.hypot(dx,dz);if(d<vicino){ferma(dt);return d}
    dx/=d;dz/=d;for(const[a,b,r]of ostacoli()){const ox=p.x-a,oz=p.z-b,o=Math.hypot(ox,oz)||1;if(o<r+.75&&d>o-r&&dx*ox+dz*oz<0&&Math.hypot(x-a,z-b)>r*.9){const nx=ox/o,nz=oz/o,k=Math.sign(-nz*dx+nx*dz)||1,w=clamp((r+.75-o)/.6,0,1);dx=dx*(1-w)-nz*k*w+nx*.12*w;dz=dz*(1-w)+nx*k*w+nz*.12*w;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}}
    const a=Math.atan2(dx,dz);gira(a,dt,8);const dritto=Math.max(0,Math.cos(corto(a-lupo.giro.x)));v+=(vel*dritto*Math.min(1,.35+d*.7)-v)*(1-Math.exp(-dt*5));const q=Math.hypot(p.x,p.z);const g=lupo.giro.x;p.x+=Math.sin(g)*v*dt;p.z+=Math.cos(g)*v*dt;bloccato=v<.12?bloccato+dt:0;return d}
  const ferma=dt=>{v*=Math.exp(-dt*9)}
  const PASSO=.95, CORSA=calmo?1.25:3.1
  const inizia=(n,o={})=>{{const f=c.fine||c.poi?.[1]?.fine;if(c.n==='balla')lupo.fermaBallo();if(f&&f!==o.fine)f()}if(dentro&&!INTERNI[n]){o={poi:n==='ozio'?null:[n,o],letto:p.y>.3||(c.n==='temporale'&&c.fase>4)};n='esce'}ogg.posa();aqui.lascia();raffica=0;F.forEach(f=>{if(f.modo!=='vola'){f.modo='vola';f.t=0}});c={n,t:0,fase:0,...o};bloccato=0;moto.strabico=0;if(n!==ultimo&&n!=='ozio'){ultimo=n;dire(n)}}
  const F=farf.F, ozio=(t=caso(1.5,4))=>{ultimo='';inizia('ozio',{t})}
  // il posto fiorito più vicino, cercando a cerchi sempre più larghi
  function fiorito(x,z,r0=0){for(let r=r0;r<46;r+=1.2)for(let i=0,n=8+r*2,s=caso(0,6);i<n;i++){const a=s+i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(fioritura(X,Z)>FIORITO+.22&&ostacoli().every(([a,b,q])=>Math.hypot(X-a,Z-b)>q+.4))return[X,Z]}return libero(x+5,z+5)}
  const altroFiore=()=>{for(let i=0;i<40;i++){const a=caso(0,6.28),r=caso(2.2,5.5),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(fioritura(x,z)>FIORITO+.1&&ostacoli().every(([a,b,q])=>Math.hypot(x-a,z-b)>q+.3))return[x,z]}return fiorito(p.x,p.z,1)}
  function scegli(){const casa=Math.hypot(p.x,p.z-3);if(casa>34&&lontano>25)return inizia('casa',{piano:1})
    const n=notte(),r=Math.random();lupo.az=null
    if(r<(n?.45:.16))return inizia('siedi',{dura:caso(7,13)}); if(r<.42){const[x,z]=fiorito(p.x+caso(-2,2),p.z+caso(-2,2));if(dist(x,z)<16)return inizia('annusa',{x,z})}
    if(r<.55&&!n&&!calmo)return inizia('farfalle',{dura:caso(5,8)}); if(r<.60&&palla.p.distanceTo(p)<11&&!calmo)return inizia('pallone',{calci:1}); if(r<.65)return inizia('ciao')
    if(r<(n?.82:.70)&&n)return inizia('luna'); if(r<.73&&!n&&dist(...TAVOLO)<15)return inizia('te'); if(r<.80&&Math.hypot(LAGO.x-p.x,LAGO.z-p.z)<17)return inizia('sassi',{tiri:2})
    if(r<.86&&!n&&!calmo&&casa<30)return inizia('aquilone');
    const a=casa>18?Math.atan2(-p.x,3-p.z)+caso(-1,1):caso(0,6.28),d=caso(2.5,7),[x,z]=libero(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d);inizia('passeggia',{x,z})}
  const FA={
    ozio(dt){ferma(dt);if((c.t-=dt)<0)scegli();if(c.guarda){mira.copy(cam.position);moto.mira=mira}},
    passeggia(dt){if(vai(c.x,c.z,PASSO,dt)<.3||bloccato>1)ozio()},
    vai(dt){if(vai(c.x,c.z,c.corri?CORSA:PASSO*1.25,dt)<.3||bloccato>.9){c={n:'ozio',t:4,fase:0,guarda:1};lupo.giro.m=lupo.giro.x+corto(versoCam()-lupo.giro.x)*.8}},
    siedi(dt){ferma(dt);c.t+=dt;moto.seduto=c.t>.4;if(c.t<1)gira(versoCam()+.25,dt,4);if(notte())moto.testa[0]=-.16;if(c.t>c.dura)ozio(1.5)},
    ciao(dt){ferma(dt);gira(versoCam(),dt,6);c.t+=dt;if(!c.fase&&c.t>.6){c.fase=1;lupo.saluta()}if(c.t>3.2)ozio()},
    annusa(dt){if(!c.fase){if(vai(c.x,c.z,PASSO,dt,.35)<.4||bloccato>1){c.fase=1;c.t=0}}else{ferma(dt);c.t+=dt;const k=Math.sin(Math.PI*clamp(c.t/3.4,0,1));moto.testa[0]=.34*k+.03*Math.sin(c.t*14)*k;moto.testa[2]=.08*Math.sin(c.t*2);if(c.t>1.4&&c.fase===1){c.fase=2;part.polline(naso.copy(p).add({x:Math.sin(lupo.giro.x)*.4,y:.05,z:Math.cos(lupo.giro.x)*.4}),4,.6);respira+=.55}if(c.t>3.4)ozio()}},
    // corsa nei fiori: da un punto fiorito all'altro, con il polline che si alza
    fiori(dt){if(!c.x){[c.x,c.z]=fiorito(p.x,p.z);c.fase=dist(c.x,c.z)>2?0:1}const d=vai(c.x,c.z,CORSA*(c.fase?.95:1.1),dt,.4);if(c.fase)c.t+=dt;if(d<.55||bloccato>.8){c.fase=1;if(c.t>11)return ozio(2);[c.x,c.z]=altroFiore();bloccato=0;if(!calmo&&Math.random()<.55)lupo.salta(true)}},
    farfalle(dt){c.f??=farf.vicina(p);const f=c.f;c.t+=dt
      if(!c.fase){f.modo='fugge';const d=Math.hypot(f.p.x-p.x,f.p.z-p.z);if(d<1.5||!c.q||f.p.distanceTo(f.m)<.4){const a=(d<3?Math.atan2(f.p.x-p.x,f.p.z-p.z):Math.atan2(p.x-f.p.x,p.z-f.p.z))+caso(-.9,.9);let x=f.p.x+Math.sin(a)*2.2,z=f.p.z+Math.cos(a)*2.2;[x,z]=libero(x,z);f.m.set(x,alt(x,z)+caso(.85,1.35),z);c.q=1}
        vai(f.p.x,f.p.z,CORSA*.82,dt,.5);moto.mira=f.p;c.s=(c.s??1.4)-dt;if(d<1.7&&c.s<0&&!calmo){lupo.salta(true);suona('salto');c.s=caso(1,2)}if(c.t>(c.dura||12)){c.fase=1;c.t=0}}
      else if(c.fase===1){ferma(dt);gira(versoCam(),dt,3);lupo.punto(1,[0,6.25,3.3],naso);f.modo='naso';if(c.t>.9){c.fase=2;c.t=0;dire('naso')}}
      else if(c.fase===2){ferma(dt);gira(versoCam(),dt,3);lupo.punto(1,[0,6.25,3.3],naso);moto.strabico=.17;moto.testa[0]=.04;moto.mira=null;if(c.t>4.2){moto.strabico=0;f.modo='vola';f.m.set(p.x+2,p.y+2.2,p.z+1);f.t=3;c.fase=3;c.t=0;if(Math.random()<.5)lupo.starnuta()}}
      else{ferma(dt);moto.mira=f.p;if(c.t>1.5)ozio()}},
    pallone(dt){const b=palla.p,d=Math.hypot(b.x-p.x,b.z-p.z);moto.mira=b;c.t+=dt
      if(palla.preso){ferma(dt);gira(Math.atan2(b.x-p.x,b.z-p.z),dt);c.t=0;if(!calmo&&Math.random()<dt*.5)lupo.salta(true);return}
      if(c.fase===0){const acqua=Math.hypot(b.x-LAGO.x,b.z-LAGO.z)<7;if(d>.62||b.y-p.y>.9){if(acqua||(d<1&&b.y-p.y>.6)){ferma(dt);gira(Math.atan2(b.x-p.x,b.z-p.z),dt)}else vai(b.x,b.z,d>1.6?CORSA:PASSO*1.4,dt,.5)}
        else if(palla.vel.length()<3.4){c.fase=1;c.t=0;const via=Math.hypot(b.x,b.z-5);c.a=via>15?Math.atan2(-b.x,5-b.z):Math.random()<.6?versoCam()+caso(-.7,.7):caso(0,6.28)}if(c.t>22)ozio()}
      else if(c.fase===1){ferma(dt);gira(c.a,dt,12);const m=.52,s=Math.sin(c.a),k=Math.cos(c.a);b.x+=(p.x+s*m-b.x)*(1-Math.exp(-dt*9));b.z+=(p.z+k*m-b.z)*(1-Math.exp(-dt*9));palla.vel.multiplyScalar(Math.exp(-dt*9));if(c.t>.42){c.fase=2;c.t=0}}
      else{ferma(dt);moto.calcio=clamp(c.t/.5,0,1);if(c.t>.2&&!c.dato){c.dato=1;palla.calcia(c.a,calmo?2.4:caso(4,6),calmo?1:caso(2,3.6))}if(c.t>.75){moto.calcio=0;c.dato=0;c.fase=0;c.t=0;if(--c.calci<=0){ozio(2.5)}}}},
    // il tè: lo versa al tavolino, parte con la tazzina piena, inciampa e poi fa finta di niente
    te(dt){const[tx,tz]=TAVOLO;c.t+=dt;const va=(f)=>{c.fase=f;c.t=0},S=Math.sin(lupo.giro.x),C=Math.cos(lupo.giro.x)
      if(c.fase===0){const d=vai(tx-.24,tz-.80,dist(tx,tz)>4?CORSA:PASSO*1.2,dt,.14);if(d<.2||(bloccato>.8&&dist(tx-.24,tz-.8)<.5)){va(1);if(c.chiesto)occhiata(.3,.2)}else if(bloccato>2.5||c.t>40)ozio()}
      else if(c.fase<=3){ferma(dt);gira(0,dt,8);moto.testa[0]=.16
        if(c.fase===1){moto.mira=ogg.teiera.m.position;moto.braccia=[[1.1,.75],null];if(c.t>.55){lupo.punto(4,[2.75,2.75,.3],q);ogg.tieni(ogg.teiera,q.set(tx+.18,p.y+.43,tz-.30),0,Math.PI,0);if(c.t>1){suona('versa');va(2)}}}
        else if(c.fase===2){moto.braccia=[[1.15,1.05],null];moto.mira=ogg.tazzina.m.position;const k=clamp(c.t/.35,0,1)*clamp((2.2-c.t)/.3,0,1);ogg.tieni(ogg.teiera,q.set(tx+.15,p.y+.41+.05*k,tz-.16),0,Math.PI,-.62*k);if(k>.8&&(c.g=(c.g||0)-dt)<0){c.g=.03;ogg.beccuccio(q);part.goccia(q,w.set(-.10,-.25,0),1)}if(c.t>1.4&&(c.v=(c.v||0)-dt)<0){c.v=.3;part.vapore(q.copy(ogg.tazzina.m.position).setY(q.y+.1))}if(c.t>2.3){ogg.posa();va(3)}}
        else{moto.braccia=[[1.2,.5],[1.2,.5]];lupo.punto(0,[0,3.1,2.5],q);ogg.tieni(ogg.tazzina,q,0,lupo.giro.x);if(c.t>.6){[c.x,c.z]=libero(tx+3.4,tz+3.1);va(4)}}}
      else if(c.fase===4){const d=vai(c.x,c.z,PASSO*.95,dt,.3),b=Math.sin(t*9);moto.braccia=[[1.2,.5],[1.2,.5]];moto.testa[2]=.05*b;lupo.punto(0,[.15*b,3.15,2.5],q);ogg.tieni(ogg.tazzina,q,.12*b,lupo.giro.x,.2*b);moto.mira=ogg.tazzina.m.position
        if((c.g=(c.g??.9)-dt)<0&&c.t>.8){c.g=.75;part.spruzzi(q,2,.5,1);ogg.macchia(q.x+caso(-.1,.1),q.z+caso(-.1,.1),caso(.07,.12))}
        if(c.t>2.1+(c.dopo??=caso(0,.7))||d<.4||bloccato>.6){va(5);v*=.4;dire('ops');parola('ops');suona('ops');if(!calmo)lupo.salta(true);lupo.punto(0,[0,3.4,2.8],q);const f=calmo?.9:2;part.spruzzi(q,12,1,1);ogg.lancia(ogg.tazzina,w.set(S*f,calmo?1.4:2.9,C*f),P=>{part.spruzzi(P,14,1.1,1);suona('plin',.5);for(let i=0;i<5;i++){const a=caso(0,6.28),r=i?caso(.3,.85):0;ogg.macchia(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,i?caso(.10,.24):.42)}})}}
      else if(c.fase===5){ferma(dt);moto.piega=.55*Math.sin(Math.PI*clamp(c.t/.8,0,1));moto.braccia=c.t<.8?[[.6,1.3],[.6,1.3]]:null;moto.mira=ogg.tazzina.m.position;if(c.t>.8){moto.testa[0]=.12}if(c.t>2)va(6)}
      // chi, io?
      else{ferma(dt);gira(versoCam()+.5,dt,5);moto.braccia=[[-.9,.12],[-.9,.12]];const k=Math.sin(c.t*1.5);moto.testa[0]=-.10;moto.testa[1]=.42*k;moto.testa[2]=.08*k;mira.set(p.x+Math.sin(versoCam()+k)*3,p.y+2.6,p.z+Math.cos(versoCam()+k)*3);moto.mira=mira;moto.muso=[0,.05,0,.7,1.1];if((c.n1=(c.n1??.5)-dt)<0){c.n1=.65;parola('nota');suona('fischio')}if(c.t>4)ozio(2)}},
    // sassi nel laghetto: si china, tira, e il sasso rimbalza; ogni tanto l'acqua torna indietro
    sassi(dt){c.t+=dt;const va=f=>{c.fase=f;c.t=0};c.tiri??=4
      if(c.fase===0){if(c.x===undefined){const a=c.verso??Math.atan2(p.z-LAGO.z,p.x-LAGO.x);c.x=LAGO.x+Math.cos(a)*6.98;c.z=LAGO.z+Math.sin(a)*6.98;[c.x,c.z]=libero(c.x,c.z);if(c.mx===undefined){c.mx=LAGO.x+caso(-1,1);c.mz=LAGO.z+caso(-1,1)}}const d=vai(c.x,c.z,dist(c.x,c.z)>3?CORSA:PASSO*1.2,dt,.3);if(d<.4||(bloccato>.8&&Math.hypot(p.x-LAGO.x,p.z-LAGO.z)<7.8)){va(1);if(c.chiesto){const g=Math.atan2(c.mx-p.x,c.mz-p.z)+Math.PI,o=versoCam();occhiata(g+(Math.sin(o-g)<0?-.75:.75),.2)}}else if(bloccato>2.5)ozio();return}
      ferma(dt);const a=Math.atan2(c.mx-p.x,c.mz-p.z);gira(a,dt,8);const S=Math.sin(lupo.giro.x),C=Math.cos(lupo.giro.x)
      if(c.fase===1){const k=Math.sin(Math.PI*clamp(c.t/.9,0,1));moto.piega=.62*k;moto.braccia=[[1.2,-.1],null];moto.testa[0]=.2*k;lupo.punto(4,[2.75,2.7,.2],q);if(c.t>.45)ogg.tieni(ogg.sasso,q,0,lupo.giro.x);if(c.t>1)va(2)}
      else if(c.fase===2){const su=c.t<.45;moto.braccia=[[su?-1:1.7,su?1.05:.75],[.5,.5]];moto.testa[1]=su?-.12:.1;moto.piega=su?-.10:.22;lupo.punto(4,[2.75,2.7,.2],q);if(!c.dato)ogg.tieni(ogg.sasso,q,0,lupo.giro.x);if(c.t>.56&&!c.dato){c.dato=1;const f=caso(5,6.4),g=caso(-.10,.10)+a;q.set(p.x+S*.3,p.y+.42,p.z+C*.3);ogg.sasso.m.position.copy(q);ogg.lancia(ogg.sasso,w.set(Math.sin(g)*f,.75,Math.cos(g)*f));suona('fruscio')}if(c.t>.8){c.dato=0;va(3);c.tiri--}}
      else if(c.fase===3){moto.mira=ogg.sasso.m.position;if((!ogg.inVolo()&&c.t>.5)||c.t>3){if(c.tiri>0)va(1);else if(!calmo&&(c.bagno??Math.random()<.4)){va(4)}else ozio(2)}}
      else{const x=p.x+S*1.1,z=p.z+C*1.1;if(!c.dato){c.dato=1;ogg.cerchio(x,z,1);suona('splash');dire('bagno');for(let i=0;i<26;i++)part.goccia(q.set(x+caso(-.2,.2),LAGO.acqua+.05,z+caso(-.2,.2)),w.set(-S*caso(.6,1.7)+caso(-.5,.5),caso(3.2,4.8),-C*caso(.6,1.7)+caso(-.5,.5)))}
        if(c.t>.75){if(c.dato===1){c.dato=2;lupo.orecchio(2);lupo.orecchio(3);parola('brr')}const k=Math.exp(-(c.t-.75)*1.5);moto.testa[1]=.38*Math.sin(c.t*26)*k;moto.braccia=[[0,.7],[0,.7]];moto.palpebre=.9*k;if(k>.35&&Math.random()<dt*30){lupo.punto(1,[caso(-2,2),caso(5,9),0],q);part.goccia(q,w.set(caso(-1.4,1.4),caso(.6,1.8),caso(-1.4,1.4)))}}if(c.t>2.9)ozio(2)}},
    // la luna: si siede con la cioccolata calda, beve, ulula, e da lontano qualcuno risponde
    luna(dt){c.t+=dt;const va=f=>{c.fase=f;c.t=0},G=.236
      if(c.fase===0){if(c.x===undefined)[c.x,c.z]=Math.hypot(p.x,p.z)<30?[5.1,9.6]:[p.x,p.z];const d=vai(c.x,c.z,c.chiesto?CORSA:PASSO,dt,.3);if(d<.4||bloccato>1){va(1);if(c.chiesto)occhiata(G)}return}
      ferma(dt);gira(c.chiesto?G+.95:versoCam()+.7,dt,4);moto.seduto=c.t>.3||c.fase>1;const f=c.fase
      let alza=0; if(f===1&&c.t>1.6)va(2)
      if(f===2){alza=Math.sin(Math.PI*clamp((c.t-.4)/2,0,1));if(alza>.85&&!c.sorso){c.sorso=1;suona('sorso')}if(c.t>2.7){c.sorso=0;c.sorsi=(c.sorsi||0)+1;if(c.sorsi%2===0)va(c.ululati>=2?5:3)}if(c.t>2.7)c.t=0}
      if(f>=1&&(f>1||c.t>.7)){moto.braccia=[[1.25,.30+.75*alza],[1.25,.30+.75*alza]];lupo.punto(0,[0,3.0,2.6],q);if(alza>0){lupo.punto(1,[0,4.35,3.35],w);q.lerp(w,alza)}ogg.tieni(ogg.cioccolata,q,-.55*alza,lupo.giro.x);if((c.v=(c.v||0)-dt)<0){c.v=.38;part.vapore(q.copy(ogg.cioccolata.m.position).setY(q.y+.16))}moto.palpebre=.8*alza;moto.testa[0]=.10*alza}
      if(f===3){const k=clamp(c.t/.5,0,1)*clamp((3.1-c.t)/.5,0,1);moto.testa[0]=-.62*k;moto.testa[2]=.05*Math.sin(c.t*3)*k;moto.muso=[0,.12*k,0,1-.36*k,1+.30*k];moto.palpebre=.92*k;moto.piega=-.12*k;if(c.t>.35&&!c.dato){c.dato=1;c.ululati=(c.ululati||0)+1;suona('ulula',1);parola('auuu');dire('ulula')}if(c.t>3.2){c.dato=0;va(4)}}
      else if(f===4){moto.testa[1]=c.t>1?-.35:0;if(c.t>.9&&!c.dato){c.dato=1;suona('ulula',.16);orecchie()}if(c.t>3.4){c.dato=0;va(c.ululati<2?3:2)}}
      else if(f===5){if(notte())moto.testa[0]=-.14;if(c.t>(c.chiesto?9:5))ozio()}},
    // l'aquilone sale con la corsa, balla nel vento e una raffica porta su anche LYKYOU
    aquilone(dt){c.t+=dt;const va=f=>{c.fase=f;c.t=0};lupo.punto(4,[2.75,2.7,.2],naso)
      if(c.fase===0){ferma(dt);moto.braccia=[[.9,1.1],null];if(c.a===undefined){c.a=versoCam()+Math.PI+.42;W.x=Math.sin(c.a);W.z=Math.cos(c.a);c.lon=.7;c.alt=.35;if(c.chiesto)occhiata(versoCam(),.10)}aqui.prendi(naso);if(c.t>.8){const g=c.a+Math.PI+.75;[c.x,c.z]=libero(p.x+Math.sin(g)*8,p.z+Math.cos(g)*8);va(1)}}
      else if(c.fase===1){const d=vai(c.x,c.z,CORSA,dt,.4);moto.braccia=[[.2,1.35],null];const k=clamp(c.t/3,0,1);c.lon=.7+2.7*k;c.alt=.35+2.5*k*k;if(d<.5||bloccato>.8||c.t>3.4)va(2)}
      else{ferma(dt);gira(c.a-.9,dt,4);moto.mira=aqui.p;moto.braccia=[[.5,1.45],null];const k=1-Math.exp(-dt*1.2);c.lon+=(3.4-c.lon)*k;c.alt+=(2.95-c.alt)*k
        if(c.fase===2&&c.t>(calmo?7:3.6))va(calmo?4:3)
        // raffica: su, con le zampe che pedalano, e giù piano
        if(c.fase===3){const f=clamp(c.t/.9,0,1)*clamp((4.2-c.t)/1.1,0,1);raffica=f;alto=1.0*f*f*(3-2*f)*(1+.12*Math.sin(c.t*4));moto.vola=f>.15?.5:0;moto.piega=-.16*f;moto.testa[0]=-.1*f;if(!c.dato){c.dato=1;suona('uooo');parola('uooo');dire('vola')}if(c.t>4.25){alto=0;c.dato=0;suona('tonfo');part.polline(p,4,.6);va(4)}}
        if(c.fase===4&&c.t>5){aqui.lascia();ozio(2)}}},
    // la coreografia: si volta verso chi guarda e balla; quando finisce, o qualcosa lo interrompe, si ferma anche la musica
    balla(dt){c.t+=dt;ferma(dt);if(!c.fase){gira(versoCam(),dt,8);if(c.t>.6&&lupo.libero()){lupo.balla(c.orologio);if(lupo.inBallo()){c.fase=1;c.pronto?.()}}if(c.t>8)ozio()}else if(!lupo.inBallo())ozio(3)},
    // il temporale: si spaventa, scappa in baita e si infila sotto le coperte finché qualcuno non lo calma
    temporale(dt){c.t+=dt;const va=f=>{c.fase=f;c.t=0};moto.orecchie=1;const passa=!burrasca()
      if(c.fase===0){ferma(dt);gira(versoCam(),dt,6);moto.braccia=[[1.0,1.0],[1.0,1.0]];mira.set(p.x+Math.sin(versoCam())*2,p.y+3,p.z+Math.cos(versoCam())*2);moto.mira=mira;moto.muso=[0,0,0,.72,1.15];if(!c.dato){c.dato=1;if(!calmo)lupo.salta(true);suona('aiuto');parola('aiuto')}if(passa)return ozio(2);if(c.t>.65){suona('porta');va(2)}}
      // un attimo e si apre la baita: è già nel letto che tira su la coperta
      else if(c.fase===2){ferma(dt);attraversa.dentro()}
      // era già in baita: salta sul letto da dove si trova
      else if(c.fase===4){c.x??=p.x;c.z??=p.z;const k=clamp(c.t/.6,0,1);p.x=c.x+(NIDO[0]-c.x)*k;p.z=c.z+(NIDO[2]-c.z)*k;p.y=NIDO[1]*k+.55*Math.sin(Math.PI*k);gira(0,dt,10);moto.seduto=k>.6;if(k>=1){va(5);suona('stoffa');dire('letto');c.calma=0}}
      // tutto coperto, finché non lo si calma o non torna il sereno
      else if(c.fase===5){aLetto(dt);stan.st.tuttoM=1;stan.st.tremaM=c.calma>0?0:1;p.y-=.45*stan.st.tutto;moto.palpebre=1;if(c.calma>=1||passa){va(6);dire('calmo')}}
      else if(c.fase===6){aLetto(dt);stan.st.tuttoM=stan.st.tremaM=0;p.y-=.45*stan.st.tutto;moto.orecchie=clamp(1-c.t/.8,0,1);mira.copy(cam.position);moto.mira=mira;if(c.t>.6&&!c.saluto){c.saluto=1;attraversa.sereno();lupo.saluta()}if(c.t>3.6){c={n:'esce',t:0,fase:0,letto:1,arco:1};dire('sereno')}}},
    // seduto davanti al camino
    dentro(dt){c.t+=dt;if(c.fase===0){const d=vai(FUOCO[0],FUOCO[2]+.15,PASSO,dt,.12);if(d<.15||c.t>5){c.fase=1;c.t=0}}else{ferma(dt);gira(versoCam()+.35,dt,4);moto.seduto=c.t>.4;moto.testa[2]=.03*Math.sin(c.t*.8);if(c.t>28)ozio()}},
    esce(dt){c.t+=dt;stan.st.tuttoM=stan.st.tremaM=0
      if(c.fase===0){if(c.letto){const k=clamp(c.t/.6,0,1),A=[LETTO[0]+1.15,LETTO[2]+1.0];p.x=NIDO[0]+(A[0]-NIDO[0])*k;p.z=NIDO[2]+(A[1]-NIDO[2])*k;p.y=NIDO[1]*(1-k)+.45*Math.sin(Math.PI*k);gira(1,dt,8);v=0;if(k>=1){p.y=0;c.letto=0;c.t=0}return}
        const d=vai(SOGLIA[0],SOGLIA[2]+.3,PASSO*1.6,dt,.2);if(d<.25||c.t>4){c.fase=1;attraversa.fuori()}}
      else ferma(dt)},
    // appena fuori: scende dal portico, poi fa quello che gli era stato chiesto
    porta(dt){c.t+=dt;c.entra=1;const d=vai(CASA[0],CASA[1],c.poi?CORSA:PASSO*1.2,dt);if(d<.4||bloccato>1.2||c.t>9){const{poi,arco}=c;c.entra=0;if(poi)inizia(...poi);else if(arco)inizia('ammira');else ozio(3)}},
    // guarda l'arcobaleno
    ammira(dt){c.t+=dt;ferma(dt);if(!c.dato){c.dato=1;occhiata(-.16,.05);dire('arco')}gira(Math.PI-.75,dt,4);moto.testa[0]=-.12;moto.seduto=c.t>1.2;if(c.t>9)ozio()},
    casa(dt){if(c.chiesto){c.t+=dt;if(!c.fase)allaPorta(dt,CORSA,()=>{c.fase=1});else ferma(dt);return}const d=vai(CASA[0],CASA[1],c.piano?PASSO:CORSA,dt);if(d<.35||bloccato>1.2){c={n:'siedi',t:0,fase:0,dura:9}}},
  }
  // sul letto sta dalla parte dei piedi; sotto la coperta si abbassa e se ne vede solo la forma
  const aLetto=dt=>{v=0;p.set(...NIDO);gira(0,dt,10);moto.seduto=true}
  // sale sul portico e arriva alla porta; se è lontanissimo ci pensa la dissolvenza
  const allaPorta=(dt,vel,poi)=>{c.via=(c.via||0)+dt;c.tappa??=0;let d=9;if(!c.tappa){d=vai(0,4.35,vel,dt,.4);if(d<.5||(bloccato>.8&&dist(0,4.35)<1.6)){c.tappa=1;c.entra=1;bloccato=0}}else d=vai(0,2.12,vel*.75,dt,.18);if((c.tappa&&(d<.25||bloccato>1))||c.via>16){suona('porta');attraversa.dentro();poi()}}
  const quota=()=>{const x=Math.abs(p.x);return x<2.3&&p.z>1.7&&p.z<3.2?.18:x<.8&&p.z>=3.2&&p.z<3.62?.09:alt(p.x,p.z)}
  const orecchie=()=>{lupo.orecchio(2);lupo.orecchio(3)}
  const ascolta=()=>lupo.stato().stanco<0
  return {p,get cosa(){return c.n},get cieloInVista(){return (c.n==='luna'&&c.fase>0&&!!c.chiesto)||c.n==='ammira'||c.n==='aquilone'&&c.fase>0?1:0},
    get aLetto(){return c.n==='temporale'&&c.fase>=4&&c.fase<7},get raffica(){return raffica},vento:W,get filo(){return[c.lon||.7,c.alt||.35]},get dentro(){return dentro},
    // cambia stanza mentre lo schermo è coperto
    entrato(si){dentro=si;v=0;alto=0;bloccato=0;stan.st.tuttoM=stan.st.tutto=stan.st.tremaM=stan.st.trema=0
      if(si){p.set(...SOGLIA);lupo.giro.x=lupo.giro.m=Math.PI+.6;if(c.n==='temporale'){c={n:'temporale',t:0,fase:5,calma:0};stan.st.tutto=stan.st.tuttoM=1;aLetto(0);lupo.giro.x=lupo.giro.m=0;suona('stoffa');dire('letto')}else if(c.n==='casa'){inizia('dentro')}else{const{n,...o}=c;inizia(n,{...o,t:0,fase:0})}}
      else{p.set(0,.18,2.3);lupo.giro.x=lupo.giro.m=0;if(c.n==='temporale'){c={n:'temporale',t:0,fase:0}}else c={n:'porta',t:0,fase:0,poi:c.poi,arco:c.arco,entra:1}}},
    temporale(){inizia('temporale',dentro?{fase:4}:{})},
    tuono(){if(c.n!=='temporale')orecchie()},
    coccola(k){if(c.n==='temporale'&&c.fase===5)c.calma=Math.min(1,c.calma+k)},
    aquilone(){if(!ascolta())return false;inizia('aquilone',{chiesto:1});return true},
    balla(o={}){if(!ascolta())return false;inizia('balla',{...o,chiesto:1});if(!dentro&&c.n==='balla')occhiata(versoCam(),.08);return true},
    te(){if(!ascolta())return false;inizia('te',{chiesto:1});return true},
    sassi(x,z){if(!ascolta())return false;inizia('sassi',x!==undefined?{mx:x,mz:z}:{chiesto:1});return true},
    luna(){if(!ascolta())return false;inizia('luna',{chiesto:1});return true},
    vai(x,z){if(!ascolta())return false;[x,z]=libero(x,z);inizia('vai',{x,z,corri:dist(x,z)>2.6});return true},
    fiori(x,z){if(!ascolta())return false;inizia('fiori',x!==undefined?{x,z}:{});return true},
    farfalle(f){if(!ascolta())return false;inizia('farfalle',f?{f}:{});return true},
    pallone(){if(!ascolta())return false;if(!palla.preso&&(palla.p.distanceTo(p)>13||Math.hypot(palla.p.x-LAGO.x,palla.p.z-LAGO.z)<7)){const a=versoCam()+.6,[x,z]=libero(p.x+Math.sin(a)*1.9,p.z+Math.cos(a)*1.9);palla.vicino(x,z)}inizia('pallone',{calci:4});return true},
    casa(){if(!ascolta())return false;if(dentro)ozio();else inizia('casa',{chiesto:1});return true},
    fermo(){if(dentro)return;if(c.n!=='ozio'||c.t<2)ozio(3.5);c.guarda=1},
    passo(dt,ora){t=ora;moto.seduto=false;moto.testa[0]=moto.testa[1]=moto.testa[2]=0;moto.mira=moto.braccia=moto.muso=null;moto.piega=moto.palpebre=moto.orecchie=moto.vola=0;alto=c.n==='aquilone'?alto:0;if(burrasca()&&c.n!=='temporale'){lupo.basta();if(c.n==='balla')lupo.fermaBallo()}if(burrasca()&&c.n!=='temporale'&&lupo.libero())inizia('temporale',dentro?{fase:4}:{});if(c.n!=='pallone')moto.calcio=0
      sosta=c.n==='ozio'?sosta+dt:0;lontano=['ozio','passeggia','annusa','siedi'].includes(c.n)?lontano+dt:0
      if(lupo.toccato()&&c.n!=='temporale'){ferma(dt);if(c.n!=='ozio'&&!dentro)ozio(3)}else if(lupo.libero()||lupo.inAria()||(c.n==='farfalle'&&c.fase>0)||c.n==='ciao'||c.n==='balla'||c.n==='te'&&c.fase===5||c.n==='temporale'||c.n==='esce')FA[c.n](dt);else ferma(dt)
      for(const[a,b,r]of ostacoli()){const dx=p.x-a,dz=p.z-b,d=Math.hypot(dx,dz);if(d<r&&d>0){p.x=a+dx/d*r;p.z=b+dz/d*r}}
      if(dentro){if(c.n==='dentro')p.y=0;moto.passo=v<.04?0:v;moto.corsa=clamp((v-1.2)/1.1,0,1);return}
      const h=quota()+alto;p.y+=(h-p.y)*(1-Math.exp(-dt*18));moto.passo=moto.vola||(v<.04?0:v);moto.corsa=clamp((v-1.2)/1.1,0,1)
      // nei fiori: polline e petali a ogni passo; se ne respira troppo, starnutisce
      if(v>.5&&fioritura(p.x,p.z)>FIORITO-.05){scia-=dt*v;if(scia<0){scia=.42;part.polline(p,v>1.6?4:1,v>1.6?1:.5);if(v>1.6){part.petali(p,2);respira+=.075}suona('fruscio')}}
      respira=Math.max(0,respira-dt*.02);if(respira>1.15&&lupo.libero()&&c.n!=='pallone'){respira=0;v=0;lupo.starnuta()}}}
}
