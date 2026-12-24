// La baita di LYKYOU, il portico con il tavolino, i sassi del lago e le isolette che galleggiano lontano. Tutto nasce da qui, senza file.
import * as T from 'three'
import {Disegno,matCose,matBordo} from './pittura.js'
import {alt,LAGO} from './terreno.js'
const P=Math.PI, LEGNO=['#d9a877','#cf9c6c','#e0b384'], TETTO=['#e8707a','#dd626e','#ef7f86']
export const CAMINO=[1.15,3.95,-.55]
function baita(){const d=new Disegno(), X=2.1,Z=1.7,R=.135,H=8
  d.box(4.7,.26,3.9,{pos:[0,.02,0],col:'#b9b3c4',mosso:.03})
  for(let i=0;i<H;i++){const y=.26+i*R*1.9,k=LEGNO[i%3]
    d.cil(R,R,X*2+.5,{pos:[0,y,-Z],rot:[0,0,P/2],col:k,bordo:.012,liscio:true},8)
    for(const s of[-1,1]){d.cil(R,R,Z*2+.5,{pos:[s*X,y+R*.95,0],rot:[P/2,0,0],col:LEGNO[(i+1)%3],bordo:.012,liscio:true},8)
      d.cil(R,R,1.45,{pos:[s*1.525,y,Z],rot:[0,0,P/2],col:k,bordo:.012,liscio:true},8)}}
  d.box(4.1,2.2,3.3,{pos:[0,1.2,0],col:'#a87a56',bordo:0,mosso:0})
  d.cil(R,R,X*2+.5,{pos:[0,.26+7*R*1.9,Z],rot:[0,0,P/2],col:LEGNO[0],bordo:.012,liscio:true},8)
  // frontoni e tetto a tegole
  const yT=2.28,CO=1.62; for(const s of[-1,1])d.forma([[-2.25,0],[2.25,0],[0,CO]],.16,{pos:[0,yT,s*1.68-.08],col:'#e0b384'})
  const an=Math.atan2(CO+.02,2.25),L=Math.hypot(CO,2.25)+.42
  for(const s of[-1,1])for(let i=0;i<7;i++){const t=(i+.5)/7*L,x=s*t*Math.cos(an),y=yT+CO+.15-t*Math.sin(an)
    for(let j=0;j<8;j++)d.box(L/7*1.28,.085,.585,{pos:[x,y+.035*(7-i)/7,-2.03+(j+(i%2)*.5-.02)*.58-(i%2?.29:0)+.0],rot:[0,0,-s*(an-.07)],col:TETTO[(i*3+j*5+(s>0?1:0))%3],bordo:.010,mosso:.018})}
  d.cil(.11,.11,4.5,{pos:[0,yT+CO+.2,0],rot:[P/2,0,0],col:'#c9525f',bordo:.016,liscio:true},8)
  // camino di sasso
  d.box(.56,1.5,.56,{pos:[CAMINO[0],3.05,CAMINO[2]],col:'#c3bccb',mosso:.03}); d.box(.72,.14,.72,{pos:[CAMINO[0],3.82,CAMINO[2]],col:'#aaa2b6',mosso:.02})
  ;[[-.13,2.7,.29],[.12,2.95,.29],[-.08,3.3,.29],[.15,3.5,.29]].forEach(([x,y,z],i)=>d.box(.2,.12,.05,{pos:[CAMINO[0]+x,y,CAMINO[2]+z],col:i%2?'#b0a8bd':'#d6d0dc',bordo:.007}))
  // porta con l'arco e un cuore
  const arco=(w,h)=>{const p=[[-w,0],[w,0],[w,h-w]];for(let i=1;i<8;i++){const a=i/8*P;p.push([w*Math.cos(a),h-w+w*Math.sin(a)])}p.push([-w,h-w]);return p}
  const cuore=k=>{const p=[];for(let i=0;i<20;i++){const a=i/20*2*P;p.push([k*16*Math.sin(a)**3/16,k*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16])}return p.reverse()}
  d.forma(arco(.56,1.66),.10,{pos:[0,.16,1.74],col:'#fff4e2'}); d.forma(arco(.45,1.53),.10,{pos:[0,.16,1.80],col:'#5fa9c9'})
  for(const x of[-.22,0,.22])d.box(.016,1.1,.02,{pos:[x,.72,1.905],col:'#4a86a6',bordo:0}); d.forma(cuore(.13),.04,{pos:[0,1.26,1.89],col:'#ffd98a',luce:1,bordo:.008}); d.palla(.04,{pos:[.32,.82,1.94],col:'#ffcb45',bordo:.008},1,0)
  // finestre con persiane e fiori
  const finestra=(x,y,z,ry)=>{const q=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(1,1,1)),v=(a,b,e)=>new T.Vector3(a,b,e).applyMatrix4(q).toArray(),o=(a,b,e,k)=>({pos:v(a,b,e),rot:[0,ry,0],...k})
    d.box(.74,.74,.09,o(0,0,0,{col:'#fff4e2'}));d.box(.6,.6,.09,o(0,0,.02,{col:'#bfe6f7',luce:1,bordo:0}));d.box(.045,.62,.1,o(0,0,.035,{col:'#fff4e2',bordo:0}));d.box(.62,.045,.1,o(0,0,.035,{col:'#fff4e2',bordo:0}))
    for(const s of[-1,1]){d.box(.3,.76,.06,o(s*.54,0,.02,{col:'#7fc7a0',bordo:.012}));d.forma(cuore(.075),.03,o(s*.54,.05,.05,{col:'#fff4e2',bordo:0}))}
    d.box(.86,.16,.2,o(0,-.48,.1,{col:'#c08a62',bordo:.012}));for(let i=0;i<6;i++){d.palla(.08,o(-.35+i*.14,-.36+.02*(i%2),.12,{col:'#8fcb80',bordo:.007}),1);d.palla(.058,o(-.36+i*.145,-.27+.035*(i%2),.16,{col:['#f59db0','#fffdf6','#ffcb45'][i%3],bordo:.007}),1)}}
  finestra(-1.42,1.26,1.86,0);finestra(1.42,1.26,1.86,0);finestra(2.27,1.26,.1,P/2);finestra(-2.27,1.26,.1,-P/2)
  d.cil(.27,.27,.08,{pos:[0,3.05,1.78],rot:[P/2,0,0],col:'#fff4e2'},16);d.cil(.2,.2,.09,{pos:[0,3.05,1.79],rot:[P/2,0,0],col:'#bfe6f7',luce:1,bordo:0},16)
  // portico: assi, scalino, ringhiera e lanterna
  for(let i=0;i<7;i++)d.box(4.5,.09,.185,{pos:[0,.13,1.95+i*.192],col:LEGNO[(i*2)%3],bordo:.008}); d.box(1.4,.12,.34,{pos:[0,.03,3.42],col:'#cf9c6c'})
  for(const s of[-1,1]){d.cil(.07,.07,.78,{pos:[s*2.15,.5,3.1],col:'#d9a877'},8);d.cil(.07,.07,.78,{pos:[s*.86,.5,3.1],col:'#d9a877'},8);d.box(1.3,.07,.08,{pos:[s*1.5,.8,3.1],col:'#e0b384',bordo:.012});d.box(1.3,.05,.06,{pos:[s*1.5,.45,3.1],col:'#e0b384',bordo:.012});d.palla(.085,{pos:[s*.86,.94,3.1],col:'#e8707a',bordo:.01},1,0);d.palla(.085,{pos:[s*2.15,.94,3.1],col:'#e8707a',bordo:.01},1,0)}
  d.box(.05,.05,.3,{pos:[.78,1.72,1.98],col:'#6d5a70',bordo:.006});d.box(.15,.2,.15,{pos:[.78,1.55,2.1],col:'#ffe6a6',luce:1,bordo:.012});d.cil(.02,.13,.09,{pos:[.78,1.69,2.1],col:'#6d5a70',bordo:.008},6)
  // legna
  for(let r=0;r<3;r++)for(let i=0;i<5-r;i++)d.cil(.12,.12,.62,{pos:[-2.62,.12+r*.21,-.55+i*.25+r*.125],rot:[0,0,P/2],col:'#c79a72',bordo:.012},8)
  return d}
// tavolino e sgabelli sul prato, a sinistra: qui LYKYOU prepara il tè
export const TAVOLO=[-3.55,4.35]
function giardino(d){const [x,z]=TAVOLO,y=alt(x,z)
  d.cil(.52,.52,.06,{pos:[x,y+.345,z],col:'#e0b384'},16);d.cil(.07,.11,.34,{pos:[x,y+.17,z],col:'#c08a62'},8);for(const s of[-1,1]){d.cil(.19,.19,.06,{pos:[x+s*.84,y+.21,z+.12],col:'#e8707a'},12);d.cil(.05,.08,.2,{pos:[x+s*.84,y+.1,z+.12],col:'#c08a62',bordo:.012},7)}
  // un piattino con i cookie; teiera e tazzina si muovono, quindi stanno in oggetti.js
  d.cil(.13,.1,.018,{pos:[x-.06,y+.385,z+.2],col:'#fffdf6',bordo:.008},14);for(const[a,b]of[[-.045,0],[.045,.02],[0,-.05]])d.cil(.045,.045,.022,{pos:[x-.06+a,y+.402,z+.2+b],col:'#d9a066',bordo:.006},9)
  // cassetta della posta con le iniziali del cuore
  const cx=3.1,cz=4.75,cy=alt(cx,cz);d.cil(.035,.04,.6,{pos:[cx,cy+.3,cz],col:'#c08a62',bordo:.012},7);d.box(.26,.2,.34,{pos:[cx,cy+.68,cz],col:'#7cc4ee'});d.box(.025,.15,.04,{pos:[cx+.145,cy+.77,cz],col:'#e8707a',bordo:.008})
  // sassi sulla riva e qualcuno nel prato
  for(let i=0;i<15;i++){const a=i*2.399,r=6.7+.45*Math.sin(i*5.1),px=LAGO.x+Math.cos(a)*r,pz=LAGO.z+Math.sin(a)*r,s=.13+.16*Math.abs(Math.sin(i*3.7));d.palla(s,{pos:[px,alt(px,pz)+s*.25,pz],scala:[1.25,.72,1],col:['#c9c3d2','#b7b0c4','#dbd6e0'][i%3],bordo:.014},1,.25)}
  // canne
  for(let i=0;i<13;i++){const a=2.2+i*.11+.05*Math.sin(i*9),r=5.55+.3*Math.sin(i*4),px=LAGO.x+Math.cos(a)*r,pz=LAGO.z+Math.sin(a)*r,h=.8+.35*Math.abs(Math.sin(i*2.3)),py=alt(px,pz);d.cil(.012,.018,h,{pos:[px,py+h/2,pz],rot:[.08*Math.sin(i),0,.1*Math.cos(i*2)],col:'#7fb878',bordo:.007},5);if(i%2)d.cil(.034,.034,.17,{pos:[px,py+h,pz],col:'#a87a56',bordo:.008},7)}
  return d}
function isola(k){const d=new Disegno(),V=['#a9d98f','#98cf88','#b9e29a'];const g=new T.ConeGeometry(3,4.6,9,3);d.metti(g,{pos:[0,-2.4,0],rot:[P,k,0],col:'#cdb6b8',mosso:.22,bordo:.05,liscio:false});d.cil(3.1,2.9,.7,{pos:[0,.1,0],col:V[k%3],mosso:.12,bordo:.05},11)
  d.cil(.14,.2,1.3,{pos:[.9,1,.2],col:'#b88a68',bordo:.05},7).palla(1.05,{pos:[.9,2.2,.2],col:'#8fcb80',bordo:.05},2);if(k%2)d.palla(.7,{pos:[-1.2,.6,.4],col:'#a5d886',bordo:.05},2);else d.box(.9,.8,.8,{pos:[-1,.8,0],col:'#fff4e2',bordo:.05}).metti(new T.ConeGeometry(.85,.8,4),{pos:[-1,1.55,0],rot:[0,P/4,0],col:'#e8707a',bordo:.05})
  return d.geo()}
export function casa(u,scena){
  const a=matCose(u),b=matBordo(u), metti=(g,ombra=true)=>{const m=new T.Mesh(g,a),h=new T.Mesh(g,b);m.castShadow=ombra;m.receiveShadow=true;m.add(h);scena.add(m);return m}
  metti(baita().geo());metti(giardino(new Disegno()).geo())
  // le isolette restano sempre alla stessa distanza, come le montagne
  const isole=[[-62,30,-78,1.7],[78,38,-60,1.3],[34,52,-104,1.5],[88,33,48,1.6],[-82,40,52,1.4]].map(([x,y,z,s],i)=>{const m=metti(isola(i),false);m.receiveShadow=false;m.scale.setScalar(s);m.userData.p=[x,y,z];m.frustumCulled=true;return m})
  return {passo(t,cam,calmo){isole.forEach((m,i)=>{const[x,y,z]=m.userData.p;m.position.set(cam.position.x+x,y+(calmo?0:1.1*Math.sin(t*.35+i*2)),cam.position.z+z);m.rotation.y=calmo?i:i+t*.02})}}}
