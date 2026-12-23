
// Deterministic, sparse X/Z streaming. A column stores layer rules, not one object per voxel.
import {cityChunkRows} from './abandoned-city.js?v=1';
import {memoSeedColumns} from './seed-column-cache.js?v=1';
import {SHORE_RADIUS} from '../render/water-shore.js?v=depth4';
import {MAX_LIGHT_RADIUS} from '../render/block-light.js?v=5';
import {FRACTURE_ORE,FRACTURE_RADIUS,validFractureMark,sourceFractureMark,normalizeFractureMark,fractureStyle,fractureMarkForStyle,rollFractureStyle} from './fracture.js?v=4';
import {isChest,stationItem} from '../survival/placed-stations.js?v=2';
import {repairBenchPart} from '../survival/tool-repair.js?v=1';
export const CRAFTING_CHEST_RADIUS=20;
export const craftDistance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
export const inCraftRange=(a,b)=>craftDistance2(a,b)<=CRAFTING_CHEST_RADIUS**2;
import {isLightEmitter} from '../survival/architecture.js?v=echo1';
import {SKY_EDIT_RADIUS} from '../render/sky-light.js?v=1';
import {BIOME_DECOR,isReplaceableCover} from './biome-decor.js?v=3';
import {saplingForLog,FORESTRY_SAPLINGS} from './forestry.js?v=cavemouths1';
import {STAGES as CROP_STAGES} from '../survival/survival-farm.js?v=mastery3';
import {groundCover} from './ground-cover.js?v=1-frontier1';
import {createLiminalPlanner,liminalLight} from './liminal-sites.js?v=medieval-sites1';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {biomeNoise} from './overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {terrainHeight,biomeAt,terrainColumn,columnType,treePlan,roundTreeCorner,highlandTreeVoxels,TREE_HALO,normalizeProfile,WORLD_FLOOR,WORLD_CEILING,CAVE_WALK_Y} from './terrain-profile.js?v=overworld1024-flat200-frontier1';
export {terrainHeight,biomeAt,WORLD_FLOOR,WORLD_CEILING,CAVE_WALK_Y};
export const liminalPlanner=createLiminalPlanner(terrainColumn);
export const CHUNK_SIZE=16;
export const chunkCoord=n=>Math.floor(n/CHUNK_SIZE);
const chunkKey=(cx,cz)=>cx+','+cz;
const key=(lx,y,lz)=>y*256+lz*16+lx;
const inY=y=>Number.isInteger(y)&&y>=WORLD_FLOOR&&y<=WORLD_CEILING;
const groundNeighbours=[[1,0],[-1,0],[0,1],[0,-1]];
const lightBorder=MAX_LIGHT_RADIUS+1;
// Sweep fragile surface decoration (including loose pebbles), never stone blocks,
// structural glass/panes, bamboo/cactus, kelp, doors or storage.
export const fluidWashable=id=>id==='torch'||CROP_STAGES.includes(id)||Object.hasOwn(FORESTRY_SAPLINGS,id)||isReplaceableCover(id);
export const validLavaFlowRow=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&
  Math.abs(r[0])<=1e6&&Math.abs(r[2])<=1e6&&r[1]>WORLD_FLOOR&&r[1]<=WORLD_CEILING&&
  (r[3]===-4||r[3]>=1&&r[3]<=4);
const flowObstacle=id=>!!id&&!fluidWashable(id);
const solidType=type=>Boolean(type&&type!=='water'&&type!=='lava'&&type!=='sea_kelp'&&type!=='torch'&&!type.startsWith('berry_')&&!type.endsWith('_sapling')&&!Object.hasOwn(BIOME_DECOR,type));
// Each chunk keeps 256 column descriptors plus sparse scenery and edits. Access
// by encoded cell key remains compatible with the original chunk API.
class ColumnBlocks {
  constructor(ox,oz,mode,profile) {
    this.ox=ox;this.oz=oz;this.mode=mode;
    this.columns=Array.from({length:256},(_,i)=>terrainColumn(ox+(i&15),oz+(i>>4),mode,profile));
    const planner=profile?.skyRuins;
    if(planner?.area(ox,oz,16).length)for(const col of this.columns){
      const runs=planner.column(col.x,col.z);
      if(runs?.length){col.ruins=runs;col.ruinTop=Math.max(...runs.map(r=>r[1]));}
    }
    this.hasNaturalLiquid=this.columns.some(c=>c.waterY>c.top||c.floodedCave);
    this.highestPossible=this.columns.reduce((y,c)=>Math.max(y,c.top,c.waterY??-1,c.lavaY??-1,c.ruinTop??-1),-1);
    this.features=new Map();this.overrides=new Map();
    this.featureTops=new Int16Array(256).fill(-1);this.editTops=new Int16Array(256).fill(-1);
    this.count=this.columns.reduce((sum,c)=>sum+Math.max(c.top,c.waterY??-1)+1-Math.max(0,c.caveTop-c.gap+1)-Math.max(0,c.caveTop2-c.caveLow2+1)+(c.ruins?.reduce((n,[lo,hi])=>n+Math.max(0,hi-Math.max(lo,Math.max(c.top,c.waterY??0)+1)+1),0)??0),0);
  }
  featureAt(k){
    const f=this.features.get(k);
    if(f?.groundCover){const support=this.overrides.get(k-256);if(support&&!solidType(support.type))return undefined;}
    return f;
  }
  baseType(i,y){const f=this.featureAt(y*256+i);return f?f.type??undefined:columnType(this.columns[i],y,this.mode);}
  typeAt(i,y){if(!inY(y))return undefined;const e=this.overrides.get(y*256+i);return e?e.type??undefined:this.baseType(i,y);}
  at(i,y){
    if(!inY(y))return undefined;
    const k=y*256+i,e=this.overrides.get(k);
    if(e)return e.type===null?undefined:e;
    const f=this.featureAt(k);if(f)return f.type===null?undefined:f;
    const c=this.columns[i],type=columnType(c,y,this.mode);
    return type?{x:c.x,y,z:c.z,type}:undefined;
  }
  get(k){return Number.isInteger(k)&&k>=0?this.at(k&255,k>>8):undefined;}
  has(k){return !!this.get(k);}
  addFeature(e,emptyOnly,replaceWater=false){
    const i=(e.z-this.oz)*16+e.x-this.ox,k=e.y*256+i;
    const old=this.baseType(i,e.y);
    if(old&&emptyOnly&&!(replaceWater&&old==='water'))return;
    this.count+=Number(!!e.type)-Number(!!old);
    this.features.set(k,e);
    this.featureTops[i]=Math.max(this.featureTops[i],e.y);
    if(e.type)this.highestPossible=Math.max(this.highestPossible,e.y);
  }
  apply(k,e){
    const i=k&255,old=this.typeAt(i,e.y);
    const affects=this.features.get(k+256)?.groundCover&&!this.overrides.has(k+256);
    const oldAbove=affects&&!!this.featureAt(k+256);
    this.overrides.set(k,e);
    this.count+=Number(!!e.type)-Number(!!old)+(affects?Number(!!this.featureAt(k+256))-Number(oldAbove):0);
    if(e.type){this.editTops[i]=Math.max(this.editTops[i],e.y);this.highestPossible=Math.max(this.highestPossible,e.y);}
    else if(e.y===this.editTops[i]){
      // Removing a block while assembling used to leave a phantom column top.
      // Keep the precise hint current so moving hulls don't collision-scan old air.
      let y=e.y-1;
      while(y>=0&&!this.overrides.get(y*256+i)?.type)y--;
      this.editTops[i]=y;
    }
  }
  top(i,predicate=solidType){
    let y=Math.max(this.columns[i].top,this.columns[i].waterY??-1,this.columns[i].ruinTop??-1,this.featureTops[i],this.editTops[i]);
    for(;y>=0;y--)if(predicate(this.typeAt(i,y)))return y;
    return -1;
  }
  get size(){return this.count;}
  *values(){
    for(let i=0;i<256;i++){
      const top=Math.max(this.columns[i].top,this.columns[i].waterY??-1,this.columns[i].ruinTop??-1,this.featureTops[i],this.editTops[i]);
      for(let y=0;y<=top;y++){const block=this.at(i,y);if(block)yield block;}
    }
  }
}
const treeMemos=new WeakMap();
function memoTreePlan(profile){
  if(typeof profile!=='object'||!profile)return (x,z)=>treePlan(x,z,profile);
  let sample=treeMemos.get(profile);
  if(!sample){sample=memoSeedColumns((x,z)=>treePlan(x,z,profile));treeMemos.set(profile,sample);}
  return sample;
}
export function generateChunk(cx,cz,mode='creative',profile='highlands'){
  profile=normalizeProfile(profile);
  const originX=cx*16,originZ=cz*16,blocks=new ColumnBlocks(originX,originZ,mode,profile);
  if(profile?.flat){
    if(profile.city){
      for(const [x,y,z,type] of cityChunkRows(cx,cz,seedHash(profile.seed)))blocks.addFeature({x,y,z,type},false);
      // A compact list of generated fountains/wells/lights; don't scan every
      // built cell on each liquid or lighting mesh rebuild.
      blocks.cityWater=[];blocks.cityLights=[];
      for(const f of blocks.features.values()){
        if(f.type==='water')blocks.cityWater.push(f);
        else if(isLightEmitter(f.type))blocks.cityLights.push(f);
      }
      if(blocks.cityWater.length)blocks.hasNaturalLiquid=true;
    }
    return {cx,cz,originX,originZ,blocks,id:chunkKey(cx,cz),dirty:true,buffer:null,count:0};
  }
  function set(x,y,z,type,emptyOnly=false,rootChunk=null,wetRoots=false,groundCover=false){
    if(x<originX||x>=originX+16||z<originZ||z>=originZ+16||!inY(y)||y===0)return;
    blocks.addFeature(rootChunk?{x,y,z,type,rootChunk}:{x,y,z,type,groundCover},emptyOnly,wetRoots);
  }
  if(profile!=='legacy'){
    const crowns=new Map(),planTree=memoTreePlan(profile),own=chunkKey(cx,cz);
    for(let x=originX-TREE_HALO;x<originX+16+TREE_HALO;x++)for(let z=originZ-TREE_HALO;z<originZ+16+TREE_HALO;z++){
      const tree=planTree(x,z);if(!tree)continue;
      const owner=chunkKey(chunkCoord(x),chunkCoord(z)),rootChunk=owner===own?null:owner;
      highlandTreeVoxels(x,z,tree,(tx,y,tz,type)=>{
        if(tx<originX||tx>=originX+16||tz<originZ||tz>=originZ+16)return;
        if(type===tree.trunk)set(tx,y,tz,type,true,rootChunk,tree.wetRoots===true&&(tx===x&&tz===z||y===tree.top+1));
        else{
          const k=key(tx-originX,y,tz-originZ);
          if(!crowns.has(k))crowns.set(k,{x:tx,y,z:tz,type,rootChunk});
        }
      });
    }
    // A tree grown in one chunk may put its crown in another. Stems always
    // precede foliage globally; explicit saved edits still apply over both.
    for(const {x,y,z,type,rootChunk} of crowns.values())set(x,y,z,type,true,rootChunk);
  }
  if(profile==='legacy')for(let x=originX-2;x<originX+18;x++)for(let z=originZ-2;z<originZ+18;z++){
    const tree=treePlan(x,z,profile);if(!tree)continue;
    const {top,height,trunk,leaves,pine}=tree,base=top+1;
    for(let y=base;y<base+height;y++)set(x,y,z,trunk);
    if(pine){
      for(let dy=-3;dy<=2;dy++){
        const radius=dy===2?0:dy>=0||dy===-2?1:2;
        for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
          if(radius>1&&Math.abs(dx)===radius&&Math.abs(dz)===radius)continue;
          set(x+dx,base+height-1+dy,z+dz,leaves,true);
        }
      }
    }else{
      for(let dy=-1;dy<=2;dy++){
        const radius=dy===2?1:2;
        for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
          if(Math.abs(dx)===radius&&Math.abs(dz)===radius&&roundTreeCorner(x+dx,z+dz,dy))continue;
          set(x+dx,base+height-1+dy,z+dz,leaves,true);
        }
      }
    }
  }
  for(const col of blocks.columns){
    const {x,z,top,config:p}=col;
    if(!p||col.mouth||Math.hypot(x-7,z)<4)continue;
    const random=biomeNoise(x,z,1,7901), wet=(col.waterY??-1)>top;
    if(!wet&&random<p.decorDensity*.36&&Object.hasOwn(BIOME_DECOR,p.decor)){
      set(x,top+1,z,p.decor,true);
      if(p.decor==='bamboo'){
        const segments=3+Math.floor(biomeNoise(x,z,1,6539)*5);
        for(let j=2;j<=segments;j++){
          if(blocks.typeAt((z-originZ)*16+x-originX,top+j))break;
          set(x,top+j,z,p.decor,true);
        }
      }
    }
    if(!wet&&(p.decor==='ice_spike'||p.decor==='hoodoo')&&random<p.decorDensity*.13){
      const height=2+Math.floor(biomeNoise(x,z,1,889)*5);
      for(let j=1;j<=height;j++)set(x,top+j,z,p.decor==='ice_spike'?'packed_ice':'terra_cotta',true);
    }
  }
  for(const col of blocks.columns){
    if(!col.marine||col.floodedCave&&col.caveTop2===col.top)continue;
    const {x,z,top,waterY,marine,marineDetail}=col;
    const r=biomeNoise(x,z,1,8474),patch=biomeNoise(x,z,14,6912);
    if(marine==='kelp_forest'&&patch>.42&&r<.095){
      const height=Math.min(waterY-top-3,2+Math.floor(biomeNoise(x,z,5,821)*6));
      for(let y=1;y<=height;y++)set(x,top+y,z,'sea_kelp',true,null,true);
    }else if(marine==='coral_gardens'&&waterY-top>4&&patch>.53&&r<.17){
      const id=marineDetail>.05?'reef_coral_teal':'reef_coral_pink';
      for(let y=1;y<=Math.ceil(patch*3);y++)set(x,top+y,z,id,true,null,true);
    }else if(marine==='basalt_vents'&&patch>.64&&r<.024){
      const height=2+Math.floor(patch*4);
      for(let y=1;y<height;y++)set(x,top+y,z,'basalt',true,null,true);
      set(x,top+height,z,'vent_chimney',true,null,true);
    }
  }
  if(profile!=='legacy'){
    const seed=seedHash(profile?.seed);
    for(let i=0;i<256;i++){
      const col=blocks.columns[i],{x,z,top,waterY}=col;
      if((waterY??-1)>top||Math.hypot(x-7,z)<4||blocks.baseType(i,top+1))continue;
      const lx=i&15,lz=i>>4;
      // Local descriptor lookup with exact world heights at the four seams.
      let relief=0;
      for(const [dx,dz] of groundNeighbours){
        const nx=lx+dx,nz=lz+dz;
        const h=nx>=0&&nx<16&&nz>=0&&nz<16?blocks.columns[nz*16+nx].top:terrainHeight(x+dx,z+dz,profile);
        relief=Math.max(relief,Math.abs(h-top));
      }
      const type=groundCover(col,blocks.baseType(i,top),relief,seed);
      if(type)set(x,top+1,z,type,true,null,false,true);
    }
  }
  if(mode==='survival'&&profile!=='legacy'){
    for(const {x,y,z,type} of liminalPlanner.chunk(cx,cz,profile))set(x,y,z,type);
    for(const {x,y,z,type} of liminalPlanner.ores(cx,cz,profile))set(x,y,z,type);
  }
  return {cx,cz,originX,originZ,blocks,id:chunkKey(cx,cz),dirty:true,buffer:null,count:0};
}
export function forReadyTerrainRange(chunk,loaded,draw){
  if(!chunk.meshReady||!chunk.count)return;
  const ranges=chunk.treeRanges;
  // One draw for the whole packed buffer once its seam owners are ready.
  if(!ranges?.some(([root])=>!loaded.get(root)?.meshReady)){draw(0,chunk.count);return;}
  if(chunk.baseCount)draw(0,chunk.baseCount);
  for(const [root,first,count] of ranges)if(loaded.get(root)?.meshReady&&count)draw(first,count);
}
const faces=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const WATER_SOURCE=8;
export const waterHeight=(strength=WATER_SOURCE)=>.11+strength*.096;
const sideChunks=[[0,0],[-1,0],[1,0],[0,-1],[0,1]];
export function makeWorld(getMode=()=> 'creative',getProfile=()=> 'highlands',onEdit){
  const chunks=new Map(),saved=new Map(),emitters=new Map(),editHighs=new Map(),fractureScars=new Map();
  const seamCache=new Map(),seamLimit=32;
  // Render jobs are tracked when edits happen, not rediscovered by scanning
  // every loaded chunk each animation frame. Preserve Map insertion order
  // for equal-priority mesh jobs; dense invalidations use the old iterator.
  const meshDirty=new Set(), meshOrder=new WeakMap();
  let meshSerial=0;
  function syncMeshDirty(c){
    if(chunks.get(c.id)===c&&(c.dirty||c.liquidDirty))meshDirty.add(c);
    else meshDirty.delete(c);
  }
  function meshCandidates(){
    if(meshDirty.size===0)return meshDirty.values();
    if(meshDirty.size*4>=chunks.size)return chunks.values();
    return [...meshDirty].sort((a,b)=>meshOrder.get(a)-meshOrder.get(b));
  }
  function clearLoadedChunks(){chunks.clear();meshDirty.clear();meshSerial=0;}
  let seamMode='',seamProfile='',wantedWindow=null;
  const pending=new Map(),pendingLava=new Map(),lavaRegions=new Map();
  let lavaDirty=false;
  function removeLava(id,k,flow=lavaRegions.get(id)){
    if(!flow?.delete(k))return;
    if(!flow.size)lavaRegions.delete(id);
    lavaDirty=true;
  }
  function serializeLava(){
    const rows=[];
    for(const flow of lavaRegions.values())for(const b of flow.values())rows.push([b.x,b.y,b.z,b.falling?-4:b.strength]);
    return rows;
  }
  function restoreLava(rows){
    if(!Array.isArray(rows))return;
    for(const r of rows){
      if(!validLavaFlowRow(r))continue;
      const [x,y,z,s]=r,cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz);
      let region=lavaRegions.get(id);
      if(!region)lavaRegions.set(id,region=new Map());
      region.set(key(x-cx*16,y,z-cz*16),{x,y,z,type:'lava',strength:Math.abs(s),falling:s<0});
    }
  }
  let craftLinks=null,craftTables=null,craftRevision=0;
  function clearCraftPreview(){craftLinks=null;craftTables=null;craftRevision++;}
  const horizontal=faces.filter(([,dy])=>dy===0);
  function context(){
    const mode=getMode(),profile=normalizeProfile(typeof getProfile==='function'?getProfile(mode):getProfile);
    if(mode!==seamMode||profile!==seamProfile){seamCache.clear();clearCraftPreview();seamMode=mode;seamProfile=profile;}
  }
  function seamBase(cx,cz,id){
    context();
    let base=seamCache.get(id);
    if(base)seamCache.delete(id);else base=generateChunk(cx,cz,seamMode,seamProfile);
    seamCache.set(id,base);
    if(seamCache.size>seamLimit)seamCache.delete(seamCache.keys().next().value);
    return base;
  }
  function seamType(cx,cz,id,k){
    const edits=saved.get(id),edit=edits?.get(k);
    if(edit)return edit.type??undefined;
    const blocks=seamBase(cx,cz,id).blocks,type=blocks.typeAt(k&255,k>>8);
    if(type&&Object.hasOwn(BIOME_DECOR,type)&&blocks.features.get(k)?.groundCover){
      const support=edits?.get(k-256);
      if(support&&!solidType(support.type))return undefined;
    }
    return type;
  }
  function mark(cx,cz){const c=chunks.get(chunkKey(cx,cz));if(c){c.dirty=true;c.meshEpoch=(c.meshEpoch??0)+1;syncMeshDirty(c);}}
  function ensure(cx,cz,pristine){
    const id=chunkKey(cx,cz);
    if(chunks.has(id))return chunks.get(id);
    context();
    const warm=pristine?.id===id?pristine:null;
    // Web Workers structured-clone Maps and typed arrays, but not prototypes.
    if(warm)Object.setPrototypeOf(warm.blocks,ColumnBlocks.prototype);
    const c=seamCache.get(id)??warm??generateChunk(cx,cz,seamMode,seamProfile);
    seamCache.delete(id);
    for(const [k,e] of saved.get(id)??[])c.blocks.apply(k,e);
    chunks.set(id,c);meshOrder.set(c,meshSerial++);syncMeshDirty(c);c.flow=new Map();c.lavaFlow=lavaRegions.get(id)??new Map();c.highestFlow=-1;
    for(const [k,b] of c.lavaFlow){
      if(c.blocks.typeAt(k&255,b.y))removeLava(id,k,c.lavaFlow);
      else c.highestFlow=Math.max(c.highestFlow,b.y);
      seedLava(b.x,b.y,b.z);
    }
    c.hotLights=[...(c.blocks.cityLights??[])];
    for(const col of c.blocks.columns)if(col.lavaY!=null){
      if((col.x&7)===1&&(col.z&7)===1)c.hotLights.push({x:col.x,y:col.lavaY,z:col.z,type:'lava'});
      seedNaturalLavaColumn(col);
    }
    // Wake natural sources on both sides when the second chunk arrives.
    for(const [dx,,dz] of horizontal){
      const neighbor=chunks.get(chunkKey(cx+dx,cz+dz));
      if(!neighbor)continue;
      for(let i=0;i<16;i++){
        const lx=dx<0?15:dx>0?0:i,lz=dz<0?15:dz>0?0:i;
        const col=neighbor.blocks.columns[lz*16+lx];
        if(col.lavaY!=null)seedNaturalLavaColumn(col);
      }
    }
    // Rehydrate derived water locally from saved sources and dug outlets.
    for(const [dx,dz] of sideChunks){
      for(const e of saved.get(chunkKey(cx+dx,cz+dz))?.values()??[]){
        if(!e.type||e.type==='water')seed(e.x,e.y,e.z);
        if(e.y<14||e.type==='lava'||e.type==='water')seedLavaIfNear(e.x,e.y,e.z);
      }
      if(dx||dz)for(const b of chunks.get(chunkKey(cx+dx,cz+dz))?.lavaFlow?.values()??[]){
        if(Math.abs(b.x-(cx*16+7.5))<=8.5&&Math.abs(b.z-(cz*16+7.5))<=8.5)seedLava(b.x,b.y,b.z);
      }
      if(dx||dz)for(const b of chunks.get(chunkKey(cx+dx,cz+dz))?.flow?.values()??[]){
        const bx=b.x-cx*16,bz=b.z-cz*16;
        if(bx>=-1&&bx<=16&&bz>=-1&&bz<=16)seed(b.x,b.y,b.z);
      }
    }
    return c;
  }
  function knownEmptyAbove(box,pad=0,precise=false){
    const y=Math.floor(box[1]+.002);
    if(y<1||box[4]>WORLD_CEILING+1)return false;
    const minX=Math.floor(box[0]+.001-pad),maxX=Math.floor(box[3]-.001+pad);
    const minZ=Math.floor(box[2]+.001-pad),maxZ=Math.floor(box[5]-.001+pad);
    for(let x=chunkCoord(minX);x<=chunkCoord(maxX);x++)for(let z=chunkCoord(minZ);z<=chunkCoord(maxZ);z++){
      const c=chunks.get(chunkKey(x,z));
      if(!c)return false;
      if(c.blocks.highestPossible>=y){
        if(!precise)return false;
        const b=c.blocks,lx=Math.max(0,minX-c.originX),hx=Math.min(15,maxX-c.originX),
          lz=Math.max(0,minZ-c.originZ),hz=Math.min(15,maxZ-c.originZ);
        for(let j=lz;j<=hz;j++)for(let i=lx;i<=hx;i++){
          const k=j*16+i,col=b.columns[k];
          if(Math.max(col.top,col.waterY??-1,col.lavaY??-1,b.featureTops[k],b.editTops[k])>=y)return false;
        }
      }
      if(c.highestFlow<y)continue;
      for(const liquid of [c.flow,c.lavaFlow])if(liquid?.size)
        for(const b of liquid.values())if(b.y>=y)return false;
    }
    return true;
  }
  function getBlock(x,y,z){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!inY(y))return undefined;
    const cx=chunkCoord(x),cz=chunkCoord(z);
    const c=chunks.get(chunkKey(cx,cz)),i=(z-cz*16)*16+x-cx*16;
    return c?.blocks.at(i,y)??c?.flow.get(y*256+i)??c?.lavaFlow.get(y*256+i);
  }
  // Gameplay probes need the loaded block type, not a new coordinate
  // object, and must not read seed terrain outside the loaded window.
  function getLoadedType(x,y,z){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!inY(y))return undefined;
    const cx=chunkCoord(x),cz=chunkCoord(z),c=chunks.get(chunkKey(cx,cz));
    if(!c)return undefined;
    const i=(z-cz*16)*16+x-cx*16,k=y*256+i;
    return c.blocks.typeAt(i,y)??c.flow.get(k)?.type??c.lavaFlow.get(k)?.type;
  }
  function getMeshBlock(x,y,z){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!inY(y))return undefined;
    const cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz),i=(z-cz*16)*16+x-cx*16;
    const live=chunks.get(id);
    if(live)return live.blocks.at(i,y)??live.flow.get(y*256+i)??live.lavaFlow.get(y*256+i);
    const edit=saved.get(id)?.get(y*256+i);
    if(edit)return edit.type===null?undefined:edit;
    return seamType(cx,cz,id,y*256+i)?seamBase(cx,cz,id).blocks.at(i,y):undefined;
  }
  function getMeshType(x,y,z){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!inY(y))return undefined;
    const cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz),i=(z-cz*16)*16+x-cx*16,live=chunks.get(id);
    if(live)return live.blocks.typeAt(i,y)??live.flow.get(y*256+i)?.type??live.lavaFlow.get(y*256+i)?.type;
    return seamType(cx,cz,id,y*256+i);
  }
  function meshReader(chunk){
    const {originX,originZ,blocks,flow,lavaFlow}=chunk;
    return (x,y,z)=>{
      const lx=x-originX,lz=z-originZ;
      if(lx>=0&&lx<16&&lz>=0&&lz<16){
        if(y<WORLD_FLOOR||y>WORLD_CEILING)return undefined;
        const i=lz*16+lx,k=y*256+i;
        return blocks.typeAt(i,y)??flow.get(k)?.type??lavaFlow.get(k)?.type;
      }
      return getMeshType(x,y,z);
    };
  }
  function flowAt(x,y,z){
    const cx=chunkCoord(x),cz=chunkCoord(z);
    return chunks.get(chunkKey(cx,cz))?.flow.get(key(x-cx*16,y,z-cz*16));
  }
  function baseAt(x,y,z){
    const cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz),k=key(x-cx*16,y,z-cz*16),c=chunks.get(id);
    if(c)return c.blocks.typeAt(k&255,y);
    return seamType(cx,cz,id,k);
  }
  function enqueue(x,y,z,allowNatural=false){
    if(y<=WORLD_FLOOR||y>WORLD_CEILING||!loaded(x,z))return;
    const k=x+','+y+','+z,old=pending.get(k);
    if(old){if(allowNatural)old.allowNatural=true;return;}
    pending.set(k,{x,y,z,allowNatural});
  }
  function seed(x,y,z,allowNatural=false){
    enqueue(x,y,z,allowNatural);
    for(const [dx,dy,dz] of faces)enqueue(x+dx,y+dy,z+dz,allowNatural);
  }
  function markLiquid(cx,cz,lx,lz,border=1){
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      if(dx<0&&lx>=border||dx>0&&lx<16-border||dz<0&&lz>=border||dz>0&&lz<16-border)continue;
      const c=chunks.get(chunkKey(cx+dx,cz+dz));if(c){c.liquidDirty=true;c.waterEpoch=(c.waterEpoch??0)+1;syncMeshDirty(c);}
    }
  }
  const moltenFlowAt=(x,y,z)=>{
    const cx=chunkCoord(x),cz=chunkCoord(z);
    return lavaRegions.get(chunkKey(cx,cz))?.get(key(x-cx*16,y,z-cz*16));
  };
  function seedNaturalLavaColumn({x,z,gap,lavaY}){
    for(let y=gap;y<=lavaY;y++){
      if(baseAt(x,y,z)!=='lava')continue;
      if(!flowObstacle(baseAt(x,y-1,z))||horizontal.some(([dx,,dz])=>loaded(x+dx,z+dz)&&!flowObstacle(baseAt(x+dx,y,z+dz))))
        seedLava(x,y,z);
    }
  }
  function seedLava(x,y,z){
    const queue=(a,b,c)=>{if(b>0&&b<=WORLD_CEILING&&loaded(a,c))pendingLava.set([a,b,c].join(','),[a,b,c]);};
    queue(x,y,z);
    for(const [dx,dy,dz] of faces)queue(x+dx,y+dy,z+dz);
  }
  function seedLavaIfNear(x,y,z,before=null,type=null){
    if(before==='lava'||type==='lava'||getBlock(x,y,z)?.type==='lava'||
       faces.some(([dx,dy,dz])=>getBlock(x+dx,y+dy,z+dz)?.type==='lava'))seedLava(x,y,z);
  }
  function stepLava(limit=96,cool=(x,y,z,type)=>edit(x,y,z,type,0,true),wash=(x,y,z)=>edit(x,y,z,null,0,true)){
    const batch=[],changes=[],cooled=[];
    for(const [k,p] of pendingLava){pendingLava.delete(k);batch.push(p);if(batch.length>=limit)break;}
    const feed=(x,y,z,down=false)=>{
      if(y<=WORLD_FLOOR||y>WORLD_CEILING)return 0;
      const id=baseAt(x,y,z);
      // A column pours straight down until it hits a surface.
      if(!down&&!flowObstacle(baseAt(x,y-1,z))&&!flowAt(x,y-1,z))return 0;
      return id==='lava'?4:!id?(moltenFlowAt(x,y,z)?.strength??0):0;
    };
    for(const [x,y,z] of batch){
      const cx=chunkCoord(x),cz=chunkCoord(z),c=chunks.get(chunkKey(cx,cz));if(!c)continue;
      const k=key(x-c.originX,y,z-c.originZ),base=baseAt(x,y,z),old=c.lavaFlow.get(k);
      const water=base==='water'||flowAt(x,y,z)?.type==='water';
      if((base==='lava'||old||water&&feed(x,y+1,z,true))&&(water||faces.some(([a,b,d])=>getBlock(x+a,y+b,z+d)?.type==='water'))){
        if(!base||base==='lava'||base==='water')cooled.push([x,y,z,base==='lava'?'obsidian':'cobble']);
        continue;
      }
      let strength=0,falling=false;
      if(!flowObstacle(base)&&!water){
        falling=feed(x,y+1,z,true)>0;
        if(falling)strength=4;
        else for(const [dx,,dz] of horizontal)strength=Math.max(strength,feed(x+dx,y,z+dz)-1);
      }
      if(strength===(old?.strength??0)&&(!strength||old.falling===falling))continue;
      changes.push({x,y,z,c,k,strength,falling,clear:strength&&fluidWashable(base)?base:null});
    }
    function commitLava({x,y,z,c,k,strength,falling,clear}){
      if(clear&&(baseAt(x,y,z)!==clear||wash(x,y,z,clear,'lava')===false||baseAt(x,y,z)))return false;
      const id=chunkKey(c.cx,c.cz);
      if(strength){
        c.lavaFlow.set(k,{x,y,z,type:'lava',strength,falling});lavaRegions.set(id,c.lavaFlow);
        c.highestFlow=Math.max(c.highestFlow,y);lavaDirty=true;
      }else removeLava(id,k,c.lavaFlow);
      mark(c.cx,c.cz);if((x&15)===0)mark(c.cx-1,c.cz);if((x&15)===15)mark(c.cx+1,c.cz);
      if((z&15)===0)mark(c.cx,c.cz-1);if((z&15)===15)mark(c.cx,c.cz+1);
      const dx=(x&15)===0?-1:(x&15)===15?1:0,dz=(z&15)===0?-1:(z&15)===15?1:0;
      if(dx&&dz)mark(c.cx+dx,c.cz+dz);
      seedLava(x,y,z);return true;
    }
    for(const change of changes)commitLava(change);
    for(const [x,y,z,id] of cooled)if(cool(x,y,z,id)!==false){
      const cx=chunkCoord(x),cz=chunkCoord(z),c=chunks.get(chunkKey(cx,cz));
      if(c)removeLava(chunkKey(cx,cz),key(x-c.originX,y,z-c.originZ),c.lavaFlow);
    }
    // Gravity moves up to four cells per wave; sideways flow still takes one.
    // Keep a global work cap and leave water contact to the normal cooling pass.
    let extra=limit;
    for(const {x,y,z,c,k,strength,falling} of changes){
      if(!extra)break;
      if(!strength||!falling||!c.lavaFlow.get(k)?.falling||feed(x,y+1,z,true)<=0)continue;
      for(let i=1;i<=3&&extra;i++){
        const down=y-i,base=baseAt(x,down,z);
        if(down<=WORLD_FLOOR||flowObstacle(base)||flowAt(x,down,z)||moltenFlowAt(x,down,z)||
          faces.some(([a,b,d])=>getBlock(x+a,down+b,z+d)?.type==='water'))break;
        if(!commitLava({x,y:down,z,c,k:k-i*256,strength:4,falling:true,clear:base??null}))break;
        extra--;
      }
    }
    return batch.length;
  }
  function lavaSurface(x,y,z){
    const b=getBlock(x,y,z);if(b?.type!=='lava')return 0;
    return b.falling||getMeshType(x,y+1,z)==='lava'?1:b.strength!=null?.16+b.strength*.14:.9;
  }
  function canRegenerateWater(x,y,z){
    if(y<=WORLD_FLOOR||y>WORLD_CEILING||!loaded(x,z))return false;
    const below=baseAt(x,y-1,z);
    if(!solidType(below)&&below!=='water')return false;
    let count=0;
    for(const [dx,,dz] of horizontal){
      // True water sources only; flowing and falling water never count.
      if(loaded(x+dx,z+dz)&&baseAt(x+dx,y,z+dz)==='water'&&++count===2)return true;
    }
    return false;
  }
  function stepWater(limit=200,wash=(x,y,z)=>edit(x,y,z,null,0,true)){
    // Read one wave, then commit. A falling cell restores full horizontal
    // reach when it lands, but only an actual source (an edit or a natural
    // water cell) feeds a stream without depending on another cell.
    const batch=[],changes=[],renewed=[],routes=new Map();
    for(const [id,p] of pending){pending.delete(id);batch.push(p);if(batch.length>=limit)break;}
    function route(sx,sy,sz,strength){
      const id=sx+','+sy+','+sz+','+strength;
      if(routes.has(id))return routes.get(id);
      if(!flowObstacle(baseAt(sx,sy-1,sz))){routes.set(id,0);return 0;}
      const horizon=Math.min(4,strength-1);
      let mask=0,closest=Infinity;
      for(let dir=0;dir<horizontal.length;dir++){
        const [dx,,dz]=horizontal[dir],x=sx+dx,z=sz+dz;
        if(flowObstacle(baseAt(x,sy,z)))continue;
        const visited=new Set([0,dx+dz*16]), queue=[[x,z,1]];
        let distance=Infinity;
        for(let i=0;i<queue.length;i++){
          const [tx,tz,depth]=queue[i];
          if(!flowObstacle(baseAt(tx,sy-1,tz))){distance=depth;break;}
          if(depth>=horizon||depth>=closest)continue;
          for(const [dx,,dz] of horizontal){
            const x=tx+dx,z=tz+dz,k=x-sx+16*(z-sz);
            if(!visited.has(k)){
              visited.add(k);
              if(!flowObstacle(baseAt(x,sy,z)))queue.push([x,z,depth+1]);
            }
          }
        }
        if(distance<closest){closest=distance;mask=0;}
        if(distance===closest)mask|=1<<dir;
      }
      routes.set(id,mask);return mask;
    }
    for(const {x,y,z,allowNatural} of batch){
      const cx=chunkCoord(x),cz=chunkCoord(z),c=chunks.get(chunkKey(cx,cz));
      if(!c)continue;
      const lx=x-cx*16,lz=z-cz*16,k=key(lx,y,lz),old=c.flow.get(k),base=c.blocks.typeAt(k&255,y);
      const natural=allowNatural||Boolean(old?.natural)||getEdit(x,y,z)?.type===null||
        horizontal.some(([dx,,dz])=>getEdit(x+dx,y,z+dz)?.type===null)||getEdit(x,y+1,z)?.type===null;
      const feed=(fx,fy,fz)=>{
        if(!inY(fy))return 0;
        const type=baseAt(fx,fy,fz);
        if(type==='water')return natural||getEdit(fx,fy,fz)?.type==='water'?WATER_SOURCE:0;
        return !type?(flowAt(fx,fy,fz)?.strength??0):0;
      };
      let strength=0,falling=false,flowX=0,flowZ=0;
      if(!flowObstacle(base)){
        if(!base&&canRegenerateWater(x,y,z)){renewed.push([x,y,z]);continue;}
        falling=feed(x,y+1,z)>0;
        if(falling)strength=WATER_SOURCE;
        else for(let dir=0;dir<horizontal.length;dir++){
          const [dx,,dz]=horizontal[dir],sx=x-dx,sz=z-dz,adj=feed(sx,y,sz),next=adj-1;
          if(adj<2||next<strength||!(route(sx,y,sz,adj)&1<<dir))continue;
          if(next>strength){strength=next;flowX=flowZ=0;}
          flowX+=dx;flowZ+=dz;
        }
      }
      if(strength===(old?.strength??0)&&(!strength||falling===old.falling&&flowX===old.flowX&&flowZ===old.flowZ))continue;
      changes.push({c,cx,cz,lx,lz,k,x,y,z,strength,falling,natural,flowX,flowZ,clear:strength&&fluidWashable(base)?base:null});
    }
    for(const {c,cx,cz,lx,lz,k,x,y,z,strength,falling,natural,flowX,flowZ,clear} of changes){
      if(clear&&(baseAt(x,y,z)!==clear||wash(x,y,z,clear,'water')===false))continue;
      if(strength){c.flow.set(k,{x,y,z,type:'water',strength,falling,natural,flowX,flowZ});c.highestFlow=Math.max(c.highestFlow,y);}
      else c.flow.delete(k);
      markLiquid(cx,cz,lx,lz);seed(x,y,z);seedLavaIfNear(x,y,z);
    }
    for(const [x,y,z] of renewed){
      if(!baseAt(x,y,z)&&canRegenerateWater(x,y,z)){
        const c=chunks.get(chunkKey(chunkCoord(x),chunkCoord(z)));
        c?.flow.delete(key(x-c.originX,y,z-c.originZ));
        edit(x,y,z,'water',0,true);
      }
    }
    return batch.length;
  }
  function waterSurface(x,y,z){
    const type=getLoadedType(x,y,z);
    if(type==='sea_kelp')return 1;
    if(type!=='water')return 0;
    const above=getMeshType(x,y+1,z);
    return above==='water'||above==='sea_kelp'?1:waterHeight(getBlock(x,y,z)?.strength);
  }
  function getTop(x,z,predicate=solidType){
    const cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz),i=(z-cz*16)*16+x-cx*16,live=chunks.get(id);
    if(live)return live.blocks.top(i,predicate);
    const base=seamBase(cx,cz,id).blocks,edits=saved.get(id);
    if(!edits)return base.top(i,predicate);
    for(let y=Math.max(base.columns[i].top,base.columns[i].waterY??-1,base.columns[i].ruinTop??-1,base.featureTops[i],editHighs.get(id)?.[i]??-1);y>=0;y--){
      const e=edits.get(y*256+i);
      if(predicate(e?e.type??undefined:base.typeAt(i,y)))return y;
    }
    return -1;
  }
  const loaded=(x,z)=>chunks.has(chunkKey(chunkCoord(x),chunkCoord(z)));
  let fireLightProvider=null;
  function lightsNear(cx,cz){
    const nearby=[];
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const id=chunkKey(cx+dx,cz+dz);
      for(const torch of emitters.get(id)?.values()??[])if(isLightEmitter(torch.type))nearby.push(torch);
      for(const hot of chunks.get(id)?.hotLights??[])if(!saved.get(id)?.has(key(hot.x&15,hot.y,hot.z&15)))nearby.push(hot);
    }
    if(fireLightProvider)nearby.push(...fireLightProvider(cx,cz));
    return nearby;
  }
  function caveSignsNear(cx,cz,range=1){
    context();
    const out=[];
    if(seamMode==='survival'&&seamProfile!=='legacy')
      for(let dx=-range;dx<=range;dx++)for(let dz=-range;dz<=range;dz++)
        for(const f of liminalPlanner.signs(cx+dx,cz+dz,seamProfile))
          if(f.kind!=='fracture'&&!getMeshType(f.x,f.y,f.z))out.push(f);
    return out;
  }
  function fractureOresNear(cx,cz,range=1){
    context();
    const out=[];
    if(seamMode==='survival'&&seamProfile!=='legacy')
      for(let dx=-range;dx<=range;dx++)for(let dz=-range;dz<=range;dz++)
        for(const f of liminalPlanner.ores(cx+dx,cz+dz,seamProfile))
          if(getMeshType(f.x,f.y,f.z)===FRACTURE_ORE)out.push(f);
    return out;
  }
  function fractureScarsNear(x,y,z){
    if(getMode()!=='survival'||!fractureScars.size)return [];
    const out=[],cx=chunkCoord(x),cz=chunkCoord(z);
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)
      for(const s of fractureScars.get(chunkKey(cx+dx,cz+dz))?.values()??[]){
        const d2=(s.x+.5-x)**2+(s.y+.5-y)**2+(s.z+.5-z)**2;
        if(d2<=30**2)out.push({x:s.x,y:s.y,z:s.z,d2,phase:s.scar,ore:s.type===FRACTURE_ORE});
      }
    return out.sort((a,b)=>a.d2-b.d2);
  }
  function meshFractureReader(chunk){
    const rows=saved.get(chunk.id??chunkKey(chunk.cx,chunk.cz));
    return (x,y,z,type)=>{
      const lx=x-chunk.originX,lz=z-chunk.originZ;
      if(lx<0||lx>=16||lz<0||lz>=16)return fractureStyleAt(x,y,z,type);
      return fractureStyle(rows?.get(key(lx,y,lz))?.scar,type);
    };
  }
  function fractureStyleAt(x,y,z,type){
    return fractureStyle(getEdit(x,y,z)?.scar,type);
  }
  function nudgeFracture(x,y,z,type,random=Math.random){
    if(getMode()!=='survival'||!solidType(type)||type==='bedrock'||isChest(type)||getMeshType(x,y,z)!==type)return false;
    const cx=chunkCoord(x),cz=chunkCoord(z),id=chunkKey(cx,cz);
    const k=key(x-cx*16,y,z-cz*16),prior=saved.get(id)?.get(k);
    let eligible=type===FRACTURE_ORE||Boolean(prior?.scar);
    if(!eligible){
      scan:for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
        for(const s of fractureScars.get(chunkKey(cx+dx,cz+dz))?.values()??[])
          if((s.x-x)**2+(s.y-y)**2+(s.z-z)**2<=FRACTURE_RADIUS**2){eligible=true;break scan;}
    }
    // Keep the mined source as an invisible anchor even if the hole is filled.
    if(!eligible||sourceFractureMark(prior?.scar))return false;
    const style=rollFractureStyle(fractureStyle(prior?.scar,type),random);
    // Style is metadata on the very same block, not a terrain edit callback,
    // physical update or relighting of neighboring chunks.
    const mark=fractureMarkForStyle(style);
    if(prior)prior.scar=mark;
    else{
      if(!saved.has(id))saved.set(id,new Map());
      saved.get(id).set(k,{x,y,z,type,scar:mark});
    }
    return {style};
  }
  function craftingChestsNear(x,y,z){
    context();
    if(seamMode!=='survival')return [];
    if(craftLinks?.x===x&&craftLinks.y===y&&craftLinks.z===z)return craftLinks.list;
    const table={x,y,z},r=CRAFTING_CHEST_RADIUS,found=new Map();
    const collect=t=>{
      if(!isChest(t.type))return;
      if(!inCraftRange(t,table))return;
      const d2=craftDistance2(t,table);
      const id=[t.x,t.y,t.z].join(',');
      found.set(id,{id,x:t.x,y:t.y,z:t.z,d2});
    };
    for(let cx=chunkCoord(x-r);cx<=chunkCoord(x+r);cx++)for(let cz=chunkCoord(z-r);cz<=chunkCoord(z+r);cz++){
      const edits=saved.get(chunkKey(cx,cz));
      if(seamProfile!=='legacy')
        for(const t of liminalPlanner.chunk(cx,cz,seamProfile)){
          const k=key(t.x-cx*16,t.y,t.z-cz*16);
          if(!edits?.has(k)&&isChest(t.type)&&isChest(getMeshType(t.x,t.y,t.z)))collect(t);
        }
      for(const t of edits?.values()??[])collect(t);
    }
    const list=[...found.values()].sort((a,b)=>a.d2-b.d2||a.y-b.y||a.x-b.x||a.z-b.z);
    craftLinks={x,y,z,list};return list;
  }
  function craftingTablesNear(x,y,z){
    context();
    if(seamMode!=='survival')return [];
    const cx=Math.floor(x/8)*8+4,cy=Math.floor(y/8)*8+4,cz=Math.floor(z/8)*8+4;
    if(craftTables?.x===cx&&craftTables.y===cy&&craftTables.z===cz)return craftTables.list;
    // Include tables just outside the player's range whose ring can
    // still cover a chest within placement reach. Scan only edited/generated stations.
    const r=CRAFTING_CHEST_RADIUS+13,found=new Map();
    const collect=t=>{
      if(stationItem(t.type)!=='crafting_table'||Math.abs(t.x-cx)>r||Math.abs(t.y-cy)>r||Math.abs(t.z-cz)>r)return;
      found.set([t.x,t.y,t.z].join(','),{x:t.x,y:t.y,z:t.z});
    };
    for(let sx=chunkCoord(cx-r);sx<=chunkCoord(cx+r);sx++)for(let sz=chunkCoord(cz-r);sz<=chunkCoord(cz+r);sz++){
      const touched=saved.get(chunkKey(sx,sz));
      if(seamProfile!=='legacy')for(const t of liminalPlanner.chunk(sx,sz,seamProfile)){
        if(!touched?.has(key(t.x-sx*16,t.y,t.z-sz*16)))collect(t);
      }
      for(const t of touched?.values()??[])collect(t);
    }
    const list=[...found.values()];
    craftTables={x:cx,y:cy,z:cz,list};return list;
  }
  function repairBenchPartsNear(x,y,z,kind='repair_bench'){
    const r=14,out=[];
    for(let cx=chunkCoord(x-r);cx<=chunkCoord(x+r);cx++)for(let cz=chunkCoord(z-r);cz<=chunkCoord(z+r);cz++){
      for(const t of saved.get(chunkKey(cx,cz))?.values()??[]){
        if(Math.abs(t.y-y)>5||Math.hypot(t.x+.5-x,t.z+.5-z)>r||!(kind==='repair_bench'?repairBenchPart(t.type):stationItem(t.type)===kind))continue;
        out.push({x:t.x,y:t.y,z:t.z});
      }
    }
    return out;
  }
  function liminalLightsNear(cx,cz,range=1){
    context();
    const nearby=new Map(),take=t=>nearby.set([t.x,t.y,t.z].join(','),t);
    for(let dx=-range;dx<=range;dx++)for(let dz=-range;dz<=range;dz++){
      const x=cx+dx,z=cz+dz,k=chunkKey(x,z),edits=saved.get(k);
      if(seamMode==='survival'&&seamProfile!=='legacy')for(const t of liminalPlanner.lights(x,z,seamProfile)){
        if(!edits?.has(key(t.x-x*16,t.y,t.z-z*16)))take(t);
      }
      for(const t of emitters.get(k)?.values()??[])if(liminalLight(t.type))take(t);
    }
    for(const f of caveSignsNear(cx,cz,range))if(f.kind==='wisp')take(f);
    return [...nearby.values()];
  }
  function edit(x,y,z,type,scarMark=0,renewed=false){
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!inY(y)||y===0&&type!=='bedrock')return false;
    const cx=chunkCoord(x),cz=chunkCoord(z),lx=x-cx*16,lz=z-cz*16,id=chunkKey(cx,cz),i=lz*16+lx;
    const k=y*256+i,e={x,y,z,type};
    const prior=saved.get(id)?.get(k);
    const previous=getBlock(x,y,z)?.type;
    const nearSeam=lx<2||lx>=14||lz<2||lz>=14;
    const trunkChanged=nearSeam&&!!saplingForLog(type)!==!!saplingForLog(chunks.has(id)?previous:getMeshType(x,y,z));
    const kept=validFractureMark(scarMark)?normalizeFractureMark(scarMark,type):
      sourceFractureMark(prior?.scar)?prior.scar:0;
    if(getMode()==='survival'&&validFractureMark(kept)){
      e.scar=kept;
      if(sourceFractureMark(kept)){
        if(!fractureScars.has(id))fractureScars.set(id,new Map());
        fractureScars.get(id).set(k,e);
      }
    }
    const oldAnomaly=getMode()==='survival'&&liminalLightsNear(cx,cz,0).some(t=>t.x===x&&t.y===y&&t.z===z);
    if(!saved.has(id))saved.set(id,new Map());
    saved.get(id).set(k,e);clearCraftPreview();
    if(type!==null)removeLava(id,k);
    onEdit?.(x,y,z,type,previous,renewed);
    if(type!==null){
      let h=editHighs.get(id);if(!h){h=new Int16Array(256).fill(-1);editHighs.set(id,h);}
      h[i]=Math.max(h[i],y);
    }
    const wasLight=emitters.get(id)?.has(k);
    if(isLightEmitter(type)||liminalLight(type)){
      if(!emitters.has(id))emitters.set(id,new Map());
      emitters.get(id).set(k,e);
    }else if(emitters.get(id)?.delete(k)&&!emitters.get(id).size)emitters.delete(id);
    if(oldAnomaly||wasLight||isLightEmitter(previous)||isLightEmitter(type)||liminalLight(type)||(emitters.size&&lightsNear(cx,cz).length)||getMode()==='survival'&&liminalLightsNear(cx,cz).length){
      for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
        if((dx===-1&&lx>=lightBorder)||(dx===1&&lx<CHUNK_SIZE-lightBorder)||(dz===-1&&lz>=lightBorder)||(dz===1&&lz<CHUNK_SIZE-lightBorder))continue;
        mark(cx+dx,cz+dz);
      }
    }
    const c=chunks.get(id);
    if(c){c.blocks.apply(k,e);mark(cx,cz);}
    markLiquid(cx,cz,lx,lz,SHORE_RADIUS);seed(x,y,z,true);seedLavaIfNear(x,y,z,previous,type);
    for(const [dx,,dz] of horizontal)enqueue(x+dx,y+1,z+dz,true);
    // Opening or closing a hole can change the preferred direction several
    // cells upstream even when those cells' own inputs did not change.
    for(let fy=y;fy<=y+1;fy++)for(let dx=-4;dx<=4;dx++)for(let dz=-4+Math.abs(dx);dz<=4-Math.abs(dx);dz++){
      const sx=x+dx,sz=z+dz;
      if(!flowAt(sx,fy,sz)&&getEdit(sx,fy,sz)?.type!=='water')continue;
      for(const [nx,,nz] of horizontal)enqueue(sx+nx,fy,sz+nz);
    }
    if(lx===0)mark(cx-1,cz);if(lx===15)mark(cx+1,cz);
    if(lz===0)mark(cx,cz-1);if(lz===15)mark(cx,cz+1);
    if(trunkChanged){
      // A shared leaf face can be two cells from the trunk, including around a corner.
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        if((!dx&&!dz)||dx<0&&lx>=2||dx>0&&lx<14||dz<0&&lz>=2||dz>0&&lz<14)continue;
        mark(cx+dx,cz+dz);
      }
    }
    if(chunks.size) {
      // A shaft opening or a roof replacement can change ambient sky light
      // several blocks across a seam, not just on the immediately touching face.
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        if((dx<0&&lx>=SKY_EDIT_RADIUS)||(dx>0&&lx<CHUNK_SIZE-SKY_EDIT_RADIUS)||
           (dz<0&&lz>=SKY_EDIT_RADIUS)||(dz>0&&lz<CHUNK_SIZE-SKY_EDIT_RADIUS))continue;
        mark(cx+dx,cz+dz);
      }
    }
    return true;
  }
  function* meshBlocks(chunk,opaqueType=solidType){
    const {cx,cz,originX,originZ,blocks}=chunk,seen=new Uint32Array((WORLD_CEILING-WORLD_FLOOR+1)*8);
    const records=(a,b)=>{const id=chunkKey(a,b);return (chunks.get(id)??seamBase(a,b,id)).blocks.columns;};
    const west=records(cx-1,cz),east=records(cx+1,cz),north=records(cx,cz-1),south=records(cx,cz+1);
    function candidate(i,y){
      if(!inY(y))return undefined;
      const k=(y-WORLD_FLOOR)*256+i,word=k>>>5,bit=1<<(k&31);
      if(seen[word]&bit)return undefined;
      seen[word]|=bit;return blocks.at(i,y)??chunk.lavaFlow.get(k);
    }
    function* span(i,lo,hi){
      for(let y=Math.max(0,lo);y<=hi;y++){const b=candidate(i,y);if(b)yield b;}
    }
    for(let i=0;i<256;i++){
      const col=blocks.columns[i],lx=i&15,lz=i>>4;
      const neighbors=[lx?blocks.columns[i-1]:west[i+15],lx<15?blocks.columns[i+1]:east[i-15],
        lz?blocks.columns[i-16]:north[i+240],lz<15?blocks.columns[i+16]:south[i-240]];
      // Top, cliffs, bedrock underside, and the five local cave profiles.
      // All other solid layers are generated only by lookup when mining reaches them.
      const top=col.top;

      // Preserve visit order and de-duplication. Hot spans avoid a temporary
      // generator per column/cave; the uncommon landmark path keeps span().
      const low=Math.min(top,neighbors[0].top+1,neighbors[1].top+1,neighbors[2].top+1,neighbors[3].top+1);
      for(let y=Math.max(0,low);y<=top;y++){const b=candidate(i,y);if(b)yield b;}
      if(col.ruins)for(const [lo,hi,id] of col.ruins){
        // Skip the sealed core of large landmarks, not their actual blocks.
        // Digs and non-opaque edits reopen precise neighbours below.
        let buried=hi-lo>=8&&opaqueType(id)?[[lo+1,hi-1]]:[];
        for(const other of neighbors){
          if(!buried.length)break;
          const common=[];
          for(const [a,b] of buried)for(const [l,h,type] of other.ruins??[]){
            const first=Math.max(a,l),last=Math.min(b,h);
            if(first<=last&&opaqueType(type))common.push([first,last]);
          }
          buried=common;
        }
        let from=lo;
        for(const [a,b] of buried){if(a>from)yield* span(i,from,a-1);from=Math.max(from,b+1);}
        yield* span(i,from,hi);
      }
      // Frozen water caps are solid geometry above the terrain column. The
      // liquid mesh excludes ice and hides the water underneath it.
      if(col.frozenSurface){const cap=candidate(i,col.waterY);if(cap)yield cap;}
      const bottom=candidate(i,0);if(bottom)yield bottom;
      for(let j=-1;j<4;j++){
        const c=j<0?col:neighbors[j];
        if(c.gap<=c.caveTop){
          const hi=Math.min(top,c.caveTop+1);
          for(let y=Math.max(0,c.gap-1);y<=hi;y++){const b=candidate(i,y);if(b)yield b;}
        }
        if(c.caveLow2<=c.caveTop2){
          const hi=Math.min(top,c.caveTop2+1);
          for(let y=Math.max(0,c.caveLow2-1);y<=hi;y++){const b=candidate(i,y);if(b)yield b;}
        }
      }
    }
    for(const b of chunk.lavaFlow.values()){const next=candidate((b.z-originZ)*16+b.x-originX,b.y);if(next)yield next;}
    for(const f of blocks.features.values()){
      const b=candidate((f.z-originZ)*16+f.x-originX,f.y);if(b)yield b;
    }
    // Procedural air cuts reveal walls the same way player digs do, including across seams.
    if(seamMode==='survival'&&seamProfile!=='legacy')for(const [dx,dz] of sideChunks){
      for(const e of liminalPlanner.chunk(cx+dx,cz+dz,seamProfile)){
        if(e.type!==null||e.x<originX-1||e.x>originX+16||e.z<originZ-1||e.z>originZ+16)continue;
        for(const [sx,sy,sz] of faces){
          const x=e.x-originX+sx,z=e.z-originZ+sz;
          if(x<0||x>15||z<0||z>15)continue;
          const b=candidate(z*16+x,e.y+sy);if(b)yield b;
        }
      }
    }
    // Add neighbors of digs and cutout edits below the procedural surface.
    // Read saved seam edits even before their chunk enters memory.
    for(const [dx,dz] of sideChunks){
      for(const e of saved.get(chunkKey(cx+dx,cz+dz))?.values()??[]){
        if(e.x<originX-1||e.x>originX+16||e.z<originZ-1||e.z>originZ+16)continue;
        const ix=e.x-originX,iz=e.z-originZ;
        if(ix>=0&&ix<16&&iz>=0&&iz<16){const b=candidate(iz*16+ix,e.y);if(b)yield b;}
        if(opaqueType(e.type))continue;
        for(const [x,y,z] of faces){
          const lx=ix+x,lz=iz+z;
          if(lx<0||lx>=16||lz<0||lz>=16)continue;
          const b=candidate(lz*16+lx,e.y+y);if(b)yield b;
        }
      }
    }
  }
  function dryLiquidChunk(chunk){
    // Any edited or flowing water and any natural cave/lake must still run
    // the original mesh. Adjacent edits can expose a seam, so keep that path.
    if(chunk.blocks.hasNaturalLiquid!==false||chunk.flow.size)return false;
    for(const [dx,dz] of sideChunks)if(saved.get(chunkKey(chunk.cx+dx,chunk.cz+dz))?.size)return false;
    return true;
  }
  function* liquidBlocks(chunk){
    if(dryLiquidChunk(chunk))return;
    const {cx,cz,originX,originZ,blocks,flow}=chunk,seen=new Uint32Array((WORLD_CEILING-WORLD_FLOOR+1)*8);
    const records=(a,b)=>{const id=chunkKey(a,b);return (chunks.get(id)??seamBase(a,b,id)).blocks.columns;};
    const west=records(cx-1,cz),east=records(cx+1,cz),north=records(cx,cz-1),south=records(cx,cz+1);
    function candidate(i,y){
      if(!inY(y))return undefined;
      const k=y*256+i,word=k>>>5,bit=1<<(k&31);if(seen[word]&bit)return undefined;
      seen[word]|=bit;
      const b=blocks.at(i,y)??flow.get(k);return b?.type==='water'||b?.type==='sea_kelp'?b:undefined;
    }
    for(let i=0;i<256;i++){
      const col=blocks.columns[i],lx=i&15,lz=i>>4;
      if(col.floodedCave)for(let y=col.caveLow2;y<=col.caveTop2;y++){const b=candidate(i,y);if(b)yield b;}
      if(!(col.waterY>col.top))continue;
      const neighbors=[lx?blocks.columns[i-1]:west[i+15],lx<15?blocks.columns[i+1]:east[i-15],
        lz?blocks.columns[i-16]:north[i+240],lz<15?blocks.columns[i+16]:south[i-240]];
      // Include the layer under frozen surfaces, so removing ice reveals water.
      const low=Math.min(col.waterY-1,...neighbors.map(n=>Math.max(n.top,n.waterY??-1)+1));
      for(let y=Math.max(col.top+1,low);y<=col.waterY;y++){const b=candidate(i,y);if(b)yield b;}
    }
    for(const b of blocks.cityWater??[]){
      const f=candidate((b.z-originZ)*16+b.x-originX,b.y);if(f)yield f;
    }
    for(const b of flow.values()){
      const f=candidate((b.z-originZ)*16+b.x-originX,b.y);if(f)yield f;
    }
    for(const [dx,dz] of sideChunks)for(const e of saved.get(chunkKey(cx+dx,cz+dz))?.values()??[]){
      const i=e.x-originX,j=e.z-originZ;
      for(const [sx,sy,sz] of [[0,0,0],...faces]){
        const lx=i+sx,lz=j+sz;
        if(lx<0||lx>15||lz<0||lz>15)continue;
        const b=candidate(lz*16+lx,e.y+sy);if(b)yield b;
      }
    }
  }
  function stream(x,z,radius,budget=1,retain=null,prime=null){
    const cx=chunkCoord(x),cz=chunkCoord(z),unloaded=[];
    for(const [id,c] of chunks)if(Math.max(Math.abs(cx-c.cx),Math.abs(cz-c.cz))>radius&&!retain?.has(id)){chunks.delete(id);meshDirty.delete(c);unloaded.push(c);}
    for(const c of unloaded)for(const b of c.flow.values()){
      const lx=b.x-c.originX,lz=b.z-c.originZ;
      if(lx===0||lx===15||lz===0||lz===15){markLiquid(c.cx,c.cz,lx,lz);seed(b.x,b.y,b.z);}
    }
    for(const c of unloaded)for(const b of c.lavaFlow.values()){
      const dx=(b.x&15)===0?-1:(b.x&15)===15?1:0,dz=(b.z&15)===0?-1:(b.z&15)===15?1:0;
      if(dx)mark(c.cx+dx,c.cz);
      if(dz)mark(c.cx,c.cz+dz);
      if(dx&&dz)mark(c.cx+dx,c.cz+dz);
      if(dx||dz)seedLava(b.x,b.y,b.z);
    }
    if(budget<=0)return unloaded;
    const leadX=prime?.x??0,leadZ=prime?.z??0;
    const windowKey=[cx,cz,radius,leadX,leadZ].join(',');
    if(wantedWindow?.key!==windowKey){
      const list=[];
      for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
        const near=dx*dx+dz*dz;
        const ahead=(dx-leadX)**2+(dz-leadZ)**2;
        list.push([cx+dx,cz+dz,chunkKey(cx+dx,cz+dz),near<=4?near:near*.58+ahead*.42]);
      }
      list.sort((a,b)=>a[3]-b[3]);wantedWindow={key:windowKey,list};
    }
    const wanted=[];
    const cap=prime?24:budget;
    for(const t of wantedWindow.list){
      if(!chunks.has(t[2]))wanted.push(t);
      if(wanted.length>=cap)break;
    }
    if(prime){
      let installed=0;
      for(const [x,z,id] of wanted){
        if(installed>=budget)break;
        const prepared=prime.pool.take(id);
        if(!prepared&&!seamCache.has(id))continue;
        ensure(x,z,prepared);installed++;
      }
      prime.pool.request(wanted,id=>chunks.has(id)||seamCache.has(id));
      // One foreground chunk maintains progress while a worker starts, fails,
      // or is still generating. The guaranteed player collision ring is separate.
      if(!installed&&prime.sync)for(const [x,z,id] of wanted)if(!chunks.has(id)){ensure(x,z);break;}
    }else for(const [x,z] of wanted)ensure(x,z);
    return unloaded;
  }
  function serialize(){
    const rows=[];
    for(const region of saved.values())for(const {x,y,z,type,scar} of region.values())rows.push(scar?[x,y,z,type,scar]:[x,y,z,type]);
    return rows;
  }
  function vistaEdits(x,z,size,pad=8){
    const out=[],x0=x-pad,z0=z-pad,x1=x+size+pad,z1=z+size+pad;
    const left=chunkCoord(x0),right=chunkCoord(x1-1),top=chunkCoord(z0),bottom=chunkCoord(z1-1);
    const take=region=>{for(const e of region?.values()??[])if(e.x>=x0&&e.x<x1&&e.z>=z0&&e.z<z1)out.push([e.x,e.y,e.z,e.type]);};
    if(saved.size<(right-left+1)*(bottom-top+1)){for(const region of saved.values())take(region);}
    else for(let b=top;b<=bottom;b++)for(let a=left;a<=right;a++)take(saved.get(chunkKey(a,b)));
    return out;
  }
  function getEdit(x,y,z){
    const cx=chunkCoord(x),cz=chunkCoord(z);
    return saved.get(chunkKey(cx,cz))?.get(key(x-cx*16,y,z-cz*16));
  }
  function clearEdits(){clearCraftPreview();fractureScars.clear();saved.clear();emitters.clear();seamCache.clear();editHighs.clear();pending.clear();pendingLava.clear();lavaRegions.clear();lavaDirty=false;for(const c of chunks.values()){c.flow.clear();c.lavaFlow.clear();}}
  return {chunks,markVisual:(x,z)=>mark(chunkCoord(x),chunkCoord(z)),markVisualLight:(x,z)=>{const cx=chunkCoord(x),cz=chunkCoord(z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)mark(cx+a,cz+b);},setFireLightProvider:fn=>{fireLightProvider=fn;},syncMeshDirty,meshCandidates,clearLoadedChunks,knownEmptyAbove,getBlock,getLoadedType,getMeshBlock,getMeshType,meshReader,getTop,roofY:getTop,meshBlocks,liquidBlocks,dryLiquidChunk,stepWater,stepLava,lavaSurface,waterSurface,canRegenerateWater,getEdit,vistaEdits,vistaBuildChunks:()=>editHighs.keys(),edit,ensure,stream,serialize,serializeLava,restoreLava,get lavaDirty(){return lavaDirty;},lavaSaved:()=>{lavaDirty=false;},loaded,lightsNear,liminalLightsNear,caveSignsNear,fractureOresNear,fractureScarsNear,meshFractureReader,fractureStyleAt,nudgeFracture,craftingChestsNear,craftingTablesNear,repairBenchPartsNear,get craftingRangeRevision(){return craftRevision+':'+chunks.size;},clearEdits};
}

