
const FULL=[0,0,0,1,1,1];
// Clip the camera's movement segment against the actual block shapes, not
// their containing voxels. Padding protects the camera's near plane.
export function cameraClearance(origin,direction,distance,padding,boundsAt){
  if(distance<=0)return 0;
  const end=origin.map((n,i)=>n+direction[i]*distance);
  const min=origin.map((n,i)=>Math.floor(Math.min(n,end[i])-padding));
  const max=origin.map((n,i)=>Math.floor(Math.max(n,end[i])+padding));
  let limit=distance;
  for(let x=min[0];x<=max[0];x++)for(let y=min[1];y<=max[1];y++)for(let z=min[2];z<=max[2];z++){
    const cell=[x,y,z];
    // Reject off-ray cells before fetching a block or its furniture shape.
    if(cameraBoxEntry(origin,direction,cell,FULL,padding,limit)===null)continue;
    const shape=boundsAt(x,y,z);
    if(!shape)continue;
    const hit=cameraBoxEntry(origin,direction,cell,shape,padding,limit);
    if(hit!==null)limit=Math.max(0,hit-.002);
  }
  return limit;
}
export function cameraBoxEntry(o,d,cell,bounds,pad,max){
  let near=-Infinity,far=max;
  for(let i=0;i<3;i++){
    const low=cell[i]+bounds[i]-pad,high=cell[i]+bounds[i+3]+pad;
    if(Math.abs(d[i])<1e-8){if(o[i]<=low||o[i]>=high)return null;continue;}
    const a=(low-o[i])/d[i],b=(high-o[i])/d[i];
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
    if(near>=far)return null;
  }
  return far>0?Math.max(0,near):null;
}
