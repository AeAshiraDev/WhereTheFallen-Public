// A light-seeking cave pebble. World reads only: it never consumes a torch,
// digs, modifies a block, or attacks. The anomaly field owns age and lifetime.
const HEARTH=1.35, SPEED=1.48, SETTLE=.32;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

function stop(m,dt,ctx,state) {
  if(m.state==='creep'){
    // Just the eyelids move; even the small tell must not rotate or displace it.
    m.timer=SETTLE;
    if(m.age>=(m.peekNextCue??0)){
      m.peekNextCue=m.age+1.15;
      ctx.cue(m,'settle');
    }
  }else m.timer=Math.max(0,(m.timer??0)-dt);
  m.state=state;
  m.previewState=m.timer>0?'attack':'idle';
  m.previewTime=m.timer>0?SETTLE-m.timer:0;
}

function safeFloor(ctx,x,y,z,r,h) {
  if(!ctx.fits(x,y,z,r,h)||!ctx.support(x,y,z,r))return false;
  // The world support test counts even a sliver of floor. Check the four
  // corners of the foot cluster so it cannot creep out over a drop.
  const edge=.55*r;
  for(const sx of [-edge,edge])for(const sz of [-edge,edge])
    if(!ctx.support(x+sx,y,z+sz,.025))return false;
  return true;
}

export function stepPeekstone(m,dt,ctx){
  if(!Number.isFinite(dt)||dt<=0)return;
  if(!ctx.inCave(m))return stop(m,dt,ctx,'idle');
  if(ctx.watching(m))return stop(m,dt,ctx,'frozen');
  const lamp=ctx.findPeekLight(m);
  if(!lamp||![lamp.x,lamp.y,lamp.z].every(Number.isFinite))return stop(m,dt,ctx,'idle');

  const dx=lamp.x-m.x,dz=lamp.z-m.z,dist=Math.hypot(dx,dz);
  const r=m.r??.57,h=m.h??.83,y=m.y;
  // A solid luminous block must not occlude itself. Do not exempt anything
  // between the source's cell and the eyes, especially an unlit cave wall.
  if(!ctx.sight(m.x,y+h*.55,m.z,lamp.x,lamp.y,lamp.z,
    {x:Math.floor(lamp.x),y:Math.floor(lamp.y),z:Math.floor(lamp.z)}))
    return stop(m,dt,ctx,'idle');
  if(dist<=HEARTH+1e-5)return stop(m,dt,ctx,'settled');

  // No drop-down, stepping or teleport fallback. A frame hitch advances at
  // most 0.12 blocks and the entire footprint is rechecked before committing.
  const stride=Math.min(dt,.08)*SPEED,travel=Math.min(stride,dist-HEARTH);
  const x=m.x+dx*travel/dist,z=m.z+dz*travel/dist;
  const p=ctx.player;
  if(p.y<y+h&&p.y+(p.height??1.8)>y&&Math.hypot(x-p.x,z-p.z)<r+(p.radius??.25)+.18)
    return stop(m,dt,ctx,'frozen');
  if(!safeFloor(ctx,m.x,y,m.z,r,h)||!safeFloor(ctx,x,y,z,r,h))
    return stop(m,dt,ctx,'idle');
  const next={...m,x,z};
  if(!ctx.inCave(next))return stop(m,dt,ctx,'idle');
  if(ctx.watching(next))return stop(m,dt,ctx,'frozen');

  const angle=Math.atan2(dx,-dz)-(m.yaw??0),turn=Math.min(dt,.08)*4;
  m.yaw=(m.yaw??0)+clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-turn,turn);
  m.x=x;m.z=z;
  m.timer=0;m.previewTime=m.state==='creep'?m.previewTime+travel/SPEED:0;
  m.state='creep';m.previewState='walk';
  if(dist-travel<=HEARTH+1e-5)stop(m,0,ctx,'settled');
}
