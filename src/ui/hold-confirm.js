// A modal action is authorized by one uninterrupted press, not by a click.
export function bindHoldConfirm(dialog,button,duration=2000){
  let press=null,frame=0,confirmed=false;
  function fill(fraction){button.style.setProperty('--hold-fill',String(fraction));}
  function stop(){
    const old=press;press=null;
    if(frame)cancelAnimationFrame(frame);
    frame=0;fill(0);
    if(old?.kind==='pointer'&&button.hasPointerCapture(old.id))button.releasePointerCapture(old.id);
  }
  function tick(now){
    frame=0;
    if(!press||!dialog.open||document.hidden||document.activeElement!==button){stop();return;}
    const f=Math.max(0,Math.min(1,(now-press.at)/duration));
    fill(f);
    if(f>=1){
      confirmed=true;press=null;dialog.close('delete');fill(0);return;
    }
    frame=requestAnimationFrame(tick);
  }
  function begin(kind,id){
    if(press||!dialog.open||document.hidden)return;
    press={kind,id,at:performance.now()};
    frame=requestAnimationFrame(tick);
  }
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||press)return;
    e.preventDefault();button.focus({preventScroll:true});
    button.setPointerCapture(e.pointerId);begin('pointer',e.pointerId);
  });
  button.addEventListener('pointermove',e=>{
    if(press?.kind!=='pointer'||press.id!==e.pointerId)return;
    const r=button.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stop();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{
    if(press?.kind==='pointer'&&press.id===e.pointerId)stop();
  });
  const holdKey=e=>e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter';
  button.addEventListener('keydown',e=>{
    if(!holdKey(e))return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)begin('key',e.code);
  });
  button.addEventListener('keyup',e=>{
    if(!holdKey(e))return;
    e.preventDefault();e.stopPropagation();
    if(press?.kind==='key'&&press.id===e.code)stop();
  });
  button.addEventListener('click',e=>e.preventDefault());
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('blur',stop);
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  dialog.addEventListener('cancel',stop);
  dialog.addEventListener('close',stop);
  return {reset(){confirmed=false;stop();},consume(){const ok=confirmed;confirmed=false;return ok;}};
}
