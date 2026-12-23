import assert from 'node:assert/strict';
import {createDirectPalette} from './cpm/cpm-direct-palette.js';
function mock(){
 const out={data:null,vertices:null,uploads:0};let n=0;
 const gl={MAX_VERTEX_TEXTURE_IMAGE_UNITS:1,MAX_COMBINED_TEXTURE_IMAGE_UNITS:2,MAX_TEXTURE_SIZE:3,ARRAY_BUFFER:4,STATIC_DRAW:5,TEXTURE0:6,TEXTURE_2D:7,RGBA32F:8,RGBA:9,FLOAT:10,TEXTURE_MIN_FILTER:11,TEXTURE_MAG_FILTER:12,NEAREST:13,
 texStorage3D(){},getParameter(k){return k===1?16:k===2?32:4096},createBuffer(){return ++n},createTexture(){return ++n},activeTexture(){},bindBuffer(){},bindTexture(){},texParameteri(){},texImage2D(){},bufferData(t,v){out.vertices=v.slice();out.uploads++},texSubImage2D(...a){out.data=a.at(-1).slice()}};
 return {gl,out};
}
let seed=123;const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296-.5)*9;
const arr=n=>Array.from({length:n},rnd);
const specs=Array.from({length:308},(_,id)=>({id,vertices:24,local:arr(138)}));
const b=mock(),fast=createDirectPalette(b.gl),bufB={};let count=0,previous=null,uploads=0,prior=null;
for(let f=0;f<100;f++){
 let selected=f%11===0?specs.slice(2,299).reverse():specs;
 let commands=selected.map(spec=>({spec,p:arr(12),o:arr(9),p2:rnd()>0?arr(12):null,o2:rnd()>0?arr(9):null,rgba:arr(4)}));
 const p={palette:{valid:true,vertices:commands.length*24,commands,shade:true},vertexCount:commands.length*24};
  const key=commands.map(c=>c.spec.id).join(',');
 if(previous!==key){uploads++;previous=key;}
 const expected=new Float32Array(commands.length*56);
 // Retain inactive fields exactly as the old implementation did.
 if(f>0&&prior?.length===expected.length)expected.set(prior);
 for(let i=0;i<commands.length;i++){const r=commands[i],base=i*56;expected.set(r.p,base);for(let j=0;j<3;j++){let at=base+12+j*4,from=j*3;expected[at]=r.o[from];expected[at+1]=r.o[from+1];expected[at+2]=r.o[from+2];}if(r.p2)expected.set(r.p2,base+24);if(r.o2)for(let j=0;j<3;j++){let at=base+36+j*4,from=j*3;expected[at]=r.o2[from];expected[at+1]=r.o2[from+1];expected[at+2]=r.o2[from+2];}expected[base+48]=r.p2?1:0;expected[base+49]=r.o2?1:0;expected.set(r.rgba,base+52);}
 const vertices=new Float32Array(commands.length*24*9);let at=0;for(let i=0;i<commands.length;i++){const l=commands[i].spec.local;for(let k=0;k<l.length;){const nx=l[k++],ny=l[k++],nz=l[k++];for(let j=0;j<4;j++){vertices[at++]=l[k++];vertices[at++]=l[k++];vertices[at++]=l[k++];vertices[at++]=nx;vertices[at++]=ny;vertices[at++]=nz;vertices[at++]=l[k++];vertices[at++]=l[k++];vertices[at++]=i;}}}
 fast.prepare(p,bufB);assert.deepEqual(b.out.data,expected);assert.deepEqual(b.out.vertices,vertices);assert.equal(b.out.uploads,uploads);prior=expected;count+=expected.length+vertices.length;
}
console.log('exact float32 fields',count,'topology uploads',uploads);
