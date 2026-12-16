"use strict";
/*MOD*/
/* ───── عالم موسّع: محطة وقود، متجر تطوير، بلدة، جسر، أكواخ بداخلها سرير ───── */
let fuel=28,cash=150,noFuel=0;const up={eng:0,tire:0,tank:0},TK=()=>40+20*up.tank,PRICE=1.2,UPS=[['eng','محرك أقوى',300],['tire','إطارات وفرامل أفضل',200],['tank','خزان أكبر',250]];
const L2W=(s,x,z)=>[s.x+Math.cos(s.rot)*x+Math.sin(s.rot)*z,s.z-Math.sin(s.rot)*x+Math.cos(s.rot)*z];
const sRect=(s,cx,cz,hw,hd,r,gap)=>{for(let x=-hw;x<=hw+.01;x+=1.2)for(const z of[-hd,hd]){if(gap&&z==hd&&Math.abs(x)<gap)continue;const q=L2W(s,cx+x,cz+z);solid(q[0],q[1],r)}for(let z=-hd;z<=hd+.01;z+=1.2)for(const x of[-hw,hw]){const q=L2W(s,cx+x,cz+z);solid(q[0],q[1],r)}};
const flat=(g,x0,z0,x1,z1,y,c)=>g.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c,undefined,[0,1,0]);
const signTex=(t,bg,fg)=>tex(512,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle=fg;g.font='bold 68px Tahoma,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)},true);
const tWin=tex(128,128,g=>{g.fillStyle='#8f8a80';g.fillRect(0,0,128,128);for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle='#4b4a46';g.fillRect(i*64+9,j*64+11,46,42);g.fillStyle=(i+j)%2?'#ffd083':'#7fa8c4';g.fillRect(i*64+12,j*64+14,40,36);g.fillStyle='#3b3a37';g.fillRect(i*64+31,j*64+14,3,36)}});
const EM={t:white,e:.5},EL={t:white,e:2},TWm={t:tWin,e:0},SGm={t:null,e:1},SHm={t:null,e:1},GLm={k:3,a:.3},MW={t:white},WTr={k:3,a:.75};
const uvf=[[0,1],[1,1],[1,0],[0,0]],sq=(g,x0,x1,y0,y1,z)=>g.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[1,1,1],uvf,[0,0,1]);
const ST=SITES[0],TN=SITES[1],VL=SITES[2],DP=SITES[3],ACTS=[];
/* ── المحطة والمتجر ── */
{const A=new Geo(),E=new Geo(),G=new Geo(),Sg=new Geo(),Sh=new Geo(),b=(g,...a)=>g.box(...a),w=(cx,cz,sx,sz,h,c)=>A.box(cx,h/2,cz,sx,h,sz,c||[.8,.8,.78]),R=[.72,.06,.05],Wh=[.92,.92,.94],LED=[1,.97,.88],Y=[.95,.74,.1];
 flat(A,-14,-8,14,8,.03,[.4,.4,.4]);flat(A,-14,6.4,14,7.2,.04,Y);flat(A,-6.8,-14.8,6.8,-8.1,.05,[.7,.68,.64]);
 for(let x=-12;x<=12;x+=4)flat(A,x-.08,3.6,x+.08,6.2,.04,[.85,.85,.85]);
 flat(E,-7.6,-3.4,7.6,4.6,.05,[.55,.5,.38]);
 for(const x of[-6.8,6.8])for(const z of[-2.8,4])for(let k=0;k<4;k++)A.tube([x,k*1.18,z],[x,(k+1)*1.18,z],.27,.27,10,k%2?R:Wh);
 b(A,0,4.95,.6,16,.45,9.4,Wh);b(A,0,4.55,.6,16.2,.38,9.6,R);b(A,0,5.3,.6,16.2,.12,9.6,Y);
 b(E,0,4.55,5.42,16.3,.1,.05,LED);b(E,0,4.55,-4.22,16.3,.1,.05,LED);for(const s of[-1,1])b(E,s*8.12,4.55,.6,.05,.1,9.7,LED);
 for(const x of[-5,0,5])for(const z of[-1.5,2.6])b(E,x,4.7,z,1.1,.04,1.1,LED);
 for(const x of[-3,3]){b(A,x,.12,.6,1.5,.24,3.8,[.62,.62,.6]);b(A,x,.9,.6,.8,1.5,.5,Wh);b(A,x,1.8,.6,.84,.18,.54,R);b(A,x,1.97,.6,.5,.1,.3,[.1,.1,.1]);
  for(const s of[-1,1]){b(E,x,1.45,.6+s*.26,.5,.3,.02,[.3,1,.5]);b(E,x,.55,.6+s*.26,.5,.05,.02,[.3,.6,1]);A.tube([x+.42,1.2,.6+s*.1],[x+.5,.5,.6+s*.3],.03,.03,6,[.04,.04,.04])}
  b(E,x,2.1,.6,.4,.08,.2,[1,.9,.4]);b(A,x-1.3,.4,3.2,.2,.8,.2,Y);b(A,x+1.3,.4,3.2,.2,.8,.2,Y)}
 for(const[x,z]of[[-12.5,6],[12.5,6],[-12.5,-7.5],[12.5,-7.5]]){A.tube([x,0,z],[x,7,z],.1,.12,8,[.25,.25,.27]);b(A,x,7.1,z,1.3,.12,.5,[.2,.2,.22]);b(E,x,6.98,z,1.2,.06,.4,LED)}
 A.tube([-11,0,6.6],[-11,5.4,6.6],.2,.2,8,[.28,.28,.3]);sq(Sg,-13.6,-8.4,5.4,7.4,6.6);b(E,-11,5.3,6.55,5.2,.08,.04,[1,.8,.2]);
 w(0,-15,14.3,.3,3.6);w(-7,-11.5,.3,7,3.6);w(7,-11.5,.3,7,3.6);
 for(const s of[-1,1]){w(s*4.1,-8,5.8,.3,.9);b(A,s*4.1,3.3,-8,5.8,.6,.3);G.quad([s*1.3,.9,-8],[s*6.9,.9,-8],[s*6.9,3,-8],[s*1.3,3,-8],[1,1,1],undefined,[0,0,1]);b(E,s*4.1,3,-7.9,5.8,.05,.05,LED);b(A,s*1.25,1.5,-8,.12,3,.3,[.3,.3,.3])}
 b(A,0,3.3,-8,2.4,.6,.3);b(E,0,3,-7.9,2.4,.05,.05,[.4,.8,1]);b(A,0,3.85,-11.6,14.8,.3,8,[.28,.28,.3]);sq(Sh,-3.2,3.2,4,5.1,-7.6);b(E,0,3.98,-7.55,6.6,.04,.04,[1,.85,.4]);
 for(const x of[-3,3])for(const z of[-9.8,-13])b(E,x,3.62,z,1.6,.04,.6,LED);
 b(A,-3.5,.55,-12.4,4,1.1,.9,[.28,.18,.1]);b(A,-3.5,1.12,-12.4,4.1,.06,1,[.12,.08,.06]);b(A,-4.6,1.35,-12.4,.5,.35,.4,[.1,.1,.1]);b(E,-4.6,1.4,-12.18,.36,.2,.02,[.3,.9,1]);
 for(let i=0;i<3;i++){b(A,3,.6+i*.7,-14.6,5.6,.05,.5,[.5,.5,.5]);for(let k=0;k<7;k++)b(A,.5+k*.8,.8+i*.7,-14.6,.45,.32,.3,[[.8,.1,.08],[.9,.75,.1],[.1,.4,.8],[.15,.6,.25]][(k+i)%4])}
 b(A,6.5,1.1,-11,.8,2.2,2.6,[.85,.85,.88]);b(E,6.08,1.2,-11,.04,1.8,2.2,[.5,.8,1]);
 SGm.t=signTex('محطة وقود','#b3120c','#ffe9a0');SHm.t=signTex('متجر التطوير','#14324f','#ffd36b');
 ST.parts.push([A.mesh(),MW],[E.mesh(),EL],[Sg.mesh(),SGm],[Sh.mesh(),SHm]);ST.gl=G.mesh();
 sRect(ST,0,-11.5,7,3.5,.55,1.2);for(const x of[-3,3]){const q=L2W(ST,x,.6);solid(q[0],q[1],.65);ACTS.push({car:true,x:q[0],z:q[1],r:5.5,ok:()=>Math.abs(car.v)<3&&fuel<TK()-1,label:()=>'اضغط E لتعبئة البنزين ⛽',fn:refuel})}
 for(const x of[-6.8,6.8])for(const z of[-2.8,4]){const q=L2W(ST,x,z);solid(q[0],q[1],.4)}
 {const q=L2W(ST,-3.5,-12.4);ST.cnt=q;ACTS.push({car:false,x:q[0],z:q[1],r:3.2,label:()=>'اضغط E لفتح متجر التطوير',fn:openShop})}}
/* ── الجسر والجدول ── */
const BGm=(()=>{const G=new Geo(),pos=(i,o,h)=>{const p=road[(i+SEG)%SEG];return[p.x-p.tz*o,p.y+h,p.z+p.tx*o]},c=[.55,.55,.52];
 for(let i=BI-8;i<BI+8;i++){const a=i,b=i+1;G.quad(pos(a,-6,-.9),pos(b,-6,-.9),pos(b,6,-.9),pos(a,6,-.9),c);for(const s of[-6,6])G.quad(pos(a,s,-.9),pos(b,s,-.9),pos(b,s,.02),pos(a,s,.02),[.5,.5,.47]);if(i%2==0)for(const s of[-6.3,6.3]){const q=pos(i,s,0);solid(q[0],q[2],.5)}}
 for(const k of[-5,5])for(const s of[-4.2,4.2]){const A=pos(BI+k,s,-.9);G.tube(A,[A[0],BP.y-5.4,A[2]],.5,.68,12,[.52,.52,.5])}return G.mesh()})();
const WTm=(()=>{const G=new Geo(),q=(u,v)=>[BP.x+BP.tx*u-BP.tz*v,BP.y-3.4,BP.z+BP.tz*u+BP.tx*v];G.quad(q(-10,-70),q(10,-70),q(10,70),q(-10,70),[1,1,1],undefined,[0,1,0]);return G.mesh()})();
/* ── وظائف التفاعل ── */
const floorY=(x,z)=>{let g=surface(x,z);for(const c of CABINS){const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.rot),sn=Math.sin(c.rot),lx=cs*dx-sn*dz,lz=sn*dx+cs*dz;if(Math.abs(lx)<CAB.hx&&Math.abs(lz)<CAB.hz+.1)g=Math.max(g,c.y+.39)}return g};
const siteFloor=(x,z)=>{const s=ST,q=[x-s.x,z-s.z],cs=Math.cos(s.rot),sn=Math.sin(s.rot),lx=cs*q[0]-sn*q[1],lz=sn*q[0]+cs*q[1];return lx>-7&&lx<7&&lz>-15&&lz<-8?s.y+.05:-9};
for(const c of CABINS)ACTS.push({car:false,x:c.bed[0],z:c.bed[1],r:1.7,label:()=>'اضغط E لتنام 🛏',fn:sleep});
function actNear(){for(const a of ACTS){if(a.car!=me.in)continue;if((me.x-a.x)**2+(me.z-a.z)**2<a.r*a.r&&(!a.ok||a.ok()))return a}return null}
const fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .9s;z-index:12';document.body.appendChild(fadeEl);
let sleeping=false;function sleep(){if(sleeping)return;sleeping=true;fadeEl.style.opacity=1;setTimeout(()=>{setMood(0);say('صباح الخير ☀ نمت جيداً');fadeEl.style.opacity=0;setTimeout(()=>{sleeping=false},900)},1200)}
function refuel(){const l=Math.min(TK()-fuel,cash/PRICE);if(l<.5){say('لا تملك مالاً كافياً — قُد لتكسب أكثر');return}fuel+=l;cash-=l*PRICE;say('تمت التعبئة +'+(l|0)+' لتر ⛽');vib(30)}
const shopEl=document.createElement('div');shopEl.id='shop';document.body.appendChild(shopEl);
const UPI={eng:['engine','تسارع وسرعة قصوى أعلى'],tire:['tire','تماسك وفرملة أفضل'],tank:['tank','+20 لتر سعة لكل مستوى']};
function drawShop(bad){let h='<div class="pn"><div class="sh"><div class="st"><svg class="ic"><use href="#i-shop"/></svg><span>متجر التطوير</span></div><div class="coin"><svg class="ic"><use href="#i-coin"/></svg><b>'+(cash|0)+'</b></div><button type="button" class="sx" data-x="1" aria-label="إغلاق"><svg class="ic"><use href="#i-close"/></svg></button></div><div class="sl">';
 for(const[k,n,c0]of UPS){const lv=up[k],max=lv>=4,cost=c0*(lv+1),can=!max&&cash>=cost,ic=UPI[k]||['shop',''];
  h+='<div class="card'+(max?' max':'')+(bad===k?' shake':'')+'"><div class="ci"><svg class="ic"><use href="#i-'+ic[0]+'"/></svg></div><div class="cm"><b>'+n+'</b><small>'+ic[1]+'</small><div class="pips">'+[0,1,2,3].map(i=>'<i'+(i<lv?' on':'')+'></i>').join('')+'</div></div><button type="button" class="buy'+(can?'':' no')+'" data-u="'+k+'">'+(max?'مكتمل':'<svg class="ic"><use href="#i-coin"/></svg>'+cost)+'</button></div>'}
 h+='</div>'+(bad?'<div class="note">رصيدك غير كافٍ — قُد لتكسب أكثر</div>':'')+'</div>';shopEl.innerHTML=h}
shopEl.addEventListener('click',e=>{if(e.target===shopEl||e.target.closest('[data-x]')){closeShop();return}const b=e.target.closest('[data-u]');if(!b)return;const k=b.dataset.u,u=UPS.find(x=>x[0]==k);if(!u)return;const lv=up[k],cost=u[2]*(lv+1);if(lv<4&&cash>=cost){cash-=cost;up[k]++;vib(30);drawShop()}else if(lv<4){vib(60);drawShop(k)}});
function openShop(){for(const k in keys)keys[k]=false;try{document.exitPointerLock&&document.exitPointerLock()}catch(_){}drawShop();shopEl.style.display='flex'}
function closeShop(){shopEl.style.display='none'}
addEventListener('keydown',e=>{if(shopEl.style.display=='flex'&&(e.code=='Escape'||e.code=='KeyE'||e.code=='KeyF')){closeShop();e.stopImmediatePropagation();e.preventDefault()}},true);
const siteDrawn=s=>{const l=P===depth?90:240;return(s.x-me.x)**2+(s.z-me.z)**2<l*l};
function drawSites(){const n=M0.night||M0.rain;EM.e=n?3:.5;EL.e=n?5:2.2;TWm.e=n?1.8:.08;SGm.e=n?1.8:.8;SHm.e=n?1.8:.8;
 for(const s of SITES){if(!siteDrawn(s))continue;s.m||(s.m=mul(trans(s.x,s.y,s.z),ry(s.rot)));for(const p of s.parts){let m=s.m;if(p.length>2)m=p[4]||(p[4]=mul(s.m,trans(p[2],0,p[3])));draw(p[0],m,p[1])}}draw(BGm,I,MW);drawTowns();drawNPCs();drawDeer();drawLife()}
const actEl=document.createElement('button');actEl.id='actb';actEl.type='button';actEl.innerHTML='<span class="ai"><svg class="ic"><use href="#i-shop"/></svg></span><span class="al"><b></b><small></small></span>';document.body.appendChild(actEl);
const actUse=actEl.querySelector('use'),actB=actEl.querySelector('b'),actS=actEl.querySelector('small');let lastAct=null,lastActKey='';
const RIDE={car:false,fn:()=>toggleCar(),label:()=>'اضغط E لركوب السيارة'};
actEl.addEventListener('pointerdown',e=>{e.preventDefault();const a=actNear()||(lastAct===RIDE?RIDE:null);if(a){vib(15);actEl.classList.add('on');a.fn()}});
for(const n of['pointerup','pointercancel','pointerleave'])actEl.addEventListener(n,()=>actEl.classList.remove('on'));
function actUI(a){if(a.fn===refuel){const l=Math.min(TK()-fuel,cash/PRICE);return{i:'fuel',t:'تعبئة البنزين',s:l<.5?'الرصيد غير كافٍ':'+'+(l|0)+' لتر · '+((l*PRICE)|0)+' عملة',d:l<.5}}if(a.fn===sleep)return{i:'bed',t:'نوم',s:'ابدأ يوماً جديداً'};if(a.fn===openShop)return{i:'shop',t:'المتجر',s:'تطوير السيارة'};return{i:'car',t:'ركوب السيارة',s:'اضغط للركوب'}}
function syncAct(a){const x=playing?a:null;if(x!==lastAct){lastAct=x;actEl.style.display=x?'flex':'none';if(x){actEl.style.animation='none';void actEl.offsetWidth;actEl.style.animation=''}lastActKey=''}
 if(x){const u=actUI(x),k=u.i+'|'+u.t+'|'+u.s;if(k!==lastActKey){lastActKey=k;actUse.setAttribute('href','#i-'+u.i);actB.textContent=u.t;actS.textContent=u.s;actEl.classList.toggle('dis',!!u.d)}}}
function drawSiteGlass(){draw(WTm,I,WTr);for(const s of SITES)if(s.gl&&siteDrawn(s))draw(s.gl,s.m||(s.m=mul(trans(s.x,s.y,s.z),ry(s.rot))),GLm);drawBeacons()}
