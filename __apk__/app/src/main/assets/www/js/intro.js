function makeIntro(cv,W,H,D){
 const ctx=cv.getContext('2d');let w=W,h=H,L={};
 const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
 const sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const eo=x=>1-Math.pow(1-cl(x,0,1),3);
 const eio=x=>{x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
 let sd=11;const rnd=()=>{sd=sd*16807%2147483647;return(sd-1)/2147483646};
 const P=[],S=[];
 for(let i=0;i<170;i++)P.push({a:rnd()*TAU,ph:rnd(),sp:.6+rnd()*.8,k:rnd()});
 for(let i=0;i<70;i++)S.push({a:rnd()*TAU,v:.25+rnd()*.75,k:rnd()});
 const mkc=(a,b)=>typeof OffscreenCanvas!='undefined'?new OffscreenCanvas(a,b):Object.assign(document.createElement('canvas'),{width:a,height:b});
 let grain=null;
 try{const g=mkc(96,96),gx=g.getContext('2d'),im=gx.createImageData(96,96);for(let i=0;i<im.data.length;i+=4){const v=rnd()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}gx.putImageData(im,0,0);grain=ctx.createPattern(g,'repeat')}catch(e){}

 /* حروف BKOR مرسومة بخطوط هندسية تتناسب مع الشعار السداسي */
 const LET=[
  [[[0,0],[0,1]],[[0,0],[.6,0],[.84,.14],[.84,.36],[.6,.5],[0,.5]],[[.6,.5],[.9,.64],[.9,.86],[.62,1],[0,1]]],
  [[[0,0],[0,1]],[[.92,0],[.04,.56]],[[.3,.4],[.95,1]]],
  [[[.26,0],[.74,0],[1,.22],[1,.78],[.74,1],[.26,1],[0,.78],[0,.22],[.26,0]]],
  [[[0,1],[0,0],[.62,0],[.88,.14],[.88,.38],[.62,.52],[0,.52]],[[.46,.52],[.96,1]]]
 ];
 const HX=[[50,4],[91,27],[91,73],[50,96],[9,73],[9,27],[50,4]];
 const HX2=HX.map(p=>[50+(p[0]-50)*.74,50+(p[1]-50)*.74]);

 function layout(){
  const hh=Math.min(h*.24,w*.13);
  L.hh=hh;L.lw=hh*.74;L.gap=hh*.36;L.sw=hh*.15;L.word=4*L.lw+3*L.gap;L.e=hh*1.55;L.eg=hh*.5;
  const tot=L.e+L.eg+L.word;L.x0=(w-tot)/2;L.ex=L.x0+L.e/2;L.wx=L.x0+L.e+L.eg;L.cy=h*.47;L.E0=Math.min(h*.46,w*.28);
 }
 function resize(nw,nh){w=nw;h=nh;cv.width=Math.max(1,Math.round(w*D));cv.height=Math.max(1,Math.round(h*D));layout()}
 resize(W,H);

 function partial(pts,f){
  let tot=0;for(let i=1;i<pts.length;i++)tot+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  tot*=cl(f,0,1);let acc=0;const out=[pts[0]];
  for(let i=1;i<pts.length;i++){
   const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
   if(acc+d>=tot){const r=d?(tot-acc)/d:0;out.push([pts[i-1][0]+(pts[i][0]-pts[i-1][0])*r,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*r]);return out}
   out.push(pts[i]);acc+=d;
  }
  return out;
 }
 function line(pts){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}

 function road(a,tm){
  const vx=w/2,vy=L.cy,bot=h*1.04,sp=w*.6;ctx.save();
  for(const s of[-1,1]){const g=ctx.createLinearGradient(0,vy,0,bot);g.addColorStop(0,'rgba(240,168,60,0)');g.addColorStop(1,'rgba(240,196,106,'+(.6*a)+')');ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(vx,vy);ctx.lineTo(vx+s*sp,bot);ctx.stroke()}
  const N=16;
  for(let i=0;i<N;i++){
   const z0=(i/N+tm)%1,z1=Math.min(z0+.45/N,1.2);
   const y0=vy+(bot-vy)*z0*z0,y1=vy+(bot-vy)*z1*z1,h0=.6+z0*z0*w*.012,h1=.6+z1*z1*w*.012;
   ctx.fillStyle='rgba(255,226,150,'+(a*z0*.9)+')';
   ctx.beginPath();ctx.moveTo(vx-h0,y0);ctx.lineTo(vx+h0,y0);ctx.lineTo(vx+h1,y1);ctx.lineTo(vx-h1,y1);ctx.closePath();ctx.fill();
   for(const s of[-1,1]){
    const x=vx+s*sp*z0*z0*1.08,ph=1+z0*z0*h*.1,pw=1+z0*2.2;
    ctx.fillStyle='rgba(255,214,130,'+(a*z0*.75)+')';ctx.fillRect(x-pw/2,y0-ph,pw,ph);
   }
  }
  ctx.restore();
 }
 function warp(go,T,it){
  const cx=w/2,cy=L.cy,R=Math.hypot(w,h)*.55;ctx.save();ctx.lineCap='round';
  for(const p of P){
   let r,r0,a;
   if(!go){const f=(p.ph+it*.02*p.sp)%1;r=f*f*R*.55;r0=r*.985;a=.35*p.k*sm(0,.15,f)}
   else{
    const fl=t=>{const v=p.ph+(.25*t+.9*t*t)*p.sp;return Math.pow(v-Math.floor(v),2)*R};
    if(T<=1){r=fl(T);r0=fl(Math.max(0,T-.035))}
    else{const b=fl(1);r=b*(1-eio((T-1)/.65));r0=b*(1-eio((T-1.035)/.65))}
    a=(.2+.8*sm(0,1,T))*(.35+.65*p.k)*(1-sm(1.55,1.68,T));
   }
   if(a<=.01)continue;
   const ca=Math.cos(p.a),sa=Math.sin(p.a);
   ctx.strokeStyle=p.k>.82?'rgba(255,245,220,'+a+')':'rgba(240,184,92,'+a+')';ctx.lineWidth=.7+p.k*1.7;
   ctx.beginPath();ctx.moveTo(cx+ca*r0,cy+sa*r0);ctx.lineTo(cx+ca*r,cy+sa*r);ctx.stroke();
  }
  ctx.restore();
 }
 function blast(k){
  const cx=w/2,cy=L.cy,R=Math.hypot(w,h)*.55;ctx.save();
  for(let n=0;n<2;n++){const kk=k-n*.09;if(kk<=0)continue;const q=eo(kk/1.1);if(q>=1)continue;
   ctx.globalAlpha=Math.pow(1-q,1.6)*(n?.5:.85);ctx.strokeStyle=n?'#fff':'#f0c46a';ctx.lineWidth=(n?1.5:4)*(1-q)+1;
   ctx.beginPath();ctx.arc(cx,cy,L.E0*.45+q*R,0,TAU);ctx.stroke();}
  ctx.globalAlpha=1;ctx.lineCap='round';
  for(const s of S){
   const d=s.v*R*.55*(1-Math.exp(-3*k)),d0=s.v*R*.55*(1-Math.exp(-3*Math.max(0,k-.03))),a=1-k/1.4;
   if(a<=0)continue;
   ctx.strokeStyle='rgba(255,'+((190+s.k*60)|0)+','+((90+s.k*90)|0)+','+a+')';ctx.lineWidth=1+s.k*1.6;
   const ca=Math.cos(s.a),sa=Math.sin(s.a);
   ctx.beginPath();ctx.moveTo(cx+ca*d0,cy+sa*d0);ctx.lineTo(cx+ca*d,cy+sa*d);ctx.stroke();
  }
  ctx.restore();
 }
 function emblem(cx,cy,size,pr,pg,fill,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx-size/2,cy-size/2);ctx.scale(size/100,size/100);
  const g=ctx.createLinearGradient(0,0,100,100);g.addColorStop(0,'#ffe9a0');g.addColorStop(.6,'#f0a83c');g.addColorStop(1,'#9b5a12');
  if(fill){ctx.fillStyle='#0b0b0c';ctx.beginPath();HX.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle=g;ctx.lineWidth=3.5;line(partial(HX,pr));
  ctx.globalAlpha=alpha*.45;ctx.strokeStyle='#f0a83c';ctx.lineWidth=1.2;line(partial(HX2,pr));ctx.globalAlpha=alpha;
  if(pg>0){ctx.strokeStyle=g;ctx.lineWidth=7.5;line(partial([[37,30],[37,70]],pg));line(partial([[63,30],[37,50],[63,70]],pg));
   if(pg>.98){ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.arc(68,50,3.2,0,TAU);ctx.fill()}}
  ctx.restore();
 }
 function eachStroke(T,fn){
  const hh=L.hh,lw=L.lw,y0=L.cy-hh/2;
  for(let i=0;i<4;i++){const x=L.wx+i*(lw+L.gap),s=2.45+i*.2;
   LET[i].forEach((pl,j)=>{const f=eio((T-s-j*.1)/.55);if(f<=0)return;
    fn(partial(pl,f).map(p=>[x+p[0]*lw,y0+p[1]*hh]),f)})}
 }
 function word(T){
  const hh=L.hh,sw=L.sw,y0=L.cy-hh/2;
  const g=ctx.createLinearGradient(0,y0,0,y0+hh);g.addColorStop(0,'#fff2c0');g.addColorStop(.55,'#f0a83c');g.addColorStop(1,'#9b5a12');
  ctx.save();ctx.lineJoin='miter';ctx.miterLimit=3;ctx.lineCap='square';
  const tips=[];
  eachStroke(T,(pts,f)=>{
   ctx.globalAlpha=.12;ctx.strokeStyle='#f0a83c';ctx.lineWidth=sw*1.8;line(pts);
   ctx.globalAlpha=1;ctx.strokeStyle=g;ctx.lineWidth=sw;line(pts);
   if(f<1)tips.push(pts[pts.length-1]);
  });
  const ph=((T-3.75)%3.2)/.85;
  if(T>3.75&&ph<1){
   const bx=lerp(L.wx-L.lw,L.wx+L.word+L.lw,eio(ph)),sg=ctx.createLinearGradient(bx-L.lw,0,bx+L.lw,0);
   sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.9)');sg.addColorStop(1,'rgba(255,255,255,0)');
   ctx.strokeStyle=sg;ctx.lineWidth=sw;eachStroke(99,pts=>line(pts));
  }
  ctx.restore();
  for(const p of tips){const r=sw*1.7,rg=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);rg.addColorStop(0,'rgba(255,245,210,.95)');rg.addColorStop(1,'rgba(240,168,60,0)');ctx.fillStyle=rg;ctx.fillRect(p[0]-r,p[1]-r,r*2,r*2)}
 }
 function studio(T){
  const fs=L.hh*.2,y=L.cy+L.hh*.5+L.hh*.2,cx=L.wx+L.word/2,lk=eo((T-2.9)/.8);
  if(lk>0){
   ctx.save();const g=ctx.createLinearGradient(L.wx,0,L.wx+L.word,0);g.addColorStop(0,'rgba(240,168,60,0)');g.addColorStop(.5,'rgba(240,196,106,1)');g.addColorStop(1,'rgba(240,168,60,0)');
   ctx.fillStyle=g;const hw=L.word/2*lk;ctx.fillRect(cx-hw,y,hw*2,Math.max(2,L.hh*.02));
   if(T>4.2){const px=L.wx+L.word*(((T-4.2)*.7)%1),r=L.hh*.35,rg=ctx.createRadialGradient(px,y+1,0,px,y+1,r);rg.addColorStop(0,'rgba(255,240,200,.9)');rg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=rg;ctx.fillRect(px-r,y-r,r*2,r*2)}
   ctx.restore();
  }
  const ta=sm(3,3.5,T);
  if(ta>0){
   ctx.save();ctx.globalAlpha=ta;ctx.font='700 '+fs+'px "Segoe UI",Arial,sans-serif';ctx.textBaseline='top';ctx.textAlign='left';ctx.fillStyle='#f0c46a';
   const sp=fs*(.9+1.6*(1-eo((T-3)/.9))),ch='STUDIO'.split(''),ws=ch.map(c=>ctx.measureText(c).width),tw=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);
   let x=cx-tw/2;const ty=y+L.hh*.12;ch.forEach((c,i)=>{ctx.fillText(c,x,ty);x+=ws[i]+sp});ctx.restore();
  }
 }
 function draw(T0,it){
  const go=T0>=0,T=go?T0:0;
  ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
  const bg=ctx.createRadialGradient(w/2,L.cy,0,w/2,L.cy,Math.max(w,h)*.7);bg.addColorStop(0,'#1d2c13');bg.addColorStop(.5,'#0a100a');bg.addColorStop(1,'#000');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  let sx=0,sy=0;if(go&&T>1.65&&T<2.25){const a=(1-(T-1.65)/.6)*h*.014;sx=Math.sin(T*95)*a;sy=Math.cos(T*81)*a}
  ctx.save();ctx.translate(sx,sy);
  const ra=!go?.22:(T<1.65?.22+.58*sm(0,1.3,T):.8-.6*sm(1.65,2.6,T));
  const t1=.15*1.65+.35*1.65*1.65;
  const tm=!go?it*.03:(T<1.65?.15*T+.35*T*T:t1+(1.3/3.5)*(1-Math.exp(-3.5*(T-1.65)))+.03*(T-1.65));
  road(ra,tm);warp(go,T,it);
  if(go&&T>1.65)blast(T-1.65);
  /* الشعار */
  const E0=L.E0;let ex=w/2,es=E0,pr=1,pg=1,fill=false,ga=.1;
  if(!go){ga=.08;emblem(ex,L.cy,es,1,1,false,.2+.06*Math.sin(it*1.6))}
  else{
   if(T<.5)emblem(ex,L.cy,es,1,1,false,.2*(1-T/.5));
   pr=sm(.85,1.62,T);pg=sm(1.3,1.65,T);fill=T>=1.65;
   const k=eio((T-2.15)/.6);ex=lerp(w/2,L.ex,k);es=lerp(E0,L.e,k)*(T>1.65?1+.14*(1-eo((T-1.65)/.4)):1);
   ga=T<1.65?.25*sm(.9,1.65,T):.5*(.8+.2*Math.sin(T*3));
   const gr=ctx.createRadialGradient(ex,L.cy,0,ex,L.cy,es*1.25);gr.addColorStop(0,'rgba(240,168,60,'+ga+')');gr.addColorStop(1,'rgba(240,168,60,0)');ctx.fillStyle=gr;ctx.fillRect(ex-es*1.3,L.cy-es*1.3,es*2.6,es*2.6);
   emblem(ex,L.cy,es,pr,pg,fill,1);
   if(T>2.4)word(T);
   if(T>2.9)studio(T);
   if(T>1.65){const i=1-sm(1.65,3.4,T);if(i>0){ctx.save();ctx.globalCompositeOperation='lighter';const sg=ctx.createLinearGradient(0,0,w,0);sg.addColorStop(0,'rgba(255,190,90,0)');sg.addColorStop(.5,'rgba(255,225,160,'+i+')');sg.addColorStop(1,'rgba(255,190,90,0)');ctx.fillStyle=sg;ctx.fillRect(0,L.cy-1.5,w,3);ctx.globalAlpha=.3;ctx.fillRect(0,L.cy-8,w,16);ctx.restore()}}
  }
  ctx.restore();
  const vg=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.78)');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  if(grain){ctx.save();ctx.globalAlpha=.04;ctx.translate((Math.random()*96)|0,(Math.random()*96)|0);ctx.fillStyle=grain;ctx.fillRect(-96,-96,w+96,h+96);ctx.restore()}
  if(go){
   const bh=h*.085*eo(T/.7);ctx.fillStyle='#000';ctx.fillRect(0,0,w,bh);ctx.fillRect(0,h-bh,w,bh);
   if(T>1.65){const fa=.8*(1-eo((T-1.65)/.5));if(fa>0){ctx.fillStyle='rgba(255,255,255,'+fa+')';ctx.fillRect(0,0,w,h)}}
  }
 }
 return{draw,resize};
}
