import { FINISH_SECONDS, FORGE_SLOTS, forgeCanSmelt, forgeActiveLane, forgeFuelSeconds, forgeYield } from '../survival/survival-furnace.js?v=fieldtools1';
import { bindStationSlots } from './station-slots.js?v=inventory-mini1';
export function bindFurnaceMenu(panel,{furnaces,bank=()=>furnaces,bag,station,drawIcon,makeIcon,describeItem,toolLife=()=>0,onDrop,parallel=()=>false,utility=()=>false}){
  const slots=new Map(), meter=panel.querySelector('#forge-burn'), info=panel.querySelector('.forge-status'),hint=panel.querySelector('.forge-hint');
  const lanes=[], progress=panel.querySelector('#forge-progress');
  progress.max=FINISH_SECONDS;
  const collect=document.createElement('button');collect.type='button';collect.className='sv-control';
  collect.dataset.forgeCollect='';collect.textContent='Take all';collect.hidden=true;
  hint.before(collect);
  collect.onclick=()=>{
    const id=station();if(!id||!utility('forge_collect'))return;
    const n=bank().takeAll(id,bag());
    text(hint,n?'Collected '+n+' items':'No room in your pack.');paint();
  };
  let visibleItems=new Map();
  function slot(parent,key,label){
    const node=document.createElement('button');node.type='button';node.className='sv-slot forge-slot';node.dataset.forgeSlot=key;
    slots.set(key,{node,label,signature:null});
    (typeof parent==='string'?panel.querySelector(parent):parent).append(node);
  }
  for(let i=0;i<FORGE_SLOTS;i++){
    const row=document.createElement('div');row.className='forge-lane';
    slot(row,'in:'+i,'Input '+(i+1));
    panel.querySelector('#forge-inputs').append(row);
    slot('#forge-outputs','out:'+i,'Output '+(i+1));lanes.push(row);
  }
  slot('#forge-fuel-slot','fuel','Fuel');
  for(let i=9;i<45;i++)slot('#forge-pack','bag:'+i,'Inventory '+(i-8));
  for(let i=0;i<9;i++)slot('#forge-bar','bag:'+i,'Hotbar '+(i+1));
  function text(node,value){if(node.textContent!==value)node.textContent=value;}
  function smeltHint(item){
    const result=forgeYield(item);
    if(!result)return '';
    if(!result.count)return item.count<result.cost?'Needs '+result.cost+' items per batch':'Too worn to recover material';
    return 'Smelts '+result.cost+' into '+result.count+' x '+describeItem(result.id);
  }
  function paint(){
    const id=station();if(!id)return;
    const s=bank().get(id);
    visibleItems=new Map();
    const blocked=[],active=forgeActiveLane(s),multi=parallel();
    progress.value=active<0?0:s.progress[active];
    for(let i=0;i<FORGE_SLOTS;i++){
      visibleItems.set('in:'+i,s.input[i]);
      visibleItems.set('out:'+i,s.out[i]);
      const blockedLane=!!s.input[i]&&!forgeCanSmelt(s,i);
      const lane=lanes[i];lane.classList.toggle('forge-blocked',blockedLane);
      lane.classList.toggle('forge-active',s.burn>0&&(i===active||multi&&forgeCanSmelt(s,i)));
      lane.title=blockedLane?(forgeYield(s.input[i])?.count?'Output is full or contains a different item':smeltHint(s.input[i])):'';
      if(blockedLane)blocked.push(i+1);
    }
    visibleItems.set('fuel',s.fuelSlot);
    bag().slots.forEach((item,i)=>visibleItems.set('bag:'+i,item));
    const burn=s.burn>0?'Flame: '+Math.ceil(s.burn)+' s remaining':s.input.some(Boolean)?'Waiting for fuel or room in the output':'Add material and fuel to start.';
    const estimate=utility('fuel_forecast')?' / Total fuel: '+Math.ceil(bank().fuelTime(id))+' s':'';
    text(info,burn+(multi?' / Triple Hearth':'')+(blocked.length?' / Blocked: '+blocked.join(', '):'')+(s.reserve?' / Old queue: '+s.reserve:'')+estimate);
    collect.hidden=!utility('forge_collect');collect.disabled=!s.out.some(Boolean);
    meter.max=s.burnMax||1;meter.value=s.burn;
    panel.style.setProperty('--fuel-level',((s.burnMax?s.burn/s.burnMax:0)*100).toFixed(1)+'%');
    panel.classList.toggle('forge-burning',s.burn>0);
    for(const [key,entry] of slots){
      const item=visibleItems.get(key);
      entry.node.dataset.packLocked=String(key.startsWith('bag:')&&bag().isLocked(Number(key.slice(4))));

      const sig=item?item.id+'/'+item.count+'/'+(item.wear??0):'';
      if(sig===entry.signature)continue;
      entry.signature=sig;entry.node.dataset.svFilled=String(!!item);entry.node.replaceChildren();
      const seconds=forgeFuelSeconds(item?.id);
      const detail=item?describeItem(item.id)+' x '+item.count:'Empty';
      const suffix=key.startsWith('out:')?'':[
        seconds&&(key.startsWith('bag:')||key==='fuel')?seconds+' s per fuel item':'',
        key!=='fuel'?smeltHint(item):'',
      ].filter(Boolean).join(' / ');
      entry.node.title=entry.label+': '+detail+(suffix?' / '+suffix:'');
      entry.node.setAttribute('aria-label',entry.node.title);
      if(item){
        const icon=makeIcon?.(item.id)??document.createElement('canvas');
        if(!makeIcon){icon.width=icon.height=16;drawIcon(icon,item.id);}
        const count=document.createElement('span');count.className='sv-count';count.textContent=item.count;
        entry.node.append(icon,count);
        const life=toolLife(item.id);if(life&&item.wear){const bar=document.createElement('i');bar.className='tool-condition sv-condition';bar.style.setProperty('--condition',(100*(life-item.wear)/life)+'%');entry.node.append(bar);}
      }
    }
  }
  function canDrop(from,to){
    const id=station();
    return !!id&&bank().canMove(id,bag(),from,to);
  }
  function move(from,to,portion){
    const id=station(),item=visibleItems.get(from);if(!id||!item)return false;
    const n=canDrop(from,to)?bank().move(id,bag(),from,to,portion):0;
    text(hint,n?'':'Cannot move that stack into this slot.');
    paint();return !!n;
  }
  const drag=bindStationSlots(panel,{
    selector:'[data-forge-slot]',keyOf:b=>b.dataset.forgeSlot,canStart:key=>!!station()&&!!visibleItems.get(key),canDrop,move,
    throwOut:onDrop?(from,portion)=>{
      if(from.startsWith('bag:')&&bag().isLocked(Number(from.slice(4)))){text(hint,'Locked slot. Unlock it before dropping items.');return;}
      const id=station();if(id&&bank().dropStack(id,bag(),from,portion,onDrop))text(hint,'');
      paint();
    }:null,
    mouse:{
      quickGroup:key=>key.startsWith('bag:')?(Number(key.slice(4))<9?'hotbar':'pack'):key==='held'?null:'furnace',
      stack:key=>slots.get(key)?.node.dataset.packLocked!=='true'?visibleItems.get(key):null,
      held:()=>bag().held,eligible:key=>!!station()&&slots.get(key)?.node.dataset.packLocked!=='true'&&(!visibleItems.get(key)||visibleItems.get(key).id===bag().held?.id)&&canDrop('held',key),
      pick(key,half){const id=station();if(!id||slots.get(key)?.node.dataset.packLocked==='true')return false;const n=bank().move(id,bag(),key,'held',half?'half':false);paint();return !!n;},
      put(key,one){const id=station();if(!id||slots.get(key)?.node.dataset.packLocked==='true')return false;const n=bank().move(id,bag(),'held',key,one);paint();return !!n;},
      spread(keys,one){const id=station();if(id)bank().spreadHeld(id,bag(),keys,one);paint();},
      drop(one){bag().dropSlotStack({kind:'held',index:0},one,onDrop);paint();},drawIcon,makeIcon,describe:describeItem,
    },
    quick(from){
      const id=station(),item=visibleItems.get(from);if(!id||!item)return;
      const n=bank().quickMove(id,bag(),from);
      text(hint,n?'':'No room in the matching slot.');
      paint();
    },
  });
  return {paint,reset(){drag.reset();text(hint,'');}};
}
