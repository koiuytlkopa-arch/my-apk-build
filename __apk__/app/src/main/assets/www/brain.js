const INTENTS=[
 [/(افحص|فحص|حلل|امن|ثغر)/,'chain'],[/(نطاقات فرعيه|subdomain)/,'subdomains'],[/(مشابه|تقليد|تصيد)/,'lookalikes'],
 [/(منافذ|مكشوف|بورت)/,'exposure'],[/(ارشيف|نسخه قديمه)/,'archive'],[/(ابحث|دور|اخبار)/,'search']];
const norm=t=>t.replace(/[\u064B-\u065F]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').trim();
let lastTarget='';
function judge(r){
  const f=[],d=r.domain,x=r.exposure;let score=0;
  const flag=(n,m)=>{score+=n;f.push('- '+m)};
  if(d?.SPF==='غير موجود')flag(2,'ما في SPF: انتحال البريد أسهل. أضف سجل SPF.');
  if(d?.DMARC==='غير موجود')flag(2,'ما في DMARC: أضف سجل `_dmarc`.');
  const risky=(x?.ports||[]).filter(p=>[21,23,445,3306,3389,5432,6379,9200,27017].includes(p));
  if(risky.length)flag(3,'منافذ حساسة مكشوفة: '+risky.join(', ')+'. اقفلها بالجدار الناري.');
  if(x?.vulns?.length)flag(3,'ثغرات محتملة (تحقق من إصدار البرنامج): '+x.vulns.slice(0,5).join(', '));
  if(r.url?.flags?.length)flag(2,'علامات بالرابط: '+r.url.flags.join('، '));
  const l=r.lookalikes?.registered_lookalikes;if(l?.length)flag(1,l.length+' نطاقات مشابهة مسجلة، راجعها.');
  const failed=Object.values(r).filter(v=>String(v).startsWith('تعذّر')).length;
  return `### مستوى الخطر: ${score>=6?'مرتفع':score>=3?'متوسط':'ما ظهر خطر كبير'}\n${f.join('\n')||'ما ظهرت ملاحظات من هالفحوصات.'}${failed?`\n\nتعذّر ${failed} فحص، فالنتيجة ناقصة.`:''}`;
}
async function brain(text){
  const books=load('books',{}),teach=text.match(/^علّ?م\s*:?\s*(.+?)\s*=\s*(.+)$/);
  if(teach){
    const steps=teach[2].split(/\s+ثم\s+/),bad=steps.filter(s=>!Object.hasOwn(ALL,s));
    if(bad.length)return say('bot','أدوات غير معروفة: '+bad.join('، '));
    books[norm(teach[1])]=steps;save('books',books);return say('bot','تعلّمت المهمة. اكتب اسمها ومعها الهدف.');
  }
  const n=norm(text),target=text.split(/\s+/).find(detect)||'';if(target)lastTarget=target;
  const book=Object.keys(books).find(k=>n.startsWith(k));
  if(book){
    let input=text.split(/\s+/).slice(book.split(/\s+/).length).join(' ')||lastTarget;
    for(const s of books[book]){say('act','خطوة: '+s);const r=await ALL[s](input);say('me',JSON.stringify(r,null,2)?.slice(0,2000))}
    return;
  }
  const tool=Object.keys(BOX).find(k=>n.startsWith(norm(k)));
  if(tool){const r=await BOX[tool](text.split(/\s+/).slice(tool.split(/\s+/).length).join(' '));return say('me',typeof r==='object'?JSON.stringify(r,null,2):String(r))}
  const intent=INTENTS.find(([re])=>re.test(n))?.[1]||(target?'chain':'search');
  if(intent==='search'){
    const q=text.replace(/^(ابحث|دور|أخبار|اخبار)\s*(عن)?\s*/,'');say('act','عم ابحث عن: '+q);
    const r=await search(q);return say('bot',r.map(s=>`- [${s.title.replace(/[\[\]]/g,'')}](<${s.url}>)`).join('\n')||'ما لقيت نتائج.');
  }
  if(!lastTarget)return say('bot','أعطيني الهدف: دومين أو IP أو CVE أو رابط.');
  say('act','عم شغّل '+intent+' على '+lastTarget);
  let input=lastTarget;
  if(intent==='exposure'&&detect(input)==='domain')input=(await dns(input,'A')).find(x=>detect(x)==='ip')||input;
  const r=await ALL[intent](input);
  if(intent==='chain')say('bot',judge(r));
  say('me',JSON.stringify(r,null,2).slice(0,3000));
}

const single=brain;
let prev='';
const str=r=>typeof r==='object'?JSON.stringify(r,null,2):String(r);
const strip=(t,n)=>t.split(/\s+/).slice(n.split(/\s+/).length).join(' ');
const APP={
  'ملاحظه':v=>{$('notes').value+=($('notes').value?'\n':'')+(v||prev);save('notes',$('notes').value);return 'انحفظت بالملاحظات'},
  'مهمه':async v=>{$('q').value=v||lastTarget;await run();return last.report||'ما طلع تقرير'},
  'تقرير':()=>last.report||'ما في تقرير بعد',
  'السجل':()=>load('history',[]).map(m=>m.q).join('\n')||'فاضي',
  'تنزيل':()=>{$('export').click();return 'طلبت تنزيل التقرير'}
};
brain=async function(text){
  if(/^(الأوامر|الاوامر|مساعدة|مساعده)$/.test(text))
    return say('bot',`**التطبيق:** ${Object.keys(APP).join('، ')}\n\n**الأدوات:** ${Object.keys(ALL).join('، ')}\n\n**الربط:** افصل الأوامر بكلمة "ثم"، وإذا الأمر بلا مدخل بياخد نتيجة اللي قبله.\nمثال: \`ترميز Base64 مرحبا ثم ملاحظه\``);
  if(/^علّ?م/.test(text))return single(text);
  prev='';
  for(const part of text.split(/\s+ثم\s+/)){
    const n=norm(part);
    const name=[...Object.keys(APP),...Object.keys(ALL)].sort((a,b)=>b.length-a.length).find(k=>(n+' ').startsWith(norm(k)+' '));
    if(!name){await single(part);continue}
    const input=strip(part,name)||prev||lastTarget;
    say('act','عم شغّل: '+name);
    const r=await (Object.hasOwn(APP,name)?APP[name]:ALL[name])(input);
    if(detect(input))lastTarget=input;
    prev=str(r??'');
    say(name==='مهمه'||name==='تدقيق'||name==='تقرير'?'bot':'me',prev.slice(0,3000));
  }
};
