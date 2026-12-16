"use strict";
/* ───── السيارة (نحت من مقاطع) ───── */
const curve=(pts,z)=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const t=(z-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return lerp(pts[i-1][1],pts[i][1],t)}return pts[pts.length-1][1]};
const cW=[[-2.3,.66],[-2.15,.86],[-1.6,.96],[-.6,.93],[.6,.93],[1.45,.96],[2.1,.85],[2.32,.6]],cT=[[-2.3,.86],[-2.2,1],[-1.45,1.04],[-.5,.98],[.75,.97],[1.5,.88],[2.15,.74],[2.32,.6]],cB=[[-2.3,.5],[-2.1,.32],[2.1,.3],[2.32,.42]];
const arch=z=>{let y=curve(cB,z);for(const c of[-1.42,1.45]){const d=Math.abs(z-c);if(d<.47)y=Math.max(y,.37+Math.sqrt(.47*.47-d*d))}return y};
const paint=new Geo(),dark=new Geo(),glass=new Geo(),chromeG=new Geo(),lampF=new Geo(),lampR=new Geo(),inner=new Geo();
const Z=u=>-2.3+u*4.62;
for(const s of[-1,1])paint.grid(150,8,(u,v)=>{const z=Z(u),w=curve(cW,z),b=arch(z),t=curve(cT,z),y=lerp(b,t,v),bulge=v<.75?lerp(.93,1,sm(0,.55,v)):lerp(1,.9,sm(.75,1,v));return{p:[s*w*bulge,y,z]}});
const topS=(u0,u1)=>paint.grid(40,12,(u,v)=>{const z=Z(lerp(u0,u1,u)),x=v*2-1,w=curve(cW,z)*.9;return{p:[x*w,curve(cT,z)+.07*(1-x*x),z]}});
topS(0,(-1.35+2.3)/4.62);topS((.82+2.3)/4.62,1);
for(const[z,s]of[[-2.3,-1],[2.32,1]]){const w=curve(cW,z)*.9,b=curve(cB,z),t=curve(cT,z);paint.quad([-w,b,z],[w,b,z],[w,t,z],[-w,t,z],[1,1,1],undefined,[0,0,s])}
dark.quad([-.75,.3,-2.1],[.75,.3,-2.1],[.75,.3,2.1],[-.75,.3,2.1],[.03,.03,.035]);
for(const c of[-1.42,1.45])dark.box(0,.55,c,1.2,.45,.8,[.02,.02,.02]);
/* المقصورة */
const roofY=1.54,roof=(x,z)=>[x,roofY+.06*(1-(x/.7)**2)-.03*((z+.3)/.7)**2,z];
paint.grid(12,12,(u,v)=>({p:roof((u-.5)*1.4,lerp(-.9,.22,v))}));
inner.grid(8,8,(u,v)=>{const p=roof((u-.5)*1.36,lerp(-.88,.2,v));return{p:[p[0],p[1]-.035,p[2]],n:[0,-1,0],c:[.16,.15,.14]}});
for(const s of[-1,1]){const A=[s*.83,.98,.82],A2=[s*.68,1.54,.22],C=[s*.84,1.02,-1.4],C2=[s*.68,1.53,-.9];paint.tube(A,A2,.04,.033,8);paint.tube(C,C2,.085,.055,8);paint.tube([s*.85,.98,-.35],[s*.69,1.55,-.35],.038,.035,8);paint.tube(A2,[s*.7,1.55,-.35],.035,.035,8);paint.tube([s*.7,1.55,-.35],C2,.035,.035,8);dark.tube(A,C,.025,.025,6,[.03,.03,.03]);
 glass.quad(A,[s*.85,1,-.35],[s*.69,1.53,-.35],A2);glass.quad([s*.85,1,-.35],C,C2,[s*.69,1.53,-.35]);
 /* مرآة جانبية ومقبض */paint.tube([s*1.02,1.06,.66],[s*1.02,1.06,.78],.07,.025,14);paint.tube([s*.95,1.06,.72],[s*1.09,1.06,.72],.045,.045,10);dark.box(s*.93,1.02,.73,.14,.04,.05,[.05,.05,.05]);dark.tube([s*1.02,1.06,.654],[s*1.02,1.06,.66],0,.062,14,[.22,.28,.34]);chromeG.box(s*.935,.86,-.15,.025,.035,.17,[.8,.8,.82]);chromeG.box(s*.935,.86,-.95,.025,.035,.17,[.8,.8,.82]);
 for(const z of[.55,-.4,-1.05])dark.box(s*(curve(cW,z)*.995),.68,z,.006,.55,.012,[.05,.05,.05]);dark.box(s*.91,.36,0,.06,.1,1.9,[.04,.04,.045]);
 lampF.box(s*.45,.66,2.31,.3,.11,.05,[1,.97,.85]);lampR.box(s*.55,.84,-2.3,.34,.11,.05,[.8,.04,.03]);dark.box(s*.45,.66,2.3,.35,.15,.04,[.03,.03,.03])}
glass.quad([-.82,.99,.81],[.82,.99,.81],[.68,1.53,.23],[-.68,1.53,.23]);glass.quad([.82,1.03,-1.39],[-.82,1.03,-1.39],[-.68,1.52,-.91],[.68,1.52,-.91]);
dark.box(0,.5,2.31,.75,.18,.04,[.02,.02,.02]);for(let y=.45;y<.58;y+=.04)chromeG.box(0,y,2.34,.7,.01,.01,[.6,.6,.62]);
dark.box(0,.42,2.28,1.4,.09,.1,[.04,.04,.04]);dark.box(0,.42,-2.27,1.5,.14,.1,[.04,.04,.04]);chromeG.box(0,.7,-2.315,.5,.13,.01,[.85,.85,.82]);chromeG.tube([-.5,.36,-2.15],[-.5,.36,-2.36],.05,.055,10,[.5,.5,.52]);
/* الداخل */
inner.box(0,.47,-.3,1.6,.04,2.1,[.06,.055,.05]);
for(const s of[-1,1]){inner.box(s*.86,.73,-.25,.04,.5,1.9,[.11,.09,.075]);inner.box(s*.8,.86,-.3,.1,.05,1.1,[.05,.045,.04]);
 inner.box(s*.38,.62,-.45,.52,.16,.55,[.2,.11,.06]);inner.box(s*.38,.98,-.76,.52,.68,.14,[.22,.12,.065]);inner.box(s*.38,1.39,-.79,.26,.17,.1,[.2,.11,.06])}
inner.box(0,.9,-1.2,1.55,.3,.4,[.18,.1,.055]);
inner.grid(24,8,(u,v)=>{const x=(u-.5)*1.7,a=v*PI*.9;return{p:[x,.9+Math.sin(a)*.11+(Math.abs(x-.38)<.24?Math.sin(a)*.03:0),.84-v*.36],c:[.06,.058,.056]}});
inner.box(0,.78,.55,1.66,.24,.12,[.09,.075,.065]);inner.box(0,.66,.25,.24,.22,.75,[.07,.065,.06]);chromeG.tube([0,.76,.2],[0,.93,.16],.012,.012,8,[.6,.6,.62]);chromeG.box(0,.94,.16,.05,.05,.05,[.7,.7,.72]);
for(const x of[-.6,-.12,.1,.68])chromeG.box(x,.86,.485,.13,.045,.01,[.35,.36,.38]);
inner.box(0,.87,.485,.14,.09,.008,[.05,.16,.22]);
inner.box(0,1.47,.27,.17,.05,.025,[.04,.04,.04]);chromeG.box(0,1.47,.255,.15,.036,.004,[.45,.55,.62]);inner.tube([0,1.48,.28],[0,1.53,.27],.008,.008,6,[.04,.04,.04]);
const wheelS=new Geo(),TR=.175;
wheelS.grid(40,10,(u,v)=>{const a=u*TAU,b=v*TAU,r=TR+.022*Math.cos(b);return{p:[Math.cos(a)*r,Math.sin(a)*r,.022*Math.sin(b)],n:[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],c:[.045,.04,.038]}});
for(const a of[0,PI,-PI/2])wheelS.tube([0,0,0],[Math.cos(a)*TR,Math.sin(a)*TR,0],.018,.014,8,[.06,.06,.06]);wheelS.tube([0,0,-.02],[0,0,.03],.05,.05,16,[.1,.1,.1]);wheelS.tube([0,0,-.02],[0,0,-.026],.022,0,16,[.16,.16,.17]);
const wheelT=new Geo(),wheelR=new Geo();
const prof=[[-.12,.25],[-.135,.31],[-.12,.355],[-.09,.37],[-.03,.37],[-.02,.357],[.02,.357],[.03,.37],[.09,.37],[.12,.355],[.135,.31],[.12,.25]];
wheelT.grid(36,prof.length-1,(u,v)=>{const a=u*TAU,[x,r]=prof[Math.round(v*(prof.length-1))],k=r>.36&&(Math.round(u*36)%2)?.02:.035;return{p:[x,Math.cos(a)*r,Math.sin(a)*r],c:[k,k,k]}});
for(const s of[-1,1]){wheelR.grid(30,1,(u,v)=>{const a=u*TAU,r=v?.25:.215;return{p:[s*(v?.125:.11),Math.cos(a)*r,Math.sin(a)*r],n:[s,0,0],c:[.75,.76,.78]}});wheelR.grid(30,1,(u,v)=>{const a=u*TAU,r=v*.215;return{p:[s*.05,Math.cos(a)*r,Math.sin(a)*r],n:[s,0,0],c:[.12,.12,.13]}});for(let k=0;k<7;k++){const a=k*TAU/7;for(const o of[-.09,.09])wheelR.tube([s*.11,0,0],[s*.108,Math.cos(a+o)*.23,Math.sin(a+o)*.23],.022,.016,6,[.8,.81,.84])}wheelR.tube([s*.08,0,0],[s*.135,0,0],.065,.05,14,[.6,.6,.62])}
const tDash=tex(512,200,g=>{},true),cluster=new Geo();cluster.quad([.54,.945,.475],[.22,.945,.475],[.22,1.065,.5],[.54,1.065,.5],[1,1,1],[[0,1],[1,1],[1,0],[0,0]],[0,.2,-1]);
function drawDash(sp,rpm){const g=tDash.g;g.fillStyle='#07090b';g.fillRect(0,0,512,200);const dial=(cx,val,max,label,num)=>{g.lineWidth=7;g.strokeStyle='#39434c';g.beginPath();g.arc(cx,105,82,PI*.75,PI*2.25);g.stroke();g.strokeStyle='#f0a83c';g.beginPath();g.arc(cx,105,82,PI*.75,PI*(.75+1.5*clamp(val/max,0,1)));g.stroke();const a=PI*(.75+1.5*clamp(val/max,0,1));g.strokeStyle='#ff4533';g.lineWidth=5;g.beginPath();g.moveTo(cx,105);g.lineTo(cx+Math.cos(a)*72,105+Math.sin(a)*72);g.stroke();g.fillStyle='#e8edf0';g.textAlign='center';g.font='bold 40px sans-serif';g.fillText(num,cx,160);g.font='18px sans-serif';g.fillText(label,cx,185)};dial(130,rpm,7,'x1000 rpm',rpm.toFixed(1));dial(382,sp,180,'km/h',sp|0);gl.bindTexture(gl.TEXTURE_2D,tDash);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tDash.c);}
gl.bindTexture(gl.TEXTURE_2D,tDash);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
const M={paint:paint.mesh(),dark:dark.mesh(),glass:glass.mesh(),chrome:chromeG.mesh(),lf:lampF.mesh(),lr:lampR.mesh(),inner:inner.mesh(),sw:wheelS.mesh(),tire:wheelT.mesh(),rim:wheelR.mesh(),cl:cluster.mesh()};
