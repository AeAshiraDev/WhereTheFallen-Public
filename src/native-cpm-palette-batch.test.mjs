import assert from 'node:assert/strict';
import {createDirectPalette,withDirectPaletteUploadBatch} from './cpm/cpm-direct-palette.js';
const gl={MAX_VERTEX_TEXTURE_IMAGE_UNITS:1,MAX_COMBINED_TEXTURE_IMAGE_UNITS:2,MAX_TEXTURE_SIZE:3,UNPACK_FLIP_Y_WEBGL:4,UNPACK_PREMULTIPLY_ALPHA_WEBGL:5,UNPACK_ROW_LENGTH:6,UNPACK_SKIP_ROWS:7,UNPACK_SKIP_PIXELS:8,TEXTURE0:0,texStorage3D(){}};
const keys=[4,5,6,7,8],states=new Map(),calls=[];let queries=0;
gl.getParameter=k=>{if(keys.includes(k))queries++;return k===1?16:k===2?32:k===3?4096:states.get(k);};
gl.pixelStorei=(k,x)=>{calls.push([k,x]);states.set(k,k<6?!!x:x);};
gl.activeTexture=x=>assert.equal(x,0);
const models=Array.from({length:8},()=>createDirectPalette(gl));
for(const values of [[false,false,0,0,0],[true,false,0,0,0],[true,true,18,3,2],[false,true,42,0,4],[false,false,0,3,0]]){
 for(let i=0;i<keys.length;i++)states.set(keys[i],values[i]);calls.length=0;queries=0;
 assert.throws(()=>withDirectPaletteUploadBatch(gl,()=>{
  for(const m of models){assert.equal(m.beginUpload(),null);assert.deepEqual(keys.map(k=>states.get(k)),[false,false,0,0,0]);}
  withDirectPaletteUploadBatch(gl,()=>{assert.equal(models[0].beginUpload(),null);});
  throw Error('simulate rendering failure');
 }),/simulate/);
 assert.deepEqual(keys.map(k=>states.get(k)),values);assert.equal(queries,5);assert.equal(calls.length,2*values.filter(Boolean).length);
 const original=models[0].beginUpload();assert.deepEqual(original,values);models[0].endUpload(original);assert.deepEqual(keys.map(k=>states.get(k)),values);
}
let legacy=false;withDirectPaletteUploadBatch({},()=>legacy=true);assert.ok(legacy);
console.log('8 palettes: 40 unpack queries -> 5; nested/exception/nondefault and WebGL1 fallback exact.');
