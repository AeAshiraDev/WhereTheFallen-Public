import assert from 'node:assert/strict';
import {cityWearKind,cityWearTint,encodeCityWear,cityWearAverage,cityWearGLSL} from './render/city-weathering.js';
import {overworldProfile} from './world/overworld-select.js';
import {vistaSurface} from './world/terrain-profile.js';
import {CITY_TERRAIN,inCity} from './world/abandoned-city.js';
for(const id of ['stone_brick','stone_brick_stairs_2_0_straight','limestone','mossy_stone_brick','brick_block_wall','slate','color_block_red_slab'])assert.equal(cityWearKind(id),1,id);
for(const id of ['oak_planks','dark_oak_fence_gate_0_1','pine_log','cherry_door_top_0_0'])assert.equal(cityWearKind(id),2,id);
for(const id of ['iron_bars','cast_iron_post'])assert.equal(cityWearKind(id),3);
for(const id of ['grass','oak_leaves','moss_block'])assert.equal(cityWearKind(id),4);
for(const id of ['stained_pane_blue_0','water','lava','iron_lantern','oak_sign_0_0','portal_rune_blue','torch','cast_iron_crown_lit'])assert.equal(cityWearKind(id),0,id);
for(let kind=1;kind<=4;kind++){
 let values=[];
 for(let x=-40;x<40;x+=3){const w=cityWearTint(kind,x,203,128,[1,1,1]);assert.ok(w.side.every(v=>v>0&&v<=1));assert.ok(w.top.every(v=>v>0&&v<=1));assert.deepEqual(w,cityWearTint(kind,x,203,128,[1,1,1]));assert.equal(encodeCityWear(w.side[0],w)>2,kind!==4);values.push(w.side[0]);}
 assert.ok(Math.max(...values)-Math.min(...values)>.05);
 assert.ok(cityWearAverage([.8,.7,.6],kind,'top').every((v,i)=>v<[.8,.7,.6][i]));
}
assert.equal(cityWearTint(0,0,0,0,[1,1,1]),null);
assert.equal(encodeCityWear(.8,null),.8);assert.ok(cityWearGLSL.includes('wgCityDirt'));
const profile=overworldProfile([],'fallen-capital',CITY_TERRAIN);
assert.equal(vistaSurface(20,135,profile).biome,'abandoned_city');assert.notEqual(vistaSurface(800,800,profile).biome,'abandoned_city');assert.ok(!inCity(800,800));
console.log('City tint families, deterministic patch variation, glass/emissive exclusions, layer marker and city-only far palette verified.');

assert.ok(!cityWearGLSL.includes('floor(uv*16.'));assert.ok(!cityWearGLSL.includes('floor(plane)'));assert.ok(cityWearGLSL.includes('smoothstep(7.,22.,distanceToEye)'));
