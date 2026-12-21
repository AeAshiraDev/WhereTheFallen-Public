import {ARMOR,armorItem} from '../survival/survival-armor.js?v=repair1';
import {makeStockItemGrid} from './stock-item-grid.js?v=itemreview1';
import {parseCompanionName} from '../mobs/npc-name.js?v=1';
import { bindStationSlots } from './station-slots.js?v=gear1';
export function bindChestMenu(panel,{bag,station,drawIcon,makeIcon,describeItem,toolLife,onDrop,stockpile}){
  const status=panel.querySelector('#chest-status'), storage=panel.querySelector('#chest-storage'),title=panel.querySelector('#chest-storage-title'),slots=new Map();
  const provideStock=document.createElement('dialog'),stockTitle=document.createElement('h2'),stockControls=document.createElement('div');
  const launch=document.createElement('button'),back=document.createElement('button'),heading=document.createElement('header'),settingsStatus=document.createElement('small');
  provideStock.setAttribute('data-chest-stockpile','');provideStock.setAttribute('aria-labelledby','chest-stock-settings-title');
  provideStock.className='chest-stock-dialog';
  stockTitle.id='chest-stock-settings-title';settingsStatus.setAttribute('role','status');
  launch.type=back.type='button';launch.className=back.className='sv-control';
  launch.hidden=true;launch.setAttribute('data-stock-settings-open','');launch.textContent='⚙';launch.setAttribute('aria-haspopup','dialog');
  back.setAttribute('data-stock-settings-back','');
  heading.append(stockTitle,back);stockControls.className='chest-actions';
  const stockLabel=document.createElement('input');stockLabel.type='text';stockLabel.maxLength=64;
  stockLabel.setAttribute('data-stock-name','');
  provideStock.append(heading,stockLabel,stockControls,settingsStatus);
  document.body.append(provideStock);
  panel.querySelector('#chest-storage-title').after(launch);
  function closeSettings(){if(provideStock.open)provideStock.close();}
  launch.addEventListener('click',()=>{
    if(provideStock.open||!setupStock())return;
    drag.reset();settingsStatus.textContent='';provideStock.showModal();back.focus({preventScroll:true});
  });
  back.addEventListener('click',closeSettings);
  provideStock.addEventListener('cancel',e=>{e.preventDefault();closeSettings();});
  provideStock.addEventListener('close',()=>{if(!launch.hidden&&panel.getClientRects().length)launch.focus({preventScroll:true});});
  function makeSelect(tags,name){
    const e=document.createElement('select');e.setAttribute('data-stock-'+name,'');
    for(const tag of tags){const o=document.createElement('option');o.value=tag;e.append(o);}
    stockControls.append(e);return e;
  }
  const f=makeSelect(['off','all','wood','mineral','match','list'],'filter'),p=makeSelect(['normal','high','low'],'priority');
  const apply=document.createElement('button');apply.type='button';apply.className='sv-control';apply.setAttribute('data-stock-apply','');stockControls.append(apply);
  const area=document.createElement('button');area.type='button';area.className='sv-control';
  area.setAttribute('data-stock-area','');stockControls.append(area);
  const grid=makeStockItemGrid({makeIcon,thai:()=>stockpile?.thai()});
  grid.root.hidden=true;provideStock.append(grid.root);
  const value=()=>{if(f.value!=='list')return f.value;const ids=grid.value();return 'restrict:'+ids.join(',');};
  const modes=document.createElement('div');modes.className='stock-filter-modes';stockControls.before(modes);
  f.hidden=true;
  const sync=()=>{
    grid.root.hidden=f.value!=='list';
    p.disabled=stockLabel.disabled=area.disabled=f.value==='off';
    for(const button of modes.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.stockMode===f.value));
  };
  f.addEventListener('change',sync);
  area.addEventListener('click',()=>stockpile?.area(value(),p.value));
  function setupStock(){
    const data=stockpile?.read(),th=stockpile?.thai();
    if(!data)return false;
    f.querySelector('optgroup')?.remove();
    const group=document.createElement('optgroup'),choices=stockpile?.choices?.()??[];
    group.label=th?'รับเฉพาะไอเทมนี้':'Only this item';
    const saved=data.filter.startsWith('restrict:')?data.filter.slice(9).split(',').filter(Boolean):data.filter.startsWith('list:')?data.filter.slice(5).split(','):data.filter.startsWith('exact:')?[data.filter.slice(6)]:[];
    grid.set(choices,saved);
    for(const {id,name} of choices.filter(row=>saved.includes(row.id)||row.id===data.filter.slice(6))){
      const o=document.createElement('option');o.value='exact:'+id;o.textContent=name;group.append(o);
    }
    if(group.children.length)f.append(group);
    const names=th?['ไม่ได้ตั้ง','ทุกอย่าง','ไม้','แร่และหิน','ชนิดที่มีในหีบ','ตารางไอเทม']:['Not assigned','All items','Wood','Minerals and stone','Match existing','Item grid'];
    modes.replaceChildren(...[...f.options].slice(0,names.length).map((o,i)=>{
      o.textContent=names[i];
      const button=document.createElement('button');button.type='button';button.className='sv-control';button.dataset.stockMode=o.value;button.textContent=names[i];
      button.addEventListener('click',()=>{f.value=o.value;sync();});return button;
    }));
    [...p.options].forEach((o,i)=>o.textContent=(th?['ลำดับปกติ','ส่งก่อน','หีบสำรอง']:['Normal','Preferred','Fallback'])[i]);
    f.setAttribute('aria-label',th?'ตัวกรองหีบงาน':'Stockpile filter');p.setAttribute('aria-label',th?'ลำดับหีบงาน':'Stockpile priority');
    stockLabel.value=data.name??'';stockLabel.placeholder=th?'ชื่อหีบ (ไม่บังคับ)':'Chest name (optional)';stockLabel.setAttribute('aria-label',stockLabel.placeholder);
    f.value=saved.length||data.filter==='restrict:'?'list':data.filter;f.dataset.prior=f.value;p.value=data.priority??'normal';sync();
    stockTitle.textContent=(data.name??(data.filter==='off'?(th?'ตั้งค่าหีบ':'Chest settings'):(th?'หีบงาน':'Stockpile')))+' · '+(data.filter.startsWith('exact:')?(th?'เฉพาะ ':'Only '):'')+(f.selectedOptions[0]?.textContent??'');
    apply.textContent=th?'บันทึก':'Save';
    area.textContent=th?'เลือกพื้นที่เพิ่มหีบ':'Add chests in area';
    back.textContent=th?'กลับไปที่หีบ':'Back to chest';return true;
  }
  apply.addEventListener('click',()=>{
    const filter=value();if(!filter)return;
    const th=stockpile?.thai();
    if(filter!=='off'&&parseCompanionName(stockLabel.value)===undefined){settingsStatus.textContent=th?'ชื่อหีบต้องไม่เกิน 32 ตัวอักษรและไม่มีอักขระควบคุม':'Use up to 32 characters without invisible controls.';return;}
    const ok=stockpile?.write(filter,p.value,stockLabel.value);
    if(ok)setupStock();
    settingsStatus.textContent=ok?(th?'บันทึกหีบงานแล้ว':'Stockpile saved.'):(th?'ตั้งหีบงานไม่ได้':'Could not set this stockpile.');
  });
  let cellCount=0;
  const nav=panel.querySelector('#cabinet-nav');
  const controls=[...nav?.querySelectorAll('button')??[]];
  const updateNav=()=>{
    if(!nav)return;
    const max=storage.scrollHeight-storage.clientHeight;
    nav.hidden=cellCount<=27||max<2;
    controls.forEach((b,i)=>{b.disabled=i?storage.scrollTop>=max-1:storage.scrollTop<=1;});
  };
  controls.forEach((b,i)=>b.addEventListener('click',()=>{
    const stride=(storage.firstElementChild?.getBoundingClientRect().height??0)+parseFloat(getComputedStyle(storage).rowGap||0);
    storage.scrollBy({top:stride*3*(i?1:-1),behavior:'smooth'});
  }));
  storage.addEventListener('scroll',updateNav,{passive:true});
  new ResizeObserver(updateNav).observe(storage);
  function fill(parent,kind,start,length){
    const grid=panel.querySelector(parent);
    for(let i=start;i<start+length;i++){
      const key=kind+i, node=document.createElement('button');
      node.type='button';node.className='sv-slot';node.dataset.storeKey=key;
      if(kind==='chest'&&i>=27&&i%27<9)node.dataset.bankStart='';
      slots.set(key,{node,kind,index:i,signature:null,item:null});
      grid.append(node);
    }
  }
  fill('#chest-pack','pack',9,36);fill('#chest-hotbar','pack',0,9);
  const overlay=document.createElement('div'),gear=document.createElement('div');
  overlay.style.setProperty('--profile-slot','clamp(29px,4.1dvh,47px)');
  overlay.className='inventory-gear-overlay';gear.className='sv-gear';overlay.append(gear);
  for(const [index,label] of [...ARMOR.map(a=>a.slot),'Left'].entries()){
    const kind=index===ARMOR.length?'offhand':'armor',i=kind==='armor'?index:0;
    const node=document.createElement('button');
    node.type='button';node.className='sv-slot';node.dataset.storeKey=kind+i;node.dataset.svKind=kind;
    if(kind==='armor'){
      const piece=document.createElement('div');piece.className='sv-armor-piece';piece.append(node);gear.append(piece);
    }else{node.classList.add('sv-offhand');overlay.append(node);}
    slots.set(kind+i,{node,kind,index:i,label,signature:null,item:null});
  }
  function paint(){
    const id=station();if(!id)return;
    if(!overlay.isConnected)document.getElementById('inventory-avatar-panel')?.append(overlay);
    const inventory=bag(),chest=inventory.chestSlots(id),groups={chest,pack:inventory.slots,armor:inventory.equipment,offhand:[inventory.offhand]};
    if(chest.length!==cellCount){
      for(const [key,entry] of slots)if(entry.kind==='chest')slots.delete(key);
      storage.replaceChildren();storage.scrollTop=0;cellCount=chest.length;
      storage.classList.toggle('cabinet-scroll',cellCount>27);
      fill('#chest-storage','chest',0,cellCount);
      updateNav();
      title.textContent=cellCount>27?'Cabinet \u00b7 '+(cellCount/27)+' chests \u00b7 '+cellCount+' slots':'Chest';
    }
    for(const entry of slots.values()){
      const {node,kind,index}=entry,item=groups[kind]?.[index];
      entry.item=item;
      node.dataset.packLocked=String(kind==='pack'&&bag().isLocked(index));
      const sig=item?item.id+'/'+item.count+'/'+(item.wear??0):'';
      if(sig===entry.signature)continue;
      entry.signature=sig;node.dataset.svFilled=String(!!item);node.replaceChildren();
      const life=item?(armorItem(item.id)?.life||toolLife(item.id)):0;
      const name=item?describeItem(item.id)+(life?', '+(life-(item.wear??0))+' uses left':''):'Empty';
      node.title=name;node.setAttribute('aria-label',(kind==='chest'?'Chest ':index<9?'Hotbar ':'Inventory ')+(kind==='pack'&&index>=9?index-8:index+1)+': '+name+(item?', '+item.count:''));
      if(entry.label){
        node.setAttribute('aria-label',entry.label+': '+name);
        if(!item){const text=document.createElement('span');text.className='sv-armor-empty';text.textContent=entry.label;node.append(text);}
      }
      if(item){
        const icon=makeIcon?.(item.id)??document.createElement('canvas');
        if(!makeIcon){icon.width=icon.height=16;drawIcon(icon,item.id);}
        const count=document.createElement('span');count.className='sv-count';count.textContent=item.count;
        count.setAttribute('aria-hidden','true');node.append(icon);if(!entry.label||item.count>1)node.append(count);
        if(life&&item.wear){const bar=document.createElement('i');bar.className='tool-condition sv-condition';bar.style.setProperty('--condition',(100*(life-item.wear)/life)+'%');node.append(bar);}
      }
    }
  }
  const drag=bindStationSlots(panel,{extraRoot:overlay,
    selector:'[data-store-key]',keyOf:b=>b.dataset.storeKey,canStart:key=>!!station()&&!!slots.get(key)?.item,
    canDrop:(from,to)=>from!==to&&slots.has(to),
    move(from,to,portion){
      const id=station(),a=slots.get(from),b=slots.get(to);
      if(!id||!a?.item||!b||from===to)return false;
      const ok=bag().moveStack(a,b,portion,2,id);
      status.textContent=ok?'':'That stack could not be moved.';
      paint();return ok;
    },
    throwOut:onDrop?(from,portion)=>{
      const id=station(),slot=slots.get(from);
      if(slot?.kind==='pack'&&bag().isLocked(slot.index)){status.textContent='Locked slot. Unlock it before dropping items.';return;}
      if(id&&slot&&bag().dropSlotStack(slot,portion,onDrop,2,id))status.textContent='';
      paint();
    }:null,
    mouse:{
      quickGroup:key=>{const r=slots.get(key);return r?.kind==='chest'?'chest':r?.kind==='pack'?(r.index<9?'hotbar':'pack'):null;},
      stack:key=>{const r=slots.get(key);return r&&!r.node.matches('[data-pack-locked=true]')?r.item:null;},
      held:()=>bag().held,eligible:key=>!!station()&&!!slots.get(key)&&bag().cursorAccepts(slots.get(key),2,station()),
      pick(key,half){const id=station();if(!id)return false;const ok=bag().cursorMove(slots.get(key),true,half,2,id);if(ok)paint();return ok;},
      put(key,half){const id=station();if(!id)return false;const ok=bag().cursorMove(slots.get(key),false,half,2,id);if(ok)paint();return ok;},
      spread(keys,one){const id=station();if(id)bag().spreadHeld(keys.map(key=>slots.get(key)),one,2,id);paint();},
      drop(one){bag().dropSlotStack({kind:'held',index:0},one,onDrop);paint();},drawIcon,makeIcon,describe:describeItem,
    },
    quick(from){
      const id=station(),a=slots.get(from);if(!id||!a?.item)return;
      const inventory=bag();
      if(a.label){
        const index=inventory.slots.findIndex((s,i)=>i>=9&&!s&&!inventory.isLocked(i));
        status.textContent=index>=0&&inventory.moveStack(a,{kind:'pack',index},false,2,id)?'':'No free inventory slot.';
        paint();return;
      }
      const n=a.kind==='pack'&&a.index<9?inventory.quickPack(a.index):
        inventory.transferChest(id,a.kind==='chest'?'withdraw':'deposit',a.index,false,true).moved;
      status.textContent=n?'':'No room to quick-move that stack.';
      paint();
    },
  });
  function sort(kind){
    const id=station();if(!id)return;
    drag.reset();
    const {ok,error}=bag().sortStorage(kind==='chest'?id:null);
    status.textContent=ok?(kind==='chest'?'Storage sorted.':'Pack sorted.'):error==='storage'?'Could not save the sort.':'Already sorted.';
    paint();
  }
  function quickStack(){
    const id=station();if(!id)return;
    drag.reset();
    const {moved,error}=bag().quickStackChest(id);
    status.textContent=moved?'Stored '+moved+' matching items.':error==='storage'?'Could not save the transfer.':error==='full'?'No room for matching items.':'No matching items in the pack.';
    paint();
  }
  panel.querySelector('#sort-chest')?.addEventListener('click',()=>sort('chest'));
  panel.querySelector('#sort-chest-pack')?.addEventListener('click',()=>sort('pack'));
  panel.querySelector('#quick-stack-chest')?.addEventListener('click',quickStack);
  for(const ev of ['mousedown','auxclick'])panel.addEventListener(ev,e=>{if(e.button===1&&e.target.closest('[data-store-key]'))e.preventDefault();});
  panel.addEventListener('pointerdown',e=>{
    if(e.button!==1)return;
    const entry=slots.get(e.target.closest('[data-store-key]')?.dataset.storeKey);
    if(!entry)return;e.preventDefault();sort(entry.kind);
  });
  return {paint,quickStack,closeSettings,get settingsOpen(){return provideStock.open;},
    reset(){overlay.remove();drag.reset();storage.scrollTop=0;status.textContent='';closeSettings();
      const data=stockpile?.read(),assigned=data?.filter&&data.filter!=='off';
      launch.hidden=!data;const label=stockpile?.thai()?(assigned?'ตั้งค่าหีบงาน':'ตั้งค่าหีบ'):(assigned?'Stockpile settings':'Chest settings');
      launch.title=label;launch.setAttribute('aria-label',label);
    }};
}
