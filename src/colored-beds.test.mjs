import assert from 'node:assert/strict';
import {BED_ITEM,COLORED_BEDS,BED_PARTS,BED_HEIGHT,bedPart,bedID,isBed,isBedItem,bedPlacement,bedPair,inventoryBlock,furnitureMesh,bedItemMesh,worldFurnitureBounds,drawColoredBedTile,colorBedTile} from './survival/furniture.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {RECIPES} from './survival/crafting-recipes.js';
import {PLANK_IDS,BUILDING_ONLY_WOODS,WOOD_FAMILIES} from './survival/wood-families.js';
import {buildingFixtureInfo} from './survival/building-fixtures.js';
import {isDoorItem} from './survival/architecture.js';
for(const [item,name] of [[BED_ITEM,'Camp Bunk'],...COLORED_BEDS.map(x=>[x.id,x.name])]){
 assert.ok(isBedItem(item));assert.ok(BLOCK_BY_ID.get(item)?.partial);
 for(let d=0;d<4;d++){
  const rows=bedPlacement(2,10,4,d*Math.PI/2,()=>true,item);
  assert.equal(rows.length,2);const read=(x,y,z)=>rows.find(r=>r[0]===x&&r[1]===y&&r[2]===z)?.[3];
  for(const [x,y,z,id] of rows){assert.ok(isBed(id)&&BED_PARTS.includes(id)&&BLOCK_BY_ID.get(id).internal);assert.equal(inventoryBlock(id),item);assert.deepEqual(bedPair(x,y,z,id,read).anchor,rows[1].slice(0,3));assert.ok(bedPair(x,y,z,id,read).partner);assert.equal(worldFurnitureBounds(id)[4],BED_HEIGHT);const m=furnitureMesh(id);assert.equal(m.dir,d);assert.ok(m.boxes.length>=4);for(const box of m.boxes)for(const tile of Object.values(box.tile??{}))assert.ok(BLOCK_TEXTURE_NAMES.includes(tile),tile);}
  assert.equal(bedPlacement(2,10,4,d*Math.PI/2,(x,y,z)=>x===2&&z===4,item),null);
  const mixed=(x,y,z)=>read(x,y,z)?.replace(item,item===BED_ITEM?'red_bed':BED_ITEM);assert.equal(bedPair(...rows[0].slice(0,3),rows[0][3],mixed).partner,null);
 }
 assert.ok(bedItemMesh(item).boxes.length===8);
 if(item!==BED_ITEM){assert.ok(RECIPES.some(r=>r.id===item));for(const part of ['head','foot','edge']){const tile=colorBedTile(item,part);assert.ok(BLOCK_TEXTURE_NAMES.includes(tile));let n=0;assert.equal(drawColoredBedTile(tile,{fillRect(x,y,w,h){assert.ok(x>=0&&y>=0&&x+w<=16&&y+h<=16);n++;}}),true);assert.ok(n>15);}}
}
for(const [id] of BUILDING_ONLY_WOODS){assert.ok(PLANK_IDS.includes(id+'_planks'));assert.ok(!WOOD_FAMILIES.some(x=>x[0]===id));assert.ok(BLOCK_BY_ID.has(id+'_fence'));assert.ok(buildingFixtureInfo(id+'_gate')||buildingFixtureInfo(id+'_fence_gate'));assert.ok(isDoorItem(id+'_door'));for(const type of ['fence','fence_gate','trapdoor','sign','door','window','lantern','button','pressure_plate'])assert.ok(BLOCK_BY_ID.has(id+'_'+type),id+'_'+type);}
console.log('16 colored beds: 4 rotations each, consistent two-part color, meshes, hitboxes and new timber fixtures.');

import {forgeFuelAccepts} from './survival/survival-furnace.js';
import {fireFuel} from './world/world-fire.js';
for(const id of ['crimson_planks','warped_planks','crimson_planks_slab','warped_planks_stairs'])assert.equal(fireFuel(id),0);
assert.equal(forgeFuelAccepts('crimson_planks'),false);assert.equal(forgeFuelAccepts('warped_planks'),false);assert.equal(forgeFuelAccepts('bamboo_planks'),true);
