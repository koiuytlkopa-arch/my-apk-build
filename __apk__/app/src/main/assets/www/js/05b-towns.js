"use strict";
/* ═══ BKOR · المدن والقرى والمباني الإجرائية — كل شيء مرسوم بالكود ═══ */
const RN=(()=>{let s=20261214;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})(),tr=(a,b)=>a+RN()*(b-a),pk=a=>a[(RN()*a.length)|0];
const DOORS=[],STAFF=[],PLACES={},SIGNS=[],SG_N=16,HOMES=[],POIS=[];
let GT=8,GDAY=1;
function signUV(txt,bg,fg){let k=SIGNS.findIndex(s=>s[0]==txt);if(k<0){k=SIGNS.length;SIGNS.push([txt,bg,fg])}const v0=k/SG_N,v1=(k+1)/SG_N;return[[0,v1],[1,v1],[1,v0],[0,0+v0]]}
const hoursOpen=a=>{const h=GT%24;return a[0]==a[1]||(a[0]<a[1]?h>=a[0]&&h<a[1]:h>=a[0]||h<a[1])};
/* ── خامات ── */
const HDseed=(n,f)=>{const sv=seed;seed=n;try{return f()}finally{seed=sv}};
const tPlas=HDseed(101,()=>tex(512,512,(g,w,h)=>{g.fillStyle='#d9d3c4';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(40,140),v=rnd(150,235)|0,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${v},${v-4},${v-14},.10)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 speck(g,w,h,16000,(x,y)=>{const v=rnd(150,248)|0;g.fillStyle=`rgba(${v},${v-3},${v-11},.35)`;g.fillRect(x,y,rnd(1,3),rnd(1,3))});
 speck(g,w,h,30,(x,y)=>{g.strokeStyle='rgba(60,50,40,.18)';g.lineWidth=rnd(.6,1.4);g.beginPath();g.moveTo(x,y);let cx=x,cy=y;for(let k=0;k<6;k++){cx+=rnd(-9,9);cy+=rnd(6,18);g.lineTo(cx,cy)}g.stroke()});
 speck(g,w,h,10,(x,y)=>{const gr=g.createLinearGradient(0,y,0,y+160);gr.addColorStop(0,'rgba(70,60,45,.12)');gr.addColorStop(1,'rgba(70,60,45,0)');g.fillStyle=gr;g.fillRect(x,y,rnd(4,14),160)})}));
const tBrk=HDseed(102,()=>tex(512,512,(g,w,h)=>{g.fillStyle='#a9a398';g.fillRect(0,0,w,h);
 speck(g,w,h,9000,(x,y)=>{const v=rnd(130,190)|0;g.fillStyle=`rgba(${v},${v-3},${v-9},.5)`;g.fillRect(x,y,2,2)});
 const RH=16,BW=32;for(let r=0;r<w/RH;r++)for(let c=-1;c<w/BW+1;c++){const x=c*BW+(r%2?BW/2:0),y=r*RH,v=(rnd()<.1?rnd(70,100):rnd(120,190))|0,hot=rnd(.85,1.1);
  const gr=g.createLinearGradient(0,y,0,y+RH);gr.addColorStop(0,`rgb(${v*1.05*hot|0},${v*.72|0},${v*.58|0})`);gr.addColorStop(1,`rgb(${v*.9*hot|0},${v*.6|0},${v*.48|0})`);g.fillStyle=gr;g.fillRect(x+2,y+2,BW-3,RH-3);
  for(let s=0;s<14;s++){g.fillStyle=`rgba(${rnd()<.5?'30,20,15':'255,230,200'},${rnd(.05,.18)})`;g.fillRect(x+2+rnd(0,BW-5),y+2+rnd(0,RH-5),rnd(1,3),rnd(1,2.5))}
  g.fillStyle='rgba(255,240,220,.18)';g.fillRect(x+2,y+2,BW-3,1.5);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+2,y+RH-3,BW-3,1.5)}}));
const tTile=HDseed(103,()=>tex(512,512,(g,w,h)=>{g.fillStyle='#4a2a20';g.fillRect(0,0,w,h);
 const TW=32,TH=32;for(let r=-1;r<h/TH+1;r++)for(let c=-1;c<w/TW+1;c++){const x=c*TW+(r%2?TW/2:0),y=r*TH,v=rnd(.78,1.12),R=190*v,G=100*v,B=70*v;
  const gh=g.createLinearGradient(x,0,x+TW,0);gh.addColorStop(0,`rgb(${R*.55|0},${G*.5|0},${B*.5|0})`);gh.addColorStop(.35,`rgb(${R|0},${G|0},${B|0})`);gh.addColorStop(.6,`rgb(${R*1.08|0},${G*1.05|0},${B*1.02|0})`);gh.addColorStop(1,`rgb(${R*.5|0},${G*.45|0},${B*.45|0})`);g.fillStyle=gh;g.fillRect(x+1,y,TW-2,TH+6);
  const gv=g.createLinearGradient(0,y+TH-8,0,y+TH+6);gv.addColorStop(0,'rgba(0,0,0,0)');gv.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gv;g.fillRect(x+1,y+TH-8,TW-2,14)}
 speck(g,w,h,500,(x,y)=>{g.fillStyle=`hsla(${rnd(70,110)},${rnd(25,45)}%,${rnd(22,38)}%,${rnd(.15,.4)})`;g.beginPath();g.arc(x,y,rnd(1,4),0,TAU);g.fill()});
 speck(g,w,h,12000,(x,y)=>{g.fillStyle=`rgba(0,0,0,${rnd(.04,.12)})`;g.fillRect(x,y,1.5,1.5)})}));
const tPave=HDseed(104,()=>tex(512,512,(g,w,h)=>{g.fillStyle='#55534f';g.fillRect(0,0,w,h);const S=64;
 for(let r=0;r<8;r++)for(let c=-1;c<8;c++){const v=rnd(135,200)|0,x=c*S+(r%2?S/2:0),y=r*S,hue=rnd(-6,6)|0,gr=g.createLinearGradient(x,y,x+S,y+S);gr.addColorStop(0,`rgb(${v+10},${v+6+hue},${v-2})`);gr.addColorStop(1,`rgb(${v-14},${v-16+hue},${v-24})`);g.fillStyle=gr;g.fillRect(x+3,y+3,S-6,S-6);
  g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+3,y+3,S-6,2);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+3,y+S-5,S-6,2)}
 speck(g,w,h,14000,(x,y)=>{const v=rnd(100,200)|0;g.fillStyle=`rgba(${v},${v},${v-6},.22)`;g.fillRect(x,y,1.5,1.5)});
 speck(g,w,h,160,(x,y)=>{g.fillStyle=`hsla(${rnd(80,105)},35%,${rnd(20,32)}%,.35)`;g.beginPath();g.arc(x,y,rnd(1,4),0,TAU);g.fill()})}));
const tStreet=HDseed(105,()=>tex(512,512,(g,w,h)=>{g.fillStyle='#3b3c3e';g.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(30,110),v=rnd(40,70)|0,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${v},${v},${v+2},.22)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 speck(g,w,h,26000,(x,y)=>{const v=rnd(35,135)|0;g.fillStyle=`rgba(${v},${v},${v},${rnd(.35,.8)})`;g.fillRect(x,y,rnd(1,2.6),rnd(1,2.6))});
 speck(g,w,h,10,(x,y)=>{g.strokeStyle='rgba(8,8,10,.8)';g.lineWidth=rnd(.8,1.8);g.beginPath();g.moveTo(x,y);let cx=x,cy=y;for(let k=0;k<7;k++){cx+=rnd(-22,22);cy+=rnd(-22,22);g.lineTo(cx,cy)}g.stroke()});
 speck(g,w,h,6,(x,y)=>{g.fillStyle='rgba(15,15,18,.25)';g.beginPath();g.ellipse(x,y,rnd(8,26),rnd(5,14),rnd(0,3),0,TAU);g.fill()})}));
const tFlo=HDseed(107,()=>tex(512,512,(g,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=(i+j)%2?232:204,gr=g.createLinearGradient(i*64,j*64,i*64+64,j*64+64);gr.addColorStop(0,`rgb(${v+6},${v+2},${v-6})`);gr.addColorStop(1,`rgb(${v-8},${v-10},${v-18})`);g.fillStyle=gr;g.fillRect(i*64,j*64,64,64);
 for(let k=0;k<3;k++){g.strokeStyle='rgba(120,115,105,.14)';g.lineWidth=rnd(.6,1.4);g.beginPath();g.moveTo(i*64+rnd(0,64),j*64);g.bezierCurveTo(i*64+rnd(0,64),j*64+20,i*64+rnd(0,64),j*64+44,i*64+rnd(0,64),j*64+64);g.stroke()}}
 g.strokeStyle='rgba(40,38,34,.45)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}
 speck(g,w,h,5000,(x,y)=>{g.fillStyle='rgba(0,0,0,.05)';g.fillRect(x,y,2,2)})}));
const tPlank=HDseed(106,()=>tex(512,512,(g,w,h)=>{for(let i=0;i<8;i++){const v=rnd(.78,1.12),y=i*64;g.fillStyle=`rgb(${150*v|0},${106*v|0},${68*v|0})`;g.fillRect(0,y,w,63);
  for(let k=0;k<50;k++){const gy=y+rnd(2,61);g.strokeStyle=`rgba(${rnd()<.5?'60,35,15':'200,150,100'},${rnd(.05,.16)})`;g.lineWidth=rnd(.6,1.6);g.beginPath();g.moveTo(0,gy);g.bezierCurveTo(w*.3,gy+rnd(-3,3),w*.6,gy+rnd(-3,3),w,gy+rnd(-2,2));g.stroke()}
  if(rnd()<.6){const kx=rnd(40,w-40),ky=y+rnd(14,50),gr=g.createRadialGradient(kx,ky,0,kx,ky,10);gr.addColorStop(0,'rgba(50,28,12,.7)');gr.addColorStop(1,'rgba(50,28,12,0)');g.fillStyle=gr;g.fillRect(kx-10,ky-10,20,20)}
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,y+62,w,2);g.fillRect(rnd(80,w-80),y,2,64)}}));
const mWall={t:tPlas},mBrk={t:tBrk},mRoof={t:tTile},mMet={t:white,k:2,c:[.78,.78,.8]},mGL={t:white,e:.1,c:[1,.8,.45]},mGD={t:white,k:2,c:[.12,.16,.21]},mStr={t:tStreet},mPav={t:tPave},mFlr={t:tFlo,in:1},mInw={t:tPlas,in:1},mPlk={t:tPlank,in:1},mIn={t:white,in:1},mProp={t:white},mDrk={t:white,c:[.12,.12,.13]},mSgn={t:white,e:.8},mLmp={t:white,e:3.2},mPnt={t:white,k:2},mBox={t:white,k:2};
const MATK={wall:mWall,brk:mBrk,roof:mRoof,met:mMet,gL:mGL,gD:mGD,str:mStr,pav:mPav,flr:mFlr,inw:mInw,plk:mPlk,fur:mIn,prop:mProp,drk:mDrk,sgn:mSgn,lmp:mLmp,pnt:mPnt};
const newSet=()=>{const G={};for(const k in MATK)G[k]=new Geo();G.gls=new Geo();return G};
function finSet(S,G){for(const k in MATK)if(G[k].v.length)S.parts.push([G[k].mesh(),MATK[k]]);if(G.gls.v.length)S.gl=G.gls.mesh()}
/* ── منشئ يدور بزوايا قائمة ── */
class Bd{constructor(ox,oz,yaw,y){this.ox=ox;this.oz=oz;this.yaw=yaw;this.c=Math.round(Math.cos(yaw));this.s=Math.round(Math.sin(yaw));this.y=y||0}
 P(x,y,z){return[this.ox+x*this.c+z*this.s,this.y+y,this.oz-x*this.s+z*this.c]}
 N(x,y,z){return[x*this.c+z*this.s,y,-x*this.s+z*this.c]}
 L(x,z){return[this.ox+x*this.c+z*this.s,this.oz-x*this.s+z*this.c]}
 sub(lx,lz,d){const p=this.L(lx,lz);return new Bd(p[0],p[1],this.yaw+d,this.y)}
 q(g,a,b,c,d,col,uv,n){g.quad(this.P(...a),this.P(...b),this.P(...c),this.P(...d),col||[1,1,1],uv,this.N(...n))}
 tube(g,A,B,r0,r1,n,col){g.tube(this.P(...A),this.P(...B),r0,r1,n||6,col||[1,1,1])}
 box(g,cx,cy,cz,sx,sy,sz,col,ts){ts=ts||3;col=col||[1,1,1];const p=(a,b,d)=>this.P(cx+a*sx/2,cy+b*sy/2,cz+d*sz/2),
  F=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,0,1],sx,sy],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[0,0,-1],sx,sy],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],[1,0,0],sz,sy],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,0,0],sz,sy],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1],[0,1,0],sx,sz],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,-1,0],sx,sz]];
  for(const f of F){const u=f[5]/ts,v=f[6]/ts;g.quad(p(...f[0]),p(...f[1]),p(...f[2]),p(...f[3]),col,[[0,0],[u,0],[u,v],[0,v]],this.N(...f[4]))}}}
const ID=new Bd(0,0,0,0);
function cylX(g,B,x,y,z,r,w,col){const a=B.P(x-w/2,y,z),b=B.P(x+w/2,y,z);g.tube(a,b,r,r,12,col);for(const[c,sg]of[[a,-1],[b,1]]){const n=B.N(sg,0,0);g.grid(12,1,(u,v)=>{const t=u*TAU,ay=Math.cos(t)*r*v,az=Math.sin(t)*r*v;const q=B.P(x+sg*w/2,y+ay,z+az);return{p:q,n,u:[.5+Math.cos(t)*v*.5,.5+Math.sin(t)*v*.5],c:col}})}}
const strip=(g,x0,z0,x1,z1,y,col,ts)=>{ts=ts||8;g.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col||[1,1,1],[[0,0],[(x1-x0)/ts,0],[(x1-x0)/ts,(z1-z0)/ts],[0,(z1-z0)/ts]],[0,1,0])};
const blob=(g,cx,cy,cz,r,col,sq)=>g.grid(9,7,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,j=1+(Math.sin(a*3+b*2)*.12);return{p:[cx+Math.cos(b)*Math.cos(a)*r*j,cy+Math.sin(b)*r*(sq||.85),cz+Math.cos(b)*Math.sin(a)*r*j],c:col}});
const PAL=[[.97,.9,.76],[.93,.8,.64],[.86,.91,.93],[.94,.72,.62],[.8,.88,.78],[.96,.96,.92],[.82,.74,.64],[.72,.8,.9],[.9,.84,.6],[.88,.7,.72]];
const ACC=[[.55,.18,.14],[.15,.3,.5],[.2,.42,.28],[.55,.4,.12],[.3,.2,.4],[.12,.12,.14]];
/* ── نوافذ وشرفات وتفاصيل ── */
function win(b,G,x,y,w,h,lit,o){o=o||{};
 b.box(G.wall,x,y,.05,w+.3,h+.3,.14,o.frame||[.97,.97,.94],2);
 b.q(lit?G.gL:G.gD,[x-w/2,y-h/2,.13],[x+w/2,y-h/2,.13],[x+w/2,y+h/2,.13],[x-w/2,y+h/2,.13],[1,1,1],undefined,[0,0,1]);
 b.box(G.drk,x,y,.14,.05,h,.02,[.2,.2,.2]);b.box(G.drk,x,y+h*.15,.14,w,.04,.02,[.2,.2,.2]);
 b.box(G.wall,x,y-h/2-.13,.15,w+.5,.09,.3,[.82,.8,.76],2);
 if(o.shut){b.box(G.pnt,x-w/2-.32,y,.1,.54,h+.3,.05,o.shut);b.box(G.pnt,x+w/2+.32,y,.1,.54,h+.3,.05,o.shut)}}
function balcony(b,G,x,y,w){const yy=y-.95;b.box(G.wall,x,yy,.55,w+1.3,.14,1.1,[.85,.84,.8],2);b.box(G.met,x,yy+.5,1.05,w+1.3,.05,.05,[.15,.15,.16]);for(let i=0;i<=6;i++)b.box(G.met,x-(w+1.2)/2+i*(w+1.2)/6,yy+.28,1.05,.035,.5,.035,[.15,.15,.16]);b.box(G.met,x-(w+1.2)/2,yy+.28,.55,.035,.5,1,[.15,.15,.16]);b.box(G.met,x+(w+1.2)/2,yy+.28,.55,.035,.5,1,[.15,.15,.16]);if(RN()<.5)b.box(G.prop,x+.3,yy+.38,.9,.7,.3,.25,[.25,.4,.18])}
function facade(b,G,len,y0,floors,fh,o){const sp=o.sp||2.7,n=Math.max(1,Math.floor((len-1.4)/sp)),x0=-(n-1)*sp/2;
 for(let f=o.f0||0;f<floors;f++){const y=y0+f*fh+fh*.55;for(let i=0;i<n;i++){const x=x0+i*sp;if(o.skip&&o.skip(f,i,x))continue;win(b,G,x,y,o.w||1.1,o.h||1.5,RN()<(o.lit==null?.5:o.lit),o);
  if(o.balc&&f>0&&RN()<o.balc)balcony(b,G,x,y,o.w||1.1);else if(o.ac&&RN()<.2)b.box(G.met,x+.95,y-.35,.35,.75,.45,.5,[.88,.88,.86])}}}
function signQ(b,G,x,y,w,h,txt,bg,fg,z){const uv=signUV(txt,bg,fg);b.box(G.drk,x,y,(z||0)+.04,w+.2,h+.2,.1,[.14,.14,.15],2);b.q(G.sgn,[x-w/2,y-h/2,(z||0)+.1],[x+w/2,y-h/2,(z||0)+.1],[x+w/2,y+h/2,(z||0)+.1],[x-w/2,y+h/2,(z||0)+.1],[1,1,1],uv,[0,0,1])}
function awning(b,G,x,y,w,col,col2){const n=Math.max(4,Math.round(w/.5)*1),dw=w/n;for(let i=0;i<n;i++){const c=i%2?col:col2;b.q(G.pnt,[x-w/2+i*dw,y,.05],[x-w/2+(i+1)*dw,y,.05],[x-w/2+(i+1)*dw,y-.55,1.5],[x-w/2+i*dw,y-.55,1.5],c,undefined,[0,.6,.8])}b.tube(G.met,[x-w/2+.1,y-.55,1.45],[x-w/2+.1,0,1.45],.03,.03,5,[.2,.2,.2]);b.tube(G.met,[x+w/2-.1,y-.55,1.45],[x+w/2-.1,0,1.45],.03,.03,5,[.2,.2,.2])}
function sdoor(b,G,x,col){b.box(G.wall,x,1.2,.06,1.5,2.5,.16,[.96,.96,.92],2);b.box(G.pnt,x,1.1,.12,1.1,2.2,.07,col);b.box(G.pnt,x,1.1,.16,.8,1.8,.03,[col[0]*.8,col[1]*.8,col[2]*.8]);b.tube(G.met,[x+.38,.95,.2],[x+.38,1.3,.2],.025,.025,5,[.85,.85,.8]);b.box(G.wall,x,.08,.6,1.9,.16,1.1,[.7,.7,.68],2)}
function roofProps(B,G,W,D,y,n){for(let i=0;i<n;i++){const x=tr(-W/2+1.2,W/2-1.2),z=tr(-D/2+1.2,D/2-1.2),k=RN();
  if(k<.3)B.box(G.met,x,y+.35,z,.9,.7,.7,[.85,.85,.83]);else if(k<.55){B.tube(G.met,[x,y,z],[x,y+.9,z],.06,.06,5,[.3,.3,.3]);B.tube(G.met,[x,y+.9,z],[x+.2,y+1.15,z+.1],.02,.55,10,[.92,.92,.9])}else if(k<.8){B.tube(G.met,[x-.5,y,z-.5],[x-.5,y+1.4,z-.5],.05,.05,5,[.3,.3,.3]);B.tube(G.met,[x+.5,y,z-.5],[x+.5,y+1.4,z-.5],.05,.05,5,[.3,.3,.3]);B.tube(G.met,[x,y+1.4,z],[x,y+2.6,z],.7,.7,12,[.55,.57,.6])}else B.box(G.brk,x,y+.6,z,.6,1.2,.6,[.8,.7,.65],1.5)}}
function flatRoof(B,G,W,D,y,col,props){B.box(G.drk,0,y+.05,0,W-.2,.1,D-.2,[.3,.3,.32]);for(const[cx,cz,sx,sz]of[[0,D/2-.1,W,.2],[0,-D/2+.1,W,.2],[W/2-.1,0,.2,D],[-W/2+.1,0,.2,D]])B.box(G.wall,cx,y+.45,cz,sx,.9,sz,col,2);B.box(G.wall,0,y+.92,D/2-.1,W+.1,.08,.3,[.9,.9,.88],2);roofProps(B,G,W,D,y+.1,props||3)}
function gable(B,G,W,D,y,h,ov,col,wcol){const hw=W/2+ov,hd=D/2+ov,u=Math.hypot(hd,h)/3,uw=hw*2/3;
 B.q(G.roof,[-hw,y,hd],[hw,y,hd],[hw,y+h,0],[-hw,y+h,0],col,[[0,0],[uw,0],[uw,u],[0,u]],[0,hd,h]);B.q(G.roof,[hw,y,-hd],[-hw,y,-hd],[-hw,y+h,0],[hw,y+h,0],col,[[0,0],[uw,0],[uw,u],[0,u]],[0,hd,-h]);
 const ya=y+h*(D/2)/hd;for(const s of[-1,1])B.q(G.wall,[s*W/2,y,D/2],[s*W/2,y,-D/2],[s*W/2,ya,0],[s*W/2,ya,0],wcol,undefined,[s,0,0]);B.box(G.roof,0,y+h+.04,0,W+ov*2+.1,.12,.18,[col[0]*.8,col[1]*.8,col[2]*.8],1)}
/* ── ثوابت المدينة ── */
function wdir(S,lx,lz){const c=Math.cos(S.rot),s=Math.sin(S.rot);return Math.atan2(c*lx+s*lz,-s*lx+c*lz)}
function addAct(S,B,x,z,r,ui,fn,ok){const l=B.L(x,z),q=L2W(S,l[0],l[1]);ACTS.push({car:false,x:q[0],z:q[1],r,ui,fn,ok,label:()=>ui().t});return q}
function addSolids(S,B,hw,hd,r,gap,step){step=step||1.1;const pt=(x,z)=>{const l=B.L(x,z),q=L2W(S,l[0],l[1]);solid(q[0],q[1],r)};for(let x=-hw;x<=hw+.01;x+=step){pt(x,-hd);if(!(gap&&Math.abs(x-gap[0])<gap[1]))pt(x,hd)}for(let z=-hd+step;z<hd-.01;z+=step){pt(-hw,z);pt(hw,z)}}
function addBox(S,B,x,z,hw,hd,r){const pt=(a,b)=>{const l=B.L(a,b),q=L2W(S,l[0],l[1]);solid(q[0],q[1],r)};for(let a=-hw;a<=hw+.01;a+=Math.max(.5,r*1.1))for(let b=-hd;b<=hd+.01;b+=Math.max(.5,r*1.1))if(Math.abs(a)>=hw-.01||Math.abs(b)>=hd-.01||hw<.7)pt(x+a,z+b)}
/* ── أبواب حقيقية بمقابض ── */
const gDoor=new Geo(),gHan=new Geo();gDoor.box(.6,1.12,0,1.2,2.24,.07,[1,1,1]);gDoor.box(.6,1.12,0,.88,1.86,.095,[.86,.86,.86]);gDoor.box(.6,1.9,0,.9,.4,.1,[.7,.78,.85]);
for(const s of[-1,1]){gHan.tube([1.04,.9,s*.075],[1.04,1.3,s*.075],.022,.022,6,[.9,.9,.88]);gHan.tube([1.04,.92,s*.045],[1.04,.92,s*.08],.015,.015,5,[.9,.9,.88]);gHan.tube([1.04,1.28,s*.045],[1.04,1.28,s*.08],.015,.015,5,[.9,.9,.88])}
const mDoorH={t:white,k:2},mDoors=[],doorMesh=gDoor.mesh(),handMesh=gHan.mesh();
function makeDoor(S,B,doorX,z,col,name,hours,msg){const hinge=B.L(doorX-.6,z),w0=L2W(S,hinge[0],hinge[1]),mid=B.L(doorX,z),wm=L2W(S,mid[0],mid[1]),mat={t:tPlank,c:col},d={S,hx:hinge[0],hz:hinge[1],yaw:B.yaw,ang:0,tgt:0,name,hours,msg,mat,sol:[],ty:.03};
 for(const lx of[doorX-.3,doorX+.3]){const l=B.L(lx,z),q=L2W(S,l[0],l[1]);solid(q[0],q[1],.45);const k=Math.floor(q[0]/8)+','+Math.floor(q[1]/8),a=solids.get(k);d.sol.push(a[a.length-1])}
 d.wx=wm[0];d.wz=wm[1];DOORS.push(d);
 ACTS.push({car:false,x:d.wx,z:d.wz,r:2.4,fn:()=>{if(d.tgt==0&&hours&&!hoursOpen(hours)){say(name+' مغلق الآن · يفتح الساعة '+hours[0]);return}d.tgt=d.tgt?0:1;d.sol.forEach(a=>{a[2]=d.tgt?-9:.45});vib(18)},ui:()=>({i:'door',t:d.tgt?'إغلاق الباب':(hours&&!hoursOpen(hours)?'مغلق — '+name:'فتح الباب'),s:name,d:!d.tgt&&hours&&!hoursOpen(hours)}),label:()=>d.tgt?'اضغط E لإغلاق الباب':'اضغط E لفتح الباب'});return d}
function drawDoors(){for(const d of DOORS){const S=d.S;if(!siteDrawn(S))continue;d.ang+=((d.tgt?1.5:0)-d.ang)*.14;if(!S.m)S.m=mul(trans(S.x,S.y,S.z),ry(S.rot));const m=mul(mul(S.m,trans(d.hx,.03,d.hz)),ry(d.yaw+d.ang));draw(doorMesh,m,d.mat);draw(handMesh,m,mDoorH)}}
function autoDoors(){for(const d of DOORS)if(d.tgt){const dd=Math.hypot(me.x-d.wx,me.z-d.wz),cd=Math.hypot(car.x-d.wx,car.z-d.wz);if(dd>6.5||(hours_closed(d)&&dd>2.5)){d.tgt=0;d.sol.forEach(a=>a[2]=.45)}}}
const hours_closed=d=>d.hours&&!hoursOpen(d.hours);
/* ── واجهة محل / مبنى قابل للدخول ── */
function enterable(S,G,cx,cz,yaw,o){const B=new Bd(cx,cz,yaw,.03),W=o.W,D=o.D,gh=3.7,fl=o.fl||1,Ht=gh+(fl-1)*3.3,t=.3,col=o.col,dx=o.doorX!=null?o.doorX:W/2-2.1,ac=o.acc||pk(ACC);
 B.box(G.flr,0,.03,0,W-.4,.06,D-.4,[1,1,1],2);
 B.box(G.wall,0,Ht/2,-D/2+t/2,W,Ht,t,col);B.box(G.wall,-W/2+t/2,Ht/2,0,t,Ht,D,col);B.box(G.wall,W/2-t/2,Ht/2,0,t,Ht,D,col);
 B.box(G.inw,0,gh-.05,0,W-t*2,.12,D-t*2,[.95,.95,.92],2);
 if(fl>1)B.box(G.wall,0,(gh+Ht)/2,0,W,Ht-gh,D,col);
 const zf=D/2-t/2,fw=W,gx0=dx-.7,gx1=dx+.7;
 /* الواجهة: ركبة + زجاج + عتبة */
 for(const[a,b]of[[-W/2,gx0],[gx1,W/2]])if(b-a>.2){B.box(G.wall,(a+b)/2,.45,zf,b-a,.9,t,col);B.box(G.wall,(a+b)/2,gh-.35,zf,b-a,.7,t,col);}
 B.box(G.wall,dx,gh-.7,zf,gx1-gx0,1.4,t,col);B.box(G.wall,0,gh+.1,zf,W,.2,t+.1,[.95,.95,.92],2);
 for(const[a,b]of[[-W/2+.5,gx0-.1],[gx1+.1,W/2-.5]])if(b-a>.6){B.q(G.gls,[a,.9,D/2-.1],[b,.9,D/2-.1],[b,gh-.7,D/2-.1],[a,gh-.7,D/2-.1],[1,1,1],undefined,[0,0,1]);for(let x=a;x<=b+.01;x+=Math.max(1.2,(b-a)/Math.ceil((b-a)/1.8)))B.box(G.met,x,(gh+.2)/2,D/2-.1,.07,gh-.9,.09,[.2,.2,.22],1)}
 B.box(G.wall,-W/2+.25,gh/2,zf,.5,gh,t+.1,col);B.box(G.wall,W/2-.25,gh/2,zf,.5,gh,t+.1,col);
 /* لافتة وسقيفة */
 signQ(B,G,0,gh+.62,Math.min(W-1.5,8),.9,o.sign[0],o.sign[1],o.sign[2],D/2);
 if(o.awn)awning(B.sub(0,D/2,0),G,(-W/2+gx0)/2,gh-.2,Math.max(2,gx0+W/2-1),o.awn[0],o.awn[1]);
 /* الأدوار العليا والجوانب */
 const fh=3.3,upf=(b,len,o2)=>{facade(b,G,len,.1,1,gh,o2);if(fl>1)facade(b,G,len,gh-.2,fl-1,fh,o2)};
 if(fl>1)facade(B.sub(0,D/2,0),G,W,gh-.2,fl-1,fh,{sp:2.7,lit:.5,balc:o.balc||0,ac:1,shut:o.shut});
 upf(B.sub(0,-D/2,Math.PI),W,{sp:2.9,lit:.5,ac:1});
 for(const[sx,d]of[[W/2,Math.PI/2],[-W/2,-Math.PI/2]])upf(B.sub(sx,0,d),D,{sp:3,lit:.45,ac:1});
 /* السطح */
 if(o.gable){gable(B,G,W,D,Ht,2.2,.5,o.gable,col)}else flatRoof(B,G,W,D,Ht,col,3);
 B.box(G.wall,dx,.1,D/2+.55,2.4,.16,1.1,[.68,.68,.66],2);
 const door=makeDoor(S,B,dx,D/2-t/2+.02,ac,o.name,o.hours);
 addSolids(S,B,W/2-t/2,D/2-t/2,.5,[dx,1.0]);
 return{B,door,W,D,dx,gh}}
function lampsIn(B,G,W,D,gh,n){const m=Math.max(1,Math.round(W/4));for(let i=0;i<m;i++)for(let j=0;j<Math.max(1,Math.round(D/5));j++){const x=-W/2+(i+.5)*W/m,z=-D/2+(j+.5)*D/Math.max(1,Math.round(D/5));B.box(G.lmp,x,gh-.14,z,1.4,.04,.45,[1,.96,.86],1)}}
function shelf(B,G,x,z,len,o){o=o||{};const lv=o.lv||4,hgt=o.h||1.9,dp=o.d||.55,rot=!!o.rot;const bx=(cx,cy,cz,sx,sy,sz,c)=>rot?B.box(G.fur,cz,cy,cx,sz,sy,sx,c,1):B.box(G.fur,cx,cy,cz,sx,sy,sz,c,1);
 bx(x,hgt/2,z,len,hgt,.04,[.33,.33,.35]);for(let l=0;l<lv;l++){const y=.12+l*(hgt-.2)/lv;bx(x,y,z,len,.04,dp,[.55,.55,.58]);for(let sd=-1;sd<=1;sd+=2){let p=-len/2+.2;while(p<len/2-.3){const w=tr(.3,.7);bx(x+p+w/2,y+.2,z+sd*dp*.3,w,.3+RN()*.1,.2,[.4+RN()*.6,.3+RN()*.6,.3+RN()*.6]);p+=w+.04}}}
 bx(x-len/2,hgt/2,z,.05,hgt,dp,[.3,.3,.32]);bx(x+len/2,hgt/2,z,.05,hgt,dp,[.3,.3,.32])}
function counter(B,G,x,z,w,d,col,hh){hh=hh||1.05;B.box(G.fur,x,hh/2,z,w,hh,d,col||[.55,.38,.22],1.5);B.box(G.fur,x,hh+.03,z,w+.1,.06,d+.12,[.9,.9,.88],1.5)}
function tableSet(B,G,x,z,col){B.box(G.fur,x,.74,z,1,.05,1,[.7,.5,.3],1);B.tube(G.met,[x,0,z],[x,.72,z],.04,.04,6,[.2,.2,.2]);for(const[a,b]of[[-.8,0],[.8,0],[0,-.8],[0,.8]]){B.box(G.fur,x+a,.45,z+b,.4,.05,.4,col||[.3,.4,.5],1);B.tube(G.met,[x+a,0,z+b],[x+a,.43,z+b],.025,.025,5,[.2,.2,.2])}}
const FURN={
 super(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);
  for(let k=0;k<3;k++)shelf(B,G,-1.5,-D/2+2.2+k*2.2,Math.min(8,W-6),{});
  for(let i=0;i<5;i++){const x=-W/2+1.5+i*1.1;B.box(G.fur,x,.45,D/2-1.6,.9,.2,.7,[.55,.35,.18],1);for(let k=0;k<3;k++)blob(G.prop,x+(k-1)*.2,.62,D/2-1.6,.17,[.3+RN()*.7,.5+RN()*.4,.15]);}
  for(let k=0;k<4;k++)B.box(G.fur,W/2-2.5,.85,-D/2+1+k*1.3,1.4,1.7,.9,[.85,.9,.95],1.5);
  counter(B,G,W/2-6.2,D/2-2.8,3.4,.9,[.35,.5,.6]);B.box(G.fur,W/2-6.2,1.15,D/2-2.8,.5,.35,.4,[.1,.1,.12],1);B.box(G.lmp,W/2-6.2,1.22,D/2-2.62,.3,.18,.02,[.4,.9,1],1);
  addBox(S,B,W/2-6.2,D/2-2.8,1.7,.45,.5);for(let k=0;k<3;k++)addBox(S,B,-1.5,-D/2+2.2+k*2.2,Math.min(8,W-6)/2,.3,.45);addBox(S,B,W/2-2.5,-D/2+2.2,.7,2,.5);
  STAFF.push({S,B,x:W/2-6.2,z:D/2-3.7,yaw:0,role:'cashier',name:'سامر · أمين الصندوق',hours:o.hours,look:{sh:[.2,.45,.7],pn:[.15,.15,.2],sk:0,ha:[.1,.08,.06],ap:[.9,.9,.9]}});
  addAct(S,B,W/2-6.2,D/2-1.9,2.3,()=>({i:'cart',t:'التسوق',s:'طعام وشراب وأدوية'}),()=>openKind('super'),()=>true)},
 bank(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);B.box(G.fur,0,.03,0,W-.8,.02,D-.8,[.9,.88,.8],2);
  B.box(G.fur,-1,.55,-D/2+4.5,W-5,1.1,.9,[.35,.25,.18],1.5);B.box(G.fur,-1,1.12,-D/2+4.5,W-4.9,.06,1.05,[.2,.2,.22],1);B.q(G.gls,[-W/2+3,1.15,-D/2+4.5],[W/2-5,1.15,-D/2+4.5],[W/2-5,2.4,-D/2+4.5],[-W/2+3,2.4,-D/2+4.5],[1,1,1],undefined,[0,0,1]);
  addBox(S,B,-1,-D/2+4.5,(W-5)/2,.5,.5);
  B.box(G.fur,W/2-1,1,-D/2+1.6,.8,2,.7,[.2,.22,.3],1.5);B.box(G.lmp,W/2-1.42,1.4,-D/2+1.6,.02,.5,.45,[.3,.8,1],1);addBox(S,B,W/2-1,-D/2+1.6,.4,.35,.45);
  B.tube(G.met,[0,2.1,-D/2+.35],[0,2.1,-D/2+.45],1.4,1.4,24,[.55,.57,.6]);B.tube(G.met,[0,2.1,-D/2+.45],[0,2.1,-D/2+.55],.25,.25,12,[.8,.7,.3]);
  for(const x of[-W/2+2,-W/2+3.2])B.box(G.fur,x,.4,2,.8,.12,.5,[.2,.3,.45],1);
  tableSet(B,G,-W/2+3,D/2-2.5,[.2,.3,.45]);
  STAFF.push({S,B,x:-1,z:-D/2+3.4,yaw:0,role:'teller',name:'نبيل · موظف البنك',hours:o.hours,look:{sh:[.9,.9,.92],pn:[.1,.1,.14],sk:1,ha:[.08,.06,.05],tie:[.6,.1,.1]}});
  addAct(S,B,-1,-D/2+7,2.6,()=>({i:'bank',t:'البنك',s:'إيداع · سحب · قروض'}),()=>openKind('bank'),()=>true);
  addAct(S,B,W/2-1.6,-D/2+2.6,1.6,()=>({i:'coin',t:'صراف آلي',s:'سحب وإيداع سريع'}),()=>openKind('atm'),()=>true)},
 police(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);counter(B,G,0,-1,5,1,[.18,.22,.32]);B.box(G.fur,-1,1.2,-1,.6,.4,.4,[.1,.1,.12],1);addBox(S,B,0,-1,2.5,.5,.5);
  B.box(G.fur,0,.9,-D/2+1,2.4,.12,.9,[.4,.28,.18],1.5);B.box(G.pnt,-W/2+.45,1.8,0,.05,1.1,2.4,[.9,.9,.85]);B.box(G.pnt,-W/2+.5,1.8,0,.03,.9,2,[.7,.1,.1]);
  for(let i=0;i<8;i++)B.tube(G.met,[W/2-3.4+i*.45,0,-D/2+.6],[W/2-3.4+i*.45,2.6,-D/2+.6],.02,.02,5,[.15,.15,.17]);B.box(G.met,W/2-1.7,2.6,-D/2+.6,3.2,.05,.05,[.15,.15,.17],1);B.box(G.met,W/2-3.4,.12,0-D/2+1.6,.05,.1,2,[.15,.15,.17],1);B.box(G.fur,W/2-1.2,.35,-D/2+1.3,1.4,.15,.7,[.4,.4,.42],1);addBox(S,B,W/2-1.7,-D/2+.6,1.7,.3,.4);
  tableSet(B,G,-W/2+2.5,-D/2+2,[.3,.3,.35]);
  STAFF.push({S,B,x:0,z:-2.1,yaw:0,role:'police',name:'الرقيب خالد',hours:o.hours,look:{sh:[.18,.28,.5],pn:[.1,.12,.2],sk:1,ha:[.1,.08,.07],cap:[.1,.14,.3]}});
  addAct(S,B,0,.9,2.6,()=>({i:'badge',t:'مركز الشرطة',s:'تسديد المخالفات'}),()=>openKind('police'),()=>true)},
 clinic(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);for(let k=0;k<2;k++){const x=-W/2+2+k*3;B.box(G.fur,x,.45,-D/2+2,1,.35,2.1,[.88,.9,.92],1.5);B.box(G.fur,x,.75,-D/2+1.2,.9,.2,.5,[.95,.95,.95],1.5);B.box(G.pnt,x+1.1,1.1,-D/2+2,.03,2.1,2.2,[.4,.7,.6])}addBox(S,B,-W/2+3.5,-D/2+2,2.5,1.1,.5);
  counter(B,G,W/2-4,0,2.8,.9,[.8,.85,.88]);addBox(S,B,W/2-4,0,1.4,.45,.5);B.box(G.pnt,0,2.2,-D/2+.35,1,1,.05,[.9,.2,.2]);B.box(G.pnt,0,2.2,-D/2+.37,.3,.9,.05,[1,1,1]);B.box(G.pnt,0,2.2,-D/2+.37,.9,.3,.05,[1,1,1]);
  STAFF.push({S,B,x:W/2-4,z:-1.1,yaw:0,role:'nurse',name:'الممرضة ليلى',hours:o.hours,look:{sh:[.5,.8,.75],pn:[.5,.8,.75],sk:0,ha:[.25,.15,.08],f:1}});
  addAct(S,B,W/2-4,1.2,2.4,()=>({i:'heart',t:'العيادة',s:'علاج وأدوية'}),()=>openKind('clinic'),()=>true)},
 bakery(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);counter(B,G,0,-.6,W-3,.9,[.5,.32,.2]);for(let i=0;i<4;i++){B.box(G.fur,-W/2+2+i*1.3,1.2,-.6,.9,.04,.55,[.9,.85,.7],1);for(let k=0;k<3;k++)blob(G.prop,-W/2+1.7+i*1.3+k*.3,1.3,-.6,.12,[.8,.55,.25],.6)}addBox(S,B,0,-.6,(W-3)/2,.45,.5);
  shelf(B,G,0,-D/2+.9,W-2,{lv:3,h:2.2,d:.5});B.box(G.fur,W/2-1.4,.5,-D/2+1.4,.9,1,.7,[.3,.3,.32],1.5);
  STAFF.push({S,B,x:0,z:-1.7,yaw:0,role:'baker',name:'الخبّاز أبو يوسف',hours:o.hours,look:{sh:[.95,.95,.95],pn:[.4,.35,.3],sk:0,ha:[.5,.5,.5],cap:[.95,.95,.95]}});
  addAct(S,B,0,.8,2.4,()=>({i:'food',t:'المخبز',s:'خبز وحلويات'}),()=>openKind('bakery'),()=>true)},
 cafe(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);counter(B,G,0,-D/2+1.4,W-3,.9,[.25,.2,.18]);B.box(G.fur,-1,1.3,-D/2+1.4,.7,.5,.5,[.7,.7,.72],1);B.tube(G.met,[1,1.1,-D/2+1.4],[1,1.5,-D/2+1.4],.18,.14,10,[.5,.5,.55]);addBox(S,B,0,-D/2+1.4,(W-3)/2,.45,.5);
  tableSet(B,G,-W/2+2,.8,[.5,.3,.2]);tableSet(B,G,-W/2+4.2,.8,[.5,.3,.2]);addBox(S,B,-W/2+2,.8,.5,.5,.5);addBox(S,B,-W/2+4.2,.8,.5,.5,.5);
  STAFF.push({S,B,x:0,z:-D/2+.75,yaw:0,role:'barista',name:'نور · الباريستا',hours:o.hours,look:{sh:[.45,.28,.2],pn:[.12,.12,.14],sk:0,ha:[.1,.05,.03],f:1}});
  addAct(S,B,0,-D/2+3.3,2.4,()=>({i:'cup',t:'المقهى',s:'قهوة وشاي'}),()=>openKind('cafe'),()=>true)},
 hardware(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);shelf(B,G,0,-D/2+.8,W-2,{lv:4,h:2.4,d:.5});shelf(B,G,-1,-1,W-5,{lv:3,h:1.6,d:.5});counter(B,G,-1.8,D/2-2.5,2.6,.9,[.4,.3,.2]);addBox(S,B,-1.8,D/2-2.5,1.3,.45,.5);addBox(S,B,-1,-1,(W-5)/2,.3,.45);
  for(let i=0;i<4;i++){B.tube(G.met,[-W/2+1.2+i*.5,.05,-D/2+1.9],[-W/2+1.2+i*.5+.1,1.1,-D/2+1.9],.02,.02,5,[.2,.2,.2]);B.box(G.fur,-W/2+1.2+i*.5+.1,1.0,-D/2+1.9,.06,.06,.9,[.2,.15,.1],1)}
  STAFF.push({S,B,x:-1.8,z:D/2-3.5,yaw:0,role:'smith',name:'أبو حسن · البائع',hours:o.hours,look:{sh:[.6,.3,.15],pn:[.2,.22,.3],sk:0,ha:[.3,.3,.3],ap:[.4,.3,.2]}});
  addAct(S,B,-1.8,D/2-1.4,2.3,()=>({i:'tool',t:'متجر المعدات',s:'صيد · إصلاح · أدوات'}),()=>openKind('hardware'),()=>true)},
 hotel(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);counter(B,G,-W/2+3.5,-D/2+1.8,3.4,.9,[.3,.2,.14]);addBox(S,B,-W/2+3.5,-D/2+1.8,1.7,.45,.5);
  for(let k=0;k<2;k++){B.box(G.fur,W/2-2.2,.4,-D/2+1.5+k*3,2.2,.3,1.2,[.5,.18,.15],1.5);B.box(G.fur,W/2-2.2,.65,-D/2+1.5+k*3,.7,.2,.9,[.95,.95,.9],1)}
  B.box(G.fur,0,.9,0,3,.08,1.6,[.3,.4,.5],2);B.box(G.fur,0,.45,-.9,3,.5,.4,[.45,.35,.3],1);B.box(G.fur,0,.45,.9,3,.5,.4,[.45,.35,.3],1);addBox(S,B,0,0,1.5,.8,.5);
  STAFF.push({S,B,x:-W/2+3.5,z:-D/2+.8,yaw:0,role:'hotel',name:'مدير الفندق',hours:o.hours,look:{sh:[.5,.12,.15],pn:[.12,.12,.15],sk:1,ha:[.1,.1,.1],tie:[.9,.8,.3]}});
  addAct(S,B,-W/2+3.5,-D/2+3.2,2.4,()=>({i:'bed',t:'الفندق',s:'غرفة للنوم · ٤٥ عملة'}),()=>openKind('hotel'),()=>true)},
 vstore(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);shelf(B,G,0,-D/2+.8,W-2,{lv:4,h:2.2,d:.5});shelf(B,G,-1,-1.2,W-5,{lv:3,h:1.5});counter(B,G,-1,D/2-2.4,2.6,.9,[.45,.3,.2]);addBox(S,B,-1,D/2-2.4,1.3,.45,.5);addBox(S,B,-1,-1.2,(W-5)/2,.3,.45);
  STAFF.push({S,B,x:-1,z:D/2-3.4,yaw:0,role:'shop',name:'أم محمود',hours:o.hours,look:{sh:[.45,.2,.3],pn:[.2,.2,.25],sk:0,ha:[.7,.7,.7],f:1,scarf:[.8,.8,.75]}});
  addAct(S,B,-1,D/2-1.4,2.3,()=>({i:'cart',t:'بقالة القرية',s:'طعام وشراب'}),()=>openKind('super'),()=>true)},
 depot(S,B,G,o){const W=o.W,D=o.D;lampsIn(B,G,W,D,3.7);for(let k=0;k<2;k++){B.box(G.fur,-W/2+3+k*3.5,.72,-D/2+2,1.6,.06,.8,[.6,.45,.3],1.5);B.box(G.fur,-W/2+3+k*3.5,1.05,-D/2+1.8,.5,.35,.05,[.08,.1,.14],1);B.box(G.lmp,-W/2+3+k*3.5,1.05,-D/2+1.77,.44,.28,.02,[.3,.7,1],1);B.tube(G.met,[-W/2+3+k*3.5,0,-D/2+2],[-W/2+3+k*3.5,.7,-D/2+2],.04,.04,5,[.2,.2,.2])}
  B.box(G.pnt,W/2-.4,1.8,-1,.04,1.5,3,[.9,.9,.85]);for(let i=0;i<6;i++)B.box(G.pnt,W/2-.43,1.5+(i%3)*.4,-2+Math.floor(i/3)*1.4,.02,.25,.9,[.9,.8,.3+i*.1]);B.box(G.fur,0,.5,-1,.9,.9,.9,[.45,.35,.22],1);addBox(S,B,-W/2+3.9,-D/2+2,2.4,.5,.5);
  STAFF.push({S,B,x:-W/2+3,z:-D/2+.9,yaw:0,role:'dispatch',name:'المُرسِل منصور',hours:o.hours,look:{sh:[.9,.55,.1],pn:[.2,.22,.28],sk:1,ha:[.1,.1,.1],cap:[.9,.55,.1]}});
  addAct(S,B,-W/2+3.4,-D/2+3.6,2.6,()=>({i:'box',t:'لوحة المهام',s:'طلبات الشحن المتاحة'}),()=>openKind('jobs'),()=>true)}};
/* ── مباني سكنية ── */
function apartment(S,G,cx,cz,yaw,W,D,fl){const B=new Bd(cx,cz,yaw,.03),col=pk(PAL),fh=3.2,Ht=fl*fh+.4,ac=pk(ACC);
 B.box(G.brk,0,.5,0,W+.2,1,D+.2,[.85,.8,.75],3);B.box(G.wall,0,Ht/2+.5,0,W,Ht-1,D,col);
 for(let f=1;f<fl;f++)B.box(G.wall,0,f*fh+.1,0,W+.3,.18,D+.3,[.93,.92,.88],2);
 const fo={sp:2.8,lit:.5,balc:.45,ac:1,shut:RN()<.4?ac:null};facade(B.sub(0,D/2,0),G,W,.2,fl,fh,Object.assign({f0:0,skip:(f,i,x)=>f==0&&Math.abs(x)<1.2},fo));
 facade(B.sub(0,-D/2,Math.PI),G,W,.2,fl,fh,{sp:3,lit:.5,ac:1});for(const[sx,d]of[[W/2,Math.PI/2],[-W/2,-Math.PI/2]])facade(B.sub(sx,0,d),G,D,.2,fl,fh,{sp:3.2,lit:.5,ac:1});
 const bf=B.sub(0,D/2,0);sdoor(bf,G,0,ac);awning(bf,G,0,2.9,2.6,ac,[.95,.95,.9]);
 flatRoof(B,G,W,D,Ht,col,4);addSolids(S,B,W/2,D/2,.9,null,1.2);
 const o=B.L(0,D/2+1.8);HOMES.push({S,x:o[0],z:o[1],b:'apt'});return B}
function house(S,G,cx,cz,yaw,W,D,fl){const B=new Bd(cx,cz,yaw,.03),col=pk(PAL),fh=3.1,Ht=fl*fh,ac=pk(ACC);
 B.box(G.brk,0,.35,0,W+.2,.7,D+.2,[.82,.78,.72],3);B.box(G.wall,0,Ht/2+.35,0,W,Ht-.7,D,col);
 const bf=B.sub(0,D/2,0);facade(bf,G,W,.1,fl,fh,{sp:2.6,lit:.45,shut:ac,skip:(f,i,x)=>f==0&&Math.abs(x)<1.3,w:1,h:1.3});if(fl>1)bf.box(G.wall,0,fh,.2,W+.3,.14,.5,[.9,.9,.86],2);
 facade(B.sub(0,-D/2,Math.PI),G,W,.1,fl,fh,{sp:2.8,lit:.4,shut:ac,w:1,h:1.3});for(const[sx,d]of[[W/2,Math.PI/2],[-W/2,-Math.PI/2]])facade(B.sub(sx,0,d),G,D,.1,fl,fh,{sp:3,lit:.4,w:1,h:1.3});
 sdoor(bf,G,0,ac);bf.box(G.wall,0,2.7,.9,2.2,.12,1.7,[.92,.92,.9],2);bf.tube(G.met,[-1,0,1.65],[-1,2.64,1.65],.06,.06,6,[.9,.9,.88]);bf.tube(G.met,[1,0,1.65],[1,2.64,1.65],.06,.06,6,[.9,.9,.88]);
 gable(B,G,W,D,Ht,2.4+D*.12,.55,pk([[.9,.5,.4],[.7,.45,.38],[.62,.52,.5]]),col);B.box(G.brk,W/4,Ht+2.6,-D/4,.7,2.2,.7,[.8,.65,.6],2);
 /* حديقة وسياج */
 for(let i=0;i<3;i++){const x=tr(-W/2,W/2),z=D/2+tr(2.5,4.5);blob(G.prop,...(()=>{const p=B.P(x,.5,z);return p})(),tr(.35,.7),[.22+RN()*.12,.4+RN()*.15,.14])}
 addSolids(S,B,W/2,D/2,.9,null,1.2);const o=B.L(0,D/2+2);HOMES.push({S,x:o[0],z:o[1],b:'house'});return B}
/* ── أثاث الشارع ── */
function lamp(G,x,z,y,dir){const B=ID;B.tube(G.met,[x,y,z],[x,y+5.2,z],.07,.05,6,[.25,.25,.28]);B.tube(G.met,[x,y+5.2,z],[x+dir[0]*1.2,y+5.4,z+dir[1]*1.2],.04,.04,5,[.25,.25,.28]);B.box(G.lmp,x+dir[0]*1.3,y+5.33,z+dir[1]*1.3,.55,.08,.3,[1,.95,.8],1)}
function bench(G,x,z,y,yaw){const B=new Bd(x,z,yaw,y);B.box(G.fur,0,.5,0,1.6,.07,.45,[.55,.38,.22],1);B.box(G.fur,0,.8,-.2,1.6,.4,.06,[.55,.38,.22],1);for(const s of[-.7,.7])B.box(G.met,s,.25,0,.06,.5,.4,[.2,.2,.22],1)}
function tree(G,x,z,y,s){ID.tube(G.prop,[x,y,z],[x,y+2*s,z],.1*s,.07*s,6,[.35,.24,.15]);blob(G.prop,x,y+2.8*s,z,1.3*s,[.2+RN()*.1,.42+RN()*.14,.14]);blob(G.prop,x+.5*s,y+2.4*s,z+.3*s,.9*s,[.22,.45,.16]);ID.box(G.prop,x,y+.2,z,.9,.4,.9,[.5,.48,.45],1)}
let CS=null;function pcar(G,x,z,y,yaw,col){const B=new Bd(x,z,yaw,y);B.box(G.pnt,0,.55,0,1.8,.55,4.2,col,1);B.box(G.pnt,0,1.05,-.2,1.6,.5,2.2,col,1);B.box(G.gD,0,1.05,-.2,1.62,.34,2.0,[1,1,1],1);B.box(G.lmp,.6,.62,2.1,.4,.14,.04,[1,.95,.85],1);B.box(G.lmp,-.6,.62,2.1,.4,.14,.04,[1,.95,.85],1);B.box(G.pnt,.6,.65,-2.1,.4,.14,.04,[.7,.05,.04],1);B.box(G.pnt,-.6,.65,-2.1,.4,.14,.04,[.7,.05,.04],1);for(const[a,b]of[[.9,1.35],[-.9,1.35],[.9,-1.3],[-.9,-1.3]])cylX(G.drk,B,a,.33,b,.33,.24,[.07,.07,.07]);if(CS)for(let k=-1;k<=1;k++){const q=B.L(0,k*1.5),w=L2W(CS,q[0],q[1]);solid(w[0],w[1],1.05)}}
function crossw(G,x0,z0,x1,z1,y,alongX){const n=Math.floor((alongX?x1-x0:z1-z0)/.7);for(let i=0;i<n;i++){if(alongX)strip(G.pav,x0+i*.7+.15,z0,x0+i*.7+.55,z1,y,[2.6,2.6,2.5],2);else strip(G.pav,x0,z0+i*.7+.15,x1,z0+i*.7+.55,y,[2.6,2.6,2.5],2)}}
function streetGrid(S,G,sp){const y=.025;for(const[x0,z0,x1,z1]of sp.asph)strip(G.str,x0,z0,x1,z1,y,[1,1,1],8);for(const[x0,z0,x1,z1]of sp.walk)ID.box(G.pav,(x0+x1)/2,y+.04,(z0+z1)/2,x1-x0,.11,z1-z0,[1,1,1],3)}
function dashesX(G,x0,x1,z,y){for(let x=x0;x<x1;x+=4)strip(G.pav,x,z-.08,x+2,z+.08,y,[1.6,1.5,.5],2)}
function dashesZ(G,z0,z1,x,y){for(let z=z0;z<z1;z+=4)strip(G.pav,x-.08,z,x+.08,z+2,y,[1.6,1.5,.5],2)}
function cam(S,G,lx,lz,y){ID.tube(G.met,[lx,y,lz],[lx,y+4.5,lz],.08,.08,6,[.3,.3,.32]);ID.box(G.met,lx,y+4.6,lz,.7,.5,.5,[.35,.35,.38],1);ID.box(G.lmp,lx,y+4.6,lz+.27,.2,.2,.04,[1,.2,.1],1)}
const CAMS=[];
/* ── المدينة ── */
function buildTown(){CS=TN;const S=TN,G=newSet(),y=0,LF=6.4;
 const asph=[[-44,-4.5,44,4.5],[-4.5,-36,4.5,-4.5],[-4.5,4.5,4.5,27]],walk=[];
 for(const[a,b]of[[-44,-4.5],[4.5,44]])for(const z of[[-6.4,-4.5],[4.5,6.4]])walk.push([a,z[0],b,z[1]]);
 for(const z of[[-36,-6.4],[6.4,27]])for(const x of[[-6.4,-4.5],[4.5,6.4]])walk.push([x[0],z[0],x[1],z[1]]);
 streetGrid(S,G,{asph,walk});dashesX(G,-44,-6,0,y+.03);dashesX(G,6,44,0,y+.03);dashesZ(G,-36,-6,0,y+.03);dashesZ(G,6,27,0,y+.03);
 for(const x of[-13,13])crossw(G,x-1.6,-4.4,x+1.6,4.4,y+.03,true);crossw(G,-4.4,-12.5,4.4,-9.5,y+.03,false);crossw(G,-4.4,9.5,4.4,12.5,y+.03,false);
 strip(G.str,-4.5,22,4.5,27,y+.026,[1,1,1],8);
 /* صف خلفي (شمال) — يواجه +z */
 const A=(type,cx,W,D,o)=>{const cz=-(LF+D/2);return[type,cx,cz,0,W,D,o]},Bk=(type,cx,W,D,o)=>{const cz=LF+D/2;return[type,cx,cz,Math.PI,W,D,o]};
 const hrs=(a,b)=>[a,b];
 const lots=[
  A('police',-27,14,11,{fl:2,col:[.82,.86,.92],sign:['الشرطة','#12285a','#ffffff'],name:'مركز الشرطة',hours:[0,0],awn:null,acc:[.15,.25,.5]}),
  A('apt',-13.2,11,11,{fl:4}),
  A('bank',14,12,11,{fl:2,col:[.93,.9,.82],sign:['البنك الوطني','#153d2a','#ffe9a0'],name:'البنك الوطني',hours:hrs(8,16),awn:null,acc:[.1,.3,.2]}),
  A('super',28.2,13,12,{fl:1,col:[.95,.93,.86],sign:['سوبرماركت','#b3120c','#ffffff'],name:'السوبرماركت',hours:hrs(7,22),awn:[[.8,.1,.1],[.95,.95,.95]],acc:[.6,.12,.1]}),
  Bk('bakery',-30,8,9,{fl:1,col:[.96,.84,.62],sign:['المخبز','#7a4a1a','#fff0c0'],name:'المخبز',hours:hrs(5,19),awn:[[.9,.55,.15],[.98,.95,.85]],acc:[.6,.35,.15]}),
  Bk('cafe',-21.5,8,9,{fl:1,col:[.85,.9,.86],sign:['مقهى','#2a1a10','#ffd9a0'],name:'المقهى',hours:hrs(7,23),awn:[[.2,.45,.3],[.95,.95,.9]],acc:[.2,.4,.3]}),
  Bk('clinic',-11.5,10,10,{fl:2,col:[.95,.97,.97],sign:['العيادة','#0d5a52','#ffffff'],name:'العيادة',hours:hrs(0,0),awn:null,acc:[.1,.5,.45]}),
  Bk('hotel',13.2,12,10,{fl:3,col:[.92,.84,.7],sign:['فندق الغابة','#3a1520','#ffd36b'],name:'فندق الغابة',hours:hrs(0,0),awn:null,acc:[.4,.12,.15],balc:.5}),
  Bk('hardware',24.5,9,9,{fl:1,col:[.78,.82,.86],sign:['معدّات وصيد','#27323f','#ffd36b'],name:'متجر المعدات',hours:hrs(8,18),awn:[[.15,.3,.5],[.9,.9,.9]],acc:[.15,.3,.5]}),
  Bk('cafe',32.6,6,8,{fl:1,col:[.9,.75,.7],sign:['كشك','#3a1a0a','#ffd9a0'],name:'كشك المشروبات',hours:hrs(6,24),awn:[[.7,.15,.2],[.95,.95,.95]],acc:[.5,.15,.2]}),
  ['house',-10.6,-22,Math.PI/2,9,8,{fl:2}],['house',-10.6,-31,Math.PI/2,9,8,{fl:1}],['house',10.6,-22,-Math.PI/2,9,8,{fl:1}],['house',10.6,-31,-Math.PI/2,9,8,{fl:2}]];
 const made={};
 for(const[type,cx,cz,yaw,W,D,o]of lots){
  if(type=='apt')apartment(S,G,cx,cz,yaw,W,D,o.fl);
  else if(type=='house')house(S,G,cx,cz,yaw,W,D,o.fl);
  else{const oo=Object.assign({W,D},o);const r=enterable(S,G,cx,cz,yaw,oo);if(FURN[type]){FURN[type](S,r.B,G,oo)}else{ /* واجهة بلا داخل */ }made[type]=r}}
 /* أشجار ومصابيح ومقاعد وسيارات */
 for(const x of[-38,-30,-22,-14,14,22,30,38]){lamp(G,x,-5.5,y,[0,1]);lamp(G,x+4,5.5,y,[0,-1]);solid(...L2W(S,x,-5.5),.2);solid(...L2W(S,x+4,5.5),.2)}
 for(const x of[-18,-8,8,18,34])for(const z of[-5.8,5.8]){tree(G,x+.8,z,y,1);const q=L2W(S,x+.8,z);solid(q[0],q[1],.4)}
 bench(G,-9,-5.3,y,0);bench(G,9,5.3,y,Math.PI);bench(G,18,-5.3,y,0);
 pcar(G,-24,2.8,y,Math.PI/2,[.15,.3,.55]);pcar(G,6.5+8,-2.8,y,-Math.PI/2,[.7,.7,.72]);pcar(G,-8,2.8,y,Math.PI/2,[.55,.1,.1]);pcar(G,-18,-2.8,y,-Math.PI/2,[.2,.45,.3]);
 for(let i=0;i<9;i++){const sx=RN()<.5?-1:1;tree(G,sx*tr(9,30),tr(18,23),y,tr(1,1.4))}
 /* كاميرات سرعة عند مدخل البلدة */
 for(const x of[-40,40]){cam(S,G,x,-5.2,y);const q=L2W(S,x,0);CAMS.push({x:q[0],z:q[1],S});}
 /* نقاط اهتمام للمارّة */
 for(const x of[-30,-22,-12,-9,9,14,24,31])POIS.push({S,lx:x,lz:-5.5});for(const x of[-28,-20,-10,10,20,30])POIS.push({S,lx:x,lz:5.5});
 TN.pois=POIS.filter(p=>p.S==TN);
 const dep=L2W(S,0,17);PLACES.town={x:dep[0],z:dep[1],name:'السوق المركزي',S};
 S.R={x:0,z:30,sideA:-5.5,sideB:5.5,w:44};
 finSet(S,G);return made}
/* ── القرية ── */
function buildVillage(){CS=VL;const S=VL,G=newSet(),y=0;
 strip(G.str,-26,-2.5,26,2.5,y+.025,[1,1,1],8);strip(G.str,-2.5,2.5,2.5,19,y+.025,[1,1,1],8);dashesX(G,-26,26,0,y+.03);
 for(const z of[[-4,-2.5],[2.5,4]])strip(G.pav,-26,z[0],26,z[1],y+.07,[.9,.9,.85],3);
 const hs=[[-13.5,-1],[13.5,-1],[-14,1],[-6.5,1],[6.5,1],[14,1]];
 for(const[x,s]of hs){const D=tr(7,8.5),W=tr(6.4,7),cz=s*(4+D/2+.6),yaw=s<0?0:Math.PI;house(S,G,x,cz,yaw,W,D,RN()<.3?2:1)}
 const st=enterable(S,G,0,-(4+4.5+.6),0,{W:10,D:9,fl:1,col:[.92,.85,.7],sign:['بقالة القرية','#2d4a1e','#ffeab0'],name:'بقالة القرية',hours:[7,20],awn:[[.25,.5,.25],[.95,.95,.9]],gable:[.75,.45,.35],acc:[.25,.5,.25]});FURN.vstore(S,st.B,G,{W:10,D:9,hours:[7,20]});
 /* بئر وأكياس قش ودواليب ومصابيح */
 {const x=-2,z=8;ID.tube(G.brk,[x,y,z],[x,y+.9,z],.7,.7,12,[.7,.65,.6]);ID.tube(G.prop,[x-.65,y+.9,z],[x-.65,y+2.2,z],.05,.05,5,[.4,.28,.18]);ID.tube(G.prop,[x+.65,y+.9,z],[x+.65,y+2.2,z],.05,.05,5,[.4,.28,.18]);ID.box(G.roof,x,y+2.35,z,1.8,.15,1.4,[.8,.5,.4],2);solid(...L2W(S,x,z),1)}
 for(let i=0;i<6;i++){const x=tr(12,22),z=tr(8,14);blob(G.prop,x,y+.6,z,.8,[.8,.7,.3],.7);}
 for(const x of[-22,-10,10,22]){lamp(G,x,3.2,y,[0,-1])}
 for(let i=0;i<8;i++){const tx=tr(-24,24);if(Math.abs(tx)<5){i--;continue}tree(G,tx,tr(8,17),y,tr(1,1.5))}
 for(const x of[-26,26]){cam(S,G,x,3.5,y);const q=L2W(S,x,0);CAMS.push({x:q[0],z:q[1],S})}
 pcar(G,-17,3.35,y,0,[.6,.5,.2]);pcar(G,15,-3.35,y,Math.PI,[.3,.4,.3]);
 for(const x of[-14,-4,6,14,20])POIS.push({S,lx:x,lz:-3.2});for(const x of[-16,-5,8,16])POIS.push({S,lx:x,lz:3.2});
 VL.pois=POIS.filter(p=>p.S==VL);const d=L2W(S,0,12);PLACES.village={x:d[0],z:d[1],name:'قرية الصنوبر',S};
 finSet(S,G)}
/* ── مستودع الشحن ── */
function buildDepot(){const S=DP,G=newSet(),y=0;
 strip(G.str,-17,-9,17,17,y+.025,[1,1,1],8);strip(G.str,-3,17,3,22,y+.025,[1,1,1],8);dashesZ(G,17,22,0,y+.03);
 const B=new Bd(0,-16,0,y+.03),Wd=22,Dd=14,Ht=7;
 B.box(G.wall,0,Ht/2,0,Wd,Ht,Dd,[.78,.8,.82],4);B.box(G.met,0,Ht+.2,0,Wd+.4,.4,Dd+.4,[.35,.38,.42],2);
 for(let i=0;i<4;i++){const x=-7.5+i*5;B.box(G.met,x,1.6,Dd/2+.05,3.2,3.2,.12,[.85,.82,.78],2);for(let k=0;k<8;k++)B.box(G.met,x,.2+k*.4,Dd/2+.12,3.1,.03,.03,[.5,.5,.52],1);B.box(G.pnt,x,3.35,Dd/2+.1,3.4,.2,.2,[.9,.6,.1]);B.box(G.pnt,x,.15,Dd/2+1,3.6,.3,1.6,[.4,.4,.42],2)}
 signQ(B,G,0,5.4,9,1.3,'مستودع الشحن','#15233a','#ffd36b',Dd/2);
 for(const sx of[-Wd/2,Wd/2])for(let i=0;i<3;i++)B.box(G.lmp,sx,5,-4+i*4,.1,.5,1.6,[1,.95,.8],1);
 addSolids(S,B,Wd/2,Dd/2,1,null,1.3);
 const oo={W:10,D:8,fl:1,col:[.9,.86,.74],sign:['مكتب الشحن','#15233a','#ffd36b'],name:'مكتب الشحن',hours:[6,21],awn:[[.9,.55,.1],[.95,.95,.9]],acc:[.9,.55,.1]};
 const of=enterable(S,G,-12,8,0,oo);FURN.depot(S,of.B,G,oo);
 /* حاويات وصناديق ورافعات */
 const cc=[[.7,.15,.1],[.1,.3,.55],[.2,.45,.25],[.8,.55,.1],[.4,.4,.45]];
 for(let i=0;i<5;i++){const cx=10+(i%2)*.1,cz=-6+i*3.2,b=new Bd(cx,cz,0,y+.03);b.box(G.pnt,0,1.3,0,6,2.6,2.4,cc[i],4);for(let k=0;k<8;k++)b.box(G.met,-2.8+k*.8,1.3,1.22,.03,2.4,.03,[.2,.2,.2],1);const q=L2W(S,cx,cz);for(let k=-2;k<=2;k++)solid(q[0]+Math.sin(S.rot)*0+Math.cos(S.rot)*k*1.2,q[1]-Math.sin(S.rot)*k*1.2,1.3)}
 for(let i=0;i<7;i++){const x=tr(-6,6),z=tr(-4,2);ID.box(G.fur,x,y+.5,z,1,1,1,[.55,.4,.25],1)}
 for(const x of[-15,15])lamp(G,x,10,y,[x>0?-1:1,0]);
 const d=L2W(S,0,4);PLACES.depot={x:d[0],z:d[1],name:'مستودع الشحن',S};
 finSet(S,G)}
buildTown();buildVillage();CS=null;buildDepot();
{const q=L2W(ST,7,3);PLACES.station={x:q[0],z:q[1],name:'محطة الوقود',S:ST}}
/* ── أطلس اللافتات ── */
const tAtlas=tex(1024,128*SG_N,(g,w,h)=>{SIGNS.forEach((sn,k)=>{const y=k*128;g.fillStyle=sn[1];g.fillRect(0,y,w,128);g.strokeStyle=sn[2];g.lineWidth=7;g.strokeRect(8,y+8,w-16,112);let fs=84;g.font='bold '+fs+'px Tahoma,Arial,sans-serif';while(g.measureText(sn[0]).width>w-80&&fs>30){fs-=4;g.font='bold '+fs+'px Tahoma,Arial,sans-serif'}g.fillStyle=sn[2];g.textAlign='center';g.textBaseline='middle';g.fillText(sn[0],w/2,y+68)})},true);mSgn.t=tAtlas;
function drawTowns(){const n=M0.night||M0.rain;mGL.e=n?4:.12;mGL.c=n?[1,.78,.42]:[.2,.24,.28];mGD.e=n?.25:0;mSgn.e=n?2:.5;mLmp.e=n?5:1.2;drawDoors()}

function drawLife(){}function drawBeacons(){}
