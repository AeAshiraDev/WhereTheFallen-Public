import {readSlots} from '../world/world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {readWorldCard,firstListedWorldDate} from '../world/world-card.js?v=2';
const intro = document.querySelector('#intro-panel');
const navigation = document.querySelector('#title-navigation');
const panels = {single: document.querySelector('#title-single'), multi: document.querySelector('#title-multi'), create: document.querySelector('#title-create'), tools: document.querySelector('#title-tools')};
const list = document.querySelector('#title-world-list');
const play = document.querySelector('#title-play');
const remove = document.querySelector('#title-delete');
const edit = document.querySelector('#title-edit');
const tabs = [...document.querySelectorAll('.java-create-tabs [role=tab]')];
function createTab(next,focus=false){
 for(const [i,node] of tabs.entries()){
  node.setAttribute('aria-selected',String(i===next)); node.tabIndex=i===next?0:-1;
  document.getElementById(node.getAttribute('aria-controls')).hidden=i!==next;
 }
 if(focus)tabs[next]?.focus();
}
for(const [i,tab] of tabs.entries()){
 tab.addEventListener('click',()=>createTab(i));
 tab.addEventListener('keydown',event=>{
  const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
  const target=step?(i+step+tabs.length)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:-1;
  if(target>=0){event.preventDefault();createTab(target,true);}
 });
}
document.getElementById('room-direct-code')?.addEventListener('click',()=>{const d=document.getElementById('room-direct');if(d.open||document.getElementById('room-direct-open').disabled||document.getElementById('invite-password-dialog').open)return;const c=document.getElementById('room-code');c.value='';document.getElementById('room-password').value='';document.getElementById('room-direct-status').textContent='';c.dispatchEvent(new Event('input',{bubbles:true}));d.showModal()});
const modes = [
  {label:'Survival', select:document.querySelector('#world-select-survival'), play:document.querySelector('#survival-enter-button'), remove:document.querySelector('#world-delete-survival')},
  {label:'Creative', select:document.querySelector('#world-select-creative'), play:document.querySelector('#enter-button'), remove:document.querySelector('#world-delete-creative')},
];
let view = 'home';
let selected = '';
let entries = [];
const orderKey='wildgrid-world-list-order-v1';
let drag=null;

function currentWorld(){
  return entries.find(entry=>entry.key===selected);
}

edit.addEventListener('click',()=>list.querySelector('[data-selected] .world-card-select')?.click());
function updateActions(){
  const entry = currentWorld();
  play.disabled = !entry || entry.mode.play.disabled;
  remove.disabled = !entry || entry.mode.remove.disabled;
  edit.disabled = !entry;
}

function syncSelection(){
  const entry = currentWorld();
  renderSelection();
  if(entry && entry.mode.select.value !== entry.value){
    entry.mode.select.value = entry.value;
    entry.mode.select.dispatchEvent(new Event('change', {bubbles:true}));
  }
  updateActions();
}

function refreshWorlds(useSavedOrder=true){
  if(drag)return;
  let known=new Map();
  try{known=new Map(readSlots(localStorage).map(x=>[x.id,x]));}catch{}
  const label=key=>window.wildgridLocale?.translate(key)??key;
  const lang=document.documentElement.lang||'en';
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'});
  const duration=s=>{
    if(s===null)return '—';
    s=Math.floor(s);const th=lang.startsWith('th'),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
    return h?h+(th?' ชม. ':'h ')+m+(th?' นาที':'m'):m?m+(th?' นาที':'m'):s+(th?' วิ':'s');
  };
  let order=entries.map(e=>e.key);
  if(useSavedOrder)try{const saved=JSON.parse(localStorage.getItem(orderKey));if(Array.isArray(saved))order=saved.filter(k=>typeof k==='string').slice(0,34);}catch{}
  const rank=new Map(order.map((k,i)=>[k,i]));
  entries=modes.flatMap(mode=>[...mode.select.options].map(option=>({
    mode,value:option.value,key:mode.label+':'+option.value,name:option.textContent
  })));
  entries.sort((a,b)=>(rank.get(a.key)??Infinity)-(rank.get(b.key)??Infinity));
  if(!currentWorld())selected=entries[0]?.key??'';
  document.querySelector('#title-world-empty').hidden=entries.length>0;
  list.hidden=entries.length===0;
  document.querySelector('.title-world-label').hidden=list.hidden;
  const heldFocus=document.activeElement?.closest('.world-card-row')?.dataset.worldKey;
  const wasHandle=document.activeElement?.matches('.world-card-select');
  const scroll=list.scrollTop;
  list.replaceChildren(...entries.map(entry=>{
    const {value,mode,name,key}=entry,card=readWorldCard(localStorage,value,mode.label.toLowerCase()),world=known.get(value);
    const exact=Number.isSafeInteger(world?.createdAt)&&world.createdAt>0&&Number.isFinite(+new Date(world.createdAt));
    const timestamp=exact?world.createdAt:firstListedWorldDate(localStorage,value,mode.label.toLowerCase());
    const createdText=timestamp===null?'—':date.format(timestamp);
    const row=document.createElement('div'),action=document.createElement('button'),handle=document.createElement('button'),info=document.createElement('span');
    row.className='world-card-row';row.dataset.worldKey=key;
    action.type='button';action.className='world-card';action.disabled=entry.mode.play.disabled;
    handle.type='button';handle.className='world-card-select';const gear=document.createElement('img');gear.src='./assets/world-settings.svg';gear.alt='';gear.draggable=false;handle.append(gear);handle.setAttribute('aria-haspopup','dialog');
    handle.title=label('World settings');handle.setAttribute('aria-label',handle.title+' · '+name);handle.setAttribute('aria-keyshortcuts','Alt+ArrowUp Alt+ArrowDown');
    info.className='world-card-info';info.dataset.localeIgnore='';
    const image=document.createElement(card.image?'img':'span');image.className='world-card-preview';
    if(card.image){image.src=card.image;image.alt='';image.draggable=false;image.decoding='async';image.loading='lazy';}
    else image.setAttribute('aria-hidden','true');
    const lines=[name,label(mode.label)+' · '+label(exact?'Created':'First recorded')+' '+createdText,label('Played')+' '+duration(card.seconds)+' · '+label('Day')+' '+(card.day??'—')];
    for(const [i,text] of lines.entries()){const part=document.createElement(i===0?'strong':'small');part.textContent=part.title=text;info.append(part);}
    action.append(image,info);row.append(action,handle);return row;
  }));
  list.scrollTop=scroll;
  if(heldFocus)[...list.children].find(b=>b.dataset.worldKey===heldFocus)?.querySelector(wasHandle?'.world-card-select':'.world-card')?.focus({preventScroll:true});
  syncSelection();
}

function show(next){
  if(next!=='home'&&!Object.hasOwn(panels,next))return;
  view = next;
  intro.dataset.titlePage=view;
  const pane=panels[view]?.querySelector('.title-pane-scroll');
  if(pane)pane.scrollTop=0;
  navigation.hidden = view !== 'home';
  for(const [name,panel] of Object.entries(panels))panel.hidden = name !== view;
  if(view === 'single')refreshWorlds();
  if(view === 'create')createTab(0);
  if(view === 'multi')document.querySelector('#room-refresh').click();
  intro.scrollTop = 0;
  (panels[view]?.querySelector('h2') ?? navigation.querySelector('button')).focus({preventScroll:true});
}

intro.addEventListener('click',event => {
  if(event.target.closest('[data-title-options]')){
    navigation.querySelector('.open-options-button').click();
    return;
  }
  const button = event.target.closest('[data-title-view]');
  if(button)show(button.dataset.titleView);
});
intro.addEventListener('keydown',event => {
  if(event.key === 'Escape' && view !== 'home' && !event.target.closest('dialog')){
    event.preventDefault();
    if(document.querySelector('.game-options')?.open)return;
    show(view==='create'?'single':'home');
  }
});
new MutationObserver(() => {
  if(!intro.hidden && view === 'create')show('single');
  else if(!intro.hidden && view === 'single')refreshWorlds();
}).observe(intro,{attributes:true,attributeFilter:['hidden']});
function renderSelection(){
  for(const row of list.children){
    const isSelected=row.dataset.worldKey===selected;
    row.toggleAttribute('data-selected',isSelected);
    row.querySelector('.world-card-select').setAttribute('aria-pressed',String(isSelected));
  }
}
function moveWorld(key,to,focusHandle=false){
  const at=entries.findIndex(x=>x.key===key);
  if(at<0||at===to||to<0||to>=entries.length)return;
  const [row]=entries.splice(at,1);entries.splice(to,0,row);
  try{localStorage.setItem(orderKey,JSON.stringify(entries.map(e=>e.key)));}catch{}
  selected=key;refreshWorlds(false);
  if(focusHandle)[...list.children].find(x=>x.dataset.worldKey===key)?.querySelector('.world-card-select')?.focus();
}
function rowFrom(el){return el instanceof Element?el.closest('.world-card-row[data-world-key]'):null;}
let suppressClick=false;
list.addEventListener('click',event=>{
  if(suppressClick&&event.detail!==0){event.preventDefault();return;}
  const row=rowFrom(event.target);if(!row)return;
  selected=row.dataset.worldKey;syncSelection();
  if(event.target.closest('.world-card'))play.click();
  else if(event.target.closest('.world-card-select')){
    const entry=currentWorld();if(entry)document.dispatchEvent(new CustomEvent('wildgrid:edit-world',{detail:{id:entry.value,mode:entry.mode.label.toLowerCase(),name:entry.name}}));
  }
});
function startDrag(id,x,y,row,touch=false){
  if(!row||drag)return false;
  suppressClick=false;
  drag={id,x,y,row,key:row.dataset.worldKey,index:-1,moved:false,touch,at:performance.now(),ghost:null};
  return true;
}
function paintDrag(x,y){
  if(!drag.moved){
    if(Math.hypot(x-drag.x,y-drag.y)<6)return false;
    drag.moved=true;suppressClick=true;
    const rect=drag.row.getBoundingClientRect(),ghost=drag.ghost=drag.row.cloneNode(true);
    drag.offX=drag.x-rect.left;drag.offY=drag.y-rect.top;
    ghost.classList.add('world-card-ghost');
    ghost.inert=true;ghost.setAttribute('aria-hidden','true');
    ghost.style.width=rect.width+'px';
    document.body.append(ghost);drag.row.setAttribute('data-dragging','');
  }
  drag.ghost.style.transform='translate3d('+Math.round(x-drag.offX)+'px,'+Math.round(y-drag.offY)+'px,0)';
  const rect=list.getBoundingClientRect();
  if(y>rect.bottom-24)list.scrollTop+=14;
  else if(y<rect.top+24)list.scrollTop-=14;
  const rows=[...list.children];let nearest=-1,distance=Infinity;
  rows.forEach((row,i)=>{const box=row.getBoundingClientRect(),d=Math.abs(y-(box.top+box.height/2));if(d<distance){nearest=i;distance=d;}});
  drag.index=nearest;
  for(const [i,row] of rows.entries())row.toggleAttribute('data-drop-target',i===nearest&&row!==drag.row);
  return true;
}
function finishDrag(drop){
  if(!drag)return;
  const done=drag;drag=null;done.ghost?.remove();
  for(const row of list.children){row.removeAttribute('data-dragging');row.removeAttribute('data-drop-target');}
  if(drop&&done.moved)moveWorld(done.key,done.index,false);
}
list.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0)return;
  if(startDrag(event.pointerId,event.clientX,event.clientY,rowFrom(event.target)))
    event.target.setPointerCapture(event.pointerId);
});
list.addEventListener('pointermove',event=>{
  if(!drag?.touch&&drag?.id===event.pointerId&&paintDrag(event.clientX,event.clientY))event.preventDefault();
});
list.addEventListener('pointerup',event=>{if(!drag?.touch&&drag?.id===event.pointerId)finishDrag(true);});
for(const name of ['pointercancel','lostpointercapture'])list.addEventListener(name,event=>{
  if(!drag?.touch&&drag?.id===event.pointerId)finishDrag(false);
});
list.addEventListener('touchstart',event=>{
  if(event.touches.length!==1){finishDrag(false);return;}
  const t=event.changedTouches[0];
  startDrag(t.identifier,t.clientX,t.clientY,rowFrom(event.target),true);
},{passive:true});
list.addEventListener('touchmove',event=>{
  if(!drag?.touch)return;
  const t=[...event.changedTouches].find(t=>t.identifier===drag.id);if(!t)return;
  if(!drag.moved&&performance.now()-drag.at<250){
    if(Math.hypot(t.clientX-drag.x,t.clientY-drag.y)>=6)finishDrag(false);
    return;
  }
  if(!event.cancelable&&!drag.moved){finishDrag(false);return;}
  if(paintDrag(t.clientX,t.clientY))event.preventDefault();
},{passive:false});
for(const name of ['touchend','touchcancel'])list.addEventListener(name,event=>{
  if(!drag?.touch||![...event.changedTouches].some(t=>t.identifier===drag.id))return;
  if(drag.moved&&event.cancelable)event.preventDefault();
  finishDrag(name==='touchend');
},{passive:false});
list.addEventListener('contextmenu',event=>{if(drag)event.preventDefault();});
list.addEventListener('keydown',event=>{
  const rows=[...list.children];if(!rows.length)return;
  const focused=rowFrom(event.target);
  const at=rows.findIndex(b=>b.dataset.worldKey===(focused?.dataset.worldKey??selected));
  if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?rows.length-1:Math.min(rows.length-1,Math.max(0,at+(event.key==='ArrowUp'?-1:1)));
  if(event.altKey&&event.target.closest('.world-card-select')){if(focused)moveWorld(focused.dataset.worldKey,next,true);return;}
  selected=rows[next].dataset.worldKey;syncSelection();rows[next].querySelector('.world-card').focus();
});
document.addEventListener('wildgrid:select-world',event=>{
  const {id,mode}=event.detail;
  selected=(mode==='creative'?'Creative':'Survival')+':'+id;
  refreshWorlds();[...list.children].find(row=>row.dataset.worldKey===selected)?.scrollIntoView({block:'nearest'});
});
document.addEventListener('wildgrid:world-card',()=>{if(view==='single'&&!intro.hidden)refreshWorlds();});
document.addEventListener('wildgrid:language',()=>{if(view==='single')refreshWorlds();});
play.addEventListener('click', () => currentWorld()?.mode.play.click());
remove.addEventListener('click', () => currentWorld()?.mode.remove.click());
const updates = new MutationObserver(() => {
  if(view === 'single')refreshWorlds();
});
for(const mode of modes){
  updates.observe(mode.select,{childList:true,subtree:true});
  updates.observe(mode.play,{attributes:true,attributeFilter:['disabled']});
  updates.observe(mode.remove,{attributes:true,attributeFilter:['disabled']});
}

function showInviteLobby(){
  if(!intro.hidden && /^#room=[0-9a-f]{12}$/i.test(location.hash))show('multi');
}
try{
  if(sessionStorage.getItem('wildgrid-open-worlds-after-import')==='1'){
    sessionStorage.removeItem('wildgrid-open-worlds-after-import');show('single');
  }
}catch{}
window.addEventListener('hashchange',showInviteLobby);
showInviteLobby();

