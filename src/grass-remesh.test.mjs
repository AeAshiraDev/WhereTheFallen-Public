import assert from 'node:assert/strict';
import {GRASS_DEFAULTS,grassBand,grassBandKey,grassScatteredTotal,grassWindowNeedsMesh,forGrassCarpet,forGrassBlade,grassLodCount} from './render/wind-grass.js';
const s=GRASS_DEFAULTS;let comparisons=0;
for(const [cx,cz] of [[0,0],[-17,23],[12,-18]]) {
 const seen=new Map();
 for(let fx=cx-5;fx<=cx+5;fx++)for(let fz=cz-5;fz<=cz+5;fz++){
  const key=grassBandKey(cx,cz,fx,fz,s),band=grassBand(cx,cz,fx,fz,s),v=[band];
  for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++)for(let n=1;n<=8;n++) {
   v.push(grassScatteredTotal(n,band,x,z,fx,fz),band===2?grassScatteredTotal(n,band,x,z,fx,fz,true):0);
  }
  if(seen.has(key)){assert.deepEqual(v,seen.get(key));comparisons++}else seen.set(key,v);
 }
}
const ribbon={...s,grassStyle:'ribbons'};
assert.equal(grassBandKey(0,0,2,0,ribbon),grassBandKey(0,0,2,1,ribbon));
const safe={grassBand:1,grassBandSignature:'1',meshReady:true,dirty:false,grassLodAffects:false};
assert.equal(grassWindowNeedsMesh(safe,'2'),false);
assert.equal(grassWindowNeedsMesh({...safe,grassLodAffects:true},'2'),true);
assert.equal(grassWindowNeedsMesh({...safe,dirty:true},'2'),true);
assert.equal(grassWindowNeedsMesh({...safe,meshReady:false},'2'),true);
assert.equal(grassWindowNeedsMesh(safe,'2',true),true);
assert.equal(grassWindowNeedsMesh({...safe,grassLodAffects:undefined},'2'),true);
assert.equal(grassWindowNeedsMesh({...safe,grassLodAffects:true},'1'),false);
const a=[],b=[];forGrassCarpet(1,65,1,8,.43,(...v)=>a.push(v),s,1,-2,-1);forGrassCarpet(1,65,1,8,.43,(...v)=>b.push(v),s,1,-2,0);assert.deepEqual(a,b);
console.log('Grass LOD equivalent signatures:',comparisons,'focus pairs, all 256 cells and eight densities exact; pending edits always invalidate.');
