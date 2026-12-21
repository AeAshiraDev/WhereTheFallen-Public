import {bindingPrimary} from './key-bindings.js?v=shift1';
const MOVE_ACTIONS=['KeyW','KeyA','KeyS','KeyD'];
export function createGameKeyboard({doc,root,keyboard,bindings,onChange=()=>{}}){
  let active=false,pending=false,requested=false,sequence=0;
  const supported=Boolean(doc.fullscreenEnabled&&root.requestFullscreen&&typeof keyboard?.lock==='function');
  const isFull=()=>doc.fullscreenElement===root;
  const locked=()=>active&&isFull();
  function release(){
    sequence++;
    if(active||requested){
      try{keyboard?.unlock?.();}catch{}
    }
    active=requested=false;
    onChange();
  }
  function sync(){
    if(!isFull())release();
    else onChange();
  }
  async function leave(){
    release();
    if(isFull())try{await doc.exitFullscreen();}catch{}
  }
  async function toggle(){
    if(!supported)return 'unsupported';
    if(pending)return 'pending';
    if(locked()){await leave();return 'exit';}
    const launch=++sequence;
    pending=true;
    onChange();
    try{
      if(!isFull())await root.requestFullscreen();
      if(launch!==sequence||!isFull())return 'fallback';
      const keys=[...new Set(MOVE_ACTIONS.map(action=>bindingPrimary(bindings()[action])||action))];
      // Capture only the four configured movement keys, never Escape.
      requested=true;await keyboard.lock(keys);
      if(launch!==sequence||!isFull()){
        try{keyboard.unlock();}catch{}
        return 'fallback';
      }
      active=true;
      return 'locked';
    }catch{
      if(launch===sequence)release();
      return 'fallback';
    }finally{
      pending=false;
      onChange();
    }
  }
  return {get locked(){return locked();},get pending(){return pending;},supported,sync,toggle,release,leave};
}
