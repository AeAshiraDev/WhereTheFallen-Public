// Stray Kite. Follow the resolved wake point, never the rider or helm.
// All positions are model centers. Age, world collision and despawn are field-owned.
const FLICK = 1.05, DEPART = 7, MAX_SPEED = 52;
const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
const angle = a => Math.atan2(Math.sin(a),Math.cos(a));

function avoid(m,clear,vx,vy,vz) {
  // At contact, the previous frame's normal velocity may have been clipped to
  // zero. In that case probe the intended course rather than freezing in place.
  if(Math.hypot(m.vx,m.vz)>.1) {vx=m.vx;vy=m.vy;vz=m.vz;}
  const speed=Math.hypot(vx,vz);
  if (speed<.1) return;
  const fx=vx/speed, fz=vz/speed;
  // Probe ahead only several times per second; movement itself is always swept.
  const reach=clamp(speed*.23,1,6);
  for(let i=1;i<=Math.ceil(reach);i++) {
    const d=Math.min(i,reach);
    if(clear(m.x+fx*d,m.y+vy*d/speed,m.z+fz*d)) continue;
    const side=m.side;
    // A ledge below a low roof needs a lateral route, not endless climbing.
    for(const [x,y,z] of [[0,1,0],[-fz*side,0,fx*side],[fz*side,0,-fx*side],[0,-1,0]]) {
      if(!clear(m.x+x*.5,m.y+y*.5,m.z+z*.5) ||
         !clear(m.x+x*1.25,m.y+y*1.25,m.z+z*1.25)) continue;
      m.dodge={x,y,z,left:.52};
      return;
    }
    return;
  }
}

function glide(m,dt,clear) {
  // Even at the speed ceiling no hull sample skips half a voxel.
  const steps=Math.max(1,Math.ceil(Math.hypot(m.vx,m.vy,m.vz)*dt/.45));
  for(let i=0;i<steps;i++) {
    const x=m.x+m.vx*dt/steps,y=m.y+m.vy*dt/steps,z=m.z+m.vz*dt/steps;
    if(clear(x,y,z)) {
      m.x=x;m.y=y;m.z=z;
      continue;
    }
    // Keep tangential motion when a hull or a new chunk enters the path.
    if(clear(m.x,y,m.z)) m.y=y; else m.vy=0;
    if(clear(x,m.y,m.z)) m.x=x; else m.vx=0;
    if(clear(m.x,m.y,z)) m.z=z; else m.vz=0;
    m.probe=0;
  }
}

export function stepStrayKite(m,dt,ctx) {
  if(!(dt>0)||!Number.isFinite(dt)||m.expired) return;
  const ship=ctx.airship, p=ctx.player;
  const clear=(x,y,z)=>ctx.airFits(x,y,z,m.r??1.4,m.h??1.25);
  // The craft can teleport onto us. Never tunnel out through a sealed hull.
  if(!clear(m.x,m.y,m.z)) { m.expired=true; return; }
  if(m.side==null) {
    m.side=Math.sin(m.x*6.3+m.z*2.8)<0?-1:1;
    m.vx=m.vy=m.vz=m.probe=m.timer=m.departing=0;
    m.nextFlick=0;
  }
  m.timer=Math.max(0,m.timer-dt);
  let vx,vy,vz;
  if(ship) {
    m.departing=0;
    // Lead by observed motion rather than speed alone. A stationary trailing
    // marker stays stable even when the ship changes heading at high throttle.
    const a=m.wake;
    let ux=0,uy=0,uz=0;
    if(a) {
      ux=(ship.x-a.x)/dt;uy=(ship.y-a.y)/dt;uz=(ship.z-a.z)/dt;
      if(Math.hypot(ux,uy,uz)>MAX_SPEED+10) ux=uy=uz=0;
    }
    m.wake={x:ship.x,y:ship.y,z:ship.z};
    const wave=Math.sin(.83*m.age)*1.18*m.side;
    const dx=ship.x+Math.cos(ship.yaw)*wave-m.x;
    const dz=ship.z+Math.sin(ship.yaw)*wave-m.z;
    const dy=ship.y+.52*Math.sin(1.32*m.age)-m.y;
    const distance=Math.hypot(dx,dy,dz);
    const gain=Math.min(2.15,18/Math.max(.01,distance));
    vx=ux+dx*gain; vy=uy+dy*gain; vz=uz+dz*gain;
    if(distance<4 && m.age>=m.nextFlick && !m.dodge) {
      m.timer=FLICK;
      m.nextFlick=m.age+15;
      ctx.cue(m,'flick');
    }
  } else {
    // Lose interest and peel away from the witness, even after a manual spawn.
    if(!m.departing) {
      const dx=m.x-p.x,dz=m.z-p.z;
      m.exitYaw=(Math.hypot(dx,dz)>.01?Math.atan2(dx,-dz):m.yaw)+m.side*.42;
      m.wake=null;
      m.timer=0;
    }
    m.departing+=dt;
    if(m.departing>=DEPART-1e-8) {m.expired=true;return;}
    vx=Math.sin(m.exitYaw)*7; vy=2.2; vz=-Math.cos(m.exitYaw)*7;
  }
  m.probe-=dt;
  if(!m.dodge && m.probe<=0) {
    avoid(m,clear,vx,vy,vz);
    m.probe=.11;
  }
  if(m.dodge) {
    const a=m.dodge, push=7+Math.min(7,Math.hypot(vx,vz)*.25);
    vx=vx*.3+a.x*push; vy=vy*.15+a.y*push; vz=vz*.3+a.z*push;
    a.left-=dt;
    if(a.left<=0) m.dodge=null;
  }
  const limit=Math.min(1,MAX_SPEED/Math.max(.001,Math.hypot(vx,vy,vz)));
  const ease=1-Math.exp(-dt*(m.dodge?9:5));
  m.vx+=(vx*limit-m.vx)*ease;
  m.vy+=(vy*limit-m.vy)*ease;
  m.vz+=(vz*limit-m.vz)*ease;
  glide(m,Math.min(dt,.1),clear);
  const speed=Math.hypot(m.vx,m.vz);
  const heading=speed>1.35?Math.atan2(m.vx,-m.vz):ship?.yaw??m.exitYaw;
  const turn=angle(heading-m.yaw)*(1-Math.exp(-4*dt));
  m.yaw+=clamp(turn,-2.6*dt,2.6*dt);
  m.state=!ship?'drift':m.timer>0?'flick':'fly';
  m.previewState=m.timer>0?'attack':speed>1?'walk':'idle';
  m.previewTime=m.timer>0?FLICK-m.timer:m.age;
}

