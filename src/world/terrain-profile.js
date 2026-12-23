import {inCity,citySurfaceAt,CITY_GROUND} from './abandoned-city.js?v=city-material1';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {WORLD_FLOOR,WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {caveMouth} from './cave-mouth.js?v=2';
import {organicGallery,variedGallery,CAVERN_VARIETY} from './organic-gallery.js?v=2';
import {shapeAt, SEA_LEVEL} from './overworld-shape.js?v=3';
import {pickBiome, pickCaveBiome, biomeNoise} from './overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {CONTINENT_SEA,MARINE_BIOMES} from './continents.js?v=mountainranges2-frontier1';
import {WORLD_BIOMES} from './overworld-biomes.js?v=1-frontier1';
// Deterministic climate, height and underground layers.
function hash2(x,z) {
  let n=(Math.imul(x,374761393)+Math.imul(z,668265263)+1442695041)|0;
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967295;
}
function legacyHeight(x,z) {
  const broad=Math.sin(x*.21)*1.35+Math.cos(z*.19)*1.25;
  const ridge=Math.sin((x+z)*.115+Math.cos(z*.12))*1.1;
  const fine=Math.sin(x*.48+z*.29)*.45;
  return Math.max(3,Math.floor(6.5+broad+ridge+fine));
}
const LEGACY_FLOOR=-8;

const periodicDistance=(v,period)=>Math.abs(v-Math.round(v/period)*period);
// Sample global coordinates so tunnels don't end or jump at a chunk border.
function caveCeiling(x,z){
  const eastWest=periodicDistance(z-3.9*Math.sin(x*.083)-3.1*Math.sin(x*.037),40);
  const northSouth=periodicDistance(x-7-3.0*Math.sin(z*.108)-3.7*Math.sin(z*.042),36);
  const roomWave=Math.sin((x+18)*.117)*Math.cos((z-15)*.098);
  const room=Math.max(0,(roomWave-.56)/.44);
  const eastWidth=2.25+1.85*room+.62*Math.sin(x*.135+z*.06);
  const northWidth=1.95+1.4*room+.47*Math.sin(x*.092-z*.13);
  const cross=eastWest<2.7&&northSouth<2.7;
  if(eastWest>eastWidth&&northSouth>northWidth&&!cross)return -6;
  if(cross||room>.66)return -2;
  return eastWest<1.15||northSouth<1.05||room>.28?-3:-4;
}
function underworldAt(x,y,z) {
  if(y===LEGACY_FLOOR)return 'bedrock';
  const a=hash2((x>>1)*31+y*72,(z>>1)*71-y*13);
  const b=hash2(x*21+z*31,y*71-z*13);
  if(y>=-4&&(a<.075||a<.17&&b<.35))return 'coal_ore';
  if(y<=-3&&(a>.875||a>.79&&b>.70))return 'iron_ore';
  return 'stone';
}

export {WORLD_FLOOR,WORLD_CEILING};
export const CAVE_WALK_Y=3;
export const normalizeProfile=profile=>profile==='legacy'?'legacy':profile?.name==='overworld'?profile:profile==='overworld'?'overworld':'highlands';
const upgraded=p=>p==='overworld'||p?.name==='overworld';
function chooseTerrain(x,z,profile){
  if(profile?.flat)return {height:profile.flatY,biome:profile.city&&inCity(x,z)?'abandoned_city':'plains',waterY:null};
  const weight=upgraded(profile)?profile?.weightAt?.(x,z)??1:0;
  if(weight===0)return ecology(x,z);
  const s=(profile?.shape??shapeAt)(x,z), biome=pickBiome(s,x,z);
  if(weight===1)return {...s,biome,aa:true};
  const old=ecology(x,z),base=old.height+(s.height-old.height)*weight;
  // A dry bank protects the unmodified old core. Taper terrain around that
  // bank, never the liquid Y; a broad shelf covers the wet/dry transition.
  const ramp=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
  const bank=ramp((weight-.15)/.28)*ramp((.84-weight)/.22);
  const height=Math.round(base+Math.max(0,SEA_LEVEL-base)*bank);
  const waterY=weight>.52&&height<SEA_LEVEL?SEA_LEVEL:null;
  return {...s,height,biome:weight>.46?pickBiome({...s,height,waterY,channel:s.channel&&waterY!==null},x,z):old.biome,waterY,aa:weight>.46};
}

const sites=[
  ['meadow',0,0],['alpine',69,-61],['frostwood',99,61],['forest',-68,-47],['mesa',-69,47],['dunes',-1,107],['forest',20,-113],
  ['alpine',160,125],['dunes',151,-122],['forest',-145,123],['frostwood',-153,-124],
];
function ecology(x,z){
  const xx=x+10*Math.sin(z*.039)+5*Math.sin(x*.069+z*.053);
  const zz=z+11*Math.sin(x*.037)-4*Math.sin(z*.073-x*.043);
  let d0=Infinity,first='meadow',weight=0,base=0,rough=0,spire=0;
  const heights={meadow:[43,5,0],forest:[56,9,1],alpine:[110,26,38],frostwood:[78,14,3],mesa:[68,14,9],dunes:[34,8,0]};
  for(const [tag,cx,cz] of sites){
    const d=Math.pow((xx-cx)-Math.round((xx-cx)/336)*336,2)+Math.pow((zz-cz)-Math.round((zz-cz)/304)*304,2);
    if(d<d0){d0=d;first=tag;}
    const q=1/(1+d*.0012),w=q*q*q;
    weight+=w;base+=w*heights[tag][0];rough+=w*heights[tag][1];spire+=w*heights[tag][2];
  }
  const rolling=.57*Math.sin(x*.062+Math.cos(z*.028))+.41*Math.cos(z*.068-Math.sin(x*.035))+.18*Math.sin(x*.186+z*.121);
  const veins=.5+.5*Math.sin(x*.144-z*.087)*Math.sin(z*.159+x*.118);
  const hill=base/weight+(rough/weight)*rolling+spire/weight*Math.pow(veins,2.5);
  return {biome:first,height:Math.max(24,Math.round(hill))};
}
const galleryAt=(x,z,top,p)=>(p.generation===CAVERN_VARIETY?variedGallery:organicGallery)(x,z,top,p.organicCaves,biomeNoise);
const mouthAt=(x,z,p,c)=>caveMouth(x,z,p,(a,b)=>chooseTerrain(a,b,p),(a,b,h)=>galleryAt(a,b,h,p),c);
export function terrainHeight(x,z,profile='highlands'){
  if(normalizeProfile(profile)==='legacy')return legacyHeight(x,z)+8;
  const c=chooseTerrain(x,z,profile);return mouthAt(x,z,profile,c)?.top??c.height;
}
// Natural ground only: sky ruins and constructed/edited columns are not used
// as the height reference. Return feet Y (the ground block is one below).
export function naturalMobSpawnY(x,z,profile,band){
  if(profile?.flat||profile==='legacy')return terrainHeight(x,z,profile)+1;
  const c=chooseTerrain(x,z,profile);
  const dryLegacy=c.waterY===undefined;
  if(!dryLegacy){
    const sea=c.continent?CONTINENT_SEA:SEA_LEVEL;
    if(c.height<sea||c.height>sea+band||c.waterY>c.height)return null;
  }
  const top=mouthAt(x,z,profile,c)?.top??c.height;
  if(!dryLegacy&&top<(c.continent?CONTINENT_SEA:SEA_LEVEL))return null;
  return top+1;
}
export function biomeAt(x,z,profile='highlands',y=null){
  if(profile==='legacy')return 'legacy';
  const s=chooseTerrain(x,z,profile);
  if(s.flood&&Number.isFinite(y)&&y>=Math.max(10,s.height-21)&&y<s.height-5)return 'drowned_caverns';
  if(s.marine&&(!Number.isFinite(y)||y>=s.height-26))return s.marine;
  if(s.aa&&Number.isFinite(y)&&y<s.height-10){
    const col=terrainColumn(x,z,'survival',profile);
    if(y>=col.gap&&y<col.caveTop+1)return pickCaveBiome(x,z,col.gap);
    if(y>=col.caveLow2&&y<col.caveTop2+1)return pickCaveBiome(x,z,col.caveLow2);
  }
  return s.biome;
}
// Surface-only query: no caves, ore, features or voxel volumes.
const vistaPalette={grass:[.38,.57,.27],dirt:[.49,.37,.25],coarse_dirt:[.47,.36,.26],podzol:[.35,.33,.21],mycelium:[.48,.40,.48],
  sand:[.74,.67,.47],red_sand:[.73,.40,.22],terra_cotta:[.61,.39,.26],sandstone:[.67,.57,.37],gravel:[.46,.46,.44],
  mud:[.32,.38,.29],clay:[.52,.57,.59],granite:[.48,.48,.49],stone:[.47,.50,.49],slate:[.38,.43,.49],
  snow_block:[.83,.87,.88],packed_ice:[.63,.78,.86],moss_block:[.33,.49,.24],water:[.22,.45,.58],water_cold:[.25,.46,.57]};
export function vistaSurface(x,z,profile){
  if(profile?.city){const city=citySurfaceAt(x,z,seedHash(profile.seed));if(city)return {...city,sub:city.baseId??city.id,stone:'stone',color:vistaPalette[city.id]??vistaPalette.stone,biome:'abandoned_city',weatherZone:'abandoned_city',wet:city.id==='water',...(city.id==='water'?{groundY:city.groundY??CITY_GROUND,depth:city.depth??1}: {})};}
  if(profile==='legacy')return {y:legacyHeight(x,z)+9,id:'grass',sub:'dirt',stone:'stone',color:vistaPalette.grass,wet:false};
  const c=chooseTerrain(x,z,profile),mouth=mouthAt(x,z,profile,c),top=mouth?.top??c.height,water=c.waterY>c.height;
  if(mouth){const id=WORLD_BIOMES[c.biome]?.stone??'stone';return {weatherZone:c.biome,y:top+1,id,sub:id,stone:id,color:vistaPalette[id]??vistaPalette.stone,wet:false};}
  const config=surfaceMaterials(c,x,z);
  const ice=water&&config?.water==='frozen'&&(.78*biomeNoise(x,z,42,4151)+.22*biomeNoise(x,z,13,7129))>(c.biome==='frozen_river'?.36:.44);
  if(water&&c.marine){
    const f=Math.min(1,(c.waterY-top)/95),palette=MARINE_BIOMES[c.marine].color;
    return {y:c.waterY+.878,groundY:top+1,id:'water',marine:c.marine,depth:c.waterY-top,color:palette.map((v,i)=>v*(1-f*.27)+(i===2?.05:0)),wet:true};
  }
  if(water&&!ice){
    const depth=c.waterY-top,f=c.wide?Math.min(1,depth/38):.48;
    return {y:c.waterY+.878,groundY:top+1,id:'water',color:c.wide?[.20-f*.12,.45-f*.22,.55-f*.16]:[.12,.32,.45],wet:true};
  }
  const col={x,z,top,biome:c.biome,config};
  const id=ice?'packed_ice':columnType(col,top,'creative');
  const under=ice?'packed_ice':columnType(col,top-1,'creative');
  return {weatherZone:water?'lake':c.biome,y:ice?c.waterY+1:top+1,id,sub:under,stone:ice?'packed_ice':columnType(col,top-5,'creative'),
    biome:id==='grass'&&config?c.biome:undefined,color:vistaPalette[id]??vistaPalette.grass,wet:false};
}
export function vistaTree(x,z,profile){
  const t=treePlan(x,z,profile);if(!t)return null;
  const colors={pine_leaves:[.20,.39,.29],birch_leaves:[.39,.57,.25],yellow_leaves:[.69,.61,.24],
    orange_leaves:[.65,.40,.19],red_leaves:[.59,.28,.24],mushroom_cap:[.61,.34,.34],
    pale_oak_leaves:[.55,.59,.51],jungle_leaves:[.26,.55,.28],mangrove_leaves:[.25,.43,.28]};
  return {...t,pine:t.trunk==='pine_log',color:colors[t.leaves]??[.29,.48,.26]};
}
// The tree planner and column generator use the same fixed natural shoreline.
function terrainWater(climate){return climate.waterY>climate.height?climate.waterY:null;}
export function terrainColumn(x,z,mode,profile){
  if(profile?.flat)return {x,z,top:profile.flatY,biome:profile.city&&inCity(x,z)?'abandoned_city':'plains',flat:true,gap:1,caveTop:0,caveLow2:1,caveTop2:0};
  if(profile==='legacy'){
    const top=legacyHeight(x,z)+8,c=mode==='survival'?caveCeiling(x,z)+8:7;
    return {x,z,top,biome:'legacy',gap:mode==='survival'?3:1,caveTop:c,caveLow2:1,caveTop2:0};
  }
  const climate=chooseTerrain(x,z,profile),mouth=mouthAt(x,z,profile,climate),{height:surface,biome}=climate,top=mouth?.top??surface,seed=hash2(x>>2,z>>2);
  let caveTop=mode==='survival'?caveCeiling(x,z)+8:2;
  let caveLow2=17+Math.floor(2*Math.sin(x*.062)+2*Math.cos(z*.091)),caveTop2=caveLow2-1;
  if(mode==='survival'){
    const a=periodicDistance(z-7*Math.sin(x*.073)-5*Math.cos(x*.042),63),
          b=periodicDistance(x-16-5*Math.cos(z*.083),54);
    if(Math.min(a,b)<2.8||a<3.8&&b<3.8)caveTop2=Math.min(top-2,caveLow2+(Math.min(a,b)<1.4?4:2));
    if(caveTop2<caveLow2)caveTop2=caveLow2-1;
    if(seed>.87&&caveTop>=3)caveTop=Math.min(8,caveTop+1);
  }
  const material=surfaceMaterials(climate,x,z);
  const config=material&&climate.wide&&(climate.region==='plains'||biome==='jagged_peaks')?plainMaterial(material):material;
  const waterY=terrainWater(climate);
  const floodedCave=!!climate.flood;
  if(floodedCave){
    caveLow2=Math.max(10,top-21);
    // A wide low tunnel has a real roof. Occasional openings connect
    // to the open sea rather than leading to an isolated flooded room.
    caveTop2=top-(climate.marineDetail>.24?0:5);
  }
  // Deep thermal galleries carved along a narrow noise contour. Preserve
  // untouched classic worlds; these are below the Wide Regions terrain.
  const hot=climate.wide&&top>=32&&biomeNoise(x,z,89,3329)>.56;
  const fissure=hot?Math.abs(biomeNoise(x,z,49,4761)-.50):1;
  const lavaY=fissure<.059?5:null;
  if(fissure<.105)caveTop=Math.max(caveTop,Math.round(7+(1-fissure/.105)*5));
  if(profile?.organicCaves!=null&&!waterY&&!floodedCave&&climate.aa){
    const organic=galleryAt(x,z,surface,profile);
    caveLow2=organic?.[0]??1;caveTop2=mouth?.aperture?0:Math.min(top-2,organic?.[1]??0);
    if(!hot)caveTop=2;
  }
  // Continuous ice floes leave open channels without repeating square 4x4 tiles.
  const frozenSurface=waterY!==null&&config?.water==='frozen'&&
    (.78*biomeNoise(x,z,42,4151)+.22*biomeNoise(x,z,13,7129))>(biome==='frozen_river'?.36:.44);
  return {x,z,top,biome,mouth:!!mouth,aperture:mouth?.aperture??false,gap:3,caveTop,caveLow2,caveTop2,waterY,frozenSurface,config,floodedCave,marine:climate.marine,marineDetail:climate.marineDetail,lavaY,hotRock:fissure<.13,caveBiome:config?pickCaveBiome(x,z,caveLow2):null};
}
// Rock shoulders and snow accumulate in broad patches rather than one white
// voxel on every stair; both LOD and full chunks share the exact materials.
const alpineMaterials=new Map();
function surfaceMaterials(c,x,z){
  const base=c.aa?(MARINE_BIOMES[c.biome]??WORLD_BIOMES[c.biome]):null;
  if(!base||!c.frontier||!['jagged_peaks','frozen_peaks','snowy_slopes'].includes(c.biome))return base;
  const detail=biomeNoise(x,z,50,7511);
  const exposed=c.height<c.snowline+115&&c.steep*.62+detail*.38>.54;
  let facies=alpineMaterials.get(base);
  if(!facies){facies=[{...base,subsurface:base.surface},{...base,surface:'stone',subsurface:'stone'}];alpineMaterials.set(base,facies);}
  return facies[Number(exposed)];
}
const plainMaterials=new Map();
function plainMaterial(p){
  if(!plainMaterials.has(p))plainMaterials.set(p,{...p,decorDensity:p.decorDensity*.22});
  return plainMaterials.get(p);
}
const none=y=>y<0||y>WORLD_CEILING;
export function columnType(col,y,mode){
  if(none(y))return undefined;
  if(col.flat){
    if(y>col.top)return undefined;
    if(y===0)return 'bedrock';
    const depth=col.top-y;
    return depth===0?'grass':depth<=3?'dirt':'stone';
  }
  if(col.ruins&&y<=col.ruinTop&&y>=col.ruins[0][0])for(const [lo,hi,id] of col.ruins)if(y>=lo&&y<=hi)return id;
  if(y>col.top)return y<=(col.waterY??-1)?(y===col.waterY&&col.frozenSurface?'packed_ice':'water'):undefined;
  if(y===0)return 'bedrock';
  if(y>=col.gap&&y<=col.caveTop)return col.lavaY!=null&&y<=col.lavaY?'lava':undefined;
  if(y>=col.caveLow2&&y<=col.caveTop2)return col.floodedCave?'water':undefined;
  if(col.hotRock&&y>=2&&y<=col.caveTop+3){
    const vein=hash2((col.x>>1)+y*17,(col.z>>1)-y*39);
    return y===2&&vein<.24?'magma_block':vein>.36?'blackstone':'basalt';
  }
  const {x,z,top,biome}=col, depth=top-y;
  if(biome==='legacy'){
    if(y>=8)return depth===0?'grass':depth<=3?'dirt':'stone';
    return mode==='survival'?underworldAt(x,y-8,z):undefined;
  }
  if(col.mouth&&depth<4)return col.config?.stone??'stone';
  if(col.config){
    if(depth===0)return col.config.surface;
    if(depth<4)return col.config.subsurface;
    if(col.caveBiome&&!col.floodedCave&&((col.caveTop2>=col.caveLow2&&(y===col.caveLow2-1||y===col.caveTop2+1))||
      (col.caveTop>=col.gap&&(y===col.gap-1||y===col.caveTop+1))))
      return WORLD_BIOMES[pickCaveBiome(x,z,y<col.caveLow2-1?col.gap:col.caveLow2)].surface;
    if(col.config.kind==='arid'&&depth<19)return col.config.stone==='terra_cotta'?(y%9<3?'sandstone':'terra_cotta'):col.config.stone;
  }
  if(biome==='dunes'&&depth<14)return depth<4?'sand':'sandstone';
  if(biome==='mesa'&&depth<17)return depth<2?'red_sand':y%6<4?'terra_cotta':'sandstone';
  if(biome==='alpine'&&depth<4)return depth===0&&top>=92?(hash2(x>>2,z>>2)>.80?'packed_ice':'snow_block'):'granite';
  if(biome==='frostwood'&&depth<4)return depth===0?'snow_block':depth===1?'dirt':'slate';
  if(depth<4)return depth===0?'grass':'dirt';
  if(mode==='survival'&&y>1){
    const vein=hash2((x>>1)*31+(y>>1)*72,(z>>1)*71-(y>>1)*13),speckle=hash2(x*21+z*31,y*71-z*13);
    if(y<Math.min(61,top-8)&&(vein<.045||vein<.10&&speckle<.42))return 'coal_ore';
    if(y<31&&(vein>.958||vein>.90&&speckle>.56))return 'iron_ore';
  }
  if(y<=8)return 'basalt';
  if(col.config)return col.config.kind==='mountain'&&col.config.stone==='stone'&&y%14<7?'granite':col.config.stone;
  if(biome==='alpine')return y%13<8?'granite':'slate';
  if(biome==='frostwood')return y%11<7?'slate':'shale';
  if(biome==='dunes')return y%13<7?'limestone':'sandstone';
  if(biome==='mesa')return y%14<8?'shale':'granite';
  return y%20<5?'limestone':y%20<9?'shale':'stone';
}


export const TREE_HALO=7;
const TREE_CLEAR=11;
const wind=[[1,0],[0,1],[-1,0],[0,-1]];
const detail=(x,z,n)=>hash2(x*23+n*41,z*37-n*53);
export function treePlan(x,z,profile){
  if(profile?.flat)return null;
  if(x*x+z*z<64||(x-7)*(x-7)+z*z<100)return null;
  const chance=hash2(x,z),variant=hash2(z*13,x*7);
  if(profile==='legacy'){
    if(chance>=.018)return null;
    const poplar=variant>.48;
    return {top:legacyHeight(x,z)+8,height:poplar?5:4,trunk:poplar?'poplar_log':'oak_log',
      leaves:poplar?(variant>.82?'yellow_leaves':variant>.65?'orange_leaves':'red_leaves'):'oak_leaves',pine:false};
  }
  if(chance>=(upgraded(profile)?.105:.035)||Math.hypot(x-7,z)<TREE_CLEAR+TREE_HALO)return null;
  // Local priority thins out close roots without depending on generation order.
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
    if(dx*dx+dz*dz>6||!dx&&!dz)continue;
    if(hash2(x+dx,z+dz)<chance)return null;
  }
  const climate=chooseTerrain(x,z,profile),{height:top,biome}=climate;
  if(mouthAt(x,z,profile,climate))return null;
  if(profile?.skyRuins?.column(x,z)?.some(([lo,hi])=>lo<top+12&&hi>top))return null;
  const bloom=detail(x,z,1),turn=Math.floor(detail(x,z,2)*4)%4;
  const p=climate.aa?WORLD_BIOMES[biome]:null,waterY=terrainWater(climate);
  // Never discard a dry tree's first log just because the chosen spot is wet.
  // Mangroves alone may plant a continuous wooden stem in shallow unfrozen water.
  if(waterY>top&&(p?.tree!=='mangrove'||p.water==='frozen'||waterY-top>3))return null;
  if(climate.aa){
    if(!p?.tree||chance>p.treeDensity*.20*(climate.treeFactor??1))return null;
    let tree=p.tree;
    if(tree==='mixed')tree=variant>.67?'birch':variant>.28?'oak':'pine';
    if(tree==='pine'||tree.startsWith('giant_'))return {top,height:10+Math.floor(6*bloom)+(tree.startsWith('giant_')?4:0),trunk:'pine_log',leaves:'pine_leaves',form:variant>.43?'pine_spire':'pine_tiered',turn};
    if(tree==='poplar')return {top,height:10+Math.floor(6*bloom),trunk:'poplar_log',leaves:variant>.83?'yellow_leaves':variant>.59?'orange_leaves':'red_leaves',form:'poplar',turn};
    if(tree==='moonveil')return {top,height:12+Math.floor(bloom*6),trunk:'pale_oak_log',leaves:'pale_oak_leaves',form:'moonveil',turn};
    if(tree==='giantcap')return {top,height:10+Math.floor(bloom*8),trunk:'mushroom_stem',leaves:'mushroom_cap',form:'giantcap',turn};
    if(tree==='emberwood')return {top,height:10+Math.floor(bloom*7),trunk:'poplar_log',leaves:variant>.43?'orange_leaves':'red_leaves',form:'elm_umbrella',turn};
    if(tree==='mushroom')return {top,height:4+Math.floor(4*bloom),trunk:'mushroom_stem',leaves:'mushroom_cap',form:'mushroom',turn};
    const model=tree==='tall_birch'?'birch':tree==='swamp_oak'?'oak':tree;
    const height=tree==='tall_birch'?12+Math.floor(bloom*5):model==='jungle'?15+Math.floor(bloom*7):6+Math.floor(6*bloom);
    return {top,height,trunk:model+'_log',leaves:model+'_leaves',form:model==='birch'?'poplar':model==='acacia'?'acacia':model==='mangrove'?'mangrove':variant>.45?'oak_fork':'oak_spread',turn,wetRoots:model==='mangrove'};
  }
  if(chance>=.035)return null;
  if(biome==='frostwood'){
    const form=variant<.54?'pine_spire':'pine_tiered';
    const height=form==='pine_spire'?12+Math.floor(bloom*7):9+Math.floor(bloom*7);
    return {top,height,trunk:'pine_log',leaves:'pine_leaves',form,turn};
  }
  if(biome==='forest'||biome==='meadow'&&chance<.007){
    if(variant>.52){
      return {top,height:10+Math.floor(bloom*7),trunk:'poplar_log',
        leaves:variant>.85?'yellow_leaves':variant>.70?'orange_leaves':'red_leaves',form:'poplar',turn};
    }
    return {top,height:7+Math.floor(bloom*6),trunk:'oak_log',leaves:'oak_leaves',form:variant<.23?'oak_fork':'oak_spread',turn};
  }
  return null;
}
export const roundTreeCorner=(x,z,dy)=>hash2(x+dy,z)>.57;

// Highland trees are sparse, deterministic voxel stems and shaped leaf lobes.
// Branches are face-connected to the trunk; forest leaves never become terrain.
export function highlandTreeVoxels(x,z,tree,emit){
  const {top,height,trunk,leaves,form,turn}=tree,base=top+1,tip=base+height-1;
  const [wx,wz]=wind[turn];
  const wood=(a,b,c)=>emit(a,b,c,trunk);
  const leaf=(a,b,c)=>emit(a,b,c,leaves);
  function crown(cx,cy,cz,rx,rz,layers,seed){
    for(const [dy,scale] of layers){
      const ax=Math.max(.3,rx*scale),az=Math.max(.3,rz*scale);
      for(let dz=-Math.ceil(az);dz<=az;dz++)for(let dx=-Math.ceil(ax);dx<=ax;dx++){
        const edge=(dx/ax)**2+(dz/az)**2;
        if(edge>1.03||edge>.72&&detail(cx+dx,cz+dz,seed+dy*5)>.74)continue;
        leaf(cx+dx,cy+dy,cz+dz);
      }
    }
  }
  function branch(cx,y,cz,dir,len,liftAt){
    const [dx,dz]=wind[dir];
    for(let i=0;i<len;i++){
      cx+=dx;cz+=dz;wood(cx,y,cz);
      if(i===liftAt){y++;wood(cx,y,cz);}
    }
    return [cx,y,cz];
  }
  if(form==='giantcap'){
    for(let y=base;y<=tip;y++){wood(x,y,z);if(y<tip-2)wood(x+wx,y,z+wz);}
    crown(x,tip+1,z,5.6,4.75,[[-1,.76],[0,1],[1,.97],[2,.82],[3,.52]],65);return;
  }
  if(form==='moonveil'||form==='elm_umbrella'){
    const moon=form==='moonveil';
    for(let y=base;y<=tip;y++){wood(x,y,z);if(moon&&y<tip-3)wood(x+wx,y,z+wz);}
    crown(x,tip+1,z,moon?4.0:4.9,moon?3.5:4,[[-1,.76],[0,1],[1,.86],[2,.58]],66);
    for(let i=0;i<3;i++){
      const [a,b,c]=branch(x,tip-i-3,z,(turn+i)%4,3,i%2);
      crown(a,b+1,c,2.65,2.5,[[-1,.62],[0,1],[1,.69]],69+i);
      if(moon)for(let k=1;k<=3;k++)leaf(a,b-k,c);
    }
    return;
  }
  if(form==='mushroom'){
    for(let y=base;y<=tip;y++)wood(x,y,z);
    crown(x,tip+1,z,3.6,3.25,[[-1,.65],[0,1],[1,.71]],65);return;
  }
  if(form==='acacia'){
    for(let y=base;y<=tip;y++)wood(x,y,z);
    const [a,b,c]=branch(x,tip-2,z,turn,3,0);
    crown(a,b+1,c,3.1,2.4,[[0,1],[1,.68]],55);
    crown(x,tip,z,2,2,[[0,1]],58);return;
  }
  if(form==='mangrove')for(let i=0;i<4;i++)branch(x,base,z,i,2,99);
  if(form==='pine_spire'||form==='pine_tiered'){
    for(let y=base;y<=tip;y++)wood(x,y,z);
    const tiers=form==='pine_spire'?3:4,lowest=base+Math.round(height*(form==='pine_spire'?.44:.36));
    for(let i=0;i<tiers;i++){
      const cy=Math.round(lowest+(tip-lowest-1)*i/(tiers-1));
      const scale=form==='pine_spire'?Math.max(1.15,3.15-i*.86):Math.max(1.2,3.85-i*.81);
      const windShift=i<tiers-1&&detail(x,z,9+i)>.60?1:0;
      // Offset the tip side of alternate boughs so forests do not read as cylinders.
      const cx=x+wx*windShift,cz=z+wz*windShift;
      crown(cx,cy,cz,scale,scale*.86,[[-1,.64],[0,1],[1,.57]],29+i);
      if(form==='pine_tiered'&&i===0)branch(x,cy,z,(turn+2)%4,2,99);
    }
    leaf(x,tip+1,z);leaf(x,tip+2,z);
    return;
  }
  const bend=form==='oak_fork'||form==='poplar'&&detail(x,z,12)>.64;
  const bendY=base+Math.floor(height*.64);
  for(let y=base;y<=tip;y++){
    if(bend&&y===bendY)wood(x,y,z);
    wood(x+(bend&&y>=bendY?wx:0),y,z+(bend&&y>=bendY?wz:0));
  }
  const tx=x+(bend?wx:0),tz=z+(bend?wz:0);
  if(form==='poplar'){
    const first=detail(x,z,7)>.55;
    const r=first?2.7:2.2;
    crown(tx,tip-2,tz,r,r*.82,[[-3,.56],[-2,.77],[-1,.93],[0,1],[1,.94],[2,.74],[3,.59],[4,.31]],41);
    if(first){
      const [a,b,c]=branch(tx,tip-3,tz,(turn+3)%4,2,1);
      crown(a,b,c,1.7,1.8,[[-1,.74],[0,1],[1,.77],[2,.43]],51);
    }
    return;
  }
  const r=form==='oak_spread'?3.5:3.0;
  crown(tx,tip+1,tz,r,r*.87,[[-2,.7],[-1,.92],[0,1],[1,.88],[2,.57],[3,.26]],61);
  const [a,b,c]=branch(tx,tip-2,tz,(turn+1)%4,form==='oak_fork'?3:2,0);
  crown(a,b+1,c,2.55,2.62,[[-1,.78],[0,1],[1,.86],[2,.50]],71);
  if(detail(x,z,6)>.35){
    const [u,v,w]=branch(tx,tip-1,tz,(turn+3)%4,2,0);
    crown(u,v,w,2.25,2.46,[[-1,.75],[0,1],[1,.74],[2,.40]],81);
  }
}

