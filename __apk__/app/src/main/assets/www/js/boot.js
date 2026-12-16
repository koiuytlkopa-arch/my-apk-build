function fail(m){var sp=document.getElementById('splash');if(sp)sp.style.display='none';document.getElementById('menu').style.display='flex';document.getElementById('go').textContent='تعذّر التشغيل';document.getElementById('err').textContent='خطأ: '+m}
addEventListener('error',e=>fail(e.message));
(function(){const SP=document.getElementById('splash');let st=0,done=0,ok=0,t0=0;
function startGame(){window.loadGame&&window.loadGame()}
function snd(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),t=c.currentTime+.05,m=c.createGain();m.gain.value=.9;m.connect(c.destination);
 const o=(ty,f0,f1,t0,d,v)=>{const x=c.createOscillator(),g=c.createGain();x.type=ty;x.frequency.setValueAtTime(f0,t+t0);x.frequency.exponentialRampToValueAtTime(f1,t+t0+d);g.gain.setValueAtTime(.0001,t+t0);g.gain.exponentialRampToValueAtTime(v,t+t0+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+t0+d);x.connect(g);g.connect(m);x.start(t+t0);x.stop(t+t0+d+.05)};
 const nz=(f0,f1,t0,d,v)=>{const b=c.createBuffer(1,c.sampleRate*d|0,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t+t0);f.frequency.exponentialRampToValueAtTime(f1,t+t0+d);g.gain.setValueAtTime(.0001,t+t0);g.gain.exponentialRampToValueAtTime(v,t+t0+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+t0+d);s.connect(f);f.connect(g);g.connect(m);s.start(t+t0)};
 o('sawtooth',70,480,.1,1.5,.07);o('sine',55,220,.1,1.5,.25);nz(250,5000,.2,1.4,.5);
 o('sine',140,36,1.65,1.6,1);nz(1800,200,1.65,.5,.7);
 [[659,.14],[988,.1],[1319,.08],[1976,.05]].forEach(([f,v],i)=>o('sine',f,f*1.002,1.7+i*.09,2.3,v));o('triangle',330,330,2.2,1.6,.08)}
let cvI=document.getElementById('spCv'),ip=null,goSent=false;
(function(){
 const src=makeIntro.toString(),D=Math.min(window.devicePixelRatio||1,2);
 function fallback(){
  try{
   const it=makeIntro(cvI,innerWidth,innerHeight,D);let g=null;const i0=performance.now();
   const loop=n=>{if(!SP.isConnected)return;it.draw(g===null?-1:(n-g)/1000,(n-i0)/1000);requestAnimationFrame(loop)};requestAnimationFrame(loop);
   ip={go(){if(g===null)g=performance.now()},resize(w,h){it.resize(w,h)},stop(){}};
  }catch(e){}
 }
 try{
  if(!cvI.transferControlToOffscreen||typeof Worker=='undefined'||typeof OffscreenCanvas=='undefined')throw 0;
  const wsrc=src.replace(/^function makeIntro/,'function makeIntro')+`
let it=null,t0=null,i0=0,run=true;
const raf=self.requestAnimationFrame?f=>self.requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);
let sent=0;function loop(){if(!run)return;const n=performance.now();it.draw(t0===null?-1:(n-t0)/1000,(n-i0)/1000);if(!sent){sent=1;self.postMessage(1)}raf(loop)}
self.onmessage=e=>{const m=e.data;if(m.c){it=makeIntro(m.c,m.w,m.h,m.d);i0=performance.now();loop()}else if(m.go){if(t0===null)t0=performance.now()}else if(m.r){if(it)it.resize(m.w,m.h)}else if(m.stop){run=false;self.close()}};`;
  const wk=new Worker(URL.createObjectURL(new Blob([wsrc],{type:'text/javascript'})));
  let ready=false,sw=false;
  const toMain=()=>{if(sw||ready)return;sw=true;try{wk.terminate()}catch(_){}const c=document.createElement('canvas');c.id='spCv';SP.replaceChild(c,cvI);cvI=c;fallback();if(goSent&&ip)ip.go()};
  wk.onerror=toMain;wk.onmessage=()=>{ready=true};setTimeout(toMain,1500);
  const oc=cvI.transferControlToOffscreen();
  wk.postMessage({c:oc,w:innerWidth,h:innerHeight,d:D},[oc]);
  ip={go(){wk.postMessage({go:1})},resize(w,h){wk.postMessage({r:1,w,h})},stop(){try{wk.postMessage({stop:1});setTimeout(()=>wk.terminate(),200)}catch(_){}}};
 }catch(e){fallback()}
 addEventListener('resize',()=>{ip&&ip.resize(innerWidth,innerHeight)});
 SP.addEventListener('click',()=>{if(goSent)return;goSent=true;ip&&ip.go()},true);
})();
function land(){if(!('ontouchstart'in window))return;try{if(!document.fullscreenElement){const r=document.documentElement.requestFullscreen({navigationUI:'hide'});r&&r.then(()=>screen.orientation.lock('landscape')).catch(()=>{})}else if(innerHeight>innerWidth)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
addEventListener('click',land,true);
function hide(){if(SP.classList.contains('out'))return;SP.classList.add('out');setTimeout(()=>{SP.remove();ip&&ip.stop()},800)}
SP.addEventListener('click',()=>{if(st)return;st=1;t0=performance.now();SP.classList.add('go');
 land();
 try{snd()}catch(e){}
 setTimeout(startGame,3900);setTimeout(()=>{done=1},4300);
 const iv=setInterval(()=>{const g=document.getElementById('go');if(!SP.isConnected){clearInterval(iv);return}if(done&&g&&g.disabled===false){clearInterval(iv);hide()}else if(performance.now()-t0>40000){clearInterval(iv);hide()}},150)});
})();
