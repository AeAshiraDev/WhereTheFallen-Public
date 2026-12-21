// Only describe what the browser actually selected, never infer a VPN provider from an address.
export function selectedIce(stats,allowTurn=false){
  const get=id=>id?stats.get(id):undefined;
  let pair;
  for(const t of stats.values()){
    if(t.type==='transport'&&t.selectedCandidatePairId){pair=get(t.selectedCandidatePairId);if(pair)break;}
  }
  if(!pair)for(const s of stats.values())if(s.type==='candidate-pair'&&s.selected===true&&s.state==='succeeded'){pair=s;break;}
  if(!pair)return {route:'Route not reported',ping:null};
  const local=get(pair.localCandidateId)?.candidateType,remote=get(pair.remoteCandidateId)?.candidateType;
  let route='Direct (candidate types unavailable)';
  if(local==='relay'||remote==='relay')route=allowTurn?'TURN relay':'Unsupported relay path';
  else if(local==='host'&&remote==='host')route='Direct LAN / Virtual LAN (host pair)';
  else if([local,remote].some(t=>t==='srflx'||t==='prflx'))route='Direct P2P (reflexive pair)';
  const value=pair.currentRoundTripTime;
  return {route,ping:Number.isFinite(value)&&value>=0?Math.round(value*1000):null};
}

// Adapt per recipient. Slow down quickly, then recover only after three healthy samples.
export function motionBudget(previous=52,healthy=0,loss=null,ping=null,buffer=0){
  const target=buffer>3000||loss>=24||ping>=360?125:buffer>1400||loss>=9||ping>=210?84:52;
  if(target>=previous)return {interval:target,healthy:0};
  if(++healthy<3)return {interval:previous,healthy};
  return {interval:previous===125?84:52,healthy:0};
}

// Estimate missing unreliable motion messages, not underlying UDP/SCTP packet retransmissions.
// Wait six messages before counting gaps, so routine reordering does not read as immediate loss.
export function motionLoss(){
  const seqs=new Set();let first=null,high=-1;
  return {
    receive(n){
      if(!Number.isSafeInteger(n)||n<0)return;
      if(first===null||n-high>512){first=n;high=n;seqs.clear();}
      high=Math.max(high,n);
      if(n<high-77)return;
      seqs.add(n);
      for(const x of seqs)if(x<high-77)seqs.delete(x);
    },
    read(){
      const low=Math.max(first??0,high-77),end=high-6,n=end-low+1;
      if(first===null||n<20)return null;
      let arrived=0;for(const x of seqs)if(x>=low&&x<=end)arrived++;
      return Math.round(1000*(n-arrived)/n)/10;
    }
  };
}
