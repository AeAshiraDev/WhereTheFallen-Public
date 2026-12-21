import {pixelBox} from './furniture-pixel-art.js?v=allshape1';

export const HATCH='deck_hatch';
export const MARINE_HATCH_BOUNDS=Object.freeze([0,0,0,1,1,1]);
// Keep accepting old saved IDs, including the old open state.
export const HATCH_VARIANTS=Object.freeze([0,1,2,3].flatMap(dir=>
  [0,1].flatMap(upper=>[0,1].map(open=>HATCH+'_'+dir+'_'+upper+'_'+open))));
const ids=new Set([HATCH,...HATCH_VARIANTS]);
const model={dir:0,open:false,bounds:MARINE_HATCH_BOUNDS,boxes:[pixelBox(MARINE_HATCH_BOUNDS,{all:'deck_hatch_plate'})]};
export const hatchInfo=type=>ids.has(type)?model:null;
export const placeHatch=()=>HATCH;
