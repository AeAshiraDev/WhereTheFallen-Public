/** Distance of center outside the most separating normalized frustum plane. */
export function outsidePlaneDistance(planes,x,y,z){
  let distance=0;
  for(const [a,b,c,d] of planes){
    const n=Math.hypot(a,b,c);
    if(!Number.isFinite(n)||n<=0)continue;
    const s=-(a*x+b*y+c*z+d)/n;
    if(s>distance)distance=s;
  }
  return distance;
}

/** All captured vertices must fit inside the separating plane.
 * Native shaders rotate about (.5,1,.5) then translate; the radius around
 * that pivot remains invariant under yaw, body tilt and impact roll.
 * Do not estimate a fixed model size: CPM animations can grow arbitrarily.
 */
export function capturedPoseOutside(frame,distance){
  const radius=distance-.10; // conservative float32 and edge tolerance
  if(!(radius>3)||!Number.isFinite(radius)||!frame?.length)return false;
  const r2=radius*radius;
  let seen=false;
  for(const {vertices,stride} of frame){
    if(!vertices||!Number.isInteger(stride)||stride<3||vertices.length%stride)return false;
    for(let i=0;i<vertices.length;i+=stride){
      const x=vertices[i]-.5,y=vertices[i+1]-1,z=vertices[i+2]-.5;
      const r=x*x+y*y+z*z;
      if(!Number.isFinite(r)||r>=r2)return false;
      seen=true;
    }
  }
  return seen;
}
