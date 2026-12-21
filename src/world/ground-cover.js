
import {biomeNoise} from './overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';

const mix=(x,z,size,salt,seed)=>biomeNoise(x,z,size,salt^seed);
const lush=new Set(['meadow','flower_forest','sunflower_plains','cherry_grove']);
const forestFloor=new Set(['forest','birch_forest','old_growth_birch_forest','dark_forest','taiga','frostwood','dappled_forest','old_growth_pine_taiga','old_growth_spruce_taiga','jungle','sparse_jungle','bamboo_jungle','windswept_forest','snowy_taiga','pale_garden']);
const dry=new Set(['desert','dunes','mesa','badlands','wooded_badlands','eroded_badlands']);
const cool=new Set(['snowy_plains','snowy_slopes','snowy_beach','grove','jagged_peaks','alpine','ice_spikes','frozen_peaks']);
const stoneGround=new Set(['stone','gravel','snow_block','sand','red_sand','terra_cotta','sandstone','slate','basalt','shale','limestone','granite','podzol','coarse_dirt','mud','moss_block','mycelium','dirt','grass']);

// One additional feature per dry, unoccupied column. Fields depend on
// world coordinates, not chunk order. The small-scale roll leaves open ground
// inside each patch; the larger field keeps neighbouring chunks continuous.
export function groundCover(col,surface,relief,seed=0){
  const {x,z,top,waterY,biome,config}=col;
  if((waterY??-1)>top||!stoneGround.has(surface)||relief>5||biome==='legacy')return null;
  const roll=mix(x,z,1,12849,seed),patch=mix(x,z,10,45227,seed),drift=mix(x,z,28,9197,seed);
  const clump=Math.max(0,(patch*.76+drift*.24-.39)/.61);
  const choice=mix(x,z,1,98789,seed);
  const arid=dry.has(biome)||config?.kind==='arid'||surface==='red_sand'||surface==='sandstone';
  const snow=cool.has(biome)||surface==='snow_block';
  const rocky=config?.decor==='stones'||surface==='stone'||surface==='gravel'||surface==='slate'||surface==='basalt';
  const looseStone=arid?'ochre_pebbles':snow?'frost_pebbles':'field_pebbles';
  const rockChance=rocky?.10:arid||snow?.052:.019;
  if(roll<rockChance*(.66+clump))return looseStone;
  if(relief>2)return null;
  if(biome==='moonveil_woods')return roll<.085+clump*.48?(choice<.62?'pale_moss':'blue_bells'):null;
  if(biome==='giantcap_hollows')return roll<.065+clump*.45?(choice<.66?'shelf_mushroom':'fern'):null;
  if(biome==='emberwood')return roll<.075+clump*.46?(choice<.64?'autumn_shrub':'amber_blossom'):null;
  if(snow)return roll<.036+clump*.20?'frost_tuft':null;
  if(surface==='sand'||arid)return roll<.050+clump*.16?(choice<.70?'dry_grass':'dead_shrub'):null;
  if(surface==='stone'||surface==='gravel'||surface==='slate'||surface==='basalt'){
    return config?.decor==='reeds'&&roll<.04+clump*.13?'reeds':null;
  }
  if(surface==='mycelium'||biome==='dark_forest'||biome==='old_growth_pine_taiga'){
    if(roll<.04+clump*.28)return choice<.58?'shelf_mushroom':'fern';
  }
  if(config?.kind==='wetland'||surface==='mud')return roll<.055+clump*.36?(choice<.64?'reeds':'wetland_rush'):null;
  if(biome==='pale_garden')return roll<.075+clump*.40?'pale_moss':null;
  if(roll>(lush.has(biome)?.10+clump*.65:forestFloor.has(biome)?.04+clump*.53:.055+clump*.65))return null;
  if(biome==='savanna'||biome==='savanna_plateau'||biome==='windswept_savanna')return choice<.81?'dry_grass':'tall_tuft';
  if(forestFloor.has(biome)&&choice<.29)return biome==='dappled_forest'?'autumn_shrub':'fern';
  const bloom=lush.has(biome)?.44:biome==='plains'?.20:.14;
  if(choice<bloom&&patch>.47){
    if(biome==='cherry_grove')return 'pink_petals';
    if(biome==='sunflower_plains'&&choice<bloom*.34)return 'sunflower';
    const hue=mix(x,z,15,30403,seed);
    return hue<.38?'amber_blossom':hue<.60?'blue_bells':'creampetals';
  }
  return choice>.74?'tall_tuft':'short_grass';
}

// Hash the orientation, offset and height without storing per-block state.
// Plants stay inside their existing .15-.85 selection box.
export function plantForm(x,z,height){
  const spin=mix(x,z,1,61003,0), offset=mix(x,z,1,49109,0);
  const angle=(spin-.5)*.42,scale=(.84+offset*.16)/(Math.cos(angle)+Math.abs(Math.sin(angle)));
  return {height:height*(.78+spin*.22), ux:Math.cos(angle)*.35*scale, uz:Math.sin(angle)*.35*scale,
    vx:-Math.sin(angle)*.35*scale, vz:Math.cos(angle)*.35*scale,flip:offset<.5};
}
