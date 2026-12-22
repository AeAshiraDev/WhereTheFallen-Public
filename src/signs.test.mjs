import assert from 'node:assert/strict';
import {WOOD_FAMILIES} from './survival/wood-families.js';
import {isSign,buildingFixturePlacement,signSupport,fixtureHitboxes} from './survival/building-fixtures.js';
import {fixtureItem} from './survival/architecture.js';
import {BLOCK_BY_ID} from './art/block-catalog.js';
import {signFace} from './render/sign-text-renderer.js';
import {cleanSignLines,validSignRows,makeSignText} from './survival/sign-text.js';
import {findRecipe} from './ui/survival-inventory.js';
for(const [wood] of WOOD_FAMILIES){
 const item=wood+'_sign',plank=wood+'_planks';
 assert.equal(findRecipe([...Array(6).fill({id:plank,count:1}),null,{id:'stick',count:1},null],3).recipe.id,item);
 for(let i=0;i<4;i++){let id=buildingFixturePlacement(item,i*Math.PI/2,{normal:[0,1,0]});assert.ok(isSign(id)&&BLOCK_BY_ID.has(id));assert.deepEqual(signSupport(id),[0,-1,0]);assert.equal(fixtureItem(id),item);assert.deepEqual(fixtureHitboxes(id,0,true),[]);assert.ok(signFace(id,0,0,0));}
 for(const n of [[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]]){let id=buildingFixturePlacement(item,0,{normal:n});assert.deepEqual(signSupport(id),n.map(v=>v===0?0:-v));assert.deepEqual(signFace(id,0,0,0).normal,n);}
 assert.equal(buildingFixturePlacement(item,0,{normal:[0,-1,0]}),null);
}
assert.equal(cleanSignLines(['<b>text</b>','ก'.repeat(30),'a\u202eb','four','five'])[1].length,26);
const store=makeSignText();assert.ok(store.set(0,201,0,['Main Street','ตลาด']));assert.ok(store.set(480,201,-480,['Far']));
assert.ok(validSignRows(store.serialize()));assert.equal(store.near(0,0).length,1);
const copy=makeSignText();copy.load(store.serialize());assert.deepEqual(copy.get(0,201,0),['Main Street','ตลาด','','']);copy.remove(0,201,0);assert.equal(copy.near(0,0).length,0);
assert.equal(validSignRows([[0,1,0,['a','b','c','d']],[0,1,0,['a','b','c','d']]]),false);
console.log('10 sign materials, ground and wall directions, actual crafting, passable collision, text validation, spatial index, persistence verified.');
