import assert from 'node:assert/strict';
import {cityChunkRows,retainedRoofCell,cityZone,inCity,CITY_TERRAIN,CITY_GROUND,CITY_TITLE_SITES,nextCityTitleSite,cityLotPlan,cityHousePalette,CITY_CANAL,cityBridgeCenters,citySurfaceAt,cityGateCenters,CITY_WALL_SIDES,cityWallPoint,CITY_WALL_RADIUS,isGrandCityGate} from './world/abandoned-city.js';
import {fixtureMesh,isLightEmitter,cityLampTarget,CITY_CROWN_LIT,fixtureItem} from './survival/architecture.js';
import {BLOCK_BY_ID} from './art/block-catalog.js';
import {overworldProfile} from './world/overworld-select.js';
import {vistaSurface,biomeAt} from './world/terrain-profile.js';
import {generateChunk,makeWorld} from './world/chunk-world.js';
import {validSlot} from './world/world-slots.js';
const seed='fallen-capital',profile=overworldProfile([],seed,CITY_TERRAIN);
assert.equal(profile.city,true);
assert.equal(biomeAt(7,0,profile),'abandoned_city');
assert.equal(biomeAt(999,999,profile),'plains');
assert.equal(inCity(7,511),true);
assert.equal(inCity(7,512),false);
assert.equal(validSlot({id:'abcdef0123456789abcdef01',mode:'creative',name:'Capital',seed,generation:CITY_TERRAIN}),true);
const samples=[[7,-2],[10,1],[-6,-4],[-1,15],[-8,3],[0,0],[-2,-1],[0,-2],[1,-3],[-12,0],[12,0],[0,19],[23,19],[-31,-30],[32,30]];
let count=0,shapes=0,materials=new Set();
for(const [cx,cz] of samples){
 for(let z=cz-1;z<=cz+1;z++)for(let x=cx-1;x<=cx+1;x++){
  const rows=cityChunkRows(x,z,109);
  assert.deepEqual(rows,cityChunkRows(x,z,109));
  const used=new Set();
  for(const [wx,y,wz,id] of rows){
   assert.equal(Math.floor(wx/16),x);assert.equal(Math.floor(wz/16),z);
   assert.ok(y>=CITY_GROUND-4&&y<CITY_GROUND+30);
   assert.ok(!id||BLOCK_BY_ID.has(id),'Unknown block '+id);
   const key=[wx,y,wz].join();assert.ok(!used.has(key));used.add(key);
   if(id){materials.add(id);if(/_stairs|_slab/.test(id))shapes++} count++;
  }
 }
}
assert.ok(shapes>100);assert.ok(materials.has('tilled_soil'));assert.ok(materials.has('furnace'));
assert.deepEqual([cityZone(7,0),cityZone(-200,0),cityZone(180,0),cityZone(7,280)],['royal','residential','production','farming']);
let active=profile;const world=makeWorld(()=> 'creative',()=>active);
const c=world.ensure(-1,-2); const original=c.blocks.features.values();
const wall=[...original].find(b=>b.y>CITY_GROUND&&['stone','cobble','limestone'].includes(b.type));
assert.ok(wall);const {x,y,z,type}=wall;
assert.equal(world.getBlock(x,y,z).type,type);
assert.equal(world.edit(x,y,z,null),true);assert.equal(world.getBlock(x,y,z),undefined);
assert.equal(world.edit(x,y,z,'stone'),true);assert.equal(world.getBlock(x,y,z).type,'stone');
assert.ok(world.serialize().some(row=>row[0]===x&&row[1]===y&&row[2]===z&&row[3]==='stone'));
world.clearLoadedChunks();world.ensure(-1,-2);assert.equal(world.getBlock(x,y,z).type,'stone');
world.clearLoadedChunks();world.clearEdits();active=overworldProfile([],seed,'flat-v2');world.ensure(-1,-2);
assert.equal(world.getBlock(x,y,z),undefined);
assert.equal(generateChunk(0,0,'creative',profile).blocks.at(7,201),undefined);
assert.ok(vistaSurface(-16,-18,profile).y>CITY_GROUND+1);
console.log('City tests passed:',count,'rows,',shapes,'shaped blocks,',materials.size,'materials; deterministic zones, spawn, map heights and persistent block edits. Ordinary Flat remains unchanged.');

const central=makeWorld(()=> 'creative',()=>profile);
const wet=central.ensure(0,-1);central.ensure(-1,-1);central.ensure(0,0);
assert.equal(central.getBlock(0,CITY_GROUND,-6).type,'water');
assert.ok([...central.liquidBlocks(wet)].some(b=>b.x===0&&b.y===CITY_GROUND&&b.z===-6));
assert.equal(central.getBlock(4,CITY_GROUND+2,-8).type,'cast_iron_post');
assert.ok(fixtureMesh('cast_iron_post').bounds[3]<1);
assert.ok(isLightEmitter('iron_lantern'));
assert.equal(central.getBlock(4,CITY_GROUND+5,-8).type,'cast_iron_crown');
assert.ok(!isLightEmitter('cast_iron_crown'));
assert.ok(!central.lightsNear(0,-1).some(b=>b.x===4&&b.y===CITY_GROUND+5&&b.z===-8));
assert.equal(central.edit(4,CITY_GROUND+5,-8,'iron_lantern'),true);
assert.equal(central.lightsNear(0,-1).filter(b=>b.x===4&&b.y===CITY_GROUND+5&&b.z===-8).length,1);
assert.equal(central.edit(0,CITY_GROUND,-6,null),true);
assert.ok(![...central.liquidBlocks(wet)].some(b=>b.x===0&&b.y===CITY_GROUND&&b.z===-6));
console.log('City street fixture tests passed: real water, partial post collision, natural lamp lighting, edits and no duplicate emitters.');

for(const scene of CITY_TITLE_SITES){
 assert.notEqual(nextCityTitleSite(scene.id,()=>0).id,scene.id);
 assert.notEqual(nextCityTitleSite(scene.id,()=>.999999).id,scene.id);
 assert.ok(inCity(scene.x,scene.z));
}
assert.equal(new Set(CITY_TITLE_SITES.map(x=>x.id)).size,17);
console.log('Seventeen verified nonrepeating title choices and unlit cast iron street fixtures.');

// The five fixed district landmarks must stay consistent across seeds.
for(const [tx,tz,plan] of [[-3,-2,'terrace'],[3,-1,'foundry'],[5,0,'rail-yard'],[-1,7,'farmstead'],[-4,1,'covered-market']]){
 assert.equal(cityLotPlan(tx,tz,109),plan);assert.equal(cityLotPlan(tx,tz,999),plan);
}
const district=makeWorld(()=> 'creative',()=>profile);
function cell(x,y,z){district.ensure(Math.floor(x/16),Math.floor(z/16));return district.getBlock(x,CITY_GROUND+y,z)?.type;}
const occupied=id=>id&&!BLOCK_BY_ID.get(id)?.plant;
const clear=(x,z)=>!occupied(cell(x,1,z))&&!occupied(cell(x,2,z))&&!!cell(x,0,z)&&cell(x,0,z)!=='water';
function route(x,z,goalX,goalZ,bounds){
 const checked=new Set(),queue=[[x,z]];
 while(queue.length){const [a,b]=queue.shift(),key=a+','+b;
  if(checked.has(key)||a<bounds[0]||a>bounds[1]||b<bounds[2]||b>bounds[3])continue;
  checked.add(key);if(!clear(a,b))continue;
  if(a===goalX&&b===goalZ)return true;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([a+dx,b+dz]);
 }
 return false;
}
assert.ok(route(-73,-34,-79,-47,[-86,-60,-61,-32]),'terrace street-to-home');
assert.ok(route(116,-3,116,-20,[107,131,-28,0]),'foundry wide gate-to-workshop');
assert.equal(cell(111,1,-24),'furnace');
assert.equal(cell(-16,0,243),'water');
assert.equal(cell(-17,0,243),'tilled_soil');
assert.ok(route(-8,256,-8,235,[-21,4,228,256]),'farm access');
assert.equal(cell(176,1,22),'blackstone_slab');
assert.ok(route(-105,64,-105,42,[-119,-93,36,64]),'market aisle');
console.log('Five fixed district variants, real water/furnace/rails, verified two-block walkable routes from streets to house, foundry, farm and market.');

const roofColors=new Set();
for(let x=-240;x<=-80;x+=17)for(let z=-120;z<=120;z+=19)roofColors.add(cityHousePalette(x,z,109).roof);
assert.ok(roofColors.size>=4);
assert.ok(route(7,-34,1,-46,[-24,25,-48,-33]),'castle entrance to nave');
assert.ok(route(1,-46,1,-54,[-11,13,-61,-44]),'palace nave to throne dais');
assert.equal(cell(0,4,-45),undefined);
assert.equal(cell(1,10,-45),'witchglass_teal');
assert.ok(cell(0,22,-53)?.includes('slab')||cell(0,22,-54)?.includes('slab'));
console.log('Royal route, tall facade opening and gabled roof verified; residential palettes:',[...roofColors]);


const canalWorld=makeWorld(()=> 'creative',()=>profile);
function canalCell(x,y,z){canalWorld.ensure(Math.floor(x/16),Math.floor(z/16));return canalWorld.getBlock(x,CITY_GROUND+y,z)?.type;}
for(const x of [-188,-161,-16,15,16,19,47,202]){
 assert.equal(canalCell(x,-4,128),'stone_brick');assert.equal(canalCell(x,-2,128),'water');
 assert.ok(canalCell(x,-2,123));assert.ok(canalCell(x,-2,133));
}
for(const x of [CITY_CANAL.minX,CITY_CANAL.maxX])assert.notEqual(canalCell(x,-2,128),'water');
for(const x of cityBridgeCenters){
 assert.equal(canalCell(x,1,128),'stone_brick');
 assert.equal(canalCell(x,1,121),'stone_brick_stairs_2_0_straight');
 assert.equal(canalCell(x,1,135),'stone_brick_stairs');
 assert.equal(canalCell(x,2,128),undefined);assert.equal(canalCell(x,3,128),undefined);
 assert.equal(canalCell(x,-2,128),'water');
 for(let z=122;z<=134;z++)assert.equal(canalCell(x,1,z),'stone_brick');
}
const water=citySurfaceAt(19,128,109);assert.equal(water.id,'water');assert.equal(water.groundY,197);assert.ok(Math.abs(water.depth-1.878)<.001);
const bridge=citySurfaceAt(7,128,109);assert.equal(bridge.id,'stone_brick');assert.equal(bridge.y,202);
const wetCanal=canalWorld.ensure(1,8);assert.ok([...canalWorld.liquidBlocks(wetCanal)].some(r=>r.x===19&&r.y===198&&r.z===128));
assert.equal(cityLotPlan(0,3,109),'radial-core');
assert.ok(['canal-park','canal-warehouse'].includes(cityLotPlan(0,4,109)));
assert.equal(canalWorld.edit(19,198,128,null),true);assert.equal(canalCell(19,-2,128),undefined);
canalWorld.clearLoadedChunks();assert.equal(canalCell(19,-2,128),undefined);
console.log('Canal: contained two-layer water, 13 bridges with continuous walkable deck and stair approaches, accurate distant water/bridge heights, waterfront lots and persistent edits.');


assert.equal(cityLotPlan(-5,2,109),'ruined-court');
assert.equal(cityLotPlan(5,5,109),'ruined-workshop');
assert.ok(route(-137,96,-137,86,[-148,-126,84,96]),'central ruin court accessible');
let ruins=[];
for(let cx=-10;cx<=-8;cx++)for(let cz=4;cz<=5;cz++)ruins.push(...cityChunkRows(cx,cz,109));
assert.ok(ruins.some(r=>r[3]==='brick_rubble'));
assert.ok(ruins.some(r=>r[3]==='cracked_stone_brick'));
assert.ok(ruins.some(r=>r[3]==='slate_stairs_1_0_straight'||r[3]==='slate_stairs_3_0_straight'));
assert.ok(ruins.some(r=>r[3]==='dark_oak_log'));
console.log('Ruined court and workshop lots: real debris, cracked masonry, open entry and maintained central route.');


const border=makeWorld(()=> 'creative',()=>profile);
function wallCell(side,u,v,h){const [x,z]=cityWallPoint(side,u,v);border.ensure(Math.floor(x/16),Math.floor(z/16));return border.getBlock(x,CITY_GROUND+h,z)?.type;}
assert.equal(cityGateCenters.length,15);
for(const side of CITY_WALL_SIDES){
 for(const center of cityGateCenters){
  for(let u=center-2;u<=center+2;u++)for(let v=-8;v<=8;v++){
   assert.equal(wallCell(side,u,v,1),undefined,side+' gate open');
   assert.equal(wallCell(side,u,v,2),undefined);
   assert.ok(wallCell(side,u,v,0));
  }
  assert.ok(wallCell(side,center,0,6));
  if(isGrandCityGate(center)){assert.ok(wallCell(side,center-7, -4,12));assert.ok(wallCell(side,center+7,0,4)===undefined);}
 }
 for(const u of [-416,-32,32,416]){
  assert.equal(wallCell(side,u,0,1),undefined);assert.equal(wallCell(side,u,0,2),undefined);
 }
 assert.ok(wallCell(side,18,0,2));assert.ok(wallCell(side,18,0,0));
 const [x,z]=cityWallPoint(side,18,0);assert.ok(citySurfaceAt(x,z,109).y>=204);
}
console.log('Outer curtain walls: 60 open gates, 12 grand gatehouses, road breaches, four sides, true gate floor and wall LOD.');

import {CITY_CORE,inRadialCore,radialStreet,arterialStreet,radialParcels,cityArterialPaths} from './world/city-street-plan.js';
assert.equal(radialStreet(7,72),3);assert.equal(radialStreet(7,59),2);assert.equal(radialStreet(20,72),2);
const parcels=radialParcels(109);assert.ok(parcels.length>=12,parcels.length);
for(const {x,z,w,d} of parcels)for(let a=x-1;a<=x+w;a++)for(let b=z-1;b<=z+d+1;b++)assert.equal(radialStreet(a,b),0,'parcel intersects public road');
assert.deepEqual(radialParcels(109),radialParcels(109));
const radialWorld=makeWorld(()=> 'creative',()=>profile);
function rc(x,y,z){radialWorld.ensure(Math.floor(x/16),Math.floor(z/16));return radialWorld.getBlock(x,CITY_GROUND+y,z)?.type;}
let roads=0;for(let x=CITY_CORE.minX;x<=CITY_CORE.maxX;x++)for(let z=CITY_CORE.minZ;z<=CITY_CORE.maxZ;z++)if(radialStreet(x,z)===2){
 roads++;assert.ok(rc(x,0,z));assert.ok(!rc(x,1,z)||BLOCK_BY_ID.get(rc(x,1,z))?.plant,'road blocked at '+x+','+z);
}
assert.ok(roads>1500);assert.ok(rc(7,6,72));assert.ok(arterialStreet(-57,128)===2);assert.ok(arterialStreet(71,128)===2);
console.log('Radial district:',parcels.length,'road-aware irregular footprints;',roads,'real road cells; central roundabout, curved ring, diagonal spokes and canal bridge links.');

const roadCache=new Map();
function roadBlock(x,y,z){
 const cx=Math.floor(x/16),cz=Math.floor(z/16),key=[cx,cz].join();
 if(!roadCache.has(key))roadCache.set(key,new Map(cityChunkRows(cx,cz,109).map(r=>[r.slice(0,3).join(),r[3]])));
 return roadCache.get(key).get([x,y,z].join());
}
for(const {points} of cityArterialPaths)for(let s=1;s<points.length;s++){
 const a=points[s-1],b=points[s],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
 for(let j=0;j<=n;j++){
  const x=Math.round(a[0]+(b[0]-a[0])*j/n),z=Math.round(a[1]+(b[1]-a[1])*j/n);
  if(z>=121&&z<=135||Math.abs(z)>469)continue; // separately-tested raised bridges and wall gates
  for(const y of [201,202]){const id=roadBlock(x,y,z);assert.ok(!id||BLOCK_BY_ID.get(id)?.plant,'arterial blocked at '+[x,y,z,id]);}
 }
}
console.log('All four gate-directed diagonal avenues have unobstructed centerlines outside separately-tested bridge and gate approaches.');
// A torch mark uses the ordinary persistent voxel edit/light index.
const marker=makeWorld(()=> 'survival',()=>profile);
marker.ensure(0,-1);
const mark=cityLampTarget(4,201,-8,marker.getMeshType);
assert.deepEqual(mark,{x:4,y:205,z:-8,lit:false});
assert.equal(cityLampTarget(7,201,-8,marker.getMeshType),null);
assert.equal(fixtureItem(CITY_CROWN_LIT),'cast_iron_crown');
assert.ok(BLOCK_BY_ID.get(CITY_CROWN_LIT).internal);
assert.ok(isLightEmitter(CITY_CROWN_LIT));
assert.equal(marker.edit(mark.x,mark.y,mark.z,CITY_CROWN_LIT),true);
assert.equal(marker.lightsNear(0,-1).filter(b=>b.x===4&&b.y===205&&b.z===-8).length,1);
assert.ok(cityLampTarget(4,201,-8,marker.getMeshType).lit);
marker.clearLoadedChunks();marker.ensure(0,-1);
assert.equal(marker.getMeshType(4,205,-8),CITY_CROWN_LIT);
assert.ok(marker.serialize().some(r=>r[0]===4&&r[1]===205&&r[2]===-8&&r[3]===CITY_CROWN_LIT));
assert.equal(marker.edit(4,205,-8,null),true);
assert.equal(marker.lightsNear(0,-1).filter(b=>b.x===4&&b.y===205&&b.z===-8).length,0);
assert.equal(cityLampTarget(4,201,-8,marker.getMeshType),null);
assert.ok(materials.has('dark_oak_fence'));
console.log('Persistent street lamp marker: contiguous post, no duplicate light, relight guard, chunk reload, removal.');

// Every damaged roof mask is a single connected bay, attached to an end.
for(let seed=1;seed<=40;seed++)for(const [w,d] of [[6,6],[9,12],[13,9],[23,18]]){
 const cells=new Set();for(let a=0;a<w;a++)for(let b=0;b<d;b++)if(retainedRoofCell(a,b,0,w-1,0,d-1,seed))cells.add(a+','+b);
 const start=cells.values().next().value,q=[start],seen=new Set(q);
 while(q.length){const [a,b]=q.shift().split(',').map(Number);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+dx)+','+(b+dz);if(cells.has(k)&&!seen.has(k)){seen.add(k);q.push(k);}}}
 assert.equal(seen.size,cells.size);assert.ok(cells.size<w*d);
 assert.ok([...Array(w)].every((_,i)=>cells.has(i+',0'))||[...Array(w)].every((_,i)=>cells.has(i+','+(d-1))));
}
console.log('160 damaged roof layouts form one connected bay with a retained end.');
