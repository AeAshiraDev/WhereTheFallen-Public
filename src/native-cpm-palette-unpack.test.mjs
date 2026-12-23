import assert from 'node:assert/strict';
import {createDirectPalette} from './cpm/cpm-direct-palette.js';
const gl={MAX_VERTEX_TEXTURE_IMAGE_UNITS:1,MAX_COMBINED_TEXTURE_IMAGE_UNITS:2,MAX_TEXTURE_SIZE:3,UNPACK_FLIP_Y_WEBGL:4,UNPACK_PREMULTIPLY_ALPHA_WEBGL:5,UNPACK_ROW_LENGTH:6,UNPACK_SKIP_ROWS:7,UNPACK_SKIP_PIXELS:8,TEXTURE0:0,texStorage3D(){}};
const keys=[4,5,6,7,8],states=new Map(),calls=[];
gl.getParameter=k=>k===1?16:k===2?32:k===3?4096:states.get(k);
gl.pixelStorei=(k,x)=>{calls.push([k,x]);states.set(k,k<6?!!x:x);};
gl.activeTexture=x=>assert.equal(x,0);
const p=createDirectPalette(gl);
for(const values of [[false,false,0,0,0],[true,false,0,0,0],[true,true,18,3,2],[false,true,42,0,4],[false,false,0,3,0]]){
 for(let i=0;i<keys.length;i++)states.set(keys[i],values[i]);calls.length=0;
 const old=p.beginUpload();assert.deepEqual(old,values);
 assert.deepEqual(keys.map(k=>states.get(k)),[false,false,0,0,0]);
 try{throw new Error('simulate exceptional upload');}catch{}finally{p.endUpload(old);}
 assert.deepEqual(keys.map(k=>states.get(k)),values);
 assert.equal(calls.length,2*values.filter(Boolean).length);
}
console.log('unpack state preserved; redundant writes avoided');
