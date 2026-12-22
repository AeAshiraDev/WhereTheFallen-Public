import assert from 'node:assert/strict';
import {BUILDING_FIXTURES,buildingFixtureInfo,buildingFixtureMesh,buildingFixtureItem,buildingFixturePlacement,fenceMask,fixtureHitboxes,toggleFixture,isLadder,ladderContact,stepLadder,ladderSupport} from './survival/building-fixtures.js';
import {fixtureItem,fixtureMesh} from './survival/architecture.js';
import {BLOCK_BY_ID} from './art/block-catalog.js';
import {miningRule} from './survival/survival-mining.js';
import {findRecipe} from './ui/survival-inventory.js';
for(const block of BUILDING_FIXTURES){
 assert.ok(BLOCK_BY_ID.has(block.id));assert.ok(fixtureMesh(block.id));assert.equal(fixtureItem(block.id),buildingFixtureItem(block.id));
 const boxes=fixtureHitboxes(block.id);assert.ok(boxes.every(b=>b[0]>=0&&b[1]>=0&&b[2]>=0&&b[3]<=1&&b[4]<=1.04&&b[5]<=1));
}
const read=(x,y,z)=>x===1&&z===0?'oak_fence':x===0&&z===-1?'stone':null;
assert.equal(fenceMask(0,0,0,read,id=>id==='stone'),3);
assert.equal(buildingFixtureMesh('oak_fence',3).boxes.length,5);
assert.ok(fixtureHitboxes('oak_fence',3,true).every(b=>b[4]===1.5));
const gate=buildingFixturePlacement('oak_fence_gate',0,{normal:[0,1,0]});
const opened=toggleFixture(gate);
assert.equal(buildingFixtureInfo(opened).open,true);assert.equal(toggleFixture(opened),gate);
assert.ok(fixtureHitboxes(gate,0,true).some(b=>b[0]===0&&b[3]===1));
assert.ok(fixtureHitboxes(opened,0,true).every(b=>b[3]<=.125||b[0]>=.875));
for(const y of [0,Math.PI/2,Math.PI,Math.PI*1.5])for(const top of [false,true]){
 const id=buildingFixturePlacement('pine_trapdoor',y,{normal:[1,0,0],hitY:top?.8:.2});
 const b=fixtureHitboxes(id,0,true)[0],o=fixtureHitboxes(toggleFixture(id),0,true)[0];
 assert.equal(b[4]-b[1],.1875);assert.equal(o[4]-o[1],1);
}
assert.equal(buildingFixturePlacement('ladder',0,{normal:[0,1,0]}),null);
for(const [normal,support] of [[[1,0,0],[-1,0,0]],[[-1,0,0],[1,0,0]],[[0,0,1],[0,0,-1]],[[0,0,-1],[0,0,1]]]){
 const id=buildingFixturePlacement('ladder',0,{normal});assert.ok(isLadder(id));assert.deepEqual(ladderSupport(id),support);assert.deepEqual(fixtureHitboxes(id,0,true),[]);
}
const l={x:.5,y:1.001,z:.25,grounded:false},ladderRead=(x,y,z)=>x===0&&z===0&&y>=1&&y<=7?'ladder_0':null;
const start=l.y;for(let i=0;i<60;i++){const c=ladderContact(l,ladderRead);assert.ok(c);stepLadder(l,1/60,c,{forward:1,wishZ:-1,collides:(x,y,z)=>z<.17||y<1});}
assert.ok(l.y>start+2.6);for(let i=0;i<30;i++)stepLadder(l,1/60,ladderContact(l,ladderRead),{down:true,collides:()=>false});assert.ok(l.y<start+1.7);
assert.equal(ladderContact({x:4,y:1,z:4},ladderRead),null);
assert.equal(findRecipe(['stick',null,'stick','stick','stick','stick','stick',null,'stick'].map(id=>id&&({id,count:1})),3).recipe.id,'ladder');
for(const id of ['oak_fence','oak_fence_gate','oak_trapdoor','ladder'])assert.equal(miningRule(id,'iron_axe').drop,id);
console.log('Fence connections, 1.5-high collision, gate/trapdoor geometry, four ladder mounts and ascent/descent, crafting and loot verified.');
