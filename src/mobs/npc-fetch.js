// Jobs are explicit and single-stack. The item stays in the world drop store.
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const maxTime=20;
const offsets=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
const reset=m=>{m.route=null;m.goal=null;m.next=0;m.stalls=0;m.editing=null;};
export function createNpcFetch({drops,stand,see,notice,hasSpace}){
  function stop(m,where){
    const job=m.fetchJob;
    if(!job)return;
    if(job.carry)drops.releaseCourier(job.carry,m,where);
    m.fetchJob=null;reset(m);
  }
  function start(m,leader,radius,clock){
    if(m.fetchJob)return false;
    reset(m);m.wait=false;
    m.fetchJob={origin:{x:leader.x,y:leader.y,z:leader.z},radius,end:clock+maxTime,scanAt:clock,findUntil:clock+2.7,ignored:new Set()};
    return true;
  }
  const dropPoint=m=>stand(m)?{x:m.x,y:m.y+.25,z:m.z}:null;
  function candidates(m,job){
    let best=null,score=Infinity;
    for(const d of drops.items){
      if(!drops.courierEligible(d)||job.ignored.has(d)||gap(d,job.origin)>job.radius||Math.abs(d.y-job.origin.y)>4.5||gap(d,m)>18)continue;
      const rank=gap(d,m)+Math.abs(m.y-d.y)*1.55;
      if(rank>=score)continue;
      const x=Math.floor(d.x),z=Math.floor(d.z),base=Math.floor(d.y)+.001;
      let point=null,close=Infinity;
      for(const [dx,dz] of offsets){
        const p={x:x+dx+.5,y:base,z:z+dz+.5,kind:'fetch'};
        const length=gap(d,p);
        if(length>1.27||length>=close||!stand(p)||!see(p,d))continue;
        close=length;point=p;
      }
      if(point){best={d,point};score=rank;}
    }
    return best;
  }
  function decide(m,leader,clock,portal=false){
    const job=m.fetchJob;if(!job)return null;
    if(m.wait||clock>=job.end){
      stop(m,dropPoint(m));notice('NPC #'+m.id+' stopped fetching. Any carried items were set down.');
      return null;
    }
    if(portal){
      if(!job.carry)stop(m,null);
      return null;
    }
    if(job.carry){
      if(!drops.isCourier(job.carry,m)){stop(m,null);return null;}
      if(!m.segment&&gap(leader,m)<1.78&&Math.abs(leader.y-m.y)<.64&&see(m,{...leader,y:leader.y+.5})&&dropPoint(m)){
        const name=job.carry.id,count=job.carry.count,space=hasSpace(job.carry);
        stop(m,dropPoint(m));notice('NPC #'+m.id+' delivered '+count+' '+name+(space?'.':' (bag too full; left on the ground).'));
        return null;
      }
      return {...leader,kind:'deliver'};
    }
    if(m.segment)return job.pick?.point??null;
    if(job.pick&&!drops.courierEligible(job.pick.d)||(m.stalls??0)>=3){
      if(job.pick&&drops.courierEligible(job.pick.d))job.ignored.add(job.pick.d);
      job.pick=null;job.scanAt=clock;job.findUntil=clock+1.25;reset(m);
    }
    if(clock>=job.scanAt){
      job.scanAt=clock+.28;
      if(!job.pick||gap(job.pick.d,job.pick.point)>1.27||!stand(job.pick.point))job.pick=candidates(m,job);
    }
    if(!job.pick){
      if(clock>=job.findUntil){stop(m,null);notice('NPC #'+m.id+' found no reachable loose item.');}
      return null;
    }
    const {d,point}=job.pick;
    if(gap(m,d)<1.25&&Math.abs(m.y-d.y)<.85&&see(m,d)&&drops.liftForCourier(d,m)){
      job.carry=d;job.pick=null;reset(m);
      notice('NPC #'+m.id+' is bringing back '+d.count+' '+d.id+'.');
      return {...leader,kind:'deliver'};
    }
    return point;
  }
  function pose(m){
    const d=m.fetchJob?.carry;if(!d)return;
    const forward=.27,side=.23,x=m.x+Math.sin(m.yaw)*forward+Math.cos(m.yaw)*side,z=m.z-Math.cos(m.yaw)*forward+Math.sin(m.yaw)*side;
    drops.moveCourier(d,m,x,m.y+(m.navVisualY??0)+.83,z);
  }
  return {start,stop,decide,pose,dropPoint};
}
