import assert from 'node:assert/strict';
import {MASONRY,MASONRY_ITEMS} from './survival/masonry.js';
import {DYE_COLORS} from './survival/dye-colors.js';
import {BUILDING_FIXTURES,isConnectedFixture,highFence,fixtureHitboxes,buildingFixtureMesh,fenceMask} from './survival/building-fixtures.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {miningRule} from './survival/survival-mining.js';
import {findRecipe,createSurvivalInventory} from './ui/survival-inventory.js';
import {makeFurnaces,FORGE_KEY,forgeResult,validFurnaces} from './survival/survival-furnace.js';
const walls=BUILDING_FIXTURES.filter(d=>d.id.endsWith('_wall'));
assert.equal(walls.length,16);
for(const {id,textures} of walls){
 assert.ok(BLOCK_BY_ID.has(id));assert.ok(BLOCK_TEXTURE_NAMES.includes(textures.all));assert.ok(isConnectedFixture(id));assert.ok(highFence(id));
 for(let mask=0;mask<16;mask++){assert.ok(buildingFixtureMesh(id,mask).boxes.length);assert.ok(fixtureHitboxes(id,mask,true).every(b=>b[4]===1.5));}
 assert.equal(miningRule(id,'iron_pickaxe').drop,id);assert.equal(miningRule(id,null).drop,null);
}
assert.ok(isConnectedFixture('iron_bars'));assert.equal(highFence('iron_bars'),false);
assert.ok(fixtureHitboxes('iron_bars',15,true).every(b=>b[4]===1));
const mask=fenceMask(0,0,0,(x,y,z)=>x===1?'iron_bars':z===-1?'stone_brick_wall':null,()=>false);
assert.equal(mask,3);
for(const [id,,tile] of MASONRY){
 assert.ok(BLOCK_BY_ID.has(id));assert.ok(BLOCK_TEXTURE_NAMES.includes(tile));assert.ok(BLOCK_BY_ID.has(id+'_slab'));assert.ok(BLOCK_BY_ID.has(id+'_stairs'));
 assert.equal(miningRule(id,'iron_pickaxe').drop,id);
}
for(const c of DYE_COLORS){assert.ok(BLOCK_BY_ID.has('color_block_'+c.key+'_slab'));assert.ok(BLOCK_BY_ID.has('color_block_'+c.key+'_stairs'));}
const items=(size,ids)=>Array.from({length:size*size},(_,i)=>ids[i]?{id:ids[i],count:1}:null);
assert.equal(findRecipe(items(2,['clay']),2).recipe.id,'clay_ball');
assert.equal(findRecipe(items(2,Array(4).fill('brick')),2).recipe.id,'brick_block');
assert.equal(findRecipe(items(2,Array(4).fill('stone')),2).recipe.id,'stone_brick');
assert.equal(findRecipe(items(2,['moss_block',null,null,'stone_brick']),2).recipe.id,'mossy_stone_brick');
assert.equal(findRecipe(items(3,Array(6).fill('iron_ingot')),3).recipe.id,'iron_bars');
assert.equal(forgeResult('clay_ball'),'brick');assert.equal(forgeResult('clay'),'terra_cotta');
const data=[['0,201,0',{version:2,burn:0,burnMax:0,input:[{id:'clay_ball',count:4},null,null],out:[null,null,null],progress:[0,0,0],reserve:0,fuelSlot:{id:'coal',count:1}}]];
assert.ok(validFurnaces(data));const mem=new Map([[FORGE_KEY,JSON.stringify(data)]]),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const furnace=makeFurnaces(storage);furnace.load();furnace.step(20.1);assert.equal(furnace.get('0,201,0').out[0].id,'brick');assert.equal(furnace.get('0,201,0').out[0].count,4);
const bag=createSurvivalInventory({storage});bag.add('brick',4);assert.ok(bag.autofill('brick_block',2));assert.ok(bag.takeOutput(true,2));assert.ok(bag.slots.some(s=>s?.id==='brick_block'&&s.count===1));
console.log('16 wall varieties + iron bars, 8 masonry materials + 16 coloured shaped materials, recipes, mining and actual furnace clay-to-brick craft passed.');

assert.equal(forgeResult('stone_brick'),'cracked_stone_brick');
