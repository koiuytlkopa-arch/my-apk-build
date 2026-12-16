const fill=()=>{$('bt').textContent='';Object.keys(BOX).filter(k=>k.toLowerCase().includes($('find').value.toLowerCase())).forEach(k=>$('bt').add(new Option(k,k)))};
$('count').textContent=`صندوق الأدوات (${Object.keys(BOX).length+Object.keys(TOOLS).length})`;
$('find').oninput=fill;fill();
$('br').onclick=async()=>{
  try{const r=await BOX[$('bt').value]($('bi').value);$('bo').textContent=typeof r==='object'?JSON.stringify(r,null,2):String(r)}
  catch(e){$('bo').textContent='مدخل غير صالح: '+e.message}
};
