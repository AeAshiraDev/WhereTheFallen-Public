import {vehicleOrigin,vehicleLocal} from '../world/assembled-vehicle.js?v=warphead1';

// Sample the pose actually accepted by collision, including a turn, pitch and roll.
export function supportPose(v){
  return {x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:v.pitch,roll:v.roll,
    divePitch:v.divePitch,core:v.core,marine:v.marine,assembled:v.assembled};
}
export function supportPointVelocity(before,after,feet,dt){
  if(!before||!after||!Number.isFinite(dt)||dt<=0||dt>.15)return [0,0,0];
  const d=[after.x-before.x,after.y-before.y,after.z-before.z];
  if(!d.every(Number.isFinite)||Math.hypot(...d)>64*dt+.12)return [0,0,0];
  if(after.assembled){
    const point=vehicleLocal(after,feet.x,feet.y,feet.z);
    const previous=vehicleOrigin(before,...point);
    d[0]=feet.x-previous[0];d[1]=feet.y-previous[1];d[2]=feet.z-previous[2];
  }
  const speed=Math.hypot(...d)/dt;
  return speed>1e-5&&Number.isFinite(speed)?d.map(n=>n/Math.max(dt,Math.hypot(...d)/80)):[0,0,0];
}

// A unit-mass controller: a velocity impulse is independent of movement input.
// Vertical impulses go through the existing swept gravity/jump solver.
export function applyPlayerImpulse(p,x,y,z){
  p.impulseX=(p.impulseX??0)+(Number.isFinite(x)?x:0);
  p.impulseZ=(p.impulseZ??0)+(Number.isFinite(z)?z:0);
  if(Number.isFinite(y)&&y!==0){
    p.velocityY=(p.velocityY??0)+y;
    if(y>0&&p.grounded){p.grounded=false;p.verticalTick=.05;}
  }
}
export function resetPlayerImpulse(p){p.impulseX=p.impulseZ=0;}
export function absorbPlayerImpulse(p){
  p.velocityX+=p.impulseX??0;
  p.velocityZ+=p.impulseZ??0;
  resetPlayerImpulse(p);
}
export function groundImpulseFriction(p,dt){
  const brake=Math.exp(-14*dt);
  p.impulseX=Math.abs(p.impulseX??0)>.02?p.impulseX*brake:0;
  p.impulseZ=Math.abs(p.impulseZ??0)>.02?p.impulseZ*brake:0;
}
