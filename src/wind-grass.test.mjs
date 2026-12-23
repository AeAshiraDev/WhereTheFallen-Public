import assert from 'node:assert/strict';
import {forGrassBlade,forGrassCarpet,carpetBladeTotal,turfBladeCount,plantBladeCount,isBladePlant,grassSettings,GRASS_DEFAULTS,grassBand,grassLodCount} from './render/wind-grass.js';
const defaults={...GRASS_DEFAULTS,grassDensity:80,grassDensityVariation:25,grassClumping:12,grassHeightMin:60,grassHeightMax:125,grassSparsity:0,grassColorVariation:65,grassPlants:true,grassThroughSnow:false,grassRadius:48},run=(fn,options,count=1,band=3)=>{const a=[];fn(4,200,5,count,.30,(...v)=>a.push(v),options,band);return a;};
assert.equal(run(forGrassBlade,defaults,7).length,84);
assert.equal(turfBladeCount(4,200,5,{...defaults,grassDensity:0}),0);
assert.equal(turfBladeCount(4,200,5,{...defaults,grassDensity:100,grassSparsity:0,grassDensityVariation:0}),8);
assert.equal(plantBladeCount({...defaults,grassPlants:false}),0);
const full={...defaults,grassDensity:100,grassSparsity:0,grassSpread:100,grassClumping:0,grassDensityVariation:0},dense=run(forGrassCarpet,full,8);
assert.equal(dense.length,80*6+Math.ceil(80/3)*6);assert.deepEqual(dense,run(forGrassCarpet,full,8));
assert.ok(dense.filter(p=>p[1]===0).every(p=>p[5]===0&&p[0]>=-1e-10&&p[0]<=1+1e-10&&p[2]>=-1e-10&&p[2]<=1+1e-10));
const roots=[],angles=[];for(let i=0,k=0;i<dense.length;i+=(k++%3===0)?12:6){let p=dense[i],q=dense[i+1];roots.push([(p[0]+q[0])/2,(p[2]+q[2])/2]);angles.push(Math.atan2(q[2]-p[2],q[0]-p[0]));}
assert.equal(new Set(roots.map(p=>p.map(v=>v.toFixed(4)).join(','))).size,80);
assert.ok(new Set(angles.map(v=>Math.floor(v*8))).size>=15);
for(let quadrant=0;quadrant<4;quadrant++)assert.ok(roots.filter(([x,z])=>(x>=.5?1:0)+(z>=.5?2:0)===quadrant).length>=8);
assert.equal(carpetBladeTotal(4,2),20);assert.equal(carpetBladeTotal(2,1),4);
assert.equal(run(forGrassCarpet,full,4,2).length,120);assert.ok(run(forGrassCarpet,{...full,grassWind:0},8).every(p=>p[5]===0));
assert.notDeepEqual(run(forGrassCarpet,{...full,grassSpread:0},8),dense);
assert.equal(grassSettings({grassThickness:500,grassDensity:-2,grassStyle:'wrong'}).grassThickness,200);
assert.ok(isBladePlant('short_grass')&&!isBladePlant('flower'));
assert.deepEqual([0,1,2,3,4].map(i=>grassBand(i,0,0,0,defaults)),[3,2,1,1,0]);
assert.deepEqual([0,1,2,3].map(i=>grassLodCount(8,i)),[0,2,4,8]);
console.log('Scattered turf: 80 individual roots, random angles, full-block quadrant coverage, stationary roots, actual LOD bounds.');
const {grassScatteredTotal,grassBandKey}=await import('./render/wind-grass.js');
assert.equal(grassScatteredTotal(8,3,15,0,0,0),80);
assert.ok(grassScatteredTotal(8,2,16,0,0,0)>78);
assert.equal(grassScatteredTotal(8,2,31,0,0,0),20);
assert.ok(grassScatteredTotal(8,1,32,0,0,0)>=19);
assert.equal(grassScatteredTotal(8,1,47,0,0,0),5);
assert.notEqual(grassBandKey(1,1,0,0,defaults),grassBandKey(1,1,1,0,defaults));
console.log('LOD blend: continuous counts around borders, signature updates when focus shifts.');
const {isTurfSurface,grassRoot,bladeHeight}=await import('./render/wind-grass.js');
assert.ok(isTurfSurface('grass',null));assert.ok(isTurfSurface('grass','flower',{plant:true}));assert.ok(!isTurfSurface('grass','water',{fluid:true}));assert.ok(!isTurfSurface('grass','stone',{}));assert.ok(!isTurfSurface('dirt',null));
const ranges=grassSettings({grassHeightMin:200,grassHeightMax:40});assert.deepEqual([ranges.grassHeightMin,ranges.grassHeightMax],[40,200]);
assert.ok(grassSettings({grassHeight:150,grassVariation:0}).grassHeightMin>100);
for(let i=0;i<100;i++){let h=bladeHeight(5,200,3,i,.3,{...defaults,grassHeightMin:40,grassHeightMax:120});assert.ok(h>=.12&&h<=.36);}
assert.equal(bladeHeight(5,200,3,8,.3,{...defaults,grassHeightMin:100,grassHeightMax:100}),.3);
const density=new Set();for(let x=-30;x<30;x++)for(let z=-30;z<30;z++){const n=turfBladeCount(x,200,z,{...defaults,grassDensity:65,grassDensityVariation:100,grassSparsity:0});assert.ok(n>=1&&n<=8);density.add(n);}
assert.ok(density.size>=5);assert.equal(turfBladeCount(4,200,5,{...defaults,grassDensity:100,grassDensityVariation:0}),8);
const groupSpread=clump=>{let sum=0;for(let i=0;i<56;i++)for(let j=i+3;j<56;j+=3){const a=grassRoot(4,200,5,i,.02,{...defaults,grassClumping:clump}),b=grassRoot(4,200,5,j,.02,{...defaults,grassClumping:clump});const dx=Math.abs(a[0]-b[0]),dz=Math.abs(a[1]-b[1]);sum+=Math.hypot(Math.min(dx,1-dx),Math.min(dz,1-dz));}return sum;};
assert.ok(groupSpread(100)<groupSpread(0)*.4);
console.log('Independent per-block density variation, three root clusters, full coverage without holes, min/max heights and all grass surfaces verified.');
for(const spread of [20,70,100])for(const clump of [0,20,85]){
 const binsX=new Uint32Array(10),binsZ=new Uint32Array(10);
 for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++)for(let i=0;i<35;i++){const p=grassRoot(x,200,z,i,.015,{...defaults,grassSpread:spread,grassClumping:clump});binsX[Math.floor(p[0]*10)]++;binsZ[Math.floor(p[1]*10)]++;}
 for(const bins of [binsX,binsZ]){const avg=bins.reduce((a,b)=>a+b,0)/10;assert.ok(Math.min(...bins)>.65*avg,JSON.stringify({spread,clump,bins:[...bins]}));assert.ok(Math.max(...bins)<1.35*avg);}
}
console.log('No systematic empty rows: edge and centre occupancy across 625 blocks stays balanced at varying spread and clumping.');
const pointed={...full,grassTipStyle:'pointed'};
assert.equal(grassSettings({grassTipStyle:'pointed'}).grassTipStyle,'pointed');
assert.equal(grassSettings({grassTipStyle:'invalid'}).grassTipStyle,'flat');
const p=run(forGrassCarpet,pointed,8);assert.equal(p.length,80*9);
assert.equal(run(forGrassCarpet,pointed,4,2).length,20*3);
assert.equal(run(forGrassBlade,pointed,7).length,63);
const tips=p.filter(v=>v[4]===1);assert.equal(tips.length,80);assert.ok(tips.every(v=>v[3]===.5));
for(let i=0;i<p.length;i+=3){const [a,b,c]=p.slice(i,i+3),u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]);assert.ok(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-7);}
console.log('Pointed blades use one real tip and no degenerate triangles; flat mode retains original vertex counts.');
// Mid-density falloff keeps the same first adjacent block and blends to the
// original far density. Near full geometry and the existing no-LOD path stay unchanged.
assert.equal(grassScatteredTotal(8,2,16,0,0,0),80);
const midCounts=Array.from({length:16},(_,i)=>grassScatteredTotal(8,2,16+i,0,0,0));
assert.ok(midCounts.every((v,i)=>i===0||v<=midCounts[i-1]));
assert.ok(midCounts[4]<grassScatteredTotal(8,2,20,0,0,0,true));
assert.equal(midCounts.at(-1),20);
assert.ok(midCounts.every(v=>v>=20&&v<=80));
console.log('Mid falloff stays continuous and monotone, retains near density and original far bound.');

// Float32 geometry snapshot from pre-optimization implementation. Covers
// both styles, multiple settings, negative coordinates and all LOD bands.
const {createHash}=await import('node:crypto');
const goldenHash=createHash('sha256');
for(const tip of ['flat','pointed'])for(const [spread,clump,thick,wind] of [[100,12,100,100],[20,85,200,150],[0,100,25,0]])for(const [x,y,z] of [[0,115,0],[-16,36,5],[26,200,31],[50,100,-33]])for(let band=1;band<=3;band++){
 const s={...defaults,grassSpread:spread,grassClumping:clump,grassThickness:thick,grassWind:wind,grassTipStyle:tip};
 for(const f of [forGrassCarpet,forGrassBlade]){const a=[];f(x,y,z,8,.43,(...v)=>a.push(...v),s,band,0,0);goldenHash.update(Buffer.from(new Float32Array(a).buffer));}
}
assert.equal(goldenHash.digest('hex'),'5ee55d6ef307b8a7d3b73f6006eaedc7aa6e9afe2737a7d74c421b4ae99aed7b');
console.log('Seed cache retains the previous complete Float32 geometry snapshot.');
assert.deepEqual(grassSettings({}),GRASS_DEFAULTS);
assert.deepEqual(GRASS_DEFAULTS,{grassThickness:100,grassDensity:100,grassDensityVariation:50,grassSpread:100,grassClumping:30,grassStyle:'carpet',grassTipStyle:'flat',grassHeightMin:10,grassHeightMax:75,grassSparsity:50,grassWind:100,grassColorVariation:50,grassPlants:false,grassThroughSnow:true,grassRadius:64,grassLod:true});
const saved=grassSettings({grassDensity:40,grassPlants:true,grassThroughSnow:false,grassRadius:32});
assert.equal(saved.grassDensity,40);assert.equal(saved.grassPlants,true);assert.equal(saved.grassThroughSnow,false);assert.equal(saved.grassRadius,32);
console.log('New defaults match owner preset; existing saved values survive.');
