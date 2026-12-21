// Land anomalies only. The field owns clocks, HP, world queries and damage rules.
// Timers count DOWN; previewTime counts UP in seconds, independently of mob age.
const SKULL='skull-skitter', FRAME='missing-frame';
const WARN=.65, ECHO=.52, STRIKE=.38;
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const fit=(m,c,x,y,z)=>c.fits(x,y,z,m.r,m.h);
const floor=(m,c,x,y,z)=>c.support(x,y,z,m.r);
const onGround=(m,c)=>floor(m,c,m.x,m.y,m.z);
const view=(m,c,q=m)=>c.sight(q.x,q.y+m.h*.68,q.z,c.player.x,c.player.y+(c.player.eyeHeight??1.62)*.8,c.player.z);
const face=(m,q)=>{if(dist(m,q)>1e-5)m.yaw=Math.atan2(q.x-m.x,m.z-q.z);};
function enter(m,state,duration=0){
  m.state=state;m.timer=duration;
}
function recover(m,time){
  m.aim=null;m.echo=null;m.jump=null;
  enter(m,'recover',time);
}
function pose(m){
  let clip='idle',time=m.age;
  if(m.flash>0){clip='hurt';time=clamp(.2-m.flash,0,.19);}
  else if(m.state==='warn'){clip='attack';time=.59*clamp(1-m.timer/WARN,0,1);}
  else if(m.state==='pounce'){clip='attack';time=.59;}
  else if(m.state==='strike'){clip='attack';time=clamp(STRIKE-m.timer,0,.379);}
  else if(m.state==='chase'){clip='walk';time=m.stride??0;}
  m.previewState=clip;m.previewTime=time;
}

// Test the whole hull, not just a visibility ray. The largest leap is <8 blocks;
// checking a swept segment prevents both tunneling and cutting corners.
function corridor(m,c,x,y,z){
  const dx=x-m.x,dy=y-m.y,dz=z-m.z;
  const n=Math.ceil(Math.hypot(dx,dy,dz)/.16);
  for(let i=1;i<=n;i++){
    const t=i/n;
    if(!fit(m,c,m.x+dx*t,m.y+dy*t,m.z+dz*t))return false;
  }
  return true;
}
function findPerch(m,c){
  m.clinging=false;
  if(!c.ceiling||!fit(m,c,m.x,m.y,m.z))return;
  // Accept a mob already placed under a ledge; otherwise only search the
  // directly accessible voxel column above the spawn, once, never mid-chase.
  const first=Math.ceil(m.y+m.h),grounded=onGround(m,c);
  for(const y of [m.y,first-m.h-.001,first+1-m.h-.001,first+2-m.h-.001,first+3-m.h-.001]){
    if(y<m.y||(grounded&&y-m.y<.2))continue;
    if(!corridor(m,c,m.x,y,m.z))break;
    if(c.ceiling(m.x,y,m.z,m.r,m.h)&&!floor(m,c,m.x,y,m.z)){
      m.y=y;m.clinging=true;enter(m,'cling');return;
    }
  }
}
function fall(m,c,dt){
  m.clinging=false;m.aim=null;m.jump=null;m.echo=null;
  enter(m,'fall');m.vy=Math.max(-14,(m.vy??0)-23*dt);
  const n=Math.max(1,Math.ceil(-m.vy*dt/.1));
  for(let i=0;i<n;i++){
    const step=m.y+m.vy*dt/n,level=Math.floor(m.y);
    if(step<=level&&fit(m,c,m.x,level,m.z)&&floor(m,c,m.x,level,m.z)){
      m.y=level;break;
    }
    if(!fit(m,c,m.x,step,m.z)){
      // A slab/table may not terminate on a whole voxel. Stop on its top,
      // not at the previous air sample outside the support probe.
      let lo=step,hi=m.y;
      for(let j=0;j<7;j++){
        const mid=(lo+hi)/2;
        if(fit(m,c,m.x,mid,m.z))hi=mid;else lo=mid;
      }
      m.y=hi;break;
    }
    m.y=step;
    if(onGround(m,c))break;
  }
  if(onGround(m,c)){m.vy=0;recover(m,.3);c.cue(m,'land');}
}
function walk(m,c,dt,d,speed){
  const p=c.player,gain=Math.min(speed*dt,Math.max(0,d-.88))/(d||1);
  const dx=(p.x-m.x)*gain,dz=(p.z-m.z)*gain;
  for(const [sx,sz] of [[dx,dz],[dx,0],[0,dz]]){
    if(Math.abs(sx)+Math.abs(sz)<1e-6)continue;
    const x=m.x+sx,z=m.z+sz;
    if(!floor(m,c,x,m.y,z)||!fit(m,c,x,m.y,z))continue;
    m.x=x;m.z=z;m.stride=(m.stride??0)+Math.hypot(sx,sz)*.62;
    enter(m,'chase');return;
  }
  enter(m,'idle');
}

// Predict once when the skull crouches. There is no steering after the cue,
// so dodging across the committed line works even on the final wind-up frame.
function aimSkull(m,c){
  const p=c.player,lead=Math.min(.24,1/(Math.hypot(m.vx,m.vz)||1));
  const x=p.x+m.vx*lead,z=p.z+m.vz*lead;
  m.aim={x,y:p.y,z};face(m,m.aim);
  enter(m,'warn',WARN);c.cue(m,'warn');
}
function launch(m,c){
  const distance=dist(m,m.aim),duration=clamp(.23+distance*.052,.28,.56);
  m.jump={x:m.x,y:m.y,z:m.z,duration,arc:m.clinging?0:Math.min(.68,.19*distance),hit:false};
  m.clinging=false;m.cooldown=2.25;
  enter(m,'pounce',duration);c.cue(m,'pounce');
}
function fly(m,c){
  const from=m.jump,to=m.aim,p=c.player,t=clamp(1-m.timer/from.duration,0,1);
  // Contact absorbs forward motion, but not the descent. Don't finish the
  // leap inside a stationary player's body and hide the next wind-up.
  const x=from.hit?m.x:from.x+(to.x-from.x)*t;
  const z=from.hit?m.z:from.z+(to.z-from.z)*t;
  const y=from.y+(to.y-from.y)*(from.y>to.y+1?t*t:t)+4*from.arc*t*(1-t);
  if(!corridor(m,c,x,y,z)){recover(m,.55);return;}
  m.x=x;m.y=y;m.z=z;
  if(!from.hit&&dist(m,p)<=.83&&m.y<p.y+1.58&&m.y+m.h>p.y+.08&&view(m,c)){
    from.hit=true;c.hit(m,1);
  }
  if(!m.timer){recover(m,.68);if(onGround(m,c))c.cue(m,'land');}
}

// The echo is the actual landing point, not a fake afterimage. Recheck it on
// transfer; if the player occupies it or builds a wall, do not choose a new one.
function validEcho(m,c,q){
  const d=dist(q,c.player);
  return d>1.02&&d<4.25&&Math.abs(q.y-c.player.y)<1.1&&
    floor(m,c,q.x,q.y,q.z)&&fit(m,c,q.x,q.y,q.z)&&view(m,c,q)&&
    c.sight(m.x,m.y+m.h*.68,m.z,q.x,q.y+m.h*.68,q.z)&&
    corridor(m,c,q.x,q.y,q.z);
}
function flank(m,c,d){
  const p=c.player,ux=(m.x-p.x)/d,uz=(m.z-p.z)/d;
  const first=m.side??1;
  for(const side of [first,-first]){
    // Stay on the visible side of the target, not directly behind their back.
    const q={x:p.x+ux*.84-uz*1.65*side,y:m.y,z:p.z+uz*.84+ux*1.65*side,until:m.age+ECHO};
    if(!validEcho(m,c,q))continue;
    face(q,p);
    m.echo=q;m.side=-side;enter(m,'echo',ECHO);c.cue(m,'echo');return true;
  }
  m.cooldown=.8;return false;
}
function landFrame(m,c){
  const q=m.echo;
  if(q&&view(m,c)&&validEcho(m,c,q)){
    m.x=q.x;m.y=q.y;m.z=q.z;face(m,c.player);
    m.cooldown=5.2;recover(m,.52);c.cue(m,'blink');
  }else{m.cooldown=1.35;recover(m,.4);}
}
function swing(m,c,d){
  const p=c.player;
  const forward=Math.sin(m.yaw)*(p.x-m.x)-Math.cos(m.yaw)*(p.z-m.z);
  if(d<=1.48&&Math.abs(m.y-p.y)<1&&forward>=d*.57&&view(m,c))c.hit(m,1);
  m.melee=1.25;recover(m,.77);
}
function update(m,c,dt,skull){
  const p=c.player,d=dist(m,p);
  if(skull&&!m.perchChecked){
    m.perchChecked=true;findPerch(m,c);
  }
  if(m.clinging&&!c.ceiling?.(m.x,m.y,m.z,m.r,m.h)){
    m.clinging=false;m.cooldown=.9;recover(m,.4);
  }
  if(m.flash>0&&['warn','echo','strike','pounce'].includes(m.state)){
    m.cooldown=Math.max(.9,m.cooldown);recover(m,.32);
  }
  if(m.state==='pounce'){fly(m,c);return;}
  if(!m.clinging&&!onGround(m,c)){fall(m,c,dt);return;}
  if(m.state==='fall'){m.vy=0;recover(m,.3);}
  if(m.flash>0||m.state==='recover'&&m.timer>0)return;
  if(m.state==='warn'){
    if(!m.timer)launch(m,c);
    return;
  }
  if(m.state==='echo'){
    if(!m.timer)landFrame(m,c);
    return;
  }
  if(m.state==='strike'){
    if(!m.timer)swing(m,c,d);
    return;
  }
  if(d>15||Math.abs(m.y-p.y)>4.5||!view(m,c)){
    enter(m,m.clinging?'cling':'idle');return;
  }
  face(m,p);
  if(skull){
    if(!m.cooldown&&d<=4.8&&p.y-m.y<1.1){
      aimSkull(m,c);return;
    }
    if(m.clinging){enter(m,'cling');return;}
  }else if(Math.abs(m.y-p.y)<1){
    if(!m.melee&&d<=1.36){enter(m,'strike',STRIKE);c.cue(m,'strike');return;}
    if(!m.cooldown&&d>=2.7&&d<=7.75&&flank(m,c,d))return;
  }
  walk(m,c,dt,d,skull?2.6:1.9);
}

export function stepHostileAnomaly(m,dt,ctx){
  if((m.key!==SKULL&&m.key!==FRAME)||!(dt>0)||!Number.isFinite(dt)||m.deathTimer)return;
  dt=Math.min(dt,.05);
  const skull=m.key===SKULL,p=ctx.player;
  m.r??=skull ? .55 : .48;m.h??=skull ? .94 : 3;
  m.timer=Math.max(0,(m.timer??0)-dt);
  m.cooldown=Math.max(0,(m.cooldown??0)-dt);
  m.melee=Math.max(0,(m.melee??0)-dt);
  if(skull){
    const dx=p.x-(m.lastX??p.x),dz=p.z-(m.lastZ??p.z);
    const moving=Math.hypot(dx,dz)<dt*12;
    const blend=1-Math.exp(-12*dt);
    m.vx=moving?(m.vx??0)*(1-blend)+dx/dt*blend:0;
    m.vz=moving?(m.vz??0)*(1-blend)+dz/dt*blend:0;
    m.lastX=p.x;m.lastZ=p.z;
  }
  update(m,ctx,dt,skull);
  pose(m);
}
