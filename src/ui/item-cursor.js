import {stackLimit} from '../survival/item-stack.js?v=kit1';
import {outsideInventory} from '../survival/item-throw.js?v=2';

// Pure distribution plan. Incompatible/full slots are excluded by the caller.
// Left drag puts the same share in every slot; the remainder stays on cursor.
export function cursorShares(stack, destinations, one=false){
  if(!stack||!destinations.length)return [];
  const share=one?1:Math.max(1,Math.floor(stack.count/destinations.length));
  let left=stack.count;
  return destinations.map(d=>{
    const count=Math.max(0,Math.min(left,share,stackLimit(stack.id)-(d.item?.count??0)));
    left-=count;return count;
  });
}

export function bindItemCursor(host,{extraRoot,selector,keyOf,stack,held,eligible,pick,put,spread,quick,quickGroup=()=>null,drop,drawIcon,makeIcon,enabled=()=>!host.hidden}){
  const doc=host.ownerDocument,ctl=new AbortController(),opt={signal:ctl.signal};
  let active=null,ghost=null,cursorX=0,cursorY=0,seenMouse=false,signature='';
  const slot=el=>{const b=el?.closest?.(selector);return b&&!b.disabled&&(host.contains(b)||extraRoot?.contains(b))?b:null;};
  const target=(x,y)=>slot(doc.elementFromPoint(x,y));
  function iconFor(id){
    const ready=makeIcon?.(id);if(ready)return ready;
    const icon=doc.createElement('canvas');icon.width=icon.height=16;drawIcon?.(icon,id);return icon;
  }
  function cloneIcon(icon){
    const clone=icon.cloneNode();if(icon.tagName==='CANVAS')clone.getContext('2d').drawImage(icon,0,0);
    return clone;
  }
  const hints=host.id==='chest-panel'||host.id==='survival-inventory';
  let noticeTimer;
  function hint(mode){
    if(hints&&host.dataset.slotHint!==mode)host.dataset.slotHint=mode;
  }
  if(hints){
    // Keep feedback in the live region. Instructions return when it expires.
    const observer=new MutationObserver(records=>{
      for(const {target} of records){
        if(!target.matches?.('#chest-status,.sv-status')||!target.textContent)continue;
        clearTimeout(noticeTimer);
        noticeTimer=setTimeout(()=>{if(host.contains(target))target.textContent=''},2600);
      }
    });
    observer.observe(host,{childList:true,subtree:true});
    ctl.signal.addEventListener('abort',()=>{observer.disconnect();clearTimeout(noticeTimer)});
  }
  function paint(){
    const item=enabled()&&seenMouse?held():null;
    if(hints)hint(active?.sweep?'quick':active?.moved&&item?(active.button===2?'one':'split'):item?'held':'idle');
    const remaining=item?item.count-(active?.placed??0):0;
    if(!item||remaining<=0){ghost?.remove();ghost=null;signature='';return;}
    if(!ghost){
      ghost=doc.createElement('div');ghost.className='sv-drag-ghost sv-mouse-cursor';
      ghost.setAttribute('aria-hidden','true');doc.body.append(ghost);
    }
    ghost.style.transform='translate('+(Math.round(cursorX)+7)+'px,'+(Math.round(cursorY)+7)+'px)';
    const key=item.id+'/'+remaining+'/'+(item.wear??0);
    if(signature===key)return;signature=key;
    const qty=doc.createElement('span');qty.className='sv-count';qty.textContent=remaining>1?remaining:'';
    ghost.replaceChildren(iconFor(item.id),qty);
  }
  function mark(a,b){
    if(!b)return;
    const key=keyOf(b);
    if(key===a.source||!eligible(key))return;
    const previous=a.keys.get(key);
    if(previous&&previous!==b)previous.classList.remove('sv-spread-target');
    a.keys.set(key,b);b.classList.add('sv-spread-target');
  }
  function preview(a){
    const item=held(),destinations=[];
    let liveSlots=null;
    for(const [key,old] of a.keys){
      let b=old;
      if(!host.contains(b)){
        liveSlots??=new Map([...host.querySelectorAll(selector)].filter(n=>!n.disabled).map(n=>[keyOf(n),n]));
        b=liveSlots.get(key);
        old.classList.remove('sv-spread-target');
        if(b)a.keys.set(key,b);
      }
      if(b&&!b.disabled&&eligible(key)){b.classList.add('sv-spread-target');destinations.push({key,b,item:stack(key)});}
      else b?.classList.remove('sv-spread-target');
    }
    const shares=cursorShares(item,destinations,a.button===2),keep=new Set();
    a.placed=0;
    for(const [i,row] of destinations.entries()){
      const count=shares[i];if(!count)continue;
      const {b,item:existing}=row,total=(existing?.count??0)+count;
      a.placed+=count;keep.add(b);
      const sig=item.id+'/'+total+'/'+count;
      let p=a.previews.get(b);
      if(!p){
        const root=doc.createElement('span');root.className='sv-spread-preview';root.setAttribute('aria-hidden','true');
        b.append(root);b.classList.add('sv-previewing');
        a.previews.set(b,p={root,sig:''});
      }
      if(p.sig===sig&&p.root.parentNode===b)continue;
      if(p.root.parentNode!==b)b.append(p.root);
      p.sig=sig;p.root.dataset.count=String(total);p.root.dataset.added=String(count);
      const n=doc.createElement('span');n.className='sv-preview-count';n.textContent=String(total);
      a.icon??=iconFor(item.id);
      const icon=cloneIcon(a.icon);
      p.root.replaceChildren(icon,n);
    }
    for(const [b,p] of a.previews)if(!keep.has(b)){p.root.remove();b.classList.remove('sv-previewing');a.previews.delete(b);}
    return destinations.map(d=>d.key);
  }
  function quickVisit(a,b){
    if(!b||!a.group)return;
    const key=keyOf(b);
    if(a.seen.has(key)||quickGroup(key)!==a.group)return;
    a.seen.add(key);if(stack(key))quick?.(key);
  }
  function walk(a,x,y,visit){
    // Fast pointer events can skip narrow cells; sample the swept path.
    const dx=x-a.px,dy=y-a.py,n=Math.max(1,Math.min(240,Math.ceil(Math.hypot(dx,dy)/5)));
    for(let i=1;i<=n;i++)visit(a,target(a.px+dx*i/n,a.py+dy*i/n));
    a.px=x;a.py=y;
  }
  function reset(hide=true){
    for(const b of active?.keys.values()??[])b.classList.remove('sv-spread-target');
    for(const [b,p] of active?.previews??[]){p.root.remove();b.classList.remove('sv-previewing');}
    active=null;if(hide){seenMouse=false;paint();}
  }
  function begin(e,key){
    const had=!!held(),sweep=key!==null&&e.button===0&&e.shiftKey&&!had;
    if(hints){
      const notice=host.querySelector('#chest-status,.sv-status');
      if(notice?.textContent)notice.textContent='';
      hint(sweep?'quick':had?'held':e.button===2?'half':'pick');
    }
    active={id:e.pointerId,button:e.button,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,key,had,sweep,
      group:sweep?quickGroup(key):null,seen:new Set(),keys:new Map(),previews:new Map(),placed:0,moved:false};
  }
  for(const root of [host,extraRoot].filter(Boolean))root.addEventListener('pointerdown',e=>{
    if(!enabled()||e.defaultPrevented||e.pointerType!=='mouse'||(e.button!==0&&e.button!==2)||e.altKey||active)return;
    const b=slot(e.target),key=b?keyOf(b):null;
    if(key===null&&!held())return;
    seenMouse=true;cursorX=e.clientX;cursorY=e.clientY;begin(e,key);
    if(active.sweep&&active.group){quickVisit(active,b);e.preventDefault();paint();}
  },opt);
  doc.addEventListener('pointerdown',e=>{
    if(active||!enabled()||!held()||e.pointerType!=='mouse'||!(e.button===0||e.button===2)||host.contains(e.target)||
      !outsideInventory(host,e.target,e.clientX,e.clientY))return;
    begin(e,null);
  },opt);
  function advance(a,e){
    const x=e.clientX,y=e.clientY;
    if(!a.moved&&Math.hypot(x-a.x,y-a.y)>=5){
      a.moved=true;
      if(!a.sweep&&!a.had&&a.key!==null&&stack(a.key)){a.source=a.key;pick(a.key,a.button===2);}
      else if(!a.sweep&&a.had&&a.key!==null)mark(a,target(a.x,a.y));
    }
    if(!a.moved)return;
    if(a.sweep){
      if(e.shiftKey)walk(a,x,y,quickVisit);
      else{a.px=x;a.py=y;}
    }else if(held())walk(a,x,y,mark);
  }
  doc.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    if(!enabled()){if(active)reset();return;}
    cursorX=e.clientX;cursorY=e.clientY;seenMouse=true;
    const a=active;
    if(a?.id===e.pointerId){
      advance(a,e);
      if(a.moved&&!a.sweep&&held())preview(a);
    }
    paint();
  },{...opt,passive:true});
  doc.addEventListener('pointerup',e=>{
    const a=active;if(!a||a.id!==e.pointerId||a.button!==e.button)return;
    if(!enabled()){reset();return;}
    advance(a,e);
    const b=target(e.clientX,e.clientY),key=b?keyOf(b):null;
    cursorX=e.clientX;cursorY=e.clientY;seenMouse=true;
    const keys=a.moved&&!a.sweep&&held()?preview(a):[];
    reset(false);
    if(a.sweep){
      if(!a.group&&!a.moved&&key!==null&&key===a.key)quick?.(key);
    }else if(a.moved){
      if(keys.length&&held())spread(keys,a.button===2);
      else if(!b&&held()&&outsideInventory(host,e.target,e.clientX,e.clientY))drop?.(a.button===2);
      else if(b&&!a.had&&key!==a.key&&held()&&a.button===0)put(key,false);
    }else if(key!==null&&key===a.key){
      if(held())put(key,a.button===2);
      else pick(key,a.button===2);
    }else if(!b&&held()&&outsideInventory(host,e.target,e.clientX,e.clientY))drop?.(a.button===2);
    paint();
  },{...opt,capture:true});
  doc.addEventListener('pointercancel',e=>{if(active?.id===e.pointerId)reset();},opt);
  doc.defaultView.addEventListener('blur',()=>reset(),opt);
  return {paint,reset,dispose(){reset();ctl.abort();}};
}
