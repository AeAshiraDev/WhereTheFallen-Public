import assert from 'node:assert/strict';
import {DECOR_SHAPES,decorRecipes} from './survival/catalog-decor.js';
import {buildingShape,buildingMesh,buildingHitboxes,buildingItem,stairPlacement,buildingPreviewFaces,buildingPreviewEdges} from './survival/building-shapes.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {RECIPES} from './survival/crafting-recipes.js';
import {itemArtNames} from './art/item-art.js';
for(const r of DECOR_SHAPES){
 const def=BLOCK_BY_ID.get(r.id);assert.ok(def?.partial&&!def.internal,r.id);
 for(let d=0;d<r.directions;d++){const id=stairPlacement(r.id,d*Math.PI/2,false);assert.equal(buildingItem(id),r.id);assert.ok(BLOCK_BY_ID.has(id));assert.equal(buildingShape(id).dir,d);const mesh=buildingMesh(id);assert.ok(mesh.boxes.length);for(const b of mesh.boxes){assert.ok(b.bounds.every(x=>x>=0&&x<=1));assert.ok([0,1,2].every(i=>b.bounds[i+3]>b.bounds[i]));if(b.tile)for(const tile of Object.values(b.tile))assert.ok(BLOCK_TEXTURE_NAMES.includes(tile),tile);}assert.ok(buildingPreviewFaces([[0,0,0,id]]).length>0);assert.ok(buildingPreviewEdges([[0,0,0,id]]).length>0);}
}
assert.deepEqual(buildingHitboxes('red_carpet'),[[0,0,0,1,1/16,1]]);
assert.equal(Math.max(...buildingHitboxes('rail').map(b=>b[4])),2/16);
assert.notDeepEqual(buildingHitboxes('rail'),buildingHitboxes('rail_dir1'));
for(const [id] of decorRecipes()){const r=RECIPES.find(r=>r.id===id);assert.ok(r,id);for(const a of r.rows.flat())assert.ok(a==='.'||a==='plank'||BLOCK_BY_ID.has(a)||itemArtNames.includes(a),id+' -> '+a);}
console.log(DECOR_SHAPES.length+' decorative items and rotated shapes, valid geometry and recipes.');
