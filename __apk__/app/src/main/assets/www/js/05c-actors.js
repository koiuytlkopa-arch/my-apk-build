"use strict";
/* ═══ BKOR · شخصيات NPC وحيوانات — مجسمات مرسومة بالكود وحركة وجداول يومية ═══ */
const NPCS=[],DEER=[],SC=s=>new Float32Array([s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1]);
const loft=(g,prof,n,col,cx,cz)=>g.grid(n,prof.length-1,(u,v)=>{const k=Math.round(v*(prof.length-1)),q=prof[k],a=u*TAU;return{p:[(cx||0)+Math.cos(a)*q[1],q[0],(cz||0)+Math.sin(a)*q[2]],c:col||[1,1,1]}});
const ellip=(g,cx,cy,cz,rx,ry,rz,col,n)=>g.grid(n||10,8,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return{p:[cx+Math.cos(b)*Math.cos(a)*rx,cy+Math.sin(b)*ry,cz+Math.cos(b)*Math.sin(a)*rz],c:col||[1,1,1]}});
const NM=(()=>{const m={},g=()=>new Geo();let a;
 a=g();loft(a,[[.9,.165,.105],[1.02,.15,.1],[1.24,.155,.1],[1.42,.185,.11],[1.5,.17,.1],[1.55,.07,.06]],12);m.torso=a.mesh();
 a=g();loft(a,[[0,.092,.095],[-.42,.075,.078],[-.86,.052,.058],[-.88,.05,.056]],9);ID.box(a,0,-.9,.05,.11,.07,.26,[.1,.09,.08]);m.leg=a.mesh();
 a=g();loft(a,[[0,.055,.055],[-.3,.047,.047]],8);m.sleeve=a.mesh();
 a=g();loft(a,[[-.3,.04,.04],[-.52,.032,.032]],7);ellip(a,0,-.56,0,.04,.05,.04,[1,1,1],7);m.hand=a.mesh();
 a=g();ellip(a,0,.12,0,.088,.108,.1,[1,1,1],11);ID.box(a,0,.11,.1,.03,.045,.04,[.95,.9,.9]);loft(a,[[-.02,.04,.04],[.06,.036,.036]],7);m.head=a.mesh();
 a=g();for(const s of[-1,1]){ID.box(a,s*.036,.145,.094,.026,.016,.01,[.04,.03,.03]);ID.box(a,s*.036,.17,.092,.04,.007,.01,[.05,.03,.02])}ID.box(a,0,.065,.092,.04,.007,.01,[.4,.12,.1]);m.face=a.mesh();
 a=g();ellip(a,0,.15,-.012,.099,.095,.108,[1,1,1],10);ID.box(a,0,.2,.09,.17,.035,.03,[1,1,1]);m.hair=a.mesh();
 a=g();ellip(a,0,.12,-.045,.108,.15,.098,[1,1,1],10);loft(a,[[.08,.105,.1],[-.1,.1,.09],[-.28,.09,.075]],10,[1,1,1],0,-.06);ellip(a,0,.16,0,.1,.09,.11,[1,1,1],9);m.hairL=a.mesh();
 a=g();loft(a,[[.2,.108,.112],[.265,.1,.105],[.3,.01,.01]],12);ID.box(a,0,.21,.11,.18,.02,.1,[.7,.7,.7]);m.cap=a.mesh();
 a=g();a.quad([-.15,1.44,.112],[.15,1.44,.112],[.15,.95,.1],[-.15,.95,.1],[1,1,1],undefined,[0,0,1]);m.apron=a.mesh();
 a=g();a.quad([-.025,1.48,.116],[.025,1.48,.116],[.03,1.1,.104],[-.03,1.1,.104],[1,1,1],undefined,[0,0,1]);m.tie=a.mesh();
 a=g();loft(a,[[1.52,.1,.09],[1.46,.12,.12],[1.38,.17,.14]],10);m.scarf=a.mesh();
 return m})();
const FACE={t:white,c:[.9,.9,.9]};
const SKINS=[[.75,.42,.28],[.55,.3,.18],[.33,.17,.1],[.82,.55,.4],[.2,.1,.06]],HAIRS=[[.02,.015,.01],[.1,.05,.02],[.3,.2,.1],[.5,.5,.5],[.03,.02,.02]];
const SHIRTS=[[.5,.1,.08],[.1,.2,.45],[.15,.4,.2],[.6,.45,.1],[.5,.5,.5],[.7,.6,.5],[.35,.12,.3],[.08,.3,.35],[.75,.75,.7],[.25,.25,.28]],PANTS=[[.05,.07,.15],[.12,.1,.08],[.2,.2,.22],[.3,.22,.12],[.04,.04,.05]];
const NAMES=['يوسف','ريم','عمر','هدى','كريم','سلمى','باسل','دانة','طارق','لينا','زياد','مها','جود','رامي','نادين'],LINES=['صباح الخير! الطقس اليوم جميل.','انتبه من كاميرات السرعة عند مدخل البلدة، المخالفة ٧٥ عملة!','سمعت أن مستودع الشحن يبحث عن سائقين.','المطر يجعل الطريق زلقاً، قُد ببطء.','لا تنسَ تعبئة الوقود قبل السفر الطويل.','في الغابة غزلان كثيرة، لكن الصيد قرب البلدة ممنوع!','الفندق مريح إن تأخر بك الوقت.','لا تقد وأنت متعب، النوم ضروري يا صديقي!','الخبز الطازج في المخبز لا يُقاوَم.','هل زرت الجسر عند الجدول؟ منظر رائع.','البنك يُقرِض بفائدة لكن احذر الديون.','السوبرماركت يغلق عند العاشرة مساءً.','في الليل تخرج الذئاب… خذ حذرك.'];
const mkLook=(o)=>{o=o||{};const rd=a=>a[(RN()*a.length)|0];return Object.assign({sh:rd(SHIRTS),pn:rd(PANTS),sk:(RN()*5)|0,ha:rd(HAIRS),f:RN()<.45?1:0},o)};
function mkMats(L){const sk=SKINS[L.sk%5];return{skin:{t:white,c:sk},shirt:{t:white,c:L.sh},pants:{t:white,c:L.pn},hair:{t:white,c:L.ha},cap:L.cap?{t:white,c:L.cap}:null,ap:L.ap?{t:white,c:L.ap}:null,tie:L.tie?{t:white,c:L.tie}:null,scarf:L.scarf?{t:white,c:L.scarf}:null}}
function mkNPC(o){const L=o.look||mkLook(),n=Object.assign({x:0,z:0,y:0,yaw:0,ph:Math.random()*6,amp:0,sc:1,state:'in',path:null,pi:0,t:0,down:0,look:L,m:mkMats(L),name:'مواطن',role:'civ',vis:true,talkT:0,spd:1.25},o);NPCS.push(n);return n}
/* ── شبكة الأرصفة وتخطيط المسارات ── */
function netPlan(S,A,B){const c=S.net.c,P=p=>{const r=[[p[0],-c,Math.abs(p[1]+c)],[p[0],c,Math.abs(p[1]-c)],[-c,p[1],Math.abs(p[0]+c)],[c,p[1],Math.abs(p[0]-c)]];let b=0;for(let i=1;i<4;i++)if(r[i][2]<r[b][2])b=i;const q=r[b];if(b>=2&&Math.abs(q[1])<c)q[1]=q[1]<0?-c:c;return{p:[q[0],q[1]],z:b<2}};
 const pa=P(A),pb=P(B),nodes=[];for(const sx of[-1,1])for(const sz of[-1,1])nodes.push([sx*c,sz*c]);
 const all=[A,pa.p,pb.p,B],N=nodes.concat([pa.p,pb.p]),ia=4,ib=5,adj=N.map(()=>[]),ed=(i,j)=>{const d=Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1]);adj[i].push([j,d]);adj[j].push([i,d])};
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(nodes[i][0]==nodes[j][0]||nodes[i][1]==nodes[j][1])ed(i,j);
 const link=(k,pp)=>{const p=pp.p;if(pp.z){const zs=p[1];for(const sx of[-1,1])if(Math.abs(p[0])<=c||Math.sign(p[0])==sx)ed(k,nodes.findIndex(n=>n[0]==sx*c&&n[1]==zs))}else{const xs=p[0];ed(k,nodes.findIndex(n=>n[0]==xs&&n[1]==Math.sign(p[1])*c))}};link(ia,pa);link(ib,pb);
 const dist=N.map(()=>1e9),prev=N.map(()=>-1),done=N.map(()=>0);dist[ia]=0;for(let it=0;it<N.length;it++){let u=-1;for(let i=0;i<N.length;i++)if(!done[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]>=1e9)break;done[u]=1;for(const[v,d]of adj[u])if(dist[u]+d<dist[v]){dist[v]=dist[u]+d;prev[v]=u}}
 const pth=[];for(let k=ib;k>=0;k=prev[k]){pth.push(N[k]);if(k==ia)break}pth.reverse();return[A].concat(pth,[B]).map(q=>L2W(S,q[0],q[1]))}
TN.net={c:5.5};VL.net={c:3.2};
function mkPlan(n,tx,tz){const S=n.S,a=siteLocal(S,n.x,n.z);n.path=netPlan(S,a,[tx,tz]);n.pi=1;n.state='walk'}
function siteLocal(S,x,z){const dx=x-S.x,dz=z-S.z,c=Math.cos(S.rot),s=Math.sin(S.rot);return[c*dx-s*dz,s*dx+c*dz]}
/* ── إنشاء السكان ── */
function spawnPeople(){
 for(const s of STAFF){const q=s.B.L(s.x,s.z),w=L2W(s.S,q[0],q[1]),yw=wdir(s.S,s.B.s,s.B.c);mkNPC({x:w[0],z:w[1],y:s.S.y+.03,yaw:yw,y0:yw,S:s.S,role:s.role,name:s.name,hours:s.hours,look:mkLook(s.look),state:'stand',stf:true})}
 const mk=(S,count,cops)=>{const homes=HOMES.filter(h=>h.S==S);if(!homes.length)return;for(let i=0;i<count;i++){const h=homes[i%homes.length],L=mkLook(),n=mkNPC({S,home:h,name:NAMES[(i*7+S.i)%NAMES.length],look:L,sc:RN()<.12?.78:.94+RN()*.1,wake:5.5+RN()*3,bed:20.5+RN()*3,spd:1+RN()*.5});n.x=h.x*0;const w=L2W(S,h.x,h.z);n.x=w[0];n.z=w[1];n.y=S.y+.05;n.idle=RN()*30}
  for(let i=0;i<cops;i++){const L=mkLook({sh:[.12,.2,.42],pn:[.05,.07,.14],cap:[.08,.1,.22],f:0,sk:i%3});const n=mkNPC({S,role:'cop',name:'شرطي دورية',look:L,state:'patrol',spd:1.3,home:homes[0]});const w=L2W(S,S.net.c+i*2,S.net.c);n.x=w[0];n.z=w[1];n.y=S.y+.05;n.patrol=1}};
 mk(TN,12,2);mk(VL,5,0)}
const HRS=()=>GT%24;
function npcUpdate(dt){const h=HRS(),rain=M0.rain>0;
 for(const n of NPCS){const d2=(n.x-me.x)**2+(n.z-me.z)**2;
  if(n.stf){n.vis=!n.hours||hoursOpen(n.hours);if(n.vis&&d2<64){const a=Math.atan2(me.x-n.x,me.z-n.z);let d=a-n.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2)n.yaw+=d*Math.min(1,dt*3)}else{let d=n.y0-n.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));n.yaw+=d*Math.min(1,dt*2)}n.amp=0;continue}
  if(n.down>0){n.down-=dt;if(n.down<=0){n.down=0;n.state='stand';n.t=3}continue}
  if(d2<900&&n.state!='in'&&Math.abs(car.v)>3){const dd=Math.hypot(car.x-n.x,car.z-n.z);if(dd<1.7){n.down=14;n.vis=true;n.amp=0;if(window.onHitNPC)onHitNPC(n);continue}}
  n.vis=n.state!='in';
  if(n.state=='in'){if(h>=n.wake&&h<n.bed&&!(rain&&RN()<.7)){n.t-=dt;if(n.t<=0){const w=L2W(n.S,n.home.x,n.home.z);n.x=w[0];n.z=w[1];n.state='stand';n.t=2+RN()*4;n.amp=0}}continue}
  if(n.state=='patrol'){if(!n.path||n.pi>=n.path.length){const p=pk(n.S.pois);mkPlan(n,p.lx,p.lz);n.state='patrol'}}
  if(n.state=='stand'){n.amp*=.9;n.t-=dt;if(n.t<=0){if(h>=n.bed||h<n.wake||(rain&&RN()<.3)){mkPlan(n,n.home.x,n.home.z);n.goHome=1}else{const p=pk(n.S.pois);mkPlan(n,p.lx,p.lz);n.goHome=0}}}
  if(n.state=='walk'||n.state=='patrol'){const p=n.path[n.pi];if(!p){if(n.state=='patrol'){n.path=null}else{if(n.goHome){n.state='in';n.t=1;n.vis=false}else{n.state='stand';n.t=8+RN()*40}}continue}
   const dx=p[0]-n.x,dz=p[1]-n.z,l=Math.hypot(dx,dz),sp=n.spd*(rain?1.35:1)*dt;if(l<sp+.05){n.pi++}else{n.x+=dx/l*sp;n.z+=dz/l*sp;let a=Math.atan2(dx,dz)-n.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));n.yaw+=a*Math.min(1,dt*8);n.ph+=sp*5.2;n.amp+=(.62-n.amp)*Math.min(1,dt*6)}}
  n.y=surface(n.x,n.z)}}
function drawNPC(n){const sc=n.sc,bob=Math.abs(Math.sin(n.ph))*.025*n.amp,sw=Math.sin(n.ph)*n.amp,m=n.m;let b;
 if(n.down>0)b=mul(mul(trans(n.x,n.y+.18,n.z),ry(n.yaw)),mul(rx(-1.5),SC(sc)));else b=mul(mul(trans(n.x,n.y,n.z),ry(n.yaw)),SC(sc));
 const at=(x,y,z,r)=>mul(b,r?mul(trans(x,y,z),r):trans(x,y,z)),idl=Math.sin(time*1.7+n.x)*.025;
 draw(NM.torso,at(0,bob,0),m.shirt);draw(NM.head,at(0,1.52+bob,0),m.skin);draw(NM.face,at(0,1.52+bob,0),FACE);draw(n.look.f?NM.hairL:NM.hair,at(0,1.52+bob,0),m.hair);
 if(m.cap)draw(NM.cap,at(0,1.52+bob,0),m.cap);if(m.ap)draw(NM.apron,at(0,bob,0),m.ap);if(m.tie)draw(NM.tie,at(0,bob,0),m.tie);if(m.scarf)draw(NM.scarf,at(0,bob,0),m.scarf);
 for(const s of[-1,1]){draw(NM.leg,at(s*.095,.92+bob,0,rx(sw*s*.9)),m.pants);const ar=rx(-sw*s*.8+idl*s);draw(NM.sleeve,at(s*.225,1.46+bob,0,ar),m.shirt);draw(NM.hand,at(s*.225,1.46+bob,0,ar),m.skin)}}
function drawNPCs(){let k=0;const near=[];for(const n of NPCS){if(!n.vis)continue;const d=(n.x-me.x)**2+(n.z-me.z)**2;if(d<(P===depth?3600:8100))near.push([d,n])}near.sort((a,b)=>a[0]-b[0]);for(const[,n]of near){if(k++>18)break;drawNPC(n)}}
function npcTalk(n){let l;if(n.stf){l=({cop:1})[n.role]?'مرحباً، التزم بالقانون وستكون بخير.':'أهلاً بك!'}else l=LINES[(Math.random()*LINES.length)|0];say(n.name+': '+l);msgT=4.5;vib(10)}
function dynAct(){if(me.in)return null;let b=null,bd=5.8;for(const n of NPCS){if(!n.vis||n.down)continue;const d=(n.x-me.x)**2+(n.z-me.z)**2;if(d<bd){bd=d;b=n}}if(!b)return null;return b.act||(b.act={car:false,x:0,z:0,r:9,ui:()=>({i:'talk',t:'تحدّث',s:b.name}),fn:()=>npcTalk(b),label:()=>'اضغط E للتحدث'})}
/* ── الغزلان ── */
const DM=(()=>{const m={},g=()=>new Geo();let a;const brown=[.46,.3,.18],cream=[.8,.7,.55];
 a=g();ellip(a,0,.95,0,.27,.3,.62,brown,12);ellip(a,0,.88,0,.22,.2,.5,cream,10);loft(a,[[.98,.11,.12],[1.18,.09,.1],[1.42,.075,.085]],8,brown,0,.6);a.tube([0,1.18,.6],[0,1.46,.72],.085,.06,8,brown);ellip(a,0,1.5,.8,.085,.09,.17,brown,9);ID.box(a,0,1.48,.96,.05,.045,.05,[.1,.07,.06]);ID.box(a,.065,1.58,.74,.035,.1,.05,brown);ID.box(a,-.065,1.58,.74,.035,.1,.05,brown);ID.box(a,0,.98,-.65,.1,.14,.08,[.9,.88,.8]);m.body=a.mesh();
 a=g();a.tube([0,0,0],[0,-.5,.03],.065,.04,7,brown);a.tube([0,-.5,.03],[0,-.9,0],.04,.03,7,[.2,.14,.1]);m.leg=a.mesh();
 a=g();for(const s of[-1,1]){a.tube([s*.06,1.56,.78],[s*.16,1.85,.74],.018,.012,5,[.35,.3,.22]);a.tube([s*.16,1.85,.74],[s*.12,2.05,.82],.012,.01,5,[.35,.3,.22]);a.tube([s*.12,1.72,.76],[s*.26,1.86,.72],.01,.008,5,[.35,.3,.22])}m.antler=a.mesh();return m})();
const MD={t:white,c:[1,1,1]},MDa={t:white,c:[.9,.85,.7]};
function spawnDeer(){let k=0,tries=0;while(k<26&&tries++<900){const x=-(HALF-60)+RN()*(HALF-60)*2,z=-(HALF-60)+RN()*(HALF-60)*2;if(nearRoad(x,z).d<22||Math.hypot(x,z)>HALF-55)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+30))continue;if(CABINS.some(c=>Math.hypot(c.x-x,c.z-z)<25))continue;const g=1+((RN()*3)|0);for(let i=0;i<g&&k<26;i++){const dx=x+RN()*8-4,dz=z+RN()*8-4;DEER.push({x:dx,z:dz,y:surface(dx,dz),yaw:RN()*6.28,st:'graze',t:2+RN()*6,ph:0,amp:0,male:RN()<.4,dead:0,gone:0,tx:dx,tz:dz,sc:.9+RN()*.2,hit:0});k++}}}
function deerUpdate(dt){for(const d of DEER){if(d.dead){d.dead+=dt;continue}const dp=Math.hypot(me.x-d.x,me.z-d.z),dc=Math.hypot(car.x-d.x,car.z-d.z),scare=(dp<(me.in?0:13)||(dc<(Math.abs(car.v)>4?24:9)))||d.hit>0;if(d.hit>0)d.hit-=dt;
  if(scare&&d.st!='flee'){d.st='flee';d.t=5;const aw=dc<dp&&Math.abs(car.v)>4?Math.atan2(d.x-car.x,d.z-car.z):Math.atan2(d.x-me.x,d.z-me.z);d.yawT=aw+(RN()-.5)*.8}
  let sp=0;if(d.st=='flee'){sp=8.5;let a=d.yawT-d.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));d.yaw+=a*Math.min(1,dt*6);d.t-=dt;if(d.t<=0){d.st='graze';d.t=3+RN()*6}}
  else if(d.st=='walk'){sp=1.3;const dx=d.tx-d.x,dz=d.tz-d.z,l=Math.hypot(dx,dz);if(l<1){d.st='graze';d.t=3+RN()*8}else{let a=Math.atan2(dx,dz)-d.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));d.yaw+=a*Math.min(1,dt*3)}}
  else{d.t-=dt;if(d.t<=0){d.st='walk';const a=RN()*6.28,r=6+RN()*14;d.tx=d.x+Math.sin(a)*r;d.tz=d.z+Math.cos(a)*r}}
  if(sp){d.x+=Math.sin(d.yaw)*sp*dt;d.z+=Math.cos(d.yaw)*sp*dt;collide(d,.5);d.ph+=sp*dt*(d.st=='flee'?1.7:2.6);d.amp+=(Math.min(1,sp/4)-d.amp)*Math.min(1,dt*8)}else d.amp*=.9;d.y=surface(d.x,d.z)}}
function drawDeer(){for(const d of DEER){const dd=(d.x-me.x)**2+(d.z-me.z)**2;if(dd>(P===depth?3000:19000)||d.gone)continue;const s=d.sc;let b;
  if(d.dead){b=mul(mul(trans(d.x,d.y+.35,d.z),ry(d.yaw)),mul(rz(1.5),SC(s)))}else b=mul(mul(trans(d.x,d.y+.02,d.z),ry(d.yaw)),SC(s));
  const gr=d.st=='graze'&&!d.dead?mul(trans(0,0,0),rx(.0)):null;draw(DM.body,b,MD);if(d.male)draw(DM.antler,b,MDa);
  const sw=Math.sin(d.ph)*d.amp*.75;for(const[x,z,k]of[[.13,.45,1],[-.13,.45,-1],[.13,-.5,-1],[-.13,-.5,1]])draw(DM.leg,mul(b,mul(trans(x,.88,z),rx(d.dead?.4:sw*k))),MD)}}
function nearestDeer(maxd,cone){let b=null,bd=maxd*maxd;for(const d of DEER){if(d.dead)continue;const dx=d.x-me.x,dz=d.z-me.z,dd=dx*dx+dz*dz;if(dd<bd){const a=Math.atan2(dx,dz)-me.yaw,da=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(da<(cone||.6)){bd=dd;b=d}}}return b}
spawnPeople();spawnDeer();
