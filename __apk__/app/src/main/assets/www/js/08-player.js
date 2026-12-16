"use strict";
/* ───── اللاعب والسيارة ───── */
const car={x:road[0].x-road[0].tz*2.4,z:road[0].z+road[0].tx*2.4,yaw:Math.atan2(road[0].tx,road[0].tz),v:0,steer:0,spin:0,y:0,pitch:0,roll:0,m:I,gm:I,pv:0,bp:0,br:0,off:false};let camYaw=0;
const me={x:0,z:0,yaw:0,pitch:-.05,y:0,vy:0,bob:0,in:false};
{const f=[Math.sin(car.yaw),Math.cos(car.yaw)],r=[-f[1],f[0]];me.x=car.x-f[0]*6+r[0]*1.6;me.z=car.z-f[1]*6+r[1]*1.6;me.yaw=car.yaw+.22;me.y=surface(me.x,me.z)}
let third=false,lights=false,carLook=[0,-.06],lastLook=0,msg='',msgT=0;const keys={};
function collide(o,rad){let hit=false;const a=Math.floor(o.x/8),b=Math.floor(o.z/8);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const[x,z,r]of solids.get((a+i)+','+(b+j))||[]){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz),m=r+rad;if(d<m&&d>1e-4){o.x=x+dx/d*m;o.z=z+dz/d*m;hit=true}}const R=Math.hypot(o.x,o.z);if(R>205){o.x*=205/R;o.z*=205/R;hit=true}return hit}
function toggleCar(){if(me.in){if(Math.abs(car.v)>2){say('خفّف السرعة حتى تنزل');return}me.in=false;const s=Math.sin(car.yaw),c=Math.cos(car.yaw);me.x=car.x+c*1.7;me.z=car.z-s*1.7;me.yaw=car.yaw;me.y=surface(me.x,me.z)}else if(Math.hypot(me.x-car.x,me.z-car.z)<3.8){me.in=true;carLook=[0,-.06];startAudio()}else say('اقترب من السيارة')}
function say(s){msg=s;msgT=2}
function press(code){keys[code]=true;if(code=='KeyE'||code=='KeyF'){const a=actNear();if(a)a.fn();else toggleCar()}if(code=='KeyC')third=!third;if(code=='KeyL')lights=!lights;if(code=='KeyT')setMood(mi+1);if(code=='KeyR'){const r=road.reduce((b,p,i)=>(p.x-car.x)**2+(p.z-car.z)**2<b[0]?[(p.x-car.x)**2+(p.z-car.z)**2,i]:b,[1e9,0])[1],p=road[r];car.x=p.x-p.tz*2.4;car.z=p.z+p.tx*2.4;car.yaw=Math.atan2(p.tx,p.tz);car.v=0}}
addEventListener('keydown',e=>{if(!e.repeat)press(e.code);if(e.code=='Space')e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function look(dx,dy){if(me.in){carLook[0]=clamp(carLook[0]-dx,third?-PI:-2.3,third?PI:2.3);carLook[1]=clamp(carLook[1]-dy,-.7,.6);lastLook=performance.now()}else{me.yaw-=dx;me.pitch=clamp(me.pitch-dy,-1.3,1.3)}}
let drag=null;addEventListener('mousemove',e=>{if(document.pointerLockElement==cv)look(e.movementX*.0023,e.movementY*.0023);else if(drag&&e.buttons)look((e.clientX-drag[0])*.005,(e.clientY-drag[1])*.005),drag=[e.clientX,e.clientY]});
cv.addEventListener('mousedown',e=>{drag=[e.clientX,e.clientY];if(!document.body.classList.contains('touch'))try{const p=cv.requestPointerLock();p&&p.catch(()=>{})}catch(_){}});
let tl=null;cv.addEventListener('touchstart',e=>{const t=e.changedTouches[0];tl={id:t.identifier,x:t.clientX,y:t.clientY}},{passive:true});cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(tl&&t.identifier==tl.id){look((t.clientX-tl.x)*.006,(t.clientY-tl.y)*.006);tl.x=t.clientX;tl.y=t.clientY}},{passive:true});
if('ontouchstart'in window)document.body.classList.add('touch');
addEventListener('contextmenu',e=>e.preventDefault());
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');vib(k=='KeyW'||k=='KeyS'?0:12);press(k)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{keys[k]=false;b.classList.remove('on')})}
/* المقود الفعلي */
const wheelEl=$('wheel'),wc=$('wc');let wAng=0,wTouch=null,wLast=0,wShown=9;const WMAX=2.4;
(()=>{const g=wc.getContext('2d'),c=180;
 const rg=g.createRadialGradient(c,c,126,c,c,166);rg.addColorStop(0,'#17171a');rg.addColorStop(.55,'#303136');rg.addColorStop(1,'#0c0c0d');
 g.shadowColor='#000b';g.shadowBlur=14;g.shadowOffsetY=5;g.lineWidth=34;g.strokeStyle=rg;g.beginPath();g.arc(c,c,146,0,TAU);g.stroke();g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;
 g.lineWidth=3;g.strokeStyle='#ffffff26';g.beginPath();g.arc(c,c,157,PI*1.08,PI*1.92);g.stroke();
 g.setLineDash([7,6]);g.lineWidth=1.6;g.strokeStyle='#9a9a9a';g.beginPath();g.arc(c,c,146,0,TAU);g.stroke();g.setLineDash([]);
 g.lineCap='round';for(const a of[PI,0,PI/2]){g.strokeStyle='#26272b';g.lineWidth=28;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*124,c+Math.sin(a)*124);g.stroke();g.strokeStyle='#ffffff16';g.lineWidth=5;g.beginPath();g.moveTo(c,c-6);g.lineTo(c+Math.cos(a)*124,c-6+Math.sin(a)*124);g.stroke()}
 g.lineCap='butt';g.strokeStyle='#f0c46a';g.lineWidth=36;g.beginPath();g.arc(c,c,146,-PI/2-.065,-PI/2+.065);g.stroke();
 const hg=g.createRadialGradient(c-10,c-12,4,c,c,48);hg.addColorStop(0,'#55565c');hg.addColorStop(1,'#1a1b1e');g.fillStyle=hg;g.beginPath();g.arc(c,c,46,0,TAU);g.fill();g.strokeStyle='#8a8a90';g.lineWidth=2;g.stroke();
 g.fillStyle='#d8d8dc';g.font='bold 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('◆',c,c+1)})();
wheelEl.addEventListener('pointerdown',e=>{e.preventDefault();try{wheelEl.setPointerCapture(e.pointerId)}catch(_){}const r=wheelEl.getBoundingClientRect();wTouch={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2};wLast=Math.atan2(e.clientY-wTouch.cy,e.clientX-wTouch.cx);vib(8)});
wheelEl.addEventListener('pointermove',e=>{if(!wTouch||e.pointerId!=wTouch.id)return;const a=Math.atan2(e.clientY-wTouch.cy,e.clientX-wTouch.cx);let d=a-wLast;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;wLast=a;wAng=clamp(wAng+d,-WMAX,WMAX)});
for(const n of['pointerup','pointercancel','lostpointercapture'])wheelEl.addEventListener(n,e=>{if(wTouch&&e.pointerId==wTouch.id)wTouch=null});
/* عصا المشي */
const stickEl=$('stick'),knob=$('knob');let stx=0,sty=0,sId=null;
function moveStick(e){const r=stickEl.getBoundingClientRect();let dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stx=Math.abs(dx)<.12?0:dx;sty=Math.abs(dy)<.12?0:dy;knob.style.transform='translate('+dx*50+'px,'+dy*50+'px)'}
stickEl.addEventListener('pointerdown',e=>{e.preventDefault();try{stickEl.setPointerCapture(e.pointerId)}catch(_){}sId=e.pointerId;moveStick(e)});
stickEl.addEventListener('pointermove',e=>{if(e.pointerId===sId)moveStick(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])stickEl.addEventListener(n,e=>{if(e.pointerId===sId){sId=null;stx=sty=0;knob.style.transform=''}});
/* ملء الشاشة + أفقي + إبقاء الشاشة مضاءة */
let wl=null,playing=false,modeShown=-1;
async function enterFull(){const d=document.documentElement;try{if(!document.fullscreenElement&&d.requestFullscreen)await d.requestFullscreen({navigationUI:'hide'})}catch(e){}try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}}
const barEls={};for(const b of document.querySelectorAll('#bar [data-k]'))barEls[b.dataset.k]=b;
const wxUse=barEls.KeyT?barEls.KeyT.querySelector('use'):null;let wxShown='';
function syncBar(){const st={KeyC:third,KeyL:lights,KeyE:me.in};for(const k in st)if(barEls[k])barEls[k].classList.toggle('act',!!st[k]);const w=M0.rain>0?'rain':M0.night>0?'moon':'sun';if(w!==wxShown&&wxUse){wxShown=w;wxUse.setAttribute('href','#i-'+w)}}
const fsUse=$('fs').querySelector('use');document.addEventListener('fullscreenchange',()=>fsUse.setAttribute('href',document.fullscreenElement?'#i-fsx':'#i-fs'));
$('fs').addEventListener('pointerdown',e=>{e.preventDefault();if(document.fullscreenElement)document.exitFullscreen();else enterFull()});
$('pause').addEventListener('pointerdown',e=>{e.preventDefault();playing=false;for(const k in keys)keys[k]=false;wTouch=null;stx=sty=0;document.body.classList.remove('play');$('menu').style.display='flex';$('go').textContent='متابعة';try{document.exitPointerLock&&document.exitPointerLock()}catch(_){}});
addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&playing&&navigator.wakeLock)navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{})});
/* الصوت */
let au=null;function startAudio(){if(au){au.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),g=c.createGain(),f=c.createBiquadFilter(),o=c.createOscillator(),o2=c.createOscillator();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=400;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(c.destination);o.start();o2.start();
 const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l}const n=c.createBufferSource(),ng=c.createGain();n.buffer=b;n.loop=true;ng.gain.value=.12;n.connect(ng).connect(c.destination);n.start();
 const wb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),wd=wb.getChannelData(0);for(let i=0;i<wd.length;i++)wd[i]=Math.random()*2-1;const rn=c.createBufferSource(),rf=c.createBiquadFilter(),rg_=c.createGain();rn.buffer=wb;rn.loop=true;rf.type='highpass';rf.frequency.value=1400;rg_.gain.value=0;rn.connect(rf).connect(rg_).connect(c.destination);rn.start();
 const tf=c.createBiquadFilter(),tg=c.createGain();tf.type='bandpass';tf.frequency.value=700;tf.Q.value=.8;tg.gain.value=0;rn.connect(tf).connect(tg).connect(c.destination);
 setInterval(()=>{rg_.gain.setTargetAtTime(M0.rain?.07:0,c.currentTime,.4);if(c.state=='running'&&M0.night){const t=c.currentTime,q=c.createOscillator(),v=c.createGain();q.frequency.value=4300;v.gain.value=0;q.connect(v).connect(c.destination);for(let i=0;i<5;i++){v.gain.setValueAtTime(.012,t+i*.06);v.gain.setValueAtTime(0,t+i*.06+.03)}q.start(t);q.stop(t+.35)}},600);
 setInterval(()=>{if(c.state!='running'||M0.night||M0.rain||Math.random()>.45)return;const t=c.currentTime,q=c.createOscillator(),v=c.createGain(),base=2400+Math.random()*1800;v.gain.value=0;q.connect(v).connect(c.destination);for(let i=0;i<3;i++){const s=t+i*.13;q.frequency.setValueAtTime(base,s);q.frequency.exponentialRampToValueAtTime(base*1.35,s+.08);v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(.025,s+.02);v.gain.linearRampToValueAtTime(0,s+.1)}q.start(t);q.stop(t+.5)},900);au={c,g,f,o,o2,ng,tf,tg}}
function thump(v){if(!au||au.c.state!='running')return;const c=au.c,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(35,t+.25);g.gain.setValueAtTime(Math.min(.35,.05+v*.012),t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.35)}
$('go').onclick=()=>{grace=2.5;$('menu').style.display='none';document.body.classList.add('play');playing=true;startAudio();enterFull();if(!document.body.classList.contains('touch'))try{const p=cv.requestPointerLock();p&&p.catch(()=>{})}catch(_){}};

let rpm=.8,Fa=0,Ba=0;
function update(dt){
 const F=(keys.KeyW||keys.ArrowUp?1:0),B=(keys.KeyS||keys.ArrowDown?1:0),Lf=(keys.KeyA||keys.ArrowLeft?1:0),Rt=(keys.KeyD||keys.ArrowRight?1:0);
 if(!wTouch&&wAng)wAng=Math.abs(wAng)<.003?0:wAng*Math.exp(-dt*6);
 const ax=clamp(Lf-Rt-Math.sign(wAng)*Math.pow(Math.abs(wAng)/WMAX,1.1),-1,1);
 Fa=lerp(Fa,F,1-Math.exp(-dt*5));if(me.in){if(fuel>0)fuel=Math.max(0,fuel-(.03+Fa*.12+Math.abs(car.v)*.0015)*dt);if(fuel<=0&&!noFuel){noFuel=1;say('نفد البنزين! اقصد محطة الوقود ⛽')}if(fuel>0)noFuel=0}Ba=lerp(Ba,B,1-Math.exp(-dt*8));
 if(me.in){const off=nearRoad(car.x,car.z).d>5.2;car.off=off;
  if(Fa>.02&&fuel>0)car.v+=(car.v<0?14:7.5*(1+.22*up.eng)*(1-Math.max(car.v,0)/(45+4*up.eng)))*Fa*dt;if(Ba>.02)car.v-=(car.v>0?14*(1+.2*up.tire):4)*Ba*dt;
  if(keys.Space)car.v-=Math.sign(car.v)*Math.min(Math.abs(car.v),18*dt);
  car.v-=car.v*(off?.5:.08)*dt+(F||B?0:Math.sign(car.v)*Math.min(Math.abs(car.v),.8*dt));car.v=clamp(car.v,-8,42+4*up.eng);
  car.steer=lerp(car.steer,ax*.55/(1+Math.abs(car.v)*.055/(1+.2*up.tire)),1-Math.exp(-dt*(wTouch?14:5)));car.yaw+=car.v/2.9*Math.tan(car.steer)*dt}
 else{car.v*=Math.exp(-dt*3);car.steer*=Math.exp(-dt*3)}
 car.x+=Math.sin(car.yaw)*car.v*dt;car.z+=Math.cos(car.yaw)*car.v*dt;car.spin+=car.v*dt/.37;
 const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
 for(const o of[1.55,-1.55]){const p={x:car.x+s*o,z:car.z+c*o},x=p.x,z=p.z;if(collide(p,.95)){car.x+=p.x-x;car.z+=p.z-z;if(Math.abs(car.v)>5){thump(Math.abs(car.v));vib(40)}car.v*=Math.abs(car.v)>6?-.2:.6}}
 const hf=surface(car.x+s*1.4,car.z+c*1.4),hb=surface(car.x-s*1.4,car.z-c*1.4),hl=surface(car.x+c*.85,car.z-s*.85),hr=surface(car.x-c*.85,car.z+s*.85);
 car.y=(hf+hb+hl+hr)/4;car.pitch=Math.atan2(hf-hb,2.8);car.roll=Math.atan2(hl-hr,1.7);
 {const accl=(car.v-car.pv)/Math.max(dt,1e-4);car.pv=car.v;
  car.bp=lerp(car.bp,clamp(-accl*.0045,-.05,.05)+(car.off?Math.sin(time*29)*.006*Math.min(Math.abs(car.v)/18,1):0),1-Math.exp(-dt*7));
  car.br=lerp(car.br,clamp(car.v*car.v*Math.tan(car.steer)/2.9*.0016,-.07,.07),1-Math.exp(-dt*6))}
 car.gm=mul(mul(mul(trans(car.x,car.y,car.z),ry(car.yaw)),rx(-car.pitch)),rz(car.roll));
 car.m=mul(mul(mul(trans(car.x,car.y,car.z),ry(car.yaw)),rx(-car.pitch+car.bp)),rz(car.roll+car.br));
 if(!me.in){let mx=(Lf-Rt)-stx,mz=F-B-sty;const l=Math.hypot(mx,mz);if(l){const sp=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(stx,sty)>.92?7:3.2)*dt*Math.min(l,1)/l,sy=Math.sin(me.yaw),cy=Math.cos(me.yaw);me.x+=(sy*mz+cy*mx)*sp;me.z+=(cy*mz-sy*mx)*sp;me.bob+=sp*l*2.3}
  collide(me,.35);for(const o of[1.3,0,-1.3]){const x=car.x+s*o,z=car.z+c*o,dx=me.x-x,dz=me.z-z,d=Math.hypot(dx,dz);if(d<1.25&&d>.01){me.x=x+dx/d*1.25;me.z=z+dz/d*1.25}}
  const g=Math.max(floorY(me.x,me.z),siteFloor(me.x,me.z));if(keys.Space&&me.y<=g+.02)me.vy=4.2;me.vy-=12*dt;me.y+=me.vy*dt;if(me.y<g){me.y=g;me.vy=0}}
 else{me.x=car.x;me.z=car.z;if(!third&&performance.now()-lastLook>2500&&Math.abs(car.v)>3){carLook[0]*=Math.exp(-dt*2);carLook[1]=lerp(carLook[1],-.06,1-Math.exp(-dt*2))}}
 const sp=Math.abs(car.v)*3.6,gear=Math.min(5,(sp/32|0)+1);rpm=lerp(rpm,me.in?.9+(sp-(gear-1)*32)/32*3.6+(gear>1?1:0)+F*.5:0,1-Math.exp(-dt*6));
 if(au){const t=au.c.currentTime,hz=28+rpm*19;au.o.frequency.setTargetAtTime(hz,t,.05);au.o2.frequency.setTargetAtTime(hz*.5,t,.05);au.f.frequency.setTargetAtTime(200+rpm*130,t,.05);au.g.gain.setTargetAtTime(me.in?.035+F*.025:0,t,.15);au.ng.gain.setTargetAtTime(.12+(me.in?Math.min(sp/120,1)*.45:0),t,.25);au.tf.frequency.setTargetAtTime(450+sp*9,t,.1);au.tg.gain.setTargetAtTime(me.in?Math.min(sp/90,1)*(car.off?.07:.035):0,t,.1)}}
