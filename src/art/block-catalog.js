import {EXPANSION_BLOCKS} from './catalog-expansion.js?v=1';
import {FURNACE_VISUAL_TILES} from '../render/stone-furnace.js?v=1';
import {EXTRA_WOODS} from '../survival/wood-families.js?v=1';
import {MASONRY} from '../survival/masonry.js?v=1';
import {buildingDefinitions} from '../survival/building-shapes.js?v=3';
import {REPAIR_BENCH,REPAIR_BENCH_PARTS,REPAIR_BENCH_TILES} from '../survival/tool-repair.js?v=1';
import {portalBlocks} from './portal-block-art.js?v=portal1';
import {AIR_VENT_VARIANTS,WHEEL_VARIANTS,RIG_SIDE_WHEEL} from '../world/vehicle-layout.js?v=overworld1024';
import {HATCH,HATCH_VARIANTS} from '../survival/deck-hatch.js?v=1';
import {STATION_PARTS,CABINET_TILES} from '../survival/placed-stations.js?v=cabinet-lock4';
import {BED_ITEM,BED_PARTS,COLORED_BEDS,bedPart,colorBedTile,FURNITURE_TILES} from '../survival/furniture.js?v=building1';
import {FIXTURES,FIXTURE_PARTS,FIXTURE_TILES} from '../survival/architecture.js?v=glass-solo2';
import {logEndNames} from './block-art.js?v=woodland1';
import {CAVE_LIGHT_COLORS,CAVE_LIGHT_IDS as LIMINAL_LIGHTS} from '../world/cave-light-colors.js?v=1';
import {VAULT_BLOCKS,MOSAIC} from '../world/archive-vault.js?v=1';
import {ARCHIVE,ARCHIVE_NAME} from '../world/echo-archive.js?v=1';
import {ARRAY_BLOCKS} from '../world/resonance-array.js?v=1';
import {RITUAL_BLOCKS} from '../world/shadow-ritual.js?v=1';
import {FRACTURE_ORE} from '../world/fracture.js?v=4';
import {STAGES as CROPS,HEIGHTS as CROP_HEIGHTS} from '../survival/survival-farm.js?v=1';
import {FORESTRY_SAPLINGS} from '../world/forestry.js?v=cavemouths1';
import {BIOME_DECOR,PEBBLE_SURFACES} from '../world/biome-decor.js?v=woodland1';
import {BIOME_MATERIALS,BIOME_MATERIAL_NAMES} from '../world/biome-materials.js?v=woodland1';
import {HIGHLAND_BLOCKS,HIGHLAND_TEXTURE_NAMES} from '../world/highlands-blocks.js?v=sand2';

export const RIG_CORE_TILES=Object.freeze(['rig_core_arrow_1','rig_core_arrow_2','rig_core_arrow_3','rig_frame_plate','rig_helm_panel','rig_wheel_hub','rig_rotor_blades','rig_propeller_blades','rig_air_vent_panel','deck_hatch_plate','rig_warp_pad_top','deck_hatch_plate_open']);
export function drawRigCoreTile(name,g){
  const tier=RIG_CORE_TILES.indexOf(name);if(tier<0)return false;
  const accent=['#ffb62e','#58e6ff','#e8a2ff'][tier],bright=['#fff5ba','#d6fbff','#fff0ff'][tier];
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  rect('#121b25',0,0,16,16);rect('#596d7b',0,0,16,1);rect('#596d7b',0,0,1,16);
  rect('#303e4c',1,1,14,14);rect('#182532',2,2,12,12);
  if(tier===3){
    rect('#3c5655',3,2,10,12);rect('#84a8a0',3,2,2,12);rect('#84a8a0',11,2,2,12);
    rect('#203e3a',6,3,4,10);rect('#c2ddd1',6,7,4,2);return true;
  }
  if(tier===4){
    rect('#0d405b',3,2,10,10);rect('#69e9ff',4,3,8,2);rect('#35a5d0',5,6,6,4);
    rect('#efffff',7,5,2,5);rect('#efffff',5,7,6,1);rect('#ffd27e',5,12,2,2);rect('#8df4d1',9,12,2,2);return true;
  }
  if(tier===5){
    rect('#101116',3,2,10,12);rect('#101116',2,3,12,10);rect('#707582',4,4,8,8);
    rect('#353b46',5,5,6,6);rect('#d0d6dd',7,7,2,2);
    for(const [x,y] of [[3,3],[11,3],[3,11],[11,11]])rect('#626876',x,y,2,2);
    return true;
  }
  if(tier===10){
    rect('#18453e',3,3,10,10);rect('#6cf1c8',2,2,3,3);rect('#6cf1c8',11,2,3,3);
    rect('#6cf1c8',2,11,3,3);rect('#6cf1c8',11,11,3,3);
    // The base tile points to world -Z (left in the top-face UVs).
    rect('#f0fff9',4,7,2,2);rect('#c1ffec',6,6,2,4);rect('#adffe2',8,7,4,2);return true;
  }
  if(tier===9||tier===11){
    rect('#637783',2,2,12,12);rect('#253842',3,3,10,10);
    for(const [x,y] of [[3,3],[11,3],[3,11],[11,11]])rect('#cae5e4',x,y,2,2);
    rect('#12576b',5,5,6,6);rect('#81e2d8',6,6,4,1);rect(tier===11?'#74ffba':'#cedf88',7,8,2,2);
    if(tier===11){rect('#74ffba',5,11,6,1);rect('#d5ffee',7,11,2,1);}
    return true;
  }
  if(tier===7||tier===8){
    rect('#132a36',2,2,12,12);rect('#4099a2',3,3,10,10);rect('#103548',4,4,8,8);
    if(tier===7){rect('#8ffff1',7,4,2,8);rect('#f0ffff',4,7,8,2);rect('#137586',7,7,2,2);}
    else{for(const y of [5,8,11])rect('#9dffd3',5,y,6,1);rect('#fff0a4',11,4,1,2);}
    return true;
  }
  if(tier===6){
    rect('#b59f7c',3,6,10,4);rect('#b59f7c',6,3,4,10);
    rect('#fff0bd',2,7,3,2);rect('#fff0bd',11,7,3,2);rect('#fff0bd',7,2,2,3);rect('#fff0bd',7,11,2,3);
    rect('#54626f',6,6,4,4);rect('#ffffff',7,7,2,2);return true;
  }
  // In the top face UV layout, decreasing U points toward local north (-Z).
  rect('#070d12',2,6,3,4);rect('#070d12',3,5,3,6);rect('#070d12',4,4,4,8);
  rect('#070d12',5,3,4,10);rect('#070d12',6,2,4,12);rect('#070d12',7,5,7,6);
  rect(accent,3,7,1,2);rect(accent,4,6,1,4);rect(accent,5,5,1,6);
  rect(accent,6,4,1,8);rect(accent,7,3,2,10);rect(accent,8,6,5,4);
  rect(bright,5,7,8,2);return true;
}
export const BLOCK_TEXTURE_NAMES = [
  ...RIG_CORE_TILES,...REPAIR_BENCH_TILES,
  'sea_kelp','reef_coral_pink','reef_coral_teal','vent_chimney',
  'grass_block_top', 'grass_block_side', 'grass_block_side_overlay', 'dirt',
  'stone', 'cobblestone', 'sand', 'oak_log', 'oak_log_top', 'oak_planks',
  'oak_leaves', 'poplar_log', 'poplar_log_top', 'poplar_planks',
  'red_poplar_leaves', 'orange_poplar_leaves', 'yellow_poplar_leaves', 'crafting_table', 'camp_bunk_top', 'camp_bunk_side', 'deep_rock', 'coal_ore', 'iron_ore', 'furnace_front', 'furnace_side', 'tilled_soil', ...CROPS, 'torch', 'chest_top', 'chest_side',
];

const BLOCKS = [
  ...EXTRA_WOODS.map(([key,name])=>({id:key+'_planks',name:name+' Planks',textures:{all:key+'_planks'}})),
  ...MASONRY.map(([id,name,tile])=>({id,name,textures:{all:tile}})),
  {id:REPAIR_BENCH,name:'Repair Bench',partial:true,textures:{top:'repair_bench_top_left',side:'repair_bench_edge',bottom:'repair_bench_steel'}},
  {id:'rig_base',name:'Vehicle Frame',textures:{top:'rig_frame_plate',bottom:'furnace_side',side:'outpost_frame'}},
  {id:'rig_core',name:'Vehicle Core I',textures:{all:'outpost_frame',top:RIG_CORE_TILES[0]}},
  {id:'rig_core_mk2',name:'Vehicle Core II',textures:{all:'outpost_frame',top:RIG_CORE_TILES[1]}},
  {id:'rig_core_mk3',name:'Vehicle Core III',textures:{all:'deep_rock',top:RIG_CORE_TILES[2]}},
  {id:'rig_helm',name:'Vehicle Helm',textures:{front:'furnace_front',side:'outpost_frame',top:'rig_helm_panel',bottom:'outpost_metal'}},
  {id:'rig_wheel',name:'Vehicle Wheel',textures:{all:'deep_rock',left:'rig_wheel_hub',right:'rig_wheel_hub'}},
  {id:RIG_SIDE_WHEEL,name:'Side Axle Wheel',textures:{all:'rig_frame_plate',left:'rig_wheel_hub',right:'rig_wheel_hub'}},
  {id:'rig_rotor',name:'Vehicle Rotor',textures:{top:'rig_rotor_blades',side:'outpost_metal',bottom:'outpost_frame'}},
  {id:'rig_propeller',name:'Water Propeller',textures:{top:'rig_propeller_blades',front:'rig_propeller_blades',side:'outpost_metal',bottom:'outpost_frame'}},
  {id:'reef_coral_pink',name:'Rose Coral',textures:{all:'reef_coral_pink'}},
  {id:'reef_coral_teal',name:'Glass Coral',textures:{all:'reef_coral_teal'}},
  {id:'vent_chimney',name:'Hydrothermal Vent',textures:{all:'vent_chimney'}},
  {id:'sea_kelp',name:'Sea Kelp',plant:1,waterlogged:true,cutout:true,placeable:false,textures:{all:'sea_kelp'}},
  {id:'lava',name:'Lava',textures:{all:'lava'},fluid:true,internal:true},
  {id:'obsidian',name:'Obsidian',textures:{all:'obsidian'}},
  {id:'blackstone',name:'Blackstone',textures:{all:'blackstone'}},
  {id:'magma_block',name:'Magma Block',textures:{all:'magma_block'}},
  {id:'rig_warp_pad',name:'Vehicle Home Pad',textures:{top:'rig_warp_pad_top',bottom:'outpost_metal',side:'outpost_frame'}},
  {id:'rig_air_vent',name:'Air Compartment Vent',textures:{all:'rig_air_vent_panel'}},
  {id:HATCH,name:'Deck Hatch',partial:true,textures:{all:'deck_hatch_plate'}},
  { id: 'grass', name: 'Grass Block', textures: { top: 'grass_block_top', bottom: 'dirt', side: 'grass_block_side' }, tint: [0.83, 1, 0.69] },
  { id: 'dirt', name: 'Dirt', textures: { all: 'dirt' } },
  { id: 'stone', name: 'Stone', textures: { all: 'stone' } },
  { id: 'cobble', name: 'Cobblestone', textures: { all: 'cobblestone' } },
  { id: 'oak_log', name: 'Oak Log', textures: { top: 'oak_log_top', bottom: 'oak_log_top', side: 'oak_log' } },
  { id: 'oak_planks', name: 'Oak Planks', textures: { all: 'oak_planks' } },
  { id: 'poplar_planks', name: 'Poplar Planks', textures: { all: 'poplar_planks' } },
  { id: 'red_leaves', name: 'Red Poplar Leaves', textures: { all: 'red_poplar_leaves' }, cutout: true },
];
export const BLOCK_BY_ID = new Map(BLOCKS.map((block) => [block.id, block]));
for(const [id,name] of Object.entries({...RITUAL_BLOCKS,...ARRAY_BLOCKS,...VAULT_BLOCKS,[ARCHIVE]:ARCHIVE_NAME})){
  BLOCK_BY_ID.set(id,{id,name,textures:{all:id},internal:true});BLOCK_TEXTURE_NAMES.push(id);
}
BLOCK_BY_ID.set(MOSAIC,{id:MOSAIC,name:'Echo Mosaic',textures:{all:MOSAIC}});BLOCK_TEXTURE_NAMES.push(MOSAIC);
for(const id of LIMINAL_LIGHTS){
  BLOCK_BY_ID.set(id,{id,name:CAVE_LIGHT_COLORS[id].name,textures:{all:id}});
  BLOCK_TEXTURE_NAMES.push(id);
}
BLOCK_BY_ID.set('oak_leaves', { id: 'oak_leaves', name: 'Oak Leaves', textures: { all: 'oak_leaves' }, cutout: true });
BLOCK_BY_ID.set('poplar_log', { id: 'poplar_log', name: 'Poplar Log', textures: { top: 'poplar_log_top', bottom: 'poplar_log_top', side: 'poplar_log' } });
BLOCK_BY_ID.set('orange_leaves', { id: 'orange_leaves', name: 'Orange Poplar Leaves', textures: { all: 'orange_poplar_leaves' }, cutout: true });
BLOCK_BY_ID.set('yellow_leaves', { id: 'yellow_leaves', name: 'Yellow Poplar Leaves', textures: { all: 'yellow_poplar_leaves' }, cutout: true });
BLOCK_BY_ID.set('crafting_table',{id:'crafting_table',name:'Crafting Table',textures:{top:'crafting_table',front:'crafting_table_front',side:'crafting_table_side',bottom:'oak_planks'}});
BLOCK_BY_ID.set('camp_bunk',{id:'camp_bunk',name:'Camp Bunk',partial:true,textures:{top:'camp_bunk_top',side:'camp_bunk_side',bottom:'oak_planks'}});
BLOCK_BY_ID.set('bedrock',{id:'bedrock',name:'Bedrock',textures:{all:'deep_rock'}});
BLOCK_BY_ID.set('coal_ore',{id:'coal_ore',name:'Coal Ore',textures:{all:'coal_ore'}});
BLOCK_BY_ID.set('iron_ore',{id:'iron_ore',name:'Iron Ore',textures:{all:'iron_ore'}});
BLOCK_BY_ID.set(FRACTURE_ORE,{id:FRACTURE_ORE,name:'Fractured Stone Ore',textures:{all:'deep_rock'},internal:true});
BLOCK_BY_ID.set('furnace',{id:'furnace',name:'Furnace',textures:{front:'stone_furnace_front',side:'stone_furnace_side',top:'stone_furnace_top',bottom:'stone_furnace_side'}});
BLOCK_BY_ID.set('tilled_soil',{id:'tilled_soil',name:'Tilled Soil',textures:{top:'tilled_soil',side:'dirt',bottom:'dirt'}});
const cropNames=['Berry Sprout','Young Berry Bush','Ripe Berry Bush'];
for(const [i,id] of CROPS.entries())BLOCK_BY_ID.set(id,{id,name:cropNames[i],textures:{all:id},plant:CROP_HEIGHTS[i],cutout:true});
BLOCK_BY_ID.set('torch',{id:'torch',name:'Torch',textures:{all:'torch'},plant:.65,placeable:true,cutout:true});
BLOCK_BY_ID.set('chest',{id:'chest',name:'Chest',partial:true,textures:{top:'chest_top',front:'chest_front',back:'chest_back',side:'chest_side',bottom:'oak_planks'}});
for(const block of Object.values(HIGHLAND_BLOCKS)){
  BLOCK_BY_ID.set(block.id,{...block,textures:block.faces??{all:block.texture}});
}
const biomeLogEnds=new Set(logEndNames);
for(const block of Object.values(BIOME_MATERIALS)){
  const end=block.id+'_top';
  BLOCK_BY_ID.set(block.id,{...block,textures:biomeLogEnds.has(end)?{side:block.texture,top:end,bottom:end}:{all:block.texture}});
}
for(const block of Object.values(BIOME_DECOR))BLOCK_BY_ID.set(block.id,block);
function saplingTile(id){return ({poplar_sapling:'forestry_sapling_red',orange_poplar_sapling:'forestry_sapling_orange',yellow_poplar_sapling:'forestry_sapling_yellow',cherry_sapling:'forestry_sapling_cherry',pale_oak_sapling:'forestry_sapling_pale',pine_sapling:'forestry_sapling_pine'})[id]??'forestry_sapling';}
for(const [id,info] of Object.entries(FORESTRY_SAPLINGS)){
  const tile=saplingTile(id);
  BLOCK_BY_ID.set(id,{id,name:info.name,plant:.64,cutout:true,placeable:true,textures:{all:tile}});
  if(!BLOCK_TEXTURE_NAMES.includes(tile))BLOCK_TEXTURE_NAMES.push(tile);
}
for(const [id,item] of STATION_PARTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(item),id,internal:true});
for(const id of WHEEL_VARIANTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(id.startsWith('rig_wheel_side_')?RIG_SIDE_WHEEL:'rig_wheel'),id,internal:true});
for(const id of HATCH_VARIANTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(HATCH),id,internal:true});
for(const [i,id] of AIR_VENT_VARIANTS.entries())BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get('rig_air_vent'),id,internal:true,
  textures:{all:'outpost_frame',[["right","left","top","bottom","front","back"][i]]:'rig_air_vent_panel'}});
for(const id of REPAIR_BENCH_PARTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(REPAIR_BENCH),id,internal:true});
for(const c of COLORED_BEDS)BLOCK_BY_ID.set(c.id,{id:c.id,name:c.name,partial:true,textures:{top:colorBedTile(c.id,'foot'),side:colorBedTile(c.id,'edge'),bottom:'bunk_native_wood'}});
for(const id of BED_PARTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(bedPart(id).item),id,internal:true});
for(const block of FIXTURES)BLOCK_BY_ID.set(block.id,block);
for(const [id,item] of FIXTURE_PARTS)BLOCK_BY_ID.set(id,{...BLOCK_BY_ID.get(item),id,internal:true});
for(const tile of ['furnace_top',...FURNACE_VISUAL_TILES,...FURNITURE_TILES,...CABINET_TILES,...FIXTURE_TILES,...PEBBLE_SURFACES,...logEndNames,...HIGHLAND_TEXTURE_NAMES,...BIOME_MATERIAL_NAMES,...Object.keys(BIOME_DECOR)])if(!BLOCK_TEXTURE_NAMES.includes(tile))BLOCK_TEXTURE_NAMES.push(tile);

for(const block of portalBlocks)BLOCK_BY_ID.set(block.id,block);

for(const block of EXPANSION_BLOCKS){if(BLOCK_BY_ID.has(block.id))throw Error('Duplicate expansion block '+block.id);BLOCK_BY_ID.set(block.id,block);}

// A catalog entry must reserve every face it refers to in the shared atlas.
const registeredTiles=new Set(BLOCK_TEXTURE_NAMES);
for(const block of BLOCK_BY_ID.values())for(const tile of Object.values(block.textures??{})){
  if(registeredTiles.has(tile))continue;
  registeredTiles.add(tile);
  BLOCK_TEXTURE_NAMES.push(tile);
}

export function artSapling(name,g){
  if(!name.startsWith('forestry_sapling'))return false;
  const [dark,mid,light]=({red:['#623840','#ac4a45','#ef8d60'],orange:['#74452c','#c2763f','#f6b16c'],yellow:['#736136','#bfa754','#f3dd84'],cherry:['#6d425c','#b97494','#f0aac3'],pale:['#4e676d','#839d9b','#c7d4ba'],pine:['#2d504d','#477666','#7aa382']})[name.slice('forestry_sapling_'.length)]??['#39534a','#789b5b','#bacc80'];
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  rect(7,5,3,11,'#392b30');rect(8,7,1,8,'#ae7650');
  rect(3,8,5,3,dark);rect(2,7,4,2,mid);rect(4,8,4,2,light);
  rect(9,5,5,3,dark);rect(11,4,4,2,mid);rect(9,6,4,1,light);
  rect(6,2,4,4,dark);rect(7,1,3,3,light);return true;
}

for(const def of buildingDefinitions()){const base=BLOCK_BY_ID.get(def.baseMaterial);if(base)BLOCK_BY_ID.set(def.id,{...def,textures:base.textures,...(base.cutout?{cutout:true}:{})});}




