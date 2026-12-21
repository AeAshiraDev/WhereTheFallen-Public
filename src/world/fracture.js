// The scar seeds eligibility nearby, but visual styles belong to individual cells.
export const FRACTURE_RADIUS=2.75;
export const FRACTURE_ORE='fractured_ore';
export const FRACTURE_DROP='fractured_shard';
export const FRACTURE_APERTURE=6;
export const FRACTURE_FACE_BIT=524288;
const validStyle=n=>Number.isInteger(n)&&n>=0&&n<=FRACTURE_APERTURE;
export const validFractureMark=n=>Number.isInteger(n)&&
  (n>=1&&n<=4||n>=16&&n<=22||n===32);
export const sourceFractureMark=n=>n===32;
export const fractureMarkForStyle=n=>validStyle(n)?16+n:16;
export function fractureStyle(mark,type){
  if(mark>=16&&mark<=22)return mark-16;
  // Older save files stored one origin plus an effect rendered across the room.
  // Keep the origin; never repaint every neighbor from that legacy record.
  if(type===FRACTURE_ORE)return mark>=1&&mark<=4?mark:1;
  return 0;
}
export const normalizeFractureMark=(mark,type)=>
  mark>=1&&mark<=4?(type===FRACTURE_ORE?fractureMarkForStyle(mark):32):mark;
export function rollFractureStyle(prior,random=Math.random){
  const weights=[.25,.18,.12,.13,.12,.10,.10];weights[prior]=0;
  let at=Math.max(0,Math.min(.999999,random()))*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<weights.length;i++)if((at-=weights[i])<0)return i;
  return prior===6?5:6;
}
export function voidPeekState(prev,key,now){
  if(!key)return null;
  const start=prev?.key===key?prev.start:now;
  const amount=Math.max(0,Math.min(1,(now-start-.56)/.38));
  return {key,start,amount:amount*amount*(3-2*amount)};
}
