"use strict";
/* ───── العالم: الأرض والطريق ───── */
const WS=1.75,HALF=420,N=481,STEP=HALF*2/(N-1),SEG=900;
const rawH=(x,z)=>(fbm(x/90+11,z/90+5)-.5)*16+(fbm(x/28,z/28)-.5)*2.2+sm(175*WS,HALF,Math.hypot(x,z))*22*WS;
const road=[];for(let i=0;i<SEG;i++){const a=i/SEG*TAU,r=WS*(125+26*Math.sin(2*a+.4)+15*Math.sin(3*a+2)+6*Math.sin(5*a));road.push({x:Math.cos(a)*r,z:Math.sin(a)*r})}
{let h=road.map(p=>rawH(p.x,p.z));for(let k=0;k<6;k++)h=h.map((_,i)=>{let s=0;for(let j=-9;j<=9;j++)s+=h[(i+j+SEG)%SEG];return s/19});road.forEach((p,i)=>{p.y=h[i];const q=road[(i+1)%SEG],m=road[(i+SEG-1)%SEG],dx=q.x-m.x,dz=q.z-m.z,l=Math.hypot(dx,dz);p.tx=dx/l;p.tz=dz/l})}
const rg=new Map();road.forEach((p,i)=>{const k=Math.floor(p.x/24)*4096+Math.floor(p.z/24);(rg.get(k)||rg.set(k,[]).get(k)).push(i)});
function nearRoad(x,z){let d=1e9,n=-1;const a=Math.floor(x/24),b=Math.floor(z/24);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=rg.get((a+i)*4096+b+j);if(l)for(let m=0;m<l.length;m++){const p=road[l[m]],q=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(q<d){d=q;n=l[m]}}}return{d:Math.sqrt(d),i:n}}
/* أكواخ خشبية على جانب الطريق */
const CAB={hx:3.1,hz:2.5,r:.19,rows:7};CAB.sp=CAB.r*1.86;CAB.yT=.35+CAB.rows*CAB.sp+.05;CAB.yR=CAB.yT+1.45;
const CABINS=[[70,1],[300,-1],[505,1],[740,-1]].map(([i,s])=>{const p=road[i],o=s*17;return{x:p.x-p.tz*o,z:p.z+p.tx*o,y:0,rot:Math.atan2(s*p.tz,-s*p.tx)}});
const SITES=[];
const nearCab=(x,z,r)=>{for(const c of CABINS)if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<r*r)return true;for(const c of SITES)if((x-c.x)**2+(z-c.z)**2<(c.r+r)**2)return true;return false};
const BI=420,BP=road[BI];
{const mk=(i,s,o,r,n)=>{const p=road[i];SITES.push({i,n,r,x:p.x-p.tz*s*o,z:p.z+p.tx*s*o,rot:Math.atan2(s*p.tz,-s*p.tx),y:p.y-.22,parts:[],gl:null})};mk(190,1,14,22,'station');mk(620,-1,30,66,'town');mk(840,1,24,36,'village');mk(360,1,22,32,'depot')}
const H=new Float32Array(N*N),RD=new Float32Array(N*N);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-HALF+i*STEP,z=-HALF+j*STEP,r=nearRoad(x,z);let h=rawH(x,z);if(r.i>=0)h=lerp(road[r.i].y-.22,h,sm(7,20,r.d));{const dx=x-BP.x,dz=z-BP.z,u=Math.abs(dx*BP.tx+dz*BP.tz),v=Math.abs(-dx*BP.tz+dz*BP.tx),k=(1-sm(3.5,10,u))*(1-sm(40,85,v));if(k>0)h=lerp(h,Math.min(h,BP.y-4.5),k)}H[j*N+i]=h;RD[j*N+i]=Math.min(r.d,99)}
for(const c of CABINS){c.y=ground(c.x,c.z)+.05;const ci=(c.x+HALF)/STEP,cj=(c.z+HALF)/STEP,n=Math.ceil(14/STEP);for(let j=Math.max(0,(cj-n)|0);j<=Math.min(N-1,cj+n+1);j++)for(let i=Math.max(0,(ci-n)|0);i<=Math.min(N-1,ci+n+1);i++){const d=Math.hypot(-HALF+i*STEP-c.x,-HALF+j*STEP-c.z),w=1-sm(6,13,d);if(w>0)H[j*N+i]=lerp(H[j*N+i],c.y-.05,w)}}
for(const s of SITES){const ci=(s.x+HALF)/STEP,cj=(s.z+HALF)/STEP,n=Math.ceil(s.r/STEP);for(let j=Math.max(0,(cj-n)|0);j<=Math.min(N-1,cj+n+1);j++)for(let i=Math.max(0,(ci-n)|0);i<=Math.min(N-1,ci+n+1);i++){const d=Math.hypot(-HALF+i*STEP-s.x,-HALF+j*STEP-s.z),w=1-sm(s.r*.5,s.r,d);if(w>0)H[j*N+i]=lerp(H[j*N+i],s.y,w)}}
function ground(x,z){const fx=clamp((x+HALF)/STEP,0,N-1.001),fz=clamp((z+HALF)/STEP,0,N-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=H[j*N+i],b=H[j*N+i+1],c=H[(j+1)*N+i],d=H[(j+1)*N+i+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
function surface(x,z){const r=nearRoad(x,z);if(r.i>=0&&r.d<5.3){const p=road[r.i],q=road[(r.i+1)%SEG],t=clamp(((x-p.x)*(q.x-p.x)+(z-p.z)*(q.z-p.z))/((q.x-p.x)**2+(q.z-p.z)**2),-1,1);return Math.max(ground(x,z),p.y+(q.y-p.y)*t+.02)}return ground(x,z)}
