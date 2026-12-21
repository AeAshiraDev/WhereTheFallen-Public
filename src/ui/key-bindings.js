// Keyboard gestures use physical KeyboardEvent.code and canonical modifier order.
const pairs=[['Control','ctrlKey','ControlLeft','Ctrl'],['Alt','altKey','AltLeft','Alt'],['Shift','shiftKey','ShiftLeft','Shift']];
const alias={ShiftRight:'ShiftLeft',ControlRight:'ControlLeft',AltRight:'AltLeft'};
export const bindingCode=code=>alias[code]??code;
export const usesCtrl=event=>event?.ctrlKey===true||bindingCode(event?.code)==='ControlLeft';
const assignable=/^(?:Key[A-Z]|Digit[0-9]|Numpad(?:[0-9]|Add|Subtract|Multiply|Divide|Decimal|Enter)|Arrow(?:Up|Down|Left|Right)|Space|ControlLeft|AltLeft|ShiftLeft|F(?:[1-9]|1[0-2])|Bracket(?:Left|Right)|Comma|Period|Slash|Semicolon|Quote|Backslash|Minus|Equal|Backquote|Backspace|Enter|Delete|Insert|Home|End|PageUp|PageDown)$/;
const move=new Set(['KeyW','KeyA','KeyS','KeyD','KeyC','Space']);
export const isModifierKey=code=>pairs.some(([, ,base])=>bindingCode(code)===base);
export function normalizeBinding(value){
 if(typeof value!=='string')return null;
 const bits=value.split('+'),key=bindingCode(bits.pop());
 if(key==='ControlLeft'||bits.includes('Ctrl')||!assignable.test(key)||bits.some(b=>!pairs.some(([, , , label])=>b===label))||new Set(bits).size!==bits.length)return null;
 if(pairs.some(([, ,base,label])=>base===key&&bits.includes(label)))return null;
 return [...pairs.filter(([, , , label])=>bits.includes(label)).map(([, , , label])=>label),key].join('+');
}
export function bindingFromEvent(event){
 const key=bindingCode(event?.code);
 if(usesCtrl(event)||event?.metaKey||event?.isComposing||event?.keyCode===229||event?.getModifierState?.('AltGraph')||!assignable.test(key))return null;
 return [...pairs.filter(([,flag,base])=>key!==base&&event[flag]).map(([, , ,label])=>label),key].join('+');
}
export function bindingReleased(binding,event){
 if(typeof binding!=='string')return false;
 const parts=binding.split('+'),key=bindingCode(event?.code);
 return parts.pop()===key||pairs.some(([, ,base,label])=>base===key&&parts.includes(label));
}
export const bindingPrimary=binding=>binding?.split('+').at(-1);

export const CONTROLS=[
 ['KeyW','Forward'],['KeyS','Back'],['KeyA','Left'],['KeyD','Right'],['Space','Jump / fly'],['ShiftLeft','Toggle sprint','KeyC'],['KeyC','Sneak','ShiftLeft'],
 ['KeyE','Inventory'],['KeyF','Swap hands'],['KeyQ','Throw item'],['throwStack','Throw whole stack','Shift+KeyQ'],['KeyR','Quick stack to chest'],['F5','Change view'],
 ['KeyO','Orbit facing'],['KeyZ','Orbit close-up'],['KeyH','Toggle empty hand'],['KeyL','Sun lighting'],['F1','Show / hide HUD'],['F3','Diagnostics'],['F7','Debug flight'],['F8','Avatar'],
 ['KeyK','Skills'],['KeyM','World map'],['mapLayout','World map display options','Shift+KeyM'],
 ['KeyT','Chat'],['Slash','Commands'],['KeyG','Waypoint'],['partyBeacon','Party beacon','Shift+KeyG'],['animationMenu','CPM animations','Alt+KeyG'],['voicePushToTalk','Push to talk','KeyV'],
 ...Array.from({length:9},(_,i)=>['Digit'+(i+1),'Hotbar '+(i+1)]),
 ['helmFreeLook','Helm free look / zoom modifier','AltLeft','Helm'],['helmLeave','Leave helm','KeyX','Helm'],
 ['helmTrim','Reset helm trim','KeyR','Helm'],['helmStrafeLeft','Helm strafe left','KeyQ','Helm'],['helmStrafeRight','Helm strafe right','KeyE','Helm'],
 ['rigMode','Selection mode','KeyR','Vehicle selection'],['rigSource','Selection point source','KeyV','Vehicle selection'],['rigClear','Clear selection','Backspace','Vehicle selection'],['rigSave','Confirm selection','Enter','Vehicle selection'],['rigCancel','Cancel selection (also Esc)','F7','Vehicle selection'],
 ['wheelRotate','Rotate wheel preview','KeyR','Wheel setup'],['wheelRotateReverse','Rotate wheel preview backwards','Shift+KeyR','Wheel setup'],
 ['actionDodge','Action FPS: Dodge','KeyX'],['actionLock','Action FPS: Lock target','KeyB'],
 ['quickMenu','Quick Menu','Backquote'],
 ['packLock','Inventory slot-lock modifier','AltLeft','Inventory modifier'],
];
export const DEFAULT_BINDINGS=Object.fromEntries(CONTROLS.map(([action,,value=action])=>[action,value]));
export const LEGACY_COUNT=13; // before the contextual and formerly fixed controls (Quick stack included)
const fallbacks=['KeyY','KeyP','KeyB','KeyN','KeyK','BracketRight','Comma','Period','Semicolon','Minus','Equal','KeyU','KeyI','KeyJ','KeyC','KeyX'];
const base=CONTROLS.filter(([,, ,scope])=>!scope);
const allScopes=[...new Set(CONTROLS.map(row=>row[3]))];
export function normalizeBindings(input,revision){
 const result={...DEFAULT_BINDINGS};
 if(!input||typeof input!=='object')return result;
 if(revision!==4){
  input={...input};
  const oldSneak=bindingCode(input.KeyC);
  if(bindingCode(input.ShiftLeft)==='ShiftLeft'&&(oldSneak==null||oldSneak==='ControlLeft'||(revision!==2&&revision!==3&&oldSneak==='KeyC')))delete input.ShiftLeft;
  if(oldSneak==='ControlLeft'||(revision!==2&&revision!==3&&oldSneak==='KeyC'))delete input.KeyC;
 }
 // Custom bindings take priority over defaults added by a later build.
 for(const scope of allScopes){
  const rows=CONTROLS.filter(row=>row[3]===scope), used=new Set();
  for(const [id] of rows){
   const key=normalizeBinding(input[id]);
   if(key&&!used.has(key)){result[id]=key;used.add(key);}
   else result[id]=null;
  }
  for(const [id] of rows)if(!result[id]){
   const key=[DEFAULT_BINDINGS[id],...fallbacks,...Array.from({length:26},(_,i)=>'Alt+Shift+Key'+String.fromCharCode(65+i))].find(x=>!used.has(x));
   result[id]=key;used.add(key);
  }
 }
 return result;
}
export function resolveKeyboard(bindings,eventOrCode){
 const str=typeof eventOrCode==='string', ev=str?{code:eventOrCode}:eventOrCode, key=bindingFromEvent(ev);
 if(usesCtrl(ev))return null;
 const raw=ev?.code,primary=bindingCode(raw);
 if(!key)return raw==='Escape'||raw==='Tab'||raw==='Enter'||raw==='NumpadEnter'?raw:null;
 for(const [id] of base)if(bindings[id]===key)return id;
 // Movement must still work while holding sneak/sprint or an independent modifier.
 // An exact combo always wins over this fallback.
 if(key!==primary&&!ev.metaKey)for(const [id] of base)if(move.has(id)&&bindings[id]===primary)return id;
 return DEFAULT_BINDINGS[raw]||base.some(([id])=>DEFAULT_BINDINGS[id]===primary)?null:raw;
}

