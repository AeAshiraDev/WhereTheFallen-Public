import {pixelBox} from './wildlife-asset.js';

export function prismCubes(box,far=false){
  const part=pixelBox(box);
  part(-4,8,-4,8,6,7,{all:'slate',north:'prism-face',up:'frost',south:'prism-vein'});
  part(-3,14,-3,6,2,5,'frost');
  part(-1,16,-2,2,2,2,'amber-gem');
  part(-2,6,-2,4,2,4,'slate');
  part(-1,4,-1,2,2,2,'frost');
  for(const x of [-6,5])part(x,9,-2,1,4,3,'frost',Number(x>0));
  if(!far){
    part(-2,10,3,4,2,1,'prism-vein');
    part(4,14,0,2,1,2,'amber-gem',1);
  }
}
