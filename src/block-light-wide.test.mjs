import assert from 'node:assert/strict';
import {blockLight,localBlockLight} from './render/block-light.js';
const bounds=[-2,-2,17,17],pass=(x,y,z)=>y>=0&&((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0)%23>1;
const cases=[
 Array.from({length:64},(_,i)=>({x:-14+(i%8)*6,y:12,z:-14+Math.floor(i/8)*6,type:'world_fire'})),
 Array.from({length:64},(_,i)=>({x:-14+(i%8)*6,y:10+3*(i%12),z:-14+Math.floor(i/8)*6,type:['torch','lava','magma_block'][i%3]})),
 Array.from({length:32},(_,i)=>({x:-14+(i%8)*6,y:10+i*12,z:-14+Math.floor(i/8)*11,type:'torch'})),
 [{x:-1000,y:0,z:-1000,type:'lava'},{x:1000,y:500,z:1000,type:'torch'}],
 // Duplicate differently powered sources, including seed-in-solid cases.
 [{x:-17,y:5,z:8,type:'lava'},{x:-17,y:5,z:8,type:'magma_block'},{x:18,y:440,z:21,type:'torch'},{x:18,y:440,z:21,type:'lava'}]
];
let checked=0;
for(const sources of cases)for(const seed of [false,true]){
 const a=blockLight(sources,pass,undefined,seed),b=localBlockLight(sources,pass,undefined,seed,bounds);
 for(let y=-3;y<=455;y+=3)for(let x=-2;x<=17;x++)for(let z=-2;z<=17;z++){assert.equal(b(x,y,z),a(x,y,z),[seed,x,y,z].join(','));checked++;}
 for(const s of sources)for(let i=-15;i<=15;i+=3){assert.equal(b(s.x+i,s.y+i,s.z),a(s.x+i,s.y+i,s.z));assert.equal(b(s.x,s.y,s.z+i),a(s.x,s.y,s.z+i));}
}
console.log('Wide light volumes exact:',checked,'cells plus outside/source boundaries');
