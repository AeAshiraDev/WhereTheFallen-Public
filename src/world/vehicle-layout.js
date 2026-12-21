import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const VEHICLE_RADIUS=5;
export const MAX_VEHICLE_BLOCKS=4096;
export const CORE_CAPACITY=Object.freeze({rig_core:8,rig_core_mk2:24,rig_core_mk3:64});
export const RIG_BASE='rig_base', RIG_HELM='rig_helm', RIG_WHEEL='rig_wheel', RIG_SIDE_WHEEL='rig_side_wheel', RIG_ROTOR='rig_rotor', RIG_PROPELLER='rig_propeller', RIG_AIR='rig_air_vent', RIG_HOME_PAD='rig_warp_pad';
export const RIG_PARTS=Object.freeze([RIG_BASE,RIG_HELM,RIG_WHEEL,RIG_ROTOR,RIG_PROPELLER,RIG_AIR,RIG_HOME_PAD,...Object.keys(CORE_CAPACITY)]);
const partIds=new Set(RIG_PARTS), orientedParts=new Map();
const outletNormals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export const AIR_VENT_VARIANTS=Object.freeze(outletNormals.map((_,i)=>RIG_AIR+'_face_'+i));
export const airVentOutlet=id=>outletNormals[AIR_VENT_VARIANTS.indexOf(id)]??null;
export const orientedAirVent=(dx,dy,dz)=>AIR_VENT_VARIANTS[outletNormals.findIndex(([x,y,z])=>x===dx&&y===dy&&z===dz)]??RIG_AIR;
for(const id of RIG_PARTS)for(let dir=1;dir<4;dir++)orientedParts.set(id+'_dir_'+dir,{id,dir});
export const WHEEL_RADII=Object.freeze([.35,.43,.52,.75,1,1.5,2]);
export const MAX_WHEEL_TRAVEL=2;
export const wheelTravel=value=>Number.isFinite(value)?Math.round(Math.min(MAX_WHEEL_TRAVEL,Math.max(0,value))*10)/10:0;
export const wheelConfig=id=>{
  const row=orientedParts.get(id);
  return {mount:id===RIG_SIDE_WHEEL?'side':row?.mount??'drop',size:row?.size??1,travel:row?.travel??0};
};
export function configuredWheel(id,mount,size,travel=wheelConfig(id).travel){
  const dir=rigFacing(id),key=(mount==='side'?'side':'drop'),n=Number.isInteger(size)&&size>=0&&size<WHEEL_RADII.length?size:1;
  const stroke=Math.round(wheelTravel(travel)*10);
  if(stroke)return RIG_WHEEL+'_'+key+'_'+n+'_s'+stroke+'_dir_'+dir;
  if(key==='drop'&&n===1)return dir?RIG_WHEEL+'_dir_'+dir:RIG_WHEEL;
  return RIG_WHEEL+'_'+key+'_'+n+'_dir_'+dir;
}
export const WHEEL_VARIANTS=[];
for(const mount of ['drop','side'])for(let size=0;size<WHEEL_RADII.length;size++)for(let stroke=0;stroke<=MAX_WHEEL_TRAVEL*10;stroke++)for(let dir=0;dir<4;dir++){
  if(!stroke&&mount==='drop'&&size===1)continue;
  const id=RIG_WHEEL+'_'+mount+'_'+size+(stroke?'_s'+stroke:'')+'_dir_'+dir;
  WHEEL_VARIANTS.push(id);orientedParts.set(id,{id:RIG_WHEEL,dir,mount,size,travel:stroke/10});
}
export const rigPart=id=>id===RIG_SIDE_WHEEL?RIG_WHEEL:AIR_VENT_VARIANTS.includes(id)?RIG_AIR:orientedParts.get(id)?.id??id;
export const rigFacing=id=>orientedParts.get(id)?.dir??0;
export const isRigPart=id=>partIds.has(rigPart(id));
export function orientRigPart(id,dir){
  const name=rigPart(id),q=((dir%4)+4)%4;
  const old=wheelConfig(id);
  if(name===RIG_WHEEL&&(old.mount!=='drop'||old.size!==1||old.travel))return configuredWheel(q?RIG_WHEEL+'_dir_'+q:RIG_WHEEL,old.mount,old.size,old.travel);
  return q&&isRigPart(name)?name+'_dir_'+q:name;
}
export const vehicleCapacity=id=>CORE_CAPACITY[rigPart(id)];
export const vehicleCore=id=>vehicleCapacity(id)!==undefined;
const STEPS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const key=p=>p.join(',');
const offset=(p,q)=>p.map((n,i)=>n+q[i]);
export function collectHull(origin,read,limit=64){
  const queue=[origin],seen=new Set([key(origin)]),hull=[];
  for(let i=0;i<queue.length;i++)for(const d of STEPS){
    const p=offset(queue[i],d),k=key(p);
    if(seen.has(k))continue;
    seen.add(k);
    if(rigPart(read(...p))===RIG_BASE){hull.push(p);if(hull.length>limit)return {hull,overflow:true};queue.push(p);}
  }
  return {hull,overflow:false};
}
export function hullBounds(hull,margin=VEHICLE_RADIUS){
  return [0,1,2].map(i=>Math.min(...hull.map(p=>p[i]))-margin)
    .concat([0,1,2].map(i=>Math.max(...hull.map(p=>p[i]))+1+margin));
}
export function inHullEnvelope(hull,x,y,z){
  return hull.some(([a,b,c])=>Math.max(Math.abs(x-a),Math.abs(y-b),Math.abs(z-c))<=VEHICLE_RADIUS);
}
// Exterior crease lines only: overlapping Frame volumes have no interior grid.
export function hullGuideLines(hull){
  const cells=new Set(), radius=VEHICLE_RADIUS;
  for(const [x,y,z] of hull)for(let dz=-radius;dz<=radius;dz++)for(let dy=-radius;dy<=radius;dy++)
    for(let dx=-radius;dx<=radius;dx++)cells.add(key([x+dx,y+dy,z+dz]));
  const edges=new Map();
  for(const id of cells){
    const p=id.split(',').map(Number);
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const q=p.slice();q[axis]+=sign;
      if(cells.has(key(q)))continue;
      const side=p.slice();if(sign>0)side[axis]++;
      const u=(axis+1)%3,w=(axis+2)%3;
      for(const [along,across] of [[u,w],[w,u]])for(const offset of [0,1]){
        const from=side.slice();from[across]+=offset;
        const k=along+':'+key(from),old=edges.get(k);
        if(old)old.mask|=1<<axis;else edges.set(k,{along,from,mask:1<<axis});
      }
    }
  }
  const lines=[];
  for(const {along,from,mask} of edges.values())if(mask&(mask-1)){
    const end=from.slice();end[along]++;
    lines.push(...from,...end);
  }
  return new Float32Array(lines);
}
export function supportSpan(wheels){
  if(wheels.length<3)return false;
  const a=wheels[0];
  return wheels.some(b=>wheels.some(c=>
    (b.x-a.x)*(c.z-a.z)!==(c.x-a.x)*(b.z-a.z)));
}
export function wheelPlane(samples){
  let mx=0,mz=0,my=0;
  for(const [x,z,y] of samples){mx+=x;mz+=z;my+=y;}
  const n=samples.length;if(n<3)return null;
  mx/=n;mz/=n;my/=n;
  let xx=0,zz=0,xz=0,xy=0,zy=0;
  for(const [x,z,y] of samples){const a=x-mx,b=z-mz,c=y-my;xx+=a*a;zz+=b*b;xz+=a*b;xy+=a*c;zy+=b*c;}
  const det=xx*zz-xz*xz;if(det<1e-6)return null;
  const cap=n=>Math.max(-.5,Math.min(.5,n));
  const pitch=cap((xy*zz-zy*xz)/det),roll=cap((zy*xx-xy*xz)/det);
  return {pitch,roll,y:my-pitch*mx-roll*mz};
}
export const rotorSpeed=count=>Math.min(12,2.8+.95*Math.max(0,count-1));
export const validRigRider=r=>!!r&&Array.isArray(r.feet)&&r.feet.length===3&&
  r.feet.every(n=>Number.isFinite(n)&&Math.abs(n)<=76)&&Array.isArray(r.look)&&r.look.length===3&&
  r.look.every(n=>Number.isFinite(n)&&Math.abs(n)<=Math.PI+1e-8);
export const MAX_SUB_PITCH=Math.PI/4;
export function validRigSave(r,isBlock){
  if(r?.divePitch!==undefined&&(!Number.isFinite(r.divePitch)||Math.abs(r.divePitch)>MAX_SUB_PITCH))return false;
  if(r?.markerOrigin!==undefined&&(!Array.isArray(r.markerOrigin)||r.markerOrigin.length!==3||!r.markerOrigin.every(Number.isSafeInteger)||r.markerOrigin[1]<1||r.markerOrigin[1]>WORLD_CEILING||Math.abs(r.markerOrigin[0])>999980||Math.abs(r.markerOrigin[2])>999980))return false;
  if(r?.rig!==1||!vehicleCore(r.core)||!Array.isArray(r.origin)||r.origin.length!==3||
    !r.origin.every(n=>Number.isFinite(n)&&Math.abs(n)<999990)||r.origin[1]<1||r.origin[1]>WORLD_CEILING||
    (r.yaw!==undefined&&(!Number.isFinite(r.yaw)||Math.abs(r.yaw)>Math.PI*2))||
    ![r.pitch,r.roll].every(n=>Number.isFinite(n)&&Math.abs(n)<=.5))return false;
  const local=p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isInteger(n)&&Math.abs(n)<=70);
  if(!Array.isArray(r.hull)||r.hull.length>vehicleCapacity(r.core)||!r.hull.every(local)||
    !Array.isArray(r.cells)||!r.cells.length||r.cells.length>MAX_VEHICLE_BLOCKS||
    !r.cells.every(c=>Array.isArray(c)&&c.length===4&&local(c.slice(0,3))&&typeof c[3]==='string'&&isBlock(c[3])&&(!r.hull.length||inHullEnvelope(r.hull,...c))))return false;
  const map=new Map(r.cells.map(([x,y,z,t])=>[key([x,y,z]),t]));
  if(r.repair!==undefined&&(!Array.isArray(r.repair)||r.repair.length>MAX_VEHICLE_BLOCKS*2||
    new Set(r.repair.map(c=>Array.isArray(c)?key(c.slice(0,3)):null)).size!==r.repair.length||
    !r.repair.every(c=>Array.isArray(c)&&c.length===4&&local(c.slice(0,3))&&key(c.slice(0,3))!=='0,0,0'&&
      (c[3]===null||typeof c[3]==='string'&&isBlock(c[3])&&!vehicleCore(c[3])))))return false;
  return map.size===r.cells.length&&map.get('0,0,0')===r.core&&r.hull.every(p=>rigPart(map.get(key(p)))===RIG_BASE);
}
