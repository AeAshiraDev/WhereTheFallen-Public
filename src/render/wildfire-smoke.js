import {smokeProfile} from './smoke-material.js?v=1';
// Persistent, rising pixel soot clouds. Fixed pool, existing particle draw.
// Each puff retains its world-space birth pose and winds, even after the fire dies.
export const FIRE_SMOKE_LIMIT=80,FIRE_SMOKE_LOW_LIMIT=32,FURNACE_SMOKE_LIMIT=36,FURNACE_SMOKE_LOW_LIMIT=15;
export function makeWildfireSmoke(random=Math.random,furnace=false){
 const max=furnace?FURNACE_SMOKE_LIMIT:FIRE_SMOKE_LIMIT,lowMax=furnace?FURNACE_SMOKE_LOW_LIMIT:FIRE_SMOKE_LOW_LIMIT;
 const free=Array.from({length:max},()=>({x:0,y:0,z:0,uv:[0,0,-9,0],tint:[.08,.075,.07],age:0,life:1,size:.5,born:0,duration:12,ox:0,oy:0,oz:0,vx:0,vz:0,base:.5,phase:0,distance:0}));
 const live=[],points=[],emitters=new Map();let last=-Infinity;
 function clear(){
  for(const p of live)free.push(p);live.length=points.length=0;emitters.clear();last=-Infinity;return points;
 }
 function emit(a,time,low,windX,windZ,limit){
  if(live.length>=limit||!free.length)return;
  const p=free.pop(),r=random(),profile=smokeProfile(a.material,a.fuel);
  p.profile=profile;p.material=a.material??a.fuel??null;p.born=time;
  p.duration=((furnace?(low?3.5:4.5):(low?9:11))+random()*(furnace?1.7:3))*profile.life;
  const width=furnace?.18:.48;
  p.ox=a.x+(random()-.5)*width;p.oy=a.y+.03+random()*(furnace?.08:.2);p.oz=a.z+(random()-.5)*width;
  const drift=furnace?.80:1.43;
  p.vx=windX*drift;p.vz=windZ*drift;p.dx=p.dz=0;p.jx=(random()-.5)*.11;p.jz=(random()-.5)*.11;
  p.base=(furnace?.22:.45)+r*(furnace?.10:.24);p.phase=random()*6.283;p.uv[0]=profile.shape;p.uv[3]=random()*11;p.variation=.91+random()*.18;
  live.push(p);
 }
 function update(sources,time,eye=[0,0,0],low=false,windX=0,windZ=0){
  if(!Number.isFinite(time))return clear();
  if(time<last)clear();const dt=Number.isFinite(last)?Math.min(.25,time-last):0;last=time;
  const limit=low?lowMax:max,seen=new Set();points.length=0;
  // Age out old smoke before birthing new clusters, no allocation per particle.
  for(let i=live.length-1;i>=0;i--){
   const p=live[i];if(time-p.born>=p.duration){live[i]=live[live.length-1];live.pop();free.push(p);}
  }
  if(live.length>limit){live.sort((a,b)=>b.born-a.born);while(live.length>limit)free.push(live.pop());}
  let count=0;
  for(const a of sources){
   if(count++>=(furnace?(low?3:6):(low?3:5)))break;
   const key=a.plumeKey??(Math.floor(a.x/2)+','+Math.floor(a.z/2));
   if(seen.has(key))continue;seen.add(key);
   let e=emitters.get(key);if(!e){e={next:time};emitters.set(key,e);}
   if(time>=e.next){
    emit(a,time,low,windX,windZ,limit);
    // Avoid emission bursts after lag, or the same cluster jumping between voxels.
    e.next=time+(furnace?(low?1.15:.85):(low?1.0:.72))+random()*.20;
   }
  }
  for(const key of emitters.keys())if(!seen.has(key))emitters.delete(key);
  for(const p of live){
   const t=Math.max(0,time-p.born),u=t/p.duration;
   const drift=furnace?.80:1.43,spread=(furnace?.025:.046)*t;
   // Integrate the live weather vector, not the wind at birth. Existing puffs
   // turn gradually in gusts, without teleporting on a weather change.
   const step=Math.min(t,dt),follow=1-Math.exp(-step*2.2);
   p.vx+=(windX*drift-p.vx)*follow;p.vz+=(windZ*drift-p.vz)*follow;
   p.dx+=(p.vx+p.jx)*step;p.dz+=(p.vz+p.jz)*step;
   p.x=p.ox+p.dx+(Math.sin(p.phase+t*.55)-Math.sin(p.phase))*spread;
   p.z=p.oz+p.dz+(Math.cos(p.phase+t*.46)-Math.cos(p.phase))*spread;
   const profile=p.profile;
   p.y=p.oy+((furnace?.43:.69)*t+(furnace?.011:.017)*t*t)*profile.buoyancy;
   p.size=p.base+((furnace?.07:.13)*t+(furnace?.003:.005)*t*t)*profile.growth;
   p.uv[1]=u;
   const c=Math.min(.97,(profile.start+(profile.end-profile.start)*u)*p.variation);
   p.tint[0]=c;p.tint[1]=c*(1-profile.warm*.55);p.tint[2]=c*(1-profile.warm);
   const opacity=Math.min(1,t/(furnace?.40:.48))*Math.pow(Math.max(0,1-u),.88)*profile.opacity*.75;
   p.age=1-opacity/7; // same fade representation as the shared point buffer
   p.distance=(p.x-eye[0])**2+(p.y-eye[1])**2+(p.z-eye[2])**2;
   if(p.distance<38**2&&opacity>.005)points.push(p);
  }
  points.sort((a,b)=>b.distance-a.distance);
  return points;
 }
 return {update,clear,points,get count(){return live.length;}};
}
