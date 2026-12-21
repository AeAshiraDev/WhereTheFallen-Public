import {bindItemCursor} from './item-cursor.js?v=gear1';
import {outsideInventory} from '../survival/item-throw.js?v=1';
// Shared drag and tap behavior for station slots. Station rules decide what can move.
export function bindStationSlots(host,{extraRoot,selector,keyOf,canStart,canDrop,move,quick,throwOut,mouse}){
  const doc=host.ownerDocument;
  let active=null, selected=null;
  const cursor=mouse?bindItemCursor(host,{extraRoot,selector,keyOf,quick,...mouse}):null;
  const slot=el=>{const b=el?.closest?.(selector);return b&&(host.contains(b)||extraRoot?.contains(b))?b:null;};
  function select(next){
    if(selected===next)return;
    selected?.classList.remove('sv-tap-selected');selected?.removeAttribute('aria-pressed');
    selected=next;
    selected?.classList.add('sv-tap-selected');selected?.setAttribute('aria-pressed','true');
  }
  function activate(b,portion){
    if(selected===b){select(null);return;}
    if(selected&&canStart(keyOf(selected))&&canDrop(keyOf(selected),keyOf(b))){
      if(move(keyOf(selected),keyOf(b),portion))select(null);
      return;
    }
    select(canStart(keyOf(b))?b:null);
  }
  function cancel(){
    if(!active)return;
    const a=active;active=null;
    a.ghost?.remove();a.over?.classList.remove('sv-over');a.button.classList.remove('sv-source');
    if(host.hasPointerCapture?.(a.id))host.releasePointerCapture(a.id);
  }
  for(const root of [host,extraRoot].filter(Boolean))root.addEventListener('pointerdown',e=>{
    if(cursor&&e.pointerType==='mouse'||active||e.isPrimary===false||!(e.button===0||e.button===2&&e.pointerType==='mouse'))return;
    const b=slot(e.target);if(!b)return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,button:b,from:keyOf(b),pointer:e.pointerType,mouseButton:e.button,
      portion:e.button===2?'half':e.shiftKey,moved:false};
  });
  doc.addEventListener('pointermove',e=>{
    const a=active;if(!a||a.id!==e.pointerId)return;
    if(!a.ghost){
      if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return;
      a.moved=true;
      if(!canStart(a.from))return;
      const ghost=doc.createElement('div');ghost.className='sv-drag-ghost';ghost.setAttribute('aria-hidden','true');
      const src=a.button.querySelector('canvas'), count=a.button.querySelector('.sv-count');
      if(src){const canvas=src.cloneNode();canvas.getContext('2d').drawImage(src,0,0);ghost.append(canvas);}
      if(count){
        const qty=count.cloneNode(true);
        if(a.portion)qty.textContent=String(a.portion==='half'?Math.ceil(Number(count.textContent)/2):1);
        ghost.append(qty);
      }
      doc.body.append(ghost);a.ghost=ghost;a.button.classList.add('sv-source');select(null);
      try{host.setPointerCapture(e.pointerId);}catch{}
    }
    ghostPosition(a.ghost,e);
    const elt=doc.elementFromPoint(e.clientX,e.clientY),b=slot(elt);
    a.ghost.classList.toggle('sv-throw',!!throwOut&&a.button.dataset.packLocked!=='true'&&outsideInventory(host,elt,e.clientX,e.clientY));
    const over=b&&b!==a.button&&canDrop(a.from,keyOf(b))?b:null;
    if(over!==a.over){a.over?.classList.remove('sv-over');over?.classList.add('sv-over');a.over=over;}
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  function ghostPosition(ghost,e){ghost.style.transform='translate('+(e.clientX+11)+'px,'+(e.clientY+9)+'px)';}
  doc.addEventListener('pointerup',e=>{
    const a=active;if(!a||a.id!==e.pointerId||a.pointer==='mouse'&&a.mouseButton!==e.button)return;
    const elt=doc.elementFromPoint(e.clientX,e.clientY),b=slot(elt);
    cancel();
    if(a.ghost){
      if(b&&b!==a.button)move(a.from,keyOf(b),a.portion);
      else if(!b&&throwOut&&outsideInventory(host,elt,e.clientX,e.clientY))throwOut(a.from,a.portion);
    }else if(!a.moved&&a.pointer==='touch')activate(a.button,a.portion);
    else if(!a.moved&&a.mouseButton===0&&e.shiftKey&&b===a.button&&canStart(a.from)){
      select(null);quick?.(a.from);
    }
  },true);
  doc.addEventListener('pointercancel',e=>{if(active?.id===e.pointerId)cancel();});
  host.addEventListener('lostpointercapture',e=>{if(e.target===host&&active?.id===e.pointerId)cancel();});
  doc.defaultView.addEventListener('blur',()=>{cancel();select(null);});
  for(const root of [host,extraRoot].filter(Boolean))root.addEventListener('click',e=>{const b=slot(e.target);if(b&&e.detail===0){if(e.shiftKey&&canStart(keyOf(b))){select(null);quick?.(keyOf(b));}else activate(b,false);}});
  for(const root of [host,extraRoot].filter(Boolean))root.addEventListener('contextmenu',e=>e.preventDefault());
  for(const root of [host,extraRoot].filter(Boolean))root.addEventListener('dragstart',e=>e.preventDefault());
  return {reset(){cursor?.reset();cancel();select(null);}};
}
