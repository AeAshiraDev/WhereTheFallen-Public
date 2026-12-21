import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {vehicleBox,vehicleOrigin,vehicleLocal} from './assembled-vehicle.js?v=sidewheel2';

import {RIG_HOME_PAD,rigFacing,rigPart} from './vehicle-layout.js?v=overworld1024';
export const VEHICLE_HOME=RIG_HOME_PAD;
export const isVehicleHome=id=>rigPart(id)===VEHICLE_HOME;
const QUARTER=Math.PI/2;
export const cardinalQuarter=yaw=>((Math.round((yaw??0)/QUARTER)%4)+4)%4;
export const cardinalYaw=yaw=>{const q=cardinalQuarter(yaw);return (q===3?-1:q)*QUARTER;};
export const vehicleHomeYaw=(rig,pad)=>cardinalYaw((rigFacing(pad)-rigFacing(rig.core))*QUARTER);
export const headingDelta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
export function warpDriveWeight(msLeft){
  const s=Math.max(0,Math.min(1,msLeft/2400));
  return s*s*(3-2*s);
}
export const arrivalAttitude=({yaw,pitch,roll,divePitch})=>({yaw,pitch,roll,divePitch,diveAim:null,diveFreeLook:false});
export const validVehicleHome=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger)
  &&Math.abs(p[0])<=999980&&Math.abs(p[2])<=999980&&p[1]>=1&&p[1]<=WORLD_CEILING;

// Find the first checked pose. Riders are sampled once in the hull's local
// coordinates; the returned plan changes neither terrain nor actors.
export function planVehicleWarp(rig,x,z,baseY,ceiling,riders,{prepare,terrainBlocked,riderBlocked,drop=0,fixedRest=null,arrivalYaw=cardinalYaw(rig?.yaw)}){
  if(!rig?.assembled||!rig.blocks.size||![x,z,baseY,ceiling].every(Number.isFinite))return null;
  const local=riders.map(({actor,height})=>({actor,height,feet:vehicleLocal(rig,actor.x,actor.y,actor.z)}));
  const pose={...rig,x,y:0,z,yaw:cardinalYaw(arrivalYaw),pitch:0,roll:0,divePitch:0};
  const box=vehicleBox(pose,{x:0,y:0,z:0,bounds:rig.extent});
  if(!prepare(box))return null;
  let low=Infinity,high=-Infinity;
  for(const b of rig.blocks.values()){
    const a=vehicleBox(pose,b);low=Math.min(low,a[1]);high=Math.max(high,a[4]);
  }
  for(const r of local)high=Math.max(high,vehicleOrigin(pose,...r.feet)[1]+r.height);
  const first=baseY-low+.002;
  const gap=Number.isFinite(drop)?Math.max(0,Math.min(3,drop)):0;
  const steps=Math.max(1,Math.ceil(gap*2));
  for(let y=fixedRest??first;y+high+gap<=ceiling&&(fixedRest===null||y===fixedRest);y++){
    if(y<first-1e-6)return null;
    let arrivals=null,clear=true;
    for(let i=0;i<=(gap?steps:0);i++){
      pose.y=y+gap*i/steps;
      if(terrainBlocked(pose)){clear=false;break;}
      arrivals=local.map(r=>({...r,at:vehicleOrigin(pose,...r.feet)}));
      if(arrivals.some(r=>riderBlocked(r.at,r.height,pose))){clear=false;break;}
    }
    if(clear)return {pose,arrivals,restY:y,raised:Math.round(y-first)};
  }
  return null;
}
