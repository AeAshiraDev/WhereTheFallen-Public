import assert from 'node:assert/strict';
import {shapeCornerAO} from './render/block-light.js';
const point=[.5,.5,.5],normal=[0,1,0],center=[.25,0,.25];
assert.equal(shapeCornerAO(point,normal,center,()=>false),0);
const onlySide=(x,y,z)=>x>.5&&z<.5;
assert.equal(shapeCornerAO(point,normal,center,onlySide),1);
assert.equal(shapeCornerAO(point,normal,center,(x,y,z)=>x>.5||z>.5),3);
assert.equal(shapeCornerAO(point,normal,center,(x,y,z)=>x>.5&&z>.5),1);
// A flat surface has no occluders on its air side.
assert.equal(shapeCornerAO(point,normal,center,(x,y,z)=>y<.5),0);
console.log('Shape AO checks passed');
