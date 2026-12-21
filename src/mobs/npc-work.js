const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const reset=m=>{m.route=null;m.goal=null;m.next=0;m.stalls=0;m.editing=null;};
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
const radial=[];
for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++)if(Math.hypot(x,z)<=9)radial.push([x,z]);
radial.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
const height=[0,1,-1,2,-2,3,-3,4,-4];
const same=(a,b)=>a.x===b.x&&a.y===b.y&&a.z===b.z;
export function createNpcWork({drops,stand,safe,resource,canMine,harvest,chopMore,see,notice,point,timberReady}){
  function stop(m,p){
    const j=m.workJob;if(!j)return;
    if(j.cargo&&drops.isCourier(j.cargo,m))drops.releaseCourier(j.cargo,m,p);
    m.workJob=null;m.timberJob=null;reset(m);
  }
  function start(m,kind,now){
    if(m.workJob||!['wood','ore'].includes(kind)||!stand(m))return false;
    reset(m);m.wait=false;
    m.workJob={kind,x:Math.floor(m.x),y:Math.floor(m.y),z:Math.floor(m.z),cursor:0,end:now+36,scan:now};
    return true;
  }
  function find(m,j){
    const limit=Math.min(radial.length*height.length,j.cursor+84);
    for(;j.cursor<limit;j.cursor++){
      const [dx,dz]=radial[Math.floor(j.cursor/height.length)],dy=height[j.cursor%height.length];
      const p={x:j.x+dx,y:j.y+dy,z:j.z+dz},type=resource(p,j.kind);
      if(!type)continue;
      for(const [sx,sz] of sides)for(const dy of [0,-1,1]){
        const q={x:p.x+.5+sx,y:p.y+dy+.001,z:p.z+.5+sz,kind:'work',noClimb:j.kind==='wood'};
        if(!safe(q)||!canMine(q,p,type))continue;
        j.cursor++;
        return {p,type,q};
      }
    }
    return null;
  }
  function decide(m,leader,now,portal){
    const j=m.workJob;if(!j)return null;
    if(portal||m.wait||now>=j.end||distance(leader,m)>25){
      stop(m,point(m));notice(m,'stopped');return null;
    }
    j.phase=null;
    if(j.cargo&&m.timberJob&&drops.isCourier(j.cargo,m)&&chopMore){
      const job=m.timberJob;
      if(job.pending||now<(job.settleUntil??0)){j.phase='settling';return {...m,kind:'park'};}
      if(m.segment)return j.pick?.q??null;
      if(j.pick&&(resource(j.pick.p,'wood')!==j.pick.type||!safe(j.pick.q)||(m.stalls??0)>=3||now>j.until)){
        const failed=j.pick;
        j.pick=null;reset(m);
        job.avoid??=new Map();
        job.avoid.set([failed.p.x,failed.p.y,failed.p.z].join(),now+4);
      }
      if(!j.pick){
        const parts=[...job.rows.entries()].sort(([,a],[,b])=>distance(m,a)-distance(m,b));
        for(const [k,p] of parts){
          const type=resource(p,'wood');
          if(type!==j.cargo.id||(job.avoid?.get(k)??0)>now)continue;
          const options=[];
          for(const [dx,dz] of sides)for(const h of [0,-1,1]){
            const q={x:p.x+.5+dx,y:p.y+h+.001,z:p.z+.5+dz,kind:'work',noClimb:j.kind==='wood'};
            if(safe(q)&&canMine(q,p,type))options.push(q);
          }
          if(options.length){
            j.pick={p,type,q:options.sort((a,b)=>distance(m,a)-distance(m,b))[0]};
            j.begin=null;j.until=now+9;break;
          }
        }
      }
      if(j.pick){
        const {p,q,type}=j.pick;
        if(!stand(m)||!canMine(m,p,type)){
          j.begin=null;return q;
        }
        if(timberReady?.(m,p)===false){j.phase='settling';j.begin=null;return {...m,kind:'park'};}
        m.yaw=Math.atan2(p.x+.5-m.x,m.z-p.z-.5);
        j.begin??=now;
        if(now>=j.swing){m.swingAt=now;j.swing=now+.37;}
        if(now-j.begin>=1){
          if(!chopMore(m,p,type,j.cargo)){
            job.avoid??=new Map();job.avoid.set([p.x,p.y,p.z].join(),now+4);
          }
          j.pick=null;j.begin=null;reset(m);
        }
        return {...m,kind:'park'};
      }
      // Even if one piece has no route yet, never retarget another tree.
      if(job.rows.size){j.phase='blocked';return {...m,kind:'park'};}
      m.timberJob=null;
    }
    if(j.cargo){
      if(drops.isCourier(j.cargo,m)){
        if(!m.segment&&stand(m)&&distance(m,leader)<1.85&&Math.abs(m.y-leader.y)<.7&&see(m,leader)){
          stop(m,point(m));notice(m,'delivered');return null;
        }
        return {...leader,kind:'deliver'};
      }
      if(drops.liftForCourier(j.cargo,m))return {...leader,kind:'deliver'};
      if(now>=j.pickUntil||!drops.items.includes(j.cargo)){stop(m,null);notice(m,'left');return null;}
      return {...m,kind:'park'};
    }
    if(m.segment)return j.pick?.q??null;
    if(j.pick&&((m.stalls??0)>=3||resource(j.pick.p,j.kind)!==j.pick.type||!safe(j.pick.q))){
      j.pick=null;j.begin=null;reset(m);
    }
    if(!j.pick&&now>=j.scan){
      j.scan=now+.085;
      j.pick=find(m,j);
      if(!j.pick&&j.cursor>=radial.length*height.length){stop(m,null);notice(m,'none');return null;}
    }
    if(!j.pick)return {...m,kind:'park'};
    const {p,q,type}=j.pick;
    if(j.kind!=='wood'&&(distance(m,q)>.48||Math.abs(m.y-q.y)>.18)||!stand(m)||!canMine(m,p,type)){
      j.begin=null;return q;
    }
    m.yaw=Math.atan2(p.x+.5-m.x,m.z-p.z-.5);
    if(j.begin===null||j.begin===undefined)j.begin=now;
    if(now>=(j.swing??0)){m.swingAt=now;j.swing=now+.37;}
    const duration=j.kind==='wood'?1.0:2.0;
    if(now-j.begin<duration)return {...m,kind:'park'};
    j.cargo=harvest(m,p,type,j.kind);
    if(!j.cargo){j.pick=null;j.begin=null;reset(m);return {...m,kind:'park'};}
    if(m.timberJob){j.end=now+90;j.pick=null;j.begin=null;}
    j.pickUntil=now+2.6;reset(m);
    return {...m,kind:'park'};
  }
  function pose(m,yaw){
    const d=m.workJob?.cargo;if(!d||!drops.isCourier(d,m))return;
    drops.moveCourier(d,m,m.x+Math.sin(yaw)*.29+Math.cos(yaw)*.24,m.y+(m.navVisualY??0)+.83,m.z-Math.cos(yaw)*.29+Math.sin(yaw)*.24);
  }
  return {start,stop,decide,pose};
}
