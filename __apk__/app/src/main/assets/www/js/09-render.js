"use strict";
/* ───── الرسم ───── */
let P=main,curVP;const shown={};function txt(i,v){if(shown[i]!==v)$(i).textContent=shown[i]=v}
function draw(m,model,mat){if(m.count===0)return;const u=P.u;gl.uniformMatrix4fv(u.uM,false,model);gl.uniform1f(u.uKind,mat.k||0);gl.uniform1f(u.uFade,mat.fade||0);gl.bindTexture(gl.TEXTURE_2D,mat.t||white);if(P==main){gl.uniform3fv(u.uTint,mat.c||[1,1,1]);gl.uniform1f(u.uEmit,mat.e||0);gl.uniform1f(u.uInside,mat.in||0);gl.uniform1f(u.uAlpha,mat.a||.2)}gl.bindVertexArray(m.vao);if(m.count)gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.count);else gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
const red={k:7,c:[.36,.012,.008]},matte={},chr={k:2},inn={in:1};
{const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,IW,IH);gl.useProgram(main.p);const U=main.u;gl.enable(gl.DEPTH_TEST);
 gl.uniform1i(U.uT,0);gl.uniform1i(U.uS,1);gl.uniform1i(U.uT2,2);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sTex);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tLitter);gl.activeTexture(gl.TEXTURE0);
 env(main);gl.uniform1f(U.uBake,1);gl.uniform1f(U.uLamp,0);gl.uniform1f(U.uTime,0);gl.uniformMatrix4fv(U.uSM,false,new Float32Array([0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1]));
 protos.forEach((pr,p)=>{const[w,h]=boxes[p],t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,IW,IH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.viewport(0,0,IW,IH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(U.uVP,false,new Float32Array([2/w,0,0,0,0,2/(h+.3),0,0,0,0,-.02,0,0,-(h-.3)/(h+.3),0,1]));gl.uniform3fv(U.uEye,[0,6,100]);gl.vertexAttrib4f(4,0,0,0,1);gl.vertexAttrib1f(5,0);draw(pr[0],I,mats.bark);draw(pr[1],I,p<3?mats.leaf:mats.pine);
  gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);farL[p].items[0].mat.t=t});
 gl.uniform1f(U.uBake,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function drawCar(){const C=car.m;draw(M.paint,C,red);draw(M.dark,C,matte);draw(M.chrome,C,chr);draw(M.inner,C,me.in&&!third?inn:matte);draw(M.lf,C,{e:lights?5:.3});draw(M.lr,C,{e:me.in&&(keys.KeyS||keys.Space)?4:lights?1.2:.15});draw(M.cl,C,{t:tDash,c:[.1,.1,.1],e:10});
 draw(M.sw,mul(C,mul(mul(trans(.38,1.0,.34),rx(.32)),rz(-car.steer*5))),me.in&&!third?inn:matte);
 for(const[x,z,f]of[[.83,1.45,1],[-.83,1.45,1],[.83,-1.42,0],[-.83,-1.42,0]]){const W=mul(car.gm,mul(mul(trans(x,.37,z),ry(f?car.steer:0)),rx(car.spin)));draw(M.tire,W,matte);draw(M.rim,W,chr)}}
const tAsphMat={t:tAsph,k:5},gMat={t:tGrass,k:4};
function world(ex,ez,fx,fz,cosH){for(const L of Object.values(nearL))if(L!==nearL.tuft&&L!==nearL.flower&&L!==nearL.fern)for(const it of L.items)draw(it.m,I,it.mat);
 for(const k of['fern','tuft','flower'])for(const it of nearL[k].items)draw(it.m,I,it.mat);
 for(const t of tiles){const dx=t.x-ex,dz=t.z-ez,d=Math.hypot(dx,dz);if(d>270||(d>50&&(dx*fx+dz*fz)/d<cosH-40/d))continue;draw(d<100?t.hi:t.lo,I,gMat)}
 draw(mRoad,I,tAsphMat);if(mRails.g.n){draw(mRails.g,I,mats.rail);draw(mRails.p,I,mats.rpost)}for(const L of farL)for(const it of L.items)draw(it.m,I,it.mat)}
const TIERS=[[1,1.15,1],[1,1,2],[.9,1,2],[.8,.85,2],[.75,.7,2],[.7,.6,3],[.6,.5,3],[.55,.4,0],[.45,.35,0]],NOSM=new Float32Array([0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1]);
let W=0,HH=0,tier=(()=>{try{const v=localStorage.getItem('forestT'+Q);if(v!==null&&+v>=0&&+v<=8)return+v}catch(e){}return 'ontouchstart'in window?(WEAK?6:4):(Q==2?3:2)})(),quality=1,fps=60,shadowSM=null,ema=16.7,grace=3,tq=0,bad=0,good=0,minT=0,ceilT=0,ft2=0,retry=45,lastUp=-99;
function applyTier(){quality=TIERS[tier][0];vf=TIERS[tier][1];mats.tuft.fade=mats.flower.fade=GD*vf;mats.fern.fade=FD*vf;cull.x=1e9;shadowSM=null}
const saveT=()=>{try{localStorage.setItem('forestT'+Q,tier)}catch(e){}};applyTier();
const mapC=$('map').getContext('2d');
const ROADP=new Path2D();road.forEach((p,i)=>i?ROADP.lineTo(p.x,p.z):ROADP.moveTo(p.x,p.z));ROADP.closePath();
function minimap(yaw){const g=mapC,k=.8;g.clearRect(0,0,260,260);g.save();g.translate(130,130);g.rotate(yaw-PI);g.scale(k*1.6,k*1.6);g.translate(-me.x,-me.z);g.strokeStyle='#ddd';g.lineWidth=7;g.stroke(ROADP);g.fillStyle='#f33';g.beginPath();g.arc(car.x,car.z,6,0,TAU);g.fill();g.restore();g.fillStyle='#ffd36b';g.beginPath();g.moveTo(130,116);g.lineTo(139,140);g.lineTo(121,140);g.fill()}
let last=0,time=0,frame=0,acc=0,fc=0;const BUDGET=[520000,900000,1500000][Q];addEventListener('resize',()=>{grace=2});document.addEventListener('visibilitychange',()=>{grace=2});
function loop(now){requestAnimationFrame(loop);const real=last?Math.min((now-last)/1000,.25):.016,dt=Math.min(real,.05);acc+=real;fc++;last=now;time+=dt;
 {ema+=(Math.min(real*1000,50)-ema)*.08;grace-=real;if((ft2+=real)>.5){ft2=0;fps=1000/ema}
  if(playing&&grace<=0&&(tq+=real)>=.6){tq=0;
   if(ema>21){good=0;if(++bad>=1||ema>26){bad=0;const n=Math.min(8,tier+(ema>50?3:ema>34?2:1));if(n!=tier){if(time-lastUp<12)retry=Math.min(300,retry*2);minT=n;ceilT=time;tier=n;applyTier();saveT()}tq=-.6;ema=17}}
   else if(ema<17.6){bad=0;if(time-ceilT>retry)minT=0;if(++good>=6&&tier>minT){good=0;tier--;lastUp=time;applyTier();saveT();tq=-.6;ema=17}}
   else{bad=0;good=0}}}
 if(playing)for(let left=dt;left>1e-4;left-=1/60)update(Math.min(left,1/60));
 const base=Math.min(devicePixelRatio||1,Math.sqrt(BUDGET/(innerWidth*innerHeight))),w=innerWidth*base*quality|0,h=innerHeight*base*quality|0;if(w!=W||h!=HH){W=cv.width=w;HH=cv.height=h}
 let eye,yaw,pitch,f,r,u;const dirOf=(y,p)=>[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)];
 if(me.in&&third){let d=car.yaw-camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d*(1-Math.exp(-dt*5))}else camYaw=car.yaw;
 if(me.in&&!third){const y=carLook[0],p=carLook[1],l=dirOf(y,p),m=car.m,rot=v=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];f=rot(l);u=rot(dirOf(y,p+PI/2));r=norm(cross(f,u));eye=tp(m,[.37,1.31,-.3]);eye[1]+=Math.sin(time*53)*Math.min(Math.abs(car.v)/30,1)*(car.off?.016:.004);yaw=car.yaw+y}
 else{if(me.in){yaw=camYaw+carLook[0];pitch=carLook[1]*.8-.14;f=dirOf(yaw,pitch);const cd=7.2+Math.min(Math.abs(car.v)/42,1)*2.2;eye=[car.x-f[0]*cd,car.y+1.3-f[1]*cd,car.z-f[2]*cd];eye[1]=Math.max(eye[1],surface(eye[0],eye[2])+.5)}else{yaw=me.yaw;pitch=me.pitch;f=dirOf(yaw,pitch);eye=[me.x,me.y+1.68+Math.sin(me.bob*2)*.035,me.z]}r=norm(cross(f,[0,1,0]));u=cross(r,f)}
 const asp=W/HH,fov=(asp<1?1.35:1.08)+(me.in?Math.min(Math.abs(car.v)/42,1)*.14:0);curVP=mul(persp(fov,asp,.07,700),view(eye,r,u,f));
 /* تمريرة الظل */
 const SUN=norm(M0.sun),R=42,fl=norm([f[0],0,f[2]]),sr=norm(cross([-SUN[0],-SUN[1],-SUN[2]],[0,1,0])),su=cross(sr,[-SUN[0],-SUN[1],-SUN[2]]),ctr=[eye[0]+fl[0]*24,eye[1]-1,eye[2]+fl[2]*24],tex_=R*2/SS,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],a=Math.round(dot(ctr,sr)/tex_)*tex_,b=Math.round(dot(ctr,su)/tex_)*tex_,cc=dot(ctr,SUN),sc=[0,1,2].map(k=>sr[k]*a+su[k]*b+SUN[k]*(cc+80));
 const SM=mul(new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-2/170,0,0,0,-1,1]),view(sc,sr,su,[-SUN[0],-SUN[1],-SUN[2]]));
 const th=Math.tan(fov/2),half=Math.atan(th*asp)+Math.abs(f[1])*.6;rebuild(eye[0],eye[2],fl[0],fl[2],half);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.vertexAttrib4f(4,0,0,0,1);gl.vertexAttrib1f(5,0);gl.activeTexture(gl.TEXTURE0);
 {const nt=M0.night||M0.rain;mats.cabwin.c=nt?[.9,.5,.18]:[.07,.09,.11];mats.cabwin.e=nt?.9:0}
 const se=TIERS[tier][2];if(!se)shadowSM=NOSM;if(se&&(!shadowSM||shadowSM===NOSM||se==1||frame%se==0)){shadowSM=SM;P=depth;gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,SS,SS);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(P.u.uVP,false,SM);gl.uniform1i(P.u.uT,0);gl.uniform1f(P.u.uTime,time);gl.uniform3fv(P.u.uEye,eye);
  for(const L of Object.values(shL))for(const it of L.items)draw(it.m,I,it.mat);drawCar();drawSites();if(mRails.g.n){draw(mRails.g,I,mats.rail);draw(mRails.p,I,mats.rpost)}}
 /* التمريرة الرئيسية */
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,HH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 P=main;gl.useProgram(P.p);env(P);const U=P.u;gl.uniform1f(U.uLite,tier>=3?1:0);gl.uniformMatrix4fv(U.uVP,false,curVP);gl.uniformMatrix4fv(U.uSM,false,shadowSM);gl.uniform3fv(U.uEye,eye);gl.uniform1f(U.uTime,time);gl.uniform1f(U.uLamp,lights?1:0);
 gl.uniform3fv(U.uHP,tp(car.m,[0,.75,2.4]));gl.uniform3fv(U.uHD,norm(sub(tp(car.m,[0,.45,8]),tp(car.m,[0,.75,2.4]))));
 drawCar();drawSites();world(eye[0],eye[2],fl[0],fl[2],Math.cos(Math.min(half+.3,PI)));
 /* السماء */
 gl.useProgram(sky.p);env(sky);gl.uniform1f(sky.u.uLite,tier>=3?1:0);gl.bindVertexArray(null);gl.depthFunc(gl.LEQUAL);gl.uniform3fv(sky.u.uF,f);gl.uniform3fv(sky.u.uR,r.map(v=>v*th*asp));gl.uniform3fv(sky.u.uU,u.map(v=>v*th));gl.uniform1f(sky.u.uTime,time);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 /* الزجاج */
 gl.useProgram(main.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);draw(M.glass,car.m,{k:3,a:me.in&&!third?.04:.3});drawSiteGlass();gl.depthMask(true);gl.disable(gl.BLEND);
 particles(eye);fx(dt,eye);
 /* الواجهة */
 if(Math.abs(wAng-wShown)>.002){wShown=wAng;wc.style.transform='rotate('+wAng+'rad)'}
 {const mode=playing?(me.in?1:2):0;if(mode!==modeShown){modeShown=mode;document.body.classList.toggle('incar',mode==1);document.body.classList.toggle('onfoot',mode==2);$('spl').textContent=mode==1?'يد':'قفز';$('spi').setAttribute('href',mode==1?'#i-brake':'#i-jump')}}
 frame++;if(frame%8==2)syncBar();if(frame%8==0){$('vig').style.opacity=me.in&&!third?.6:1;minimap(yaw)}if(frame%8==4&&me.in&&!third)drawDash(Math.abs(car.v)*3.6,rpm);
 msgT-=dt;const near=!me.in&&Math.hypot(me.x-car.x,me.z-car.z)<3.8;const ac=actNear();syncAct(ac||(near?RIDE:null));const tch=document.body.classList.contains('touch');txt('tip',msgT>0?msg:tch?'':ac?ac.label():near?'اضغط E لركوب السيارة':'');
 txt('spd',me.in&&third?(Math.abs(car.v)*3.6|0)+' km/h':'');$('dot').hidden=me.in;
 if(frame%8==1)txt('hud',(me.in?'قيادة':'مشي')+' · '+M0.n+' · ⛽ '+(fuel|0)+'/'+TK()+' · 💰 '+(cash|0)+' · '+Math.round(fps)+' fps · م'+tier);}
drawDash(0,0);requestAnimationFrame(loop);
{const mk=(box,names,cur,fn)=>names.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i==cur?'on':'';b.onclick=()=>{[...$(box).children].forEach((x,j)=>x.classList.toggle('on',j==i));fn(i)};$(box).appendChild(b)});
mk('mood',MOODS.map(m=>m.n),0,i=>{setMood(i);msgT=0});mk('ql',['سلس جداً','متوازن','فخم'],Q,i=>{if(i==Q)return;try{localStorage.setItem('forestQ',i);location.reload()}catch(e){}})}
$('go').disabled=false;$('go').textContent='ابدأ';$('err').textContent=isChrome?'':'للأداء الأفضل افتح اللعبة بمتصفح Google Chrome';
window.G={CABINS,setMood,stats:()=>({near:Object.values(nearL).reduce((a,L)=>a+L.items.reduce((b,i)=>b+i.m.n/3*L.n,0),0),far:farL.reduce((a,L)=>a+L.n,0)}),me,car,press,keys,go:()=>$('menu').style.display='none',look:(a,b)=>look(a,b)};
