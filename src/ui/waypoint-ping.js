export const pinIdentity=p=>p.remoteKey??(p.kind==='death'?'last-death':p.coreKey?'core:'+p.coreKey:p.x+','+p.z+(Number.isInteger(p.y)?','+p.y:''));
export const PING_ICONS=Object.freeze({diamond:'◆',flag:'⚑',star:'★',camp:'⌂',danger:'!',core:'⬡'});
export const pingColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():'#ff955d';
export const pingIcon=v=>Object.hasOwn(PING_ICONS,v)?v:'diamond';
export function pingProject(p,v,projection,w,h){
  const [x,y,z]=p;
  const vx=v[0]*x+v[4]*y+v[8]*z+v[12],vy=v[1]*x+v[5]*y+v[9]*z+v[13],vz=v[2]*x+v[6]*y+v[10]*z+v[14];
  const depth=-vz,div=Math.max(.01,Math.abs(depth));
  let nx=projection[0]*vx/div,ny=-projection[5]*vy/div;
  if(depth<=.08&&Math.hypot(nx,ny)<.02)nx=1;
  const px=nx*w/2,py=ny*h/2,mx=Math.max(16,w/2-44),my=Math.max(16,h/2-44);
  const edge=depth<=.08||Math.abs(px)>mx||Math.abs(py)>my;
  const f=edge?1/Math.max(1e-6,Math.abs(px)/mx,Math.abs(py)/my):1;
  return {x:w/2+px*f,y:h/2+py*f,edge,angle:Math.atan2(py,px)};
}
// World-space centers for moving Cores; saved and routed coordinates stay on the block grid.
export const pinCenter=p=>p.liveCenter??[p.x+.5,(p.y??0)+.5,p.z+.5];
export function showWorldPing(p,player){
  if(!p.liveCenter)return true;
  const [x,y,z]=p.liveCenter;
  return !p.onboard&&Math.hypot(x-player.x,y-player.y,z-player.z)>4;
}
export function makePingHud(root){
  const pool=[];
  function update(pins,view,projection,ox,oz,w,h,player,priority=null,routeActive=false){
    if(!pins.length){if(!root.hidden)root.hidden=true;return;}
    const points=[],ordered=pins.filter(p=>Number.isInteger(p.y)).map(p=>{
      const [x,y,z]=pinCenter(p),distance=Math.hypot(x-player.x,y+.2-player.y,z-player.z);
      return {p,x,y,z,distance};
    }).sort((a,b)=>a.p===priority?-1:b.p===priority?1:Math.abs(a.distance-b.distance)<.05?Number(b.p.kind==='death')-Number(a.p.kind==='death'):a.distance-b.distance);
    let n=0;
    for(const {p,x,y,z,distance} of ordered){
      if(n===8)break;
      const guided=p===priority;
      const loc=pingProject([x-ox,y+(guided?0:p.kind==='death'?.76:.22),z-oz],view,projection,w,h);
      // Leave the center heading stack and bottom controls unobstructed.
      const bottom=Math.max(h*.53,h-156);
      const top=routeActive&&Math.abs(loc.x-w/2)<155?Math.min(h*.48,174):26;
      if(!guided||loc.edge)loc.y=Math.max(top,Math.min(bottom,loc.y));
      if(points.some(q=>Math.abs(loc.x-q.x)<112&&Math.abs(loc.y-q.y)<40))continue;
      points.push(loc);
      let item=pool[n++];
      if(!item){
        const el=document.createElement('div'),icon=document.createElement('b'),name=document.createElement('span'),arrow=document.createElement('i');
        el.className='ping-marker';arrow.textContent='➤';el.append(icon,name,arrow);root.append(el);
        item={el,icon,name,arrow};pool.push(item);
      }
      const {el,icon,name,arrow}=item;
      if(el.hidden)el.hidden=false;el.classList.toggle('ping-edge',loc.edge);
      el.classList.toggle('ping-guided',guided);if(name.hidden!==guided)name.hidden=guided;
      const left=loc.x.toFixed(1)+'px',topCss=loc.y.toFixed(1)+'px';
      if(item.left!==left){item.left=left;el.style.left=left;}
      if(item.top!==topCss){item.top=topCss;el.style.top=topCss;}
      const color=pingColor(p.color),symbol=PING_ICONS[pingIcon(p.icon)],label=p.name+' · '+Math.round(distance)+' m';
      if(el.dataset.color!==color){el.dataset.color=color;el.style.setProperty('--ping-color',color);}
      if(icon.textContent!==symbol)icon.textContent=symbol;
      if(name.textContent!==label)name.textContent=label;
      if(loc.edge){const turn='rotate('+loc.angle.toFixed(3)+'rad)';if(item.turn!==turn){item.turn=turn;arrow.style.transform=turn;}}
    }
    for(let i=n;i<pool.length;i++)if(!pool[i].el.hidden)pool[i].el.hidden=true;
    if(root.hidden===!!n)root.hidden=!n;
  }
  return {update,hide:()=>{if(!root.hidden)root.hidden=true;}};
}
export function makePinEditor(root,{save,remove,close,guide,stop,hasRoute,visibility,shareState=()=>null,share=()=>false,canCoreWarp=()=>false,coreWarpNeedsCharge=()=>false,coreWarp=()=>false}){
  const header=root.querySelector('header'),shell=root.parentElement;
  let heldDrag=null,placed=null;
  function fit(){
    if(root.hidden||!placed)return;
    const b=root.getBoundingClientRect(),bound=shell.getBoundingClientRect(),pad=8;
    const bar=shell.querySelector('#world-topbar'),barStyle=bar&&getComputedStyle(bar);
    const top=bar&&!bar.hidden&&barStyle.display!=='none'?Math.max(pad,bar.getBoundingClientRect().bottom-bound.top+pad):pad;
    const clamp=(value,end,min=pad)=>Math.round(Math.min(Math.max(min,end-pad),Math.max(min,value)));
    placed={x:clamp(placed.x,bound.width-b.width),y:clamp(placed.y,bound.height-b.height,top)};
    root.dataset.placed='true';root.style.setProperty('--waypoint-left',placed.x+'px');root.style.setProperty('--waypoint-top',placed.y+'px');
  }
  header.addEventListener('pointerdown',e=>{
    if(e.button!==0||heldDrag||e.target.closest('button,input,select'))return;
    const b=root.getBoundingClientRect(),bound=shell.getBoundingClientRect();
    heldDrag={id:e.pointerId,dx:e.clientX-b.left,dy:e.clientY-b.top};
    placed={x:b.left-bound.left,y:b.top-bound.top};
    fit();header.setPointerCapture(e.pointerId);e.preventDefault();
  });
  header.addEventListener('pointermove',e=>{
    if(e.pointerId!==heldDrag?.id)return;
    const b=shell.getBoundingClientRect();
    placed={x:e.clientX-b.left-heldDrag.dx,y:e.clientY-b.top-heldDrag.dy};fit();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])header.addEventListener(event,e=>{if(e.pointerId===heldDrag?.id)heldDrag=null;});
  header.addEventListener('dblclick',e=>{
    if(e.target.closest('button,input,select'))return;
    placed=null;delete root.dataset.placed;root.style.removeProperty('--waypoint-left');root.style.removeProperty('--waypoint-top');
  });

  const list=root.querySelector('[data-ping-list]'),form=root.querySelector('form'),name=form.elements.label,color=form.elements.color,icon=form.elements.icon;
  const note=root.querySelector('[data-ping-note]'),preview=root.querySelector('[data-ping-preview]');
  const stopButton=root.querySelector('[data-ping-stop]');
  stopButton.onclick=()=>{stop();stopButton.hidden=true;};
  const guideButton=root.querySelector('[data-ping-route]');guideButton.onclick=()=>{if(selected&&!selected.hidden)guide(selected);};
  const go=root.querySelector('[data-ping-core-go]'),bring=root.querySelector('[data-ping-core-bring]');
  for(const [button,action] of [[go,'go'],[bring,'bring']])if(button)button.onclick=()=>{if(selected?.coreKey)coreWarp(selected,action);};
  let selected=null;
  const key=pinIdentity;
  const redrawPreview=()=>{preview.textContent=PING_ICONS[pingIcon(icon.value)];preview.style.color=pingColor(color.value);};
  function paint(pins,retain=selected&&key(selected)){
    const scrollTop=list.scrollTop;
    selected=pins.find(p=>key(p)===retain)??pins.at(-1)??null;
    list.replaceChildren();
    for(const p of [...pins].reverse()){
      const row=document.createElement('div');row.className='waypoint-row';if(p.coreKey)row.dataset.coreMark='';row.classList.toggle('waypoint-muted',!!p.hidden);
      const button=document.createElement('button');button.dataset.pinSelect='';
      button.type='button';button.setAttribute('aria-pressed',String(p===selected));
      const mark=document.createElement('b');mark.style.color=pingColor(p.color);mark.textContent=PING_ICONS[pingIcon(p.icon)];
      const title=document.createElement('span');title.textContent=p.owner?p.name+' / '+p.owner:p.name;
      const pos=document.createElement('small');pos.textContent=[p.x,Number.isInteger(p.y)?p.y:null,p.z].filter(v=>v!==null).join(' / ');
      button.append(mark,title,pos);button.addEventListener('click',()=>{paint(pins,key(p));(p.remoteKey?guideButton:form.elements.label).focus({preventScroll:true});});
      const eye=document.createElement('button');eye.type='button';eye.className='waypoint-eye';eye.dataset.pinVisibility='';
      eye.textContent=p.hidden?'Show':'Hide';eye.setAttribute('aria-label',(p.hidden?'Show ':'Hide ')+p.name);
      eye.addEventListener('click',()=>{
        const scroll=list.scrollTop,next=!p.hidden;
        if(visibility(p,next)){list.scrollTop=scroll;[...list.querySelectorAll('[data-pin-visibility]')][[...pins].reverse().indexOf(p)]?.focus({preventScroll:true});}
        else note.textContent='Could not change waypoint visibility.';
      });
      row.append(button,eye);
      const sharing=shareState(p);
      if(sharing!==null){
        const send=document.createElement('button');send.type='button';send.dataset.pinShare='';send.textContent=sharing?'Unshare':'Share';
        send.title=sharing?'Stop sharing with this room':'Share with players in this room';
        send.addEventListener('click',()=>{const scroll=list.scrollTop;if(share(p,!sharing))list.scrollTop=scroll;else note.textContent='Could not share this waypoint. Check the room connection or share limit.';});
        row.append(send);
      }
      list.append(row);

    }
    list.scrollTop=scrollTop;
    form.hidden=!selected;stopButton.hidden=!hasRoute();
    note.textContent=selected?'':'No waypoints yet. Tap G while aiming at a block to add one.';
    for(const widget of [name,color,icon,root.querySelector('[data-ping-delete]'),form.querySelector('[type=submit]')])widget.disabled=!!selected?.remoteKey;
    if(go){go.hidden=!selected?.coreKey||!canCoreWarp('go');go.textContent=coreWarpNeedsCharge()?'Warp to Core (5s)':'TP to Core';}
    if(bring)bring.hidden=!selected?.coreKey||!canCoreWarp('bring');
    root.querySelector('[data-ping-delete]').hidden=!!selected?.coreKey;
    guideButton.disabled=!!selected?.hidden;guideButton.title=selected?.hidden?'Show this waypoint to guide to it':'';
    if(selected){name.value=selected.name;color.value=pingColor(selected.color);icon.value=pingIcon(selected.icon);redrawPreview();}
    fit();
  }
  form.addEventListener('input',redrawPreview);
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!selected)return;
    const label=name.value.trim().slice(0,40);
    if(!label){note.textContent='Enter a name for the waypoint.';return;}
    if(!save({...selected,name:label,color:pingColor(color.value),icon:pingIcon(icon.value)}))note.textContent='Could not save waypoint.';
  });
  root.querySelector('[data-ping-delete]').addEventListener('click',()=>{if(selected&&!remove(selected))note.textContent='Could not delete waypoint.';});
  root.querySelector('[data-ping-close]').addEventListener('click',close);
  return {paint,fit,focus:()=>root.querySelector('[data-ping-close]').focus()};
}
