// Java's jump advances along the current velocity before the 20 Hz gravity update.
const TICK = .05;
export const PLAYER_HEIGHT=1.8, SNEAK_HEIGHT=1.5, PLAYER_RADIUS=.17;
export const EYE_HEIGHT=1.62, SNEAK_EYE=1.27;
export function isSneaking(player,wantsSneak,collides){
  return wantsSneak&&(player.grounded||player.sneaking)
    || !!player.sneaking&&collides(player.x,player.y,player.z,PLAYER_HEIGHT)
      && !collides(player.x,player.y,player.z,SNEAK_HEIGHT);
}
// Only ground under the feet counts, not a nearby wall against the side of the body.
export function clipSneakEdge(dx,dz,supported){
  const shrink=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.05);
  while(dx&&!supported(dx,0))dx=shrink(dx);
  while(dz&&!supported(0,dz))dz=shrink(dz);
  while(dx&&dz&&!supported(dx,dz)){dx=shrink(dx);dz=shrink(dz);}
  return [dx,dz];
}
// Step up only when blocked horizontally, with solid support under the
// new feet and room for the entire body along the up-and-over route.
export function stepUpOne(p,dx,dz,collides){
  if(!p.grounded||p.sneaking||p.gliding||!(dx||dz))return false;
  const tx=p.x+dx,tz=p.z+dz,y=p.y;
  // Normal resting height is just above the floor; never climb two blocks.
  const raised=Math.floor(y+.06)+1.001;
  if(raised-y<.86||raised-y>1.035||!collides(tx,y,tz))return false;
  if(collides(p.x,raised,p.z)||collides(tx,raised,tz))return false;
  if(!collides(tx,raised-.065,tz,.065))return false;
  p.x=tx;p.z=tz;p.y=raised;p.velocityY=0;p.verticalTick=TICK;p.grounded=true;
  return true;
}
export function beginJump(player) {
  if (!player.grounded) return false;
  player.velocityY=8.4;
  player.jumpOrigin=player.y;
  player.verticalTick=TICK;
  player.grounded=false;
  return true;
}
export function stepVertical(player, dt, collides) {
  if (player.grounded) {
    if (collides(player.x,player.y-.004,player.z)) return;
    player.grounded=false;
    player.verticalTick=TICK;
    player.velocityY=-1.568;
  }
  let remaining=Math.max(0,dt);
  player.verticalTick=player.verticalTick>0?player.verticalTick:TICK;
  while (remaining>1e-8) {
    const step=Math.min(remaining,player.verticalTick,.35/Math.max(1,Math.abs(player.velocityY)));
    const next=player.y+player.velocityY*step;
    if (player.velocityY!==0 && collides(player.x,next,player.z)) {
      let free=player.y, blocked=next;
      for(let n=0;n<13;n++){
        const mid=(free+blocked)/2;
        if(collides(player.x,mid,player.z))blocked=mid;else free=mid;
      }
      player.y=free;
      if (player.velocityY<0) {
        player.grounded=true;player.velocityY=0;player.verticalTick=TICK;
        return;
      }
      player.velocityY=0;
    } else {
      player.y=next;
    }
    player.verticalTick-=step; remaining-=step;
    if(player.verticalTick<=1e-8){
      player.velocityY=(player.velocityY-1.6)*.98;
      player.verticalTick=TICK;
    }
  }
}
// Short, level jumps keep the Jumping track until landing so its Finish still
// plays on contact. Leaving a ledge or descending well below takeoff is Falling.
export function airborneMotion(player,groundMotion) {
  if(player.gliding)return 'glide';
  if(player.grounded||groundMotion!=='jump')return groundMotion;
  return Number.isFinite(player.jumpOrigin)&&player.y>=player.jumpOrigin-.15?'jump':'fall';
}

export function beginGlide(player,equipped) {
  if(!equipped||player.grounded||player.gliding||player.velocityY>=0)return false;
  player.gliding=true;player.glideTick=0;player.jumpOrigin=null;return true;
}

function glideVelocity(p,look) {
  const [x,y,z]=look, flat=Math.hypot(x,z), horizontal=Math.hypot(p.velocityX,p.velocityZ);
  const liftFactor=flat*flat;
  p.velocityY+=(-.08+.06*liftFactor)*20;
  if(flat>1e-5){
    if(p.velocityY<0){
      const lift=-p.velocityY*.1*liftFactor;
      p.velocityX+=x/flat*lift;p.velocityY+=lift;p.velocityZ+=z/flat*lift;
    }
    if(y>0){
      const climb=horizontal*y*.04;
      p.velocityX-=x/flat*climb;p.velocityY+=climb*3.2;p.velocityZ-=z/flat*climb;
    }
    p.velocityX+=(x/flat*horizontal-p.velocityX)*.1;
    p.velocityZ+=(z/flat*horizontal-p.velocityZ)*.1;
  }
  p.velocityX*=.99;p.velocityY*=.98;p.velocityZ*=.99;
}
export function stepGlide(player,dt,look,collides) {
  let left=dt;
  while(left>1e-8&&player.gliding){
    if(player.glideTick<=1e-8){glideVelocity(player,look);player.glideTick=TICK;}
    const step=Math.min(left,player.glideTick,.18/Math.max(1,Math.abs(player.velocityX),Math.abs(player.velocityY),Math.abs(player.velocityZ)));
    left-=step;player.glideTick-=step;
    const dy=player.velocityY*step, ny=player.y+dy;
    if(dy&&collides(player.x,ny,player.z)){
      let free=player.y,hit=ny;
      for(let n=0;n<13;n++){
        const mid=(free+hit)*.5;
        if(collides(player.x,mid,player.z))hit=mid;else free=mid;
      }
      player.y=free;player.grounded=dy<0;player.velocityY=0;
      player.gliding=false;player.verticalTick=TICK;break;
    }
    player.y=ny;
    const nx=player.x+player.velocityX*step,nz=player.z+player.velocityZ*step;
    if(!collides(nx,player.y,player.z))player.x=nx;
    else {player.velocityX=0;player.gliding=false;}
    if(!collides(player.x,player.y,nz))player.z=nz;
    else {player.velocityZ=0;player.gliding=false;}
    if(!player.gliding)player.verticalTick=TICK;
  }
}
