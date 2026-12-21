const PERFECT=.075, BRACE=1, PERFECT_ABSORB=8;
export function createLandingTiming(){
  let held=false,elapsed=Infinity;
  return {
    reset(){held=false;elapsed=Infinity;},
    step(dt,down,falling){
      if(!falling)elapsed=Infinity;
      else if(down&&!held)elapsed=0;
      else elapsed+=dt;
      held=Boolean(down);
    },
    resolve(amount,enabled){
      const t=elapsed;elapsed=Infinity;
      if(!amount||!enabled)return {damage:amount,grade:null};
      if(t<=PERFECT)return {damage:Math.max(0,amount-PERFECT_ABSORB)*.45,grade:'perfect'};
      if(t<=BRACE)return {damage:amount*.45,grade:'braced'};
      return {damage:amount*.75,grade:null};
    },
  };
}
