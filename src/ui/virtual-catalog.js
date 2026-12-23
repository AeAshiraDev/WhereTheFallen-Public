/** Visible rows only. The full scroll height represents every catalog entry. */
export function catalogWindow(count,columns,rowHeight,gap,viewportHeight,scrollTop,overscan=2){
 count=Math.max(0,Math.trunc(count));columns=Math.max(1,Math.trunc(columns));
 const pitch=Math.max(1,rowHeight+gap),rows=Math.ceil(count/columns),height=Math.max(0,rows*pitch-gap);
 const scroll=Math.max(0,Math.min(Number.isFinite(scrollTop)?scrollTop:0,Math.max(0,height-viewportHeight)));
 const first=Math.max(0,Math.floor(scroll/pitch)-overscan);
 const last=Math.min(rows,Math.ceil((scroll+Math.max(0,viewportHeight))/pitch)+overscan);
 return {start:first*columns,end:Math.min(count,last*columns),top:first*pitch,height,scroll,pitch,rows};
}

// A small live window of real buttons, not canvas hit-testing. Search and all
// keyboard/mouse/touch actions continue to use the original item IDs.
export function createVirtualCatalog(viewport,makeCard,{focusCard=card=>card}={}){
 const doc=viewport.ownerDocument,win=doc.defaultView,surface=doc.createElement('div'),grid=doc.createElement('div');
 surface.className='sv-virtual-surface';grid.className='sv-virtual-window';surface.append(grid);viewport.append(surface);
 viewport.classList.add('sv-virtual-catalog');viewport.tabIndex=0;
 let items=[],nodes=new Map(),layout=null,raf=0,disposed=false,signature='',pendingScroll=null;
 const gap=3,overscan=2;
 function measure(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(w<1||h<1)return null;
  const css=win.getComputedStyle(viewport),preferred=Math.max(1,parseInt(css.getPropertyValue('--catalog-columns'),10)||5);
  const fixed=parseFloat(css.getPropertyValue('--catalog-row'))||0;
  const columns=fixed>0?Math.max(1,Math.min(12,Math.floor((w+gap)/(fixed+gap)))):preferred;const rowHeight=Math.max(24,Math.floor((w-(columns-1)*gap)/columns));
  return {columns,rowHeight,h,pitch:rowHeight+gap,w};
 }
 function refresh(restore=null){
  if(disposed)return;
  if(restore!==null)pendingScroll=restore;
  if(raf){win.cancelAnimationFrame(raf);raf=0;}
  const m=measure();if(!m)return;
  const resized=layout&&(layout.columns!==m.columns||layout.rowHeight!==m.rowHeight);
  let to=viewport.scrollTop;
  if(pendingScroll!==null){to=pendingScroll;pendingScroll=null;}
  else if(resized&&items.length){
   const anchor=Math.floor(to/layout.pitch)*layout.columns,part=(to%layout.pitch)/layout.pitch;
   to=Math.floor(anchor/m.columns)*m.pitch+part*m.pitch;
  }
  const r=catalogWindow(items.length,m.columns,m.rowHeight,gap,m.h,to,overscan);layout=m;
  surface.style.height=r.height+'px';
  grid.style.setProperty('--catalog-live-columns',String(m.columns));grid.style.setProperty('--catalog-live-row',m.rowHeight+'px');
  grid.style.top=r.top+'px';if(Math.abs(viewport.scrollTop-r.scroll)>.5)viewport.scrollTop=r.scroll;
  const key=[r.start,r.end,m.columns,m.rowHeight].join(':');if(key===signature)return;signature=key;
  const active=doc.activeElement,focus=active?.closest?.('[data-catalog-index]'),focusedId=focus&&grid.contains(focus)?[...nodes].find(([,card])=>card===focus)?.[0]:null;
  const next=new Map(),frag=doc.createDocumentFragment();
  for(let i=r.start;i<r.end;i++){const item=items[i];let card=nodes.get(item.id);if(!card)card=makeCard(item);card.dataset.catalogIndex=String(i);card.setAttribute('aria-posinset',String(i+1));card.setAttribute('aria-setsize',String(items.length));frag.append(card);next.set(item.id,card);}
  grid.replaceChildren(frag);nodes=next;
  if(focusedId){const card=nodes.get(focusedId);if(card)(card.contains(active)?active:focusCard(card))?.focus({preventScroll:true});else viewport.focus({preventScroll:true});}
 }
 function schedule(){if(!disposed&&!raf)raf=win.requestAnimationFrame(()=>{raf=0;refresh();});}
 function setItems(next,reset=true){
  items=next;signature='';if(reset)pendingScroll=0;
  if(!items.length){grid.replaceChildren();nodes.clear();surface.style.height='0px';return;}
  if(viewport.isConnected)refresh();
 }
 function focusIndex(index){
  if(!layout||!items.length)return;
  const i=Math.max(0,Math.min(items.length-1,index)),row=Math.floor(i/layout.columns),y=row*layout.pitch;
  let scroll=viewport.scrollTop;if(y<scroll)scroll=y;else if(y+layout.rowHeight>scroll+layout.h)scroll=y+layout.rowHeight-layout.h;
  refresh(scroll);const card=nodes.get(items[i].id);if(card)focusCard(card)?.focus({preventScroll:true});
 }
 function keyboard(e){
  if(!layout||!items.length)return;const b=e.target.closest?.('[data-catalog-index]'),i=b?Number(b.dataset.catalogIndex):Math.floor(viewport.scrollTop/layout.pitch)*layout.columns;
  let next=i;
  switch(e.key){case 'ArrowLeft':next=i-1;break;case 'ArrowRight':next=i+1;break;case 'ArrowUp':next=i-layout.columns;break;case 'ArrowDown':next=i+layout.columns;break;case 'Home':next=0;break;case 'End':next=items.length-1;break;case 'PageUp':next=i-Math.max(1,Math.floor(layout.h/layout.pitch))*layout.columns;break;case 'PageDown':next=i+Math.max(1,Math.floor(layout.h/layout.pitch))*layout.columns;break;default:return;}
  e.preventDefault();focusIndex(next);
 }
 viewport.addEventListener('scroll',schedule,{passive:true});viewport.addEventListener('keydown',keyboard);
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null;observer?.observe(viewport);
 if(!observer)win.addEventListener('resize',schedule);
 return {setItems,refresh,dispose(){disposed=true;if(raf)win.cancelAnimationFrame(raf);observer?.disconnect();if(!observer)win.removeEventListener('resize',schedule);viewport.removeEventListener('scroll',schedule);viewport.removeEventListener('keydown',keyboard);nodes.clear();}};
}

