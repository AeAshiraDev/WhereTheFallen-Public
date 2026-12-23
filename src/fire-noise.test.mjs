import assert from 'node:assert/strict';
import {fireNoisePixels,FIRE_NOISE_SIZE,fireVolumeVertices} from './render/world-fire-volume.js';
const data=fireNoisePixels(), size=FIRE_NOISE_SIZE;
assert.equal(data.length,size*size*4);
assert.deepEqual(data,fireNoisePixels());
let mean=0,lo=255,hi=0;const bins=new Set();
for(let i=0;i<data.length;i+=4){assert.equal(data[i],data[i+1]);assert.equal(data[i],data[i+2]);assert.equal(data[i+3],255);mean+=data[i];lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i]);bins.add(data[i]);}
mean/=size*size;assert.ok(mean>123&&mean<132);assert.equal(lo,0);assert.equal(hi,255);assert.equal(bins.size,256);
const rows=Array.from({length:64},(_,i)=>({bx:i,by:200,bz:-3,mask:31,distant:i>=16}));
assert.equal(fireVolumeVertices(rows).vertices,3072);
console.log('64 KiB deterministic noise lattice, full distribution, geometry unchanged.');
