
const block=document.getElementById('title-patch-body'),heading=document.getElementById('title-patch-heading');
let published='';
function paint(){
  const thai=document.documentElement.lang.toLowerCase().startsWith('th');
  heading.textContent=thai?'อัปเดตเกม':'Patch Notes';
  block.textContent=published||(thai?'ยังไม่มีรายละเอียดแพตช์':'No patch notes yet.');
}
paint();
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const file=new URL('../../patch-notes.txt',import.meta.url);
fetch(file,{cache:'no-store'}).then(async res=>{
  if(!res.ok||res.headers.get('content-type')?.startsWith('text/html'))return;
  published=(await res.text()).trim().slice(0,16000);
  paint();
}).catch(()=>{});
