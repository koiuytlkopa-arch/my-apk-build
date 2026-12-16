"use strict";
/* ───── الأجواء ───── */
const MOODS=[
 {n:'صباح ضبابي',sun:[.8,.3,.3],zen:[.33,.5,.72],hor:[.86,.82,.76],glow:[1.2,.8,.45],sunc:[2.9,2.1,1.25],ambS:[.44,.5,.62],ambG:[.22,.2,.15],imp:[1.05,.96,.82],fog:.0105,mist:.014,night:0,rain:0,cloud:.55},
 {n:'نهار صافي',sun:[.55,.62,.36],zen:[.16,.38,.74],hor:[.72,.82,.9],glow:[1,.75,.45],sunc:[2.8,2.45,1.9],ambS:[.46,.56,.72],ambG:[.24,.22,.15],imp:[1,1,1],fog:.0055,mist:.005,night:0,rain:0,cloud:.52},
 {n:'غروب',sun:[.85,.16,.25],zen:[.13,.17,.4],hor:[.98,.48,.22],glow:[1.6,.62,.18],sunc:[3.4,1.5,.55],ambS:[.34,.3,.46],ambG:[.2,.13,.09],imp:[1.05,.62,.42],fog:.0068,mist:.009,night:0,rain:0,cloud:.46},
 {n:'ليل مقمر',sun:[-.4,.62,-.5],zen:[.004,.008,.028],hor:[.028,.045,.085],glow:[.35,.42,.6],sunc:[.16,.22,.38],ambS:[.038,.055,.11],ambG:[.015,.018,.022],imp:[.07,.1,.2],fog:.0085,mist:.01,night:1,rain:0,cloud:.6},
 {n:'مطر',sun:[.3,.8,.2],zen:[.2,.24,.29],hor:[.46,.5,.54],glow:[0,0,0],sunc:[.45,.48,.52],ambS:[.5,.55,.62],ambG:[.2,.2,.17],imp:[.6,.68,.72],fog:.0115,mist:.01,night:0,rain:1,cloud:.18}];
let mi=0,M0=MOODS[0];
function env(p){const u=p.u,m=M0;const v=(k,a)=>u[k]&&gl.uniform3fv(u[k],a),f=(k,a)=>u[k]&&gl.uniform1f(u[k],a);v('SUN',norm(m.sun));v('uZen',m.zen);v('uHor',m.hor);v('uGlow',m.glow);v('uSunC',m.sunc);v('uAmbS',m.ambS);v('uAmbG',m.ambG);v('uImp',m.imp);f('uFog',m.fog);f('uNight',m.night);f('uWet',m.rain);f('uCloud',m.cloud);f('uMist',m.mist)}
function setMood(i){mi=(i+MOODS.length)%MOODS.length;M0=MOODS[mi];lights=M0.night>0||M0.rain>0;say(M0.n);shadowSM=null}
/* جسيمات: مطر، أوراق متساقطة، يراعات */
const parts_=prog(`#version 300 es
uniform mat4 uVP;uniform vec3 uEye;uniform float uTime,uType,uScale;out float vS;
float h(float n){return fract(sin(n*91.345)*47453.21);}
void main(){float id=float(uType==0.?gl_VertexID/2:gl_VertexID);float R=uType==0.?18.:uType==1.?26.:30.;float H=uType==0.?14.:uType==1.?10.:2.6;vec3 p=vec3(h(id),h(id+7.3),h(id+13.1))*vec3(2.*R,H,2.*R);
if(uType==0.){p.y-=uTime*13.;}else if(uType==1.){p.y-=uTime*(.5+h(id+2.)*.5);p.x+=sin(uTime*1.3+id)*.8+uTime*.6;p.z+=cos(uTime+id*2.)*.6;}else{p.x+=sin(uTime*.4+id*3.)*1.5;p.z+=cos(uTime*.33+id*5.)*1.5;p.y+=sin(uTime*.9+id)*.4;}
p.xz=mod(p.xz-uEye.xz+R,2.*R)-R+uEye.xz;p.y=mod(p.y,H)+uEye.y-(uType==0.?6.:uType==1.?3.:1.6);
if(uType==0.&&gl_VertexID%2==1)p+=vec3(.05,.55,.02);vS=h(id+4.);gl_Position=uVP*vec4(p,1);gl_PointSize=clamp((uType==1.?.11:.09)*uScale/gl_Position.w,1.,14.);}`,`#version 300 es
precision highp float;uniform float uType,uTime;in float vS;out vec4 o;
void main(){if(uType==0.){o=vec4(.72,.78,.86,.28);return;}vec2 q=gl_PointCoord-.5;if(uType==1.){float a=uTime*2.+vS*6.;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;if(length(q*vec2(1.,2.3))>.5)discard;o=vec4(mix(vec3(.45,.5,.12),vec3(.75,.42,.08),vS),1);return;}float g=max(0.,1.-length(q)*2.);float b=smoothstep(.2,1.,sin(uTime*2.5+vS*40.));o=vec4(vec3(.85,1.,.35),g*b);}`);
function particles(eye){const u=parts_.u;gl.useProgram(parts_.p);gl.bindVertexArray(null);gl.uniformMatrix4fv(u.uVP,false,curVP);gl.uniform3fv(u.uEye,eye);gl.uniform1f(u.uTime,time%600);gl.uniform1f(u.uScale,HH);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const k=[.4,.7,1][Q];
 if(M0.rain){if(!me.in||third){gl.uniform1f(u.uType,0);gl.drawArrays(gl.LINES,0,2*(3000*k|0))}else{gl.uniform1f(u.uType,0);gl.drawArrays(gl.LINES,0,2*(1400*k|0))}}
 else if(M0.night){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform1f(u.uType,2);gl.drawArrays(gl.POINTS,0,220*k|0)}
 else{gl.uniform1f(u.uType,1);gl.drawArrays(gl.POINTS,0,260*k|0)}
 gl.depthMask(true);gl.disable(gl.BLEND)}

/* غبار ودخان إطارات ورذاذ مطر وعادم ودخان مداخن */
const FXN=[160,300,460][Q],FXD=new Float32Array(FXN*8),FXS=new Float32Array(FXN*8),fxB=gl.createBuffer(),fxE={d:0,s:0,e:0,w:0};let fxI=0;
const fxP=prog(`#version 300 es
layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform mat4 uVP;uniform float uScale;out vec4 vC;
void main(){gl_Position=uVP*vec4(aP.xyz,1);gl_PointSize=clamp(aP.w*uScale/max(gl_Position.w,.2),1.,150.);vC=aC;}`,`#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vC.a;if(a<.004)discard;o=vec4(vC.rgb,a);}`);
const fxVAO=gl.createVertexArray();gl.bindVertexArray(fxVAO);gl.bindBuffer(gl.ARRAY_BUFFER,fxB);gl.bufferData(gl.ARRAY_BUFFER,FXD.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);
const fxTint=c=>{const m=M0,q=i=>Math.min(1,Math.pow(Math.min(1,c[i]*(m.ambS[i]*.9+m.sunc[i]*.16)),1/2.2));return[q(0),q(1),q(2)]};
function fxSpawn(x,y,z,vx,vy,vz,s,gr,life,col,a,drag){const p=fxI*8,t=fxTint(col);fxI=(fxI+1)%FXN;FXD[p]=x;FXD[p+1]=y;FXD[p+2]=z;FXD[p+3]=s;FXD[p+4]=t[0];FXD[p+5]=t[1];FXD[p+6]=t[2];FXD[p+7]=a;FXS[p]=vx;FXS[p+1]=vy;FXS[p+2]=vz;FXS[p+3]=0;FXS[p+4]=life;FXS[p+5]=gr;FXS[p+6]=a;FXS[p+7]=drag}
function fx(dt,eye){const sp=Math.abs(car.v),ys=Math.sin(car.yaw),yc=Math.cos(car.yaw),R=Math.random;
 if(sp>2){
  if(car.off){fxE.d+=dt*Math.min(sp,30)*1.5;while(fxE.d>1){fxE.d--;const w=tp(car.gm,[R()<.5?.83:-.83,.12,-1.4]);fxSpawn(w[0],w[1],w[2],-ys*sp*.12+(R()-.5)*1.4,.5+R()*.9,-yc*sp*.12+(R()-.5)*1.4,.45,1.1,1.1+R()*.8,[.5,.4,.28],.5,.8)}}
  else if(M0.rain&&sp>5){fxE.w+=dt*sp*1.4;while(fxE.w>1){fxE.w--;const w=tp(car.gm,[R()<.5?.83:-.83,.12,-1.4]);fxSpawn(w[0],w[1],w[2],(R()-.5)*1.2,.6+R()*.6,(R()-.5)*1.2,.5,1.6,.7,[.75,.78,.82],.22,1.5)}}
  if((keys.Space&&sp>9)||(Ba>.85&&sp>16)){fxE.s+=dt*34;while(fxE.s>1){fxE.s--;const w=tp(car.gm,[R()<.5?.83:-.83,.12,-1.4]);fxSpawn(w[0],w[1],w[2],(R()-.5)*.8,.6+R()*.5,(R()-.5)*.8,.6,2.2,1.3,[.8,.8,.8],.4,.9)}}}
 if(me.in){fxE.e+=dt*(5+Fa*12);while(fxE.e>1){fxE.e--;const e=tp(car.gm,[-.5,.36,-2.38]);fxSpawn(e[0],e[1],e[2],-ys*(.8+sp*.15)+(R()-.5)*.3,.25+R()*.2,-yc*(.8+sp*.15)+(R()-.5)*.3,.12,.5,.9,[.75,.75,.78],.12+Fa*.12,1.2)}}
 for(const c of CABINS){if(!c.ch||Math.hypot(c.ch[0]-eye[0],c.ch[2]-eye[2])>90)continue;c.sm=(c.sm||0)+dt*(Q==0?1.6:2.6);while(c.sm>1){c.sm--;fxSpawn(c.ch[0]+(R()-.5)*.2,c.ch[1],c.ch[2]+(R()-.5)*.2,.5+R()*.3,1.1+R()*.4,.2+R()*.2,.35,.55,5.5,[.62,.6,.58],.35,.35)}}
 for(let i=0;i<FXN;i++){const p=i*8;if(FXS[p+4]<=0){FXD[p+7]=0;continue}const age=FXS[p+3]+dt,life=FXS[p+4];if(age>=life){FXS[p+4]=0;FXD[p+7]=0;continue}FXS[p+3]=age;const k=Math.exp(-FXS[p+7]*dt);FXS[p]*=k;FXS[p+1]*=k;FXS[p+2]*=k;FXD[p]+=FXS[p]*dt;FXD[p+1]+=FXS[p+1]*dt;FXD[p+2]+=FXS[p+2]*dt;FXD[p+3]+=FXS[p+5]*dt;const t=age/life;FXD[p+7]=FXS[p+6]*Math.min(1,t*6)*(1-t)}
 gl.useProgram(fxP.p);gl.bindVertexArray(fxVAO);gl.bindBuffer(gl.ARRAY_BUFFER,fxB);gl.bufferSubData(gl.ARRAY_BUFFER,0,FXD);gl.uniformMatrix4fv(fxP.u.uVP,false,curVP);gl.uniform1f(fxP.u.uScale,HH*.8);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,FXN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
