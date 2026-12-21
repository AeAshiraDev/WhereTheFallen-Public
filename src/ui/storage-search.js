import {findNearbyStock} from '../survival/storage-search.js?v=1';
export function bindStorageSearch(root,{nearby,read,describe,locate}){
  const input=root.querySelector('input'),list=root.querySelector('ol'),summary=root.querySelector('[role=status]'),button=root.previousElementSibling.querySelector('[data-storage-open]');
  let locations=[];
  function paint(){
    const term=input.value.trim(),{rows,total}=findNearbyStock(locations,read,describe,term);
    summary.textContent=!term?locations.length+' storage blocks within 20 blocks.':!rows.length?'No matching items in nearby storage.':total.toLocaleString()+' matching items in '+rows.length+' storage blocks'+(rows.length>24?' / showing closest 24':'')+'.';
    list.replaceChildren();
    for(const row of rows.slice(0,24)){
      const entry=document.createElement('li'), action=document.createElement('button'),info=document.createElement('small');
      action.type='button';action.className='sv-control';action.textContent='Locate';action.onclick=()=>locate(row);
      info.textContent=row.items.map(s=>describe(s.id)+' ×'+s.count.toLocaleString()).join(', ');
      const title=document.createElement('strong');title.textContent='X '+row.x+'  Y '+row.y+'  Z '+row.z+' · '+Math.sqrt(row.d2).toFixed(1)+' blocks';
      entry.append(title,action,info);list.append(entry);
    }
  }
  function close(){root.hidden=true;button.setAttribute('aria-expanded','false');}
  button.onclick=()=>{
    if(!root.hidden){close();return;}
    locations=nearby();root.hidden=false;button.setAttribute('aria-expanded','true');paint();input.focus();
  };
  input.oninput=paint;
  input.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close();button.focus();}};
  return {close,refresh(){if(!root.hidden)paint();}};
}