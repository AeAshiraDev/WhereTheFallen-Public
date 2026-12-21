// Fictional Wildgrid combat stats; simulation is independent of render frequency.
export const GEAR_NAMES={wooden_sword:'Wooden Sword',shield:'Shield',bow:'Bow',crossbow:'Crossbow',arrow:'Arrow',trident:'Trident',mace:'Mace',spear:'Iron Spear'};
const lives=Object.assign(Object.create(null),{wooden_sword:59,shield:336,bow:384,crossbow:326,trident:250,mace:300,spear:250});
export const gearLife=id=>lives[id]??0;
export const launcher=id=>id==='bow'||id==='crossbow'||id==='trident';
export const meleeGear=id=>id==='mace'||id==='spear'||id==='trident';
export const chargeTime=id=>id==='crossbow'?1.05:id==='trident'?.48:.78;
export const minCharge=id=>id==='bow'?.18:chargeTime(id);
export const rangedAmmo=id=>id==='trident'?null:'arrow';
export function meleeStats(id,vertical=0,speed=0){
  return id==='mace'?5+Math.max(0,Math.min(9,(-vertical-3)*.65)):id==='spear'?5+Math.min(4,Math.max(0,speed-2)*.4):id==='trident'?7:0;
}
export const MELEE_GUARD_MS=300;
export const MELEE_GUARD_DOT=Math.cos(Math.PI/12); // 30-degree total arc (15 per side).
export const meleeGuardWeapon=id=>typeof id==='string'&&(id.endsWith('_sword')||meleeGear(id));
export function meleeGuardHit(actor,source,yaw,elapsed){
  return !!source&&elapsed>=0&&elapsed<MELEE_GUARD_MS&&facesSource(actor,source,yaw,MELEE_GUARD_DOT);
}
export function facesSource(actor,source,yaw,minDot=.28) {
  const x=source.x-actor.x,z=source.z-actor.z,len=Math.hypot(x,z);
  return len>.015&&(Math.sin(yaw)*x-Math.cos(yaw)*z)/len>=minDot-1e-12;
}
export function shotSpec(id,held) {
  if(!launcher(id)||!Number.isFinite(held)||held+.0001<minCharge(id))return null;
  const t=Math.min(1,Math.max(0,held/chargeTime(id)));
  return id==='bow'?{speed:11+22*t,power:2+6*t,gravity:13}:id==='crossbow'?{speed:37,power:9,gravity:11}:{speed:27,power:8,gravity:14};
}
export function rayProjectileBody(origin,dir,limit,actor,radius,height){
  const low=[actor.x-radius,actor.y,actor.z-radius],high=[actor.x+radius,actor.y+height,actor.z+radius];
  let near=0,far=limit;
  for(let i=0;i<3;i++){
    if(Math.abs(dir[i])<1e-9){if(origin[i]<low[i]||origin[i]>high[i])return null;continue;}
    let a=(low[i]-origin[i])/dir[i],b=(high[i]-origin[i])/dir[i];
    if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);
    if(near>far)return null;
  }
  return near;
}
export function makeProjectiles(trace,impact) {
  const shots=[],stuck=[];
  let serial=0;
  function fire(id,origin,dir,held,owner=null,hostile=false){
    const spec=shotSpec(id,held);
    if(!spec||shots.length>=24||origin.length!==3||dir.length!==3||![...origin,...dir].every(Number.isFinite))return false;
    const mag=Math.hypot(...dir);if(Math.abs(mag-1)>.04)return false;
    const unit=dir.map(v=>v/mag);
    shots.push({key:++serial,id,owner,hostile,p:origin.slice(),v:unit.map(v=>v*spec.speed),life:0,...spec});return true;
  }
  function step(dt){
    for(let i=stuck.length-1;i>=0;i--){
      stuck[i].age+=dt;
      if(stuck[i].age>=60-1e-9)stuck.splice(i,1);
    }
    let remaining=Math.max(0,Math.min(.12,dt));
    while(remaining>1e-6){
      const h=Math.min(remaining,1/60);remaining-=h;
      for(let i=shots.length-1;i>=0;i--){
        const s=shots[i];s.life+=h;
        if(s.life>(s.id==='trident'?2.8:15)){shots.splice(i,1);continue;}
        const delta=[s.v[0]*h,(s.v[1]-s.gravity*h*.5)*h,s.v[2]*h],d=Math.hypot(...delta);
        const dir=delta.map(x=>x/d),hit=trace(s.p,dir,d,s);
        if(hit){
          shots.splice(i,1);
          if(s.id!=='trident'&&!hit.player){
            const distance=Math.max(0,Math.min(d,hit.distance??hit.t??0)-.01);
            stuck.push({key:s.key,id:s.id,age:0,v:dir,p:s.p.map((x,j)=>x+dir[j]*distance)});
          }
          impact(s,hit);continue;
        }
        s.p=s.p.map((x,a)=>x+delta[a]);s.v[1]-=s.gravity*h;
      }
    }
  }
  return {shots,stuck,fire,step,clear:()=>{shots.length=0;stuck.length=0;}};
}

