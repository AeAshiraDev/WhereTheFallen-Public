import {DYE_COLORS} from './dye-colors.js?v=1';
import {buildingMesh,buildingBounds} from './building-shapes.js?v=3';
import {isRepairBench,repairBenchPart,REPAIR_BENCH} from './tool-repair.js?v=1';
import {HATCH,hatchInfo} from './deck-hatch.js?v=sealed1';
import {pixelBox} from './furniture-pixel-art.js?v=allshape1';

import {fixtureItem,fixtureMesh} from './architecture.js?v=glass-solo2';
import {stationItem,stationInfo,isChest,CABINET_TILES} from './placed-stations.js?v=cabinet-lock4';

export const BED_ITEM='camp_bunk';
export const BED_HEIGHT=9/16;
const direction=[[0,-1],[1,0],[0,1],[-1,0]];
export const COLORED_BEDS=Object.freeze(DYE_COLORS.map(c=>({id:c.key+'_bed',name:c.name+' Bed',color:c.hex,key:c.key})));
const colorByBed=new Map(COLORED_BEDS.map(c=>[c.id,c]));
export const isBedItem=id=>id===BED_ITEM||colorByBed.has(id);
export const bedID=(part,n,item=BED_ITEM)=>item+'_'+part+'_'+n;
const info=new Map([BED_ITEM,...colorByBed.keys()].flatMap(item=>direction.flatMap((_,n)=>[[bedID('head',n,item),{head:true,dir:n,item}],[bedID('foot',n,item),{head:false,dir:n,item}]])));
export const BED_PARTS=Object.freeze([...info.keys()]);
export const isBed=id=>isBedItem(id)||info.has(id);
export const bedPart=id=>info.get(id);
export const inventoryBlock=id=>isBed(id)?(info.get(id)?.item??id):isRepairBench(id)?REPAIR_BENCH:hatchInfo(id)?HATCH:stationItem(fixtureItem(id));
export const furnitureHeight=id=>isBed(id)?BED_HEIGHT:isChest(id)||isRepairBench(id)?14/16:fixtureMesh(id)?.bounds[4]??1;

// Save rows continue to use the same [x,y,z,id] contract. Only the IDs of
// newly placed halves encode direction: the old one-cell bunk never moves.
export function bedPlacement(x,y,z,yaw,canUse,item=BED_ITEM){
  if(!isBedItem(item))return null;
  const dir=((Math.round(yaw/(Math.PI/2))%4)+4)%4,[dx,dz]=direction[dir];
  if(!canUse(x,y,z)||!canUse(x+dx,y,z+dz))return null;
  return [[x,y,z,bedID('foot',dir,item)],[x+dx,y,z+dz,bedID('head',dir,item)]];
}
export function bedPair(x,y,z,id,typeAt){
  const b=info.get(id);
  if(!b)return {anchor:[x,y,z],partner:null};
  const [dx,dz]=direction[b.dir],sign=b.head?-1:1;
  const partner=[x+dx*sign,y,z+dz*sign];
  if(typeAt(...partner)!==bedID(b.head?'foot':'head',b.dir,b.item))return {anchor:[x,y,z],partner:null};
  return {anchor:b.head?[x,y,z]:partner,partner};
}

const frame={all:'oak_planks'};
const bedWood={all:'bunk_native_wood'};
export const colorBedTile=(item,part)=>'bed_'+colorByBed.get(item)?.key+'_'+part;
const bedTiles=(part,item=BED_ITEM)=>colorByBed.has(item)?{top:colorBedTile(item,part??'foot'),side:colorBedTile(item,'edge'),bottom:'bunk_native_wood'}:({top:'bunk_native_'+(part??'legacy'),side:'bunk_native_edges',bottom:'bunk_native_wood'});
export const FURNITURE_TILES=['crafting_table_side','crafting_table_front','chest_front','chest_back',
  ...['head','foot'].flatMap(part=>['top','side','end'].map(face=>'camp_bunk_'+part+'_'+face)),...COLORED_BEDS.flatMap(c=>['head','foot','edge'].map(part=>colorBedTile(c.id,part)))];
export function drawColoredBedTile(name,g){const m=/^bed_(.+)_(head|foot|edge)$/.exec(name);if(!m)return false;const c=colorByBed.get(m[1]+'_bed');if(!c)return false;const rgb=[1,3,5].map(i=>parseInt(c.color.slice(i,i+2),16));const shade=f=>'rgb('+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')';const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  r(0,0,16,16,shade(.96));for(let y=0;y<16;y++)for(let x=0;x<16;x++)if((x*7+y*13)%11===0)r(x,y,1,1,shade(1.09));r(0,0,1,16,shade(.64));r(13,0,2,16,shade(.72));r(1,1,1,14,shade(1.17));if(m[2]==='head'){r(2,1,11,4,'#dfdfd0');r(3,1,9,1,'#f4f2df');r(2,4,11,1,'#a4a69c');r(1,6,13,1,shade(.71));r(2,7,11,1,shade(1.16));}else if(m[2]==='edge'){r(0,4,16,1,shade(1.17));r(0,7,16,1,shade(.65));r(0,8,16,8,'#8f6d4c');}else{r(2,12,11,1,shade(.65));r(2,13,11,1,shade(1.17));}return true;}
const chest=[pixelBox([.0625,.0625,.0625,.9375,.875,.9375],null),pixelBox([.125,0,.125,.875,.0625,.875],frame,['top'])];
function bunk(part,item=BED_ITEM){
  const exterior=part?part==='head'?'back':'front':null;
  const join=exterior==='back'?'front':exterior==='front'?'back':null;
  const z0=part==='foot'?0:.0625,z1=part==='head'?1:.9375;
  const legs=(part==='head'?[z0]:part==='foot'?[z1-.125]:[z0,z1-.125]).flatMap(z=>
    [.0625,.8125].map(x=>pixelBox([x,0,z,x+.125,.1875,z+.125],bedWood,['top'])));
  const rims=Object.fromEntries(['front','back','left','right'].map(face=>[face,[0,0]]));
  const sides={top:[0,0],left:[0,4],right:[0,4],front:[0,4],back:[0,part==='foot'?4:8]};
  const mattress=pixelBox([.0625,.3125,z0,.9375,BED_HEIGHT,z1],bedTiles(part,item),join?[join,'bottom']:['bottom'],sides);
  // Bed tops orient the pattern lengthwise (X across the sheet, Z down).
  mattress.uvPixels.top=[0,0,14,(z1-z0)*16];
  return [pixelBox([.0625,.1875,z0,.9375,.3125,z1],bedWood,join?[join,'top']:['top'],rims),mattress,...legs];
}
const byPart={head:bunk('head'),foot:bunk('foot'),legacy:bunk(null)};
const coloredMeshes=new Map(COLORED_BEDS.map(c=>[c.id,{head:bunk('head',c.id),foot:bunk('foot',c.id)}]));
export function bedModelBoxes(item=BED_ITEM){const parts=coloredMeshes.get(item)??byPart;return [...parts.head,...parts.foot.map(box=>({...box,bounds:box.bounds.map((v,i)=>i%3===2?v+1:v)}))];}
const bedItemCache=new Map();
export const bedItemMesh=(item=BED_ITEM)=>{if(!bedItemCache.has(item))bedItemCache.set(item,{scale:.52,centerZ:1,centerY:.23,boxes:bedModelBoxes(item)});return bedItemCache.get(item);};
const cabinetCache=Array.from({length:8},(_,mask)=>{
  if(!mask)return chest;
  const l=mask&1,r=mask&2,lo=l?0:1/16,hi=r?1:15/16;
  const skip=[...(l?['left']:[]),...(r?['right']:[])];
  const reversed=(l?2:0)|(r?1:0),baseMask=mask&3;
  const front=mask&4?'cabinet_row_front_'+(reversed|4):CABINET_TILES[reversed];
  return [pixelBox([lo,1/16,1/16,hi,14/16,15/16],
    {front,back:CABINET_TILES[4+baseMask],side:'chest_side',top:CABINET_TILES[8+reversed],bottom:'oak_planks'},skip,
    {front:[r?0:1,1],back:[l?0:1,1],top:[1,r?0:1]}),
    pixelBox([l?0:.125,0,.125,r?1:.875,.0625,.875],frame,skip.concat('top'))];
});
function repairFurniture(id){
  const info=repairBenchPart(id),half=info?.half,lo=half===1?0:1/16,hi=half===0?1:15/16;
  const leg={all:'repair_bench_steel'},wood={all:'repair_bench_edge'},tile={...wood,top:half===1?'repair_bench_top_right':'repair_bench_top_left'};
  const legs=(half===0?[2/16]:half===1?[11/16]:[2/16,11/16]).flatMap(x=>[2/16,11/16].map(z=>pixelBox([x,0,z,x+3/16,11/16,z+3/16],leg,['top'])));
  return {dir:info?.dir??0,boxes:[pixelBox([lo,11/16,1/16,hi,14/16,15/16],tile,half===0?['right']:half===1?['left']:[]),...legs]};
}
export function furnitureMesh(id,mask=0){
  const building=buildingMesh(id);if(building)return building;
  if(isRepairBench(id))return repairFurniture(id);
  const hatch=hatchInfo(id);if(hatch)return hatch;
  if(isChest(id))return {dir:stationInfo(id)?.dir??0,boxes:cabinetCache[mask&7]};
  const b=info.get(id);
  if(b)return {dir:b.dir,boxes:(coloredMeshes.get(b.item)??byPart)[b.head?'head':'foot']};
  if(colorByBed.has(id))return {dir:0,boxes:coloredMeshes.get(id).foot};
  return id===BED_ITEM?{dir:0,boxes:byPart.legacy}:fixtureMesh(id,mask);
}
export const rotateXZ=(x,z,dir)=>dir===1?[1-z,x]:dir===2?[1-x,1-z]:dir===3?[z,1-x]:[x,z];

// Model hitbox and target outline share the same fractional height. Like a
// vanilla bed, the lower frame is treated as solid up to the top of the mattress.
export const furnitureBounds=(id,mask=0)=>buildingBounds(id)??hatchInfo(id)?.bounds??(isBed(id)?[.03125,0,.0,.96875,BED_HEIGHT,1]:isChest(id)?[mask&1?0:.0625,0,.0625,mask&2?1:.9375,.875,.9375]:isRepairBench(id)?[repairBenchPart(id)?.half===1?0:.0625,0,.0625,repairBenchPart(id)?.half===0?1:.9375,.875,.9375]:fixtureMesh(id,mask)?.bounds??null);
export function worldFurnitureBounds(id,mask=0){
  const b=furnitureBounds(id,mask),dir=info.get(id)?.dir??repairBenchPart(id)?.dir??stationInfo(id)?.dir??fixtureMesh(id)?.dir??0;
  if(!b||!dir)return b;
  const a=rotateXZ(b[0],b[2],dir),c=rotateXZ(b[3],b[5],dir);
  return [Math.min(a[0],c[0]),b[1],Math.min(a[1],c[1]),Math.max(a[0],c[0]),b[4],Math.max(a[1],c[1])];
}
// Use exactly the same shell and recessed plinth as the rendered model.
const chestHitboxes=Array.from({length:4},(_,dir)=>cabinetCache.map(boxes=>boxes.map(({bounds:b})=>{
  const a=rotateXZ(b[0],b[2],dir),c=rotateXZ(b[3],b[5],dir);
  return [Math.min(a[0],c[0]),b[1],Math.min(a[1],c[1]),Math.max(a[0],c[0]),b[4],Math.max(a[1],c[1])];
})));
export const worldChestHitboxes=(id,mask=0)=>chestHitboxes[stationInfo(id)?.dir??0][mask&3];
export function rayFurniture(o,d,x,y,z,id,max){
  return rayBounds(o,d,x,y,z,worldFurnitureBounds(id),max);
}
export function rayBounds(o,d,x,y,z,bounds,max){
  const at=[x,y,z];
  let low=0,high=max,normal=null;
  for(let i=0;i<3;i++){
    if(Math.abs(d[i])<1e-9){
      if(o[i]<at[i]+bounds[i]||o[i]>at[i]+bounds[i+3])return null;
      continue;
    }
    const a=(at[i]+bounds[i]-o[i])/d[i],b=(at[i]+bounds[i+3]-o[i])/d[i];
    if(Math.min(a,b)>low){low=Math.min(a,b);normal=[0,0,0];normal[i]=d[i]>0?-1:1;}
    high=Math.min(high,Math.max(a,b));if(low>high)return null;
  }
  return {distance:low,normal};
}



