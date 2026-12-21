const $=id=>document.getElementById(id);
const inv=$('inventory-panel'),stage=$('inventory-avatar-stage'),profile=stage.parentElement,home=$('intro-panel');
const tabs=document.querySelectorAll('#avatar-dialog [data-wardrobe-panel]');
for(const b of tabs)b.onclick=()=>{
  for(const t of tabs){
    t.setAttribute('aria-pressed',String(t===b));
    $(t.dataset.wardrobePanel).hidden=t!==b;
  }
};
function releaseGear(host){
  if(!host.contains(profile))return;
  profile.querySelector('.inventory-gear-overlay')?.remove();
  $('inventory-avatar-home').after(profile);
}
function mountGear(host,armor){
  if(host.id!=='survival-inventory')return;
  profile.querySelector('.inventory-gear-overlay')?.remove();
  const overlay=document.createElement('div');
  overlay.className='inventory-gear-overlay';
  overlay.append(...armor.querySelectorAll(':scope > :is(.sv-gear,.sv-offhand,.sv-held)'));
  profile.append(overlay);
  armor.append(profile);
  armor.classList.add('sv-armor-integrated');
}
function updateStats(stats){
  const panel=$('inventory-stats');
  panel.hidden=!stats;
  if(!stats)return;
  const values=[stats.health+' / '+stats.maxHealth,Math.ceil(stats.food)+' / '+stats.maxFood,Number(stats.guard.toFixed(1))+'%'];
  panel.querySelectorAll('dd').forEach((d,i)=>{if(d.textContent!==values[i])d.textContent=values[i]});
}
const turn=document.createElement('div');
turn.className='avatar-turn';
turn.title='Drag to rotate / Right drag or Shift + drag to pan / Scroll to zoom / Double-click for default framing';
stage.after(turn);
const save=document.createElement('button');
save.type='button';
save.className='avatar-save-view';
save.title='Save view for this model';
save.setAttribute('aria-label',save.title);
save.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8"/></svg>';
turn.append(save);
new ResizeObserver(()=>{turn.style.height=stage.offsetHeight+'px'}).observe(stage);
const defaults={yaw:-.36,elevation:Math.atan2(.57,4.2),zoom:1,x:0,y:0};
const radius=Math.hypot(4.2,.57);
const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
let rest={...defaults},camera={...rest},key='',feedback;
let gaze=0,tilt=0,pointer=null,drag=null,lastFrame=0;
function selectView(avatar){
  const next='wildgrid.view.1/'+location.pathname+'/'+(avatar.fileName||'default');
  if(key===next)return;
  key=next;
  rest={...defaults};
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(data&&Object.keys(defaults).every(k=>Number.isFinite(data[k]))&&data.zoom>=.3&&data.zoom<=5&&Math.abs(data.elevation)<=1.52)
      for(const k of Object.keys(defaults))rest[k]=data[k];
  }catch{}
  camera={...rest};
}
save.onclick=e=>{
  e.stopPropagation();
  if(!key)return;
  try{
    localStorage.setItem(key,JSON.stringify(camera));
    rest={...camera};
    save.dataset.result='✓';
  }catch{save.dataset.result='!'}
  clearTimeout(feedback);
  feedback=setTimeout(()=>delete save.dataset.result,1400);
};
function resetPointer(){
  pointer=null;
  if(drag&&turn.hasPointerCapture(drag.id))turn.releasePointerCapture(drag.id);
  drag=null;
}
function pan(x,y){
  camera.x=clamp(x,.74*camera.zoom+.12);
  camera.y=clamp(y,.74*camera.zoom+.12);
}
turn.oncontextmenu=e=>e.preventDefault();
turn.ondblclick=e=>{if(e.target===turn)camera={...defaults}};
turn.addEventListener('wheel',e=>{
  e.preventDefault();e.stopPropagation();
  if(drag)return;
  pointer={x:e.clientX,y:e.clientY};
  const r=turn.getBoundingClientRect();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.height:1);
  const next=Math.max(.3,Math.min(5,camera.zoom*Math.exp(-delta*.0018)));
  const ratio=next/camera.zoom;
  const x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height;
  camera.zoom=next;
  pan(x+(camera.x-x)*ratio,y+(camera.y-y)*ratio);
},{passive:false});
window.addEventListener('pointermove',e=>{
  if(inv.hidden||!e.isPrimary)return;
  if(drag){
    if(e.pointerId!==drag.id)return;
    const dx=(e.clientX-drag.x)/drag.width,dy=(e.clientY-drag.y)/drag.height;
    if(drag.pan)pan(drag.start.x+2*dx,drag.start.y-2*dy);
    else{
      camera.yaw=wrap(drag.start.yaw+dx*2*Math.PI);
      camera.elevation=clamp(drag.start.elevation+dy*Math.PI,1.52);
    }
    return;
  }
  pointer=e.pointerType==='touch'?null:{x:e.clientX,y:e.clientY};
},{capture:true,passive:true});
turn.onpointerdown=e=>{
  if(e.target!==turn||!e.isPrimary||e.button>2||drag)return;
  e.preventDefault();
  turn.setPointerCapture(e.pointerId);
  pointer={x:e.clientX,y:e.clientY};
  drag={id:e.pointerId,start:{...camera},pan:e.button!==0||e.shiftKey,
    x:e.clientX,y:e.clientY,width:turn.clientWidth,height:turn.clientHeight};
};
turn.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;
  pointer={x:e.clientX,y:e.clientY};
};
turn.onpointercancel=resetPointer;
window.addEventListener('blur',resetPointer);
document.documentElement.addEventListener('pointerleave',()=>{pointer=null});
new MutationObserver(()=>{
  if(inv.hidden){resetPointer();camera={...rest};gaze=tilt=lastFrame=0}
}).observe(inv,{attributes:true,attributeFilter:['hidden']});
function updateView(rect,now){
  const dt=Math.min(.1,(now-lastFrame)/1000);
  lastFrame=now;
  const inside=pointer&&pointer.x>=rect.left&&pointer.x<=rect.right&&pointer.y>=rect.top&&pointer.y<=rect.bottom;
  let yaw=0,pitch=0;
  if(!drag&&!inside){
    const decay=Math.exp(-6*dt);
    camera.yaw=rest.yaw+wrap(camera.yaw-rest.yaw)*decay;
    for(const k of ['elevation','zoom','x','y'])camera[k]=rest[k]+(camera[k]-rest[k])*decay;
    if(pointer){
      const dx=(pointer.x-rect.left-rect.width*(1+rest.x)*.5)/rect.height;
      const dy=(rect.top+rect.height*(.5-rest.y*.5-.28*rest.zoom)-pointer.y)/rect.height;
      yaw=clamp(wrap(rest.yaw-Math.atan(dx*.85)),1.15);
      pitch=Math.atan(dy*.9)*.64;
    }
  }
  const blend=1-Math.exp(-14*dt);
  gaze+=(yaw-gaze)*blend;
  tilt+=(pitch-tilt)*blend;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function worldVisible(){
  return !window.wildgridLoading?.isOpen&&!document.querySelector('dialog[open]')&&inv.hidden&&
    !home.hidden&&(!home.dataset.titlePage||home.dataset.titlePage==='home');
}
function previewStage(){
  return !inv.hidden&&!window.wildgridLoading?.isOpen&&!document.querySelector('dialog[open]')?stage:null;
}
function draw({gl,avatar,lookAt,projection,time,actor,stats}){
  const target=previewStage();
  if(!avatar||!target)return;
  const bag=target===stage;
  if(bag){updateStats(stats);selectView(avatar)}
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  const a=target.getBoundingClientRect(),c=gl.canvas.getBoundingClientRect();
  if(a.width<1||a.height<1||!c.width||!c.height)return;
  const sx=w/c.width,sy=h/c.height;
  const clip=bag?inv.querySelector('.inventory-window').getBoundingClientRect():c;
  const left=Math.max(0,Math.round((Math.max(a.left,clip.left)-c.left)*sx)),
    right=Math.min(w,Math.round((Math.min(a.right,clip.right)-c.left)*sx));
  const bottom=Math.max(0,Math.round((c.bottom-Math.min(a.bottom,clip.bottom))*sy)),
    top=Math.min(h,Math.round((c.bottom-Math.max(a.top,clip.top,bag?inv.querySelector('.inventory-heading').getBoundingClientRect().bottom:0))*sy));
  if(right<=left||top<=bottom)return;
  if(bag)updateView(a,performance.now());
  const angle=bag?camera.yaw:defaults.yaw+(reduced.matches?0:.15*Math.sin(time*.0008));
  const vertical=bag?camera.elevation:defaults.elevation,distance=radius*Math.cos(vertical);
  const matrix=projection(a.width/a.height,true);
  if(bag){
    matrix[0]*=camera.zoom;matrix[5]*=camera.zoom;
    matrix[12]=camera.x;matrix[13]=camera.y;
  }
  const view=lookAt([distance*Math.sin(angle),.91+radius*Math.sin(vertical),-distance*Math.cos(angle)],[0,.91,0],[0,1,0]);
  const pose={...actor,x:0,y:0,z:0,yaw:bag?gaze:0,facingYaw:0,headYaw:bag?gaze:0,headPitch:bag?tilt:0,pitch:bag?tilt:0,
    grounded:true,airPose:'idle',moving:false,gaitWeight:0,shadeVeil:0,hurtTint:0,warpTint:0,
    rightHolding:false,leftHolding:false,armSwing:0,leftArmSwing:0,glideTilt:0,climbPose:null,poseHistory:null,ambientLight:null,actorDaylight:null,pointLights:null};
  gl.enable(gl.SCISSOR_TEST);gl.scissor(left,bottom,right-left,top-bottom);
  gl.viewport(Math.round((a.left-c.left)*sx),Math.round((c.bottom-a.bottom)*sy),Math.round(a.width*sx),Math.round(a.height*sy));
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);
  const prior=gl.getParameter(gl.COLOR_CLEAR_VALUE);
  gl.colorMask(true,true,true,true);
  gl.clearColor(.062,.105,.162,1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.clearColor(...prior);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  try{
    if(bag&&avatar.drawPreview)avatar.drawPreview(matrix,view,pose,time);
    else avatar.draw(matrix,view,pose,time,true,false,0,null);
    if(target.dataset.previewReady!=='true')target.dataset.previewReady='true';
  }finally{
    gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);
  }
}
const homeTurn=$('title-world-spin');
const homeTurnKey='wildgrid.title-yaw.1/'+location.pathname;
let homeYaw=0,homeDrag=null,homeBox='';
try{
  const stored=Number(localStorage.getItem(homeTurnKey));
  if(Number.isFinite(stored))homeYaw=wrap(stored);
}catch{}
function syncHomeYaw(){
  const degrees=(Math.round(homeYaw*180/Math.PI)+360)%360;
  homeTurn?.setAttribute('aria-valuenow',String(degrees));
}
function saveHomeYaw(){try{localStorage.setItem(homeTurnKey,String(homeYaw));}catch{}}
function finishHomeDrag(e){
  if(!homeDrag||e&&e.pointerId!==homeDrag.id)return;
  const {id,initial}=homeDrag;homeDrag=null;
  delete homeTurn.dataset.dragging;
  if(homeTurn.hasPointerCapture(id))homeTurn.releasePointerCapture(id);
  if(initial!==homeYaw)saveHomeYaw();
}
function placeTurn(rect){
  if(!homeTurn)return;
  if(!rect||rect[2]<=rect[0]||rect[3]<=rect[1]){
    if(!homeTurn.hidden){finishHomeDrag();homeTurn.hidden=true;}
    return;
  }
  if(homeTurn.hidden)homeTurn.hidden=false;
  const [x,y,r,b]=rect.map(Math.round),signature=x+'/'+y+'/'+r+'/'+b;
  if(signature===homeBox)return;
  homeBox=signature;
  homeTurn.style.left=x+'px';homeTurn.style.top=y+'px';
  homeTurn.style.width=(r-x)+'px';homeTurn.style.height=(b-y)+'px';
}
if(homeTurn){
  syncHomeYaw();
  homeTurn.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||homeDrag||!worldVisible())return;
    e.preventDefault();
    homeTurn.setPointerCapture(e.pointerId);
    homeDrag={id:e.pointerId,initial:homeYaw,x:e.clientX,turnSize:Math.max(140,homeTurn.clientWidth*1.45)};
    homeTurn.dataset.dragging='true';
  });
  window.addEventListener('pointermove',e=>{
    if(!homeDrag||e.pointerId!==homeDrag.id)return;
    homeYaw=wrap(homeDrag.initial+(e.clientX-homeDrag.x)/homeDrag.turnSize*2*Math.PI);
    syncHomeYaw();
  },{capture:true,passive:true});
  for(const kind of ['pointerup','pointercancel'])window.addEventListener(kind,finishHomeDrag,true);
  homeTurn.addEventListener('lostpointercapture',finishHomeDrag);
  window.addEventListener('blur',()=>finishHomeDrag());
  window.addEventListener('pagehide',()=>finishHomeDrag());
  homeTurn.addEventListener('keydown',e=>{
    if(!worldVisible()||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    homeYaw=e.key==='Home'?0:wrap(homeYaw+(e.key==='ArrowLeft'?-1:1)*Math.PI/12);
    syncHomeYaw();saveHomeYaw();
  });
}
window.wildgridHomeAvatar={visible:()=>Boolean(previewStage()),worldVisible,worldYaw:()=>homeYaw,placeTurn,draw,mountGear,releaseGear};
