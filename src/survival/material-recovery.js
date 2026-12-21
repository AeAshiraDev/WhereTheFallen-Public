import {RECIPES} from './crafting-recipes.js?v=building1';
import {toolLife} from './survival-mining.js?v=building1';
import {validItemStack, STACK_LIMIT} from './item-stack.js?v=kit1';
import {fixtureStyle} from './architecture.js?v=3';

// One material and the exact input/output ratio of the forward recipe.
const craft=new Map(),melt=new Map();
const recoverable=new Set(['crafting_table','wooden_hoe','wooden_pickaxe','wooden_axe','stone_axe','wooden_shovel','stone_shovel','camp_bunk','chest','furnace','stone_pickaxe','stone_sword','sandstone','slate','frostglass_window']);
for(const r of RECIPES){
  const ingredients=r.rows.flat(), fixture=fixtureStyle(r.id);
  const material=ingredients.includes('iron_ingot')?'iron_ingot':fixture?.material??ingredients.find(id=>['plank','cobble','sand','shale','stick'].includes(id));
  if(!material)continue;
  const isMetal=material==='iron_ingot';
  if(!isMetal&&!fixture&&!recoverable.has(r.id))continue;
  const units=fixture?.kind==='door'&&!isMetal?5:ingredients.filter(id=>id===material).length;
  if(!units)continue;
  (isMetal?melt:craft).set(r.id,{id:material==='plank'?'oak_planks':material,units,batch:r.count});
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function refund(r,item,wholeStack){
  if(!r||!validItemStack(item))return null;
  const life=toolLife(item.id),left=life-(item.wear??0);
  const divisor=gcd(r.units,r.batch),cost=r.batch/divisor,perBatch=r.units/divisor;
  if(wholeStack&&!life){
    const n=Math.min(item.count,Math.ceil((STACK_LIMIT+1)*r.batch/r.units)-1);
    const count=Math.floor(n*r.units/r.batch);
    return {id:r.id,count,cost:Math.ceil(Math.max(1,count)*r.batch/r.units)};
  }
  const batches=Number(item.count>=cost);
  const count=life?Math.floor(perBatch*batches*left/life):perBatch*batches;
  return {id:r.id,count,cost:batches?batches*cost:cost};
}
export const craftRecovery=item=>refund(craft.get(item?.id),item,true);
export const meltRecovery=item=>refund(melt.get(item?.id),item,false);
export const meltMaterial=id=>melt.get(id)?.id;

// A bulk finish swaps wood species cheaply, but may not mint a different substrate.
// Wooden doors recover 5 planks per pair, matching the cheapest wood
// substrate (the mixed Outpost Door) that can be refinished.
const plank=id=>id?.endsWith('_planks');
export function refinishMaterialCost(item,target){
  const dest=melt.get(target)??craft.get(target),from=melt.get(item.id)??craft.get(item.id);
  if(!dest)return 1;
  if(dest.id===from?.id||plank(dest.id)&&plank(from?.id))return 1;
  const existing=plank(dest.id)&&item.id==='outpost_door'?2.5:0;
  return Math.max(1,Math.ceil(item.count*(dest.units/dest.batch-existing)));
}

