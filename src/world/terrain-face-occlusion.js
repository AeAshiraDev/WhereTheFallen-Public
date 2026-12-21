// Culling here is visual only; cutout cubes remain solid for physics.
// Render only the opaque side of a leaf/solid interface, so alpha holes
// reveal the block rather than the world behind it, with no z-fighting.
export function terrainFaceOccluded(material,adjacentType,adjacentMaterial){
  if(!adjacentType||adjacentMaterial?.plant||adjacentMaterial?.fluid||adjacentMaterial?.partial)return false;
  return !adjacentMaterial?.cutout||!!material?.cutout;
}

const trunkNeighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];

// An internal interface is drawn once, and the terrain pass is double-sided.
// Preserve the layers directly around a trunk without drawing both coplanar faces.
export function keepTrunkLeafInterface(x,y,z,delta,trunkAt){
  const [dx,dy,dz]=delta;
  if(dx+dy+dz!==1)return false;
  for(const [i,j,k] of trunkNeighbors){
    if(i===dx&&j===dy&&k===dz){
      if(trunkAt(x+2*dx,y+2*dy,z+2*dz))return true;
    }else if(i===-dx&&j===-dy&&k===-dz){
      if(trunkAt(x-dx,y-dy,z-dz))return true;
    }else if(trunkAt(x+i,y+j,z+k)||trunkAt(x+dx+i,y+dy+j,z+dz+k))return true;
  }
  return false;
}
