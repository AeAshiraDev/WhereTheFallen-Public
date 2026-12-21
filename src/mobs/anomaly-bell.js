// Non-combat acoustic encounter. Positions are model centers, in blocks.
// The field owns age and decides who counts as an underwater listener.
const ENTER = 12, RELEASE = 18, WINDUP = 1.6, RING = 1.25, COOLDOWN = 22;
const RADIUS = .76, HEIGHT = 1.75;
const angles = [null, 0, 1, -1, 2, -2, 3, -3, 4];
const wrapped = a => Math.atan2(Math.sin(a), Math.cos(a));
const fits = (check,x,y,z) => check(x,y,z,RADIUS,HEIGHT);

// Pick a clear channel, not just an unoccupied endpoint. When wedged in a
// corner, commit to the turn while stationary instead of flipping every tick.
function chooseChannel(m, check) {
  let backup = null;
  const side = Math.sin(m.phase) < 0 ? -1 : 1;
  // Include exact cardinal directions so even a narrow axis-aligned passage
  // is found when the swimmer approaches it diagonally.
  const axis = Math.round(m.yaw * 4 / Math.PI);
  for (const offset of angles) {
    const yaw = offset === null ? m.yaw : (axis + side*offset) * Math.PI / 4;
    const dx = Math.sin(yaw), dz = -Math.cos(yaw);
    if (!fits(check, m.x + dx*.3, m.y, m.z + dz*.3)) continue;
    backup ??= yaw;
    if (fits(check, m.x + dx*1.15, m.y, m.z + dz*1.15)) {
      m.heading = yaw;
      m.escapeY = 0;
      return;
    }
  }
  m.heading = backup ?? m.yaw;
  // Ascend a shaft, or dive below an overhang, without breaching the surface.
  m.escapeY = fits(check,m.x,m.y+.3,m.z) ? .36 :
              fits(check,m.x,m.y-.3,m.z) ? -.36 : 0;
}

function drift(m, dt, check) {
  const phase = m.age + m.phase;
  const error = wrapped(m.heading - m.yaw);
  m.probe -= dt;
  if (m.probe <= 0 && Math.abs(error) < .23) {
    chooseChannel(m, check);
    m.probe = .38;
  }
  const turn = wrapped(m.heading - m.yaw);
  const current = .17 * Math.sin(.58*phase) + .11 * Math.cos(.31*phase);
  // Let yaw remain continuous across +/-PI to keep interpolated poses smooth.
  m.yaw += Math.max(-1.24, Math.min(1.24, 2.6*turn + current)) * dt;
  const cruise = (.61 + .13*Math.sin(2.4*phase)) * Math.max(0, Math.cos(turn));
  m.speed += (cruise - m.speed) * (1 - Math.exp(-3*dt));
  const x = m.x + Math.sin(m.yaw)*m.speed*dt;
  const z = m.z - Math.cos(m.yaw)*m.speed*dt;
  const y = m.y + (m.escapeY || .17*Math.sin(phase*.93)) * dt;
  if (fits(check,x,y,z)) {
    m.x = x;
    m.y = y;
    m.z = z;
    return;
  }
  // Slide along a contacted face rather than stopping for every glancing touch.
  let moved = false;
  if (Math.abs(x-m.x) > 1e-6 && fits(check,x,m.y,m.z)) {m.x=x; moved=true;}
  if (Math.abs(z-m.z) > 1e-6 && fits(check,m.x,m.y,z)) {m.z=z; moved=true;}
  if (!moved) m.speed = 0;
  if (fits(check,m.x,y,m.z)) m.y = y;
  else m.escapeY = 0;
}

export function stepBellAnomaly(m,dt,ctx) {
  if (!(dt > 0) || !Number.isFinite(dt)) return;
  const {waterFits, sonarTarget:target} = ctx;
  if (m.probe == null) {
    m.phase ??= Math.sin(m.x*7.3 + m.z*1.17 + m.y*.35)*Math.PI;
    m.heading = m.yaw;
    m.probe = m.speed = m.escapeY = 0;
  }
  const distance = target ? Math.hypot(m.x-target.x,m.y-target.y,m.z-target.z) : Infinity;
  m.cooldown = Math.max(0, (m.cooldown || 0) - dt);
  if (distance >= RELEASE) m.latched = false;
  // No sonar through unloaded water, even if the pool hasn't culled this mob yet.
  const submerged = fits(waterFits,m.x,m.y,m.z);
  if (m.state === 'warning') {
    m.timer = Math.max(0, m.timer - dt);
    if (!submerged || !target || distance >= RELEASE) {
      m.cooldown = 5;
      m.state = 'drift';
      m.timer = 0;
    } else {
      const t = 1 - m.timer/WINDUP;
      m.yaw = m.restYaw + .22 * Math.sin(4*Math.PI*t) * Math.sin(Math.PI*t);
      m.previewState = 'idle';
      m.previewTime = WINDUP - m.timer;
      if (m.timer > 1e-8) return;
      m.state = 'ring';
      m.timer = RING;
      m.cooldown = COOLDOWN;
      m.previewState = 'attack'; // contraction clip only; never a damage event
      m.previewTime = 0;
      ctx.ring(m);
      ctx.cue(m,'ring');
      return;
    }
  }
  if (m.state === 'ring') {
    m.timer = Math.max(0, m.timer - dt);
    m.previewTime = RING - m.timer;
    if (m.timer > 1e-8) return;
  }
  if (!submerged) {
    m.state = 'idle';
    m.previewState = 'idle';
    m.previewTime = m.age;
    return;
  }
  if (distance <= ENTER && !m.latched && !m.cooldown) {
    m.latched = true;
    m.restYaw = m.yaw;
    m.state = 'warning';
    m.timer = WINDUP;
    m.speed = 0;
    m.previewState = 'idle';
    m.previewTime = 0;
    ctx.cue(m,'warning');
    return;
  }
  m.state = 'drift';
  m.timer = 0;
  // The pool caps dt at .05; keep stand-alone simulation from skipping obstacles.
  for (let left = Math.min(dt, .5); left > 0; left -= .05) drift(m,Math.min(left,.05),waterFits);
  m.previewState = m.speed > .1 ? 'walk' : 'idle';
  m.previewTime = m.age;
}

