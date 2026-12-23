import assert from 'node:assert/strict';
import {EXTRA_WOODS,PLANK_IDS} from './survival/wood-families.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {drawBlockArt} from './art/block-art.js';
import {drawMaterialTile} from './survival/architecture-materials.js';
import {doorPlacement,toggleDoor,fixtureMesh,isLightEmitter} from './survival/architecture.js';
import {lanternMesh,drawLanternFace} from './survival/lantern-art.js';
import {buildingFixturePlacement,toggleFixture,fixtureHitboxes} from './survival/building-fixtures.js';
import {forgeFuelAccepts,forgeFuelSeconds} from './survival/survival-furnace.js';
import {findRecipe,createSurvivalInventory,RECIPES} from './ui/survival-inventory.js';
import {miningRule} from './survival/survival-mining.js';
const ctx={fillRect(){},clearRect(){}};
const storage={getItem(){return null},setItem(){}};
for(const [key] of EXTRA_WOODS){
 const plank=key+'_planks',log=key+'_log';
 assert.ok(BLOCK_BY_ID.has(log));assert.ok(BLOCK_TEXTURE_NAMES.includes(plank));assert.ok(drawBlockArt(plank,ctx));
 assert.equal(findRecipe([{id:log,count:1},null,null,null],2).recipe.id,plank);
 const bag=createSurvivalInventory({storage});bag.add(log,3);assert.ok(bag.autofill(plank,2));assert.ok(bag.takeOutput(true,2));assert.ok(bag.slots.some(s=>s?.id===plank&&s.count===4));
 assert.equal(findRecipe(Array(4).fill({id:plank,count:1}),2).recipe.id,'crafting_table');
 assert.ok(forgeFuelAccepts(plank));assert.equal(forgeFuelSeconds(plank),10);assert.equal(miningRule(plank,'iron_axe').drop,plank);
 for(const id of [plank+'_slab',plank+'_stairs',key+'_fence',key+'_fence_gate',key+'_trapdoor',key+'_door',key+'_lantern']){
  assert.ok(BLOCK_BY_ID.has(id),id);assert.ok(RECIPES.some(r=>r.id===id),id);
 }
 for(const suffix of ['fence_gate','trapdoor']){const id=buildingFixturePlacement(key+'_'+suffix,0,{normal:[0,1,0]});assert.ok(fixtureHitboxes(id).length);assert.ok(fixtureHitboxes(toggleFixture(id)).length);}
 const door=doorPlacement(0,1,0,0,()=>true,key+'_door');const read=(x,y,z)=>door.find(a=>a[0]===x&&a[1]===y&&a[2]===z)?.[3];assert.equal(toggleDoor(0,1,0,door[0][3],read).length,2);assert.ok(fixtureMesh(door[0][3]));
 assert.ok(drawMaterialTile('fixture_'+key+'_door_top_back',ctx));assert.ok(lanternMesh(key+'_lantern'));assert.ok(drawLanternFace('lantern_'+key+'_light',ctx));assert.ok(isLightEmitter(key+'_lantern'));
}
assert.equal(PLANK_IDS.length,13);
console.log('13 plank materials; 10 native tree families; 7 new log crafts, generic craft, fuel, fixtures, doors, lanterns and textures verified.');

