import {MASONRY_IDS} from './masonry.js?v=1';
import {isWoodFixture,isMasonryFixture} from './building-fixtures.js?v=1';
import {DYE_PLANTS} from './dye-colors.js?v=1';
import {buildingShape} from './building-shapes.js?v=3';
import {FRACTURE_ORE,FRACTURE_DROP} from '../world/fracture.js?v=2';
import {BIOME_DECOR,isReplaceableCover} from '../world/biome-decor.js?v=3';

import {gearLife,launcher,meleeGear} from './combat-gear.js';
import {armorItem} from './survival-armor.js?v=1';

export function toolLife(id) {
  const armor=armorItem(id);if(armor)return armor.life;
  if(gearLife(id))return gearLife(id);
  if(id==='shears')return 238;
  if(['wooden_shovel','stone_shovel','iron_shovel'].includes(id))return id==='wooden_shovel'?59:id==='stone_shovel'?131:250;
  if(id==='wooden_axe'||id==='stone_axe'||id==='iron_axe')return id==='wooden_axe'?59:id==='stone_axe'?131:250;
  return id==='stone_sword'?131:id==='iron_sword'?250:id==='wooden_hoe'||id==='wooden_pickaxe'?59:id==='stone_pickaxe'?131:id==='iron_pickaxe'?250:0;
}

export const swordPower=id=>id==='wooden_sword'?4:id==='stone_sword'?6:id==='iron_sword'?8:0;
const softGround=new Set(['grass','dirt','tilled_soil','coarse_dirt','rooted_dirt','sand','red_sand','gravel','mud','clay','podzol','mycelium','snow_block','moss_block']);
function baseMiningRule(block, tool) {
  if(swordPower(tool)||launcher(tool)||meleeGear(tool))return {seconds:Infinity,drop:null,wear:false,blocked:true,reason:'Weapons cannot mine blocks'};
  const pick=typeof tool==='string'&&tool.endsWith('_pickaxe')&&toolLife(tool)>0, speed=tool==='iron_pickaxe'?6:tool==='stone_pickaxe'?4:tool==='wooden_pickaxe'?2:1;
  const axe=['wooden_axe','stone_axe','iron_axe'].includes(tool),cut=tool==='iron_axe'?.27:tool==='stone_axe'?.42:.68;
  if(block.endsWith('_log'))return {seconds:axe?cut:1.25,drop:block,wear:axe};
  if(block==='lava')return {seconds:Infinity,drop:null,wear:false,blocked:true,reason:'Collect lava with a bucket'};
  if(block==='obsidian')return {seconds:tool==='iron_pickaxe'?3.8:8,drop:tool==='iron_pickaxe'?'obsidian':null,wear:pick,reason:tool==='iron_pickaxe'?'':'Use an iron pickaxe to collect obsidian'};
  if(block==='bedrock')return {seconds:Infinity,drop:null,wear:false,blocked:true,reason:'Bedrock cannot be mined'};
  if(block==='coal_ore')return {seconds:pick?3/speed:7,drop:pick?'coal':null,wear:pick,reason:pick?'':'A pickaxe is required to collect coal'};
  if(block===FRACTURE_ORE)return {seconds:pick?2.8/speed:5,drop:pick?FRACTURE_DROP:null,wear:pick,reason:pick?'':'Use a pickaxe to collect a Fractured Shard'};
  if(block==='iron_ore')return {seconds:pick?3.4/speed:8,drop:speed>=4?'raw_iron':null,wear:pick,reason:speed>=4?'':'Use a stone or iron pickaxe to collect raw iron'};
  if(block==='furnace'||block==='stonecutter')return {seconds:pick?2.3/speed:4,drop:pick?block:null,wear:pick,reason:pick?'':'A pickaxe is required to recover the furnace'};
  if(block==='stone'||block==='cobble')return {seconds:pick?2.25/speed:6,drop:pick?'cobble':null,wear:pick};
  if(block.endsWith('leaves'))return tool==='shears'?{seconds:.08,drop:block,wear:true}:{seconds:.27,drop:null,wear:false};
  if(softGround.has(block)&&['wooden_shovel','stone_shovel','iron_shovel'].includes(tool)){
    const seconds=tool==='iron_shovel'?.105:tool==='stone_shovel'?.155:.24;
    return {seconds,drop:['grass','tilled_soil','podzol','mycelium'].includes(block)?'dirt':block,wear:true};
  }
  if(block==='torch')return {seconds:.12,drop:'torch',wear:false};
  // Ground cover is scenery. Clear it without creating pickups; bamboo and cactus are materials.
  if(Object.hasOwn(BIOME_DECOR,block))return {seconds:BIOME_DECOR[block].rock?.22:.13,drop:isReplaceableCover(block)&&!DYE_PLANTS.has(block)?null:block,wear:false};
  if(block.startsWith('berry_'))return {seconds:.16,drop:null,wear:false};
  if(softGround.has(block))return {seconds:['sand','red_sand','snow_block'].includes(block)?.45:.54,drop:['grass','tilled_soil','podzol','mycelium'].includes(block)?'dirt':block,wear:false};
  if(['sandstone','terra_cotta','packed_ice','shale','slate','granite','limestone','basalt','blackstone','magma_block'].includes(block))
    return {seconds:pick?1.9/speed:5.2,drop:pick?block:null,wear:pick,reason:pick?'':'Use a pickaxe to collect '+block.replaceAll('_',' ')};
  if(MASONRY_IDS.has(block)||isMasonryFixture(block)||block.startsWith('color_block_'))return {seconds:pick?1.9/speed:5.2,drop:pick?block:null,wear:pick,reason:pick?'':'Use a pickaxe to collect '+block.replaceAll('_',' ')};
  if(woodBlock(block))return {seconds:axe?cut:1.25,drop:block,wear:axe};
  if(pick&&stoneBlock(block))return {seconds:1.9/speed,drop:block,wear:true};
  return {seconds:.85,drop:block,wear:false};
}

// Correct tools keep their tier and drop rules. Any other mining tool
// works at one quarter of bare-hand speed and takes no durability loss.
const woodBlock=id=>isWoodFixture(id)||/(?:_log|_planks)$/.test(id)||['crafting_table','repair_bench','camp_bunk','chest'].includes(id);
const stoneBlock=id=>MASONRY_IDS.has(id)||isMasonryFixture(id)||id.startsWith('color_block_')||minedStone.has(id)||/(?:_ore|stone|brick|basalt|shale|slate|marble|tuff|calcite|diorite|granite|andesite|terracotta|terra_cotta|dripstone|obsidian|ice)$/.test(id);
const minedStone=new Set(['stone','cobble','coal_ore','iron_ore',FRACTURE_ORE,'furnace','stonecutter','obsidian']);
export function miningRule(block,tool){
  const shape=buildingShape(block);if(shape){const rule=miningRule(shape.base,tool);return {...rule,drop:rule.drop?shape.item:null};}
  const rule=baseMiningRule(block,tool);
  if(rule.blocked||!toolLife(tool))return rule;
  const right=tool.endsWith('_pickaxe')&&stoneBlock(block)||tool.endsWith('_axe')&&woodBlock(block)||
    tool.endsWith('_shovel')&&softGround.has(block)||tool==='shears'&&block.endsWith('leaves');
  if(right)return rule;
  const bare=baseMiningRule(block,null);
  return {...bare,seconds:bare.seconds*4,wear:false,wrongTool:true};
}

export function createMiningProgress(){
  let previous=null,ratio=0;
  return {
    clear(target){if(target===undefined||target===previous){previous=null;ratio=0;}},
    step(target,dt,duration){
      if(target!==previous){previous=target;ratio=0;}
      if(!target)return 0;
      ratio=Math.min(1,ratio+Math.max(0,dt)/duration);return ratio;
    },
  };
}



