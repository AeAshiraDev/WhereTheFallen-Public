/* Group-local CPM preview clocks. Render-only; does not delay movement or collision. */
(() => {
  const duration=track=>Math.max(1,Number(track.n)||1);
  const longest=tracks=>tracks.reduce((max,track)=>Math.max(max,duration(track)),0);
  const transition=stage=>stage.phase==='setup'||stage.phase==='finish';
  function trackElapsed(stage,track,now,clock){
    const elapsed=Math.max(0,now-stage.start);
    return transition(stage)?clock?.(stage,track,elapsed)??elapsed:elapsed;
  }
  const finished=(stage,now,clock)=>stage.group[stage.phase].every(track=>trackElapsed(stage,track,now,clock)>=duration(track));
  globalThis.cpmStageElapsed=trackElapsed;
  globalThis.createCpmStages=()=>{
    const lanes=new Map();
    function begin(group,now){
      return {group,phase:group.setupMs?'setup':'play',start:now,stop:null,left:false,rearm:false};
    }
    return {
      clear(){lanes.clear();},
      suppress(test){for(const [lane,state] of lanes)if(test(state.group))lanes.delete(lane);},
      step(request,now,abortMotion=null,clock=null){
        if(abortMotion)for(const [lane,state] of lanes)if((lane==='motion'||state.motionTail)&&abortMotion(state.group))lanes.delete(lane);
        // The outgoing motion's authored tail never owns the new base pose.
        const motion=lanes.get('motion');
        if(motion&&request.get('motion')!==motion.group){
          lanes.delete('motion');
          motion.motionTail=true;
          lanes.set(Symbol(motion.group.key),motion);
        }
        for(const [lane,wanted] of request){
          const old=lanes.get(lane);
          // A new physical swing owns this hand immediately. Blend from the
          // displayed recovery pose instead of queueing behind an old tail.
          if(!old||typeof lane==='string'&&lane.startsWith('punch:')&&old.left)lanes.set(lane,begin(wanted,now));
        }
        const result=[];
        for(const [lane,state] of lanes){
          const wanted=request.get(lane),leaving=wanted!==state.group,group=state.group;
          if(state.left&&!leaving)state.rearm=true;
          state.left=leaving;
          if(state.phase==='complete'&&!leaving&&!state.rearm){result.push(state);continue;}
          if(state.phase==='setup'&&finished(state,now,clock)){
            state.phase='play';state.start=now;
          }
          const ended=state.phase==='play'&&group.onceMs>0&&now-state.start>=group.onceMs;
          if(state.phase==='play'&&(ended||leaving&&!(group.conditionOnce&&group.onceMs))){
            if(state.stop===null){
              const elapsed=now-state.start;
              state.stop=group.play.reduce((end,track)=>{
                if(!track.cpmMustFinish||elapsed<=0)return end;
                const d=duration(track);
                const endCycle=group.onceMs?d:Math.ceil(elapsed/d)*d;
                return Math.max(end,state.start+endCycle);
              },now);
            }
            if(ended||now>=state.stop){state.phase='finish';state.start=now;}
          }else if(state.phase==='play'){state.stop=null;}
          if(state.phase==='complete'||state.phase==='finish'&&finished(state,now,clock)){
            if(wanted===group&&group.onceMs>0&&!state.rearm){state.phase='complete';result.push(state);continue;}
            if(!wanted){lanes.delete(lane);continue;}
            const next=begin(wanted,now);lanes.set(lane,next);result.push(next);continue;
          }
          result.push(state);
        }
        return result;
      }
    };
  };
  // Release each clip's channels at its own deadline; do not hold a short
  // setup clip on top of a longer one, or let a short finish end the group.
  globalThis.cpmStageTracks=(stage,now,clock=null)=>transition(stage)
    ?stage.group[stage.phase].filter(track=>trackElapsed(stage,track,now,clock)<duration(track))
    :stage.group[stage.phase];
  globalThis.cpmStageLengths=group=>{
    group.setupMs=longest(group.setup);group.finishMs=longest(group.finish);return group;
  };
})();
