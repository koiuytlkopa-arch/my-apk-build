const BOX={};
const add=o=>Object.assign(BOX,o),lines=t=>t.split('\n'),words=t=>t.match(/[\p{L}\p{N}]+/gu)||[];
const nums=t=>(t.match(/-?\d+(\.\d+)?/g)||[]).map(Number),uniq=a=>[...new Set(a)];
const utf=t=>[...new TextEncoder().encode(t)],txt=a=>new TextDecoder().decode(new Uint8Array(a));
const sum=a=>a.reduce((x,y)=>x+y,0),sorted=t=>nums(t).sort((a,b)=>a-b);
for(const T of ['A','AAAA','MX','NS','TXT','CNAME','SOA','CAA','SRV','PTR'])BOX['DNS '+T]=d=>dns(d,T);
for(const h of ['SHA-1','SHA-256','SHA-384','SHA-512'])BOX['بصمة '+h]=t=>hex(h,new TextEncoder().encode(t));
for(const [n,b] of [['ثنائي',2],['ثماني',8],['ست عشري',16],['أساس 32',32],['أساس 36',36]]){
  BOX['عشري إلى '+n]=t=>Number(t).toString(b);BOX[n+' إلى عشري']=t=>parseInt(t,b);
}
for(const [n,b,w] of [['Hex',16,2],['Binary',2,8]]){
  add({['ترميز '+n]:t=>utf(t).map(x=>x.toString(b).padStart(w,'0')).join(' '),['فك '+n]:t=>txt(t.trim().split(/\s+/).map(x=>parseInt(x,b)))});
}
for(const [n,re] of Object.entries({'عناوين IP':/\b(\d{1,3}\.){3}\d{1,3}\b/g,'الروابط':/https?:\/\/[^\s"'<>]+/g,'ثغرات CVE':/CVE-\d{4}-\d+/gi,'بصمات MD5':/\b[a-f\d]{32}\b/gi,'بصمات SHA1':/\b[a-f\d]{40}\b/gi,'بصمات SHA256':/\b[a-f\d]{64}\b/gi,'عناوين MAC':/\b([\da-f]{2}:){5}[\da-f]{2}\b/gi,'الوسوم':/#[\p{L}\p{N}_]+/gu,'التواريخ':/\b\d{4}-\d\d-\d\d\b/g}))BOX['استخراج '+n]=t=>uniq(t.match(re)||[]);
const ipn=s=>s.split('.').reduce((a,x)=>a*256+ +x,0),nip=n=>[24,16,8,0].map(s=>Math.floor(n/2**s)%256).join('.');
add({
'ترميز Base64':t=>btoa(String.fromCharCode(...utf(t))),
'ترميز URL':encodeURIComponent,'فك URL':decodeURIComponent,
'ترميز HTML':t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),
'فك HTML':t=>t.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(n)),
'ترميز Unicode':t=>[...t].map(c=>'\\u{'+c.codePointAt(0).toString(16)+'}').join(''),
'فك Unicode':t=>t.replace(/\\u\{?([\da-f]+)\}?/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))),
'ROT13':t=>t.replace(/[a-z]/gi,c=>String.fromCharCode((c<='Z'?90:122)>=(c=c.charCodeAt(0)+13)?c:c-26)),
'عد الأحرف':t=>[...t].length,'عد الكلمات':t=>words(t).length,'عد الأسطر':t=>lines(t).length,
'تكرار الكلمات':t=>Object.entries(words(t).reduce((o,w)=>(o[w]=(o[w]||0)+1,o),Object.create(null))).sort((a,b)=>b[1]-a[1]).slice(0,20),
'أحرف كبيرة':t=>t.toUpperCase(),'أحرف صغيرة':t=>t.toLowerCase(),'عكس النص':t=>[...t].reverse().join(''),
'ترتيب الأسطر':t=>lines(t).sort().join('\n'),'حذف المكرر':t=>uniq(lines(t)).join('\n'),
'حذف الفارغ':t=>lines(t).filter(x=>x.trim()).join('\n'),'ترقيم الأسطر':t=>lines(t).map((x,i)=>i+1+'. '+x).join('\n'),
'تنظيف المسافات':t=>t.replace(/[ \t]+/g,' ').trim(),
'إزالة التشكيل':t=>t.replace(/[\u064B-\u065F\u0670]/g,''),
'أرقام عربية':t=>t.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),
'أرقام إنجليزية':t=>t.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
'Slug':t=>words(t.toLowerCase()).join('-'),'snake_case':t=>words(t.toLowerCase()).join('_'),
'camelCase':t=>words(t.toLowerCase()).map((w,i)=>i?w[0].toUpperCase()+w.slice(1):w).join(''),
'تنسيق JSON':t=>JSON.stringify(JSON.parse(t),null,2),'ضغط JSON':t=>JSON.stringify(JSON.parse(t)),
'مفاتيح JSON':t=>Object.keys(JSON.parse(t)),
'CSV إلى JSON':t=>{const [h,...r]=lines(t.trim()).map(l=>l.split(','));return r.map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]])))},
'JSON إلى CSV':t=>{const a=JSON.parse(t),h=Object.keys(a[0]);return [h,...a.map(o=>h.map(k=>o[k]))].map(r=>r.join(',')).join('\n')},
'تحليل رابط':t=>{const u=new URL(t);return {protocol:u.protocol,host:u.host,path:u.pathname,params:Object.fromEntries(u.searchParams),hash:u.hash}},
'تعطيل رابط (defang)':t=>t.replace(/http/gi,'hxxp').replace(/\./g,'[.]'),
'استرجاع رابط (refang)':t=>t.replace(/hxxp/gi,'http').replace(/\[\.\]/g,'.'),
'IP إلى رقم':ipn,'رقم إلى IP':t=>nip(+t),
'هل IP داخلي':t=>/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(t),
'حساب شبكة CIDR':t=>{const [ip,p]=t.split('/'),size=2**(32-p),start=Math.floor(ipn(ip)/size)*size;return {network:nip(start),last:nip(start+size-1),mask:nip(2**32-size),addresses:size}},
'المجموع':t=>sum(nums(t)),'المتوسط':t=>sum(nums(t))/nums(t).length,
'الوسيط':t=>{const a=sorted(t),m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2},
'الأصغر':t=>sorted(t)[0],'الأكبر':t=>sorted(t).at(-1),
'الانحراف المعياري':t=>{const a=nums(t),m=sum(a)/a.length;return Math.sqrt(sum(a.map(x=>(x-m)**2))/a.length)},
'حجم مقروء':t=>{let n=+t,i=0;while(n>=1024&&i<4){n/=1024;i++}return n.toFixed(2)+' '+['B','KB','MB','GB','TB'][i]},
'Unix إلى تاريخ':t=>new Date(t*1000).toISOString(),'تاريخ إلى Unix':t=>Date.parse(t)/1000,
'الوقت الآن':()=>new Date().toISOString(),
'الأيام بين تاريخين':t=>{const [a,b]=t.trim().split(/\s+/);return Math.round((Date.parse(b)-Date.parse(a))/864e5)},
'UUID':()=>'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16)),
'مفتاح عشوائي':()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join(''),
'رمز PIN':()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0'),
'قوة كلمة السر':t=>{const pool=[[/[a-z]/,26],[/[A-Z]/,26],[/\d/,10],[/[^a-zA-Z\d]/,30]].reduce((s,[r,n])=>s+(r.test(t)?n:0),0),bits=Math.round(t.length*Math.log2(pool||1));return {bits,note:'تقدير نظري، الكلمات الشائعة أضعف بكثير'}}
});
