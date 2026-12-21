export const PLANT_MAX_WAIT=86400;
// Java's default samples three random block positions in each 16^3 section every 50 ms.
// Sample the equivalent geometric waiting time per eligible stage rather than ticking empty blocks.
export function plantStageWait(divisor,random=Math.random){
  const logMiss=3*Math.log1p(-1/(4096*divisor));
  const u=Math.max(0,Math.min(1-Number.EPSILON,random()));
  return Math.min(PLANT_MAX_WAIT,.05*(1+Math.floor(Math.log1p(-u)/logMiss)));
}
