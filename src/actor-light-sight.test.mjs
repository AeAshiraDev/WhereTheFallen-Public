import assert from 'node:assert/strict';
import {traceActorLight} from './render/actor-light-sight.js';
function reference(source,tx,ty,tz,shapeAt){
 const {x,y,z}=source,ignore=source.source,count=Math.ceil(Math.hypot(tx-x,ty-y,tz-z)/.24);
 for(let i=1;i<count;i++){const f=i/count,px=x+(tx-x)*f,py=y+(ty-y)*f,pz=z+(tz-z)*f,bx=Math.floor(px),by=Math.floor(py),bz=Math.floor(pz);
  if(ignore?.x===bx&&ignore.y===by&&ignore.z===bz)continue;
  const shape=shapeAt(bx,by,bz);if(shape===null)continue;
  if(!shape||(px-bx>shape[0]&&px-bx<shape[3]&&py-by>shape[1]&&py-by<shape[4]&&pz-bz>shape[2]&&pz-bz<shape[5]))return false;
 }return true;
}
let seed=13;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
let readsA=0,readsB=0;
function shape(x,y,z){const n=((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0)%19;return n===0?false:n===1?[0,0,0,1,.5,1]:n===2?[.4375,0,0,.5625,1,1]:null;}
for(let i=0;i<5000;i++){
 const source={x:rnd()*24-12,y:rnd()*15,z:rnd()*24-12};if(i%3===0)source.source={x:Math.floor(source.x),y:Math.floor(source.y),z:Math.floor(source.z)};
 const target=[source.x+rnd()*20-10,source.y+rnd()*12-6,source.z+rnd()*20-10];
 assert.equal(reference(source,...target,(...p)=>{readsA++;return shape(...p);}),traceActorLight(source,...target,(...p)=>{readsB++;return shape(...p);}));
}
assert(readsB<readsA*.5);
assert(traceActorLight({x:.1,y:.8,z:.5},3,.8,.5,x=>x===1?[0,0,0,1,.5,1]:null));
assert(!traceActorLight({x:.1,y:.3,z:.5},3,.3,.5,x=>x===1?[0,0,0,1,.5,1]:null));
console.log('5000 actor light rays exact; classification calls',readsA,readsB);
