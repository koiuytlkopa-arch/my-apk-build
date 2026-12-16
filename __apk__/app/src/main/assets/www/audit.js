async function audit(raw,progress=()=>{}){
  const host=new URL(raw.includes('://')?raw:'https://'+raw).hostname,base=host.replace(/^www\./,'');
  if(detect(host)!=='domain')throw Error('الصق رابط موقع صحيح');
  let H=null,A=[];
  try{const r=await fetch('https://api.hackertarget.com/httpheaders/?q='+E('https://'+host),{signal:AbortSignal.timeout(20000)});const t=await r.text();if(r.ok&&/^HTTP\//.test(t))H=t}catch{}
  try{A=(await dns(host,'A')).filter(x=>detect(x)==='ip')}catch{}
  let X;const exposure=async()=>{if(!A[0])throw Error();return X??=await TOOLS.exposure(A[0])};
  const head=n=>{if(!H)throw Error();return H.split('\n').filter(l=>l.toLowerCase().startsWith(n+':')).map(l=>l.slice(n.length+1).trim())};
  const need=(n,sev,fix)=>[`ترويسة ${n}`,sev,()=>head(n.toLowerCase()).length?'':`الترويسة ${n} غير موجودة`,fix];
  const cookie=(flag,sev)=>[`كوكيز ${flag}`,sev,()=>{const c=head('set-cookie').filter(x=>!new RegExp(';\\s*'+flag,'i').test(x));return c.length?`${c.length} كوكي بدون ${flag}: ${c.map(x=>x.split('=')[0]).join(', ')}`:''},`أضف ${flag} للكوكيز الحساسة`];
  const record=(label,name,type,match,fix,sev)=>[label,sev,async()=>(await dns(name,type)).some(x=>match.test(x))?'':`لا يوجد سجل ${label} على ${name}`,fix];
  const CHECKS=[
    need('Strict-Transport-Security','متوسطة','فعّل HSTS'),
    need('Content-Security-Policy','متوسطة','أضف سياسة CSP'),
    ['الحماية من التأطير','متوسطة',()=>head('x-frame-options').length||head('content-security-policy').join().includes('frame-ancestors')?'':'لا X-Frame-Options ولا frame-ancestors','أضف frame-ancestors'],
    need('X-Content-Type-Options','منخفضة','أضف nosniff'),
    need('Referrer-Policy','منخفضة','حدد سياسة Referrer'),
    need('Permissions-Policy','معلومة','قيّد صلاحيات المتصفح'),
    ['كشف إصدار الخادم','منخفضة',()=>head('server').filter(x=>/\d\.\d/.test(x)).join(),'أخفِ رقم الإصدار'],
    ['كشف التقنية','منخفضة',()=>head('x-powered-by').join(),'احذف X-Powered-By'],
    cookie('Secure','متوسطة'),cookie('HttpOnly','منخفضة'),cookie('SameSite','منخفضة'),
    record('SPF',base,'TXT',/v=spf1/,'أضف سجل SPF','متوسطة'),
    record('DMARC','_dmarc.'+base,'TXT',/v=DMARC1/i,'أضف سجل DMARC','متوسطة'),
    record('CAA',base,'CAA',/./,'حدد الجهات المسموح لها بإصدار الشهادات','منخفضة'),
    record('MTA-STS','_mta-sts.'+base,'TXT',/v=STSv1/,'فعّل MTA-STS إذا الدومين بيستقبل بريد','معلومة'),
    ['DNSSEC','منخفضة',async()=>(await get(`https://dns.google/resolve?name=${E(base)}&type=A`)).AD?'':'الإجابة غير موقعة بـ DNSSEC','فعّل DNSSEC'],
    ['منافذ حساسة','عالية',async()=>((await exposure()).ports||[]).filter(p=>[21,23,445,3306,3389,5432,6379,9200,27017].includes(p)).join(', '),'اقفل المنافذ عن العموم'],
    ['ثغرات معروفة محتملة','عالية',async()=>((await exposure()).vulns||[]).slice(0,10).join(', '),'تأكد من إصدار البرنامج وحدّثه'],
    ['نطاقات فرعية حساسة','معلومة',async()=>(await TOOLS.subdomains(base)).filter(s=>/(^|[.-])(dev|test|staging|admin|backup|old)([.-])/.test(s)).join(', '),'تأكد أنها محمية'],
    ['ملف security.txt','معلومة',async()=>{const r=await fetch(`https://${host}/.well-known/security.txt`);return r.status===404?'غير موجود':r.ok?'':Promise.reject(Error())},'أضف security.txt لاستقبال البلاغات']
  ];
  const first=async(n,t,re)=>{const x=(await dns(n,t)).join('\n').replace(/"/g,'');const m=x.match(re);return m?m[0]:''};
  CHECKS.push(
    ['قوة CSP','متوسطة',()=>{const c=head('content-security-policy').join();return (c.match(/'unsafe-inline'|'unsafe-eval'|(script|default)-src[^;]*\s\*(\s|;|$)/g)||[]).join(', ')},'استبدل المصادر المفتوحة بـ nonce أو hash'],
    ['مدة HSTS','منخفضة',()=>{const m=head('strict-transport-security').join().match(/max-age=(\d+)/);return m&&+m[1]<15552000?m[0]:''},'ارفع max-age لستة أشهر على الأقل'],
    ['صرامة DMARC','متوسطة',()=>first('_dmarc.'+base,'TXT',/\bp=none/i),'انتقل إلى quarantine ثم reject'],
    ['صرامة SPF','عالية',()=>first(base,'TXT',/v=spf1.*\+all/),'استبدل +all بـ -all'],
    ['CORS مفتوح','منخفضة',()=>head('access-control-allow-origin').includes('*')?'Access-Control-Allow-Origin: *':'','قيّد المصادر إذا كانت البيانات خاصة']
  );
  const found=[],skipped=[];let passed=0;
  for(const [i,[name,sev,check,fix]] of CHECKS.entries()){
    progress(`المرحلة ${i+1}/${CHECKS.length}: ${name}`);
    try{const ev=await check();ev?found.push({name,sev,ev,fix,conf:/ثغرات|منافذ/.test(name)?'تحتاج تأكيد (بيانات طرف ثالث)':'مباشرة من الإعدادات'}):passed++}catch{skipped.push(name)}
  }
  const order=['عالية','متوسطة','منخفضة','معلومة'];found.sort((a,b)=>order.indexOf(a.sev)-order.indexOf(b.sev));
  const has=n=>found.some(f=>f.name.includes(n)),chains=[];
  if((has('Content-Security')||has('قوة CSP'))&&has('HttpOnly'))chains.push('CSP ضعيفة مع كوكيز بدون HttpOnly: أي ثغرة XSS، إن وُجدت، ممكن تسرق الجلسة.');
  if(has('Strict-Transport')&&has('Secure'))chains.push('لا HSTS وكوكيز بدون Secure: خطر تسريب الجلسة على شبكة غير آمنة.');
  if(has('DMARC')&&has('SPF'))chains.push('ضعف SPF وDMARC معاً: انتحال بريد الدومين أسهل.');
  if(has('إصدار')&&has('ثغرات'))chains.push('إصدار الخادم ظاهر وفي ثغرات محتملة: ابدأ التحقق من هون.');
  const all=load('audits',{}),old=all[host],now=found.map(f=>f.name);
  const fresh=old?now.filter(n=>!old.includes(n)):[],gone=old?old.filter(n=>!now.includes(n)&&!skipped.includes(n)):[];
  all[host]=[...now,...(old||[]).filter(n=>skipped.includes(n))];save('audits',all);
  const extra=(chains.length?`\n\n## ربط الملاحظات\n- ${chains.join('\n- ')}`:'')+(old?`\n\n## مقارنة بآخر فحص\nجديد: ${fresh.join('، ')||'لا شيء'}\nاختفى: ${gone.join('، ')||'لا شيء'}`:'');
  return `# تقرير تدقيق: ${host}\nالتاريخ: ${new Date().toISOString().slice(0,10)}\n\nملاحظات: ${found.length}، سليم: ${passed}، لم يُفحص: ${skipped.length}\n\n`+
    found.map(f=>`## [${f.sev}] ${f.name}\nالدليل: \`${f.ev}\`\n\nالثقة: ${f.conf}\n\nالإصلاح: ${f.fix}`).join('\n\n')+extra+
    `\n\n## لم يُفحص\n${skipped.join('، ')||'لا شيء'}\n\n> الفحص غير اقتحامي. النتائج مؤشرات تحتاج تحققاً يدوياً قبل التبليغ.`;
}
APP['تدقيق']=async v=>{const report=await audit(v,t=>say('act',t));last={q:v,report,nodes:[v],edges:[],src:[]};$('report').innerHTML=DOMPurify.sanitize(marked.parse(report));return report};
$('auditBtn').onclick=async()=>{const v=$('site').value.trim();if(!v)return;$('auditBtn').disabled=true;try{say('bot',await APP['تدقيق'](v))}catch(e){say('act','خطأ: '+e.message)}$('auditBtn').disabled=false};
