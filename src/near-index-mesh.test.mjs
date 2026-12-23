import assert from 'node:assert/strict';
import {localIndexMesh} from './render/near-index-mesh.js';
import {forGrassCarpet,GRASS_DEFAULTS} from './render/wind-grass.js';
const compact=data=>{let g=localIndexMesh(data),r;do{r=g.next()}while(!r.done);return r.value};
for(const [blocks,kind] of [[4,'flat'],[16,'pointed'],[256,'pointed'],[256,'flat']]){
 let a=[];for(let i=0;i<blocks;i++){let x=i%16,z=Math.floor(i/16);forGrassCarpet(x,115,z,8,.43,(px,y,pz,u,v,f,t,angle)=>a.push(x+px,y,z+pz,u,v,t,f,1,y,angle),{...GRASS_DEFAULTS,grassTipStyle:kind});}
 let data=new Float32Array(a),c=compact(data);assert.ok(c);let src=new Uint32Array(data.buffer),dst=new Uint32Array(c.vertices.buffer,c.vertices.byteOffset,c.vertices.length);
 for(let i=0;i<c.indices.length;i++)for(let k=0;k<10;k++)assert.equal(src[i*10+k],dst[c.indices[i]*10+k]);
 if(blocks===256)assert.ok(c.indices instanceof Uint32Array);
 assert.ok(c.bytes<data.byteLength*.86);console.log(kind,blocks,data.length/10,c.vertices.length/10,c.indices.BYTES_PER_ELEMENT,c.bytes/data.byteLength);
}
assert.equal(compact(new Float32Array(30)),null);
const unique=Float32Array.from({length:3000},(_,i)=>i);assert.equal(compact(unique),null);
console.log('Byte-exact topology, wide and narrow index types, fallback on tiny/unique meshes.');
const {makeTerrainSubmission}=await import('./render/terrain-submission.js');
{
 const gl={TRIANGLES:4,UNSIGNED_SHORT:5123,UNSIGNED_INT:5125,MAX_VERTEX_ATTRIBS:8,getParameter:()=>8,getExtension:()=>null,drawElements(...v){calls.push(v)},drawArrays(...v){calls.push(v)}},calls=[];
 const submit=makeTerrainSubmission(gl);
 submit.drawRange(6,9,{},gl.UNSIGNED_INT);submit.drawRange(6,9,{});submit.drawRanges([3,6,12,9],{},gl.UNSIGNED_INT);submit.drawRange(6,9,null);
 assert.deepEqual(calls,[[4,9,5125,24],[4,9,5123,12],[4,6,5125,12],[4,9,5125,48],[4,6,9]]);
}
{
 const calls=[],ext={multiDrawElementsWEBGL(...v){calls.push([v[0],Array.from(v[1]).slice(0,v[6]),v[3],Array.from(v[4]).slice(0,v[6])]);}};
 const gl={TRIANGLES:4,UNSIGNED_SHORT:5123,UNSIGNED_INT:5125,MAX_VERTEX_ATTRIBS:8,getParameter:()=>8,getExtension:n=>n==='WEBGL_multi_draw'?ext:null};
 makeTerrainSubmission(gl).drawRanges([3,6,12,9],{},gl.UNSIGNED_INT);
 assert.deepEqual(calls,[[4,[6,9],5125,[12,48]]]);
}
console.log('16/32-bit draw offsets and multi-draw offsets preserve triangle ranges.');
