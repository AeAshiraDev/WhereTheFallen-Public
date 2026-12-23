import assert from 'node:assert/strict';
import {snowPatchThreshold} from './render/weather-snow-cover.js';
import {grassSettings,GRASS_DEFAULTS} from './render/wind-grass.js';
import {snowZone} from './world/weather-climate.js';
assert.equal(GRASS_DEFAULTS.grassThroughSnow,true);
assert.equal(grassSettings({}).grassThroughSnow,true);
assert.equal(grassSettings({grassThroughSnow:false}).grassThroughSnow,false);
assert.equal(grassSettings({grassThroughSnow:true}).grassThroughSnow,true);
assert.equal(grassSettings({grassThroughSnow:'true'}).grassThroughSnow,false);
assert.equal(snowZone('plains','winter'),true);
assert.equal(snowZone('plains','summer'),false);
assert.equal(snowZone('desert','winter'),false);
for(let x=-50;x<=50;x++)for(let z=-50;z<=50;z++){
 const cutoff=snowPatchThreshold(x+.5,z+.5),code=Math.round(cutoff*64);
 assert.ok(cutoff>=.045&&cutoff<=.365);
 assert.equal(snowPatchThreshold(x+.5,z+.5),cutoff);
 for(const height of [0,.03,.12,.3,.7,1.4,3.95]){
  const shade=4*code+height,ao=Math.floor(shade*.25),packed=ao+(shade-4*ao)*.25;
  assert.equal(Math.floor(packed+.0001),code);
  assert.ok(Math.abs((packed-ao)*4-height)<1e-9);
 }
 const depth=(amt)=>.494*Math.max(0,Math.min(1,(amt-code/64)/(1-code/64)));
 assert.equal(depth(0),0);assert.equal(depth(1),.494);assert.ok(depth(.32)<=depth(.7));
}
console.log('Grass snow: optional default on, deterministic terrain patch thresholds, exact packed height, monotonic snow thickness, dry biomes unaffected.');
for(const blue of [.22,.5,.83,1,1.25,1.98,3.95])for(let code=3;code<=24;code++){
 const packed=Math.fround(-(2+code+blue*.25)),value=-packed-2;
 assert.equal(Math.floor(value+.0001),code);
 assert.ok(Math.abs((value-Math.floor(value))*4-blue)<.00001);
}
console.log('Terrain snow cutoff packing preserves all ordinary RGB tints without extra vertex data.');
const {stepSnowAmount}=await import('./render/seasonal-foliage.js');
const warm={snow:0,rain:0,temperature:9},rain={...warm,rain:1},frozen={snow:0,rain:0,temperature:-8};
const initial=.7,after=stepSnowAmount(initial,warm,5);
assert.ok(after<initial&&after>.6);
assert.ok(stepSnowAmount(initial,rain,5)<after);
assert.ok(stepSnowAmount(initial,frozen,5)>after);
assert.equal(stepSnowAmount(initial,warm,1000),0);
console.log('Melt is gradual under spring warmth, faster in rain, slower below freezing, and clamps at zero.');
