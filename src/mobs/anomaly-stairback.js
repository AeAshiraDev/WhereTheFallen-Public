// The shell has a single moving bone. These are the same pixel-aligned
// steps used by the generator, in local blocks, low (north) to high (south).
import {PLAYER_RADIUS,PLAYER_HEIGHT,SNEAK_HEIGHT} from '../player/jump-physics.js?v=step32';

const WARNING=.95, SETTLE=.55, LENGTH=3.6, WALK_SECONDS=2.4;
const TREADS=Array.from({length:4},(_,i)=>Object.freeze([-.75,0,-1.5+.75*i,.75,.5*(i+1),-.75+.75*i]));
Object.freeze(TREADS);
export function stairbackTreads(m){
  const h=m.stairLift||0;
  return h?TREADS.map(([x,y,z,X,Y,Z])=>[x,y+h,z,X,Y+h,Z]):TREADS;
}
function enter(m,state,timer=0){
  m.state=state;m.timer=timer;
}
function pose(m,phase){
  // The attack clip is exactly one second. Its shell bone keys are linear;
  // do not let the non-looping preview sampler wrap back to the first key.
  phase=Math.min(.99999,Math.max(0,phase));
  m.stairPhase=phase;
  m.stairLift=Math.min(.5,Math.max(0,(phase-.25)*.8));
  if(m.state==='dormant'){m.previewState='idle';m.previewTime=m.age||0;}
  else if(m.state==='walk'){m.previewState='walk';m.previewTime=WALK_SECONDS-m.timer;}
  else {m.previewState='attack';m.previewTime=phase;}
}

// Two square samples cover each tread. Enclose each rotated square in an
// axis-aligned box; floor probes also check the leading corners and center.
// Independent of the player controller, so the rider never blocks its ride.
function clear(m,c,x,z){
  const a=Math.cos(m.yaw),b=Math.sin(m.yaw);
  const r=.375*(Math.abs(a)+Math.abs(b));
  for(let i=0;i<4;i++){
    const u=-1.125+i*.75;
    for(const v of [-.375,.375]){
      if(!c.fits(x+a*v-b*u,m.y,z+b*v+a*u,r,1+.5*i))return false;
    }
  }
  for(const u of [-1.46,-.73,0,.73,1.46])for(const v of [-.71,0,.71]){
    if(!c.support(x+a*v-b*u,m.y,z+b*v+a*u,.035))return false;
  }
  const p=c.player;
  // Sweep to full extension on the first warning tick, even if the ceiling
  // is clear above the bare shell. Never push a standing rider into rock.
  const height=p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
  return c.fits(p.x+(x-m.x),p.y,p.z+(z-m.z),PLAYER_RADIUS,height+.5-(m.stairLift||0));
}
function finish(m,c,riding){
  if(m.state==='walk')c.cue(m,'land');
  if(riding)enter(m,'unload');
  else {
    m.foldFrom=m.stairPhase||0;
    enter(m,'settle',SETTLE);
  }
}
export function stepStairback(m,dt,c){
  if(!(dt>0)||!Number.isFinite(dt)||m.deathTimer)return;
  dt=Math.min(.05,dt);
  m.yaw??=0;
  if(!m.state||m.state==='idle')enter(m,'dormant');
  const riding=!!c.ridingStairTop?.(m);
  m.timer=Math.max(0,(m.timer||0)-dt);
  if(m.timer<1e-8)m.timer=0;
  if(m.state==='dormant'){
    pose(m,0);
    if(riding&&clear(m,c,m.x,m.z)){
      enter(m,'warning',WARNING);pose(m,0);c.cue(m,'warn');
    }
    return;
  }
  if(m.state==='settle'){
    if(!m.timer){enter(m,'dormant');pose(m,0);}
    else pose(m,m.foldFrom*m.timer/SETTLE);
    return;
  }
  if(m.state==='unload'){
    // Waiting on the top stair never triggers a second departure.
    if(!riding)finish(m,c,false);
    return;
  }
  if(!riding||!clear(m,c,m.x,m.z)){
    finish(m,c,riding);
    return;
  }
  if(m.state==='warning'){
    pose(m,1-m.timer/WARNING);
    if(!m.timer){
      m.stairX=m.x;m.stairZ=m.z;
      enter(m,'walk',WALK_SECONDS);pose(m,1);
    }
    return;
  }
  if(m.state==='walk'){
    // A shallow arc, no yaw change: dismounting never imparts rotation.
    const t=1-m.timer/WALK_SECONDS,along=LENGTH*t,side=.42*Math.sin(Math.PI*t);
    const a=Math.cos(m.yaw),b=Math.sin(m.yaw);
    const x=m.stairX+b*along+a*side,z=m.stairZ-a*along+b*side;
    if(!clear(m,c,x,z)){
      finish(m,c,true);return;
    }
    m.x=x;m.z=z;pose(m,1);
    if(!m.timer)finish(m,c,true);
  }
}

