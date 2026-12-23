import assert from 'node:assert/strict';
import {cpmVoxelBlockLight,cpmLightChannels} from './render/cpm-light-meter.js';
const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const clamp=n=>Math.max(0,Math.min(15,Math.round(n||0)));
function reference(x,y,z,emitters,opaque){
 const sources=emitters.filter(s=>Math.abs(s.x-x)+Math.abs(s.y-y)+Math.abs(s.z-z)<clamp(s.level));
 if(!sources.length)return 0;
 const key=(...v)=>v.join(','),lookup=new Map(sources.map(s=>[key(s.x,s.y,s.z),clamp(s.level)]));
 const queue=[[x,y,z,0]],seen=new Set([key(x,y,z)]);let strongest=lookup.get(key(x,y,z))??0;
 for(const [a,b,c,d] of queue){
  const n=d+1;if(n+strongest>=15)break;
  for(const [dx,dy,dz] of dirs){
   const u=a+dx,v=b+dy,w=c+dz,k=key(u,v,w);
   if(seen.has(k))continue;seen.add(k);strongest=Math.max(strongest,(lookup.get(k)??0)-n);
   if(sources.some(s=>s.level-n-Math.abs(s.x-u)-Math.abs(s.y-v)-Math.abs(s.z-w)>strongest)&&!opaque(u,v,w))queue.push([u,v,w,n]);
  }
 }
 return strongest;
}
let seed=3057;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const opaque=(x,y,z)=>y<6||((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0)%13<2;
let count=0;
for(let j=0;j<12;j++){
 const rows=[];for(let i=0;i<16+j*7;i++)rows.push({x:Math.floor(rnd()*38)-19,y:Math.floor(rnd()*12)+8,z:Math.floor(rnd()*38)-19,level:[5,11,13,15][i%4]});
 for(let i=0;i<150;i++){const p=[Math.floor(rnd()*24)-12,Math.floor(rnd()*11)+8,Math.floor(rnd()*24)-12];assert.equal(cpmVoxelBlockLight(...p,rows,opaque),reference(...p,rows,opaque));count++;}
}
for(const rows of [[{x:0,y:10,z:0,level:15},{x:0,y:10,z:0,level:5}],[{x:2,y:10,z:0,level:13.4}],[{x:2.5,y:10,z:0,level:13}],[{x:0,y:10,z:0,level:20}],[]]){
 for(const x of [0,1,-1,1.5])assert.equal(cpmVoxelBlockLight(x,10,0,rows,()=>false),reference(x,10,0,rows,()=>false));
}
assert.equal(cpmVoxelBlockLight(0,10,0,[{x:14,y:10,z:0,level:15}],()=>false),1);
assert.equal(cpmVoxelBlockLight(0,10,0,[{x:15,y:10,z:0,level:15}],()=>false),0);
assert.deepEqual(cpmLightChannels(15,3,0),{sky:4,block:3,value:4});
console.log('CPM light meter differential',count,'exact samples plus edge and fallback cases');
