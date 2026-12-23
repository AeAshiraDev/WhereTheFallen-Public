export function touchVerticalFov(aspect,portrait){
  const regular=76*Math.PI/180;
  return portrait?Math.min(112*Math.PI/180,Math.max(regular,2*Math.atan(Math.tan(26*Math.PI/180)/aspect))):regular;
}

// Separate touch pointers keep camera drags independent of the movement thumb.
export function createTouchControls(canvas, actions) {
  const controls = document.querySelector('#touch-controls');
  const joystick = document.querySelector('#touch-joystick');
  const coarse = matchMedia('(pointer: coarse)');
  const landscape = matchMedia('(orientation: landscape)');
  const forced = new URLSearchParams(location.search).get('touch') === '1';
  const axis = { x: 0, forward: 0 };
  let enabled = forced || (coarse.matches && navigator.maxTouchPoints > 0);
  let moveId = null, lookId = null, lastLookX = 0, lastLookY = 0, jumpId = null;
  const jumpButton = controls.querySelector('[data-touch="jump"]');
  const breakButton=controls.querySelector('[data-touch="break"]');
  let breakId=null,throwId=null;
  const dropButton=controls.querySelector('[data-touch="drop"]');
  let sneak=false;
  const sneakButton=controls.querySelector('[data-touch="sneak"]');
  const setSneak=next=>{sneak=next;sneakButton.setAttribute('aria-pressed',String(next));};
  const survivalButtons=[...controls.querySelectorAll('[data-touch=offhand],[data-touch=drop]')];
  const dodge=controls.querySelector('[data-touch=actionDodge]'),lock=controls.querySelector('[data-touch=actionLock]');
  const quickStack=controls.querySelector('[data-touch="quickStack"]');
  const menu = controls.querySelector('[data-touch="pause"]');
  const more=controls.querySelector('[data-touch-more]'),extras=controls.querySelector('#touch-extras');
  const mini=controls.querySelector('[data-touch-minimap]'),skills=controls.querySelector('[data-touch-skills]');
  const setMore=open=>{extras.hidden=!open;more.setAttribute('aria-expanded',String(open));};
  let miniOn=false;
  try{miniOn=localStorage.getItem('wildgrid-touch-minimap')==='on';}catch{}
  function setMini(on){
    miniOn=on;mini.setAttribute('aria-pressed',String(on));document.body.classList.toggle('touch-minimap',on);
  }
  setMini(miniOn);
  more.addEventListener('click',()=>{if(ready())setMore(extras.hidden);});
  mini.addEventListener('click',()=>{
    if(!ready())return;setMini(!miniOn);
    try{localStorage.setItem('wildgrid-touch-minimap',miniOn?'on':'off');}catch{}
  });
  skills.addEventListener('click',()=>{if(ready())actions.skills?.();});
  document.addEventListener('pointerdown',e=>{if(!extras.hidden&&!e.target.closest('#touch-extras,[data-touch-more]'))setMore(false);},true);
  const isTouch = e => e.pointerType === 'touch' || (forced && e.pointerType === 'mouse');
  document.body.classList.toggle('touch-mode', enabled);
  function reset() {
    const oldMove = moveId, oldLook = lookId, oldJump = jumpId, oldBreak=breakId;
    breakId=null;actions.endBreak();
    const oldThrow=throwId;throwId=null;actions.cancelThrow?.();
    if(oldThrow!==null&&dropButton?.hasPointerCapture(oldThrow))dropButton.releasePointerCapture(oldThrow);
    if(oldBreak!==null&&breakButton.hasPointerCapture(oldBreak))breakButton.releasePointerCapture(oldBreak);
    moveId = lookId = jumpId = null;
    axis.x = axis.forward = 0;
    setSneak(false);
    joystick.style.setProperty('--thumb-x','0px');
    joystick.style.setProperty('--thumb-y','0px');
    joystick.classList.remove('active');
    if (oldMove !== null && joystick.hasPointerCapture(oldMove)) joystick.releasePointerCapture(oldMove);
    if (oldLook !== null && canvas.hasPointerCapture(oldLook)) canvas.releasePointerCapture(oldLook);
    if (oldJump !== null && jumpButton.hasPointerCapture(oldJump)) jumpButton.releasePointerCapture(oldJump);
  }
  function sync() {
    if(!enabled&&controls.hidden)return;
    const s=actions.state();
    const show=enabled&&s.started&&s.playing&&!s.menu;
    if(!show&&!controls.hidden){setMore(false);reset();}
    // The hidden controls are not interacted with; first show refreshes every
    // state, including after a real touch enables a desktop hybrid device.
    if(!show){if(!controls.hidden)controls.hidden=true;return;}
    const hidden=(el,next)=>{if(el&&el.hidden!==next)el.hidden=next;};
    hidden(skills,!s.survival);
    for(const button of survivalButtons)hidden(button,!s.survival);
    if(dodge){hidden(dodge,!s.action);if(dodge.disabled!==!s.dodgeReady)dodge.disabled=!s.dodgeReady;}
    if(lock){hidden(lock,!s.action||!s.third);const pressed=String(Boolean(s.locked));if(lock.getAttribute('aria-pressed')!==pressed)lock.setAttribute('aria-pressed',pressed);}
    hidden(quickStack,!s.survival||!s.canStack);
    if(controls.hidden)controls.hidden=false;
  }
  const ready = () => {
    const s = actions.state();
    return enabled && s.started && s.playing && !s.menu;
  };
  const capture = (target,e) => { try { target.setPointerCapture(e.pointerId); } catch { /* Lost pointer. */ } };
  function updateStick(e) {
    const b = joystick.getBoundingClientRect(), r = b.width * .33;
    if (!r) return;
    const dx = (e.clientX-b.left-b.width/2)/r, dy = (e.clientY-b.top-b.height/2)/r;
    const len = Math.hypot(dx,dy), bound = Math.max(1,len), strength = Math.max(0, Math.min(1,(len-.12)/.88));
    axis.x = len ? dx/len*strength : 0; axis.forward = len ? -dy/len*strength : 0;
    joystick.style.setProperty('--thumb-x',dx/bound*r+'px');
    joystick.style.setProperty('--thumb-y',dy/bound*r+'px');
  }
  joystick.addEventListener('pointerdown',e=>{
    if (!ready() || !isTouch(e) || moveId !== null) return;
    moveId = e.pointerId; capture(joystick,e); joystick.classList.add('active'); updateStick(e); e.preventDefault();
  });
  joystick.addEventListener('pointermove',e=>{if(e.pointerId===moveId)updateStick(e);});
  function finishMove(e) {
    if (e.pointerId!==moveId) return;
    moveId = null; axis.x=axis.forward=0;
    joystick.style.setProperty('--thumb-x','0px'); joystick.style.setProperty('--thumb-y','0px'); joystick.classList.remove('active');
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!ready() || !isTouch(e) || lookId !== null) return;
    const b=canvas.getBoundingClientRect();
    if (e.clientX < b.left+b.width*.42) return;
    lookId=e.pointerId; lastLookX=e.clientX; lastLookY=e.clientY; capture(canvas,e); e.preventDefault();
  });
  canvas.addEventListener('pointermove',e=>{
    if (e.pointerId!==lookId || !ready()) return;
    actions.look(e.clientX-lastLookX,e.clientY-lastLookY);
    lastLookX=e.clientX; lastLookY=e.clientY;
  });
  jumpButton.addEventListener('pointerdown',e=>{
    if (!ready() || !isTouch(e) || jumpId!==null) return;
    jumpId=e.pointerId; capture(jumpButton,e); actions.jump(); e.preventDefault();
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    joystick.addEventListener(event,finishMove);
    canvas.addEventListener(event,e=>{if(e.pointerId===lookId)lookId=null;});
    jumpButton.addEventListener(event,e=>{if(e.pointerId===jumpId)jumpId=null;});
  }
  jumpButton.addEventListener('click',e=>{if(ready() && e.detail===0) actions.jump();});
  sneakButton.addEventListener('click',()=>{if(ready())setSneak(!sneak);});
  menu.addEventListener('click',()=>{if(ready())actions.pause();});
  breakButton.addEventListener('pointerdown',e=>{
    if(!ready()||!isTouch(e)||breakId!==null)return;
    breakId=e.pointerId;capture(breakButton,e);actions.startBreak();e.preventDefault();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])breakButton.addEventListener(name,e=>{
    if(e.pointerId!==breakId)return;
    breakId=null;actions.endBreak();
  });
  breakButton.addEventListener('click',e=>{if(ready()&&e.detail===0)actions.keyboardBreak();});
  dodge?.addEventListener('click',()=>{if(ready())actions.dodge?.();});
  lock?.addEventListener('click',()=>{if(ready())actions.lock?.();});
  quickStack?.addEventListener('click',()=>{if(ready())actions.quickStack?.();});
  dropButton?.addEventListener('pointerdown',e=>{
    if(!ready()||!isTouch(e)||throwId!==null)return;
    throwId=e.pointerId;capture(dropButton,e);actions.startThrow?.();e.preventDefault();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])dropButton?.addEventListener(type,e=>{
    if(throwId!==e.pointerId)return;
    throwId=null;
    if(type==='pointerup'&&ready())actions.finishThrow?.();else actions.cancelThrow?.();
  });
  dropButton?.addEventListener('click',e=>{if(ready()&&e.detail===0)actions.drop();});
  for (const name of ['place','inventory','view','offhand']) {
    const button=controls.querySelector('[data-touch="'+name+'"]');
    if (name==='place') {
      button.addEventListener('pointerdown',e=>{
        if (!ready() || !isTouch(e)) return;
        e.preventDefault();
        if(actions.interact?.())return;
        if(actions.startUse?.()){
          button.__usePointer=e.pointerId;button.setPointerCapture(e.pointerId);
        }else actions[name]();
      });
      for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{
        if(button.__usePointer!==e.pointerId)return;
        button.__usePointer=null;
        if(event==='pointerup'&&ready())actions.finishUse?.();else actions.cancelUse?.();
      });
      button.addEventListener('click',e=>{
        if (ready() && (e.detail===0 || !isTouch(e))&&!actions.interact?.()) actions[name]();
      });
    } else {
      button.addEventListener('click',()=>{if(ready())actions[name]();});
    }
  }
  function detect(e) {
    if (e.pointerType!=='touch' || enabled) return;
    enabled=true;document.body.classList.add('touch-mode');
    window.removeEventListener('pointerdown',detect,true);
    if (document.pointerLockElement===canvas) document.exitPointerLock();
    sync();
  }
  if (!enabled) window.addEventListener('pointerdown',detect,true);
  landscape.addEventListener('change',()=>{reset();sync();});
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  return { axis, sync, reset, get sneaking(){return enabled&&sneak;}, get enabled(){return enabled;}, get canPlay(){return true;}, get portrait(){return enabled&&!landscape.matches;}, get jumpHeld(){return jumpId!==null;} };
}