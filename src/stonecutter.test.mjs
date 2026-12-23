import assert from 'node:assert/strict';
import {cutterInputs,cutterRecipes,cutterRecipe,STONECUTTER} from './survival/stonecutter.js';
import {fixtureMesh,fixtureItemMesh,drawFixtureTile} from './survival/architecture.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {createSurvivalInventory,findRecipe} from './ui/survival-inventory.js';
import {miningRule} from './survival/survival-mining.js';
const count=(bag,id)=>bag.slots.reduce((n,s)=>n+(s?.id===id?s.count:0),0);
let methods=0;
for(const id of cutterInputs){
 assert.ok(BLOCK_BY_ID.has(id));
 for(const r of cutterRecipes(id)){assert.ok(BLOCK_BY_ID.has(r.output));assert.ok(r.count>0&&r.count<=2);methods++;}
}
assert.equal(cutterInputs.length,67);assert.equal(cutterRecipe("bamboo_mosaic","bamboo_mosaic_slab"),undefined);assert.equal(cutterRecipe('oak_planks','oak_planks_slab'),undefined);
assert.ok(fixtureMesh(STONECUTTER).boxes.length===5);assert.ok(fixtureItemMesh(STONECUTTER));assert.ok(BLOCK_BY_ID.has(STONECUTTER));
for(const id of ['cutter_base','cutter_table','cutter_blade']){assert.ok(BLOCK_TEXTURE_NAMES.includes(id));assert.ok(drawFixtureTile(id,{fillRect(){}}));}
assert.equal(miningRule(STONECUTTER,'iron_pickaxe').drop,STONECUTTER);
assert.equal(findRecipe([null,{id:'iron_ingot',count:1},null,...Array(3).fill({id:'stone',count:1}),null,null,null],3).recipe.id,STONECUTTER);
let fail=false;const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem(k,v){if(fail)throw Error('disk full');mem.set(k,v);}};
const bag=createSurvivalInventory({storage});
bag.add('stone',10);assert.equal(bag.cutMaterial('stone','stone_slab'),2);assert.equal(count(bag,'stone'),9);assert.equal(count(bag,'stone_slab'),2);
assert.equal(bag.cutMaterial('stone','stone_stairs',true),9);assert.equal(count(bag,'stone'),0);assert.equal(count(bag,'stone_stairs'),9);
bag.add('granite',4);fail=true;assert.equal(bag.cutMaterial('granite','polished_granite',true),0);assert.equal(count(bag,'granite'),4);fail=false;
const idx=bag.slots.findIndex(s=>s?.id==='granite');bag.toggleSlotLock(idx);assert.equal(bag.cutMaterial('granite','granite_slab',true),0);bag.toggleSlotLock(idx);
assert.equal(bag.cutMaterial('granite','polished_granite',true),4);
const full=createSurvivalInventory();for(let i=0;i<45;i++)full.slots[i]={id:'dirt',count:9999};full.slots[0]={id:'stone',count:9999};
assert.equal(full.cutMaterial('stone','stone_slab',true),0);assert.equal(full.slots[0].count,9999);
full.slots[0]={id:'stone',count:100};assert.equal(full.cutMaterial('stone','stone_slab',true),200);
const partial=createSurvivalInventory();for(let i=0;i<45;i++)partial.slots[i]={id:'dirt',count:9999};partial.slots[0]={id:'stone',count:9999};partial.slots[1]={id:'stone_slab',count:9991};
assert.equal(partial.cutMaterial('stone','stone_slab',true),8);assert.equal(partial.slots[0].count,9995);
console.log(cutterInputs.length,'materials,',methods,'operations; atomic survival cutting, locked slots, save rollback, full/partial pack verified');

