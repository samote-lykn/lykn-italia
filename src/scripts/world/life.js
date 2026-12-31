// What LYKYOU does: he lives on his own and, when asked, runs, plays and goes back home (spec §51.3).
import {alt,blooming,BLOOM,LAKE} from './ground.js'
import {TABLE} from './cabin.js'
import {BED,FIRE,DOORSTEP} from './room.js'
const NEST=[BED[0]+.24,BED[1]+.04,BED[2]+.60] // where he takes shelter
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), rand=(a,b)=>a+Math.random()*(b-a), shortest=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const CABIN=[.35,5.1]
export function life({wolf,motion,ball,bfly,held,part,land,cam,play,say,night,word,glance,calm,kiteCtl,roomCtl,stormy,crossing}){
  const p=wolf.root.position, nose=p.clone(), aim=p.clone(), q=p.clone(), w=p.clone(); let t=0; p.set(1.1,0,6.3)
  let c={n:'idle',t:3.2,phase:0}, v=0, stuck=0, breathe=0, trail=0, farAway=0, last='', pauseT=0, inside=false, high=0, gust=0; const W={x:0,z:-1}, INDOORS={storm:1,inside:1,exiting:1}
  const dist=(x,z)=>Math.hypot(x-p.x,z-p.z), toCamera=()=>Math.atan2(cam.position.x-p.x,cam.position.z-p.z)
  const obstacles=()=>inside?[]:[...(c.enter?[]:[[0,.7,3.35]]),[LAKE.x,LAKE.z,6.75],[TABLE[0],TABLE[1],.72],[3.1,4.75,.4],...land.trunks()]
  // a point inside the cabin or the lake moves to the edge
  const free=(x,z)=>{for(const[a,b,r]of obstacles()){const d=Math.hypot(x-a,z-b);if(d<r+.2){const k=(r+.25)/(d||1);x=a+(x-a)*k;z=b+(z-b)*k||b+r+.25}}return[x,z]}
  const turn=(a,dt,k=7)=>{wolf.yaw.m+=shortest(a-wolf.yaw.m)*(1-Math.exp(-dt*k))}
  // goes towards the point around the obstacles; tells how much is left
  function goTo(x,z,vel,dt,nearby=.25){let dx=x-p.x,dz=z-p.z;const d=Math.hypot(dx,dz);if(d<nearby){brake(dt);return d}
    dx/=d;dz/=d;for(const[a,b,r]of obstacles()){const ox=p.x-a,oz=p.z-b,o=Math.hypot(ox,oz)||1;if(o<r+.75&&d>o-r&&dx*ox+dz*oz<0&&Math.hypot(x-a,z-b)>r*.9){const nx=ox/o,nz=oz/o,k=Math.sign(-nz*dx+nx*dz)||1,w=clamp((r+.75-o)/.6,0,1);dx=dx*(1-w)-nz*k*w+nx*.12*w;dz=dz*(1-w)+nx*k*w+nz*.12*w;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}}
    const a=Math.atan2(dx,dz);turn(a,dt,8);const straight=Math.max(0,Math.cos(shortest(a-wolf.yaw.x)));v+=(vel*straight*Math.min(1,.35+d*.7)-v)*(1-Math.exp(-dt*5));const q=Math.hypot(p.x,p.z);const g=wolf.yaw.x;p.x+=Math.sin(g)*v*dt;p.z+=Math.cos(g)*v*dt;stuck=v<.12?stuck+dt:0;return d}
  const brake=dt=>{v*=Math.exp(-dt*9)}
  const WALK=.95, RUN=calm?1.25:3.1
  const begin=(n,o={})=>{{const f=c.end||c.next?.[1]?.end;if(c.n==='dance')wolf.stopDancing();if(f&&f!==o.end)f()}if(inside&&!INDOORS[n]){o={next:n==='idle'?null:[n,o],bed:p.y>.3||(c.n==='storm'&&c.phase>4)};n='exiting'}held.pose();kiteCtl.release();gust=0;F.forEach(f=>{if(f.mode!=='fly'){f.mode='fly';f.t=0}});c={n,t:0,phase:0,...o};stuck=0;motion.crossEyed=0;if(n!==last&&n!=='idle'){last=n;say(n)}}
  const F=bfly.F, idle=(t=rand(1.5,4))=>{last='';begin('idle',{t})}
  // the nearest flowery spot, searching in wider and wider circles
  function bloom(x,z,r0=0){for(let r=r0;r<46;r+=1.2)for(let i=0,n=8+r*2,s=rand(0,6);i<n;i++){const a=s+i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(blooming(X,Z)>BLOOM+.22&&obstacles().every(([a,b,q])=>Math.hypot(X-a,Z-b)>q+.4))return[X,Z]}return free(x+5,z+5)}
  const nextFlower=()=>{for(let i=0;i<40;i++){const a=rand(0,6.28),r=rand(2.2,5.5),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(blooming(x,z)>BLOOM+.1&&obstacles().every(([a,b,q])=>Math.hypot(x-a,z-b)>q+.3))return[x,z]}return bloom(p.x,p.z,1)}
  function choose(){const home=Math.hypot(p.x,p.z-3);if(home>34&&farAway>25)return begin('home',{slowly:1})
    const n=night(),r=Math.random();wolf.az=null
    if(r<(n?.45:.16))return begin('sit',{lasts:rand(7,13)}); if(r<.42){const[x,z]=bloom(p.x+rand(-2,2),p.z+rand(-2,2));if(dist(x,z)<16)return begin('sniff',{x,z})}
    if(r<.55&&!n&&!calm)return begin('butterflies',{lasts:rand(5,8)}); if(r<.60&&ball.p.distanceTo(p)<11&&!calm)return begin('football',{kicks:1}); if(r<.65)return begin('hello')
    if(r<(n?.82:.70)&&n)return begin('moon'); if(r<.73&&!n&&dist(...TABLE)<15)return begin('tea'); if(r<.80&&Math.hypot(LAKE.x-p.x,LAKE.z-p.z)<17)return begin('stones',{throws:2})
    if(r<.86&&!n&&!calm&&home<30)return begin('kite');
    const a=home>18?Math.atan2(-p.x,3-p.z)+rand(-1,1):rand(0,6.28),d=rand(2.5,7),[x,z]=free(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d);begin('stroll',{x,z})}
  const ACTS={
    idle(dt){brake(dt);if((c.t-=dt)<0)choose();if(c.lookAtPoint){aim.copy(cam.position);motion.aim=aim}},
    stroll(dt){if(goTo(c.x,c.z,WALK,dt)<.3||stuck>1)idle()},
    goTo(dt){if(goTo(c.x,c.z,c.runs?RUN:WALK*1.25,dt)<.3||stuck>.9){c={n:'idle',t:4,phase:0,lookAtPoint:1};wolf.yaw.m=wolf.yaw.x+shortest(toCamera()-wolf.yaw.x)*.8}},
    sit(dt){brake(dt);c.t+=dt;motion.seated=c.t>.4;if(c.t<1)turn(toCamera()+.25,dt,4);if(night())motion.head[0]=-.16;if(c.t>c.lasts)idle(1.5)},
    hello(dt){brake(dt);turn(toCamera(),dt,6);c.t+=dt;if(!c.phase&&c.t>.6){c.phase=1;wolf.wave()}if(c.t>3.2)idle()},
    sniff(dt){if(!c.phase){if(goTo(c.x,c.z,WALK,dt,.35)<.4||stuck>1){c.phase=1;c.t=0}}else{brake(dt);c.t+=dt;const k=Math.sin(Math.PI*clamp(c.t/3.4,0,1));motion.head[0]=.34*k+.03*Math.sin(c.t*14)*k;motion.head[2]=.08*Math.sin(c.t*2);if(c.t>1.4&&c.phase===1){c.phase=2;part.pollen(nose.copy(p).add({x:Math.sin(wolf.yaw.x)*.4,y:.05,z:Math.cos(wolf.yaw.x)*.4}),4,.6);breathe+=.55}if(c.t>3.4)idle()}},
    // run through the flowers: from one flowery spot to the next, with pollen rising
    flowers(dt){if(!c.x){[c.x,c.z]=bloom(p.x,p.z);c.phase=dist(c.x,c.z)>2?0:1}const d=goTo(c.x,c.z,RUN*(c.phase?.95:1.1),dt,.4);if(c.phase)c.t+=dt;if(d<.55||stuck>.8){c.phase=1;if(c.t>11)return idle(2);[c.x,c.z]=nextFlower();stuck=0;if(!calm&&Math.random()<.55)wolf.jump(true)}},
    butterflies(dt){c.f??=bfly.nearest(p);const f=c.f;c.t+=dt
      if(!c.phase){f.mode='flees';const d=Math.hypot(f.p.x-p.x,f.p.z-p.z);if(d<1.5||!c.q||f.p.distanceTo(f.m)<.4){const a=(d<3?Math.atan2(f.p.x-p.x,f.p.z-p.z):Math.atan2(p.x-f.p.x,p.z-f.p.z))+rand(-.9,.9);let x=f.p.x+Math.sin(a)*2.2,z=f.p.z+Math.cos(a)*2.2;[x,z]=free(x,z);f.m.set(x,alt(x,z)+rand(.85,1.35),z);c.q=1}
        goTo(f.p.x,f.p.z,RUN*.82,dt,.5);motion.aim=f.p;c.s=(c.s??1.4)-dt;if(d<1.7&&c.s<0&&!calm){wolf.jump(true);play('leap');c.s=rand(1,2)}if(c.t>(c.lasts||12)){c.phase=1;c.t=0}}
      else if(c.phase===1){brake(dt);turn(toCamera(),dt,3);wolf.point(1,[0,6.25,3.3],nose);f.mode='nose';if(c.t>.9){c.phase=2;c.t=0;say('nose')}}
      else if(c.phase===2){brake(dt);turn(toCamera(),dt,3);wolf.point(1,[0,6.25,3.3],nose);motion.crossEyed=.17;motion.head[0]=.04;motion.aim=null;if(c.t>4.2){motion.crossEyed=0;f.mode='fly';f.m.set(p.x+2,p.y+2.2,p.z+1);f.t=3;c.phase=3;c.t=0;if(Math.random()<.5)wolf.sneeze()}}
      else{brake(dt);motion.aim=f.p;if(c.t>1.5)idle()}},
    football(dt){const b=ball.p,d=Math.hypot(b.x-p.x,b.z-p.z);motion.aim=b;c.t+=dt
      if(ball.caught){brake(dt);turn(Math.atan2(b.x-p.x,b.z-p.z),dt);c.t=0;if(!calm&&Math.random()<dt*.5)wolf.jump(true);return}
      if(c.phase===0){const water=Math.hypot(b.x-LAKE.x,b.z-LAKE.z)<7;if(d>.62||b.y-p.y>.9){if(water||(d<1&&b.y-p.y>.6)){brake(dt);turn(Math.atan2(b.x-p.x,b.z-p.z),dt)}else goTo(b.x,b.z,d>1.6?RUN:WALK*1.4,dt,.5)}
        else if(ball.vel.length()<3.4){c.phase=1;c.t=0;const elapsed=Math.hypot(b.x,b.z-5);c.a=elapsed>15?Math.atan2(-b.x,5-b.z):Math.random()<.6?toCamera()+rand(-.7,.7):rand(0,6.28)}if(c.t>22)idle()}
      else if(c.phase===1){brake(dt);turn(c.a,dt,12);const m=.52,s=Math.sin(c.a),k=Math.cos(c.a);b.x+=(p.x+s*m-b.x)*(1-Math.exp(-dt*9));b.z+=(p.z+k*m-b.z)*(1-Math.exp(-dt*9));ball.vel.multiplyScalar(Math.exp(-dt*9));if(c.t>.42){c.phase=2;c.t=0}}
      else{brake(dt);motion.kick=clamp(c.t/.5,0,1);if(c.t>.2&&!c.given){c.given=1;ball.shoot(c.a,calm?2.4:rand(4,6),calm?1:rand(2,3.6))}if(c.t>.75){motion.kick=0;c.given=0;c.phase=0;c.t=0;if(--c.kicks<=0){idle(2.5)}}}},
    // tea: he pours it at the little table, sets off with a full cup, trips and then pretends nothing happened
    tea(dt){const[tx,tz]=TABLE;c.t+=dt;const va=(f)=>{c.phase=f;c.t=0},S=Math.sin(wolf.yaw.x),C=Math.cos(wolf.yaw.x)
      if(c.phase===0){const d=goTo(tx-.24,tz-.80,dist(tx,tz)>4?RUN:WALK*1.2,dt,.14);if(d<.2||(stuck>.8&&dist(tx-.24,tz-.8)<.5)){va(1);if(c.asked)glance(.3,.2)}else if(stuck>2.5||c.t>40)idle()}
      else if(c.phase<=3){brake(dt);turn(0,dt,8);motion.head[0]=.16
        if(c.phase===1){motion.aim=held.teapot.m.position;motion.arms=[[1.1,.75],null];if(c.t>.55){wolf.point(4,[2.75,2.75,.3],q);held.hold(held.teapot,q.set(tx+.18,p.y+.43,tz-.30),0,Math.PI,0);if(c.t>1){play('pour');va(2)}}}
        else if(c.phase===2){motion.arms=[[1.15,1.05],null];motion.aim=held.cup.m.position;const k=clamp(c.t/.35,0,1)*clamp((2.2-c.t)/.3,0,1);held.hold(held.teapot,q.set(tx+.15,p.y+.41+.05*k,tz-.16),0,Math.PI,-.62*k);if(k>.8&&(c.g=(c.g||0)-dt)<0){c.g=.03;held.spout(q);part.drop(q,w.set(-.10,-.25,0),1)}if(c.t>1.4&&(c.v=(c.v||0)-dt)<0){c.v=.3;part.steam(q.copy(held.cup.m.position).setY(q.y+.1))}if(c.t>2.3){held.pose();va(3)}}
        else{motion.arms=[[1.2,.5],[1.2,.5]];wolf.point(0,[0,3.1,2.5],q);held.hold(held.cup,q,0,wolf.yaw.x);if(c.t>.6){[c.x,c.z]=free(tx+3.4,tz+3.1);va(4)}}}
      else if(c.phase===4){const d=goTo(c.x,c.z,WALK*.95,dt,.3),b=Math.sin(t*9);motion.arms=[[1.2,.5],[1.2,.5]];motion.head[2]=.05*b;wolf.point(0,[.15*b,3.15,2.5],q);held.hold(held.cup,q,.12*b,wolf.yaw.x,.2*b);motion.aim=held.cup.m.position
        if((c.g=(c.g??.9)-dt)<0&&c.t>.8){c.g=.75;part.splashes(q,2,.5,1);held.stain(q.x+rand(-.1,.1),q.z+rand(-.1,.1),rand(.07,.12))}
        if(c.t>2.1+(c.after??=rand(0,.7))||d<.4||stuck>.6){va(5);v*=.4;say('oops');word('oops');play('oops');if(!calm)wolf.jump(true);wolf.point(0,[0,3.4,2.8],q);const f=calm?.9:2;part.splashes(q,12,1,1);held.launch(held.cup,w.set(S*f,calm?1.4:2.9,C*f),P=>{part.splashes(P,14,1.1,1);play('plink',.5);for(let i=0;i<5;i++){const a=rand(0,6.28),r=i?rand(.3,.85):0;held.stain(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,i?rand(.10,.24):.42)}})}}
      else if(c.phase===5){brake(dt);motion.fold=.55*Math.sin(Math.PI*clamp(c.t/.8,0,1));motion.arms=c.t<.8?[[.6,1.3],[.6,1.3]]:null;motion.aim=held.cup.m.position;if(c.t>.8){motion.head[0]=.12}if(c.t>2)va(6)}
      // who, me?
      else{brake(dt);turn(toCamera()+.5,dt,5);motion.arms=[[-.9,.12],[-.9,.12]];const k=Math.sin(c.t*1.5);motion.head[0]=-.10;motion.head[1]=.42*k;motion.head[2]=.08*k;aim.set(p.x+Math.sin(toCamera()+k)*3,p.y+2.6,p.z+Math.cos(toCamera()+k)*3);motion.aim=aim;motion.muzzle=[0,.05,0,.7,1.1];if((c.n1=(c.n1??.5)-dt)<0){c.n1=.65;word('note');play('whistle')}if(c.t>4)idle(2)}},
    // stones in the pond: he bends, throws, and the stone skips; now and then the water comes back
    stones(dt){c.t+=dt;const va=f=>{c.phase=f;c.t=0};c.throws??=4
      if(c.phase===0){if(c.x===undefined){const a=c.heading??Math.atan2(p.z-LAKE.z,p.x-LAKE.x);c.x=LAKE.x+Math.cos(a)*6.98;c.z=LAKE.z+Math.sin(a)*6.98;[c.x,c.z]=free(c.x,c.z);if(c.mx===undefined){c.mx=LAKE.x+rand(-1,1);c.mz=LAKE.z+rand(-1,1)}}const d=goTo(c.x,c.z,dist(c.x,c.z)>3?RUN:WALK*1.2,dt,.3);if(d<.4||(stuck>.8&&Math.hypot(p.x-LAKE.x,p.z-LAKE.z)<7.8)){va(1);if(c.asked){const g=Math.atan2(c.mx-p.x,c.mz-p.z)+Math.PI,o=toCamera();glance(g+(Math.sin(o-g)<0?-.75:.75),.2)}}else if(stuck>2.5)idle();return}
      brake(dt);const a=Math.atan2(c.mx-p.x,c.mz-p.z);turn(a,dt,8);const S=Math.sin(wolf.yaw.x),C=Math.cos(wolf.yaw.x)
      if(c.phase===1){const k=Math.sin(Math.PI*clamp(c.t/.9,0,1));motion.fold=.62*k;motion.arms=[[1.2,-.1],null];motion.head[0]=.2*k;wolf.point(4,[2.75,2.7,.2],q);if(c.t>.45)held.hold(held.stone,q,0,wolf.yaw.x);if(c.t>1)va(2)}
      else if(c.phase===2){const up=c.t<.45;motion.arms=[[up?-1:1.7,up?1.05:.75],[.5,.5]];motion.head[1]=up?-.12:.1;motion.fold=up?-.10:.22;wolf.point(4,[2.75,2.7,.2],q);if(!c.given)held.hold(held.stone,q,0,wolf.yaw.x);if(c.t>.56&&!c.given){c.given=1;const f=rand(5,6.4),g=rand(-.10,.10)+a;q.set(p.x+S*.3,p.y+.42,p.z+C*.3);held.stone.m.position.copy(q);held.launch(held.stone,w.set(Math.sin(g)*f,.75,Math.cos(g)*f));play('rustle')}if(c.t>.8){c.given=0;va(3);c.throws--}}
      else if(c.phase===3){motion.aim=held.stone.m.position;if((!held.inFlight()&&c.t>.5)||c.t>3){if(c.throws>0)va(1);else if(!calm&&(c.soak??Math.random()<.4)){va(4)}else idle(2)}}
      else{const x=p.x+S*1.1,z=p.z+C*1.1;if(!c.given){c.given=1;held.circle(x,z,1);play('splash');say('soak');for(let i=0;i<26;i++)part.drop(q.set(x+rand(-.2,.2),LAKE.water+.05,z+rand(-.2,.2)),w.set(-S*rand(.6,1.7)+rand(-.5,.5),rand(3.2,4.8),-C*rand(.6,1.7)+rand(-.5,.5)))}
        if(c.t>.75){if(c.given===1){c.given=2;wolf.ear(2);wolf.ear(3);word('brr')}const k=Math.exp(-(c.t-.75)*1.5);motion.head[1]=.38*Math.sin(c.t*26)*k;motion.arms=[[0,.7],[0,.7]];motion.lids=.9*k;if(k>.35&&Math.random()<dt*30){wolf.point(1,[rand(-2,2),rand(5,9),0],q);part.drop(q,w.set(rand(-1.4,1.4),rand(.6,1.8),rand(-1.4,1.4)))}}if(c.t>2.9)idle(2)}},
    // the moon: he sits with the hot chocolate, drinks, howls, and someone answers from far away
    moon(dt){c.t+=dt;const va=f=>{c.phase=f;c.t=0},G=.236
      if(c.phase===0){if(c.x===undefined)[c.x,c.z]=Math.hypot(p.x,p.z)<30?[5.1,9.6]:[p.x,p.z];const d=goTo(c.x,c.z,c.asked?RUN:WALK,dt,.3);if(d<.4||stuck>1){va(1);if(c.asked)glance(G)}return}
      brake(dt);turn(c.asked?G+.95:toCamera()+.7,dt,4);motion.seated=c.t>.3||c.phase>1;const f=c.phase
      let raise=0; if(f===1&&c.t>1.6)va(2)
      if(f===2){raise=Math.sin(Math.PI*clamp((c.t-.4)/2,0,1));if(raise>.85&&!c.sip){c.sip=1;play('sip')}if(c.t>2.7){c.sip=0;c.sips=(c.sips||0)+1;if(c.sips%2===0)va(c.howls>=2?5:3)}if(c.t>2.7)c.t=0}
      if(f>=1&&(f>1||c.t>.7)){motion.arms=[[1.25,.30+.75*raise],[1.25,.30+.75*raise]];wolf.point(0,[0,3.0,2.6],q);if(raise>0){wolf.point(1,[0,4.35,3.35],w);q.lerp(w,raise)}held.hold(held.cocoa,q,-.55*raise,wolf.yaw.x);if((c.v=(c.v||0)-dt)<0){c.v=.38;part.steam(q.copy(held.cocoa.m.position).setY(q.y+.16))}motion.lids=.8*raise;motion.head[0]=.10*raise}
      if(f===3){const k=clamp(c.t/.5,0,1)*clamp((3.1-c.t)/.5,0,1);motion.head[0]=-.62*k;motion.head[2]=.05*Math.sin(c.t*3)*k;motion.muzzle=[0,.12*k,0,1-.36*k,1+.30*k];motion.lids=.92*k;motion.fold=-.12*k;if(c.t>.35&&!c.given){c.given=1;c.howls=(c.howls||0)+1;play('howl',1);word('awoo');say('howl')}if(c.t>3.2){c.given=0;va(4)}}
      else if(f===4){motion.head[1]=c.t>1?-.35:0;if(c.t>.9&&!c.given){c.given=1;play('howl',.16);ears()}if(c.t>3.4){c.given=0;va(c.howls<2?3:2)}}
      else if(f===5){if(night())motion.head[0]=-.14;if(c.t>(c.asked?9:5))idle()}},
    // the kite rises with the run, dances in the wind and a gust lifts LYKYOU too
    kite(dt){c.t+=dt;const va=f=>{c.phase=f;c.t=0};wolf.point(4,[2.75,2.7,.2],nose)
      if(c.phase===0){brake(dt);motion.arms=[[.9,1.1],null];if(c.a===undefined){c.a=toCamera()+Math.PI+.42;W.x=Math.sin(c.a);W.z=Math.cos(c.a);c.farD=.7;c.alt=.35;if(c.asked)glance(toCamera(),.10)}kiteCtl.grabIt(nose);if(c.t>.8){const g=c.a+Math.PI+.75;[c.x,c.z]=free(p.x+Math.sin(g)*8,p.z+Math.cos(g)*8);va(1)}}
      else if(c.phase===1){const d=goTo(c.x,c.z,RUN,dt,.4);motion.arms=[[.2,1.35],null];const k=clamp(c.t/3,0,1);c.farD=.7+2.7*k;c.alt=.35+2.5*k*k;if(d<.5||stuck>.8||c.t>3.4)va(2)}
      else{brake(dt);turn(c.a-.9,dt,4);motion.aim=kiteCtl.p;motion.arms=[[.5,1.45],null];const k=1-Math.exp(-dt*1.2);c.farD+=(3.4-c.farD)*k;c.alt+=(2.95-c.alt)*k
        if(c.phase===2&&c.t>(calm?7:3.6))va(calm?4:3)
        // gust: up, with the paws pedalling, and slowly down
        if(c.phase===3){const f=clamp(c.t/.9,0,1)*clamp((4.2-c.t)/1.1,0,1);gust=f;high=1.0*f*f*(3-2*f)*(1+.12*Math.sin(c.t*4));motion.fly=f>.15?.5:0;motion.fold=-.16*f;motion.head[0]=-.1*f;if(!c.given){c.given=1;play('whoa');word('whoa');say('fly')}if(c.t>4.25){high=0;c.given=0;play('thud');part.pollen(p,4,.6);va(4)}}
        if(c.phase===4&&c.t>5){kiteCtl.release();idle(2)}}},
    // the choreography: he turns to the viewer and dances; when it ends, or something interrupts it, the music stops too
    dance(dt){c.t+=dt;brake(dt);if(!c.phase){turn(toCamera(),dt,8);if(c.t>.6&&wolf.free()){wolf.dance(c.clock);if(wolf.isDancing()){c.phase=1;c.ready?.()}}if(c.t>8)idle()}else if(!wolf.isDancing())idle(3)},
    // the storm: he gets scared, runs to the cabin and slips under the blankets until someone calms him
    storm(dt){c.t+=dt;const va=f=>{c.phase=f;c.t=0};motion.ears=1;const passBy=!stormy()
      if(c.phase===0){brake(dt);turn(toCamera(),dt,6);motion.arms=[[1.0,1.0],[1.0,1.0]];aim.set(p.x+Math.sin(toCamera())*2,p.y+3,p.z+Math.cos(toCamera())*2);motion.aim=aim;motion.muzzle=[0,0,0,.72,1.15];if(!c.given){c.given=1;if(!calm)wolf.jump(true);play('help');word('help')}if(passBy)return idle(2);if(c.t>.65){play('door');va(2)}}
      // a moment and the cabin opens: he's already in bed pulling up the blanket
      else if(c.phase===2){brake(dt);crossing.inside()}
      // he was already in the cabin: he jumps on the bed from where he is
      else if(c.phase===4){c.x??=p.x;c.z??=p.z;const k=clamp(c.t/.6,0,1);p.x=c.x+(NEST[0]-c.x)*k;p.z=c.z+(NEST[2]-c.z)*k;p.y=NEST[1]*k+.55*Math.sin(Math.PI*k);turn(0,dt,10);motion.seated=k>.6;if(k>=1){va(5);play('cloth');say('bed');c.calmDown=0}}
      // fully covered, until he's calmed or the sky clears
      else if(c.phase===5){toBed(dt);roomCtl.st.fullTarget=1;roomCtl.st.shakeTarget=c.calmDown>0?0:1;p.y-=.45*roomCtl.st.full;motion.lids=1;if(c.calmDown>=1||passBy){va(6);say('calm')}}
      else if(c.phase===6){toBed(dt);roomCtl.st.fullTarget=roomCtl.st.shakeTarget=0;p.y-=.45*roomCtl.st.full;motion.ears=clamp(1-c.t/.8,0,1);aim.copy(cam.position);motion.aim=aim;if(c.t>.6&&!c.waving){c.waving=1;crossing.clear();wolf.wave()}if(c.t>3.6){c={n:'exiting',t:0,phase:0,bed:1,rainbow:1};say('clear')}}},
    // sitting in front of the fireplace
    inside(dt){c.t+=dt;if(c.phase===0){const d=goTo(FIRE[0],FIRE[2]+.15,WALK,dt,.12);if(d<.15||c.t>5){c.phase=1;c.t=0}}else{brake(dt);turn(toCamera()+.35,dt,4);motion.seated=c.t>.4;motion.head[2]=.03*Math.sin(c.t*.8);if(c.t>28)idle()}},
    exiting(dt){c.t+=dt;roomCtl.st.fullTarget=roomCtl.st.shakeTarget=0
      if(c.phase===0){if(c.bed){const k=clamp(c.t/.6,0,1),A=[BED[0]+1.15,BED[2]+1.0];p.x=NEST[0]+(A[0]-NEST[0])*k;p.z=NEST[2]+(A[1]-NEST[2])*k;p.y=NEST[1]*(1-k)+.45*Math.sin(Math.PI*k);turn(1,dt,8);v=0;if(k>=1){p.y=0;c.bed=0;c.t=0}return}
        const d=goTo(DOORSTEP[0],DOORSTEP[2]+.3,WALK*1.6,dt,.2);if(d<.25||c.t>4){c.phase=1;crossing.outside()}}
      else brake(dt)},
    // just outside: he comes down from the porch, then does what he was asked
    door(dt){c.t+=dt;c.enter=1;const d=goTo(CABIN[0],CABIN[1],c.next?RUN:WALK*1.2,dt);if(d<.4||stuck>1.2||c.t>9){const{next,rainbow}=c;c.enter=0;if(next)begin(...next);else if(rainbow)begin('admire');else idle(3)}},
    // looks at the rainbow
    admire(dt){c.t+=dt;brake(dt);if(!c.given){c.given=1;glance(-.16,.05);say('rainbow')}turn(Math.PI-.75,dt,4);motion.head[0]=-.12;motion.seated=c.t>1.2;if(c.t>9)idle()},
    home(dt){if(c.asked){c.t+=dt;if(!c.phase)toDoor(dt,RUN,()=>{c.phase=1});else brake(dt);return}const d=goTo(CABIN[0],CABIN[1],c.slowly?WALK:RUN,dt);if(d<.35||stuck>1.2){c={n:'sit',t:0,phase:0,lasts:9}}},
  }
  // on the bed he's at the foot end; under the blanket he lowers and only his shape shows
  const toBed=dt=>{v=0;p.set(...NEST);turn(0,dt,10);motion.seated=true}
  // climbs on the porch and reaches the door; if he's very far the fade takes care of it
  const toDoor=(dt,vel,next)=>{c.elapsed=(c.elapsed||0)+dt;c.waypoint??=0;let d=9;if(!c.waypoint){d=goTo(0,4.35,vel,dt,.4);if(d<.5||(stuck>.8&&dist(0,4.35)<1.6)){c.waypoint=1;c.enter=1;stuck=0}}else d=goTo(0,2.12,vel*.75,dt,.18);if((c.waypoint&&(d<.25||stuck>1))||c.elapsed>16){play('door');crossing.inside();next()}}
  const floorHeight=()=>{const x=Math.abs(p.x);return x<2.3&&p.z>1.7&&p.z<3.2?.18:x<.8&&p.z>=3.2&&p.z<3.62?.09:alt(p.x,p.z)}
  const ears=()=>{wolf.ear(2);wolf.ear(3)}
  const listen=()=>wolf.state().tired<0
  return {p,get activity(){return c.n},get skyInView(){return (c.n==='moon'&&c.phase>0&&!!c.asked)||c.n==='admire'||c.n==='kite'&&c.phase>0?1:0},
    get toBed(){return c.n==='storm'&&c.phase>=4&&c.phase<7},get gust(){return gust},wind:W,get string(){return[c.farD||.7,c.alt||.35]},get inside(){return inside},
    // changes room while the screen is covered
    entered(yes){inside=yes;v=0;high=0;stuck=0;roomCtl.st.fullTarget=roomCtl.st.full=roomCtl.st.shakeTarget=roomCtl.st.shake=0
      if(yes){p.set(...DOORSTEP);wolf.yaw.x=wolf.yaw.m=Math.PI+.6;if(c.n==='storm'){c={n:'storm',t:0,phase:5,calmDown:0};roomCtl.st.full=roomCtl.st.fullTarget=1;toBed(0);wolf.yaw.x=wolf.yaw.m=0;play('cloth');say('bed')}else if(c.n==='home'){begin('inside')}else{const{n,...o}=c;begin(n,{...o,t:0,phase:0})}}
      else{p.set(0,.18,2.3);wolf.yaw.x=wolf.yaw.m=0;if(c.n==='storm'){c={n:'storm',t:0,phase:0}}else c={n:'door',t:0,phase:0,next:c.next,rainbow:c.rainbow,enter:1}}},
    storm(){begin('storm',inside?{phase:4}:{})},
    thunder(){if(c.n!=='storm')ears()},
    soothe(k){if(c.n==='storm'&&c.phase===5)c.calmDown=Math.min(1,c.calmDown+k)},
    kite(){if(!listen())return false;begin('kite',{asked:1});return true},
    dance(o={}){if(!listen())return false;begin('dance',{...o,asked:1});if(!inside&&c.n==='dance')glance(toCamera(),.08);return true},
    tea(){if(!listen())return false;begin('tea',{asked:1});return true},
    stones(x,z){if(!listen())return false;begin('stones',x!==undefined?{mx:x,mz:z}:{asked:1});return true},
    moon(){if(!listen())return false;begin('moon',{asked:1});return true},
    goTo(x,z){if(!listen())return false;[x,z]=free(x,z);begin('goTo',{x,z,runs:dist(x,z)>2.6});return true},
    flowers(x,z){if(!listen())return false;begin('flowers',x!==undefined?{x,z}:{});return true},
    butterflies(f){if(!listen())return false;begin('butterflies',f?{f}:{});return true},
    football(){if(!listen())return false;if(!ball.caught&&(ball.p.distanceTo(p)>13||Math.hypot(ball.p.x-LAKE.x,ball.p.z-LAKE.z)<7)){const a=toCamera()+.6,[x,z]=free(p.x+Math.sin(a)*1.9,p.z+Math.cos(a)*1.9);ball.nearby(x,z)}begin('football',{kicks:4});return true},
    home(){if(!listen())return false;if(inside)idle();else begin('home',{asked:1});return true},
    still(){if(inside)return;if(c.n!=='idle'||c.t<2)idle(3.5);c.lookAtPoint=1},
    step(dt,time){t=time;motion.seated=false;motion.head[0]=motion.head[1]=motion.head[2]=0;motion.aim=motion.arms=motion.muzzle=null;motion.fold=motion.lids=motion.ears=motion.fly=0;high=c.n==='kite'?high:0;if(stormy()&&c.n!=='storm'){wolf.stop();if(c.n==='dance')wolf.stopDancing()}if(stormy()&&c.n!=='storm'&&wolf.free())begin('storm',inside?{phase:4}:{});if(c.n!=='football')motion.kick=0
      pauseT=c.n==='idle'?pauseT+dt:0;farAway=['idle','stroll','sniff','sit'].includes(c.n)?farAway+dt:0
      if(wolf.touched()&&c.n!=='storm'){brake(dt);if(c.n!=='idle'&&!inside)idle(3)}else if(wolf.free()||wolf.inAir()||(c.n==='butterflies'&&c.phase>0)||c.n==='hello'||c.n==='dance'||c.n==='tea'&&c.phase===5||c.n==='storm'||c.n==='exiting')ACTS[c.n](dt);else brake(dt)
      for(const[a,b,r]of obstacles()){const dx=p.x-a,dz=p.z-b,d=Math.hypot(dx,dz);if(d<r&&d>0){p.x=a+dx/d*r;p.z=b+dz/d*r}}
      if(inside){if(c.n==='inside')p.y=0;motion.step=v<.04?0:v;motion.run=clamp((v-1.2)/1.1,0,1);return}
      const h=floorHeight()+high;p.y+=(h-p.y)*(1-Math.exp(-dt*18));motion.step=motion.fly||(v<.04?0:v);motion.run=clamp((v-1.2)/1.1,0,1)
      // in the flowers: pollen and petals at every step; if he breathes in too much, he sneezes
      if(v>.5&&blooming(p.x,p.z)>BLOOM-.05){trail-=dt*v;if(trail<0){trail=.42;part.pollen(p,v>1.6?4:1,v>1.6?1:.5);if(v>1.6){part.petals(p,2);breathe+=.075}play('rustle')}}
      breathe=Math.max(0,breathe-dt*.02);if(breathe>1.15&&wolf.free()&&c.n!=='football'){breathe=0;v=0;wolf.sneeze()}}}
}
