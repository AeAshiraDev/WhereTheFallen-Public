import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createMobNavigation} from './mobs/mob-navigation.js';
let seed=414;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const spec={radius:.29,height:1.78,maxDrop:3},jobs=[];
for(let j=0;j<18;j++){
 const cols=new Map();for(let x=-20;x<=20;x++)for(let z=-20;z<=20;z++)cols.set(x+','+z,rnd()<.14?1+Math.floor(rnd()*2):0);
 const blocked=(x,y,z)=>y<=0||y<= (cols.get(x+','+z)??0);
 const geom={loaded:(x,z)=>Math.abs(x)<=20&&Math.abs(z)<=20,blocked,support:blocked,hazard:(x,y,z)=>x%7===0&&z%3===0&&y<=1?1.2:0,barrier:(x,y,z,nx,nz)=>Math.floor(x)!==Math.floor(nx)&&Math.floor(z)===-8};
 for(let i=0;i<24;i++){const x=Math.floor(rnd()*16)-8,z=Math.floor(rnd()*16)-8,y=(cols.get(x+','+z)??0)+1.001,gx=Math.floor(rnd()*18)-9+.5,gz=Math.floor(rnd()*18)-9+.5;jobs.push({geom,m:{x:x+.5,y,z:z+.5},gx,gz});}
}
const hash=createHash('sha256');let nodes=0;
for(const {geom,m,gx,gz} of jobs){const nav=createMobNavigation(geom),path=nav.findPath(m,gx,gz,spec,()=>true,104,{range:13,reach:.6});nodes+=path.length;hash.update(JSON.stringify(path));let q=m;for(const p of path){const at=nav.move(q,p.x-q.x,p.z-q.z,spec);hash.update(JSON.stringify(at));if(at)q=at;}}
assert.equal(hash.digest('hex'),'5405161a9b7b1a2fd1d700ddba1c071194140bead6f8ddef66b94adbcbbd56ce');assert.equal(nodes,3677);

const flat=createMobNavigation({loaded:()=>true,blocked:(x,y,z)=>y<=0,support:(x,y,z)=>y===0});
const long=flat.findPath({x:-100.5,y:1.001,z:-130.5},-30.5,-130.5,spec,()=>true,200,{range:80,reach:.6});assert(Math.abs(long.at(-1)?.x+30.5)<1e-8);console.log('432 paths and movement exact; wide key fallback works');
