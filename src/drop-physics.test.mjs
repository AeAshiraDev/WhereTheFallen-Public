import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createWorldDrops} from './survival/world-drops.js';
import {makeWorld,waterHeight} from './world/chunk-world.js';
import {overworldProfile} from './world/overworld-select.js';
const profile=overworldProfile([],'drop-test','flat-v2'),world=makeWorld(()=> 'creative',()=>profile);
for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)world.ensure(x,z);
world.edit(3,201,4,'water');world.edit(4,201,4,'water');world.edit(4,202,4,'water');world.edit(5,201,4,'stone');world.edit(-2,200,-1,null);
for(const c of world.chunks.values())for(let i=0;i<64;i++){
 const x=c.originX+i%16,z=c.originZ+(i>>4);
 for(let y=199;y<=203;y++){
  const b=world.getBlock(x,y,z),type=b?.type;
  assert.equal(world.getLoadedType(x,y,z),type);
  assert.equal(world.waterSurface(x,y,z),type==='sea_kelp'?1:type==='water'?(['water','sea_kelp'].includes(world.getMeshType(x,y+1,z))?1:waterHeight(b.strength)):0);
 }
}
assert.equal(world.getLoadedType(1000,200,1000),undefined);
const instance=createWorldDrops({solid:(x,y,z)=>{const t=world.getLoadedType(x,y,z);return !!t&&t!=='water'&&t!=='sea_kelp';},loaded:world.loaded,waterline:(x,y,z)=>{const a=Math.floor(y-.54);for(let j=a+1;j>=a;j--){const h=world.waterSurface(Math.floor(x),j,Math.floor(z));if(h)return j+h;}return null;},hasSpace:()=>false,collect:s=>s.count});
const input=[];for(let i=0;i<128;i++)input.push({id:['stone','oak_log','dirt','stick'][i%4],count:2+i%7,x:-6+(i%16)*.9,z:-5+Math.floor(i/16)*1.2,y:201.16+(i%4===0?1.2:0),vx:i%4===0?.4:0,vy:0,vz:0,delay:0,age:0,grounded:i%4!==0});
instance.load(input);
let hash=createHash('sha256');for(let i=0;i<160;i++){instance.step(1/60,{x:7.5,y:201,z:7.5});hash.update(JSON.stringify(instance.snapshot()));hash.update(JSON.stringify(instance.mergeFlights.map(f=>[f.id,f.moved,f.a,f.b,f.born,f.duration,f.lift])));}
const h=hash.digest('hex');assert.equal(h,'57dc7a52b36a179dafa348bd00f5acf472c6954f3b484efb9a081d82b94f2749');assert.equal(instance.items.length,33);console.log('Drop simulation exact');
assert.equal(instance.items.reduce((n,d)=>n+d.count,0),input.reduce((n,d)=>n+d.count,0));
