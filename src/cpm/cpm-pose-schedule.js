// Spread chosen low-rate native samples over time. Keep immediate gesture/pose
// transitions and the old cadence for default 60 Hz, higher, and uncapped.
export const cpmPosePhase=slot=>[0,.5,.25,.75,.125,.625,.375,.875][slot&7];
export function cpmNextPoseAt(clock,previous,rate,force,rephase,phase){
 const interval=rate>0?1000/rate:0;
 if(force&&rate>0&&rate<60){
  if(!rephase&&previous>0){
   if(previous>clock)return previous;
   return previous+(Math.floor((clock-previous)/interval)+1)*interval;
  }
  return clock+interval+interval*phase;
 }
 return force||clock-previous>=interval?clock+interval:previous+interval;
}
