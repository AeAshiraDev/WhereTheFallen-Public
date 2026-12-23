import assert from 'node:assert/strict';
import {localBlockLight,blockLight} from './render/block-light.js';
let seed=0x72A;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
let readsOld=0,readsNew=0,fallbackReads=0,oldMs=0,newMs=0;
for(let trial=0;trial<40;trial++){
 const ox=(trial%5-2)*16,oz=(trial%7-3)*16,target=[ox-2,oz-2,ox+17,oz+17],sources=[];
 for(let i=0;i<1+trial%15;i++)sources.push({x:ox-12+Math.floor(rand()*40),y:12+Math.floor(rand()*7),z:oz-12+Math.floor(rand()*40),type:i%3===0?'lava':i%3===1?'world_fire':'magma_block'});
 const pass=(x,y,z)=>y>7&&((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0)%13>1;
 let t=performance.now(),a=localBlockLight(sources,(...p)=>{readsOld++;return pass(...p)});oldMs+=performance.now()-t;
 t=performance.now();const b=localBlockLight(sources,(...p)=>{readsNew++;return pass(...p)},undefined,false,target);newMs+=performance.now()-t;
 for(let z=target[1];z<=target[3];z++)for(let x=target[0];x<=target[2];x++)for(let y=8;y<30;y++)assert.equal(b(x,y,z),a(x,y,z),[trial,x,y,z].join(','));
 // Nonstandard out-of-chunk samples keep the exact original, including low/negative coords.
 const pre=readsNew;for(let i=0;i<8;i++){const x=ox-10+i,z=oz+20+i,y=13;assert.equal(b(x,y,z),a(x,y,z))}fallbackReads+=readsNew-pre;
}
console.log('40 clipped light maps equal within 20x20 chunk halo, outside fallback exact');
console.log({readsOld,readsNew:readsNew-fallbackReads,fallbackReads,oldMs,newMs});

