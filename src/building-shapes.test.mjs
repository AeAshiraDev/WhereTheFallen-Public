import assert from 'node:assert/strict';
import {BUILDING_MATERIALS,buildingDefinitions,buildingShape,buildingItem,buildingMesh,buildingHitboxes,slabPlacement,stairPlacement,resolveStair,mergeSlab,mergePlacedSlab,placementHalf,buildingRecipes} from '../src/survival/building-shapes.js';
import {BLOCK_BY_ID} from '../src/art/block-catalog.js';
import {miningRule} from '../src/survival/survival-mining.js';
import {RECIPES} from '../src/survival/crafting-recipes.js';
for(const [base] of BUILDING_MATERIALS){
 const slab=base+'_slab',stairs=base+'_stairs';
 assert(BLOCK_BY_ID.has(base)); assert(BLOCK_BY_ID.has(slab));assert(BLOCK_BY_ID.has(stairs));
 assert.equal(slabPlacement(slab,'top'),slab+'_top');
 assert.equal(mergeSlab(slab,slab,[0,1,0]),slab+'_double');
 assert.equal(mergeSlab(slab,slab+'_top',[0,-1,0]),slab+'_double');
 assert.equal(mergeSlab(slab,slab,[1,0,0]),null);
 assert.equal(miningRule(slab+'_double','iron_pickaxe').drop,slab);
 for(const top of [false,true])for(let d=0;d<4;d++){
  const id=stairPlacement(stairs,d*Math.PI/2,top);
  assert.equal(buildingItem(id),stairs);assert.equal(buildingHitboxes(id).length,6);
  assert.equal(resolveStair(id,0,0,0,()=>null),id);
 }
}
for(const def of buildingDefinitions()){
 assert(BLOCK_BY_ID.has(def.id));assert(buildingMesh(def.id).boxes.length);
 for(const box of buildingHitboxes(def.id))assert(box.every(n=>n>=0&&n<=1));
}
assert.equal(RECIPES.filter(r=>r.id.endsWith('_slab')||r.id.endsWith('_stairs')).length,BUILDING_MATERIALS.length*2);
const n=stairPlacement('stone_stairs',0,false),e=stairPlacement('stone_stairs',Math.PI/2,false);
assert.equal(buildingShape(resolveStair(n,0,0,0,(x,y,z)=>x===0&&z===-1?e:null)).shape,'outer_right');
assert.equal(buildingShape(resolveStair(n,0,0,0,(x,y,z)=>x===0&&z===1?e:null)).shape,'inner_right');
assert.equal(placementHalf([0,-1,0],.2),'top');
console.log('Building shape checks passed:',BUILDING_MATERIALS.length,'materials,',buildingDefinitions().length,'states');

import {buildingPreviewEdges,buildingPreviewFaces} from './survival/building-shapes.js';
for(const id of ['stone_slab','stone_stairs',stairPlacement('stone_stairs',Math.PI/2,true)]){
 const one=buildingPreviewEdges([[0,0,0,id]]),two=buildingPreviewEdges([[0,0,0,id],[1,0,0,id]]);
 assert(one.length>0&&two.length>0&&one.every(Number.isFinite)&&two.every(Number.isFinite));
 assert(buildingPreviewFaces([[0,0,0,id]]).length>0);
}
assert.equal(buildingPreviewFaces([[0,0,0,'stone_slab'],[1,0,0,'stone_slab']]).length,28*6*3);
console.log('Preview geometry checks passed');

const adjacent=buildingPreviewFaces([[0,0,0,'stone_slab']],0,0,(x,y,z)=>x===0&&y===-1&&z===0?true:null);
assert.equal(adjacent.length, buildingPreviewFaces([[0,0,0,'stone_slab']]).length-4*6*3);
assert.equal(buildingPreviewFaces([[0,0,0,'stone_slab']],0,0,()=>true).length,0);


for(const [base] of BUILDING_MATERIALS){
 const slab=base+'_slab';
 assert.equal(mergePlacedSlab(slab,slab,'top'),slab+'_double');
 assert.equal(mergePlacedSlab(slab,slab+'_top','bottom'),slab+'_double');
 assert.equal(mergePlacedSlab(slab,slab,'bottom'),null);
 assert.equal(mergePlacedSlab(slab,slab+'_double','top'),null);
}
import {planBuildDrag,CREATIVE_BUILD_LINE_LIMIT,CREATIVE_BUILD_DRAG_VOLUME_LIMIT} from './world/build-line.js';
const limits={sideLimit:CREATIVE_BUILD_LINE_LIMIT,volumeLimit:CREATIVE_BUILD_DRAG_VOLUME_LIMIT};
assert.equal(planBuildDrag([0,1,0],[31,1,0],()=>true,()=>false,limits).cells.length,32);
assert.equal(planBuildDrag([0,1,0],[31,1,31],()=>true,()=>false,limits).cells.length,1024);
assert.equal(planBuildDrag([0,1,0],[31,2,31],()=>true,()=>false,limits).cells.length,0);
assert.equal(planBuildDrag([0,1,0],[14,1,0],()=>true,x=>x===5,limits).cells.length,14);
console.log('Complementary slab placement and creative drag limits passed');