const hgap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const activeStates=new Set(['unfold','chase','warn','pounce','strike','echo','warning','pull','lash']);
export function nightDanger(m,warded=false){
  if(!(m.hp>0)||m.retreat)return 0;
  if(m.day)return m.stroke||m.run>0||m.wind>0?2:0;
  return m.stroke||m.dash>0||m.wind>0?2:warded?0:1;
}
export function anomalyDanger(m,defined){
  return defined?.hp>0&&m.hp>0&&activeStates.has(m.state)?(m.state==='chase'||m.state==='unfold'?1:2):0;
}
export function warningDirection(player,m){
  const dx=m.x-player.x,dz=m.z-player.z,dy=m.y-player.y;
  if(Math.abs(dy)>1.5&&Math.abs(dy)>Math.hypot(dx,dz)*.77)return dy>0?'above':'below';
  const relative=Math.atan2(
    dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw),
    dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw)
  );
  return ['ahead','aheadRight','right','backRight','behind','backLeft','left','aheadLeft'][(Math.round(relative/(Math.PI/4))+8)%8];
}
export function createCompanionWatch({classify,see,loaded}){
  let pulseAt=0,nextNotice=0,last=null,seen=new WeakMap();
  const searchRadius=10.5,helperRadius=10;
  const eligible=(h,p)=>h.role==='helper'&&h.watch!==false&&!h.restorePending&&
    Math.abs(h.y-p.y)<4&&hgap(h,p)<=helperRadius&&loaded(h);
  function witness(c,p,helpers){
    for(const h of helpers){
      if(hgap(h,c.mob)>11||Math.abs(h.y-c.mob.y)>3.2)continue;
      if(see(h,1.47,c.mob,c.height)&&see(h,1.47,p,1.25))return h;
    }
    return null;
  }
  function pulse(now,p,actors,nights,anomalies){
    if(now<pulseAt)return last&&now<last.until?last:null;
    pulseAt=now+.26;
    const helpers=actors.filter(h=>eligible(h,p));
    if(!helpers.length){last=null;return null;}
    if(last&&now<last.until){
      const active=last.group==='night'?nights:anomalies;
      const type=active.includes(last.mob)?classify(last.mob,last.group):null;
      if(type&&eligible(last.helper,p)&&hgap(p,last.mob)<=searchRadius+.5&&loaded(last.mob)&&
        see(p,1.47,last.mob,last.height)&&witness(last,p,[last.helper]))return last;
      last=null;
    }else last=null;
    if(now<nextNotice)return null;
    const options=[];
    for(const [group,source] of [['night',nights],['anomaly',anomalies]])for(const mob of source){
      if(now<(seen.get(mob)??0)||Math.abs(mob.y-p.y)>4)continue;
      const distance=hgap(mob,p);
      if(distance>searchRadius||!loaded(mob))continue;
      const type=classify(mob,group);
      if(type)options.push({...type,mob,group,distance});
    }
    options.sort((a,b)=>(a.distance-a.priority*2.45)-(b.distance-b.priority*2.45));
    for(const c of options.slice(0,6)){
      // Both lines must be clear, even when the threat is behind the camera.
      if(!see(p,1.47,c.mob,c.height))continue;
      const helper=witness(c,p,helpers);
      if(!helper)continue;
      seen.set(c.mob,now+10);nextNotice=now+4.5;
      return last={...c,helper,until:now+2.65};
    }
    return null;
  }
  return {pulse,reset(){pulseAt=nextNotice=0;seen=new WeakMap();last=null;}};
}
