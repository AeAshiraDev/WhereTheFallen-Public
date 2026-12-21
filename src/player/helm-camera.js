import {cameraClearance} from './camera-clearance.js?v=rig1';
import {vehicleLocal,vehicleOrigin} from '../world/assembled-vehicle.js?v=phys2048';

export function helmZoomLimits(v){
  const e=v.extent,r=Math.hypot(e[3]-e[0],e[4]-e[1],e[5]-e[2])*.5;
  return {normal:Math.max(4,r*1.65+1),max:Math.min(256,Math.max(96,r*3.6+16))};
}
export function stepHelmZoom(v,previous,wheel){
  const {normal,max}=helmZoomLimits(v);
  return Math.max(2.5,Math.min(max,(previous??normal)*Math.pow(1.2,Math.sign(wheel))));
}
function along(origin,dir,d){return origin.map((n,i)=>n+dir[i]*d);}
function terrainLimit(origin,dir,dist,bounds){
  // Subdivide the old short-arm box sweep to keep long diagonal orbits cheap.
  for(let offset=0;offset<dist;offset+=5){
    const span=Math.min(5,dist-offset);
    const hit=cameraClearance(along(origin,dir,offset),dir,span,.15,bounds);
    if(hit<span)return offset+hit;
  }
  return dist;
}
export function helmOrbit(v,direction,reach,bounds,prior=null,dt=0){
  const e=v.extent,local=e.slice(0,3).map((n,i)=>(n+e[i+3])*.5),center=vehicleOrigin(v,...local);
  function limit(dir){
    const end=vehicleLocal(v,...along(center,dir,1));
    let shell=Infinity;
    for(let i=0;i<3;i++){
      const delta=end[i]-local[i];
      if(Math.abs(delta)>1e-7)shell=Math.min(shell,((delta<0?e[i]:e[i+3])-local[i])/delta);
    }
    const outer=shell+.24;
    // Avoid casting through the driver's cabin: start at the surface of the oriented vehicle bounds.
    const extra=Math.max(.04,reach-outer);
    const room=terrainLimit(along(center,dir,outer),dir,extra,bounds);
    return {dir,outer,limit:outer+room,room};
  }
  let arm=limit(direction);
  if(arm.room<.25){
    for(const rise of [.34,.68,.92]){
      const n=Math.hypot(direction[0],rise,direction[2]);
      const next=limit([direction[0]/n,rise/n,direction[2]/n]);
      if(next.room>arm.room)arm=next;
      if(arm.room>=.25)break;
    }
    if(arm.room<.04){
      // The hull may be flush against cave walls on every side. Keep vehicle focus even there.
      const d=terrainLimit(center,arm.dir,arm.outer,bounds);
      arm.limit=Math.max(.12,d);
      arm.outer=Math.min(arm.outer,arm.limit);
    }
  }
  const previous=Math.max(arm.outer,prior??arm.limit);
  const distance=Math.min(arm.limit,previous+(arm.limit-previous)*(1-Math.exp(-Math.max(0,dt)*13)));
  return {eye:along(center,arm.dir,distance),center,distance};
}
