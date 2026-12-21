// Model dimensions are authored in whole skin pixels, sixteen per block.
export function pixelBox(box){
  return (x,y,z,w,h,d,skin,leg,pivot)=>box(x/16,y/16,z/16,w/16,h/16,d/16,skin,leg,pivot?.map(v=>v/16));
}
export function sproutlingCubes(box){
  const part=pixelBox(box);
  part(-4,4,-3,8,5,10,'hide');
  part(-4,9,-2,8,1,8,'moss');
  part(-4,7,-8,8,6,5,{all:'hide',north:'sprout-face',up:'moss'});
  part(-2,7,-9,4,2,1,'muzzle');
  for(const x of [-4,2])part(x,13,-6,2,2,2,'leaf');
  part(-2,10,2,4,2,3,'moss');
  part(0,12,3,2,1,2,'leaf');
  part(-1,6,7,2,2,2,'moss');
  for(const x of [-4,2])for(const z of [-3,4])
    part(x,0,z,2,5,2,'hoof',Number((x>0)===(z<0)));
}
export function skitterCubes(box){
  const part=pixelBox(box);
  part(-4,3,-4,8,3,10,'sand-hide');
  part(-4,6,-3,8,2,8,'scutes');
  part(-3,8,-1,6,1,5,'scutes');
  part(-3,3,-8,6,4,4,{all:'sand-hide',north:'skitter-face'});
  part(-2,3,6,4,2,3,'tail');part(-1,2,9,2,2,2,'tail');
  for(const x of [-6,3])for(const z of [-4,2]){
    const leg=Number((x>0)===(z<0)),pivot=[4,z+1];
    part(x,1,z,3,3,2,'sand-hide',leg,pivot);
    part(x,0,z-1,3,1,3,'claw',leg,pivot);
  }
}
