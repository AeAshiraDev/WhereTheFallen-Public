import {CREATIVE_TABS} from './creative-categories.js?v=1';
import {createVirtualCatalog} from './virtual-catalog.js?v=2';
import {expansionGear} from '../art/catalog-expansion.js?v=1';
import {cutterRecipe,cutterInputs} from '../survival/stonecutter.js?v=1';
import {PLANK_IDS,isPlank} from '../survival/wood-families.js?v=1';
import {MASONRY_IDS,MASONRY_ITEMS} from '../survival/masonry.js?v=1';
import {isBuildingFixture} from '../survival/building-fixtures.js?v=1';
import {isDye,isStainedGlass} from '../survival/dye-colors.js?v=1';
import {buildingShape} from '../survival/building-shapes.js?v=3';
import {repairMaterial} from '../survival/tool-repair.js?v=1';
import {bindItemCursor,cursorShares} from './item-cursor.js?v=inventory-mini2';
import {outsideInventory} from '../survival/item-throw.js?v=1';
import {makeRecipeFavorites} from '../survival/recipe-favorites.js?v=1';
import {planRecipeInputs} from '../survival/recipe-plan-preview.js?v=1';
import {recipeStock} from '../survival/recipe-stock.js?v=1';
import {RECIPES} from '../survival/crafting-recipes.js?v=building1';
import {craftRecovery, meltRecovery, refinishMaterialCost} from '../survival/material-recovery.js?v=kit1';
export {RECIPES};
import {finishForMaterial,fixtureStyle} from '../survival/architecture.js?v=3';
import {toolLife} from '../survival/survival-mining.js?v=building1';
import {STACK_LIMIT, stackLimit as cap, validItemStack} from '../survival/item-stack.js?v=repair1';
import {ARMOR, armorItem, armorGuard, GUARD_STEPS} from '../survival/survival-armor.js?v=repair1';


const recipeGroups=new Map();
for(const recipe of RECIPES){
  if(!recipeGroups.has(recipe.id))recipeGroups.set(recipe.id,[]);
  recipeGroups.get(recipe.id).push(recipe);
}
const bookTabs=[['all','All'],['favorites','Favorites'],['building','Building'],['gear','Gear'],['materials','Materials'],['utility','Utility'],['farming','Farming']];
function recipeCategory(id){
  if(MASONRY_IDS.has(id)||isBuildingFixture(id)||buildingShape(id)||isStainedGlass(id)||id.startsWith('stained_pane_'))return 'building';
  if(isDye(id)||Object.hasOwn(MASONRY_ITEMS,id))return 'materials';
  if(id==='berry_seed'||id==='wooden_hoe')return 'farming';
  if(expansionGear(id)||armorItem(id)||toolLife(id)||id==='bucket')return 'gear';
  if(id==='stick'||isPlank(id))return 'materials';
  if(id==='glass_block'||id==='glass_pane'||id==='outpost_door'||id==='frostglass_window'||id==='sandstone'||id==='slate'||['door','window'].includes(fixtureStyle(id)?.kind))return 'building';
  return 'utility';
}
const fitsGrid=(recipe,size)=>recipe.rows.length<=size&&recipe.rows[0].length<=size;
const planks=PLANK_IDS;
const countOf=n=>Number.isSafeInteger(n) && n>0 ? n : 0;
const matches=(id,ingredient)=>ingredient==='plank' ? planks.includes(id) : id===ingredient;
const copy=s=>s && {...s};
function clean(s){
  if(!s||typeof s.id!=='string'||!s.id||!countOf(s.count))return null;
  const max=toolLife(s.id);
  const slot={id:s.id,count:Math.min(cap(s.id),s.count)};
  if(max&&Number.isInteger(s.wear)&&s.wear>0)slot.wear=Math.min(max,s.wear);
  return slot;
}

export function validLockedSlots(rows){return Array.isArray(rows)&&rows.length<=45&&new Set(rows).size===rows.length&&rows.every(i=>Number.isInteger(i)&&i>=0&&i<45);}
export function validArmorPayload(items){
  return Array.isArray(items)&&items.length===ARMOR.length&&ARMOR.every((piece,i)=>{
    const s=items[i];return s===null||(s&&s.id===piece.id&&s.count===1&&(!Object.hasOwn(s,'wear')||Number.isInteger(s.wear)&&s.wear>=0&&s.wear<=piece.life));
  });
}

export const CHEST_SLOTS=27;
const CHEST_LIMIT=4096;
const validChestId=id=>typeof id==='string'&&/^-?[0-9]+,-?[0-9]+,-?[0-9]+$/.test(id)
  &&id.split(',').every(n=>Math.abs(Number(n))<=1e6&&String(Number(n))===n);
const chestIds=id=>{const list=Array.isArray(id)?id:[id];return list.length>0&&list.length<=6&&list.every(validChestId)&&new Set(list).size===list.length?list:null;};
const emptyChest=()=>Array(CHEST_SLOTS).fill(null);
const validChestRow=row=>Array.isArray(row)&&row.length===2&&validChestId(row[0])
  &&Array.isArray(row[1])&&row[1].length===CHEST_SLOTS;
export function validChestPayload(value,isItem){
  if(!Array.isArray(value)||value.length>CHEST_LIMIT||!value.every(validChestRow))return false;
  if(new Set(value.map(row=>row[0])).size!==value.length)return false;
  return value.every(([,items])=>items.every(s=>s===null||validItemStack(s,isItem)));
}
const gridLen=size=>size===3 ? 9 : 4;
const hotbarIndices=Array.from({length:9},(_,i)=>i);
const packIndices=Array.from({length:36},(_,i)=>i+9);
function insertIndexed(list,indices,stack,count=stack.count){
  const view=indices.map(i=>list[i]);
  const left=insert(view,stack.id,count,stack.wear);
  indices.forEach((i,j)=>{list[i]=view[j];});
  return left;
}
function insert(slots,id,count,wear=0) {
  const limit=cap(id);
  for (const slot of slots) {
    if (!count) break;
    if (slot?.id!==id) continue;
    const amount=Math.min(count,limit-slot.count);
    slot.count+=amount;
    count-=amount;
  }
  for (let i=0;i<slots.length && count;i++) {
    if (slots[i]) continue;
    const amount=Math.min(count,limit);
    slots[i]=wear?{id,count:amount,wear}:{id,count:amount};
    count-=amount;
  }
  return count;
}
function refinishRecipe(grid){
  const occupied=grid.flatMap((slot,i)=>slot?[i]:[]);
  if(occupied.length!==2)return null;
  const source=occupied.find(i=>['door','lamp'].includes(fixtureStyle(grid[i].id)?.kind));if(source===undefined)return null;
  const material=occupied.find(i=>i!==source),slot=grid[source],stock=grid[material];
  const finish=finishForMaterial.get(stock.id)??(stock.id.endsWith('_log')?finishForMaterial.get(stock.id.replace(/_log$/,'_planks')):null);
  const id=finish?.[fixtureStyle(slot.id).kind];
  if(!id||id===slot.id||!validItemStack(slot)||!validItemStack(stock))return null;
  const materialCost=refinishMaterialCost(slot,id);
  if(stock.count<materialCost)return null;
  const indices=[source,material];
  return {recipe:{id,count:slot.count,refinish:true,...(materialCost!==1?{materialCost}:{})},indices,cost:[slot.count,materialCost]};
}
function useIngredients(grid,match,spare=-1){
  match.indices.forEach((slot,index)=>{
    if(slot===spare)return;
    const item=grid[slot],count=item.count-(match.cost?.[index]??1);
    grid[slot]=count>0?{...item,count}:null;
  });
}
export function findRecipe(grid,size) {
  if(!Array.isArray(grid)||grid.length!==size*size)return null;
  const refinish=refinishRecipe(grid);if(refinish)return refinish;
  if(size===3){
    const occupied=grid.flatMap((slot,i)=>slot?[i]:[]);
    if(occupied.length===1){
      const i=occupied[0],recovered=craftRecovery(grid[i]);
      if(recovered?.count)return {recipe:{id:recovered.id,count:recovered.count,recovery:true},indices:[i],cost:[recovered.cost]};
    }
  }
  for (const recipe of RECIPES) {
    if(recipe.shapeless){
      const ingredients=recipe.rows.flat().filter(id=>id!=='.'),indices=grid.flatMap((slot,i)=>slot?[i]:[]);
      if(indices.length!==ingredients.length)continue;
      const remaining=ingredients.slice();
      for(const i of indices){const j=remaining.findIndex(ingredient=>matches(grid[i].id,ingredient));if(j<0)break;remaining.splice(j,1);}
      if(!remaining.length)return {recipe,indices};
      continue;
    }
    const h=recipe.rows.length,w=recipe.rows[0].length;
    for (let originY=0;originY<=size-h;originY++) for (let originX=0;originX<=size-w;originX++) {
      const indices=[];
      let valid=true;
      for (let i=0;i<size*size;i++) {
        const ingredient=recipe.rows[Math.floor(i/size)-originY]?.[i%size-originX];
        const slot=grid[i];
        if (ingredient && ingredient!=='.') {
          if (!slot || !matches(slot.id,ingredient)) { valid=false; break; }
          indices.push(i);
        } else if (slot) { valid=false; break; }
      }
      if (valid) return {recipe,indices};
    }
  }
  return null;
}

export function createSurvivalInventory({
  onChestMove=null,chestAllows=()=>true, storage, key='mcweb-survival-inventory-v1', onChange=()=>{}, drawIcon,iconSource,blockIcon,
  describeItem=id=>id.replaceAll('_',' '),onDrop=null,onPin=()=>{},linkedChests=()=>[],craftBonus=()=>({extra:0,spare:-1}),crafted=()=>{},utility=()=>false,craftPreview=()=>0,
}={}) {
  let initial;
  try {
    if (storage===undefined) storage=globalThis.localStorage;
    initial=JSON.parse(storage?.getItem(key) ?? 'null');
  } catch { /* The player can still use this inventory without storage. */ }
  const favorites=makeRecipeFavorites(storage);
  const discovered=new Set(Array.isArray(initial?.knownRecipes)?initial.knownRecipes.slice(0,recipeGroups.size).filter(id=>recipeGroups.has(id)):[]);
  const silhouettes=new Map();
  function discover(id){
    if(!recipeGroups.has(id)||discovered.has(id))return false;
    discovered.add(id);return true;
  }
  const pinKey='wildgrid-craft-tracker-v1';
  let pinned=null;
  try{const value=storage?.getItem(pinKey);if(recipeGroups.has(value))pinned=value;}catch{}
  function pinRecipe(id){
    if(id!==null&&!recipeGroups.has(id))return;
    const next=id===pinned?null:id;
    try{if(next)storage?.setItem(pinKey,next);else storage?.removeItem(pinKey);}catch{}
    pinned=next;render();onPin();
  }
  function pinnedRecipe(){
    if(!pinned)return null;
    const stock=[...slots,...grids[2],...grids[3],held,offhand];
    const variants=recipeGroups.get(pinned);
    const deficit=rows=>rows.reduce((n,r)=>n+Math.max(0,r.need-r.have),0);
    let ingredients=null;
    for(const recipe of variants){
      const rows=recipeStock(recipe.rows,stock,planks);
      if(!ingredients||deficit(rows)<deficit(ingredients))ingredients=rows;
    }
    return {id:pinned,ingredients,ready:deficit(ingredients)===0};
  }
  if(pinned)discover(pinned);
  const slots=Array.from({length:45},(_,i)=>clean(initial?.slots?.[i]));
  const grids=Object.fromEntries([2,3].map(size=>[
    size,Array.from({length:gridLen(size)},(_,i)=>clean(initial?.grids?.[size]?.[i])),
  ]));
  let equipment=ARMOR.map(({id},i)=>{const slot=initial?.equipment?.[i];return slot?.id===id?clean(slot):null;});
  let offhand=clean(initial?.offhand);
  let held=clean(initial?.held), panel=null, mountedSize=2, splitMode=false, query="", category="all", dragUI=null, touchSource=null;
  let inspecting=false, inspected=null, option=0, creativeItems=null, creativeTab='items',creativeQuery='',creativeCategory='all',creativeEntries=[],catalogView=null,creativeScroll=0,recipeScroll=0;
  let chests=new Map();
  const groundPiles=new Map();
  if(Array.isArray(initial?.groundPiles))for(const row of initial.groundPiles.slice(0,432)){
    if(Array.isArray(row)&&validChestId(row[0])&&validItemStack(row[1]))groundPiles.set(row[0],copy(row[1]));
  }
  let locked=new Set(validLockedSlots(initial?.lockedSlots)?initial.lockedSlots:[]);
  const isLocked=i=>locked.has(i);
  function toggleSlotLock(i){
    if(!Number.isInteger(i)||i<0||i>=45)return false;
    const old=locked;locked=new Set(locked);if(locked.has(i))locked.delete(i);else locked.add(i);
    if(!write()){locked=old;return false;}touchSource=null;render();onChange(slots);return true;
  }
  const batches={2:null,3:null};
  if(Array.isArray(initial?.chests))for(const row of initial.chests.slice(0,CHEST_LIMIT)){
    if(!validChestRow(row))continue;
    const contents=row[1].map(clean);
    if(contents.some(Boolean))chests.set(row[0],contents);
  }
  const validRoomTransfer=r=>r&&/^[a-f0-9]{32}$/.test(r.token??'')&&['take','put'].includes(r.op)&&validItemStack(r.stack);
  let roomTransfer=validRoomTransfer(initial?.roomTransfer)?initial.roomTransfer:null;
  const validNpcPack=a=>Array.isArray(a)&&a.length===36&&a.every(s=>s===null||validItemStack(s));
  const validNpcId=id=>Number.isSafeInteger(id)&&id>=1&&id<=1e8;
  let npcPacks=new Map(Array.isArray(initial?.npcPacks)?initial.npcPacks.slice(0,32).filter(r=>Array.isArray(r)&&validNpcId(r[0])&&validNpcPack(r[1])).map(([k,v])=>[k,v.map(copy)]):[]);
  const validDeliveryRow=r=>r&&Number.isSafeInteger(r.version)&&r.version>0&&Number.isSafeInteger(r.total)&&r.total>=0&&r.total<=9999;
  const npcDeliveries=new Map(Array.isArray(initial?.npcDeliveries)?initial.npcDeliveries.slice(0,32).filter(r=>Array.isArray(r)&&validNpcId(r[0])&&validDeliveryRow(r[1])):[]);
  function npcDelivered(id,version){const row=npcDeliveries.get(id);return row?.version===version?row.total:0;}
  function write(nextSlots=slots,nextChests=chests,nextEquipment=equipment,nextHeld=held,nextGrids=grids,nextOffhand=offhand){
    try{storage?.setItem(key,JSON.stringify({slots:nextSlots,grids:nextGrids,held:nextHeld,...(discovered.size?{knownRecipes:[...discovered]}:{}),...(roomTransfer?{roomTransfer}:{}),...(npcPacks.size?{npcPacks:[...npcPacks]}:{}),...(npcDeliveries.size?{npcDeliveries:[...npcDeliveries]}:{}),...(groundPiles.size?{groundPiles:[...groundPiles]}:{}),...(locked.size?{lockedSlots:[...locked].sort((a,b)=>a-b)}:{}),...(nextOffhand?{offhand:nextOffhand}:{}),...(nextChests.size?{chests:[...nextChests]}:{}),...(nextEquipment.some(Boolean)?{equipment:nextEquipment}:{})}));return true;}
    catch{return false;}
  }
  const save=()=>write();
  const changed=()=>{save(); render(); onChange(slots);};
  function beginRoomTransfer(token,op,index,stack){
    const record={token,op,stack:copy(stack)};
    if(roomTransfer||!validRoomTransfer(record))return false;
    const next=slots.map(copy);
    if(op==='put'){
      const old=next[index];if(isLocked(index)||!old||old.id!==stack.id||(old.wear??0)!==(stack.wear??0)||old.count<stack.count)return false;
      next[index]=old.count===stack.count?null:{...old,count:old.count-stack.count};
    }else if(insert(next,stack.id,stack.count,stack.wear)>0)return false;
    if(op==='take')next.splice(0,next.length,...slots);
    roomTransfer=record;if(!write(next)){roomTransfer=null;return false;}
    slots.splice(0,slots.length,...next);render();onChange(slots);return true;
  }
  function completeRoomTransfer(token,result){
    const r=roomTransfer;if(!r||r.token!==token)return false;
    const next=slots.map(copy);
    const back=r.op==='put'?r.stack.count-Math.max(0,Math.min(r.stack.count,Number.isSafeInteger(result?.spent)?result.spent:0)):0;
    const item=back?{...r.stack,count:back}:r.op==='take'&&validItemStack(result?.item)&&result.item.id===r.stack.id&&
      (result.item.wear??0)===(r.stack.wear??0)&&result.item.count<=r.stack.count?result.item:null;
    if(item&&insert(next,item.id,item.count,item.wear)>0)return false;
    roomTransfer=null;if(!write(next)){roomTransfer=r;return false;}
    slots.splice(0,slots.length,...next);render();onChange(slots);return true;
  }
  function add(id,n=1) {
    if (typeof id!=='string' || !id || !countOf(n)) return n;
    const remaining=insert(slots,id,n);
    if (remaining<n) changed();
    return remaining;
  }

  function addStack(stack){
    if(!validItemStack(stack))return stack?.count??0;
    const s=clean(stack);
    const next=slots.map(copy),remaining=insert(next,s.id,s.count,s.wear);
    if(remaining===s.count||!write(next))return s.count;
    slots.splice(0,slots.length,...next);render();onChange(slots);return remaining;
  }
  function withdraw(index,n){
    const item=slots[index];if(!item||!countOf(n)||item.count<n)return false;
    const next=slots.slice();next[index]=item.count===n?null:{...item,count:item.count-n};
    if(!write(next))return false;
    slots[index]=next[index];render();onChange(slots);return true;
  }
  // Commit both ends or leave the player's pack untouched on a failed save.
  function stationExchange(index,item,commit){
    if(!Number.isInteger(index)||index<0||index>=slots.length||item!==null&&!validItemStack(item))return false;
    const next=slots.slice();next[index]=copy(item);
    if(!write(next))return false;
    if(!commit()){write();return false;}
    slots[index]=next[index];render();onChange(slots);return true;
  }
  function writePack(next){
    if(!write(next))return false;
    slots.splice(0,slots.length,...next);render();onChange(slots);return true;
  }
  function swapPackHotbar(index,target){
    if(!Number.isInteger(index)||index<0||index>=slots.length||!Number.isInteger(target)||target<0||target>=9||index===target||!slots[index]&&!slots[target])return false;
    const next=slots.slice();
    [next[index],next[target]]=[next[target],next[index]];
    return writePack(next);
  }
  function quickPack(index){
    if(!Number.isInteger(index)||!slots[index]||isLocked(index))return 0;
    const next=slots.map(copy),item=next[index];
    const left=insertIndexed(next,(index<9?packIndices:hotbarIndices).filter(i=>!isLocked(i)),item);
    const n=item.count-left;if(!n)return 0;
    next[index]=left?{...item,count:left}:null;
    return writePack(next)?n:0;
  }
  function stationInsert(stack,commit){
    if(!validItemStack(stack))return 0;
    const next=slots.map(copy),n=stack.count-insertIndexed(next,[...packIndices,...hotbarIndices].filter(i=>!isLocked(i)),stack);
    if(!n||!write(next))return 0;
    if(!commit(n)){write();return 0;}
    slots.splice(0,slots.length,...next);render();onChange(slots);return n;
  }
  function swapOffhand(index){
    if(!Number.isInteger(index)||index<0||index>=9||!offhand&&!slots[index])return false;
    const pack=slots.slice(),next=pack[index];pack[index]=offhand;
    if(!write(pack,chests,equipment,held,grids,next))return false;
    slots[index]=offhand;offhand=next;render();onChange(slots);return true;
  }
  function exchangeHand(hand,expected,item,commit){
    const off=hand==='offhand',slot=off?offhand:slots[hand];
    if(slot?.id!==expected||slot.count!==1||!validItemStack(item))return false;
    const next=slots.slice(),nextOff=off?copy(item):offhand;
    if(!off)next[hand]=copy(item);
    if(!write(next,chests,equipment,held,grids,nextOff))return false;
    if(!commit()){write();return false;}
    if(off)offhand=nextOff;else slots[hand]=next[hand];
    render();onChange(slots);return true;
  }
  function refillHand(hand,id){
    const off=hand==='offhand';
    if(!off&&(!Number.isInteger(hand)||hand<0||hand>=9))return false;
    if(off?offhand:slots[hand])return false;
    const reserve=slots.findIndex((s,i)=>i>=9&&s?.id===id);
    const i=reserve>=0?reserve:slots.findIndex(s=>s?.id===id);
    if(i<0)return false;
    const next=slots.slice(),item=next[i];next[i]=null;
    if(!off)next[hand]=item;
    if(!write(next,chests,equipment,held,grids,off?item:offhand))return false;
    if(off)offhand=item;
    slots.splice(0,slots.length,...next);render();onChange(slots);return true;
  }
  function spend(hand,n=1){
    if(hand!=='offhand')return consume(hand,n);
    if(!countOf(n)||!offhand||offhand.count<n)return false;
    offhand=offhand.count===n?null:{...offhand,count:offhand.count-n};
    changed();return true;
  }

  function addExact(id,n){
    if(typeof id!=='string'||!id||!countOf(n))return false;
    const next=slots.map(copy);
    if(insert(next,id,n))return false;
    slots.splice(0,slots.length,...next);changed();return true;
  }
  function consume(index,n=1) {
    const slot=slots[index];
    if (!countOf(n) || !slot || slot.count<n) return false;
    slot.count-=n;
    if (!slot.count) slots[index]=null;
    changed();
    return true;
  }
  function useTool(index,amount=1) {
    const slot=index==='offhand'?offhand:slots[index],max=toolLife(slot?.id);
    if(!max)return false;
    const old=slot.wear??0,wear=Math.min(max,Math.max(0,old+Math.trunc(amount)));
    if(wear===old)return false;
    if(wear)slot.wear=wear;else delete slot.wear;
    changed();return wear===max;
  }
  function repairs(){
    const choices=[];
    const list=(kind,items)=>items.forEach((item,index)=>{
      const max=toolLife(item?.id),material=repairMaterial(item?.id);
      if(!material||!item.wear)return;
      choices.push({kind,index,id:item.id,wear:item.wear,max,material,ready:slots.some((s,i)=>s&&!isLocked(i)&&matches(s.id,material))});
    });
    list('pack',slots);list('offhand',[offhand]);list('armor',equipment);
    return choices;
  }
  function repairEquipment(ref){
    const row=repairs().find(r=>r.kind===ref?.kind&&r.index===ref.index&&r.id===ref.id&&r.wear===ref.wear);
    if(!row?.ready)return false;
    const next=slots.map(copy),gear=equipment.map(copy);let hand=copy(offhand);
    const reagent=next.findIndex((s,i)=>s&&!isLocked(i)&&matches(s.id,row.material));
    if(reagent<0)return false;
    if(--next[reagent].count===0)next[reagent]=null;
    const item=row.kind==='pack'?next[row.index]:row.kind==='armor'?gear[row.index]:hand;
    if(!item)return false;
    delete item.wear;
    if(!write(next,chests,gear,held,grids,hand))return false;
    slots.splice(0,slots.length,...next);equipment=gear;offhand=hand;render();onChange(slots);
    return true;
  }

  function equip(index){
    if(!Number.isInteger(index)||!ARMOR[index]||(!held&&!equipment[index])||(held&&armorItem(held.id)?.index!==index))return false;
    const nextEquipment=equipment.slice(),nextHeld=nextEquipment[index];
    nextEquipment[index]=held;
    if(!write(slots,chests,nextEquipment,nextHeld))return false;
    equipment=nextEquipment;held=nextHeld;render();onChange(slots);return true;
  }
  function wearArmor(wearNow=true){
    const guard=armorGuard(equipment);
    if(!guard||!wearNow)return guard;
    equipment=equipment.map(slot=>{
      if(!slot)return null;
      const wear=(slot.wear??0)+1;
      return {...slot,wear:Math.min(wear,toolLife(slot.id))};
    });
    save();render();return guard;
  }
  function chestSlots(id){return (chestIds(id)??[]).flatMap(key=>(chests.get(key)??emptyChest()).map(copy));}
  // Compare affected banks only after persistence succeeds. Internal moves cancel.
  function publishChest(next,keys,npc=null){
    const previous=chests;
    chests=next;
    if(!onChestMove||!keys||previous===next)return;
    const changes=new Map();
    let bank=0;
    for(const key of keys){
      const before=previous.get(key),after=next.get(key);
      for(let i=0;i<CHEST_SLOTS;i++){
        const a=before?.[i],b=after?.[i];
        if(a?.id===b?.id&&a?.count===b?.count)continue;
        for(const [item,sign] of [[a,-1],[b,1]]){
          if(!item)continue;
          let row=changes.get(item.id);
          if(!row)changes.set(item.id,row={id:item.id,count:0});
          row.count+=sign*item.count;
          row[sign]={key,index:bank*CHEST_SLOTS+i};
        }
      }
      bank++;
    }
    for(const {id,count,...where} of changes.values())if(count){
      const move={id,count,npc,...where[Math.sign(count)]};
      queueMicrotask(()=>onChestMove(move));
    }
  }
  function chestUpdate(keys,contents){
    const next=new Map(chests);
    keys.forEach((key,i)=>{
      const row=contents.slice(i*CHEST_SLOTS,(i+1)*CHEST_SLOTS);
      if(row.some(Boolean))next.set(key,row);else next.delete(key);
    });
    return next.size<=CHEST_LIMIT?next:null;
  }
  function roomChestWrite(id,index,stack){
    const keys=chestIds(id),contents=keys&&chestSlots(keys);
    if(!contents||!Number.isInteger(index)||index<0||index>=contents.length||stack!==null&&!validItemStack(stack))return false;
    contents[index]=copy(stack);const next=chestUpdate(keys,contents);
    if(!next||!write(slots,next))return false;
    chests=next;onChange(slots);return true;
  }
  function takeBrokenChest(id){
    if(!chests.has(id))return [];
    const contents=chestSlots(id).filter(Boolean),next=new Map(chests);next.delete(id);
    if(!write(slots,next))return null;
    chests=next;onChange(slots);return contents;
  }
  function chestNonempty(id){return chests.has(id);}
  function relocateChests(pairs){
    if(pairs.some(([a,b])=>!validChestId(a)||!validChestId(b)||a!==b&&chests.has(b)))return false;
    const old=new Map(chests);
    for(const [a,b] of pairs)if(a!==b&&chests.has(a)){chests.set(b,chests.get(a));chests.delete(a);}
    if(save()!==false)return true;
    chests=old;return false;
  }
  function sortedSlots(contents){
    const list=contents.filter(Boolean).map(copy);
    const name=id=>describeItem(id)||id;
    list.sort((a,b)=>name(a.id).localeCompare(name(b.id),undefined,{numeric:true,sensitivity:'base'})||a.id.localeCompare(b.id)||(a.wear??0)-(b.wear??0));
    const result=[];
    for(const stack of list){
      const last=result.at(-1);
      if(last?.id===stack.id&&cap(stack.id)>1){
        const n=Math.min(stack.count,cap(stack.id)-last.count);
        last.count+=n;stack.count-=n;
      }
      if(stack.count)result.push(stack);
    }
    while(result.length<contents.length)result.push(null);
    return result;
  }
  const sameSlots=(a,b)=>a.every((s,i)=>s?.id===b[i]?.id&&s?.count===b[i]?.count&&(s?.wear??0)===(b[i]?.wear??0));
  function sortStorage(id=null){
    const keys=id===null?null:chestIds(id);
    if(id!==null&&!keys)return {ok:false,error:'invalid'};
    const indices=packIndices.filter(i=>!isLocked(i));
    const contents=keys?chestSlots(keys):indices.map(i=>slots[i]),result=sortedSlots(contents);
    if(sameSlots(contents,result))return {ok:false,error:'unchanged'};
    const nextChests=keys?chestUpdate(keys,result):chests,pack=keys?slots:slots.slice();
    if(!keys)indices.forEach((i,j)=>pack[i]=result[j]);
    if(!nextChests||!write(pack,nextChests))return {ok:false,error:'storage'};
    chests=nextChests;
    if(!keys)slots.splice(0,slots.length,...pack);
    touchSource=null;render();onChange(slots);
    return {ok:true};
  }
  function npcPack(id){return npcPacks.get(id)?.map(copy)??null;}
  function commitNpcPacks(id,bag,pack=slots,nextChests=chests,changedKeys=null){
    if(!validNpcId(id)||!validNpcPack(bag))return false;
    const old=npcPacks; npcPacks=new Map(old);
    npcPacks.set(id,bag.map(copy));
    if(npcPacks.size>32||!write(pack,nextChests)){npcPacks=old;return false;}
    publishChest(nextChests,changedKeys,id);
    if(pack!==slots){slots.splice(0,slots.length,...pack);render();onChange(slots);}
    return true;
  }
  function npcChestPut(id,bag,index,keys,filter,goal){
    keys=chestIds(keys);const stack=bag[index];
    if(!keys||!validNpcPack(bag)||!stack)return 0;
    const rows=chestSlots(keys);if(!filter(rows,stack))return 0;
    const already=goal?npcDelivered(id,goal.version):0;
    const limit=goal?Math.max(0,Math.min(stack.count,goal.count-already)):stack.count;
    if(!limit)return 0;
    const n=limit-insert(rows,stack.id,limit,stack.wear);
    if(!n)return 0;
    const next=bag.map(copy),remaining=stack.count-n;next[index]=remaining?{...stack,count:remaining}:null;
    const out=chestUpdate(keys,rows);if(!out)return 0;
    const previous=npcDeliveries.get(id);
    if(goal){
      const record={version:goal.version,total:already+n};
      if(!validDeliveryRow(record))return 0;
      npcDeliveries.set(id,record);
    }
    if(!commitNpcPacks(id,next,slots,out,keys)){
      if(goal){if(previous)npcDeliveries.set(id,previous);else npcDeliveries.delete(id);}
      return 0;
    }
    bag.splice(0,bag.length,...next);onChange(slots);return n;
  }
  // Update the bank and worker pack in one saved transaction, without delivery credit.
  function npcChestTake(id,bag,keys,index,expected,amount){
    keys=chestIds(keys);
    if(!keys||!validNpcPack(bag)||!Number.isInteger(index)||index<0||!Number.isInteger(amount)||amount<1)return 0;
    const rows=chestSlots(keys),stack=rows[index];
    if(!stack||stack.id!==expected||stack.wear)return 0;
    const next=bag.map(copy),limit=Math.min(amount,stack.count);
    const n=limit-insert(next,stack.id,limit,stack.wear);
    if(!n)return 0;
    rows[index]=stack.count===n?null:{...stack,count:stack.count-n};
    const updated=chestUpdate(keys,rows);
    if(!updated||!commitNpcPacks(id,next,slots,updated,keys))return 0;
    bag.splice(0,bag.length,...next);onChange(slots);return n;
  }
  function npcExchange(id,bag,fromPlayer,index,amount=1){
    if(!validNpcPack(bag)||!Number.isInteger(index)||index<0||index>=36)return false;
    const p=slots.map(copy),b=bag.map(copy),source=fromPlayer?p:b,dest=fromPlayer?b:p;
    const s=source[index];if(!s||fromPlayer&&isLocked(index))return false;
    const count=amount==='stack'?s.count:1,stack={...s,count};
    const left=fromPlayer?insert(dest,s.id,count,s.wear):insertIndexed(dest,[...packIndices,...hotbarIndices].filter(i=>!isLocked(i)),stack);
    const moved=count-left;if(!moved)return false;
    source[index]=s.count===moved?null:{...s,count:s.count-moved};
    if(!commitNpcPacks(id,b,p))return false;
    bag.splice(0,bag.length,...b);return true;
  }
  function roomChestQuickPut(id,stack){
    const keys=chestIds(id);if(!keys||!validItemStack(stack))return 0;
    const contents=chestSlots(keys);
    if(!contents.some(s=>s?.id===stack.id))return 0;
    const moved=stack.count-insert(contents,stack.id,stack.count,stack.wear);
    if(!moved)return 0;
    const next=chestUpdate(keys,contents);
    if(!next||!write(slots,next))return 0;
    chests=next;onChange(slots);return moved;
  }
  function quickStackChest(id){
    const keys=chestIds(id);if(!keys)return {moved:0,error:'invalid'};
    const contents=chestSlots(keys),pack=slots.map(copy);
    const known=new Set(contents.filter(Boolean).map(s=>s.id));
    let moved=0,types=new Set(),matched=false;
    for(const i of packIndices){
      const s=pack[i];if(!s||isLocked(i)||!known.has(s.id)||!chestAllows(keys,s.id))continue;
      matched=true;
      const left=insert(contents,s.id,s.count,s.wear);
      if(left===s.count)continue;
      moved+=s.count-left;types.add(s.id);
      pack[i]=left?{...s,count:left}:null;
    }
    if(!moved)return {moved:0,error:matched?'full':'empty'};
    const nextChests=chestUpdate(keys,contents);
    if(!nextChests||!write(pack,nextChests))return {moved:0,error:'storage'};
    publishChest(nextChests,keys);slots.splice(0,slots.length,...pack);touchSource=null;render();onChange(slots);
    return {moved,types:types.size};
  }
  function transferChest(id,direction,index,one=false,inventoryFirst=false){
    const keys=chestIds(id);
    if(!keys||!['deposit','withdraw'].includes(direction)||!Number.isInteger(index)||index<0)return {moved:0,error:'invalid'};
    const contents=chestSlots(id),pack=slots.map(copy),deposit=direction==='deposit';
    const source=deposit?pack:contents,dest=deposit?contents:pack,stack=source[index];
    if(!stack)return {moved:0,error:'empty'};
    if(deposit&&!chestAllows(keys,stack.id))return {moved:0,error:'filter'};
    if(deposit&&inventoryFirst&&isLocked(index))return {moved:0,error:'locked'};
    const amount=one?1:stack.count;
    const moved=amount-(inventoryFirst&&!deposit?insertIndexed(dest,[...packIndices,...hotbarIndices].filter(i=>!isLocked(i)),stack,amount):insert(dest,stack.id,amount,stack.wear));
    if(!moved)return {moved,error:'full'};
    stack.count-=moved;if(!stack.count)source[index]=null;
    const nextChests=chestUpdate(keys,contents);
    if(!nextChests)return {moved:0,error:'limit'};
    // Both sides belong to the same storage write, so a failed write never duplicates or loses an item.
    if(!write(pack,nextChests))return {moved:0,error:'storage'};
    publishChest(nextChests,keys);slots.splice(0,slots.length,...pack);render();onChange(slots);
    return {moved,remaining:amount-moved};
  }
  function transfer(kind,index,half=false,size=mountedSize) {
    const target=kind==='pack' ? slots : kind==='grid' ? grids[size] : null;
    if (!target || !Number.isInteger(index) || index<0 || index>=target.length) return false;
    const slot=target[index];
    if (!held) {
      if (!slot) return false;
      const amount=half ? Math.ceil(slot.count/2) : slot.count;
      held={...slot,count:amount};
      slot.count-=amount;
      if (!slot.count) target[index]=null;
    } else if (!slot || slot.id===held.id) {
      const amount=Math.min(half ? 1 : held.count,cap(held.id)-(slot?.count??0));
      if (!amount) return false;
      target[index]={...held,count:(slot?.count??0)+amount};
      held.count-=amount;
      if (!held.count) held=null;
    } else if (!half) {
      target[index]=held;
      held=slot;
    } else return false;
    changed();
    return true;
  }

  // Input stacks cap the queue; the pack can receive more than one output stack.
  const gridBatchLimit=recipe=>Math.min(STACK_LIMIT,Math.floor(slots.length*cap(recipe.id)/recipe.count));
  function pendingBatches(size,match){
    const b=batches[size];return b?.recipe===match.recipe&&sameSlots(b.grid,grids[size])?b.count:1;
  }
  function rememberBatch(size,recipe,count){batches[size]=count>1?{recipe,count,grid:grids[size].map(copy)}:null;}
  function outputPlan(input,size,room,multiple=false){
    const match=findRecipe(input,size);if(!match)return null;
    const {recipe}=match,queued=pendingBatches(size,match);
    const limit=Math.min(multiple&&!recipe.refinish&&!recipe.recovery?gridBatchLimit(recipe):1,Math.floor(room/recipe.count));
    let count=0,extra=0;
    while(count<limit){
      const next=count?findRecipe(input,size):match;
      if(!next||next.recipe!==recipe)break;
      const bonus=craftBonus(next);useIngredients(input,next,bonus.spare);extra+=bonus.extra;count++;
    }
    if(!count)return null;
    const base=count*recipe.count;
    return {recipe,count,remaining:Math.max(0,queued-count),items:base+Math.min(extra,room-base)};
  }
  function finishCraft(size,order){
    if(order){
      rememberBatch(size,order.recipe,order.remaining);
      if(discover(order.recipe.id))save();
      crafted(order.recipe,order.count);
    }
  }
  function dropSlotStack(from,portion,emit=onDrop,size=mountedSize,chestId=null){
    if(!from||typeof emit!=='function'||!grids[size]||!Number.isInteger(from.index)||from.index<0)return false;
    if(from.kind==='pack'&&isLocked(from.index))return false;
    const pack=slots.map(copy),input=grids[size].map(copy),gear=equipment.map(copy),hand=[copy(held)],off=[copy(offhand)];
    const keys=chestId===null?null:chestIds(chestId);
    if(chestId!==null&&!keys)return false;
    const groups={pack,grid:input,armor:gear,held:hand,offhand:off,chest:keys?chestSlots(keys):[]};
    let item,completed;
    if(from.kind==='output'){
      const match=findRecipe(input,size);if(!match)return false;
      completed=outputPlan(input,size,cap(match.recipe.id));if(!completed)return false;
      item={id:completed.recipe.id,count:completed.items};
    }else{
      const row=Object.hasOwn(groups,from.kind)?groups[from.kind]:null,stack=row?.[from.index];if(!stack)return false;
      const count=portion==='half'?Math.ceil(stack.count/2):portion?1:stack.count;
      item={...stack,count};
      row[from.index]=count===stack.count?null:{...stack,count:stack.count-count};
    }
    const nextChests=keys?chestUpdate(keys,groups.chest):chests;
    if(!nextChests||!emit(item,()=>write(pack,nextChests,gear,hand[0],{...grids,[size]:input},off[0])))return false;
    publishChest(nextChests,keys);
    slots.splice(0,slots.length,...pack);grids[size]=input;equipment=gear;held=hand[0];offhand=off[0];
    touchSource=null;finishCraft(size,completed);render();onChange(slots);return true;
  }

  // Commit both endpoints and (for crafted output) its ingredients together.
  function moveStack(from,to,portion=false,size=mountedSize,chestId=null) {
    const grid=grids[size];if(!grid||!from||!to)return false;
    const pack=slots.map(copy),input=grid.map(copy),gear=equipment.map(copy),hand=[copy(held)],off=[copy(offhand)];
    const groups={pack,grid:input,armor:gear,held:hand,offhand:off};
    const keys=chestId===null?null:chestIds(chestId);
    if(chestId!==null){
      if(!keys||![from.kind,to.kind].every(k=>['pack','chest','held','armor','offhand'].includes(k)))return false;
      groups.chest=chestSlots(chestId);
    }
    const list=ref=>{
      const row=Object.hasOwn(groups,ref.kind)?groups[ref.kind]:null;
      return row&&Number.isInteger(ref.index)&&ref.index>=0&&ref.index<row.length?row:null;
    };
    const accepts=(ref,stack)=>ref.kind!=='armor'||!stack||armorItem(stack.id)?.index===ref.index;
    const dest=list(to);if(!dest||from.kind===to.kind&&from.index===to.index)return false;
    const current=dest[to.index];let completed;
    if(from.kind==='output'){
      if(to.kind==='grid')return false;
      const match=findRecipe(input,size);if(!match)return false;
      const {id}=match.recipe;
      if(!accepts(to,{id})||current&&current.id!==id)return false;
      completed=outputPlan(input,size,cap(id)-(current?.count??0));if(!completed)return false;
      dest[to.index]={id,count:(current?.count??0)+completed.items};
    }else{
      const source=list(from),stack=source?.[from.index];
      if(!stack||!accepts(to,stack)||to.kind==='chest'&&from.kind!=='chest'&&!chestAllows(keys,stack.id))return false;
      if(current&&(current.id!==stack.id||cap(stack.id)===1)){
        if(portion||!accepts(from,current)||from.kind==='chest'&&to.kind!=='chest'&&!chestAllows(keys,current.id))return false;
        source[from.index]=current;dest[to.index]=stack;
      }else{
        const requested=portion==="half"?Math.ceil(stack.count/2):portion?1:stack.count;
        const count=Math.min(requested,cap(stack.id)-(current?.count??0));
        if(!count)return false;
        dest[to.index]={...stack,count:(current?.count??0)+count};
        stack.count-=count;if(!stack.count)source[from.index]=null;
      }
    }
    const nextChests=keys?chestUpdate(keys,groups.chest):chests;
    if(!nextChests)return false;
    if(!write(pack,nextChests,gear,hand[0],{...grids,[size]:input},off[0]))return false;
    publishChest(nextChests,keys);
    slots.splice(0,slots.length,...pack);grids[size]=input;equipment=gear;held=hand[0];offhand=off[0];
    finishCraft(size,completed);render();onChange(slots);return true;
  }

  const cursorRef={kind:'held',index:0};
  const keyRef=key=>{const [kind,index]=key.split(':');return {kind,index:Number(index)};};
  function cursorItem(ref,size=mountedSize,chestId=null){
    if(ref.kind==='pack'&&isLocked(ref.index))return null;
    if(ref.kind==='output')return findRecipe(grids[size],size)?.recipe??null;
    return ({pack:slots,grid:grids[size],armor:equipment,offhand:[offhand],chest:chestId===null?[]:chestSlots(chestId)})[ref.kind]?.[ref.index]??null;
  }
  function cursorAccepts(ref,size=mountedSize,chestId=null){
    if(!held||!['pack','grid','armor','offhand','chest'].includes(ref.kind)||ref.kind==='pack'&&isLocked(ref.index))return false;
    if(ref.kind==='armor'&&armorItem(held.id)?.index!==ref.index)return false;
    if(ref.kind==='chest'&&!chestAllows(chestIds(chestId),held.id))return false;
    const item=cursorItem(ref,size,chestId);
    return !item||item.id===held.id&&item.count<cap(item.id);
  }
  function spreadHeld(refs,one=false,size=mountedSize,chestId=null){
    if(!held||!grids[size])return false;
    const keys=chestId===null?null:chestIds(chestId);
    if(chestId!==null&&!keys)return false;
    const groups={pack:slots.map(copy),grid:grids[size].map(copy),armor:equipment.map(copy),offhand:[copy(offhand)],chest:keys?chestSlots(keys):[]};
    const dest=[],seen=new Set();
    for(const ref of refs){
      const row=groups[ref.kind],key=ref.kind+':'+ref.index;
      if(!Array.isArray(row)||!Number.isInteger(ref.index)||ref.index<0||ref.index>=row.length||seen.has(key)||!cursorAccepts(ref,size,chestId))continue;
      seen.add(key);dest.push({ref,row,item:row[ref.index]});
    }
    let left=held.count;
    cursorShares(held,dest,one).forEach((count,i)=>{
      if(count){const {row,ref,item}=dest[i];row[ref.index]={...held,count:(item?.count??0)+count};left-=count;}
    });
    if(left===held.count)return false;
    const nextChests=keys?chestUpdate(keys,groups.chest):chests,nextHeld=left?{...held,count:left}:null;
    if(!nextChests||!write(groups.pack,nextChests,groups.armor,nextHeld,{...grids,[size]:groups.grid},groups.offhand[0]))return false;
    slots.splice(0,slots.length,...groups.pack);grids[size]=groups.grid;held=nextHeld;offhand=groups.offhand[0];equipment=groups.armor;publishChest(nextChests,keys);
    render();onChange(slots);return true;
  }
  function cursorMove(ref,pick,half=false,size=mountedSize,chestId=null){
    if(!ref||ref.kind==='held'||ref.kind==='pack'&&isLocked(ref.index))return false;
    return pick?moveStack(ref,cursorRef,half?'half':false,size,chestId):moveStack(cursorRef,ref,half,size,chestId);
  }
  function stationCursorExchange(pack,item,commit=()=>true){
    if(pack.length!==slots.length||item!==null&&!validItemStack(item))return false;
    if(!write(pack,chests,equipment,item)||!commit()){write();return false;}
    slots.splice(0,slots.length,...pack);held=item;render();onChange(slots);return true;
  }
  function stowHeld(){
    if(!held)return true;
    const pack=slots.map(copy),left=insertIndexed(pack,[...packIndices,...hotbarIndices].filter(i=>!isLocked(i)),held);
    if(left===held.count)return false;
    if(!stationCursorExchange(pack,left?{...held,count:left}:null))return false;
    return !held;
  }
  function craftingLinks(size){
    const ids=size===3?[...new Set(linkedChests().filter(validChestId))]:[];
    const byIngredient=new Map(),countsByIngredient=new Map();
    const index=(id,entry)=>{
      if(!byIngredient.has(id))byIngredient.set(id,[]);
      byIngredient.get(id).push(entry);
      countsByIngredient.set(id,(countsByIngredient.get(id)??0)+entry.item.count);
    };
    for(const id of ids)chests.get(id)?.forEach((item,slot)=>{
      if(!item)return;
      const entry={id,slot,item};
      index(item.id,entry);
      if(planks.includes(item.id))index('plank',entry);
    });
    return {ids,byIngredient,countsByIngredient};
  }
  function recipePlan(recipe,size,links,amount=1,checkIngredients=false) {
    const grid=grids[size];
    if(!grid||!fitsGrid(recipe,size)||amount>gridBatchLimit(recipe))return null;
    const pack=slots.map(copy),prior=grid.map(copy),next=Array(grid.length).fill(null),debit=new Map(),needs=[];
    for(let y=0;y<recipe.rows.length;y++) for(let x=0;x<recipe.rows[y].length;x++){
      const ingredient=recipe.rows[y][x];if(ingredient!=='.')needs.push({ingredient,index:y*size+x});
    }
    needs.sort((a,b)=>Number(a.ingredient==='plank')-Number(b.ingredient==='plank'));
    // Use the existing linked chest index without allocating or summing every
    // chest source for every ingredient cell. Local sources retain the same order.
    const local=new Map(),remaining=new Map();
    function localSources(id){
      if(!local.has(id)){
        const list=[];
        for(const row of [prior,pack])for(let i=0;i<row.length;i++)if(row[i]?.id===id)list.push({s:row[i],i,row});
        local.set(id,list);
        remaining.set(id,list.reduce((n,e)=>n+e.s.count,links.countsByIngredient.get(id)??0));
      }
      return local.get(id);
    }
    for(const {ingredient,index} of needs){
      let used=null;
      for(const id of ingredient==='plank'?planks:[ingredient]){
        if(amount>cap(id))continue;
        const list=localSources(id),stocks=links.byIngredient.get(id)??[];
        if((remaining.get(id)??0)<amount)continue;
        // The old planner takes metadata from the first live local stack, or
        // first linked entry (even if that entry was debited in this plan).
        const first=list.find(e=>e.s.count>0)?.s??stocks[0]?.item;
        if(!first)continue;
        let left=amount;used={...first,count:amount};
        for(const {s,i,row} of list){
          const n=Math.min(left,s.count);
          if(n&&!(s.count-=n))row[i]=null;
          if(!(left-=n))break;
        }
        if(left)for(const stock of stocks){
          const prev=debit.get(stock)??0,n=Math.min(left,stock.item.count-prev);
          debit.set(stock,prev+n);
          if(!(left-=n))break;
        }
        remaining.set(id,remaining.get(id)-amount);
        break;
      }
      if(!used)return null;
      next[index]=used;
    }
    if(checkIngredients)return true;
    for (const item of prior) if (item && insert(pack,item.id,item.count,item.wear)) return false;
    return {pack,next,debit};
  }
  function availableRecipe(id,size,current=findRecipe(grids[size],size)?.recipe,links=craftingLinks(size),possible=()=>true){
    if(current?.id===id&&!current.refinish&&!current.recovery)return {recipe:current,plan:null};
    const variants=recipeGroups.get(id)??[];
    for(const recipe of variants){
      if(!possible(recipe))continue;
      const plan=recipePlan(recipe,size,links);
      if(plan)return {recipe,plan};
    }
    return null;
  }
  function bestRecipePlan(variants,size,links,limit=Infinity){
    let best=null;
    for(const recipe of variants){
      if(!fitsGrid(recipe,size))continue;
      let low=0,high=Math.min(gridBatchLimit(recipe),limit);
      // Material feasibility is monotone. Returning unused grid items to a full
      // pack is not, so check real transfer plans from the highest feasible amount.
      while(low<high){
        const mid=Math.ceil((low+high)/2);
        if(recipePlan(recipe,size,links,mid,true))low=mid;else high=mid-1;
      }
      for(let count=low;count>(best?.count??0);count--){
        const plan=recipePlan(recipe,size,links,count);
        if(plan){best={recipe,count,plan};break;}
      }
    }
    return best;
  }
  function autofill(id,size=mountedSize,preset='add') {
    const match=findRecipe(grids[size],size),links=craftingLinks(size);
    const same=match?.recipe.id===id&&!match.recipe.refinish&&!match.recipe.recovery;
    const group=recipeGroups.get(id)??[];
    const variants=same?[match.recipe,...group.filter(v=>v!==match.recipe)]:group;
    let order=null;
    if(preset==='add'){
      const count=same?pendingBatches(size,match)+1:1;
      for(const recipe of variants){const plan=recipePlan(recipe,size,links,count);if(plan){order={recipe,count,plan};break;}}
    }else if(preset==='half'){
      const max=bestRecipePlan(variants,size,links);
      if(max)order=bestRecipePlan(variants,size,links,Math.max(1,Math.floor(max.count/2)));
    }else{
      const limit=preset==='max'?Infinity:preset===10?10:1;
      order=bestRecipePlan(variants,size,links,limit);
    }
    if(!order)return false;
    const {plan,recipe,count}=order;
    const {pack,next,debit}=plan;
    const adjusted=new Map();
    for(const [{id,slot,item},n] of debit){
      if(!adjusted.has(id))adjusted.set(id,chests.get(id).slice());
      adjusted.get(id)[slot]=item.count===n?null:{...item,count:item.count-n};
    }
    const nextChests=adjusted.size?new Map(chests):chests;
    for(const [id,row] of adjusted){if(row.some(Boolean))nextChests.set(id,row);else nextChests.delete(id);}
    // One save commits the transfer from all chests, pack and crafting grid together.
    if(!write(pack,nextChests,equipment,held,{...grids,[size]:next},offhand))return false;
    publishChest(nextChests,adjusted.keys());
    slots.splice(0,slots.length,...pack);grids[size]=next;rememberBatch(size,recipe,count);
    render();onChange(slots);return true;
  }
  function returnInputs(size=mountedSize,partial=false){
    const grid=grids[size];if(!grid?.some(Boolean))return false;
    const pack=slots.map(copy),input=grid.map(copy);
    let moved=0;
    for(let i=0;i<grid.length;i++){
      const s=grid[i];if(!s)continue;
      const left=insert(pack,s.id,s.count,s.wear);
      if(left&&!partial)return false;
      moved+=s.count-left;input[i]=left?{...s,count:left}:null;
    }
    if(!moved)return false;
    if(!write(pack,chests,equipment,held,{...grids,[size]:input},offhand))return false;
    slots.splice(0,slots.length,...pack);grids[size]=input;rememberBatch(size,null,0);
    touchSource=null;render();onChange(slots);return true;
  }
  function takeOutput(toPack=false,size=mountedSize) {
    const grid=grids[size];
    if (!grid) return false;
    const result=findRecipe(grid,size);
    if (!result) return false;
    const {id}=result.recipe,limit=cap(id),pack=slots.map(copy),input=grid.map(copy);
    let hand=held;
    if(!toPack&&held&&held.id!==id)return false;
    const room=toPack?pack.reduce((n,s)=>n+(!s?limit:s.id===id?limit-s.count:0),0):limit-(held?.count??0);
    const order=outputPlan(input,size,room,toPack);if(!order)return false;
    if(toPack){if(insert(pack,id,order.items))return false;}
    else hand={id,count:(held?.count??0)+order.items};
    if(!write(pack,chests,equipment,hand,{...grids,[size]:input},offhand))return false;
    slots.splice(0,slots.length,...pack);grids[size]=input;held=hand;
    finishCraft(size,order);render();onChange(slots);
    return true;
  }
  function cutterStock(){
    const counts=new Map();
    for(let i=0;i<slots.length;i++){const s=slots[i];if(s&&!isLocked(i))counts.set(s.id,(counts.get(s.id)??0)+s.count);}
    return cutterInputs.map(id=>({id,count:counts.get(id)??0})).filter(s=>s.count);
  }
  function cutMaterial(input,output,bulk=false){
    const recipe=cutterRecipe(input,output);if(!recipe)return 0;
    const available=cutterStock().find(s=>s.id===input)?.count??0;
    if(!available)return 0;
    // Stage both sides on a copy and commit once: no input loss on full pack/save failure.
    function plan(n){
      const pack=slots.map(copy);let left=n;
      for(let i=0;i<pack.length&&left;i++){
        const s=pack[i];if(!s||s.id!==input||isLocked(i))continue;
        const used=Math.min(left,s.count);s.count-=used;left-=used;if(!s.count)pack[i]=null;
      }
      if(left)return null;
      // Outputs may stack only in unlocked slots, or occupy freed unprotected cells.
      const indices=pack.map((_,i)=>i).filter(i=>!isLocked(i));
      if(insertIndexed(pack,indices,{id:output,count:n*recipe.count}))return null;
      return pack;
    }
    let n=bulk?available:1,pack=plan(n);
    if(!pack&&bulk){
      // Capacity when partial consumption frees a stack is not strictly monotone.
      // Use the largest feasible batch without mutating any live item.
      // At each fully consumed input stack the available output capacity increases.
      const limit=cap(output);let free=0,consumed=0,best=0;
      const inputs=[];
      for(let i=0;i<slots.length;i++)if(!isLocked(i)){
        const s=slots[i];if(!s)free+=limit;
        else if(s.id===output)free+=limit-s.count;
        else if(s.id===input)inputs.push(s.count);
      }
      for(const count of [...inputs,0]){
        const candidate=Math.min(available,consumed+Math.max(0,count-1),Math.floor(free/recipe.count));
        if(candidate>=consumed)best=Math.max(best,candidate);
        if(!count)break;
        consumed+=count;free+=limit;
      }
      n=best;pack=n?plan(n):null;
    }
    if(!pack||!n||!write(pack))return 0;
    slots.splice(0,slots.length,...pack);render();onChange(slots);
    return n*recipe.count;
  }
  function countCarried(){
    return [...slots,...grids[2],...grids[3],...equipment,held,offhand].reduce((total,s)=>total+(s?.count??0),0);
  }
  function transferDeathLoot(keep,stage,saveGround){
    const pack=slots.slice(),input={2:grids[2].slice(),3:grids[3].slice()};
    let cursor=held,off=offhand,total=0;
    const take=item=>{
      if(!item||keep(item.id)||!stage(copy(item)))return item;
      total+=item.count;return null;
    };
    for(let i=0;i<pack.length;i++)pack[i]=take(pack[i]);
    for(const grid of Object.values(input))for(let i=0;i<grid.length;i++)grid[i]=take(grid[i]);
    cursor=take(cursor);off=take(off);
    if(!total)return 0;
    if(!saveGround()||!write(pack,chests,equipment,cursor,input,off))return -1;
    slots.splice(0,slots.length,...pack);grids[2]=input[2];grids[3]=input[3];held=cursor;offhand=off;touchSource=null;
    render();onChange(slots);return total;
  }
  function clearCarried(){

    const count=countCarried();if(!count)return 0;
    const pack=Array(slots.length).fill(null),gear=ARMOR.map(()=>null),input={2:Array(4).fill(null),3:Array(9).fill(null)};
    if(!write(pack,chests,gear,null,input,null))return null;
    slots.fill(null);grids[2]=input[2];grids[3]=input[3];equipment=gear;held=offhand=null;touchSource=null;
    render();onChange(slots);return count;
  }
  function reset() {
    chests.clear();locked.clear();held=null;offhand=null;equipment=ARMOR.map(()=>null);
    slots.fill(null);
    grids[2].fill(null);
    grids[3].fill(null);
    changed();
  }
  function creativeSlots(changes,onlyEmpty=false){
    const next=slots.map(copy);for(const [index,id] of changes){if(!Number.isInteger(index)||index<0||index>=slots.length||typeof id!=='string'&&!Object.is(id,null))return false;if(onlyEmpty&&next[index])continue;next[index]=id?{id,count:1}:null;}
    if(!write(next))return false;slots.splice(0,slots.length,...next);render();onChange(slots);return true;
  }
  function creativePick(id,full=false){if(!creativeItems?.some(i=>i.id===id))return false;const count=full?Math.min(64,cap(id)):1;if(full)return addStack({id,count})<count;
    if(held&&!stowHeld())return false;const next={id,count};if(!write(slots,chests,equipment,next))return false;held=next;render();return true;
  }
  function creativeDiscard(){if(!creativeItems||!held)return false;if(!write(slots,chests,equipment,null))return false;held=null;render();return true;}
  function mount(container,gridSize=2,{pocket=false,creative=null}={}) {
    if(panel!==container){unmount();panel=container;dragUI=bindDrag(panel);}
    creativeItems=creative;creativeTab='items';creativeQuery='';creativeCategory='all';creativeScroll=recipeScroll=0;creativeEntries=(creative??[]).map(i=>{const name=describeItem(i.id)||i.id;return {...i,name,search:name.toLowerCase()};});
    query="";category="all";inspecting=false;inspected=null;option=0;
    mountedSize=gridSize===3 ? 3 : 2;
    if(utility('starred_open')&&[...recipeGroups].some(([id,rows])=>favorites.has(id)&&rows.some(r=>fitsGrid(r,mountedSize))))category='favorites';
    splitMode=false;touchSource=null;
    render();
  }
  function unmount() {
    if (!panel) return;
    catalogView?.dispose();catalogView=null;creativeEntries=[];dragUI?.dispose();dragUI=null;touchSource=null;
    window.wildgridHomeAvatar?.releaseGear(panel);
    panel.replaceChildren();
    panel=null;creativeItems=null;
    save();
  }

  function bindDrag(host){
    const doc=host.ownerDocument,ctl=new AbortController(),opt={signal:ctl.signal};
    let active=null;
    const mouse=bindItemCursor(host,{
      selector:'[data-sv-kind]',keyOf:b=>b.dataset.svKind+':'+b.dataset.svIndex,
      stack:key=>cursorItem(keyRef(key)),held:()=>held,eligible:key=>cursorAccepts(keyRef(key)),
      pick:(key,half)=>cursorMove(keyRef(key),true,half),put:(key,half)=>cursorMove(keyRef(key),false,half),
      spread:(keys,one)=>spreadHeld(keys.map(keyRef),one),drop:one=>dropSlotStack(cursorRef,one),
      quickGroup:key=>{const ref=keyRef(key);return ref.kind==='pack'?(ref.index<9?'hotbar':'pack'):null;},
      quick:key=>{const ref=keyRef(key);return ref.kind==='pack'?quickPack(ref.index):ref.kind==='output'?takeOutput(true):false;},
      drawIcon,makeIcon:iconSource?id=>{
        const img=doc.createElement('img');img.src=iconSource(id);img.alt='';img.draggable=false;
        img.style.imageRendering=blockIcon?.(id)?'auto':'';return img;
      }:null,describe:describeItem,
    });
    const getSlot=el=>{const b=el?.closest?.('[data-sv-kind]');return b&&host.contains(b)?b:null;};
    const read=b=>({kind:b.dataset.svKind,index:Number(b.dataset.svIndex)});
    function cancel(){
      if(!active)return;
      const a=active;active=null;
      a.ghost?.remove();a.over?.classList.remove('sv-over');a.button.classList.remove('sv-source');
      if(host.hasPointerCapture?.(a.id))host.releasePointerCapture(a.id);
    }
    host.addEventListener('auxclick',e=>{if(e.button===1&&getSlot(e.target))e.preventDefault();},opt);
    host.addEventListener('mousedown',e=>{if(e.button===1&&getSlot(e.target))e.preventDefault();},opt);
    host.addEventListener('pointerdown',e=>{
      if(e.button===1&&getSlot(e.target)?.dataset.svKind==='pack'){e.preventDefault();cancel();sortStorage();return;}
      if(e.pointerType==="mouse"||active||e.isPrimary===false||(e.button!==0&&!(e.button===2&&e.pointerType==="mouse")))return;
      const b=getSlot(e.target);
      if(!b||b.disabled)return;
      active={id:e.pointerId,mouseButton:e.button,x:e.clientX,y:e.clientY,button:b,from:read(b),portion:e.button===2?"half":splitMode,
        touch:e.pointerType==="touch",filled:b.dataset.svFilled==="true",moved:false};
    },opt);
    doc.addEventListener('pointermove',e=>{
      const a=active;if(!a||e.pointerId!==a.id)return;
      if(!a.ghost){
        if(!a.moved&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return;
        a.moved=true;
        if(!a.filled)return;
        const ghost=doc.createElement('div');ghost.className='sv-drag-ghost';ghost.setAttribute('aria-hidden','true');
        const src=a.button.querySelector('canvas,img'),fallback=a.button.querySelector('.sv-fallback');
        if(src?.tagName==='IMG')ghost.append(src.cloneNode());
        else if(src){const canvas=src.cloneNode();canvas.getContext('2d').drawImage(src,0,0);ghost.append(canvas);}
        else if(fallback)ghost.append(fallback.cloneNode(true));
        const qty=a.button.querySelector('.sv-count')?.cloneNode(true);
        if(qty){if(a.portion&&a.from.kind!=='output')qty.textContent=String(a.portion==='half'?Math.ceil(Number(qty.textContent)/2):1);ghost.append(qty);}
        doc.body.append(ghost);a.ghost=ghost;a.button.classList.add('sv-source');
        try{host.setPointerCapture(e.pointerId);}catch{}
      }
      a.ghost.style.transform='translate('+(e.clientX+11)+'px,'+(e.clientY+9)+'px)';
      const elt=doc.elementFromPoint(e.clientX,e.clientY),b=getSlot(elt);
      a.ghost.classList.toggle('sv-throw',!!onDrop&&!(a.from.kind==='pack'&&isLocked(a.from.index))&&outsideInventory(host,elt,e.clientX,e.clientY));
      const next=b&&b!==a.button&&!['output','held'].includes(b.dataset.svKind)?b:null;
      if(next!==a.over){a.over?.classList.remove('sv-over');next?.classList.add('sv-over');a.over=next;}
      e.preventDefault();
    },{...opt,passive:false});
    doc.addEventListener('pointerup',e=>{
      const a=active;if(!a||e.pointerId!==a.id)return;
      if(e.button!==a.mouseButton)return;
      const elt=doc.elementFromPoint(e.clientX,e.clientY),b=getSlot(elt);
      const dragging=Boolean(a.ghost);cancel();
      const note=msg=>{const status=host.querySelector('.sv-status');if(status){status.classList.remove('sv-tap-instruction');status.textContent=msg;}};
      if(dragging&&!b&&onDrop&&outsideInventory(host,elt,e.clientX,e.clientY)){
        if(a.from.kind==='pack'&&isLocked(a.from.index)){
          a.button.focus({preventScroll:true});note('Locked slot. Unlock it before dropping items.');return;
        }
        const dropped=dropSlotStack(a.from,a.portion);
        if(!dropped)a.button.focus({preventScroll:true});
        return;
      }
      if(!dragging&&!a.moved&&!a.touch&&a.mouseButton===0&&e.shiftKey&&b===a.button&&a.filled){
        touchSource=null;
        const moved=a.from.kind==='pack'?quickPack(a.from.index):a.from.kind==='output'?takeOutput(true):false;
        if(!moved)note('No room to quick-move that stack.');
        return;
      }
      if(dragging||!a.touch){
        const wasSelected=touchSource;touchSource=null;
        const valid=dragging&&b&&b!==a.button&&!["output","held"].includes(b.dataset.svKind);
        if(valid&&moveStack(a.from,read(b),a.portion))return;
        if(wasSelected)render();
        if(valid)note("That stack does not fit there.");
        return;
      }
      if(a.moved||b!==a.button)return;
      if(touchSource?.key===b.dataset.svKey){touchSource=null;render();return;}
      if(touchSource&&!["output","held"].includes(a.from.kind)){
        const source=touchSource;touchSource=null;
        if(moveStack(source.ref,a.from,splitMode))return;
        touchSource=source;note("That stack does not fit there. Tap the highlighted slot to cancel.");
        return;
      }
      if(a.filled){touchSource={ref:a.from,key:b.dataset.svKey};render();}
    },{...opt,capture:true});
    doc.addEventListener('pointercancel',e=>{if(e.pointerId===active?.id)cancel();},opt);
    host.addEventListener('lostpointercapture',e=>{if(e.target===host&&e.pointerId===active?.id)cancel();},opt);
    doc.defaultView.addEventListener('blur',cancel,opt);
    host.addEventListener('contextmenu',e=>e.preventDefault(),opt);
    return {cancel,dispose(){mouse.dispose();cancel();ctl.abort();}};
  }

  function render() {
    if (!panel) return;
    dragUI?.cancel();
    const oldBook=panel.querySelector('.sv-book');if(oldBook?.classList.contains('sv-creative-book'))creativeScroll=oldBook.scrollTop;else if(oldBook)recipeScroll=oldBook.scrollTop;catalogView?.dispose();catalogView=null;
    const doc=panel.ownerDocument;
    const el=(type,cls,content='')=>{
      const node=doc.createElement(type);
      if (cls) node.className=cls;
      if (content) node.textContent=content;
      return node;
    };
    const describe=id=>{
      const value=describeItem(id);
      return typeof value==='string' && value ? value : id.replaceAll('_',' ');
    };
    function appendIcon(parent,id){
      const source=iconSource?.(id);
      if(source){
        const icon=el('img');icon.width=icon.height=16;icon.alt='';icon.draggable=false;icon.src=source;
        if(blockIcon?.(id))icon.style.imageRendering='auto';
        icon.setAttribute('aria-hidden','true');parent.append(icon);return true;
      }
      if(!drawIcon)return false;
      const icon=el('canvas');icon.width=icon.height=16;
      if(drawIcon(icon,id)===false)return false;
      icon.setAttribute('aria-hidden','true');parent.append(icon);return true;
    }
    function appendSilhouette(parent,id){
      const canvas=el('canvas','sv-recipe-silhouette');canvas.width=canvas.height=32;
      canvas.setAttribute('aria-hidden','true');parent.append(canvas);
      const source=iconSource?.(id);
      let cached=silhouettes.get(id);
      if(!cached||cached.source!==source){
        // The original icon exists only in a detached image; the DOM receives only black pixels.
        const raster=el('canvas');raster.width=raster.height=32;
        const ctx=raster.getContext('2d');
        const paint=()=>{
          ctx.globalCompositeOperation='source-in';ctx.fillStyle='#000000';ctx.fillRect(0,0,32,32);
          return raster;
        };
        const fallback=()=>{drawIcon?.(raster,id);return paint();};
        const pixels=source?new Promise(resolve=>{
          const image=el('img');
          image.onload=()=>{ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,32,32);resolve(paint());};
          image.onerror=()=>resolve(fallback());image.src=source;
        }):Promise.resolve(fallback());
        cached={source,pixels};silhouettes.set(id,cached);
      }
      cached.pixels.then(raster=>{if(canvas.isConnected)canvas.getContext('2d').drawImage(raster,0,0);});
    }
    const itemView=(button,slot)=>{
      if (!slot) return;
      const name=describe(slot.id);
      const max=toolLife(slot.id),left=max-(slot.wear??0);
      button.title=max?name+' / '+left+' of '+max+' condition':name;
      button.dataset.itemName=name;
      const wood=craftRecovery(slot),metal=meltRecovery(slot);
      const salvage=wood??metal;
      if(salvage)button.title+=' / '+(wood?'Recover at crafting table':'Melt in furnace')+': '+(salvage.count?salvage.count+' x '+describe(salvage.id):salvage.cost>slot.count?'needs '+salvage.cost+' items':'too worn');
      if(max&&slot.wear){const meter=el('i','tool-condition sv-condition');meter.style.setProperty('--condition',(100*left/max)+'%');button.append(meter);}
      if(!appendIcon(button,slot.id))button.append(el('span','sv-fallback','?'));
      if (slot.count>1) button.append(el('span','sv-count',String(slot.count)));
    };
    const focusKey=panel.contains(doc.activeElement) ? doc.activeElement.dataset.svKey : null;
    const priorSearch=['recipe-search','creative-search'].includes(focusKey)?[doc.activeElement.selectionStart,doc.activeElement.selectionEnd]:null;
    const root=el('div','sv-inventory');
    const button=(cls,label,key)=>{
      const b=el('button',cls);
      b.type='button';
      b.dataset.svKey=key;
      b.setAttribute('aria-label',label);
      return b;
    };
    const dropSlot=(node,kind,index,item)=>{
      node.dataset.svKind=kind;node.dataset.svIndex=index;node.dataset.svFilled=String(Boolean(item));itemView(node,item);
      if(touchSource?.key===node.dataset.svKey){
        if(item){node.classList.add('sv-tap-selected');node.setAttribute('aria-pressed','true');}
        else touchSource=null;
      }
      return node;
    };
    const makeSlot=(item,kind,index)=>{
      const b=button('sv-slot',`${kind} ${index+1}: ${item ? describe(item.id)+' ×'+item.count : 'empty'}`,kind+index);
      dropSlot(b,kind,index,item);
      if(kind==='pack'&&isLocked(index)){b.dataset.packLocked='true';b.setAttribute('aria-label',b.getAttribute('aria-label')+' / Locked');}
      return b;
    };

    const split=button('sv-control','Move one item at a time','split');
    split.textContent='Move one';split.setAttribute('aria-pressed',String(splitMode));
    split.addEventListener('click',()=>{splitMode=!splitMode;render();});
    const work=el('div','sv-work'),bar=el('div','sv-header');
    bar.append(split);
    const top=el('div','sv-worktop'),craft=el('section','sv-craft-card'),flow=el('div','sv-crafting'),grid=el('div','sv-grid');
    grid.style.setProperty('--sv-grid-cols',String(mountedSize));
    grids[mountedSize].forEach((s,i)=>grid.append(makeSlot(s,'grid',i)));
    const match=findRecipe(grids[mountedSize],mountedSize),crafted=match?.recipe,links=craftingLinks(mountedSize);
    const preview=crafted?{...crafted,count:crafted.count}:null;
    const result=dropSlot(button('sv-slot sv-output',crafted?'Take '+describe(crafted.id):'No recipe output','output'),'output',0,preview);
    result.disabled=!crafted;
    if(crafted?.refinish){result.title='Refinish '+crafted.count+' with '+(crafted.materialCost??1)+' material';result.setAttribute('aria-label', result.title+': '+describe(crafted.id));}
    const resultBox=el("div","sv-result");resultBox.append(result);
    flow.append(grid,el('span','sv-arrow','\u2192'),resultBox);
    const craftHeader=el("div","sv-craft-heading");
    craftHeader.append(el("h3","","Crafting"));
    craft.append(craftHeader,flow);
    if(links.ids.length){
      craft.append(el('span','sv-muted sv-linked-summary',
        'Linked chests: '+links.ids.length+' / Recipe book can fill from them'));
    }
    if(crafted?.refinish)craft.append(el('span','sv-muted','Refinish '+crafted.count.toLocaleString()+' with '+(crafted.materialCost??1)+' material'));
    else if(mountedSize===3)craft.append(el('span','sv-muted',crafted?.recovery?'Recover '+crafted.count+' x '+describe(crafted.id):'Recover materials: put one stack in the grid. Metal gear goes in the furnace.'));
    const armor=el('section','sv-armor'),gear=el('div','sv-gear'),armorLabel=el('div','sv-armor-label');
    armorLabel.append(el('h3','','Equipment'),el('span','sv-muted',armorGuard(equipment)*100/GUARD_STEPS+'% guard'));
    armor.append(armorLabel,gear);
    const status=el('div','sv-status');status.setAttribute('role','status');
    for(const [i,piece] of ARMOR.entries()){
      const item=equipment[i],group=el('div','sv-armor-piece');
      const slot=dropSlot(button('sv-slot',piece.slot+': '+(item?piece.name:'empty'),'armor-'+piece.part),'armor',i,item);
      if(!item)slot.append(el('span','sv-armor-empty',piece.slot));
      group.append(slot);gear.append(group);
    }

    const off=dropSlot(button('sv-slot sv-offhand',offhand?'Offhand: '+describe(offhand.id):'Offhand empty','offhand'),'offhand',0,offhand);
    if(!offhand)off.append(el('span','sv-armor-empty','Left'));
    armor.append(off);off.parentElement?.classList.add("sv-has-offhand");
    // An old cursor stack stays visible and draggable rather than becoming orphaned.
    if(held){
      const recovery=el("div","sv-held");
      recovery.append(dropSlot(button("sv-slot","Unplaced: "+describe(held.id),"held"),"held",0,held));
      armor.append(recovery);
    }
    window.wildgridHomeAvatar?.mountGear(panel,armor);
    top.append(armor,craft);
    const pack=el('div','sv-pack'),hotbar=el('div','sv-pack');
    for(let i=9;i<45;i++)pack.append(makeSlot(slots[i],'pack',i));
    for(let i=0;i<9;i++)hotbar.append(makeSlot(slots[i],'pack',i));
    const storage=el('div','sv-storage');
    storage.append(el('h4','','Inventory'),pack,el('h4','','Hotbar'),hotbar);
    storage.append(status);work.append(bar,top,storage);
    const sidebar=el('aside','sv-recipe-card');sidebar.id='sv-recipe-book';
    let rail=null;if(creativeItems){
      sidebar.classList.add('sv-has-catalog-rail');rail=el('nav','sv-catalog-rail');rail.setAttribute('aria-label','Creative catalog and recipes');
      for(const [id,label,icon] of [['items','Creative catalog','chest'],['recipes','Recipes','book']]){const b=button('sv-control sv-catalog-rail-btn',label,'creative-tab-'+id);b.title=label;b.dataset.creativeTab=id;b.setAttribute('aria-pressed',String(creativeTab===id));appendIcon(b,icon);b.onclick=()=>{creativeTab=id;render()};rail.append(b);}rail.append(el('div','sv-rail-divider'));sidebar.append(rail);
    }
    if(creativeItems&&creativeTab==='items'){
      const search=el('input','sv-search');search.type='search';search.placeholder='Find an item...';search.value=creativeQuery;search.dataset.svKey='creative-search';search.classList.add('sv-creative-search');search.setAttribute('aria-label','Search creative items');
      const tabs=el('div','sv-catalog-rail-categories');const list=el('div','sv-book sv-creative-book');list.setAttribute('aria-label','Creative items');
      const head=el('div','sv-book-heading'),count=el('span','sv-book-summary'),categoryTitle=el('h3','sv-catalog-title','Creative catalog');const discard=button('sv-control','Discard cursor item','creative-discard');discard.textContent='Discard held';discard.disabled=!held;discard.onclick=creativeDiscard;head.append(count,discard);
      catalogView=createVirtualCatalog(list,i=>{const b=button('sv-slot sv-creative-item',i.name,'creative-'+i.id);b.dataset.catalogId=i.id;b.dataset.itemName=i.name;b.title=i.name;appendIcon(b,i.id);b.onclick=e=>creativePick(i.id,e.shiftKey);return b;});
      const filter=(reset=true)=>{const q=creativeQuery.trim().toLowerCase(),matches=creativeEntries.filter(i=>(creativeCategory==='all'||i.category===creativeCategory)&&(!q||i.id.includes(q)||i.search.includes(q)));if(reset)creativeScroll=0;categoryTitle.textContent=CREATIVE_TABS.find(([id])=>id===creativeCategory)?.[1]??'Creative catalog';count.textContent=matches.length+(matches.length===1?' item':' items');catalogView.setItems(matches,reset);};
      for(const [id,label,icon] of CREATIVE_TABS){const b=button('sv-control sv-catalog-rail-btn',label,'creative-category-'+id);b.title=label;appendIcon(b,icon);b.dataset.category=id;b.setAttribute('aria-pressed',String(id===creativeCategory));b.onclick=()=>{creativeCategory=id;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n.dataset.category===id));filter()};tabs.append(b);}search.addEventListener('input',()=>{creativeQuery=search.value;filter()});filter(false);rail.append(tabs);sidebar.append(categoryTitle,search,head,list);
    }else {
      const search=el('input','sv-search');search.type='search';search.placeholder='Find a recipe...';search.value=query;
      search.setAttribute('aria-label','Search recipes');search.dataset.svKey='recipe-search';
      search.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();sidebar.querySelector('.sv-book-tab[aria-pressed=true]')?.focus({preventScroll:true});}});
      const tabs=el('div','sv-book-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Recipe categories');
      const heading=el('div','sv-book-heading'),summary=el('span','sv-book-summary');
      const inspect=button('sv-control sv-inspect-toggle','Toggle read-only recipe inspection','recipe-inspect-mode');
      inspect.textContent=inspecting?'Inspecting':'Inspect';inspect.setAttribute('aria-pressed',String(inspecting));
      inspect.addEventListener('click',()=>{inspecting=!inspecting;render();});
      heading.append(el('h3','','Recipe book'),summary,inspect);
      const details=el('section','sv-recipe-inspector');details.hidden=!inspecting;
      details.setAttribute('aria-label','Recipe ingredients');
      const book=el('div','sv-book sv-virtual-recipes'),notFound=el('div','sv-book-empty','No matching recipes.');
      book.setAttribute('role','region');book.setAttribute('aria-label','Recipes');book.tabIndex=0;book.dataset.svKey='recipe-list';
      const entries=[];
      const stock=[...slots,...grids[mountedSize],...links.ids.flatMap(id=>chests.get(id)??[])];
      const ingredientRows=recipe=>recipeStock(recipe.rows,stock,planks);
      // A necessary-only inventory check avoids allocating transfer plans for
      // recipes with absent materials; the exact planner still decides readiness.
      const stockCounts=new Map();
      for(const item of stock)if(item)stockCounts.set(item.id,(stockCounts.get(item.id)??0)+item.count);
      const anyPlanks=planks.reduce((n,id)=>n+(stockCounts.get(id)??0),0);
      const possible=recipe=>recipe.rows.every(row=>row.every(id=>id==='.'||(id==='plank'?anyPlanks>0:stockCounts.has(id))));
      const missing=rows=>rows.reduce((n,r)=>n+Math.max(0,r.need-r.have),0);
      const estimates=new Map();
      function estimate(variants){
        // Only calculate batch limits for a hovered or inspected recipe.
        const key=variants.length===1?variants[0]:variants;
        if(estimates.has(key))return estimates.get(key);
        const canStage=bestRecipePlan(variants,mountedSize,links);
        const staged=variants.includes(crafted)?queued*crafted.count:0;
        const result=canStage&&canStage.count*canStage.recipe.count>=staged
          ?{recipe:canStage.recipe,count:canStage.count*canStage.recipe.count}
          :{recipe:staged?crafted:null,count:staged};
        estimates.set(key,result);return result;
      }
      function ingredientsList(rows){
        const list=el('ul','sv-ingredient-list');
        for(const {id,have,need} of rows){
          const row=el('li');row.dataset.ingredient=id;row.dataset.missing=String(have<need);
          const name=el('span','sv-ingredient-name'),icon=el('span','sv-ingredient-icon');
          appendIcon(icon,id==='plank'?planks[0]:id);
          name.append(icon,el('span','',id==='plank'?'Any planks':describe(id)));
          row.append(name,el('b','',have+' / '+need));list.append(row);
        }
        return list;
      }
      const tip=el('div','sv-recipe-tooltip');tip.hidden=true;tip.setAttribute('role','tooltip');
      tip.id='sv-recipe-hover-tip';root.append(tip);
      let tipOwner=null;
      function hideTip(){
        tipOwner?.removeAttribute('aria-describedby');tipOwner=null;tip.hidden=true;
      }
      root.addEventListener('scroll',hideTip,true);
      function showTip(b,variants,available,name,event){
        if(event.pointerType==='touch'||(event.type==='focus'&&!b.matches(':focus-visible')))return;
        const result=estimate(variants);
        const recipe=result.recipe??available?.recipe??variants.reduce((best,r)=>missing(ingredientRows(r))<missing(ingredientRows(best))?r:best);
        hideTip();tipOwner=b;b.setAttribute('aria-describedby',tip.id);
        tip.replaceChildren(el('strong','',name),
          el('p','sv-craftable-quantity','Can craft: '+result.count+' items ('+recipe.count+' per craft)'),
          el('small','','Available / Needed'+(links.ids.length?' / Includes linked chests':'')),
          ingredientsList(ingredientRows(recipe)),
          el('small','',pinned===recipe.id?'Pinned / Right-click to unpin':inspecting?'Click to inspect / Right-click to pin':'Shift-click: max / Right-click to pin'));
        tip.hidden=false;
        const box=b.getBoundingClientRect(),view=doc.defaultView,pad=6;
        const x=event.type==='pointerenter'?event.clientX:box.right;
        const y=event.type==='pointerenter'?event.clientY:box.bottom;
        tip.style.left=Math.max(pad,Math.min(x+12,view.innerWidth-tip.offsetWidth-pad))+'px';
        tip.style.top=Math.max(pad,Math.min(y+12,view.innerHeight-tip.offsetHeight-pad))+'px';
      }
      let discoveredNow=false;
      for(const item of [...slots,...equipment,offhand,held])if(item&&discover(item.id))discoveredNow=true;
      for(const [id,alternatives] of recipeGroups){
        const variants=alternatives.filter(r=>fitsGrid(r,mountedSize));
        if(!variants.length)continue;
        const available=availableRecipe(id,mountedSize,crafted??null,links,possible),ready=!!available,usesChest=!!available?.plan?.debit.size;
        if((ready||favorites.has(id))&&discover(id))discoveredNow=true;
        const group=recipeCategory(id);
        if(!discovered.has(id)){
          // IDs stay in the closure, never in an undiscovered tile's attributes.
          entries.push({id,group,ready:false,favorite:false,unknown:true});
          continue;
        }
        const name=describe(id);
        entries.push({id,name,group,ready,favorite:favorites.has(id),variants,available,usesChest,search:(name+' '+id.replaceAll('_',' ')).toLowerCase()});
      }
      if(discoveredNow)save();
      entries.sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(!!a.unknown)-Number(!!b.unknown)||Number(b.favorite)-Number(a.favorite));
      catalogView=createVirtualCatalog(book,item=>{
        const {id,name,group,ready,favorite,variants,available,usesChest}=item;
        if(item.unknown){
          const entry=el('div','sv-book-entry');
          const b=el('button','sv-recipe sv-recipe-unknown');b.type='button';b.disabled=true;
          b.setAttribute('aria-label','Undiscovered recipe');
          b.title='Undiscovered recipe';
          b.dataset.craftable='false';
          appendSilhouette(b,id);
          const badge=el('span','sv-recipe-unavailable','\u00d7');
          badge.setAttribute('aria-hidden','true');b.append(badge);entry.append(b);
          entry.tabIndex=-1;entry.setAttribute('aria-label','Undiscovered recipe');
          return entry;
        }
        const availability=ready?' (craftable)':' (missing ingredients or space)';
        const b=button('sv-recipe'+(ready?' sv-recipe-ready':''),name+availability,'recipe-'+id);
        if(inspecting){
          b.setAttribute('aria-label','Inspect '+name+availability);
          b.setAttribute('aria-pressed',String(inspected===id));
        }
        b.dataset.recipeCategory=group;b.dataset.craftable=String(ready);b.dataset.linkedChest=String(usesChest);
        appendIcon(b,id);
        if(!ready){
          const badge=el('span','sv-recipe-unavailable','\u00d7');
          badge.setAttribute('aria-hidden','true');b.append(badge);
        }
        b.dataset.pinned=String(pinned===id);
        b.addEventListener('contextmenu',event=>{event.preventDefault();pinRecipe(id);});
        if(pinned===id){
          const dot=el('span','sv-recipe-pin');dot.setAttribute('aria-hidden','true');b.append(dot);
          b.setAttribute('aria-label',b.getAttribute('aria-label')+' (pinned)');
        }
        for(const type of ['pointerenter','focus'])b.addEventListener(type,event=>showTip(b,variants,available,name,event));
        for(const type of ['pointerleave','blur'])b.addEventListener(type,()=>{if(tipOwner===b)hideTip();});
        b.addEventListener('click',event=>{
          if(inspecting){
            if(inspected!==id){inspected=id;option=-1;}
            render();
            panel.querySelector('.sv-recipe-inspector')?.scrollIntoView({block:'nearest'});
            return;
          }
          const selected=touchSource;touchSource=null;
          if(!autofill(id,mountedSize,event.shiftKey?'max':'add')){touchSource=selected;status.textContent='Not enough ingredients or room in the pack.';return;}
          // Keep the recipe card in reach for consecutive taps on narrow screens.
        });
        const entry=el('div','sv-book-entry');
        const star=button('sv-recipe-star',(favorite?'Unfavorite ':'Favorite ')+name,'favorite-'+id);
        star.textContent=favorite?'★':'☆';star.title=(favorite?'Unfavorite ':'Favorite ')+name;
        star.setAttribute('aria-pressed',String(favorite));
        star.addEventListener('click',()=>{
          if(!favorites.toggle(id)){status.textContent='Could not save favorite. The list may be full.';return;}
          render();
          // Keep navigation within the book when an entry disappears from Favorites.
          if(category==='favorites'&&favorite)panel.querySelector('[data-sv-key="recipe-tab-favorites"]')?.focus({preventScroll:true});
        });
        entry.append(b,star);
        return entry;
      },{focusCard:entry=>entry.querySelector('.sv-recipe:not(:disabled)')??entry});
      if(inspecting){
        const entry=entries.find(e=>!e.unknown&&e.id===inspected);
        if(!entry)details.append(el('p','','Pick a recipe to see what you have. Inspection never moves items.'));
        else{
          const {name,variants,available}=entry;
          const variantsStock=variants.map(ingredientRows);
          const most=estimate(variants).recipe??available?.recipe;
          const best=most?variants.indexOf(most):variantsStock.reduce((best,r,i)=>missing(r)<missing(variantsStock[best])?i:best,0);
          const use=option>=0&&option<variants.length?option:Math.max(0,best);
          const head=el('div','sv-inspector-head');head.append(el('strong','',name+' / '+variants[use].count+' per craft'));
          if(variants.length>1){
            const selector=el('select');selector.setAttribute('aria-label','Recipe variant');selector.dataset.svKey='recipe-inspect-variant';
            variants.forEach((_,i)=>{const p=el('option','','Option '+(i+1));p.value=String(i);selector.append(p);});
            selector.value=String(use);selector.addEventListener('change',()=>{option=Number(selector.value);render();});head.append(selector);
          }
          const quantityLabel=el('p','sv-craftable-quantity','Can craft: '+estimate([variants[use]]).count+' items');
          const list=ingredientsList(variantsStock[use]);
          const pin=button('sv-control',pinned===inspected?'Unpin recipe':'Pin recipe to HUD','pin-inspected');pin.textContent=pinned===inspected?'Unpin':'Pin to HUD';pin.onclick=()=>pinRecipe(inspected);head.append(pin);
          details.append(head,quantityLabel,el('p','','Available / Needed (one craft)'+(links.ids.length?' / Includes linked chests':'')),list);
          const planner=el('details','sv-planner');planner.append(el('summary','','Plan ingredients'));
          const quantity=el('input');quantity.type='number';quantity.min='1';quantity.max='9999';quantity.value=String(variants[use].count);quantity.setAttribute('aria-label','Desired output count');
          const report=el('div','sv-plan-report');
          const label=el('label','','Desired items ');label.append(quantity);planner.append(label,report);
          const paintPlan=()=>{
            const p=planRecipeInputs(variants[use],Number(quantity.value),stock,recipeGroups,planks);
            const describeNeed=([id,n])=>n.toLocaleString()+' × '+(id==='plank'?'Any planks':describe(id));
            report.replaceChildren(el('p','',p.batches+' crafts → '+p.total+' items'),el('p','','Make first: '+(p.steps.map(describeNeed).join(', ')||'none')),el('p','','Still missing: '+(p.missing.map(describeNeed).join(', ')||'none')));
            if(p.limited)report.append(el('small','','Deep recipes stop at the last material shown.'));
          };
          planner.ontoggle=()=>{if(planner.open)paintPlan();};quantity.oninput=paintPlan;details.append(planner);
          if(!missing(variantsStock[use])&&!estimate([variants[use]]).count)details.append(el('p','','Ingredients ready; make space in your pack to queue this recipe.'));
        }
      }
      const tabButtons=[];
      function filter(reset=false){
        const term=query.trim().toLowerCase();
        const matches=entries.filter(entry=>(category==='all'||category==='favorites'&&entry.favorite||entry.group===category)&&(!term||!entry.unknown&&entry.search.includes(term)));
        const total=matches.length,ready=matches.reduce((n,e)=>n+Number(e.ready),0);
        notFound.textContent=category==='favorites'&&!term?'No favorite recipes in this grid yet. Star recipes in All.':'No matching recipes.';
        notFound.hidden=total>0;book.hidden=!total;
        summary.textContent=ready+' / '+total+' craftable';
        for(const [id,tab] of tabButtons)tab.setAttribute('aria-pressed',String(category===id));
        if(reset)recipeScroll=0;
        catalogView.setItems(matches,reset);
      }
      for(const [id,label] of bookTabs){
        const tab=button('sv-control sv-book-tab',label,'recipe-tab-'+id);tab.title=label;tab.dataset.recipeTab=id;
        const symbol={all:'▦',favorites:'★'};
        const icons={all:'book',building:'cobblestone',gear:'iron_pickaxe',materials:'iron_ingot',utility:'crafting_table',farming:'berry_seed'};
        if(!icons[id]||!appendIcon(tab,icons[id]))tab.textContent=id==='favorites'?'★':symbol[id]??label[0];
        tab.addEventListener('click',()=>{category=id;filter(true);});
        tabs.append(tab);tabButtons.push([id,tab]);
      }
      search.addEventListener('input',()=>{query=search.value;filter(true);});filter();
      const note=el('details','sv-book-tip');
      note.append(el('summary','','Refinish furniture'),el('p','sv-muted','Change doors or lanterns: put the item stack and one wood or iron material in the grid.'));
      if(rail){tabs.classList.add('sv-catalog-rail-categories');for(const b of tabs.children)b.classList.add('sv-catalog-rail-btn');rail.append(tabs);sidebar.append(heading,search,details,book,notFound,note);}else sidebar.append(heading,search,tabs,details,book,notFound,note);
    }
    root.dataset.recipes='true';
    root.append(sidebar,work);panel.replaceChildren(root);
    const newBook=sidebar.querySelector('.sv-book');if(catalogView)catalogView.refresh(newBook?.classList.contains('sv-creative-book')?creativeScroll:recipeScroll);else if(newBook)newBook.scrollTop=recipeScroll;
    if(focusKey){
      const focused=[...root.querySelectorAll('[data-sv-key]')].find(b=>b.dataset.svKey===focusKey&&!b.closest('[hidden]'));
      focused?.focus({preventScroll:true});
      if(priorSearch&&focused?.type==='search')focused.setSelectionRange(...priorSearch);
    }
  }
  return {slots,creativeSlots,creativePick,creativeDiscard,cutterStock,cutMaterial,npcPack,commitNpcPacks,npcChestPut,npcChestTake,npcDelivered,npcExchange,beginRoomTransfer,completeRoomTransfer,get roomTransfer(){return roomTransfer&&{...roomTransfer,stack:copy(roomTransfer.stack)};},pinRecipe,pinnedRecipe,cursorMove,cursorAccepts,spreadHeld,stationCursorExchange,stowHeld,isLocked,toggleSlotLock,add,addExact,consume,useTool,countCarried,clearCarried,transferDeathLoot,repairs,repairEquipment,chestSlots,roomChestWrite,roomChestQuickPut,takeBrokenChest,chestNonempty,relocateChests,transferChest,sortStorage,quickStackChest,mount,unmount,reset,save,transfer,moveStack,dropSlotStack,autofill,takeOutput,
    equip,wearArmor,swapOffhand,exchangeHand,refillHand,returnInputs,spend,withdraw,addStack,stationExchange,stationInsert,quickPack,swapPackHotbar,get offhand(){return copy(offhand);},get offhandId(){return offhand?.id;},get equipment(){return equipment.map(copy);},get armorMask(){return equipment.reduce((mask,item,i)=>item?mask|(1<<i):mask,0);},get guard(){return armorGuard(equipment);},
    get held(){return copy(held);},
    getGrid:(size=mountedSize)=>grids[size]?.map(copy),
  };
}







