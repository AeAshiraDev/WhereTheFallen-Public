import {WORLD_FLOOR} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';

export const FLIGHT_DOUBLE_TAP_MS = 280;
export const FLIGHT_HORIZONTAL_SPEED = 10.9;
export const FLIGHT_VERTICAL_SPEED = 7.5;
export const FLIGHT_MIN_Y = WORLD_FLOOR + 1.001;

export function createFlightToggle() {
  let last = null;
  return {
    tap(nowMs) {
      if (!Number.isFinite(nowMs)) {
        last = null;
        return false;
      }
      const elapsed = last === null ? Infinity : nowMs - last;
      if (elapsed >= 0 && elapsed <= FLIGHT_DOUBLE_TAP_MS) {
        last = null;
        return true;
      }
      last = nowMs;
      return false;
    },
    reset() { last = null; },
  };
}

const finiteOrZero = value => Number.isFinite(value) ? value : 0;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const tickLimit = .25;
const substepLimit = .02;

// Direction/speed are decided by the caller. Flight handles only velocity,
// coordinates and solid collision (the supplied predicate probes the full body).
export function stepCreativeFlight(player, dt, tx, tz, vertical, collides) {
  if (!(dt > 0) || !Number.isFinite(dt)) return;
  tx = finiteOrZero(tx);
  tz = finiteOrZero(tz);
  const ty = clamp(finiteOrZero(vertical), -1, 1) * FLIGHT_VERTICAL_SPEED;
  const duration = Math.min(dt, tickLimit);
  const steps = Math.ceil(duration / substepLimit);
  const step = duration / steps;

  function moveAxis(axis, velocity, target, response) {
    const start = player[axis];
    const v0 = finiteOrZero(player[velocity]);
    const damping = Math.exp(-response * step);
    const v1 = target + (v0 - target) * damping;
    const end = start + target * step + (v0 - target) * (1 - damping) / response;
    const proposed = axis === 'y' ? Math.max(FLIGHT_MIN_Y,end) : end;
    const blocked = at => collides(axis === 'x' ? at : player.x,
      axis === 'y' ? at : player.y, axis === 'z' ? at : player.z);
    if (proposed !== start && blocked(proposed)) {
      // Move as close as possible to the wall without crossing it. Because the
      // axes are separate, the other axes can continue to slide along the face.
      let clear = 0, solid = 1;
      for (let i = 0; i < 9; i++) {
        const fraction = (clear + solid) * .5;
        if (blocked(start + (proposed - start) * fraction)) solid = fraction;
        else clear = fraction;
      }
      player[axis] = start + (proposed - start) * clear;
      player[velocity] = 0;
    } else {
      player[axis] = proposed;
      player[velocity] = proposed !== end || (target === 0 && Math.abs(v1) < .015) ? 0 : v1;
    }
  }

  for (let i = 0; i < steps; i++) {
    moveAxis('x', 'velocityX', tx, tx ? 13 : 23);
    moveAxis('z', 'velocityZ', tz, tz ? 13 : 23);
    moveAxis('y', 'velocityY', ty, ty ? 18 : 38);
  }
}
