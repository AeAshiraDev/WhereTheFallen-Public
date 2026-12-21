// Scope passenger perks to genuine deck contact; steering belongs to the local pilot.
export function driverDeckPerks(bonus){
  return {
    melee:1-bonus('deckMelee12')-bonus('deckMelee14'),
    fall:1-bonus('deckFall20')-bonus('deckFall15'),
    pace:1+bonus('deckPace8')+bonus('deckPace12'),
    movementCost:1-bonus('deckFood20')-bonus('deckFood25'),
    healRate:1+bonus('deckHeal12')+bonus('deckHeal8')+bonus('deckHeal15'),
    healCost:1-bonus('deckRecovery25'),
  };
}
export function driverHandling(bonus){
  return {
    accel:1+bonus('helmsAccel20')+bonus('helmsAccel10'),
    steer:1+bonus('helmsSteer15')+bonus('helmsSteer10'),
    brake:1+bonus('helmsBrake25'),
  };
}
export function driveExperience(dt,thrust,before,after){
  if(!(dt>0)||!thrust)return 0;
  const distance=Math.hypot(after.x-before.x,after.z-before.z);
  return Number.isFinite(distance)&&distance>=.0001?Math.min(distance,dt*20)*.17:0;
}
