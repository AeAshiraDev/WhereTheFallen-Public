import {stackLimit,validItemStack} from '../survival/item-stack.js?v=kit1';

const equal=(a,b)=>a?.id===b?.id&&(a?.wear??0)===(b?.wear??0);
const fragment=(s,count)=>({id:s.id,count,...(s.wear?{wear:s.wear}:{})});
const add=(s)=>s&&fragment(s,s.count);
const forgeKeys=['in:0','in:1','in:2','fuel','out:0','out:1','out:2'];
const forgeSlots=s=>[...s.input,s.fuelSlot,...s.out];

// One viewer per physical chest group, held by the authoritative host.
// Claim the actual member cells so alternate halves cannot open separately.
export function createChestViewerLock(now=()=>performance.now(),timeout=4500){
  const byCell=new Map(),byPlayer=new Map();
  function close(player){
    const lock=byPlayer.get(player);if(!lock)return;
    for(const key of lock.keys)if(byCell.get(key)===lock)byCell.delete(key);
    byPlayer.delete(player);
  }
  function holder(key){
    const lock=byCell.get(key);
    if(lock&&lock.until<=now()){close(lock.player);return null;}
    return lock??null;
  }
  function owns(keys,player){return keys.length>0&&keys.every(k=>holder(k)?.player===player);}
  function open(keys,player,local=false){
    if(!player||!keys.length||keys.some(k=>{const l=holder(k);return l&&l.player!==player;}))return false;
    close(player);
    const lock={player,keys:[...keys],until:local?Infinity:now()+timeout};byPlayer.set(player,lock);
    for(const key of keys)byCell.set(key,lock);
    return true;
  }
  return {open,owns,close,clear(){byCell.clear();byPlayer.clear();}};
}

export function stationState(target,bag,forge){
  if(target.kind==='chest')return {kind:'chest',slots:bag.chestSlots(target.keys)};
  const s=forge.get(target.keys[0]);
  return {kind:'furnace',slots:forgeSlots(s),progress:s.progress,burn:s.burn,burnMax:s.burnMax};
}

// The host runs the same forge rules as single player, but with a one-stack
// adapter. It never trusts a client's replacement snapshot of the container.
export function exchangeStation(target,bag,forge,op,index,stack,known){
  if(!['put','take','quickPut'].includes(op)||!validItemStack(stack,known))return null;
  if(op==='quickPut'){
    const spent=target.kind==='chest'?bag.roomChestQuickPut(target.keys,stack):0;
    return spent?{spent}:null;
  }
  const state=stationState(target,bag,forge),old=state.slots[index];
  if(!Number.isInteger(index)||index<0||index>=state.slots.length)return null;
  if(op==='put'){
    if(old&&!equal(old,stack))return null;
    const n=Math.min(stack.count,stackLimit(stack.id)-(old?.count??0));if(n<=0)return null;
    if(target.kind==='chest'){
      if(!bag.roomChestWrite(target.keys,index,fragment(stack,n+(old?.count??0))))return null;
      return {spent:n};
    }
    const adapter={slots:[fragment(stack,n)],isLocked:()=>false,stationExchange:(_i,_s,commit)=>commit()};
    const moved=forge.move(target.keys[0],adapter,'bag:0',forgeKeys[index]);
    return moved?{spent:moved}:null;
  }
  if(!old||!equal(old,stack))return null;
  const n=Math.min(old.count,stack.count),item=fragment(old,n);
  if(target.kind==='chest'){
    if(!bag.roomChestWrite(target.keys,index,n===old.count?null:fragment(old,old.count-n)))return null;
  }else{
    const adapter={stationInsert(s,commit){const count=Math.min(s.count,n);return commit(count)?count:0;}};
    if(!forge.quickMove(target.keys[0],adapter,forgeKeys[index]))return null;
  }
  return {item};
}

export function createRoomStationPanel(root,{slots,isLocked,label,drawIcon,transfer}){
  const doc=root.ownerDocument;let prev='',pick=-1,one=false,current=null,busy=false;
  const button=(text,fn)=>{const b=doc.createElement('button');b.type='button';b.className='secondary-button';b.textContent=text;b.onclick=fn;return b;};
  function render(force=false){
    const next=JSON.stringify([current,slots(),pick,one,busy]);if(!force&&next===prev)return;prev=next;
    const focus=doc.activeElement?.dataset?.roomSlot,scroll=root.querySelector('.room-cabinet-grid')?.scrollTop??0;
    const help=doc.createElement('p');help.className='model-status';
    help.textContent=busy?'Waiting for host…':!current?'Reading station…':pick<0?'Select an item in your bag to store it, or select a station slot to take it.':'Select a matching or empty station slot to store the selected item.';
    const controls=doc.createElement('div');controls.className='room-station-controls';
    const qty=button(one?'Amount: 1':'Amount: stack',()=>{one=!one;render();});qty.setAttribute('aria-pressed',String(one));controls.append(qty);
    if(pick>=0)controls.append(button('Clear selection',()=>{pick=-1;render();}));
    const card=(s,id,fn,disabled=false)=>{
      const b=button('',fn);b.dataset.roomSlot=id;b.disabled=disabled||busy;
      const name=s?label(s.id)+' ×'+s.count:'Empty';b.title=name;b.setAttribute('aria-label',name);
      if(s){const c=doc.createElement('canvas');c.width=c.height=32;drawIcon(c,s.id);b.append(c);const n=doc.createElement('small');n.textContent=String(s.count);b.append(n);}
      return b;
    };
    const group=(title,list,fn,cabinet=false)=>{
      const h=doc.createElement('h3');h.textContent=title;
      const row=doc.createElement('div');row.className='room-station-slots';
      if(cabinet){
        row.classList.add('room-cabinet-grid');
        list.forEach((s,i)=>{const slot=fn(s,i);if(i>=27&&i%27<9)slot.dataset.bankStart='';row.append(slot);});
      }else list.forEach((s,i)=>row.append(fn(s,i)));
      return [h,row];
    };
    const parts=[help,controls];
    if(current){
      const groups=current.kind==='chest'?[['Shared chest',0,current.slots.length]]:[['Input',0,3],['Fuel',3,4],['Output',4,7]];
      for(const [name,a,b] of groups)parts.push(...group(name,current.slots.slice(a,b),(s,i)=>card(s,'station:'+(i+a),()=>transfer(i+a,pick,one),pick<0&&!s||pick>=0&&i+a>=4&&current.kind==='furnace'),current.kind==='chest'));
      if(current.kind==='furnace'){
        const p=doc.createElement('p');p.className='model-status';
        p.textContent='Fire '+Math.ceil(current.burn)+' s · Smelting '+Math.floor(Math.max(...current.progress)/5*100)+'%';parts.push(p);
      }
      parts.push(...group('Your inventory',slots(),(s,i)=>{
        const b=card(s,'bag:'+i,()=>{pick=pick===i?-1:i;render();},!s||isLocked(i));b.setAttribute('aria-pressed',String(pick===i));return b;
      }));
    }
    root.replaceChildren(...parts);const cabinet=root.querySelector('.room-cabinet-grid');if(cabinet)cabinet.scrollTop=scroll;if(focus)Array.from(root.querySelectorAll('[data-room-slot]')).find(b=>b.dataset.roomSlot===focus)?.focus({preventScroll:true});
  }
  return {
    set(state,waiting){current=state;busy=waiting;if(pick>=0&&!slots()[pick])pick=-1;render();},
    reset(){current=null;pick=-1;one=false;busy=false;prev='';root.replaceChildren();}
  };
}
