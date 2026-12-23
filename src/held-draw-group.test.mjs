import assert from 'node:assert/strict';
import {makeHeldRenderer} from './player/held-block.js';
const uniforms=new Map(),draws=[];let setups=0,buffer=0,id=0;
const set=(key,value)=>uniforms.set(key,Array.isArray(value)||ArrayBuffer.isView(value)?Array.from(value):value);
const gl={FRAGMENT_SHADER:1,HIGH_FLOAT:2,ARRAY_BUFFER:3,STATIC_DRAW:4,TEXTURE0:5,TEXTURE_2D:6,TRIANGLES:7,FLOAT:8,
 getShaderPrecisionFormat:()=>({precision:23}),getExtension:()=>null,getAttribLocation:(_,name)=>name,getUniformLocation:(_,name)=>name,
 createBuffer:()=>++id,bindBuffer:(_,b)=>{buffer=b;},bufferData:()=>{},useProgram:()=>{setups++;},
 enableVertexAttribArray:()=>{},vertexAttribPointer:()=>{},uniform4f:(k,...v)=>set(k,v),uniform4fv:set,uniform3fv:set,uniform1f:set,uniform1i:set,
 uniformMatrix4fv:(key,_,value)=>set(key,value),activeTexture:()=>{},bindTexture:()=>{},
 drawArrays:(_,first,count)=>draws.push({first,count,buffer,uniforms:structuredClone([...uniforms.entries()].sort(([a],[b])=>a.localeCompare(b)))})};
const face={name:'top',shade:1,corners:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]};
const renderer=makeHeldRenderer(gl,()=>({}),[face],()=>[0,0,1,1],()=>[.5,.7,.5],()=>false,()=>null,()=>[0,0,1,1],()=>null,()=>null,()=>true);
const proj=new Float32Array(16).fill(1),view=new Float32Array(16).fill(2),light={ambientLight:new Float32Array([.2,.3,.4]),pointLights:new Float32Array(12).fill(.5)},lighting={apply:(_,a,b)=>set('shadow',[a,b])};
const models=Array.from({length:73},(_,i)=>new Float32Array(16).fill(i));
for(const m of models)renderer.draw('oak_leaves',proj,view,m,1,lighting,light);
const ref=structuredClone(draws);assert.equal(setups,73);draws.length=0;setups=0;
renderer.drawGroup('oak_leaves',proj,view,models,1,lighting,light);
assert.deepEqual(draws,ref);assert.equal(setups,1);
renderer.drawGroup('oak_leaves',proj,view,[],1,lighting,light);assert.equal(setups,1);
console.log('73 ordered draws identical uniforms and geometry; 1 setup vs 73');
