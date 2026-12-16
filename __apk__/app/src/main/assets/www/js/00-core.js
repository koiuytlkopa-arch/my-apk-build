"use strict";

const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{alpha:false,stencil:false,antialias:!('ontouchstart'in window),powerPreference:'high-performance'});
if(!gl){document.getElementById('menu').innerHTML='<p>المتصفح لا يدعم WebGL2</p>';throw 0}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('انقطع الاتصال بكرت الشاشة، سيُعاد التحميل…');setTimeout(()=>location.reload(),1500)});
let WEAK=false;try{const x=gl.getExtension('WEBGL_debug_renderer_info'),r=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';WEAK=/Mali-(4|T|G(31|51|52|57))|Adreno.{0,12}\b([2-5]\d\d|61[0-9]|62[0-2])\b|PowerVR|SGX|Vivante|VideoCore|llvmpipe|SwiftShader/i.test(r)||(navigator.deviceMemory&&navigator.deviceMemory<=3)}catch(e){}
let Q=-1;try{const v=localStorage.getItem('forestQ');if(v!==null)Q=+v}catch(e){}
if(!(Q>=0&&Q<=2))Q='ontouchstart'in window||(navigator.hardwareConcurrency||8)<=4?0:1;
const isChrome=!!(navigator.userAgentData&&navigator.userAgentData.brands.some(b=>b.brand=='Google Chrome'))||(/Chrome\//.test(navigator.userAgent)&&!/Edg|OPR|Firefox|SamsungBrowser/.test(navigator.userAgent));
const LOW=Q==0,NEAR=[26,40,58][Q],GD=[18,28,38][Q],FD=[22,34,46][Q],SHD=[20,30,38][Q];
const $=id=>document.getElementById(id),PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(seed/2147483647)*(b-a)};
const hashSlow=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const HT=new Float32Array(1<<18);for(let y=-256;y<256;y++)for(let x=-256;x<256;x++)HT[((y+256)<<9)|(x+256)]=hashSlow(x,y);
const hash=(x,y)=>{const a=x+256,b=y+256;return((a|b)&~511)===0?HT[(b<<9)|a]:hashSlow(x,y)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)}
const fbm=(x,y)=>noise(x,y)*.57+noise(x*2.1,y*2.1)*.29+noise(x*4.3,y*4.3)*.14;
