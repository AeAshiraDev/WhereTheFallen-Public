import {cameraBoxEntry} from '../player/camera-clearance.js?v=rig1';
import {PLAYER_RADIUS} from '../player/jump-physics.js?v=step32';
import {hullBounds,inHullEnvelope,RIG_BASE,RIG_HELM,RIG_WHEEL,RIG_ROTOR,RIG_PROPELLER,RIG_AIR,airVentOutlet,wheelPlane,rotorSpeed,rigPart,rigFacing,isRigPart,wheelConfig,WHEEL_RADII,MAX_SUB_PITCH} from './vehicle-layout.js?v=overworld1024';
import {hatchInfo,MARINE_HATCH_BOUNDS} from '../survival/deck-hatch.js?v=sealed1';
import {RIG_TIRE_MESH} from '../render/rig-tire.js?v=oct1';
const FULL=[0,0,0,1,1,1], EPS=.0001;
const key=(x,y,z)=>[x,y,z].join(',');
export const cargoKey=(x,y,z)=>key(999999,y,x*256+z);
export const vehicleCellType=(v,x,y,z)=>v.blocks.get(key(x,y,z))?.id??null;
export const containsCell=(v,x,y,z)=>v.hull.length?inHullEnvelope(v.hull,x,y,z):[x,y,z].every(n=>Number.isInteger(n)&&Math.abs(n)<=70);
export function rotateVehicleXZ(x,z,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw);return [c*x-s*z,s*x+c*z];
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const n=Math.hypot(...a);return a.map(x=>x/n);};
const cardinal=[[1,0,0],[0,1,0],[0,0,1]],poses=new WeakMap();
// Preserve the wheel plane's slopes, but use unit perpendicular axes, never a shear.
function rotation(v){
  const yaw=v.yaw??0,heading=yaw+rigFacing(v.core)*Math.PI/2;
  const tilt=v.marine?Math.tan(v.divePitch??0):0;
  const p=v.marine?Math.sin(heading)*tilt:v.pitch??0,r=v.marine?-Math.cos(heading)*tilt:v.roll??0,old=poses.get(v);
  if(old&&old.yaw===yaw&&old.p===p&&old.r===r)return old;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const x=unit([c,p*c+r*s,s]),y=unit([-p,1,-r]),z=cross(x,y);
  const axes=[x,y,z],abs=axes.map(a=>a.map(Math.abs));
  const pose={yaw,p,r,axes,abs,flat:!yaw&&!p&&!r};poses.set(v,pose);return pose;
}
export function vehicleY(v,x,z){return v.y+(v.pitch??0)*(x-v.x-.5)+(v.roll??0)*(z-v.z-.5);}
export function vehicleOrigin(v,x,y,z){
  const axes=rotation(v).axes,u=x-.5,w=z-.5;
  return [v.x+.5+axes[0][0]*u+axes[1][0]*y+axes[2][0]*w,
    v.y+axes[0][1]*u+axes[1][1]*y+axes[2][1]*w, v.z+.5+axes[0][2]*u+axes[1][2]*y+axes[2][2]*w];
}
export function vehicleLocal(v,x,y,z){
  const d=[x-v.x-.5,y-v.y,z-v.z-.5],axes=rotation(v).axes;
  return [dot(d,axes[0])+.5,dot(d,axes[1]),dot(d,axes[2])+.5];
}
const wheelWidths=[.38,.47,.56,.66,.80,1.0,1.22];
const wheelLift=(radius,travel)=>Math.max(0,radius-WHEEL_RADII[1])+travel*.5;
export function roadRideLift(v){
  if(v.rotors?.length||v.marine||!v.wheels?.length)return 0;
  let baseline=-Infinity,raised=-Infinity;
  for(const w of v.wheels){baseline=Math.max(baseline,-w.y);raised=Math.max(raised,-w.y-w.tireBounds[1]);}
  return Math.max(0,raised-baseline);
}
export const wheelHub=(w,y=0)=>[w.x+.5+(w.outrigger?.[0]??0),w.y+(w.tireBounds?.[1]??0)+y,w.z+.5+(w.outrigger?.[1]??0)];
function cellFrame(v,b){
  const a=b.tireBounds??b.bounds??FULL;
  return {center:vehicleOrigin(v,b.x+(a[0]+a[3])*.5,b.y+(a[1]+a[4])*.5,b.z+(a[2]+a[5])*.5),
    half:[(a[3]-a[0])*.5,(a[4]-a[1])*.5,(a[5]-a[2])*.5]};
}
// Separating-axis test: the same rigid box is used for draw, aim, terrain and riders.
export function vehicleCellOverlaps(v,b,world,box=vehicleBox(v,b),contact=null){
  if(!boxOverlap(box,world))return false;
  const t=rotation(v);if(t.flat&&!contact)return true;
  const {center,half}=cellFrame(v,b),h=[0,1,2].map(i=>(world[i+3]-world[i])*.5);
  const d=h.map((n,i)=>world[i]+n-center[i]);
  let best=Infinity,normal=null;
  const separated=a=>{
    const scale=Math.hypot(...a);if(scale<1e-8)return false;
    const reach=half.reduce((n,v,i)=>n+v*Math.abs(dot(a,t.axes[i])),0)+h.reduce((n,v,i)=>n+v*Math.abs(a[i]),0);
    const along=dot(d,a),depth=(reach-Math.abs(along))/scale;
    if(depth<=EPS)return true;
    if(contact&&depth<best&&(!contact.sideOnly||Math.abs(a[1]/scale)<.48)){best=depth;normal=a.map(n=>n/scale*(along<0?1:-1));}
    return false;
  };
  if(t.axes.some(separated)||t.axes.some(a=>cardinal.some(b=>separated(cross(a,b)))))return false;
  if(contact){contact.normal=normal;contact.depth=best;}
  return true;
}
export function dockVehicleCell(x,z,quarter){
  return quarter===1?[-z,x]:quarter===2?[-x,-z]:quarter===3?[z,-x]:[x,z];
}
export const boxOverlap=(a,b)=>a[0]<b[3]-EPS&&a[3]>b[0]+EPS&&a[1]<b[4]-EPS&&a[4]>b[1]+EPS&&a[2]<b[5]-EPS&&a[5]>b[2]+EPS;
export function vehicleHandling(mass,propulsors,air){
  // A mass unit is one structural block. Power and traction help, with diminishing returns.
  const reference=air?11:14;
  const load=Math.max(.12,mass/(reference*Math.sqrt(Math.max(1,propulsors))));
  return {
    speed:Math.min(1.13,1/Math.sqrt(.70+.30*load)),
    response:Math.min(1.15,Math.max(.18,1/(.48+.52*load))),
    steer:Math.min(1.10,1/Math.sqrt(.62+.38*load)),
  };
}
const COLLISION_BIN=4;
export function airshipHandling(mass,rotors){
  const n=Math.max(1,rotors);
  // Keep light rigs responsive as before. Compress overload gradually so a
  // large ship stays usable, and give each extra motor above three real lift.
  const raw=mass/(11*Math.sqrt(n)+8*Math.max(0,n-3));
  const load=raw<=2?Math.max(.12,raw):2+1.4*Math.log1p((raw-2)/1.4);
  const speed=Math.min(1.13,1/Math.sqrt(.70+.30*load));
  const response=Math.min(1.15,Math.max(.18,1/(.48+.52*load)));
  const steer=Math.min(1.10,1/Math.sqrt(.62+.38*load));
  const boost=Math.max(0,4.2*Math.log2(n/3));
  // Raise horizontal cruise for well-powered hulls without changing climb or turn.
  const travelBoost=1+1.2*n/(n+3);
  return {speed,response,steer,cruise:Math.min(20,rotorSpeed(n)+boost)*speed*travelBoost,
    lift:(2.6+Math.min(3.6,boost*.48))*speed};
}
function indexSolidCells(all){
  const bins=new Map(),terrain=new Map(),order=new Map();
  let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const b of all){
    const a=b.tireBounds??b.bounds??FULL;
    const low=[b.x+a[0],b.y+a[1],b.z+a[2]],high=[b.x+a[3],b.y+a[4],b.z+a[5]];
    for(let i=0;i<3;i++){min[i]=Math.min(min[i],low[i]);max[i]=Math.max(max[i],high[i]);}
    const tile=key(Math.floor(b.x/5),Math.floor(b.y/5),Math.floor(b.z/5));
    const group=terrain.get(tile)??{x:0,y:0,z:0,bounds:low.concat(high),cells:[]};
    for(let i=0;i<3;i++){group.bounds[i]=Math.min(group.bounds[i],low[i]);group.bounds[i+3]=Math.max(group.bounds[i+3],high[i]);}
    group.cells.push(b);terrain.set(tile,group);order.set(b,order.size);
    if(!b.solid)continue;
    for(let x=Math.floor(low[0]/COLLISION_BIN);x<=Math.floor(high[0]/COLLISION_BIN);x++)
      for(let y=Math.floor(low[1]/COLLISION_BIN);y<=Math.floor(high[1]/COLLISION_BIN);y++)
        for(let z=Math.floor(low[2]/COLLISION_BIN);z<=Math.floor(high[2]/COLLISION_BIN);z++){
          const k=key(x,y,z),bucket=bins.get(k);
          if(bucket)bucket.push(b);else bins.set(k,[b]);
        }
  }
  return {bins,terrain:[...terrain.values()],order,envelope:all.length?{x:0,y:0,z:0,bounds:min.concat(max)}:null};
}
export function refreshVehicle(v){
  const all=[...v.blocks.values()];
  v.wheels=all.filter(b=>rigPart(b.id)===RIG_WHEEL);
  // Core direction is cardinal. Using sin/cos here introduced tiny offsets
  // between wheels on the same axle and let one middle wheel steer.
  const dir=rigFacing(v.core);
  // The mounting post stays in its saved cell, and the tire sits one cell outward.
  for(const w of v.wheels){
    const {mount,size,travel}=wheelConfig(w.id),a=rigFacing(w.id);
    const spoke=mount==='side'?[[1,0],[0,1],[-1,0],[0,-1]][a]:[0,0];
    w.outrigger=spoke;
    const r=WHEEL_RADII[size],halfTread=wheelWidths[size]*.53;
    const [rx,rz]=dir%2?[r,halfTread]:[halfTread,r];
    const low=-wheelLift(r,travel);
    w.shockStroke=travel;
    w.tireBounds=[.5+spoke[0]-rx,low,.5+spoke[1]-rz,.5+spoke[0]+rx,low+2*r,.5+spoke[1]+rz];
  }
  const axle=w=>dir===0?-w.z:dir===1?w.x:dir===2?w.z:-w.x;
  const front=Math.max(...v.wheels.map(axle)),rear=Math.min(...v.wheels.map(axle));
  v.frontWheels=new Set(front>rear?v.wheels.filter(w=>axle(w)===front):[]);
  v.wheelBase=Math.max(1,front-rear);
  v.rotors=all.filter(b=>rigPart(b.id)===RIG_ROTOR);
  v.propellers=all.filter(b=>rigPart(b.id)===RIG_PROPELLER);
  v.marine=v.propellers.length>0&&!v.rotors.length;
  for(const b of all){const h=hatchInfo(b.id);if(h){b.bounds=MARINE_HATCH_BOUNDS;b.airtight=true;}}
  v.helms=all.filter(b=>rigPart(b.id)===RIG_HELM);
  v.hatches=all.filter(b=>hatchInfo(b.id));
  v.mass=all.reduce((sum,b)=>sum+(b.mass??(b.solid?1:0)),0);
  v.handling=v.rotors.length?airshipHandling(v.mass,v.rotors.length):vehicleHandling(v.mass,v.propellers.length||v.wheels.length,v.marine);
  v.lights=all.filter(b=>b.emitterStrength>0);
  // Pick lights in vehicle space once per cargo edit, not per pixel or frame.
  for(const b of all)b.localLights=v.lights.map(l=>({l,d:(l.x-b.x)**2+(l.y-b.y)**2+(l.z-b.z)**2}))
    .filter(p=>p.d<13**2).sort((a,b)=>a.d-b.d).slice(0,3).map(p=>p.l);
  v.extent=hullBounds(all.map(b=>[b.x,b.y,b.z]),0);
  for(const w of v.wheels)for(let i=0;i<3;i++){
    const c=i===0?w.x:i===1?w.y:w.z;
    const extra=i===1?w.shockStroke*.5:0;
    v.extent[i]=Math.min(v.extent[i],c+w.tireBounds[i]-extra);
    v.extent[i+3]=Math.max(v.extent[i+3],c+w.tireBounds[i+3]+extra);
  }
  v.collisionIndex=indexSolidCells(all);
  refreshVehicleAir(v,all);refreshLeakMask(v);
  const [x,,z,X,,Z]=v.extent;
  v.turnRadius=Math.hypot(Math.max(Math.abs(x-.5),Math.abs(X-.5)),Math.max(Math.abs(z-.5),Math.abs(Z-.5)));
}
const AIR_LIMIT=4096;
const AXES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function refreshVehicleAir(v,all){
  v.airCells=new Set();v.airByVent=new Map();v.mountedAirVents=new Set();
  if(!v.marine)return;
  const vents=all.filter(b=>rigPart(b.id)===RIG_AIR);
  if(!vents.length)return;
  const [X,Y,Z,A,B,C]=v.extent;
  const inside=([x,y,z])=>x>=X&&x<A&&y>=Y&&y<B&&z>=Z&&z<C;
  const seal=(p)=>{const b=v.blocks.get(key(...p));return b&&(b.airtight||rigPart(b.id)===RIG_AIR);};
  const checked=new Map();let budget=24000;
  function room(a){
    if(!inside(a)||seal(a))return null;
    const id=key(...a);if(checked.has(id))return checked.get(id);
    const queue=[a],region=new Set([id]);let result=region;
    for(let i=0;i<queue.length&&result;i++){
      if(--budget<0||queue.length>AIR_LIMIT){result=null;break;}
      const [x,y,z]=queue[i];
      for(const [dx,dy,dz] of AXES){
        const p=[x+dx,y+dy,z+dz],k=key(...p);
        if(seal(p)||region.has(k))continue;
        if(!inside(p)||checked.get(k)===null){result=null;break;}
        region.add(k);queue.push(p);
      }
    }
    for(const k of region)checked.set(k,result);
    return result;
  }
  function ventRoom(b){
    const primary=airVentOutlet(b.id);
    const directions=primary?[primary,primary.map(n=>-n),...AXES.filter(axis=>axis.some((n,i)=>n!==0&&primary[i]===0))]:AXES;
    for(const [dx,dy,dz] of directions){
      const cells=room([b.x+dx,b.y+dy,b.z+dz]);
      if(cells)return {cells,mounted:false};
    }
    // A surface-mounted vent can duct through one intact full wall or floor.
    for(const [dx,dy,dz] of primary?directions.slice(0,2):directions){
      const wall=v.blocks.get(key(b.x+dx,b.y+dy,b.z+dz));
      if(!wall?.airtight||wall.airDoor||wall.waterPane||hatchInfo(wall.id)||
          rigPart(wall.id)===RIG_AIR||!(wall.bounds??FULL).every((n,i)=>n===FULL[i]))continue;
      const cells=room([b.x+2*dx,b.y+2*dy,b.z+2*dz]);
      if(cells)return {cells,mounted:true};
    }
    return null;
  }
  for(const b of vents){
    const vent=key(b.x,b.y,b.z),result=ventRoom(b);
    if(result){
      for(const k of result.cells)v.airCells.add(k);
      v.airByVent.set(vent,result.cells.size);
      if(result.mounted)v.mountedAirVents.add(vent);
    }
  }
}
function refreshLeakMask(v){
  const mask=new Set(v.airCells);
  for(const region of v.leaks??[])for(const k of region.ids)mask.add(k);
  v.liquidMask=mask;
  // Keep the pressure/physics mask as air only. Render water up to the
  // exterior face of the actual glass, not through the near half of its voxel.
  const render=new Map([...mask].map(k=>[k,255]));
  for(const b of v.blocks.values()){
    const k=key(b.x,b.y,b.z);
    // A cutout glass cube still displaces its entire block of water. This
    // must not depend on a vent, sealed air, or a direct air neighbor.
    if(b.id==='glass_block'||b.id==='glass_block_solo'){render.set(k,255);continue;}
    if(!v.marine||!mask.size||!b.airtight||render.has(k))continue;
    if(!b.waterPane){
      if(AXES.some(([x,y,z])=>mask.has(key(b.x+x,b.y+y,b.z+z))))render.set(k,255);
      continue;
    }
    const axis=b.bounds[3]-b.bounds[0]<b.bounds[5]-b.bounds[2]?0:2;
    const [dx,dz]=axis===0?[1,0]:[0,1];
    const low=mask.has(key(b.x-dx,b.y,b.z-dz)),high=mask.has(key(b.x+dx,b.y,b.z+dz));
    if(low||high)render.set(k,low&&high?255:axis===0?(low?1:2):(low?3:4));
  }
  v.renderLiquidMask=render;
  // Separate vegetation-only cells do not exclude water or change pressure.
  const vegetation=new Map(render);
  for(const b of v.blocks.values())if(b.solid||b.waterPane){
    const k=key(b.x,b.y,b.z);if(!vegetation.has(k))vegetation.set(k,250);
  }
  v.renderVegetationMask=vegetation;
}
export function beginVehicleBreach(v,block,previousAir){
  if(!v.marine||!block.airtight)return false;
  const k=key(block.x,block.y,block.z);
  if(v.airCells.has(k))return false;
  const neighbor=([a,b,c])=>key(block.x+a,block.y+b,block.z+c);
  let region=v.leaks?.find(r=>AXES.some(d=>r.ids.has(neighbor(d))));
  const inward=AXES.find(d=>(region?.ids.has(neighbor(d))||previousAir?.has(neighbor(d)))&&!v.airCells.has(neighbor(d)));
  if(!inward||v.blocks.get(neighbor(inward.map(n=>-n)))?.airtight)return false;
  if(!region){
    if((v.leaks?.length??0)>=6)return false;
    const ids=new Set(),queue=[neighbor(inward)];ids.add(queue[0]);
    for(let i=0;i<queue.length;i++){
      const [x,y,z]=queue[i].split(',').map(Number);
      for(const [a,b,c] of AXES){const q=key(x+a,y+b,z+c);if(previousAir.has(q)&&!v.airCells.has(q)&&!ids.has(q)){ids.add(q);queue.push(q);}}
    }
    const rows=new Map();let low=Infinity,high=-Infinity;
    for(const id of ids){const [x,y,z]=id.split(',').map(Number);if(!rows.has(y))rows.set(y,[]);rows.get(y).push([x,z]);low=Math.min(low,y);high=Math.max(high,y+1);}
    region={ids,rows,low,high,fill:0,age:0,holes:new Map(),wet:0};(v.leaks??=[]).push(region);
  }
  region.holes.set(k,{at:[block.x+.5,block.y+.5,block.z+.5],inward,wet:false});
  refreshLeakMask(v);return true;
}
export function stepVehicleLeaks(v,dt,water){
  if(!v?.leaks?.length)return;
  let removed=false;
  for(const r of v.leaks){
    r.age+=dt;r.wet=0;
    for(const [id,h] of r.holes){
      if(v.blocks.get(id)?.airtight){r.holes.delete(id);continue;}
      h.wet=water(...vehicleOrigin(v,...h.at.map((n,i)=>n-h.inward[i]*.54)));
      if(h.wet)r.wet++;
    }
    if(r.wet)r.fill=Math.min(1,r.fill+dt*r.wet/(9+Math.min(5,r.ids.size*.035)));
    else if(!r.holes.size){
      const sealed=v.airCells.has(r.ids.values().next().value);
      r.fill=sealed?Math.max(0,r.fill-dt*.65):0;
    }
  }
  v.leaks=v.leaks.filter(r=>{const keep=r.holes.size||r.fill>0;removed||=!keep;return keep;});
  if(removed)refreshLeakMask(v);
}
export function vehicleWaterOverride(v,x,y,z){
  if(!v?.liquidMask?.size)return null;
  const p=vehicleLocal(v,x,y,z),k=key(...p.map(Math.floor));
  if(!v.liquidMask.has(k))return null;
  for(const r of v.leaks??[])if(r.ids.has(k))return p[1]<r.low+(r.high-r.low)*r.fill;
  return false;
}
export function vehicleAirAt(v,x,y,z){return vehicleWaterOverride(v,x,y,z)===false;}
export function wetVehiclePropellers(v,water){
  let n=0;
  for(const b of v.propellers??[]){
    // A propeller block displaces water itself, so sample the exposed blade faces.
    // A motor inside a dry cabin cannot use the ambient ocean behind its hull.
    for(const [dx,dy,dz] of AXES){
      const cell=key(b.x+dx,b.y+dy,b.z+dz);
      if(v.airCells?.has(cell)||v.blocks.get(cell)?.solid)continue;
      const pos=vehicleOrigin(v,b.x+.5+dx*.53,b.y+(dy===0?.42:.5)+dy*.53,b.z+.5+dz*.53);
      if(water(...pos)){n++;break;}
    }
  }
  return n;
}
export function createVehicle(origin,cells,hull,core,bounds){
  const [x,y,z]=origin;
  const v={assembled:true,x,y,z,yaw:0,pitch:0,roll:0,core,hull,blocks:new Map(),running:true,pilot:null,speed:0};
  for(const [a,b,c,id] of cells)insertVehicleCell(v,a,b,c,id,bounds(id),false);
  refreshVehicle(v);return v;
}
export function insertVehicleCell(v,x,y,z,id,bounds,refresh=true){
  v.blocks.set(key(x,y,z),{x,y,z,id,...bounds,locked:isRigPart(id)&&rigPart(id)!==RIG_AIR});
  if(refresh)refreshVehicle(v);
}
export function vehicleBox(v,b){
  const t=rotation(v),a=b.tireBounds??b.bounds??FULL;
  if(t.flat)return [v.x+b.x+a[0],v.y+b.y+a[1],v.z+b.z+a[2],v.x+b.x+a[3],v.y+b.y+a[4],v.z+b.z+a[5]];
  const {center,half}=cellFrame(v,b),r=[0,1,2].map(i=>half[0]*t.abs[0][i]+half[1]*t.abs[1][i]+half[2]*t.abs[2][i]);
  return center.map((n,i)=>n-r[i]).concat(center.map((n,i)=>n+r[i]));
}
export function vehicleCollides(v,box){
  if(!vehicleCellOverlaps(v,v.collisionIndex?.envelope??{x:0,y:0,z:0,bounds:v.extent},box))return false;
  const index=v.collisionIndex;
  if(!index){for(const b of v.blocks.values())if(b.solid&&vehicleCellOverlaps(v,b,box))return true;return false;}
  const h=[(box[3]-box[0])*.5,(box[4]-box[1])*.5,(box[5]-box[2])*.5];
  const c=vehicleLocal(v,box[0]+h[0],box[1]+h[1],box[2]+h[2]),r=rotation(v).abs.map(a=>dot(a,h)+.00001);
  const a=c.map((n,i)=>Math.floor((n-r[i])/COLLISION_BIN)),z=c.map((n,i)=>Math.floor((n+r[i])/COLLISION_BIN));
  if((z[0]-a[0]+1)*(z[1]-a[1]+1)*(z[2]-a[2]+1)>index.bins.size*2+8){
    for(const b of v.blocks.values())if(b.solid&&vehicleCellOverlaps(v,b,box))return true;
    return false;
  }
  for(let x=a[0];x<=z[0];x++)for(let y=a[1];y<=z[1];y++)for(let u=a[2];u<=z[2];u++){
    const bucket=index.bins.get(key(x,y,u));if(!bucket)continue;
    for(const b of bucket)if(vehicleCellOverlaps(v,b,box))return true;
  }
  return false;
}
// Intersect the full footprint with the projected deck top, including rotated
// edges that cross between sample rays. Only consider surfaces near the feet.
export function vehicleDeckHeight(v,x,y,z,tolerance=.19){
  if(!v?.assembled)return null;
  const t=rotation(v),[a,b,c]=vehicleLocal(v,x,y,z),radius=PLAYER_RADIUS;
  const minX=x-radius,maxX=x+radius,minZ=z-radius,maxZ=z+radius;
  let best=null;
  const clip=(p,axis,edge,sign)=>{
    if(!p.length)return p;
    const out=[];
    let q=p.at(-1),qd=(q[axis]-edge)*sign;
    for(const r of p){
      const rd=(r[axis]-edge)*sign;
      if((rd>=0)!==(qd>=0)){
        const f=qd/(qd-rd);
        out.push(q.map((n,i)=>n+(r[i]-n)*f));
      }
      if(rd>=0)out.push(r);
      q=r;qd=rd;
    }
    return out;
  };
  // Iterate only local cells within reach, even on large assembled rigs.
  const reach=radius*Math.SQRT2+tolerance;
  for(let i=Math.floor(a-reach);i<=Math.floor(a+reach);i++)
    for(let j=Math.floor(b-reach)-1;j<=Math.floor(b+reach);j++)
      for(let k=Math.floor(c-reach);k<=Math.floor(c+reach);k++){
        const cell=v.blocks.get(key(i,j,k));if(!cell?.solid)continue;
        const [l,,n,r,h,f]=cell.bounds??FULL;
        let high;
        if(t.flat){
          if(v.x+i+r<=minX+EPS||v.x+i+l>=maxX-EPS||v.z+k+f<=minZ+EPS||v.z+k+n>=maxZ-EPS)continue;
          high=v.y+j+h;
        }else{
          let poly=[[l,n],[r,n],[r,f],[l,f]].map(([u,w])=>vehicleOrigin(v,i+u,j+h,k+w));
          poly=clip(clip(clip(clip(poly,0,minX+EPS,1),0,maxX-EPS,-1),2,minZ+EPS,1),2,maxZ-EPS,-1);
          if(!poly.length)continue;
          high=Math.max(...poly.map(p=>p[1]));
        }
        if(Math.abs(high-y)<=tolerance&&(best===null||high>best))best=high;
      }
  return best===null?null:best+.002;
}
// Clip against individual shapes in vehicle space, not merged voxel boxes.
function hatchOpening(b){
  const h=hatchInfo(b.id);
  if(!h)return null;
  if(b.bounds===MARINE_HATCH_BOUNDS)return [0,0,1,1];
  if(!h.open)return null;
  const [x,,z,X,,Z]=h.bounds;
  return h.hinge===0?[0,Z,1,1]:h.hinge===1?[0,0,x,1]:h.hinge===2?[0,0,1,z]:[X,0,1,1];
}
export function rayMarineHatch(v,eye,look,limit){
  if(!v?.hatches?.length)return null;
  const o=vehicleLocal(v,...eye),d=rotation(v).axes.map(axis=>dot(axis,look));
  if(Math.abs(d[1])<1e-6)return null;
  let hit=null;
  for(const b of v.hatches){
    const t=(b.y+.5-o[1])/d[1];
    if(t<.08||t>limit)continue;
    const u=o[0]+d[0]*t-b.x,w=o[2]+d[2]*t-b.z,[a,c,A,C]=hatchOpening(b);
    if(u<a||u>A||w<c||w>C)continue;
    hit={platform:v,cell:b,distance:t,hatchSide:Math.sign(d[1])};limit=t;
  }
  return hit;
}
const HATCH_SPOTS=[[0,0]];
for(const offset of [.36,.70,1.03,1.32])for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]])
  HATCH_SPOTS.push([x*offset,z*offset]);
export function planVehicleHatchTransfer(v,b,eye,height,sideHint,checkSpot,clearPath){
  const aperture=hatchOpening(b);
  if(!v||!aperture||v.blocks.get(key(b.x,b.y,b.z))!==b)return null;
  const [a,c,A,C]=aperture;
  const cx=b.x+(a+A)*.5,cy=b.y+.5,cz=b.z+(c+C)*.5;
  const local=vehicleLocal(v,...eye);
  if(Math.hypot(local[0]-cx,local[1]-cy,local[2]-cz)>5)return null;
  const side=sideHint|| (local[1]>=cy?-1:1);
  // A marine hatch is always solid footing, even while unlocked for use.
  // Start the destination-only clearance ray beyond its opposite face.
  const plane=vehicleOrigin(v,cx,cy+side*.525,cz);
  const preferDry=v.airCells?.has(key(b.x,b.y+side,b.z))??false;
  let best=null,bestScore=Infinity;
  for(const dy of [.83,1.08,1.34,1.62,1.88,2.12])for(const [dx,dz] of HATCH_SPOTS){
    const score=Math.hypot(dx,dz)+(dy-.83)*.62;
    if(score>=bestScore)continue;
    if(v.blocks.get(key(Math.floor(cx+dx),Math.floor(cy+side*dy),Math.floor(cz+dz)))?.solid)continue;
    const center=vehicleOrigin(v,cx+dx,cy+side*dy,cz+dz);
    const res=checkSpot([center[0],center[1]-height*.5,center[2]],preferDry);
    if(!res)continue;
    const body=[res.feet[0],res.feet[1]+height*.5,res.feet[2]];
    if((vehicleLocal(v,...body)[1]-cy)*side<.525||!clearPath(plane,body))continue;
    const rank=score+(res.grounded?0:preferDry?1.3:.48);
    if(rank<bestScore){bestScore=rank;best=res;if(rank===0)return res;}
  }
  return best;
}
const easeClimb=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function vehicleHatchPoint(m,t){
  const p=m.from.map((n,i)=>i===1?
    n+(m.to[1]-n)*easeClimb((t-.16)/.56):
    n+(m.center[i]-n)*easeClimb(t/.25)+(m.to[i]-m.center[i])*easeClimb((t-.72)/.28));
  return vehicleOrigin(m.rig,...p);
}
// The path stays in the hatch's narrow opening, and finishes over a solid
// deck rather than in the hole. Test full player clearance along the route.
export function planVehicleHatchClimb(v,feet,look,height,collides){
  const from=vehicleLocal(v,...feet),axis=rotation(v).axes;
  const aim=[dot(axis[0],look),dot(axis[2],look)];
  const exits=[[1,0],[-1,0],[0,1],[0,-1]].sort((a,b)=>b[0]*aim[0]+b[1]*aim[1]-a[0]*aim[0]-a[1]*aim[1]);
  const [fx,fy,fz]=from;
  for(let y=Math.floor(fy+.15);y<=Math.floor(fy+height+.8);y++)
    for(let x=Math.floor(fx-.42);x<=Math.floor(fx+.42);x++)for(let z=Math.floor(fz-.42);z<=Math.floor(fz+.42);z++){
      const cellKey=key(x,y,z),h=hatchInfo(v.blocks.get(cellKey)?.id);
      if(!h?.open||fy>=y+.72)continue;
      const center=[x+.5,y+1.002,z+.5];
      if(h.hinge===0)center[2]+=.11;else if(h.hinge===2)center[2]-=.11;
      else if(h.hinge===1)center[0]-=.11;else center[0]+=.11;
      if(Math.hypot(center[0]-fx,center[2]-fz)>.58)continue;
      for(const [dx,dz] of exits){
        const deck=v.blocks.get(key(x+dx,y,z+dz));
        if(!deck?.solid||hatchInfo(deck.id)?.open)continue;
        const to=[x+.5+dx*.86,y+(deck.bounds??FULL)[4]+.008,z+.5+dz*.86];
        if(to[1]<fy+.20||to[1]>fy+2.8)continue;
        const m={rig:v,key:cellKey,from,center,to,t:0,duration:.63+Math.min(.20,(to[1]-fy)*.07)};
        for(let i=1;i<=32;i++){
          if(collides(vehicleHatchPoint(m,i/32)))break;
          if(i===32)return m;
        }
      }
    }
  return null;
}
export function vehicleCameraClearance(v,o,d,distance,pad){
  const origin=vehicleLocal(v,...o),direction=rotation(v).axes.map(a=>dot(a,d));
  if(cameraBoxEntry(origin,direction,[0,0,0],v.extent,pad,distance)===null)return distance;
  let limit=distance;
  for(const b of v.blocks.values()){
    if(!b.solid)continue;
    const cell=[b.x,b.y,b.z],bounds=b.tireBounds??b.bounds??FULL;
    let hit=cameraBoxEntry(origin,direction,cell,bounds,pad,limit);
    // A ray leaving the padded margin should not collapse to the focus.
    if(hit===0&&cameraBoxEntry(origin,direction,cell,bounds,0,limit)===null){
      const end=origin.map((n,i)=>n+direction[i]*pad);
      if(!end.every((n,i)=>n>cell[i]+bounds[i]-pad&&n<cell[i]+bounds[i+3]+pad))hit=null;
    }
    if(hit!==null)limit=Math.max(0,hit-.002);
    if(!limit)break;
  }
  return limit;
}
export function rayVehicle(v,o,d,max,rayBounds){
  const e=v.extent,origin=vehicleLocal(v,...o);
  const direction=rotation(v).axes.map(a=>dot(a,d));
  if(!rayBounds(origin,direction,0,0,0,e,max))return null;
  let best=null;
  for(const b of v.blocks.values()){
    let hit=rayBounds(origin,direction,b.x,b.y,b.z,b.bounds??FULL,best?.distance??max);
    if(b.tireBounds){
      const tire=rayBounds(origin,direction,b.x,b.y,b.z,b.tireBounds.map((n,i)=>i%3===1?n+(b.suspension??0):n),hit?.distance??best?.distance??max);
      if(tire?.normal)hit=tire;
    }
    if(!hit?.normal)continue;
    const [x,y,z]=vehicleOrigin(v,b.x,b.y,b.z),normal=hit.normal;
    best={x,y,z,type:b.id,bounds:b.bounds,distance:hit.distance,normal,platform:v,cell:b,
      buildCell:[b.x+normal[0],b.y+normal[1],b.z+normal[2]],previous:null};
  }
  return best;
}
export function vehicleLightOrigin(v,b){
  return vehicleOrigin(v,b.x+.5,b.y+(b.id==='torch'?.60:.50),b.z+.5);
}
export function drawVehicle(v,ox,oz,draw,cells=v.blocks.values()){
  const [right,up,forward]=rotation(v).axes;
  const basis=a=>{
    const c=Math.cos(a),s=Math.sin(a);
    return [right.map((n,i)=>n*c+forward[i]*s),forward.map((n,i)=>n*c-right[i]*s)];
  };
  const scale=(axis,n)=>axis.map(x=>x*n);
  const emit=(id,b,x,y,z,a,u,f,extra={})=>{
    const pos=vehicleOrigin(v,b.x+.5+x,b.y+y,b.z+.5+z);
    draw(id,new Float32Array([...a,0,...u,0,...f,0,pos[0]-ox,pos[1],pos[2]-oz,1]),b,extra);
  };
  const core=rigFacing(v.core)*Math.PI/2;
  const [axle,long]=basis(core);
  for(const b of cells){
    if(rigPart(b.id)!==RIG_WHEEL){
      const [a,f]=basis((b.dir??0)*Math.PI/2);
      emit(b.visual??b.id,b,0,.5,0,a,up,f);continue;
    }
    const {mount,size}=wheelConfig(b.id),radius=WHEEL_RADII[size], travel=b.suspension??0;
    const [x,z]=b.outrigger;
    const hubY=radius+b.tireBounds[1]+travel;
    const fix=(id,ox,y,oz,w,h,d)=>emit(id,b,ox,y,oz,scale(axle,w),scale(up,h),scale(long,d));
    if(mount==='side'){
      const [out,crossAxis]=basis(rigFacing(b.id)*Math.PI/2);
      const arm=(id,x,y,z,w,h,d)=>emit(id,b,x,y,z,scale(out,w),scale(up,h),scale(crossAxis,d));
      arm(RIG_BASE,0,1.01,0,.39,.29,.40);
      arm(RIG_BASE,0,.77,0,.28,.54,.31);
      const rod=Math.max(.22,.88-hubY);
      arm('stone',0,hubY+rod*.5,0,.16,rod,.16);
      arm(RIG_BASE,x*.48,hubY,z*.48,1.19,.24,.29);
      arm('stone',x*.86,hubY,z*.86,.23,.33,.37);
    }else{
      const low=hubY,length=Math.max(.12,1.08-low);
      fix('stone',0,low+length*.5,0,.11,length,.11);
      fix(RIG_BASE,0,1.01,0,.19,.22,.19);
    }
    const steer=v.frontWheels?.has(b)?v.wheelSteer??0:0;
    const [a,f]=basis(core+steer),s=Math.sin(b.spin??0),c=Math.cos(b.spin??0);
    const spinY=up.map((n,i)=>n*c+f[i]*s),spinZ=f.map((n,i)=>n*c-up[i]*s);
    emit(RIG_TIRE_MESH,b,x,hubY,z,scale(a,wheelWidths[size]),scale(spinY,radius),scale(spinZ,radius));
  }
}
export function brakeVehicle(v){
  v.speed=0;v.vx=v.vy=v.vz=v.yawVelocity=v.groundVx=v.groundVz=0;v.wallImpact=null;v.wheelSteer=0;v.roadSpeed=0;
}
const signedAngle=n=>Math.atan2(Math.sin(n),Math.cos(n));
const subPitch=n=>Math.max(-MAX_SUB_PITCH,Math.min(MAX_SUB_PITCH,n));
// Proportional angular speed, bounded at large deflections. Clamp the
// per-step motion to the remaining error so the nose settles without overshoot.
function followAim(error,dt,response,limit){
  const speed=Math.min(limit,Math.abs(error)*response);
  return Math.sign(error)*Math.min(Math.abs(error),speed*dt)/dt;
}
// A translation lock must not bypass the hull's steering response.
function poweredYawRate(v,dt,handling,power,turn,aim){
  if(aim&&power){
    const heading=(v.yaw??0)+rigFacing(v.core)*Math.PI/2;
    return followAim(signedAngle(aim.yaw-heading),dt,3.8*handling.steer,2.05*handling.steer);
  }
  const angular=Math.exp(-5.8*handling.response*dt);
  return (v.yawVelocity??0)*angular+(power?1.55*handling.steer*turn:0)*(1-angular);
}
export function heldVehicleYawRate(v,dt,{turn=0,aim=null,wetPropellers=0}={}){
  if(!(dt>0))return v.yawVelocity??0;
  const power=v.marine?wetPropellers:v.rotors.length;
  if(v.marine||power){
    const h=v.marine?vehicleHandling(v.mass,power,true):v.handling??airshipHandling(v.mass??11,power);
    return poweredYawRate(v,dt,h,power,turn,v.marine?aim:null);
  }
  // Wheeled rigs usually need forward motion to steer. During the warp
  // hold retain slow pivot control for the pilot without moving the hull.
  const h=v.handling??vehicleHandling(v.mass??14,v.wheels.length,false);
  const drag=Math.exp(-5.8*h.response*dt);
  return (v.yawVelocity??0)*drag+.60*h.steer*turn*(1-drag);
}
export function driveAirship(v,dt,thrust,blocked,onMove){
  if(!dt)return null;
  const {forward,strafe,lift,turn}=thrust;
  const power=v.marine?(thrust.wetPropellers??0):v.rotors.length;
  const falling=v.marine&&!power;
  if(v.marine&&power&&v.marineFalling)v.vy=Math.max(-1.8,v.vy??0);
  v.marineFalling=falling;
  const base=v.marine?vehicleHandling(v.mass,power,true):v.handling??airshipHandling(v.mass??11,power);
  const h=thrust.driver;
  const handling=h?{...base,steer:base.steer*h.steer}:base;
  const limit=power?(v.marine?rotorSpeed(power)*handling.speed*.76*3:handling.cruise??rotorSpeed(power)*handling.speed):0;
  const response=handling.response;
  const activeThrust=Math.abs(strafe)+Math.abs(forward)>.01;
  const drag=Math.exp(-1.95*response*(activeThrust?h?.accel??1:h?.brake??1)*dt),blend=1-drag;
  const core=rigFacing(v.core)*Math.PI/2,heading=(v.yaw??0)+core,pitch=v.marine?subPitch(v.divePitch??0):0;
  const aim=v.marine&&power&&thrust.aim;
  let pitchVelocity=0;
  const [x,z]=rotateVehicleXZ(strafe,-forward*Math.cos(pitch),heading);
  const norm=Math.max(1,Math.hypot(strafe,forward));
  v.vx=(v.vx??0)*drag+limit*x/norm*blend;
  v.vz=(v.vz??0)*drag+limit*z/norm*blend;
  const airDrag=Math.exp(-2.8*response*(activeThrust||Math.abs(lift)>.01?h?.accel??1:h?.brake??1)*dt);
  v.vy=falling?Math.max(-16,(v.vy??0)-14*dt):(v.vy??0)*airDrag+((power?(v.marine?1.6*handling.speed:handling.lift??2.6*handling.speed)*lift+limit*forward*Math.sin(pitch)/norm:0)-(thrust.sinking??0))*(1-airDrag);
  v.yawVelocity=poweredYawRate(v,dt,handling,power,turn,aim);
  if(aim){
    const pitchError=subPitch(aim.pitch)-pitch;
    pitchVelocity=followAim(pitchError,dt,3.2*handling.steer,1.60*handling.steer);
  }
  for(const [axis,input] of [['vx',x],['vy',lift+forward*Math.sin(pitch)-(thrust.sinking??0)],['vz',z],['yawVelocity',aim?1:turn]])
    if(!(falling&&axis==="vy")&&Math.abs(input)<1e-6&&Math.abs(v[axis])<.010)v[axis]=0;
  const distance=Math.hypot(v.vx,v.vy,v.vz),reach=v.turnRadius??1;
  if(!distance&&!v.yawVelocity&&!pitchVelocity){v.speed=0;return null;}
  const pitchReach=v.marine?Math.hypot(reach,Math.max(Math.abs(v.extent?.[1]??0),Math.abs(v.extent?.[4]??0))):0;
  const count=Math.max(1,Math.ceil((distance+Math.abs(v.yawVelocity)*reach+Math.abs(pitchVelocity)*pitchReach)*dt/.085));
  const sub=dt/count;let failed=false,progress=false;
  const move=next=>{
    if(blocked(next))return false;
    onMove(v,next);
    Object.assign(v,{x:next.x,y:next.y,z:next.z,yaw:next.yaw});
    if(v.marine)v.divePitch=next.divePitch;
    progress=true;return true;
  };
  for(let i=0;i<count;i++){
    const dx=v.vx*sub,dy=v.vy*sub,dz=v.vz*sub,da=v.yawVelocity*sub;
    const dp=pitchVelocity*sub;
    if(!dx&&!dy&&!dz&&!da&&!dp)break;
    const next={...v,x:v.x+dx,y:v.y+dy,z:v.z+dz,yaw:(v.yaw??0)+da,divePitch:subPitch((v.divePitch??0)+dp)};
    if(move(next))continue;
    // Cancel only blocked axes. Tangential thrust and inertia survive touching a wall.
    const order=Math.abs(dx)>=Math.abs(dz)?[['x','vx',dx],['z','vz',dz]]:[['z','vz',dz],['x','vx',dx]];
    order.unshift(['y','vy',dy]);order.push(['yaw','yawVelocity',da]);
    for(const [axis,velocity,delta] of order){
      if(delta&&!move({...v,[axis]:(v[axis]??0)+delta})){v[velocity]=0;failed=true;}
    }
    if(dp&&!move({...v,divePitch:subPitch((v.divePitch??0)+dp)})){pitchVelocity=0;failed=true;}
  }
  if(Math.abs(v.yaw)>Math.PI*2)v.yaw%=Math.PI*2;
  v.speed=Math.hypot(v.vx,v.vy,v.vz);
  return failed&&!progress?(lift>0?'overhead':turn&&!forward&&!strafe?'turn-blocked':'air-obstacle'):null;
}
// Keep tangential momentum; only reverse the velocity into the wall.
export function groundWallResponse(vx,vz,normal){
  if(!normal||Math.abs(normal[1])>.65)return null;
  const size=Math.hypot(normal[0],normal[2]);if(size<.01)return null;
  const x=normal[0]/size,z=normal[2]/size,speed=Math.hypot(vx,vz),into=-(vx*x+vz*z);
  if(into<=.001)return null;
  const angle=into/speed;
  const bounce=into>=1.15?into*(.07+.27*angle**3):0;
  const grip=1-Math.min(.24,.045+into*.028);
  return {vx:(vx+into*x)*grip+bounce*x,vz:(vz+into*z)*grip+bounce*z,x,z,bounce};
}
export function driveVehicle(v,dt,{forward=0,turn=0,waterGrip=0,driver=null},terrain,blocked,onMove,onImpact=()=>0){
  const throttle=Math.abs(forward),heading=(v.yaw??0)+rigFacing(v.core)*Math.PI/2;
  const input=rotateVehicleXZ(0,-Math.max(-.49,Math.min(1,forward)),heading);
  const steering=Math.max(-1,Math.min(1,turn))*.58*(driver?.steer??1)/(1+Math.max(0,(v.speed??0)-4)*.12);
  v.wheelSteer=(v.wheelSteer??0)+(steering-(v.wheelSteer??0))*(1-Math.exp(-12*dt));
  const stop=reason=>{v.speed=v.groundVx=v.groundVz=0;return reason;};
  const handling=v.handling??vehicleHandling(14,v.wheels.length,false);
  const max=Math.min(14,8.4+(v.wheels.length-3)*.75)*handling.speed*(1-.58*waterGrip);
  {
    const gain=1-Math.exp(-(throttle>.01?7.0*(driver?.accel??1):7.2*(driver?.brake??1))*handling.response*dt);
    let x=input[0]*max,z=input[1]*max;
    const wall=v.wallImpact;
    if(wall&&(wall.time-=dt)>0){
      const inward=Math.min(0,x*wall.x+z*wall.z);
      x-=inward*wall.x;z-=inward*wall.z;
    }else v.wallImpact=null;
    if(v.groundFall){x=0;z=0;}
    const blend=v.groundFall?1-Math.exp(-(.16+2.6*waterGrip)*dt):gain;
    v.groundVx=(v.groundVx??0)*(1-blend)+x*blend;
    v.groundVz=(v.groundVz??0)*(1-blend)+z*blend;
    v.speed=Math.hypot(v.groundVx,v.groundVz);
    if(v.speed<.015&&!throttle)v.speed=v.groundVx=v.groundVz=0;
  }
  const pieces=Math.max(1,Math.ceil((v.speed*(1+(v.turnRadius??1)*.4)+Math.abs(v.groundVy??0))*dt/.09)),sub=dt/pieces;
  const accept=next=>{
    if(v.x!==next.x||v.z!==next.z||v.yaw!==next.yaw){
      const q=rigFacing(v.core)*Math.PI/2;
      for(const w of v.wheels){
        const [x,,z]=vehicleOrigin(v,...wheelHub(w,.5));
        const [X,,Z]=vehicleOrigin(next,...wheelHub(w,.5));
        const [fx,fz]=rotateVehicleXZ(0,1,next.yaw+q+(v.frontWheels.has(w)?v.wheelSteer??0:0));
        w.spin=((w.spin??0)+((X-x)*fx+(Z-z)*fz)/WHEEL_RADII[wheelConfig(w.id).size])%(Math.PI*2);
      }
    }
    onMove(v,next);Object.assign(v,{x:next.x,y:next.y,z:next.z,yaw:next.yaw,pitch:next.pitch,roll:next.roll});
  };
  // Keep wheel support separate from temporary chassis clearance. A bump under
  // the center of a wide vehicle should not become a ladder up a two-block wall.
  const wheelSamples=(next,previousFloor)=>{
    const samples=[],contacts=[];
    for(const w of v.wheels){
      const [X,y,Z]=vehicleOrigin(next,...wheelHub(w));
      const floor=terrain(X,y-Math.max(0,v.y-previousFloor),Z,.499);
      if(floor!=null){samples.push([X,Z,floor-(y-vehicleY(next,X,Z))]);contacts.push([w,floor]);}
    }
    return {tilt:wheelPlane(samples),contacts};
  };
  const ground=(dx,dz,contact={},yaw=v.yaw)=>{
    const next={...v,x:v.x+dx,z:v.z+dz,yaw},previousFloor=v.wheelFloor??v.y;
    const {tilt,contacts}=wheelSamples(next,previousFloor);
    if(!tilt){
      if(blocked(next,contact))return 'obstacle';
      accept(next);v.groundFall=true;return null;
    }
    const t=1-Math.exp(-8*sub);
    next.pitch+=(tilt.pitch-next.pitch)*t;next.roll+=(tilt.roll-next.roll)*t;
    const floor=Math.max(...contacts.map(([w,y])=>y-(vehicleBox(next,w)[1]-next.y)));
    const limit=floor+1.06;
    next.y=Math.max(floor-.12,v.y+(floor-v.y)*(1-Math.exp(-10*sub)));
    if(floor>previousFloor+1.6){
      const level={...v,x:next.x,z:next.z,yaw};
      if(blocked(level,contact))return contact.normal?'obstacle':'step';
      accept(level);return null;
    }
    if(floor<previousFloor-1.6){
      const edge={...v,x:next.x,z:next.z,yaw:next.yaw};
      if(blocked(edge,contact))return 'obstacle';
      accept(edge);v.groundFall=true;return null;
    }
    const nearWall={hardOnly:true,sidePad:.045};
    const flatMove={...v,x:next.x,z:next.z,yaw};
    if((next.y>v.y+.004||Math.abs(next.pitch-v.pitch)+Math.abs(next.roll-v.roll)>.003)&&blocked(flatMove,nearWall)){
      // Keep the old height and tilt when squeezing past a trunk/vertical face.
      // Terrain on the other side can still be a genuine step once we're clear.
      if(blocked(flatMove,contact)){contact.normal??=nearWall.normal;return 'obstacle';}
      accept(flatMove);return null;
    }
    const hard={hardOnly:true};
    if(blocked(next,contact)){
      // One tire on a ridge can pitch the chassis into an obstacle although
      // the original pose can keep moving. Check that pose before trying lift.
      if((dx||dz||yaw!==v.yaw)&&!blocked(flatMove)){
        accept(flatMove);return null;
      }
      // Never try to jack the chassis over a tree or stacked wall.
      if(blocked(next,hard)||blocked(flatMove,nearWall)){contact.normal=hard.normal??nearWall.normal;if(hard.block)contact.block=hard.block;return 'obstacle';}
      // Try the smallest bounded lift that clears the bump, including the rider.
      const y=next.y;let clear=false,bad=y;
      for(const rise of [.10,.23,.40,.62,.83,1.06]){
        if(y+rise>limit+EPS)break;
        next.y=y+rise;
        if(!blocked(next)){clear=true;break;}
        bad=next.y;
      }
      if(!clear&&limit>bad+EPS){next.y=limit;clear=!blocked(next);}
      if(!clear)return 'obstacle';
      let good=next.y;
      for(let i=0;i<6;i++){
        next.y=(bad+good)*.5;
        if(blocked(next))bad=next.y;else good=next.y;
      }
      next.y=good;
      // A real abrupt ledge consumes speed rather than launching the chassis.
      const lift=good-y;
      if(lift>.27){const damp=Math.max(.76,1-lift*.16);v.groundVx*=damp;v.groundVz*=damp;}
    }
    accept(next);v.wheelFloor=floor;return null;
  };
  const settledContacts=(pose)=>{
    const {contacts}=wheelSamples(pose,pose.y);
    return contacts.filter(([w,floor])=>Math.abs(floor-vehicleBox(pose,w)[1])<.065);
  };
  const tipFromSupport=()=>{
    const supports=settledContacts(v);
    if(!supports.length||wheelPlane(supports.map(([w])=>[w.x,w.z,0])))return false;
    const centers=w=>vehicleOrigin(v,w.x+.5,w.y,w.z+.5);
    const mid=(wheels)=>wheels.reduce(([x,z],w)=>{const [a,,b]=centers(w);return [x+a/wheels.length,z+b/wheels.length];},[0,0]);
    const [x,z]=mid(v.wheels),[sx,sz]=mid(supports.map(([w])=>w));
    const length=Math.hypot(sx-x,sz-z);
    if(length<.20)return false; // A balanced axle does not pick a random direction.
    const cap=n=>Math.max(-.50,Math.min(.50,n)),strength=Math.min(1,length)*sub*1.65;
    const next={...v,pitch:cap(v.pitch+(sx-x)/length*strength),roll:cap(v.roll+(sz-z)/length*strength)};
    const pivot=Math.max(...supports.map(([w])=>vehicleBox(v,w)[1]-vehicleBox(next,w)[1]));
    next.y+=pivot;
    // Avoid lifting the center of mass or introducing a new collision.
    if(pivot<-.00005&&!blocked(next)){accept(next);return true;}
    if(pivot<-.00005){
      const move=Math.min(.045,sub*1.8);
      const offset={...next,x:next.x-(sx-x)/length*move,z:next.z-(sz-z)/length*move};
      if(!blocked(offset)){accept(offset);return true;}
    }
    // A steep edge can make rocking around the tire impossible; let the
    // unsupported side creep outwards if the entire chassis has clearance.
    for(const scale of [1,.45]){
      const slip={...v,x:v.x-(sx-x)/length*sub*.75*scale,z:v.z-(sz-z)/length*sub*.75*scale};
      if(!blocked(slip)){accept(slip);return true;}
    }
    return false;
  };
  const fall=(dx,dz)=>{
    // A free chassis retains horizontal momentum without gaining speed from W/S.
    // Sweep downward in small steps; the same hull and rider collision stops it.
    if(dx||dz){
      const next={...v,x:v.x+dx,z:v.z+dz};
      if(!blocked(next))accept(next);
      else{
        if(dx){const side={...v,x:v.x+dx};if(!blocked(side))accept(side);else v.groundVx=0;}
        if(dz){const side={...v,z:v.z+dz};if(!blocked(side))accept(side);else v.groundVz=0;}
      }
    }
    v.groundVy=Math.max(-22+16*waterGrip,(v.groundVy??0)-17.5*sub);
    const low=v.y+v.groundVy*sub, next={...v,y:low};
    // Do not let a tilt correction pull a wheel or the roof through a surface.
    const damp=Math.exp(-2.3*sub);
    const eased={...next,pitch:v.pitch*damp,roll:v.roll*damp};
    if((v.pitch||v.roll)&&!blocked(eased)){accept(eased);return;}
    const landed={};
    if(!blocked(next,landed)){accept(next);return;}
    if(landed.person)onImpact(landed,Math.max(0,-v.groundVy));
    let good=v.y,bad=low;
    for(let i=0;i<10;i++){
      const y=(good+bad)*.5;
      if(blocked({...v,y}))bad=y;else good=y;
    }
    if(good<v.y)accept({...v,y:good});
    if(v.groundVy>-1.25&&tipFromSupport()){v.groundVy=0;return;}
    // A rear wheel brushing the ledge is not a full landing impact.
    if(v.groundVy<-1.25){v.groundVx*=.62;v.groundVz*=.62;}
    v.groundVy=0;v.groundFall=false;v.wheelFloor=v.y;
  };
  for(let i=0;i<pieces;i++){
    {
      const dx=v.groundVx*sub,dz=v.groundVz*sub;
      if(v.groundFall){fall(dx,dz);continue;}
      if(!dx&&!dz){
        const supports=settledContacts(v);
        if(wheelPlane(supports.map(([w])=>[w.x,w.z,0])))break;
        v.groundFall=true;fall(0,0);continue;
      }
      const a=(v.yaw??0)+rigFacing(v.core)*Math.PI/2,[fx,fz]=rotateVehicleXZ(0,-1,a);
      const longitudinal=v.groundVx*fx+v.groundVz*fz;
      const da=Math.max(-1.45,Math.min(1.45,longitudinal*Math.tan(v.wheelSteer)*handling.steer/v.wheelBase))*sub;
      const [sx,sz]=rotateVehicleXZ(dx,dz,da*.5);
      const contact={motion:[sx,sz]},reason=ground(sx,sz,contact,(v.yaw+da)%(Math.PI*2));
      if(!reason){
        if(v.groundFall)fall(0,0);
        else if(da)[v.groundVx,v.groundVz]=rotateVehicleXZ(v.groundVx,v.groundVz,da);
        continue;
      }
      if(da){
        // Near a bank or wall, keep the turn that fits instead of losing
        // steering altogether when the full yaw step touches a voxel.
        let turned=false;
        for(const scale of [.65,.30]){
          const angle=da*scale,[x,z]=rotateVehicleXZ(dx*scale,dz*scale,angle*.5);
          if(!ground(x,z,{},(v.yaw+angle)%(Math.PI*2))){
            if(!v.groundFall)[v.groundVx,v.groundVz]=rotateVehicleXZ(v.groundVx,v.groundVz,angle);
            turned=true;break;
          }
        }
        if(turned||!ground(dx,dz))continue;
      }
      if(reason==='obstacle'){
        const keep=onImpact(contact,Math.hypot(v.groundVx,v.groundVz));
        if(keep>0){
          v.groundVx*=keep;v.groundVz*=keep;
          // The next substep rechecks the now-open cell and any remaining trunk.
          v.speed=Math.hypot(v.groundVx,v.groundVz);continue;
        }
      }
      const impact=reason==='obstacle'&&groundWallResponse(v.groundVx,v.groundVz,contact.normal);
      if(impact){
        v.groundVx=impact.vx;v.groundVz=impact.vz;
        if(impact.bounce>.1)v.wallImpact={x:impact.x,z:impact.z,time:.19};
        v.speed=Math.hypot(impact.vx,impact.vz);
        if(v.speed>.015){
          const blockedAgain=ground(impact.vx*sub,impact.vz*sub);
          if(!blockedAgain)continue;
          // A second obstacle (an inside corner, for example) can block the slide.
          if(!impact.vx||ground(impact.vx*sub,0))v.groundVx=0;
          if(!impact.vz||ground(0,impact.vz*sub))v.groundVz=0;
          v.speed=Math.hypot(v.groundVx,v.groundVz);
          if(v.speed>.015)continue;
        }
        return stop(reason);
      }
      if(!dx||ground(dx,0))v.groundVx=0;
      if(!dz||ground(0,dz))v.groundVz=0;
      if(!v.groundVx&&!v.groundVz)return stop(reason);
      v.speed=Math.hypot(v.groundVx,v.groundVz);continue;
    }
  }
  v.speed=Math.hypot(v.groundVx,v.groundVz);
  return null;
}
