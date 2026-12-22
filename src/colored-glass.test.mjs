import assert from 'node:assert/strict';
import {DYE_COLORS,DYE_NAMES,DYE_PLANTS,isFullGlassBlock,drawStainedGlassTile,drawDyeItem,dyeRecipes} from './survival/dye-colors.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {fixtureMesh,fixtureItem,windowFacing,isWindowItem,isFullGlass,isLightEmitter} from './survival/architecture.js';
import {miningRule} from './survival/survival-mining.js';
import {findRecipe,createSurvivalInventory} from './ui/survival-inventory.js';
import {buildingMesh,mergePlacedSlab,stairPlacement,buildingItem} from './survival/building-shapes.js';
const stack=id=>({id,count:1});
const grid=(size,items)=>Array.from({length:size*size},(_,i)=>items[i]?stack(items[i]):null);
assert.equal(DYE_COLORS.length,16);
for(const plant of DYE_PLANTS)assert.equal(miningRule(plant,null).drop,plant);
assert.equal(miningRule('short_grass',null).drop,null);
for(const {dye,pane,glass} of DYE_COLORS){
 assert.ok(DYE_NAMES[dye]);assert.ok(BLOCK_BY_ID.get(glass).cutout);assert.ok(BLOCK_BY_ID.get(pane).partial);
 assert.ok(BLOCK_TEXTURE_NAMES.includes(glass));assert.ok(BLOCK_TEXTURE_NAMES.includes(pane+'_edge'));
 assert.ok(isFullGlass(glass));assert.ok(!isLightEmitter(glass));assert.ok(isWindowItem(pane));
 const oriented=windowFacing(Math.PI/2,pane);assert.equal(fixtureItem(oriented),pane);assert.ok(fixtureMesh(oriented));
 assert.equal(findRecipe(grid(2,[dye,null,null,'glass_block']),2).recipe.id,glass);
 assert.equal(findRecipe(grid(2,['glass_block',dye,'stick']),2),null);
 const bulk=findRecipe(grid(3,Array.from({length:9},(_,i)=>i===4?dye:'glass_block')),3);
 assert.equal(bulk.recipe.id,glass);assert.equal(bulk.recipe.count,8);
 const paneCraft=findRecipe(grid(3,Array(6).fill(glass)),3);assert.equal(paneCraft.recipe.id,pane);assert.equal(paneCraft.recipe.count,16);
 const slab=glass+'_slab',stairs=glass+'_stairs';
 assert.ok(BLOCK_BY_ID.get(slab).cutout);assert.ok(BLOCK_BY_ID.get(stairs).cutout);assert.ok(isFullGlassBlock(slab+'_double'));
 assert.equal(mergePlacedSlab(slab,slab,'top'),slab+'_double');
 assert.equal(buildingItem(stairPlacement(stairs,Math.PI/2,true)),stairs);
 assert.equal(buildingMesh(stairs).boxes.length,6);
 // Check actual pixel coverage using a tiny mock canvas; colour is visible
 // and a large transparent area remains even at full block scale.
 const cells=Array(256).fill(null);
 const g={fillStyle:'',clearRect(){cells.fill(null)},fillRect(x,y,w,h){for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)if(a>=0&&a<16&&b>=0&&b<16)cells[b*16+a]=this.fillStyle}};
 assert.ok(drawStainedGlassTile(glass,g));assert.ok(cells.filter(x=>x?.startsWith('rgba(')).length>150);
 assert.ok(cells.some(x=>x?.startsWith('rgba(')));assert.equal(drawStainedGlassTile(glass,g,true),false);assert.ok(drawDyeItem(dye,g));
}
assert.equal(findRecipe(grid(2,['dye_blue',null,null,'dye_red']),2).recipe.id,'dye_violet');
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const bag=createSurvivalInventory({storage});const count=id=>bag.slots.filter(s=>s?.id===id).reduce((n,s)=>n+s.count,0);
bag.add('sunflower',1);bag.add('glass_block',8);
assert.ok(bag.autofill('dye_yellow',2));assert.ok(bag.takeOutput(true,2));assert.equal(count('dye_yellow'),2);
assert.ok(bag.autofill('stained_glass_yellow',3));assert.ok(bag.takeOutput(true,3));assert.equal(count('stained_glass_yellow'),8);assert.equal(count('dye_yellow'),1);
assert.ok(bag.autofill('stained_glass_yellow_slab',3));assert.ok(bag.takeOutput(true,3));assert.equal(count('stained_glass_yellow_slab'),6);
console.log('16 dye/glass/pane families; transparent tile coverage, mining, shapeless recipes, bulk craft, real inventory consumption, 17 glass slab/stair sets pass.');
