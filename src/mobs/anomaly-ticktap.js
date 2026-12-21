// Ticktap borrows a grounded player's rhythm. One pending beat, not a
// looping sound: stopping mid-stride leaves just one footfall behind.
const RANGE = 18, GAP = 3.25, MIN_BEAT = .2, MAX_BEAT = .64, TAP = .86;
const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
const wrap = n => Math.atan2(Math.sin(n),Math.cos(n));

function hush(a) {
  a.travel = 0;
  a.lastStep = a.due = null;
  a.tail = false;
}

function listen(m,a,ctx,speed,travel,phase) {
  const p = ctx.player, now = m.age, stride = p.sprinting ? 1.28 : 1.10;
  const moving = speed > .12 && p.moving !== false;
  let step = false;
  if (moving) {
    // A live player already has a footfall clock. Other controllers can
    // supply just positions; match the main game's distance-based cadence.
    if (Number.isFinite(phase) && Number.isFinite(p.gaitPhase)) {
      step = p.gaitPhase > phase && Math.floor(p.gaitPhase/Math.PI) > Math.floor(phase/Math.PI);
    } else {
      a.travel += travel;
      if (a.travel + 1e-8 >= stride) {
        step = true;
        a.travel = Math.max(0,a.travel - stride);
      }
    }
  } else {
    if (a.tail && now-a.lastStep < MAX_BEAT && a.due == null) a.due = now+a.beat;
    a.tail = false;
    a.travel = 0;
    a.lastStep = null;
  }

  // The next real step can advance a pending echo if the player sped up.
  // Never replay missed beats in a burst, even after a frame hitch.
  if (a.due != null && (now+1e-8 >= a.due || step) && now+1e-8 >= a.next) {
    a.due = null;
    a.next = now + MIN_BEAT;
    if (!moving || !m.timer) m.timer = TAP;
    ctx.cue(m,'mimic');
  }
  if (step) {
    const interval = a.lastStep == null ? stride / speed : now-a.lastStep;
    a.beat = clamp(interval,MIN_BEAT,MAX_BEAT);
    a.lastStep = now;
    a.tail = true;
    // Don't postpone an existing beat on a sprint faster than the audio cap.
    a.due ??= now + a.beat;
  }
  return moving;
}

function follow(m,ctx,dt,r,h,dx,dz,d) {
  if (d <= GAP) return false;
  // Same-level following only. No warping up ledges, chasing off cliffs or
  // walking through a solid just because the player is visible above it.
  const scale = Math.min(d-GAP, Math.min(4.5,(d-GAP)*1.4)*dt) / d;
  const x = m.x + dx*scale, z = m.z + dz*scale;
  const clear = (x,z) => ctx.fits(x,m.y,z,r,h) && ctx.support(x,m.y,z,r);
  if (clear(x,z)) { m.x=x; m.z=z; }
  else if (Math.abs(x-m.x) > 1e-6 && clear(x,m.z)) m.x=x;
  else if (Math.abs(z-m.z) > 1e-6 && clear(m.x,z)) m.z=z;
  else return false;
  return true;
}

export function stepTicktap(m,dt,ctx) {
  if (!(dt > 0) || !Number.isFinite(dt)) return;
  const p = ctx.player, r = m.r ?? .32, h = m.h ?? 1.2;
  const a = m.listener ??= {x:p.x,y:p.y,z:p.z,phase:p.gaitPhase,travel:0,next:0};
  const travel = Math.hypot(p.x-a.x,p.z-a.z), speed = travel/dt;
  const jumped = Math.abs(p.y-a.y) > 1.25 || speed > 16 || dt > .2;
  const phase = a.phase;
  a.x=p.x; a.y=p.y; a.z=p.z; a.phase=p.gaitPhase;
  m.timer = Math.max(0,(m.timer ?? 0)-dt);
  const dx = p.x-m.x, dy = p.y-m.y, dz = p.z-m.z;
  const distance = Math.hypot(dx,dz);
  const audible = !jumped && !p.sneaking && distance*distance+dy*dy <= RANGE*RANGE &&
    (p.grounded ?? ctx.support(p.x,p.y,p.z,p.radius ?? .22)) &&
    ctx.fits(m.x,m.y,m.z,r,h) && ctx.support(m.x,m.y,m.z,r) &&
    ctx.sight(m.x,m.y+h*.68,m.z,p.x,p.y+(p.eyeHeight ?? 1.62)*.8,p.z);
  let walking = false;
  if (!audible) {
    hush(a);
    m.timer = 0;
  } else {
    const moving = listen(m,a,ctx,speed,travel,phase);
    if (distance > .01) {
      const yaw = Math.atan2(dx,-dz);
      m.yaw += clamp(wrap(yaw-m.yaw),-3*dt,3*dt);
    }
    if (moving) walking = follow(m,ctx,Math.min(dt,.05),r,h,dx,dz,distance);
  }
  // Don't interrupt the legs on every borrowed step. Let the full 0.86s
  // call play when the bird is stationary, especially on that final echo.
  if (walking) m.timer = 0;
  m.state = m.timer > 0 ? 'mimic' : walking ? 'follow' : 'idle';
  // "attack" names the authored tap gesture only; Ticktap has no hit event.
  m.previewState = m.timer > 0 ? 'attack' : walking ? 'walk' : 'idle';
  m.previewTime = m.timer > 0 ? TAP - m.timer : m.age;
}

