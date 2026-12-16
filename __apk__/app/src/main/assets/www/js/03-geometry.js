"use strict";
/* ───── بناء المجسمات ───── */
class Geo{constructor(){this.v=[];this.i=[]}
 add(p,n,u,c){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2]);return this.v.length/11-1}
 quad(a,b,c,d,col=[1,1,1],uv=[[0,0],[1,0],[1,1],[0,1]],n){if(!n){const e=sub(c,a),f=sub(d,b);n=norm(cross(e,f))}const k=[a,b,c,d].map((p,q)=>this.add(p,n,uv[q],col));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 grid(nu,nv,f){const base=this.v.length/11,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const at=(a,b)=>P[clamp(b,0,nv)*(nu+1)+clamp(a,0,nu)].p;const o=P[j*(nu+1)+i];let n=o.n||norm(cross(sub(at(i+1,j),at(i-1,j)),sub(at(i,j+1),at(i,j-1))));this.add(o.p,n,o.u||[i/nu,j/nv],o.c||[1,1,1])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+nu+1;this.i.push(a,a+1,b,a+1,b+1,b)}}
 box(cx,cy,cz,sx,sy,sz,c){const p=(a,b,d)=>[cx+a*sx/2,cy+b*sy/2,cz+d*sz/2];for(const[a,b,d,e]of[[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],[p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)],[p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],[p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],[p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)]])this.quad(a,b,d,e,c)}
 tube(A,B,r0,r1,n,c=[1,1,1],vr=1){const d=norm(sub(B,A)),s=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s);this.grid(n,1,(u,v)=>{const a=u*TAU,r=v?r1:r0,q=v?B:A,m=[0,1,2].map(k=>s[k]*Math.cos(a)+t[k]*Math.sin(a));return{p:[q[0]+m[0]*r,q[1]+m[1]*r,q[2]+m[2]*r],n:m,u:[u*2,v*vr],c}})}
 mesh(){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,3,32]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o)});const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(this.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,vb,ib,n:this.i.length}}}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};

const rm=new Geo();rm.grid(8,SEG,(u,v)=>{const i=Math.round(v*SEG)%SEG,p=road[i],o=(u-.5)*10.4,c=1-Math.abs(u-.5)*2;return{p:[p.x-p.tz*o,p.y+.02+.05*c-(c<.05?.18:0),p.z+p.tx*o],n:[0,1,0],u:[u,v*SEG/14]}});
const mRoad=rm.mesh();

/* الأشجار */
function card(G,c,a,b,col,n){const p=(s,t)=>[c[0]+a[0]*s+b[0]*t,c[1]+a[1]*s+b[1]*t,c[2]+a[2]*s+b[2]*t];G.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,[[0,1],[1,1],[1,0],[0,0]],n)}
function broadTree(){const w=new Geo(),l=new Geo(),th=rnd(3.2,4.4);w.tube([0,-.3,0],[0,.5,0],.48,.3,9,[1,1,1],.4);w.tube([0,.5,0],[rnd(-.2,.2),th,rnd(-.2,.2)],.3,.2,9,[1,1,1],2);w.tube([0,th,0],[rnd(-.4,.4),th+2.4,rnd(-.4,.4)],.2,.06,7);const tips=[[0,th+2.8,0]];for(let k=0;k<6;k++){const a=k*TAU/6+rnd(-.4,.4),y=rnd(th*.7,th+.9),r=rnd(1.5,2.7),e=[Math.cos(a)*r,y+rnd(.7,2),Math.sin(a)*r];w.tube([0,y,0],e,.12,.035,6);tips.push(e,[e[0]*.55,e[1]+.5,e[2]*.55])}
 const cy=th+1.4;for(const t of tips)for(let k=0;k<9;k++){const c=[t[0]+rnd(-.8,.8),t[1]+rnd(-.6,.8),t[2]+rnd(-.8,.8)],n=norm([c[0],(c[1]-cy)*1.3+.5,c[2]]),a=norm([rnd(-1,1),rnd(-.6,.6),rnd(-1,1)]),b=norm(cross(a,norm([rnd(-1,1),1,rnd(-1,1)]))),s=rnd(.6,1),g=clamp(.72+(c[1]-th)*.13,.55,1.2);card(l,c,a.map(v=>v*s),b.map(v=>v*s),[g,g,g*.92],n)}return[w.mesh(),l.mesh()]}
function pineTree(){const w=new Geo(),l=new Geo(),h=rnd(9,13);w.tube([0,-.3,0],[0,h,0],.28,.03,8,[.85,.8,.8],6);const tiers=17;for(let t=0;t<tiers;t++){const f=t/tiers,y=1.8+f*(h-2),len=lerp(3.1,.55,f),nb=7;for(let k=0;k<nb;k++){const a=k*TAU/nb+t*.8+rnd(-.25,.25),dx=Math.cos(a),dz=Math.sin(a),L=len*rnd(.8,1.15),drop=rnd(.22,.45),half=[dx*L/2,-L*drop/2,dz*L/2],side=[-dz*L*.3,rnd(-.1,.1),dx*L*.3],g=.6+f*.5;card(l,[half[0],y+half[1],half[2]],half,side,[g,g,g],norm([dx*.6,1,dz*.6]))}}
 for(let k=0;k<4;k++){const a=k*PI/4;card(l,[0,h-.1,0],[0,.9,0],[Math.cos(a)*.45,0,Math.sin(a)*.45],[1,1,1],norm([Math.cos(a),.6,Math.sin(a)]))}return[w.mesh(),l.mesh()]}
const protos=[broadTree(),broadTree(),broadTree(),pineTree(),pineTree()];
const bush=new Geo();for(let k=0;k<22;k++){const c=[rnd(-.7,.7),rnd(.15,.9),rnd(-.7,.7)],a=norm([rnd(-1,1),rnd(-.5,.5),rnd(-1,1)]),b=norm(cross(a,[rnd(-1,1),1,rnd(-1,1)])),s=rnd(.35,.6),g=rnd(.7,1.1);card(bush,c,a.map(v=>v*s),b.map(v=>v*s),[g,g,g],norm([c[0],c[1]+.3,c[2]]))}const mBush=bush.mesh();
function cross2(w,h){const g=new Geo();for(let k=0;k<3;k++){const a=k*PI/3;card(g,[0,h,0],[Math.cos(a)*w,0,Math.sin(a)*w],[0,h,0],[1,1,1],[0,1,0])}return g.mesh()}
const mTuft=cross2(.42,.28),mFlower=cross2(.3,.24);
const rk=new Geo();rk.grid(14,10,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,d=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)],r=.7+noise(d[0]*2.3+9,d[2]*2.3+d[1]*3)*.6,k=.8+noise(d[0]*7,d[1]*7+d[2]*5)*.5;return{p:[d[0]*r,d[1]*r*.65,d[2]*r],u:[u*3,v*2],c:[k*1.25,k*1.35,k*1.4]}});const mRock=rk.mesh();
/* كوخ خشبي من جذوع حقيقية + أعمدة عاكسة */
const mCab=(()=>{const W=new Geo(),R=new Geo(),D=new Geo(),G=new Geo(),{hx,hz,r,rows,sp,yT,yR}=CAB;
 D.box(0,-.3,0,hx*2+.5,1.3,hz*2+.5,[.17,.155,.14]);
 for(let k=0;k<rows;k++){const y=.35+k*sp;for(const s of[-1,1]){W.tube([-hx-.4,y,s*hz],[hx+.4,y,s*hz],r,r,8,[1,1,1],hx*1.1);W.tube([s*hx,y+sp/2,-hz-.4],[s*hx,y+sp/2,hz+.4],r,r,8,[1,1,1],hz*1.1)}}
 const X=hx+.7,Z=hz+.9,yE=yT-.1;
 R.quad([-X,yE,Z],[X,yE,Z],[X,yR,0],[-X,yR,0]);R.quad([X,yE,-Z],[-X,yE,-Z],[-X,yR,0],[X,yR,0]);
 for(const s of[-1,1])R.quad([s*hx,yT,-hz],[s*hx,yT,hz],[s*hx,yR-.05,0],[s*hx,yR-.05,0],[.8,.65,.5]);
 const zf=hz+r+.03,xf=hx+r+.03,winF=(x,y,z)=>{D.box(x,y,z,1.06,.96,.06,[.15,.09,.05]);G.box(x,y,z,.9,.8,.09,[1,1,1])},winS=(x,y,z)=>{D.box(x,y,z,.06,.96,1.06,[.15,.09,.05]);G.box(x,y,z,.09,.8,.9,[1,1,1])};
 D.box(-.9,1.35,zf,1.0,2.0,.07,[.17,.1,.06]);D.box(-.55,1.3,zf+.05,.07,.12,.06,[.75,.65,.3]);D.box(-.9,.12,zf+.42,1.6,.25,.85,[.3,.24,.18]);
 winF(1.5,1.7,zf);winF(-2.3,1.7,zf);winF(0,1.7,-zf);for(const s of[-1,1])winS(s*xf,1.7,0);
 D.box(1.9,yT-.2+1.175,-.6,.62,2.35,.62,[.42,.4,.38]);D.box(1.9,yR+.72,-.6,.76,.08,.76,[.3,.29,.28]);
 const wd=[.3,.2,.12];D.box(0,.37,0,5.9,.04,4.7,[.32,.21,.12]);D.box(0,.4,.2,2.6,.01,1.8,[.45,.15,.12]);
  D.box(-2,.65,-1.5,1.5,.3,2.2,[.22,.13,.07]);D.box(-2,.88,-1.5,1.4,.18,2.05,[.76,.73,.67]);D.box(-2,1,-1.1,1.42,.07,1.4,[.45,.1,.08]);D.box(-2,1.02,-2.3,.9,.13,.45,[.92,.9,.84]);D.box(-2,1,-2.62,1.6,.9,.08,[.2,.12,.07]);
  D.box(.9,1.05,-1.2,1.5,.08,.9,wd);for(const x of[.25,1.55])for(const z of[-1.55,-.85])D.box(x,.72,z,.08,.66,.08,wd);
  D.box(.9,.75,.1,.5,.06,.5,wd);D.box(.9,.55,.1,.06,.34,.06,wd);D.box(-.2,.75,-.4,.5,.06,.5,wd);D.box(-.2,.55,-.4,.06,.34,.06,wd);
  D.box(2.55,.95,-1.8,.7,1.1,.7,[.05,.05,.05]);D.box(2.55,1.55,-1.8,.2,.9,.2,[.06,.06,.06]);D.box(.3,1.95,-2.38,2.4,.05,.3,wd);D.box(1.9,1.12,-1.2,.3,.16,.3,[.8,.7,.3]);
  return{W:W.mesh(),R:R.mesh(),D:D.mesh(),G:G.mesh()}})();
const mPost=(()=>{const g=new Geo();g.tube([0,-.2,0],[0,1.0,0],.05,.05,8,[.88,.88,.85]);g.tube([0,.62,0],[0,.8,0],.056,.056,8,[1.3,.75,.05]);return g.mesh()})();

/* توزيع النباتات في مربعات */
const CH=24,chunks=new Map(),solids=new Map(),shade=new Float32Array(N*N),TREES=[];
const chunk=(x,z)=>{const i=Math.floor(x/CH),j=Math.floor(z/CH),k=i+','+j;return chunks.get(k)||chunks.set(k,{x:(i+.5)*CH,z:(j+.5)*CH,l:{}}).get(k)};
const put=(type,x,z,s,y=0,rot)=>{if(type!='cabin'&&type!='post'&&nearCab(x,z,7))return;const l=chunk(x,z).l;(l[type]||(l[type]=[])).push(x,surface(x,z)+y,z,s,rot===undefined?rnd(0,TAU):rot)};
const solid=(x,z,r)=>{const k=Math.floor(x/8)+','+Math.floor(z/8);(solids.get(k)||solids.set(k,[]).get(k)).push([x,z,r])};
for(const c of CABINS){put('cabin',c.x,c.z,1,.05,c.rot);const cs=Math.cos(c.rot),sn=Math.sin(c.rot),pt=(lx,lz)=>[c.x+cs*lx+sn*lz,c.z-sn*lx+cs*lz];
 for(let lx=-3.2;lx<=3.21;lx+=1.1)for(const lz of[-2.6,2.6]){if(lz>0&&Math.abs(lx+1)<.2)continue;const q=pt(lx,lz);solid(q[0],q[1],.6)}
 for(let lz=-1.5;lz<=1.51;lz+=1.1)for(const lx of[-3.25,3.25]){const q=pt(lx,lz);solid(q[0],q[1],.6)}
 const q=pt(1.9,-.6);c.ch=[q[0],c.y+CAB.yR+.8,q[1]];for(const[lx,lz,r]of[[-2,-1,.75],[-2,-2,.75],[.9,-1.2,.8],[2.55,-1.8,.45]]){const w=pt(lx,lz);solid(w[0],w[1],r)}c.bed=pt(-.9,-1.2)}
for(let x=-HALF+15;x<HALF-15;x+=6.1)for(let z=-HALF+15;z<HALF-15;z+=6.1){const px=x+rnd(-2.6,2.6),pz=z+rnd(-2.6,2.6),d=nearRoad(px,pz).d;if(d<8.5||(px-road[0].x)**2+(pz-road[0].z)**2<225||nearCab(px,pz,13))continue;if(fbm(px/45+40,pz/45)<.34&&d<60)continue;const type=fbm(px/70,pz/70+20)>.52?3+(rnd()<.5):rnd(0,3)|0,s=rnd(.75,1.25);put('t'+type,px,pz,s,-.1);TREES.push([px,pz,s,type>=3]);solid(px,pz,.34*s)}
const A2=WS*WS*.7,R0=HALF-30;
for(let k=0;k<5200*A2;k++){const x=rnd(-R0,R0),z=rnd(-R0,R0);if(nearRoad(x,z).d>6.5)put('bush',x,z,rnd(.5,1.3),-.1)}
for(let k=0;k<700*A2;k++){const x=rnd(-R0,R0),z=rnd(-R0,R0),d=nearRoad(x,z).d;if(d>6){const s=rnd(.25,1.2);put('rock',x,z,s,s*.1);if(s>.55)solid(x,z,s*.85)}}
for(let k=0;k<9000*A2;k++){const x=rnd(-R0-5,R0+5),z=rnd(-R0-5,R0+5);if(nearRoad(x,z).d>6&&fbm(x/23,z/23+7)>.47)put('fern',x,z,rnd(.6,1.3),-.05)}
for(let k=0;k<170*A2;k++){const x=rnd(-HALF+50,HALF-50),z=rnd(-HALF+50,HALF-50);if(nearRoad(x,z).d>9){put('log',x,z,rnd(.7,1.2),.05)}}
for(let k=0;k<115000*A2;k++){const x=rnd(-HALF+40,HALF-40),z=rnd(-HALF+40,HALF-40),d=nearRoad(x,z).d;if(d>5.1)put(rnd()<.035?'flower':'tuft',x,z,rnd(.6,1.3),-.04)}
for(let i=0;i<SEG;i+=1){const p=road[i];for(const s of[-1,1])for(let k=0;k<3;k++){const o=s*rnd(5.2,8);put('tuft',p.x-p.tz*o+rnd(-1,1),p.z+p.tx*o+rnd(-1,1),rnd(.5,1.1),-.04)}}
/* ظل المظلة على أرض الغابة */
for(const[x,z,s,pine]of TREES){const R=(pine?3.4:4.6)*s,ci=(x+HALF)/STEP,cj=(z+HALF)/STEP,n=Math.ceil(R/STEP);for(let j=(cj-n)|0;j<=cj+n+1;j++)for(let i=(ci-n)|0;i<=ci+n+1;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i-ci,j-cj)*STEP/R;if(d<1)shade[j*N+i]=Math.min(1,shade[j*N+i]+(1-d*d)*.75)}}
/* حواجز الطريق في المنحدرات + أعمدة عاكسة */
const mRails=(()=>{const G=new Geo(),P=new Geo(),mask=[new Uint8Array(SEG),new Uint8Array(SEG)],pos=(i,o,h)=>{const p=road[i%SEG];return[p.x-p.tz*o,p.y+h,p.z+p.tx*o]};
 [-1,1].forEach((s,si)=>{const fl=road.map(p=>{const o=s*8.5;return p.y-ground(p.x-p.tz*o,p.z+p.tx*o)>1.25}),dl=fl.map((_,i)=>{for(let j=-8;j<=8;j++)if(fl[(i+j+SEG)%SEG])return true;return false}),st=dl.indexOf(false);if(st<0)return;
  for(let k=0;k<SEG;){if(!dl[(st+k)%SEG]){k++;continue}let len=0;while(k+len<SEG&&dl[(st+k+len)%SEG])len++;
   if(len>=14)for(let m=0;m<len;m++){const a=(st+k+m)%SEG,b=(a+1)%SEG,o=s*6.2,q=s*6.34;mask[si][a]=1;
    G.quad(pos(a,o,.46),pos(b,o,.46),pos(b,o,.92),pos(a,o,.92));G.quad(pos(a,q,.46),pos(b,q,.46),pos(b,q,.92),pos(a,q,.92));G.quad(pos(a,o,.92),pos(b,o,.92),pos(b,q,.92),pos(a,q,.92));
    if(m%4==0){const A=pos(a,s*6.27,-.5),B=pos(a,s*6.27,.92);P.tube(A,B,.07,.07,6);if(m%8==0)solid(A[0],A[2],.32)}}
   k+=len}});
 return{g:G.mesh(),p:P.mesh(),mask}})();
for(let i=0;i<SEG;i+=13)for(const[si,s]of[[0,-1],[1,1]]){if(mRails.mask[si][i])continue;const p=road[i],o=s*5.95;put('post',p.x-p.tz*o,p.z+p.tx*o,1,-.05,0)}
const terrain=new Geo();terrain.grid(N-1,N-1,(u,v)=>{const i=Math.round(u*(N-1)),j=Math.round(v*(N-1)),x=-HALF+i*STEP,z=-HALF+j*STEP,h=H[j*N+i],nx=H[j*N+Math.max(i-1,0)]-H[j*N+Math.min(i+1,N-1)],nz=H[Math.max(j-1,0)*N+i]-H[Math.min(j+1,N-1)*N+i];const rd=RD[j*N+i],dirt=Math.max(1-sm(5,8,rd),sm(.6,.78,fbm(x/11,z/11))*.6),k=.7+fbm(x/19+3,z/19)*.6,sd=shade[j*N+i],w=clamp(Math.max(sd*1.1,dirt),0,1),ao=1-sd*.2,m=norm([nx,2*STEP,nz]);return{p:[x,h,z],n:m.map(a=>a*(1+w)),u:[x/4,z/4],c:[k*ao,k*ao*(.95+fbm(x/7,z/7)*.12),k*ao*.9]}});
const mTerrain=terrain.mesh(),tiles=[];{const T=32,ix=(i,j)=>j*N+i;const mk=(a,b,st)=>{const o=[];for(let j=b;j<b+T;j+=st)for(let i=a;i<a+T;i+=st){const p=ix(i,j),q=ix(i+st,j),u=ix(i,j+st),v=ix(i+st,j+st);o.push(p,q,u,q,v,u)}const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,mTerrain.vb);[[0,3,0],[1,3,12],[2,2,24],[3,3,32]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,f)});const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(o),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:o.length}};for(let b=0;b<N-1;b+=T)for(let a=0;a<N-1;a+=T)tiles.push({x:-HALF+(a+T/2)*STEP,z:-HALF+(b+T/2)*STEP,hi:mk(a,b,1),lo:mk(a,b,2)})}
/* سراخس وجذوع ساقطة */
const fern=new Geo();for(let k=0;k<9;k++){const a=k*TAU/9+rnd(-.3,.3),L=rnd(.7,1.15),up=rnd(.45,.85),dx=Math.cos(a),dz=Math.sin(a);fern.grid(1,4,(u,v)=>{const d=v*L,w=(u-.5)*.34;return{p:[dx*d-dz*w,Math.sin(v*2.3)*up*.75+.03,dz*d+dx*w],n:norm([dx*(v-.4),1,dz*(v-.4)]),u:[u,1-v]}})}const mFern=fern.mesh();
const lg=new Geo();lg.tube([-2,.22,0],[2,.3,.3],.3,.24,10,[.9,1,.8],3);lg.tube([.3,.3,.05],[1,1,.6],.09,.02,6);const mLog=lg.mesh();
/* صور الأشجار البعيدة: تُرسم من مجسماتنا نفسها */
const IW=256,IH=384;const boxes=[[10,12.6],[10,12.6],[10,12.6],[7,13.8],[7,13.8]];
const impQuad=boxes.map(([w,h])=>{const g=new Geo();g.quad([-w/2,-.3,0],[w/2,-.3,0],[w/2,h,0],[-w/2,h,0],[1,1,1],[[0,0],[1,0],[1,1],[0,1]],[0,1,0]);return g.mesh()});

/* القوائم المرئية: مخزن واحد لكل نوع */
function inst(mesh,buf){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vb);[[0,3,0],[1,3,12],[2,2,24],[3,3,32]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ib);gl.bindBuffer(gl.ARRAY_BUFFER,buf);[[4,4,0],[5,1,16]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,20,o);gl.vertexAttribDivisor(l,1)});gl.bindVertexArray(null);return{vao,n:mesh.n,count:0}}
const mats={bark:{t:tBark},leaf:{t:tLeaf,k:1},pine:{t:tPine,k:1},tuft:{t:tTuft,k:1,fade:GD},flower:{t:tFlower,k:1,fade:GD},fern:{t:tFern,k:1,fade:FD},rock:{t:tBark},log:{t:tBark}};
Object.assign(mats,{cabwood:{t:tBark,c:[1.15,.88,.66]},cabroof:{t:tBark,c:[.5,.34,.26]},cabdark:{t:white},cabwin:{t:white,k:2,c:[.07,.09,.11]},post:{t:white},rail:{t:white,k:2,c:[.62,.64,.66]},rpost:{t:white,c:[.4,.33,.27]}});
function list(parts){const buf=gl.createBuffer(),L={buf,data:new Float32Array(1<<15),n:0,items:parts.map(([m,mat])=>({m:inst(m,buf),mat}))};return L}
const push=(L,a,o)=>{if((L.n+1)*5>L.data.length){const d=new Float32Array(L.data.length*2);d.set(L.data);L.data=d}const D=L.data,q=L.n*5;D[q]=a[o];D[q+1]=a[o+1];D[q+2]=a[o+2];D[q+3]=a[o+3];D[q+4]=a[o+4];L.n++};
const nearL={},farL=[],shL={};
const parts=t=>t[0]=='t'&&t.length==2?[[protos[+t[1]][0],mats.bark],[protos[+t[1]][1],+t[1]<3?mats.leaf:mats.pine]]:t=='cabin'?[[mCab.W,mats.cabwood],[mCab.R,mats.cabroof],[mCab.D,mats.cabdark],[mCab.G,mats.cabwin]]:t=='post'?[[mPost,mats.post]]:t=='bush'?[[mBush,mats.leaf]]:t=='rock'?[[mRock,mats.rock]]:t=='log'?[[mLog,mats.log]]:t=='fern'?[[mFern,mats.fern]]:[[t=='tuft'?mTuft:mFlower,mats[t]]];
const TYPES=['t0','t1','t2','t3','t4','bush','rock','log','fern','tuft','flower','cabin','post'],DIST={bush:[34,58,85][Q],rock:110,log:90,fern:FD,tuft:GD,flower:GD,cabin:170,post:85};
for(const t of TYPES){nearL[t]=list(parts(t));if(t!='tuft'&&t!='flower'&&t!='fern')shL[t]=list(parts(t))}
for(let p=0;p<5;p++)farL[p]=list([[impQuad[p],{k:6}]]);
let cull={x:1e9,z:0,a:0,c:0},vf=1;
function rebuild(ex,ez,fx,fz,half){const ang=Math.atan2(fx,fz);if(Math.hypot(ex-cull.x,ez-cull.z)<2.5&&Math.abs(Math.atan2(Math.sin(ang-cull.a),Math.cos(ang-cull.a)))<.14&&Math.abs(half-cull.c)<.1)return;cull={x:ex,z:ez,a:ang,c:half};
 const cosH=Math.cos(Math.min(half+.22,PI)),all=[...Object.values(nearL),...farL,...Object.values(shL)];for(const L of all)L.n=0;
 for(const c of chunks.values()){const cd=Math.hypot(c.x-ex,c.z-ez);if(cd>245)continue;for(const t in c.l){const tree=t.length==2,max=tree?232*Math.min(1,.55+vf*.45):DIST[t]*(t=='cabin'||t=='post'?1:vf);if(cd>max+18)continue;const a=c.l[t];for(let o=0;o<a.length;o+=5){const dx=a[o]-ex,dz=a[o+2]-ez,d=Math.sqrt(dx*dx+dz*dz);if(shL[t]&&d<SHD*vf)push(shL[t],a,o);if(d>max||(d>14&&(dx*fx+dz*fz)/d<cosH-(tree?7:2)/d))continue;if(tree&&d>NEAR*vf)push(farL[+t[1]],a,o);else push(nearL[t],a,o)}}}
 for(const L of all){gl.bindBuffer(gl.ARRAY_BUFFER,L.buf);if(L.data.length>(L.cap||0)){L.cap=L.data.length;gl.bufferData(gl.ARRAY_BUFFER,L.cap*4,gl.DYNAMIC_DRAW)}if(L.n)gl.bufferSubData(gl.ARRAY_BUFFER,0,L.data,0,L.n*5);for(const it of L.items)it.m.count=L.n}}
