
const inventory=document.getElementById('inventory-panel');
const media=matchMedia('(min-width:1050px) and (min-height:590px) and (pointer:fine)');
const lists=new WeakMap();
let frame=0;
function scan(){
  frame=0;
  if(inventory.hidden)return;
  const book=inventory.querySelector('#sv-recipe-book:not([hidden])');
  const list=book?.querySelector('.sv-book');
  if(!list)return;
  if(!lists.has(list))setup(book,list);
  else lists.get(list)();
}
const schedule=()=>{if(!frame)frame=requestAnimationFrame(scan)};
function setup(book,list){
  const bar=document.createElement('nav');
  bar.className='recipe-pager';
  const thai=()=>document.documentElement.lang==='th';
  const create=(text,label)=>{
    const b=document.createElement('button');
    b.type='button';b.className='sv-control';b.textContent=text;b.setAttribute('aria-label',label);
    return b;
  };
  const back=create('‹','Previous recipes'),next=create('›','Next recipes'),status=document.createElement('span');
  status.setAttribute('aria-live','polite');
  bar.append(back,status,next);
  list.after(bar);
  list.classList.add('recipe-page-bound');
  function numbers(){
    const max=Math.max(0,list.scrollHeight-list.clientHeight);
    const style=getComputedStyle(list);
    const row=(parseFloat(style.gridAutoRows)||44)+(parseFloat(style.rowGap)||0);
    const step=Math.max(1,Math.floor((list.clientHeight+2)/row))*row;
    const pages=Math.max(1,1+Math.ceil(max/step-.015));
    const now=list.scrollTop>=max-2?pages:Math.min(pages,1+Math.floor(list.scrollTop/step+.05));
    return {max,step,pages,now};
  }
  function sync(){
    const active=media.matches&&!document.body.classList.contains('touch-mode');
    const {max,pages,now}=numbers();
    const hasMore=active&&max>2;
    if(bar.hidden===hasMore)bar.hidden=!hasMore;
    const str=now+' / '+pages;
    if(status.textContent!==str)status.textContent=str;
    back.disabled=list.scrollTop<2;
    next.disabled=list.scrollTop>=max-2;
    back.setAttribute('aria-label',thai()?'สูตรหน้าก่อน':'Previous recipes');
    next.setAttribute('aria-label',thai()?'สูตรหน้าถัดไป':'Next recipes');
  }
  function advance(delta){
    const {max,step,now}=numbers();
    list.scrollTop=Math.max(0,Math.min(max,(now-1+delta)*step));
    sync();
  }
  back.addEventListener('click',()=>advance(-1));
  next.addEventListener('click',()=>advance(1));
  list.addEventListener('scroll',sync,{passive:true});
  lists.set(list,sync);
  sync();
}
new MutationObserver(schedule).observe(inventory,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
new ResizeObserver(schedule).observe(inventory);
document.addEventListener('wildgrid:language',schedule);
media.addEventListener('change',schedule);
schedule();
