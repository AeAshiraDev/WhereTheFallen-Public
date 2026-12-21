
const STEPS=[50,60,70,80,90,100];
export function makeDynamicResolution({effects=false}={}){
  // Try cheaper secondary passes before touching the main image.
  const levels=STEPS.map(percent=>({percent,effects:effects?2:0}));
  if(effects)levels.push({percent:100,effects:1},{percent:100,effects:0});
  let at=levels.length-1,previous=null,goal=60,count=0,elapsed=0,span=0,good=0,slow=0,settle=0;
  const clear=()=>{previous=null; count=elapsed=span=good=slow=0;};
  return {
    get percent(){return levels[at].percent;},
    get effectLevel(){return levels[at].effects;},
    suspend(){clear();},
    reset(){at=levels.length-1;settle=0;clear();},
    sample(time,fps){
      const target=Math.max(24,Math.min(60,fps||60));
      if(target!==goal){goal=target;clear();}
      const gap=previous===null?0:time-previous;
      previous=time;
      // Ignore tab suspension and reallocation frames. Use a whole window to
      // avoid treating the normal 2/3-refresh pacing pattern as a slowdown.
      if(gap<1||gap>500||time<settle)return levels[at].percent;
      elapsed+=Math.min(gap,100);
      span+=gap;
      count++;
      if(span<520||count<6)return levels[at].percent;
      const mean=elapsed/count, budget=1000/goal;
      if(mean>budget*1.13){slow+=span;good=0;}
      else if(mean<budget*1.055){good+=span;slow=0;}
      else good=slow=0;
      elapsed=span=count=0;
      if(slow>=950&&at>0){--at;settle=time+420;clear();}
      else if(good>=3800&&at<levels.length-1){++at;settle=time+650;clear();}
      return levels[at].percent;
    }
  };
}
