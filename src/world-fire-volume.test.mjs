import assert from 'node:assert/strict';
import {fireVolumeVertices,FIRE_VOLUME_LIMIT,FIRE_MAX_QUADS} from './render/world-fire-volume.js';
import {makeWorldFire,FIRE_MAX_ACTIVE,fireAirPassable} from './world/world-fire.js';
import {makePixelFlames} from './render/pixel-effects.js';
const row={bx:2,by:100,bz:-3,mask:31},m=fireVolumeVertices([row]);
assert.equal(m.quads,14);assert.equal(m.vertices,84);
assert.equal(fireVolumeVertices([row],0,0,true).quads,6);
const both=fireVolumeVertices([row,{...row,by:101}]);
assert.notEqual(both.data[0],both.data[84*7]); // adjacent vertical walls are spatially offset
assert.notEqual(m.data[5],m.data[6*7+5]); // independent seed on each sheet
const crowd=fireVolumeVertices(Array.from({length:80},(_,i)=>({...row,bx:i})));
assert.equal(crowd.vertices,FIRE_VOLUME_LIMIT*FIRE_MAX_QUADS*6);
assert.ok(crowd.data.every(Number.isFinite));
const p=makePixelFlames().build([{x:1,y:2,z:3,kind:'wildfire',seed:1,volumeOnly:true,essentialOnly:true}],1,true);
assert.equal(p.length,0); // true 3D hazard rendered independently of debris
assert.equal(fireAirPassable('oak_leaves'),true);assert.equal(fireAirPassable('stone'),false);
const cells=new Map();for(let y=10;y<17;y++)cells.set('0,'+y+',0','oak_log');
for(let x=-2;x<=2;x++)for(let y=16;y<19;y++)for(let z=-2;z<=2;z++)if(!cells.has([x,y,z].join(',')))cells.set([x,y,z].join(','),'oak_leaves');
const read=(...p)=>cells.get(p.join(','));
const fire=makeWorldFire({read,loaded:()=>true,wet:()=>false,consume:(...p)=>{cells.delete(p.slice(0,3).join(','));return true},dirty:()=>{},random:()=>0});
assert.ok(fire.ignite(0,10,0));let peak=0,canopy=false;
for(let i=0;i<100;i++){fire.step(1);peak=Math.max(peak,fire.activeCount);canopy||=[...fire.burning()].some(v=>v.type==='oak_leaves');}
assert.ok(canopy);assert.ok(peak<=FIRE_MAX_ACTIVE);
assert.equal([...cells.values()].filter(v=>v==='oak_log').length,0);
assert.ok([...cells.values()].filter(v=>v==='oak_leaves').length<20);
console.log('World fire volume: 14 quads per block at full quality, 6 low, coordinate-seeded variety, offsets avoid coplanar stack; porous canopy burns.');
const distant=fireVolumeVertices([{...row,distant:true}]);
assert.equal(distant.quads,6);assert.equal(distant.vertices,36);
const mixed=fireVolumeVertices([row,{...row,bx:50,distant:true}]);
assert.equal(mixed.quads,20);assert.ok(mixed.data.some((v,i)=>i%7===0&&v>=49));
console.log('Distant burning cells retain outer flame sheets with 6 quads, mixed detail uses one buffer.');
