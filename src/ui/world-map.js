import {visibleCompanionMarks,companionStatusText,layoutCompanionLabels} from '../mobs/npc-tracker.js?v=behavior1';

import {makePingHud,makePinEditor,pingColor,pingIcon,PING_ICONS,pinIdentity,pinCenter,showWorldPing} from './waypoint-ping.js?v=livecore1';
import {makeExpeditionPanel} from './expedition-panel.js?v=threefold1';
import {makeCaveMap} from './world-map-caves.js?v=3';
import {WORLD_FLOOR,WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const MAP_CORNERS=['br','bl','tr','tl'];
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const SIZE=32, CACHE_LIMIT=360, SETTING='wildgrid-minimap-v1';
export function miniPreferences(raw={}){
  return {corner:MAP_CORNERS.includes(raw?.corner)?raw.corner:'br',folded:raw?.folded===true,
    size:clamp(Number.isFinite(raw?.size)?Math.round(raw.size):166,112,340),layer:['auto','surface','cave'].includes(raw?.layer)?raw.layer:'auto'};
}
export function zoomAt(view,next,dx,dy){
  const scale=clamp(next,.075,10);
  return {scale,x:view.x+dx*(1/view.scale-1/scale),z:view.z+dy*(1/view.scale-1/scale)};
}
export function mapStep(scale){return 2**clamp(Math.floor(Math.log2(4.15/scale)),0,8);}
export function resizeFromCorner(corner,size,dx,dy,max=340){
  const sx=corner.endsWith('r')?-dx:dx,sy=corner.startsWith('b')?-dy:dy;
  return clamp(Math.round(size+(Math.abs(sx)>Math.abs(sy)?sx:sy)),112,Math.max(112,max));
}

const PIN_MAX=80,PIN_BOUND=999980,SHARE_LIMIT=16,MARKS_KEY='wildgrid-show-map-marks-v1';
const PIN_COLORS=['#ffbd66','#58e7c0','#ff91bf','#9ba7ff','#bbeb69','#ff8e70','#69caff','#d1a1fb'];
let lastColor='';
function nextPinColor(){const pick=PIN_COLORS.filter(c=>c!==lastColor);return lastColor=pick[Math.floor(Math.random()*pick.length)];}
export function lastDeathPin(x,y,z){
  return {x:clamp(Math.floor(x),-PIN_BOUND,PIN_BOUND),y:clamp(Math.floor(y),WORLD_FLOOR,WORLD_CEILING),z:clamp(Math.floor(z),-PIN_BOUND,PIN_BOUND),name:'Last death',kind:'death',color:'#ffc65d',icon:'danger'};
}
export function validPins(raw){
  if(!Array.isArray(raw))return [];
  const seen=new Set(),out=[];let death=null;
  for(const p of raw){
    if(!p||![p.x,p.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=PIN_BOUND)||typeof p.name!=='string')continue;
    if(p.kind==='death'){
      if(Number.isInteger(p.y))death={...lastDeathPin(p.x,p.y,p.z),name:p.name.trim().slice(0,40)||'Last death',color:pingColor(p.color??'#ffc65d'),icon:pingIcon(p.icon??'danger'),...(p.hidden===true?{hidden:true}:{})};
      continue;
    }
    if(out.length>=PIN_MAX)continue;
    const key=pinIdentity(p),name=p.name.trim().slice(0,40);
    if(!name||seen.has(key))continue;
    seen.add(key);out.push({x:p.x,z:p.z,name,...(Number.isInteger(p.y)&&p.y>=WORLD_FLOOR&&p.y<=WORLD_CEILING?{y:p.y}:{}),...(p.color?{color:pingColor(p.color)}:{}),...(p.icon?{icon:pingIcon(p.icon)}:{}),...(p.hidden===true?{hidden:true}:{})});
  }
  return death?[...out,death]:out;
}
export function makeWorldMap(shell,{sample,paint,caveChunks,material,tree,player,underground,onOpen,onClose,canShow,showMini=()=>true,pinKey,canTeleport,teleport,warpingVehicle=()=>false,vehicleHome=()=>false,personalHome=()=>false,corePins=()=>[],saveCorePin=()=>false,canCoreWarp=()=>false,coreWarpNeedsCharge=()=>false,coreWarp=()=>false,route,expeditionEntries=()=>[],camp=()=>null,expeditionEnabled=()=>false,room=()=>null,pinStorage=()=>localStorage,skyWhale=()=>null,companions=()=>[],trackCompanion=()=>false,recallCompanions=()=>false,orderCompanion=()=>false,helperRoute=()=>null}){
  const mini=shell.querySelector('#mini-map'),minic=mini.querySelector('canvas'),mctx=minic.getContext('2d');
  const panel=shell.querySelector('#world-map'),big=panel.querySelector('canvas'),ctx=big.getContext('2d');
  const scrim=shell.querySelector('#map-scrim'),pings=shell.querySelector('#waypoint-menu');
  const journal=shell.querySelector('#expedition-journal'),journalButton=panel.querySelector('[data-map-expedition]');
  const pingHud=makePingHud(shell.querySelector('#waypoint-hud'));
  const layout=shell.querySelector('#map-layout'),launch=shell.querySelector('#map-launch'),touchLaunch=shell.querySelector('#touch-map-button');
  const fold=mini.querySelector('[data-fold]'),grip=mini.querySelector('[data-size]'),dock=mini.querySelector('[data-dock]');
  const miniLayer=layout.querySelector('[data-mini-layer]'),miniLabel=mini.querySelector('[data-mini-label]');
  const coords=panel.querySelector('[data-coords]'),legend=panel.querySelector('[data-span]'),corner=panel.querySelector('[data-mini-corner]');
  const toggles=[...panel.querySelectorAll('[data-marks-toggle]'),...pings.querySelectorAll('[data-marks-toggle]')];
  let marksVisible=true;try{marksVisible=localStorage.getItem(MARKS_KEY)!=='off';}catch{}
  const actions=panel.querySelector('[data-map-actions]'),pinForm=panel.querySelector('[data-pin-form]');
  const pinName=panel.querySelector('[data-pin-name]'),pinSave=panel.querySelector('[data-pin-save]');
  const pinRemove=panel.querySelector('[data-pin-remove]'),pinTP=panel.querySelector('[data-pin-tp]');
  const bring=panel.querySelector('[data-pin-core-bring]');
  const pinRoute=panel.querySelector('[data-pin-route]'),vehicleHomeButton=panel.querySelector('[data-map-vehicle-home]');
  const pinCoords=panel.querySelector('[data-pin-coords]'),pinNote=panel.querySelector('[data-pin-note]');
  const surfaceButton=panel.querySelector('[data-surface]'),caveButton=panel.querySelector('[data-cave]');
  const caveControls=panel.querySelector('[data-cave-controls]'),caveLevel=panel.querySelector('[data-cave-level]');
  const bandSelect=panel.querySelector('[data-cave-band]');
  const hint=panel.querySelector('[data-map-hint]'),plainHint=hint.textContent;
  let pins=[],activePinKey='',pointAction=null,longPress=null,caveEnabled=false,level=0,autoLevel=true,surfaceScale=1.65,caveScale=3.4,band=5;
  try{const saved=Number(localStorage.getItem('wildgrid-cave-band'));if([1,3,5].includes(saved))band=saved;}catch{}
  bandSelect.value=String(band);
  let prefs=miniPreferences(),view={scale:1.65,x:0,z:0},state='',since=0,dirty=true,previousMini='',drag=null;
  try{prefs=miniPreferences(JSON.parse(localStorage.getItem(SETTING)||'{}'));}catch{}
  const tiles=new Map(),edits=new Map(),pointers=new Map(),cave=makeCaveMap({chunks:caveChunks,material});
  let lastMiniCell='',autoCave=false;
  let currentRoom=null,sharedLocal=new Set(),hiddenShared=new Set();
  function roomState(){
    const connection=room();
    if(connection!==currentRoom){currentRoom=connection;sharedLocal.clear();hiddenShared.clear();}
    return connection;
  }
  function remotePins(){
    const connection=roomState(),pins=connection?.waypoints?.()??[];
    return pins.map(p=>hiddenShared.has(pinIdentity(p))?{...p,hidden:true}:p);
  }
  const pinRows=()=>[...pins,...corePins(),...remotePins()];
  const shownPins=()=>marksVisible?pinRows().filter(p=>!p.hidden):[];
  function sendShared(next,keys=sharedLocal){
    return roomState()?.setWaypoints(next.filter(p=>keys.has(pinIdentity(p))).map(p=>({id:pinIdentity(p),x:p.x,y:p.y??Math.max(WORLD_FLOOR,Math.min(WORLD_CEILING,Math.ceil(surface(p.x,p.z).y)-1)),z:p.z,name:p.name,color:pingColor(p.color),icon:pingIcon(p.icon)})));
  }
  function changeShared(pin,on){
    if(!roomState()||pin.remoteKey)return false;
    const key=pinIdentity(pin),next=new Set(sharedLocal);
    if(on){if(next.size>=SHARE_LIMIT&&!next.has(key))return false;next.add(key);}else next.delete(key);
    if(!sendShared(pins,next))return false;
    sharedLocal=next;editor.paint(pinRows());return true;
  }
  function changeVisibility(pin,hidden){
    if(pin.coreKey)return saveCore({...pin,hidden});
    if(!pin.remoteKey)return upsertPin({...pin,hidden});
    if(hidden)hiddenShared.add(pinIdentity(pin));else hiddenShared.delete(pinIdentity(pin));
    dirty=true;previousMini='';editor.paint(pinRows());return true;
  }
  function refreshShared(){
    const remote=remotePins(),keys=new Set(remote.map(pinIdentity));
    for(const k of hiddenShared)if(!keys.has(k))hiddenShared.delete(k);
    if(route?.mark?.remoteKey){
      const next=remote.find(p=>pinIdentity(p)===pinIdentity(route.mark));
      if(!next||next.x!==route.mark.x||next.y!==route.mark.y||next.z!==route.mark.z||next.name!==route.mark.name)route.set(next??null);
    }
    dirty=true;previousMini='';
    if(state==='pins')editor.paint(pinRows());
  }
  const routeVisible=()=>Boolean(marksVisible&&route?.mark&&!(route.mark.remoteKey?hiddenShared.has(pinIdentity(route.mark)):route.mark.hidden));
  const editor=makePinEditor(pings,{save:p=>p.coreKey?saveCore(p):!p.remoteKey&&upsertPin(p),remove:p=>!p.coreKey&&!p.remoteKey&&removePin(p),close:()=>hide(),guide:beginRoute,stop:()=>route.set(null),hasRoute:()=>!!route?.mark,
    visibility:changeVisibility,shareState:p=>roomState()&&!p.remoteKey&&!p.coreKey?sharedLocal.has(pinIdentity(p)):null,share:changeShared,canCoreWarp,coreWarpNeedsCharge,coreWarp:warpCoreAction});

  const save=()=>{try{localStorage.setItem(SETTING,JSON.stringify(prefs));}catch{}};
  let nextCoreRefresh=0,lastCoreSet='',lastCorePositions='';
  function saveCore(pin){
    if(!saveCorePin(pin))return false;refreshCores(true);return true;
  }
  function warpCoreAction(pin,action){
    if(canCoreWarp(action)&&coreWarp(pin,action)){hide();return true;}return false;
  }
  function refreshCores(force=false){
    const cores=corePins(),set=cores.map(p=>p.coreKey).join(';'),positions=cores.map(p=>[p.coreKey,...(p.liveCenter?['live']:[p.x,p.y,p.z]),p.name,p.hidden,p.color,p.icon].join('|')).join(';');
    if(force||positions!==lastCorePositions){dirty=true;previousMini='';}
    if(state==='pins'&&(force||set!==lastCoreSet))editor.paint(pinRows());
    if(route?.mark?.coreKey){
      const mark=route.mark,now=cores.find(p=>p.coreKey===mark.coreKey);
      if(!now||!!now.liveCenter!==!!mark.liveCenter||now.name!==mark.name||now.hidden!==mark.hidden||
          (!now.liveCenter?(now.x!==mark.x||now.y!==mark.y||now.z!==mark.z):
            Math.hypot(now.x-mark.x,now.y-mark.y,now.z-mark.z)>=3))route.set(now??null);
    }
    lastCoreSet=set;lastCorePositions=positions;
  }
  function maxSize(){if(shell.matches('body.touch-mode *')&&shell.clientHeight>shell.clientWidth)return Math.min(166,Math.round(shell.clientWidth*.36));return Math.min(340,Math.round(shell.clientHeight*(shell.clientHeight<485?.37:.55)),Math.round(shell.clientWidth*.33));}
  function apply(){
    mini.dataset.corner=prefs.corner;mini.dataset.folded=String(prefs.folded);
    mini.style.setProperty('--mini-size',Math.min(prefs.size,Math.max(112,maxSize()))+'px');
    fold.textContent=prefs.folded?'+':'−';fold.title=prefs.folded?'Expand minimap':'Fold minimap';
    fold.setAttribute('aria-expanded',String(!prefs.folded));corner.value=prefs.corner;miniLayer.value=prefs.layer;dirty=true;previousMini='';
  }
  function paintMarkToggles(){
    for(const b of toggles){b.textContent=marksVisible?'Hide marks':'Show marks';b.setAttribute('aria-pressed',String(marksVisible));}
  }
  for(const b of toggles)b.addEventListener('click',()=>{
    marksVisible=!marksVisible;try{localStorage.setItem(MARKS_KEY,marksVisible?'on':'off');}catch{}
    if(!marksVisible)pingHud.hide();
    closeActions();paintMarkToggles();dirty=true;previousMini='';
  });
  paintMarkToggles();
  function reloadPins(){

    const key=pinKey();if(key===activePinKey)return;
    activePinKey=key;route?.set(null);
    try{pins=validPins(JSON.parse(pinStorage().getItem(key)||'[]'));}catch{pins=[];}
    dirty=true;
  }
  function savePins(next){
    try{pinStorage().setItem(activePinKey,JSON.stringify(next));}catch{pinNote.textContent='Could not save pins in this browser.';return false;}
    if(route?.mark&&!route.mark.remoteKey&&!route.mark.coreKey&&!route.mark.expedition){const pin=next.find(p=>pinIdentity(p)===pinIdentity(route.mark));if(pin!==route.mark)route.set(pin??null);}
    const wasShared=sharedLocal.size>0;
    pins=next;dirty=true;previousMini='';
    if(wasShared){for(const key of sharedLocal)if(!pins.some(p=>pinIdentity(p)===key))sharedLocal.delete(key);sendShared(pins);}
    if(state==='pins')editor.paint(pinRows());return true;
  }
  function upsertPin(pin){
    reloadPins();
    const existing=pins.find(p=>pinIdentity(p)===pinIdentity(pin));
    if(!existing&&pin.kind!=='death'&&pins.filter(p=>p.kind!=='death').length>=PIN_MAX)return false;
    const clean=validPins([pin])[0];
    if(!clean)return false;
    return savePins(existing?pins.map(p=>p===existing?clean:p):[...pins,clean]);
  }
  function removePin(pin){return savePins(pins.filter(p=>pinIdentity(p)!==pinIdentity(pin)));}
  const isRoutePin=pin=>!!(pin&&route?.mark&&!!route.mark.camp===!!pin.camp&&pinIdentity(route.mark)===pinIdentity(pin));
  function beginRoute(pin){if(!pin||!route)return;route.set(pin);hide();}
  pinRoute.onclick=()=>{const pin=pointAction?.existing;if(isRoutePin(pin)){route.set(null);hide();}else beginRoute(pin);};
  let journalFocusPin=null;
  const journalUI=makeExpeditionPanel(journal,{entries:expeditionEntries,camp:()=>{
    const point=camp();if(!point)return null;
    const [x,y,z]=point;return {x,y,z,name:'Camp checkpoint',color:'#ffd087',icon:'camp',expedition:true,camp:true};
  },isRoutePin,stopRoute:()=>route?.set(null),close:()=>hide(),guide:pin=>{
    if(!marksVisible){marksVisible=true;try{localStorage.setItem(MARKS_KEY,'on');}catch{}paintMarkToggles();}
    beginRoute(pin);
  },map:pin=>{
    show('map');if(!pin)return;
    const inCave=!pin.camp||(underground?.(pin)??(Number(surface(pin.x,pin.z)?.y)>=pin.y+2));
    selectLayer(inCave);if(inCave){autoLevel=false;setLevel(pin.y);}
    view={...view,x:pin.x+.5,z:pin.z+.5};journalFocusPin=pin;dirty=true;
  }});
  journalButton.addEventListener('click',()=>{if(expeditionEnabled())show('journal');});
  function markDeath(x,y,z){
    if(![x,y,z].every(Number.isFinite))return false;reloadPins();
    return upsertPin({...lastDeathPin(x,y,z),hidden:pins.some(p=>p.kind==='death'&&p.hidden)});
  }
  function addPing(hit,{name:label,icon='diamond'}={}){
    reloadPins();
    const existing=pins.find(p=>p.kind!=='death'&&p.x===hit.x&&p.y===hit.y&&p.z===hit.z);
    if(existing)return removePin(existing)?'removed':false;
    const name=label||'Ping '+(Array.from({length:PIN_MAX},(_,i)=>i+1).find(i=>!pins.some(p=>p.name==='Ping '+i))??PIN_MAX);
    return upsertPin({x:hit.x,y:hit.y,z:hit.z,name,color:nextPinColor(),icon})?'added':false;
  }
  function cancelLong(){if(longPress){clearTimeout(longPress.timer);longPress=null;}}
  function closeActions(refocus=false){
    cancelLong();pointAction=null;actions.hidden=true;
    if(refocus&&state==='map')big.focus({preventScroll:true});
  }
  function openActions(cx,cy){
    if(state!=='map')return;
    cancelLong();reloadPins();
    const r=big.getBoundingClientRect(),bounds=panel.getBoundingClientRect(),dx=cx-r.left-r.width/2,dy=cy-r.top-r.height/2;
    const target={x:view.x+dx/view.scale,z:view.z+dy/view.scale};
    if(!target)return;
    let x=clamp(Math.floor(target.x),-PIN_BOUND,PIN_BOUND),z=clamp(Math.floor(target.z),-PIN_BOUND,PIN_BOUND);
    let existing=null,best=12**2;
    for(const p of shownPins().reverse()){
      const [px,,pz]=pinCenter(p),pt=[r.width/2+(px-view.x)*view.scale,r.height/2+(pz-view.z)*view.scale];
      const d=(pt[0]-dx-r.width/2)**2+(pt[1]-dy-r.height/2)**2;
      if(d<best){existing=p;best=d;}
    }
    if(existing){x=existing.x;z=existing.z;}
    pointAction={x,z,existing};pinName.value=existing?.name??'';
    pinCoords.textContent='X '+x+'  /  Z '+z;pinSave.textContent=existing?'Rename pin':'Mark';
    pinSave.disabled=pinName.disabled=!!existing?.remoteKey;
    pinRoute.hidden=!existing||!route;pinRoute.textContent=isRoutePin(existing)?'Stop route':'Guide me';pinRemove.hidden=!existing||!!existing.remoteKey||!!existing.coreKey;pinTP.disabled=existing?.coreKey?!canCoreWarp():!canTeleport();
    if(bring)bring.hidden=!existing?.coreKey||!canCoreWarp('bring');
    pinTP.textContent=existing?.coreKey?(warpingVehicle()&&canTeleport()?'Jump vehicle to Core (10s)':coreWarpNeedsCharge()?'Warp to Core (5s)':'TP to Core'):warpingVehicle()&&canTeleport()?'Warp vehicle here':'Teleport to surface';
    pinNote.textContent=existing?.coreKey?(coreWarpNeedsCharge()?'Stand still for 5s · 1 min cooldown':'Private Core mark'):existing?.owner?'Shared by '+existing.owner:pinTP.disabled?'Teleport is available in Creative or Debug Flight only.':'';
    actions.hidden=false;
    actions.style.left=clamp(cx-bounds.left+8,8,Math.max(8,bounds.width-actions.offsetWidth-8))+'px';
    actions.style.top=clamp(cy-bounds.top+8,8,Math.max(8,bounds.height-actions.offsetHeight-8))+'px';
    if(!matchMedia('(pointer: coarse)').matches)pinName.focus({preventScroll:true});
  }
  pinForm.addEventListener('submit',e=>{
    e.preventDefault();if(!pointAction||pointAction.existing?.remoteKey)return;
    const name=pinName.value.trim().slice(0,40);if(!name){pinNote.textContent='Enter a name for the pin.';return;}
    const {x,z,existing}=pointAction;
    if(!existing&&pins.filter(p=>p.kind!=='death').length>=PIN_MAX){pinNote.textContent='The 80-pin limit for this world has been reached.';return;}
    if(existing?.coreKey){if(saveCore({...existing,name}))closeActions(true);return;}
    if(upsertPin(existing?{...existing,name}:{x,z,name,y:caveEnabled?level:clamp(Math.ceil(surface(x,z).y)-1,WORLD_FLOOR,WORLD_CEILING),color:nextPinColor()}))closeActions(true);
  });
  pinRemove.addEventListener('click',()=>{
    if(!pointAction?.existing)return;
    if(removePin(pointAction.existing))closeActions(true);
  });
  pinTP.addEventListener('click',()=>{
    if(pointAction?.existing?.coreKey){warpCoreAction(pointAction.existing,'go');return;}
    if(!pointAction||!canTeleport())return;
    if(teleport(pointAction.x,pointAction.z))hide();
    else pinNote.textContent=warpingVehicle()?'No safe space for the vehicle here.':'No safe, dry landing nearby.';
  });
  bring?.addEventListener('click',()=>{if(pointAction?.existing?.coreKey)warpCoreAction(pointAction.existing,'bring');});
  panel.querySelector('[data-map-personal-home]')?.addEventListener('click',personalHome);
  vehicleHomeButton?.addEventListener('click',()=>{if(warpingVehicle()&&vehicleHome())hide();});
  function updatePanels(){
    if(vehicleHomeButton)vehicleHomeButton.hidden=state!=='map'||!warpingVehicle();
    journal.hidden=state!=='journal';journalButton.hidden=!expeditionEnabled();
    if(state==='journal')journalUI.paint();
    closeActions();
    panel.hidden=state!=='map';scrim.dataset.for=state;scrim.hidden=!['map','pins','journal'].includes(state);layout.hidden=state!=='layout';pings.hidden=state!=='pins';
    if(state==='pins'){reloadPins();editor.paint(pinRows());}
    mini.classList.toggle('map-arranging',state==='layout');
    launch.setAttribute('aria-expanded',String(state==='map'));
  }
  function focusPanel(){if(state==='map')panel.querySelector('[data-close]').focus();else if(state==='pins')editor.focus();else if(state==='journal')journalUI.focus();else layout.querySelector('[data-done]').focus();}
  function show(next='map'){
    if(next==='journal'&&!expeditionEnabled())return false;
    journalFocusPin=null;clearLabelInput();
    if(state){state=next;pointers.clear();updatePanels();dirty=true;focusPanel();return true;}
    if(!onOpen())return false;
    const p=player();view={...view,x:p.x,z:p.z};if(caveEnabled&&autoLevel)setLevel(p.y);state=next;
    updatePanels();dirty=true;
    focusPanel();
    return true;
  }
  function hide(resume=true){
    if(!state)return;journalFocusPin=null;state='';cancelLong();clearLabelInput();pointers.clear();drag=null;mini.style.removeProperty('transform');
    updatePanels();onClose(resume);
  }
  const editId=(x,z)=>x+','+z;
  function put(x,y,z,id){const key=editId(x,z);let col=edits.get(key);if(!col)edits.set(key,col=new Map());col.set(y,id);}
  function reset(rows=[]){hide(false);lastCoreSet=lastCorePositions='';nextCoreRefresh=0;route?.set(null);activePinKey='';pins=[];tiles.clear();cave.reset();lastMiniCell='';pingHud.hide();edits.clear();view={scale:1.65,x:0,z:0};surfaceScale=1.65;caveScale=3.4;caveEnabled=false;autoLevel=true;updateLayer();previousMini='';dirty=true;for(const [x,y,z,id] of rows)put(x,y,z,id);}
  function edit(x,y,z,id){
    put(x,y,z,id);cave.edit(x,y,z);lastMiniCell='';
    for(const [k,t] of tiles)if(x>=t.x&&x<t.x+t.span&&z>=t.z&&z<t.z+t.span)tiles.delete(k);
    dirty=true;previousMini='';
  }
  function surface(x,z,base=sample(x,z)){
    const column=edits.get(editId(x,z));
    if(!column)return base;
    let y=Math.ceil(base.y)-1;
    for(const [height,id] of column)if(id&&height>y)y=height;
    while(y>0&&column.has(y)&&!column.get(y))y--;
    const id=column.get(y)??(y===Math.ceil(base.y)-1?base.id:base.sub??'stone');
    if(id===base.id&&y===Math.ceil(base.y)-1)return base;
    return {id,y:y+1,wet:id==='water',color:id==='water'?[.13,.37,.48]:[.47,.43,.35]};
  }
  function needed(v,w,h){
    const step=mapStep(v.scale*Math.min(1,1450/Math.max(w,h))),span=step*SIZE,arr=[];
    const left=Math.floor((v.x-w/2/v.scale)/span),right=Math.floor((v.x+w/2/v.scale)/span);
    const top=Math.floor((v.z-h/2/v.scale)/span),bottom=Math.floor((v.z+h/2/v.scale)/span);
    for(let iz=top;iz<=bottom;iz++)for(let ix=left;ix<=right;ix++){
      const k=step+'/'+ix+'/'+iz;
      arr.push({k,ix,iz,x:ix*span,z:iz*span,span,step,d:(ix+.5-v.x/span)**2+(iz+.5-v.z/span)**2});
    }
    return arr.sort((a,b)=>a.d-b.d);
  }
  let stamp=0;
  function build(specs,budget){
    const start=performance.now();let changed=false,written=0;
    for(const s of specs){const t=tiles.get(s.k);if(t)t.stamp=stamp;}
    for(const s of specs){
      let t=tiles.get(s.k);
      if(t?.ready){t.stamp=stamp;continue;}
      if(!t){
        const c=document.createElement('canvas');c.width=c.height=SIZE;
        const tex=c.getContext('2d');
        t={...s,c,tex,pixels:tex.createImageData(SIZE,SIZE),next:0,ready:false,stamp};tiles.set(s.k,t);
      }
      t.stamp=stamp;
      while(t.next<SIZE*SIZE){
        const i=t.next++,p=i*4,x=t.x+(i%SIZE)*t.step+(t.step>>1),z=t.z+Math.floor(i/SIZE)*t.step+(t.step>>1);
        const cell=surface(x,z);
        const canopy=t.step<=4&&!cell.wet&&cell.id==='grass'&&(tree(x,z)||tree(x-1,z)||tree(x,z-1));
        const color=canopy?.color??paint(cell),shade=cell.wet?.98:clamp(.80+cell.y*.003, .79,1.21);
        const grain=((((x*73856093)^(z*19349663))>>>0)%19-9)*.76,edge=cell.wet?0:((Math.floor(cell.y)%12===0)?-7:0);
        for(let k=0;k<3;k++)t.pixels.data[p+k]=color[k]*246*shade+grain+edge+8;
        t.pixels.data[p+3]=255;
        if((++written&7)===0&&performance.now()-start>=budget)break;
      }
      if(t.next===SIZE*SIZE){t.tex.putImageData(t.pixels,0,0);t.pixels=null;t.ready=true;changed=true;}
      if(performance.now()-start>=budget)break;
    }
    if(tiles.size>CACHE_LIMIT){
      const remove=[...tiles].sort((a,b)=>a[1].stamp-b[1].stamp);
      for(let i=0;tiles.size>CACHE_LIMIT;i++)tiles.delete(remove[i][0]);
    }
    return changed;
  }
  function marker(g,x,y,yaw,r){
    g.save();g.translate(x,y);g.rotate(yaw);
    g.beginPath();g.moveTo(0,-r);g.lineTo(r*.68,r*.64);g.lineTo(0,r*.25);g.lineTo(-r*.68,r*.64);g.closePath();
    g.fillStyle='#ffe29b';g.strokeStyle='#162025';g.lineWidth=2.5;g.stroke();g.fill();g.restore();
  }
  function drawWhaleMarker(g,x,y,yaw,mini){
    g.save();g.translate(x,y);g.rotate(Math.PI-yaw);if(mini)g.scale(.75,.75);
    // Forward points up before rotation; the tail and four fins read at small sizes.
    g.beginPath();g.moveTo(0,-11);g.quadraticCurveTo(4,-10,4,-3);
    g.lineTo(11,3);g.lineTo(4,2);g.lineTo(2,7);g.lineTo(5,10);g.lineTo(0,9);
    g.lineTo(-5,10);g.lineTo(-2,7);g.lineTo(-4,2);g.lineTo(-11,3);g.lineTo(-4,-3);
    g.quadraticCurveTo(-4,-10,0,-11);g.closePath();
    g.lineJoin='round';g.lineWidth=2;g.strokeStyle='#142431';g.fillStyle='#92e3ed';g.stroke();g.fill();
    g.restore();
  }
  const companionPicker=panel.querySelector('[data-companion-picker]'),companionSelect=panel.querySelector('[data-companion-select]'),companionCenter=panel.querySelector('[data-companion-center]');
  const companionRecall=panel.querySelector('[data-companion-recall]'),companionStatus=panel.querySelector('[data-companion-status]');
  const companionOrder=panel.querySelector('[data-companion-order]');
  companionOrder?.addEventListener('click',()=>{
    if(state!=='map')return;
    const rows=companions(),selected=rows.find(m=>m.selected);
    if(selected&&orderCompanion(selected.id,companionOrder.dataset.action==='wait')){
      closeActions();syncCompanions(companions());dirty=true;
    }
  });
  companionRecall?.addEventListener('click',()=>{if(state==='map'&&recallCompanions())hide();});
  let companionListStamp='',labelHits=[],labelTap=null;
  function labelAt({clientX,clientY}){
    if(state!=='map'||!labelHits.length)return null;
    const rect=big.getBoundingClientRect(),x=clientX-rect.left-big.clientLeft,y=clientY-rect.top-big.clientTop;
    return labelHits.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)?.row.id??null;
  }
  function clearLabelInput(){labelHits=[];labelTap=null;big.style.removeProperty('cursor');}
  function followMapLabel(id){
    if(trackCompanion(id)){dirty=true;syncCompanions(companions());}
  }
  function syncCompanions(rows){
    if(!companionPicker||state!=='map')return;
    const thai=document.documentElement.lang?.startsWith('th');
    const stamp=JSON.stringify([thai,rows.map(m=>[m.id,m.label,m.status,m.selected,m.stale])]);
    companionPicker.hidden=!rows.length;
    companionCenter.hidden=!rows.some(m=>m.selected);
    if(companionRecall){
      companionRecall.hidden=!rows.length;
      const copy=thai?'เรียกผู้ช่วยทั้งหมด':'Recall helpers';
      if(companionRecall.textContent!==copy)companionRecall.textContent=copy;
    }
    if(stamp===companionListStamp)return;
    companionListStamp=stamp;
    const selected=rows.find(m=>m.selected),status=selected?.status;
    if(companionStatus){
      companionStatus.hidden=!status;
      companionStatus.dataset.state=status??'';
      companionStatus.textContent=companionStatusText(status,thai);
      if(selected?.stale)companionStatus.title=selected.savedLabel;
      else companionStatus.removeAttribute('title');
    }
    if(companionOrder){
      const off=status==='away'||status==='portal',wait=status==='follow'||status==='blocked';
      companionOrder.hidden=!selected;companionOrder.disabled=off;
      companionOrder.dataset.action=wait?'wait':'follow';
      companionOrder.textContent=thai?(wait?'ให้รอตรงนี้':'ให้เดินตาม'):(wait?'Wait here':'Follow me');
      if(off)companionOrder.title=companionStatusText(status,thai);
      else companionOrder.removeAttribute('title');
    }
    companionSelect.replaceChildren(new Option(thai?'ไม่ติดตาม':'Not tracking',''));
    for(const m of rows){
      const copy=companionStatusText(m.status,thai);
      const label=m.label+(copy?' · '+copy:'');
      companionSelect.add(new Option(label,String(m.id),false,m.selected));
    }
  }
  companionSelect?.addEventListener('change',()=>{
    const v=companionSelect.value;
    if(trackCompanion(v?Number(v):null)){dirty=true;syncCompanions(companions());}
  });
  companionCenter?.addEventListener('click',()=>{
    const m=companions().find(m=>m.selected);
    if(!m)return;
    closeActions();
    view={...view,x:m.x,z:m.z};
    if(caveEnabled){setLevel(m.y);autoLevel=false;updateLayer();}
    dirty=true;big.focus({preventScroll:true});
  });

  function drawHelperRoute(g,path,project,w,h,slice){
    if(!path?.length)return;
    const onLayer=p=>slice===null||Math.abs(p.y-slice)<=Math.max(1,(band-1)/2+1);
    const colors={climb:'#ffd282',mount:'#ffd282',swim:'#71beff',jump:'#f8a0d3'};
    let visible=false;
    g.save();g.lineCap='round';
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      if(!onLayer(a)||!onLayer(b))continue;
      const p=project(a.x,a.z),q=project(b.x,b.z);
      if(Math.max(p[0],q[0])<0||Math.min(p[0],q[0])>w||Math.max(p[1],q[1])<0||Math.min(p[1],q[1])>h)continue;
      visible=true;g.setLineDash([]);g.beginPath();
      if(Math.hypot(p[0]-q[0],p[1]-q[1])<.8&&b.action){g.arc(q[0],q[1],3.5,0,2*Math.PI);}
      else{g.moveTo(...p);g.lineTo(...q);}
      g.strokeStyle='#0c2428';g.lineWidth=5;g.stroke();
      g.strokeStyle=colors[b.action]??'#6cf2ff';g.lineWidth=2;g.setLineDash([3,3]);g.stroke();
    }
    if(visible){
      const end=path.at(-1);
      g.setLineDash([]);
      if(onLayer(end)){
        const [x,y]=project(end.x,end.z);g.beginPath();g.arc(x,y,4,0,2*Math.PI);
        g.fillStyle='#203e41';g.fill();g.strokeStyle='#a4f8ff';g.lineWidth=1.5;g.stroke();
      }
      const text=document.documentElement.lang?.startsWith('th')?'Debug: ทางของผู้ช่วย':'Debug: helper route';
      g.font='650 11px system-ui';const tw=Math.ceil(g.measureText(text).width)+16;
      g.fillStyle='#142529e8';g.fillRect(w-tw-13,h-33,tw,21);
      g.fillStyle='#c1faff';g.fillText(text,w-tw-5,h-18);
    }
    g.restore();
  }
  function draw(c,g,v,specs,p,isMini,isCave,slice,drawn,whale,helperMarks,helperPath){
    const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
    const d=Math.min(1.5,devicePixelRatio||1),rw=Math.round(w*d),rh=Math.round(h*d);
    if(c.width!==rw||c.height!==rh){c.width=rw;c.height=rh;}
    g.setTransform(d,0,0,d,0,0);g.imageSmoothingEnabled=false;
    const project=(x,z)=>[w/2+(x-v.x)*v.scale,h/2+(z-v.z)*v.scale];
    if(isCave)cave.draw(g,v,w,h,slice,specs,band);
    else{
    g.fillStyle='#15282b';g.fillRect(0,0,w,h);
    for(const s of specs){
      const t=tiles.get(s.k),x=Math.round(w/2+(s.x-v.x)*v.scale),y=Math.round(h/2+(s.z-v.z)*v.scale);
      const x2=Math.round(w/2+(s.x+s.span-v.x)*v.scale),y2=Math.round(h/2+(s.z+s.span-v.z)*v.scale);
      if(t?.ready)g.drawImage(t.c,x,y,x2-x,y2-y);
      else {g.fillStyle=(s.ix+s.iz)&1?'#192d2f':'#1d3436';g.fillRect(x,y,x2-x,y2-y);}
    }
    }
    if(!isMini){
      if(!isCave){
      const spacing=2**Math.ceil(Math.log2(95/v.scale)),px=spacing*v.scale;
      g.strokeStyle='#dffef01e';g.lineWidth=1;g.beginPath();
      for(let x=((w/2-v.x*v.scale)%px+px)%px;x<w;x+=px){g.moveTo(x,0);g.lineTo(x,h);}
      for(let y=((h/2-v.z*v.scale)%px+px)%px;y<h;y+=px){g.moveTo(0,y);g.lineTo(w,y);}
      g.stroke();
      }
      const bar=2**Math.floor(Math.log2(112/v.scale)),len=bar*v.scale;
      g.fillStyle='#122326df';g.fillRect(12,h-45,len+16,30);g.strokeStyle='#fff1cd';g.beginPath();
      g.moveTo(20,h-24);g.lineTo(20+len,h-24);g.moveTo(20,h-28);g.lineTo(20,h-21);g.moveTo(20+len,h-28);g.lineTo(20+len,h-21);g.stroke();
      g.fillStyle='#fff1cd';g.font='11px ui-monospace,monospace';g.fillText(bar+' blocks',20,h-30);
    }
    if(routeVisible()&&route?.path.length){
      const path=route.path.slice(route.index);
      g.save();g.lineWidth=isMini?2:3;g.setLineDash([4,3]);g.strokeStyle='#67ffd1';
      g.beginPath();let prev=null;
      for(const p of path){
        if(isCave&&Math.abs(p.y-slice)>Math.max(1,(band-1)/2+3)){prev=null;continue;}
        const a=project(p.x+.5,p.z+.5);if(prev)g.lineTo(...a);else g.moveTo(...a);prev=p;
      }
      g.stroke();g.restore();
    }
    if(!isMini)drawHelperRoute(g,helperPath,project,w,h,isCave?slice:null);
    g.font='600 11px system-ui';
    if(!isMini&&journalFocusPin&&!drawn.some(p=>pinIdentity(p)===pinIdentity(journalFocusPin)))drawn.push(journalFocusPin);
    const reserved=!isMini?[[w-34,3,w-3,31]]:null;
    if(reserved&&!isCave)reserved.push([6,h-50,140,h-10]);
    for(const pin of drawn){
      const [x,,z]=pinCenter(pin),[px,py]=project(x,z);
      if(px<0||px>w||py<0||py>h)continue;
      const radius=isMini?4:6;
      g.beginPath();g.moveTo(px,py-radius);g.lineTo(px+radius,py);g.lineTo(px,py+radius);g.lineTo(px-radius,py);g.closePath();
      g.fillStyle=pingColor(pin.color);g.strokeStyle='#172525';g.lineWidth=2;g.stroke();g.fill();
      if(pingIcon(pin.icon)!=='diamond'){g.save();g.font='700 12px system-ui';g.textAlign='center';g.fillStyle='#182628';g.fillText(PING_ICONS[pingIcon(pin.icon)],px,py+3.5);g.restore();}
    if(!isMini){
        reserved.push([px-8,py-9,px+11+g.measureText(pin.name).width,py+8]);
        g.strokeStyle='#152825';g.lineWidth=3;g.strokeText(pin.name,px+9,py+4);g.fillStyle='#ffe4bf';g.fillText(pin.name,px+9,py+4);
      }
    }
    for(const mark of [...helperMarks.filter(m=>!m.selected),...helperMarks.filter(m=>m.selected)]){
      const {px,py}=mark,r=isMini?5:7;
      g.save();g.beginPath();g.arc(px,py,r,0,Math.PI*2);
      g.fillStyle=mark.selected?'#65dbd8':'#215352';
      g.strokeStyle=mark.selected?'#e0fffd':'#8ae2d8';g.lineWidth=mark.selected?2:1.4;
      if(!mark.stale)g.fill();else g.setLineDash([2,2]);
      g.stroke();g.setLineDash([]);
      if(isMini){g.fillStyle=mark.selected?'#172c30':'#d3fffa';g.fillRect(px-1,py-1,2,2);}
      g.restore();
    }
    if(whale){const [px,py]=project(whale.pos[0],whale.pos[2]);drawWhaleMarker(g,px,py,whale.yaw,isMini);}
    const [x,y]=project(p.x,p.z),yaw=p.yaw;
    if(!isMini)labelHits=[];
    if(reserved&&helperMarks.length){
      const px=clamp(x,14,w-14),py=clamp(y,14,h-14);
      reserved.push([px-14,py-15,px+14,py+15]);
      g.save();g.font='650 12px system-ui';g.textBaseline='middle';g.textAlign='left';
      const labels=layoutCompanionLabels(helperMarks,w,h,s=>g.measureText(s).width,reserved);
      labelHits=labels;
      for(const {row,text,x,y,w,h} of labels){
        if(Math.abs(y+h/2-row.py)>11){
          const ex=clamp(row.px,x+4,x+w-4),ey=row.py<y?y:y+h;
          g.strokeStyle=row.selected?'#a6f5ea':'#7acdc899';g.lineWidth=1;
          g.beginPath();g.moveTo(row.px,row.py);g.lineTo(ex,ey);g.stroke();
        }
        g.fillStyle=row.selected?'#163938f2':'#102727e8';g.fillRect(x,y,w,h);
        g.strokeStyle=row.selected?'#a9fff4':'#69948d';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
        g.fillStyle=row.selected?'#e1fffb':'#c2e4df';g.fillText(text,x+6,y+h/2+.5);
      }
      g.restore();
    }
    if(x>7&&x<w-7&&y>7&&y<h-7)marker(g,x,y,yaw,isMini?9:12);
    else if(!isMini)marker(g,clamp(x,14,w-14),clamp(y,14,h-14),Math.atan2(x-w/2,-(y-h/2)),9);
    g.fillStyle='#132629e8';g.fillRect(w-28,7,20,22);g.fillStyle='#fff1cd';
    g.font='700 13px system-ui';g.textAlign='center';g.fillText('N',w-18,22);g.textAlign='start';
  }
  function tick(now){
    if(performance.now()>=nextCoreRefresh){nextCoreRefresh=performance.now()+400;refreshCores();}
    const vis=canShow();
    launch.hidden=touchLaunch.hidden=!vis;mini.hidden=!vis||['map','pins','journal'].includes(state)||state!=='layout'&&!showMini();
    if(!vis||state==='pins'||state==='journal'||state!=='map'&&(mini.hidden||prefs.folded))return;
    reloadPins();
    if(now-since<27&&!dirty)return;
    const p=player(),isMini=state!=='map',canvas=isMini?minic:big,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const y=clamp(Math.floor(p.y),WORLD_FLOOR,WORLD_CEILING);
    if(isMini){
      const test=[Math.floor(p.x),y,Math.floor(p.z)].join('/');
      if(lastMiniCell!==test){const value=underground?.(p);if(value!==null){lastMiniCell=test;autoCave=!!value;}}
    }
    const isCave=isMini?prefs.layer==='cave'||prefs.layer==='auto'&&autoCave:caveEnabled,slice=isMini?y:level;
    if(isMini){mini.dataset.layer=isCave?'cave':'surface';miniLabel.textContent=isCave?'Cave':'Surface';miniLabel.title=isCave?'Cave Y '+y+' | '+band+' block slice':'Surface';}
    const v=isMini?{scale:w/(isCave?82:122),x:p.x,z:p.z}:view;
    const roster=companions();
    syncCompanions(roster);
    const helperMarks=visibleCompanionMarks(roster,v,w,h,isCave?slice:null,band);
    const helperStamp=JSON.stringify(helperMarks.map(m=>[m.id,Math.round(m.px),Math.round(m.py),m.selected,m.stale,isMini?null:m.label,!isMini&&m.stale?m.savedLabel:null]));
    const helperPath=isMini?null:helperRoute();
    const debugStamp=helperPath?.map(p=>[p.x.toFixed(2),p.y.toFixed(2),p.z.toFixed(2),p.action??''].join(',')).join(';')??'';
    const drawn=shownPins(),moving=drawn.find(pin=>pin.liveCenter);
    const markerPixel=moving?[
      (moving.liveCenter[0]-v.x)*v.scale,(moving.liveCenter[2]-v.z)*v.scale
    ]:null;
    const onscreen=markerPixel&&Math.abs(markerPixel[0])<=w/2+8&&Math.abs(markerPixel[1])<=h/2+8;
    let whale=!isCave?skyWhale():null,whaleStamp='';
    if(whale){
      const dx=(whale.pos[0]-v.x)*v.scale,dy=(whale.pos[2]-v.z)*v.scale;
      if(Math.abs(dx)<=w/2+14&&Math.abs(dy)<=h/2+14)whaleStamp=[Math.round(dx*2),Math.round(dy*2),Math.round(whale.yaw*30)].join(',');
      else whale=null;
    }
    if(isMini&&!onscreen&&!whale&&now-since<75&&!dirty)return;
    since=now;stamp++;
    const scan=isCave?cave.prepare(v,w,h,slice,isMini?2.1:4,band):null,specs=scan?.specs??needed(v,w,h);
    const updated=isCave?scan.changed:build(specs,isMini?2.1:5);
    const signature=[p.x.toFixed(1),p.z.toFixed(1),p.yaw.toFixed(2),w,h,isCave,slice,band,route?.version,scan?.specs.length,onscreen?markerPixel.map(n=>Math.round(n*4)).join(','):'',whaleStamp,helperStamp,debugStamp].join('/');
    if(dirty||updated||signature!==previousMini){
      draw(canvas,isMini?mctx:ctx,v,specs,p,isMini,isCave,slice,drawn,whale,helperMarks,helperPath);dirty=false;
      previousMini=signature;
      if(!isMini){coords.textContent='YOU  '+Math.floor(p.x)+' / '+Math.floor(p.y)+' / '+Math.floor(p.z);legend.textContent=Math.round(w/v.scale).toLocaleString()+' blocks across · Center '+Math.floor(v.x)+' / '+Math.floor(v.z);}
    }
  }
  const setCorner=value=>{if(!MAP_CORNERS.includes(value))return;prefs.corner=value;apply();save();};
  const flip=()=>{prefs.folded=!prefs.folded;apply();save();};
  const center=()=>{closeActions();const p=player();view={...view,x:p.x,z:p.z};if(caveEnabled&&autoLevel)setLevel(p.y);dirty=true;};
  function mapDelta(dx,dy){return {x:dx/view.scale,z:dy/view.scale};}
  function boundedPan(dx,dy){
    const d=mapDelta(dx,dy);view.x=clamp(view.x+d.x,-(2**20),2**20);view.z=clamp(view.z+d.z,-(2**20),2**20);
  }
  const zoom=(ratio,x=big.clientWidth/2,y=big.clientHeight/2)=>{
    if(pointAction)closeActions();
    const w=big.clientWidth,h=big.clientHeight,scale=clamp(view.scale*ratio,caveEnabled?.8:.075,10);
    if(scale===view.scale)return;
    view=zoomAt(view,scale,x-w/2,y-h/2);
    view.x=clamp(view.x,-(2**20),2**20);view.z=clamp(view.z,-(2**20),2**20);dirty=true;
  };
  function updateLayer(){
    surfaceButton.setAttribute('aria-pressed',String(!caveEnabled));
    caveButton.setAttribute('aria-pressed',String(caveEnabled));
    caveControls.hidden=!caveEnabled;
    big.dataset.layer=caveEnabled?'cave':'surface';
    hint.textContent=caveEnabled?'Light gray: current Y | Gold: above | Teal: below | Blue: water':plainHint;
  }
  function setLevel(y){
    level=clamp(Math.floor(Number.isFinite(y)?y:0),WORLD_FLOOR,WORLD_CEILING);
    caveLevel.value=String(level);big.dataset.caveY=String(level);
    panel.querySelector('[data-cave-down]').disabled=level<=WORLD_FLOOR;
    panel.querySelector('[data-cave-up]').disabled=level>=WORLD_CEILING;
    closeActions();dirty=true;
  }
  function selectLayer(next){
    if(next===caveEnabled)return;
    if(next){surfaceScale=view.scale;view.scale=caveScale;setLevel(player().y);autoLevel=true;}
    else{caveScale=view.scale;view.scale=surfaceScale;}
    caveEnabled=next;updateLayer();closeActions();dirty=true;
  }
  bandSelect.addEventListener('change',()=>{band=Number(bandSelect.value);try{localStorage.setItem('wildgrid-cave-band',String(band));}catch{} dirty=true;});
  caveLevel.addEventListener('change',()=>{autoLevel=false;setLevel(caveLevel.value===''?level:Number(caveLevel.value));});
  surfaceButton.addEventListener('click',()=>selectLayer(false));
  caveButton.addEventListener('click',()=>selectLayer(true));
  panel.querySelector('[data-cave-down]').addEventListener('click',e=>{autoLevel=false;setLevel(level-(e.shiftKey?8:1));});
  panel.querySelector('[data-cave-up]').addEventListener('click',e=>{autoLevel=false;setLevel(level+(e.shiftKey?8:1));});
  panel.querySelector('[data-cave-player]').addEventListener('click',()=>{autoLevel=true;setLevel(player().y);});
  launch.addEventListener('click',()=>show());touchLaunch.addEventListener('click',()=>show());
  fold.addEventListener('click',flip);
  mini.querySelector('[data-open]').addEventListener('click',()=>show());
  mini.querySelector('[data-cycle]').addEventListener('click',()=>setCorner(MAP_CORNERS[(MAP_CORNERS.indexOf(prefs.corner)+1)%4]));
  panel.querySelector('[data-close]').addEventListener('click',()=>hide());
  panel.querySelector('[data-layout]').addEventListener('click',()=>show('layout'));
  panel.querySelector('[data-center]').addEventListener('click',center);
  panel.querySelector('[data-plus]').addEventListener('click',()=>zoom(1.35));
  panel.querySelector('[data-minus]').addEventListener('click',()=>zoom(1/1.35));
  corner.addEventListener('change',()=>setCorner(corner.value));
  miniLayer.addEventListener('change',()=>{prefs=miniPreferences({...prefs,layer:miniLayer.value});apply();save();});
  panel.querySelector('[data-map-waypoints]').addEventListener('click',()=>show('pins'));
  pings.querySelector('[data-ping-map]').addEventListener('click',()=>show('map'));
  layout.querySelector('[data-done]').addEventListener('click',()=>hide());
  layout.querySelector('[data-back]').addEventListener('click',()=>show());
  big.addEventListener('wheel',e=>{e.preventDefault();labelTap=null;const r=big.getBoundingClientRect();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.005),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  const point=e=>({x:e.clientX,y:e.clientY});
  big.addEventListener('contextmenu',e=>{e.preventDefault();labelTap=null;openActions(e.clientX,e.clientY);});
  big.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return;
    closeActions();e.preventDefault();big.focus({preventScroll:true});
    big.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
    big.style.removeProperty('cursor');
    if(pointers.size>1){labelTap=null;cancelLong();}
    else{
      const hit=labelAt(e);
      labelTap=hit===null?null:{hit,id:e.pointerId,x:e.clientX,y:e.clientY};
    }
    if(e.pointerType==='touch'&&pointers.size===1){
      const {clientX:x,clientY:y,pointerId:id}=e;
      longPress={id,x,y,timer:setTimeout(()=>{labelTap=null;pointers.clear();openActions(x,y);},520)};
    }
  });
  big.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);
    if(!old){
      const cursor=e.pointerType==='mouse'&&!pointers.size&&labelAt(e)!==null?'pointer':'';
      if(big.style.cursor!==cursor)big.style.cursor=cursor;
      return;
    }
    if(labelTap?.id===e.pointerId){
      if(Math.hypot(e.clientX-labelTap.x,e.clientY-labelTap.y)<7)return;
      labelTap=null;
    }
    if(longPress?.id===e.pointerId&&Math.hypot(e.clientX-longPress.x,e.clientY-longPress.y)>9)cancelLong();
    const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1],next=point(e);
    if(other){
      const r=big.getBoundingClientRect(),delta=Math.hypot(next.x-other.x,next.y-other.y)/Math.max(4,Math.hypot(old.x-other.x,old.y-other.y));
      zoom(delta,(old.x+other.x)/2-r.left,(old.y+other.y)/2-r.top);
      boundedPan((old.x-next.x)/2,(old.y-next.y)/2);
    }else boundedPan(old.x-next.x,old.y-next.y);
    pointers.set(e.pointerId,next);dirty=true;
  });
  big.addEventListener('pointerleave',()=>big.style.removeProperty('cursor'));
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])big.addEventListener(kind,e=>{
    const tap=labelTap?.id===e.pointerId?labelTap:null;
    if(tap)labelTap=null;
    if(longPress?.id===e.pointerId)cancelLong();
    if(kind==='pointerup'&&tap&&pointers.size===1&&pointers.has(e.pointerId)&&
      Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7&&labelAt(e)===tap.hit)followMapLabel(tap.hit);
    pointers.delete(e.pointerId);
  });
  function bindDock(target,resize){
    target.addEventListener('pointerdown',e=>{
      if(e.button!==0||!resize&&e.target.closest('button')||drag)return;
      e.preventDefault();target.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,size:Math.min(prefs.size,Math.max(112,maxSize()))};
    });
    target.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(resize){prefs.size=resizeFromCorner(prefs.corner,drag.size,dx,dy,maxSize());apply();}
      else mini.style.transform='translate('+dx+'px,'+dy+'px)';
    });
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(kind,e=>{
      if(drag?.id!==e.pointerId)return;
      if(!resize&&kind==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){
        const r=shell.getBoundingClientRect();setCorner((e.clientY<r.top+r.height/2?'t':'b')+(e.clientX<r.left+r.width/2?'l':'r'));
      }
      drag=null;mini.style.removeProperty('transform');save();
    });
  }
  bindDock(dock,false);bindDock(grip,true);
  grip.addEventListener('keydown',e=>{if(!['+','=','-','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();prefs.size=clamp(prefs.size+(['-','ArrowDown'].includes(e.key)?-12:12),112,Math.max(112,maxSize()));apply();save();});
  new ResizeObserver(()=>{apply();editor.fit();}).observe(shell);
  apply();updatePanels();updateLayer();
  return {tick,reset,edit,show,hide,addPing,markDeath,refreshShared,get routeVisible(){return routeVisible();},get marksVisible(){return marksVisible;},drawPings(...args){if(state||!marksVisible){pingHud.hide();return;}reloadPins();const visible=shownPins().filter(p=>showWorldPing(p,args[6]));
      const active=routeVisible()?route?.mark:null;
      const current=active?.coreKey?visible.find(p=>p.coreKey===active.coreKey):active;
      if(!current){pingHud.update(visible,...args);return;}
      const destination={...current,y:Number.isInteger(current.y)?current.y:Math.ceil(surface(current.x,current.z).y)-1};
      pingHud.update([destination,...visible.filter(p=>pinIdentity(p)!==pinIdentity(active))],...args,destination,true);},hidePings:pingHud.hide,get isOpen(){return Boolean(state)},get mode(){return state;},key(e,action=e.code){
    if(e.code==='Escape'&&pointAction){e.preventDefault();closeActions(true);return;}
    if(action==='KeyM'&&e.target?.matches?.('input'))return;
    if(e.code==='Escape'||action==='KeyM'||state==='pins'&&action==='KeyG'&&!e.target?.matches?.('input,select')){e.preventDefault();if(!e.repeat)hide();return;}
    if(state==='map'&&e.target===big&&(e.code==='ContextMenu'||e.code==='F10'&&e.shiftKey)){
      const r=big.getBoundingClientRect();e.preventDefault();openActions(r.left+r.width/2,r.top+r.height/2);return;
    }
    if(e.code==='Tab'){
      const nodes=[...(state==='map'?panel:state==='pins'?pings:state==='journal'?journal:layout).querySelectorAll('button,select,input,canvas[tabindex]')];
      if(state==='layout')nodes.push(...mini.querySelectorAll('button'));
      const tab=nodes.filter(n=>!n.disabled&&n.getClientRects().length);
      const next=tab.indexOf(document.activeElement)+(e.shiftKey?-1:1);
      tab[(next+tab.length)%tab.length]?.focus();e.preventDefault();return;
    }
    if(state!=='map')return;
    if(e.target?.matches?.('select,button')&&['Space','Enter','Tab'].includes(e.code))return;
    if(e.target?.matches?.('input'))return;
    if(['Equal','NumpadAdd'].includes(e.code)){zoom(1.25);e.preventDefault();}
    if(['Minus','NumpadSubtract'].includes(e.code)){zoom(.8);e.preventDefault();}
    if(e.code==='Home'){center();e.preventDefault();}
    if(e.target?.matches?.('select'))return;
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];
    if(caveEnabled&&['PageUp','PageDown'].includes(e.code)){e.preventDefault();autoLevel=false;setLevel(level+(e.code==='PageUp'?1:-1)*(e.shiftKey?8:1));return;}
    if(dir){e.preventDefault();closeActions();boundedPan(dir[0]*64,dir[1]*64);dirty=true;}
  }};
}
