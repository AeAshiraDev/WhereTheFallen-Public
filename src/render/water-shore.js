// One neighboring column contributes to the depth at a shared surface vertex.
export const SHORE_RADIUS=1;
export const WATER_DEPTH_LIMIT=14;
export function makeShoreSampler(ox,oz,typeAt,isBed){
  const columns=new Map(),corners=new Map();
  function column(x,y,z){
    const key=(y*18+z-oz+1)*18+x-ox+1;
    if(columns.has(key))return columns.get(key);
    let clarity=-1;
    const lid=typeAt(x,y,z);
    if(lid==='water'||lid==='sea_kelp'){
      clarity=0;
      for(let depth=1;depth<WATER_DEPTH_LIMIT;depth++){
        if(!isBed(typeAt(x,y-depth,z)))continue;
        // Store linear normalized thickness, not opacity. Interpolate the
        // thickness across triangles before applying absorption in the shader.
        clarity=(WATER_DEPTH_LIMIT-depth)/(WATER_DEPTH_LIMIT-1);
        break;
      }
    }
    columns.set(key,clarity);
    return clarity;
  }
  return (x,y,z)=>{
    const key=(y*17+z-oz)*17+x-ox;
    if(corners.has(key))return corners.get(key);
    let sum=0,count=0;
    for(let dz=-1;dz<=0;dz++)for(let dx=-1;dx<=0;dx++){
      const value=column(x+dx,y,z+dz);
      if(value>=0){sum+=value;count++;}
    }
    const clarity=count?sum/count:0;
    corners.set(key,clarity);
    return clarity;
  };
}
