import assert from 'node:assert/strict';
import {packSharedOuter} from './cpm/cpm-direct-palette.js';
let seed=13,checks=0;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const vals=[0,-0,NaN,Infinity,-Infinity,Number.MIN_VALUE,1,-1];
const arr=n=>Array.from({length:n},()=>random()<.25?vals[Math.floor(random()*vals.length)]:(random()-.5)*1e4);
const eq=(got,want)=>{assert.ok(Object.is(got,Math.fround(want)));checks++;};
const slot={};
for(let frame=0;frame<100;frame++){
 const h=128+frame%5,pairs=Array.from({length:8},(_,k)=>[k%3===0?null:arr(12),k%4===0?null:arr(9)]);
 const commands=Array.from({length:h},(_,i)=>{const [p2,o2]=pairs[Math.floor(i/16)%8];return {p:arr(12),o:arr(9),p2,o2,rgba:arr(4)}});
 const result=packSharedOuter({commands},slot,4096);assert.ok(result);assert.ok(result.data.length<h*56);
 const data=result.data;
 for(let i=0;i<h;i++){
  const c=commands[i],b=i*32;
  for(let j=0;j<12;j++)eq(data[b+j],c.p[j]);for(let j=0;j<9;j++)eq(data[b+12+Math.floor(j/3)*4+j%3],c.o[j]);
  if(c.p2){const row=data[b+24]-1;assert.ok(row>=h&&row<result.rows);for(let j=0;j<12;j++)eq(data[row*32+j],c.p2[j]);}else eq(data[b+24],0);
  if(c.o2){const row=data[b+25]-1;assert.ok(row>=h&&row<result.rows);for(let j=0;j<9;j++)eq(data[row*32+12+Math.floor(j/3)*4+j%3],c.o2[j]);}else eq(data[b+25],0);
  for(let j=0;j<4;j++)eq(data[b+28+j],c.rgba[j]);
 }
 assert.equal(packSharedOuter({commands},slot,h),null);
}
const unique=Array.from({length:16},()=>({p:arr(12),o:arr(9),p2:arr(12),o2:arr(9),rgba:arr(4)}));
assert.equal(packSharedOuter({commands:unique},{},4096),null);
console.log('Shared row shader input exact '+checks+' active Float32 values; high-row and low-sharing fallback passed.');
