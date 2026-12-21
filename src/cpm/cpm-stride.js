// Movement supplies continuous distance cycles. Sample each authored track at its own period.
export function cpmStridePhase(cycles, referenceMs, trackMs){
  if(!Number.isFinite(cycles)||!(referenceMs>0)||!(trackMs>0))return null;
  const phase=(cycles*referenceMs%trackMs)/trackMs;
  return phase<0?1+phase:phase===0?0:phase;
}
