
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
    for(const box of Array.isArray(shape[0])?shape:[shape]){
      const hit=cameraBoxEntry(origin,direction,cell,box,padding,limit);
      if(hit!==null)limit=Math.max(0,hit-.002);
    }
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

// Both input routes stop precisely at the poles. The view matrix has a yaw-
// aligned fallback basis so looking straight up/down never degenerates.
export const clampLookPitch=p=>Math.max(-Math.PI/2,Math.min(Math.PI/2,p));
export function cameraLookAt(eye,center,up=[0,1,0],fallbackYaw=0){
 const sub=(a,b)=>a.map((n,i)=>n-b[i]),dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const normalize=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
 const back=normalize(sub(eye,center)),candidate=cross(up,back);
 const right=Math.hypot(...candidate)>1e-7?normalize(candidate):[Math.cos(fallbackYaw),0,Math.sin(fallbackYaw)];
 const vertical=normalize(cross(back,right));
 return new Float32Array([right[0],vertical[0],back[0],0,right[1],vertical[1],back[1],0,right[2],vertical[2],back[2],0,-dot(right,eye),-dot(vertical,eye),-dot(back,eye),1]);
}
// The near plane is a rectangle, not a ray. Constrain its full circumscribed
// sphere against nearby actual geometry; dynamically reduce near distance only
// when necessary (wide aspect, sprint FOV, corners, or a low ceiling).
export function cameraNearPlane(eye,preferred,fov,aspect,boundsAt,rigOverlap=null){
 const tangent=Math.tan(fov/2),factor=Math.sqrt(1+tangent*tangent*(1+aspect*aspect));
 const radius=preferred*factor+.006;
 let clearance=radius;
 for(let x=Math.floor(eye[0]-radius);x<=Math.floor(eye[0]+radius);x++)
 for(let y=Math.floor(eye[1]-radius);y<=Math.floor(eye[1]+radius);y++)
 for(let z=Math.floor(eye[2]-radius);z<=Math.floor(eye[2]+radius);z++){
  const shape=boundsAt(x,y,z);if(!shape)continue;
  const cell=[x,y,z];
  for(const b of Array.isArray(shape[0])?shape:[shape]){
   let d2=0;
   for(let i=0;i<3;i++){const d=Math.max(cell[i]+b[i]-eye[i],eye[i]-cell[i]-b[i+3],0);d2+=d*d;}
   clearance=Math.min(clearance,Math.sqrt(d2));
  }
 }
 if(rigOverlap?.(radius)){
  // Match the OBB collision query used by moving vehicles; only bisect when
  // the camera is actually close to a vehicle hull.
  let lo=0,hi=radius;
  for(let i=0;i<8;i++){const m=(lo+hi)*.5;if(rigOverlap(m))hi=m;else lo=m;}
  clearance=Math.min(clearance,lo);
 }
 const safe=(clearance-.004)/factor;
 return {near:Math.max(.002,Math.min(preferred,safe)),clearance,blocked:safe<.002};
}
