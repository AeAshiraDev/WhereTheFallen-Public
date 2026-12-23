import {PLANK_IDS} from './wood-families.js?v=1';
import {meltRecovery,meltMaterial} from "./material-recovery.js?v=kit1";
import {STACK_LIMIT,stackLimit,validItemStack} from './item-stack.js?v=kit1';
import {BIOME_DECOR} from '../world/biome-decor.js?v=woodland1';
import {BIOME_MATERIALS} from '../world/biome-materials.js?v=woodland1';
export const FORGE_KEY='wildgrid-survival-furnaces-v1';
export const FINISH_SECONDS=5, FORGE_SLOTS=3;
const MAX_STATIONS=4096, MAX_BURN=325, MAX_RESERVE=9*STACK_LIMIT+1;
const biomeMaterials=Object.values(BIOME_MATERIALS);
const logs=['oak_log','poplar_log','pine_log',...biomeMaterials.filter(b=>b.material==='wood'&&b.id.endsWith('_log')).map(b=>b.id)];
const leaves=['oak_leaves','pine_leaves','red_leaves','orange_leaves','yellow_leaves',...biomeMaterials.filter(b=>b.material==='foliage').map(b=>b.id)];
const plants=Object.values(BIOME_DECOR).filter(b=>b.plant&&!b.rock).map(b=>b.id);
const FUELS=new Map([
  ['coal',40],['charcoal',40],...PLANK_IDS.filter(id=>id!=='crimson_planks'&&id!=='warped_planks').map(id=>[id,10]),['stick',5],
  ...logs.map(id=>[id,10]),
  ...[...leaves,...plants,'moss_block','mushroom_stem','mushroom_cap','berry_seed'].map(id=>[id,2.5]),
  ['bamboo',5],['dead_shrub',5],
]);
const RECIPES=new Map([
  ['sand','glass_block'],['stone_brick','cracked_stone_brick'],['clay_ball','brick'],['clay','terra_cotta'],['raw_iron','iron_ingot'],['iron_ore','iron_ingot'],['coal_ore','coal'],['cobble','stone'],
  ...logs.map(id=>[id,'charcoal']),
]);
export const forgeRecipeProducts=Object.freeze([...new Set(RECIPES.values())]);
export const forgeInputsFor=id=>[...RECIPES].filter(([,output])=>output===id).map(([input])=>input);
const OUTPUT_IDS=new Set([...RECIPES.values(),"iron_ingot"]);
const validKey=k=>typeof k==='string'&&/^-?\d+,-?\d+,-?\d+$/.test(k)&&k.split(',').every(s=>Math.abs(Number(s))<=1e6);
const uint=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const time=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
const stack=(s,accept)=>s===null||validItemStack(s,accept);
const copy=s=>s?{...s}:null;
const triple=(v,fn)=>Array.isArray(v)&&v.length===FORGE_SLOTS&&v.every(fn);
export const forgeFuelAccepts=id=>FUELS.has(id);
export const forgeFuelSeconds=id=>FUELS.get(id)??0;
export const forgeResult=id=>RECIPES.get(id)??meltMaterial(id);
export const forgeYield=item=>!item?null:RECIPES.has(item.id)?{id:RECIPES.get(item.id),cost:1,count:1}:meltRecovery(item);
const legalInput=id=>!!forgeResult(id);
function validStation(s){
  if(!s||typeof s!=='object')return false;
  if(s.version===2)return time(s.burn,MAX_BURN)&&time(s.burnMax,MAX_BURN)&&s.burn<=s.burnMax
    &&triple(s.input,v=>stack(v,legalInput))&&triple(s.out,v=>stack(v,OUTPUT_IDS.has.bind(OUTPUT_IDS)))
    &&triple(s.progress,v=>time(v,FINISH_SECONDS)&&v<FINISH_SECONDS)
    &&uint(s.reserve,MAX_RESERVE)&&stack(s.fuelSlot,forgeFuelAccepts)&&(s.burnSource===undefined||forgeFuelAccepts(s.burnSource));
  return s.version===undefined&&uint(s.fuel,64)&&uint(s.out,STACK_LIMIT)&&time(s.left,FINISH_SECONDS)
    &&!(s.out===STACK_LIMIT&&s.left>0)
    &&(s.input===undefined||Array.isArray(s.input)&&s.input.length===9&&s.input.every(n=>uint(n,STACK_LIMIT)))
    &&(s.fuelSlot==null||stack(s.fuelSlot,forgeFuelAccepts));
}
export function validFurnaces(value){
  return Array.isArray(value)&&value.length<=MAX_STATIONS
    &&value.every(x=>Array.isArray(x)&&x.length===2&&validKey(x[0])&&validStation(x[1]))
    &&new Set(value.map(([k])=>k)).size===value.length;
}
const blank=()=>({version:2,burn:0,burnMax:0,input:[null,null,null],out:[null,null,null],progress:[0,0,0],reserve:0,fuelSlot:null});
const filled=s=>s.burn>0||s.input.some(Boolean)||s.out.some(Boolean)||s.reserve>0||!!s.fuelSlot;
const clone=s=>({...s,input:s.input.map(copy),out:s.out.map(copy),progress:s.progress.slice(),fuelSlot:copy(s.fuelSlot)});
function refill(s){
  if(!s.reserve)return;
  for(let i=0;i<FORGE_SLOTS&&s.reserve;i++){
    const old=s.input[i];
    if(old&&old.id!=='raw_iron')continue;
    const count=Math.min(s.reserve,STACK_LIMIT-(old?.count??0));
    if(count){s.input[i]={id:'raw_iron',count:(old?.count??0)+count};s.reserve-=count;}
  }
}
function migrate(old){
  if(old.version===2)return clone(old);
  const s=blank();
  s.burn=s.burnMax=old.fuel*FINISH_SECONDS+old.left;
  if(s.burn>MAX_BURN)s.burn=s.burnMax=MAX_BURN;
  s.reserve=(old.input??[]).reduce((a,b)=>a+b,0)+(old.left>0?1:0);
  s.out[0]=old.out?{id:'iron_ingot',count:old.out}:null;
  s.fuelSlot=copy(old.fuelSlot);
  refill(s);
  if(old.left>0)s.progress[0]=FINISH_SECONDS-old.left;
  return s;
}
export function forgeCanSmelt(s,i){
  const result=forgeYield(s.input[i]), out=s.out[i];
  return !!result?.count&&(!out||out.id===result.id&&out.count+result.count<=stackLimit(result.id));
}
export function forgeActiveLane(s){
  const current=s.progress.findIndex((value,i)=>value>0&&forgeCanSmelt(s,i));
  return current>=0?current:s.input.findLastIndex((_,i)=>forgeCanSmelt(s,i));
}
const fuelFactor=(p,id)=>(1+(p.fuel?.35:0)+(p.fuelBonus??0))*(p.kindling&&id!=='coal'&&id!=='charcoal'?1.25:1);
function ignite(s,factor=1){
  if(s.burn>0||!s.fuelSlot||!s.input.some((_,i)=>forgeCanSmelt(s,i)))return false;
  s.burnSource=s.fuelSlot.id;
  s.burn=s.burnMax=FUELS.get(s.fuelSlot.id)*factor;
  if(--s.fuelSlot.count===0)s.fuelSlot=null;
  return true;
}
const ticking=s=>s.burn>0||s.progress.some(Boolean)||!!s.fuelSlot&&s.input.some((_,i)=>forgeCanSmelt(s,i));
const eps=1e-9;
function advance(s,dt,perks,produce){
  let changed=false;
  const fuel=()=>fuelFactor(perks,s.fuelSlot?.id);
  const speed=i=>{const id=s.input[i]?.id;return (perks.hot?1.25:1)*(1+(RECIPES.has(id)?(perks.speedBonus??0):0)+(id==='sand'?(perks.glassBonus??0):0))*(perks.char&&logs.includes(id)?1.20:1)*(perks.stone&&id==='cobble'?1.25:1)*(perks.metal&&(id==='iron_ore'||id==='raw_iron')?1.20:1);};
  while(dt>eps){
    if(ignite(s,fuel()))changed=true;
    const first=forgeActiveLane(s);
    const lanes=perks.parallel?[2,1,0].filter(i=>forgeCanSmelt(s,i)):first<0?[]:[first];
    if(s.burn<=eps){
      s.burn=0;
      for(let i=0;i<FORGE_SLOTS;i++)s.progress[i]=lanes.includes(i)?Math.max(0,s.progress[i]-dt*2):0;
      break;
    }
    let elapsed=Math.min(dt,s.burn);
    for(const i of lanes)elapsed=Math.min(elapsed,(FINISH_SECONDS-s.progress[i])/speed(i));
    dt-=elapsed;s.burn=Math.max(0,s.burn-elapsed);
    if(s.burn<eps){s.burn=0;changed=true;}
    for(let i=0;i<FORGE_SLOTS;i++)if(!lanes.includes(i))s.progress[i]=0;
    for(const i of lanes){
      s.progress[i]+=elapsed*speed(i);
      if(s.progress[i]+eps<FINISH_SECONDS)continue;
      const input=s.input[i].id,{id,count,cost}=forgeYield(s.input[i]),old=s.out[i]?.count??0;
      const ore=input==='raw_iron'||input==='iron_ore'||input==='coal_ore';
      const bonus=ore&&old+count<stackLimit(id)&&Math.random()<((perks.yield?.18:0)+(perks.rich?.10:0)+(perks.oreBonus??0))?1:0;
      s.out[i]={id,count:old+count+bonus};
      if((s.input[i].count-=cost)===0)s.input[i]=null;
      s.progress[i]=0;changed=true;
      if(RECIPES.has(input))produce((ore?6:2)*(perks.xp?1.35:1));
    }
    refill(s);
    if(s.burn===0&&ignite(s,fuel()))changed=true;
  }
  return changed;
}
function ref(key){
  if(key==='held')return {kind:'held',i:0};
  if(key==='fuel')return {kind:'fuelSlot'};
  const found=/^(in|out|bag):(\d+)$/.exec(key);
  if(!found)return null;
  const kind=found[1],i=Number(found[2]);
  return i<(kind==='bag'?45:FORGE_SLOTS)?{kind,i}:null;
}
const portionOf=(p,n)=>p==='half'?Math.ceil(n/2):p?1:n;
export function makeFurnaces(storage,{skills=()=>({}),produced=()=>{}}={}){
  let stations=new Map(),active=new Set(),elapsed=0,revision=0;
  const get=id=>stations.get(id)??blank();
  function save(){
    try{storage.setItem(FORGE_KEY,JSON.stringify([...stations].filter(([,s])=>filled(s))));}
    catch{return false;}
    elapsed=0;return true;
  }
  function load(){
    stations=new Map();active=new Set();elapsed=0;revision++;
    try{
      const value=JSON.parse(storage.getItem(FORGE_KEY));if(!validFurnaces(value))return;
      for(const [id,v] of value){
        const s=migrate(v);if(!filled(s))continue;
        stations.set(id,s);if(ticking(s))active.add(id);
      }
    }catch{}
  }
  function remove(id){if(!stations.delete(id))return;active.delete(id);revision++;save();}
  function takeBrokenStation(id){
    const old=stations.get(id);
    if(!old)return [];
    const items=[...old.input,...old.out,old.fuelSlot,...(old.reserve?[{id:'raw_iron',count:old.reserve}]:[])].filter(Boolean);
    stations.delete(id);
    const wasActive=active.delete(id);
    if(!save()){stations.set(id,old);if(wasActive)active.add(id);return null;}
    revision++;return items;
  }
  function reset(){stations.clear();active.clear();revision++;save();}
  function relocateStations(pairs){
    if(pairs.some(([a,b])=>!validKey(a)||!validKey(b)||a!==b&&stations.has(b)))return false;
    const old=new Map(stations),priorActive=new Set(active);
    for(const [a,b] of pairs)if(a!==b&&stations.has(a)){
      stations.set(b,stations.get(a));stations.delete(a);
      if(active.delete(a))active.add(b);
    }
    if(save()){revision++;return true;}
    stations=old;active=priorActive;return false;
  }
  function step(dt){
    if(!Number.isFinite(dt)||dt<=0||!active.size)return;
    dt=Math.min(dt,3600);
    elapsed+=dt;let changed=false;const perks=skills();
    for(const id of active){
      const s=stations.get(id);
      changed=advance(s,dt,perks,produced)||changed;
      if(!ticking(s))active.delete(id);
      if(!filled(s)){stations.delete(id);changed=true;}
    }
    if(changed)revision++;
    if(changed||elapsed>=2)save();
  }
  function commit(id,s){
    const old=stations.get(id);
    if(filled(s))stations.set(id,s);else stations.delete(id);
    if(!save()){if(old)stations.set(id,old);else stations.delete(id);return false;}
    if(ticking(s))active.add(id);else active.delete(id);
    revision++;return true;
  }
  function plan(id,bag,from,to,portion){
    if(!validKey(id)||from===to)return null;
    const a=ref(from),b=ref(to);
    if(!a||!b||a.kind===b.kind&&a.i===b.i||b.kind==='out')return null;
    const s=get(id),read=r=>r.kind==='held'?bag.held:r.kind==='bag'?bag.slots[r.i]:r.kind==='fuelSlot'?s.fuelSlot:s[r.kind==='in'?'input':'out'][r.i];
    const accepts=(r,item)=>r.kind==='bag'||r.kind==='held'||!item||r.kind==='fuelSlot'&&forgeFuelAccepts(item.id)||r.kind==='in'&&legalInput(item.id);
    const left=read(a),right=read(b);
    if(!left||!accepts(b,left))return null;
    const requested=portionOf(portion,left.count);
    if(['bag','held'].includes(a.kind)&&['bag','held'].includes(b.kind))return {a,b,n:requested,pack:true};
    if(!stations.has(id)&&stations.size>=MAX_STATIONS)return null;
    if(right&&(right.id!==left.id||stackLimit(left.id)===1)){
      if(portion||a.kind==='out'||!accepts(a,right))return null;
      return {a,b,n:left.count,left:{...right},right:{...left}};
    }
    const n=Math.min(requested,stackLimit(left.id)-(right?.count??0));
    return n?{a,b,n,left:n===left.count?null:{...left,count:left.count-n},right:{...left,count:(right?.count??0)+n}}:null;
  }
  function move(id,bag,from,to,portion=false){
    const p=plan(id,bag,from,to,portion);if(!p)return 0;
    const invRef=r=>({kind:r.kind==='held'?'held':'pack',index:r.i});
    if(p.pack)return bag.moveStack(invRef(p.a),invRef(p.b),portion)?p.n:0;
    const s=clone(get(id));
    let bagIndex=null,bagItem=null,heldChanged=false,nextHeld=null;
    function write(r,value){
      if(r.kind==='held'){heldChanged=true;nextHeld=value;}
      else if(r.kind==='bag'){bagIndex=r.i;bagItem=value;}
      else if(r.kind==='fuelSlot')s.fuelSlot=value;
      else if(r.kind==='out')s.out[r.i]=value;
      else{
        if(s.input[r.i]?.id!==value?.id||s.input[r.i]?.wear!==value?.wear||!forgeYield(value)?.count)s.progress[r.i]=0;
        s.input[r.i]=value;
      }
    }
    write(p.a,p.left);write(p.b,p.right);
    refill(s);ignite(s,fuelFactor(skills(),s.fuelSlot?.id));
    if(heldChanged)return bag.stationCursorExchange(bag.slots.slice(),nextHeld,()=>commit(id,s))?p.n:0;
    return (bagIndex===null?commit(id,s):bag.stationExchange(bagIndex,bagItem,()=>commit(id,s)))?p.n:0;
  }
  function spreadHeld(id,bag,keys,one=false){
    const held=bag.held;if(!held||!validKey(id))return false;
    const s=clone(get(id)),pack=bag.slots.slice();
    const numbers=[],seen=new Set();
    for(const key of keys){
      if(seen.has(key))continue;seen.add(key);
      const r=ref(key);if(!r||r.kind==='out'||r.kind==='held')continue;
      if(r.kind==='bag'&&bag.isLocked(r.i)||r.kind==='in'&&!legalInput(held.id)||r.kind==='fuelSlot'&&!forgeFuelAccepts(held.id))continue;
      const old=r.kind==='bag'?pack[r.i]:r.kind==='in'?s.input[r.i]:s.fuelSlot;
      if(old&&(old.id!==held.id||old.count>=stackLimit(held.id)))continue;
      numbers.push({r,old});
    }
    const share=one?1:Math.max(1,Math.floor(held.count/Math.max(1,numbers.length)));
    let left=held.count,changed=false;
    for(const {r,old} of numbers){
      const n=Math.min(left,share,stackLimit(held.id)-(old?.count??0));if(!n)continue;
      const item={...held,count:(old?.count??0)+n};left-=n;
      if(r.kind==='bag')pack[r.i]=item;
      else if(r.kind==='fuelSlot'){s.fuelSlot=item;changed=true;}
      else{s.input[r.i]=item;if(!old)s.progress[r.i]=0;changed=true;}
    }
    if(left===held.count||changed&&!stations.has(id)&&stations.size>=MAX_STATIONS)return false;
    if(changed){refill(s);ignite(s,fuelFactor(skills(),s.fuelSlot?.id));}
    return bag.stationCursorExchange(pack,left?{...held,count:left}:null,()=>!changed||commit(id,s));
  }
  function dropStack(id,bag,from,portion,emit){
    const r=ref(from);if(!r||!validKey(id)||typeof emit!=='function')return false;
    if(r.kind==='bag')return bag.dropSlotStack({kind:'pack',index:r.i},portion,emit);
    const s=clone(get(id));
    const item=r.kind==='fuelSlot'?s.fuelSlot:s[r.kind==='in'?'input':'out'][r.i];
    if(!item)return false;
    const count=portionOf(portion,item.count),dropped={...item,count};
    item.count-=count;
    if(!item.count){
      if(r.kind==='fuelSlot')s.fuelSlot=null;
      else if(r.kind==='out')s.out[r.i]=null;
      else{s.input[r.i]=null;s.progress[r.i]=0;}
    }else if(r.kind==='in'&&!forgeYield(item)?.count)s.progress[r.i]=0;
    refill(s);ignite(s,fuelFactor(skills(),s.fuelSlot?.id));
    return emit(dropped,()=>commit(id,s));
  }
  function quickMove(id,bag,from){
    if(!validKey(id))return 0;
    const refFrom=ref(from);if(!refFrom)return 0;
    const {kind,i}=refFrom;
    if(kind==='bag'){
      const item=bag.slots[i];if(!item||bag.isLocked?.(i))return 0;
      // Hotbar goes back to the player's pack, regardless of item type.
      if(i<9)return bag.quickPack(i);
      if(legalInput(item.id)){
        const s=get(id);
        // Keep matching materials together; prefer pairs that can produce this result.
        const ids=s.input.map((_,j)=>j);
        const placeable=j=>!s.input[j]||s.input[j].id===item.id;
        const result=forgeYield(item);
        const unblocked=j=>!s.out[j]||s.out[j].id===result.id&&s.out[j].count+Math.max(1,result.count)<=stackLimit(result.id);
        const candidates=ids.filter(placeable).sort((a,b)=>Number(unblocked(b))-Number(unblocked(a))||Number(!!s.input[b])-Number(!!s.input[a])||b-a);
        let moved=0;
        for(const j of candidates){if(!bag.slots[i])break;moved+=move(id,bag,from,'in:'+j);}
        return moved;
      }
      if(FUELS.has(item.id)){
        const fuelSlot=get(id).fuelSlot;
        return fuelSlot&&fuelSlot.id!==item.id?0:move(id,bag,from,'fuel');
      }
      return bag.quickPack(i);
    }
    const s=clone(get(id)),item=kind==='fuelSlot'?s.fuelSlot:s[kind==='in'?'input':'out'][i];
    if(!item)return 0;
    return bag.stationInsert(item,n=>{
      if((item.count-=n)===0){
        if(kind==='fuelSlot')s.fuelSlot=null;
        else if(kind==='out')s.out[i]=null;
        else{s.input[i]=null;s.progress[i]=0;}
      }else if(kind==='in'&&!forgeYield(item)?.count)s.progress[i]=0;
      refill(s);ignite(s,fuelFactor(skills(),s.fuelSlot?.id));return commit(id,s);
    });
  }
  const fuelTime=id=>{const s=get(id);return s.burn+(s.fuelSlot?.count??0)*forgeFuelSeconds(s.fuelSlot?.id)*fuelFactor(skills(),s.fuelSlot?.id);};
  const takeAll=(id,bag)=>[0,1,2].reduce((n,i)=>n+quickMove(id,bag,'out:'+i),0);
  // Read-only visual query: active burning stations, without cloning inventory.
  function* burningKeys(){for(const id of active)if(stations.get(id)?.burn>0)yield id;}
  function* burningSmokeRows(){
    for(const id of burningKeys()){const s=stations.get(id),lane=forgeActiveLane(s);yield [id,lane<0?null:s.input[lane]?.id??null,s.burnSource??null];}
  }
  function* burningDisplayRows(){
    for(const id of burningKeys()){
      const s=stations.get(id),lane=forgeActiveLane(s);
      const ids=s.input.map((item,i)=>item&&(i===lane||s.progress[i]>0)&&forgeCanSmelt(s,i)?item.id:null);
      if(ids.some(Boolean))yield [id,ids];
    }
  }
  // Stored inputs and finished outputs remain visible even after fuel runs out.
  function* displayRows(){for(const [id,s] of stations)if(s.input.some(Boolean)||s.out.some(Boolean))yield [id,[...s.input,...s.out].map(item=>item?{id:item.id,count:item.count}:null)];}
  return {load,save,reset,remove,takeBrokenStation,relocateStations,step,burningKeys,burningSmokeRows,burningDisplayRows,displayRows,move,spreadHeld,dropStack,quickMove,fuelTime,takeAll,canMove:(...args)=>!!plan(...args),get:id=>clone(get(id)),hasContents:id=>filled(get(id)),
    get revision(){return revision;}};
}

