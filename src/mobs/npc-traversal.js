import {createMobNavigation,beginMobStep,tickMobStep} from './mob-navigation.js?v=player-npc1';

const axes=[[1,0],[0,1],[-1,0],[0,-1]];
export const NPC_NAV_SPEC=Object.freeze({radius:.29,height:1.78,maxDrop:3});
const spec=NPC_NAV_SPEC;
const helperSpec=Object.freeze({...spec,maxDrop:2});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(a,b)=>distance(a,b)<.12&&Math.abs(a.y-b.y)<.12;
const toward=(m,p)=>Math.atan2(p.x-m.x,m.z-p.z);

export function createPlayerNpcNavigation(world){
  const {loaded,solid,water,hazard,barrier,edit}=world;
  const grounded=(x,y,z)=>(world.support??solid)(x,y,z)&&!hazard(x,y,z);
  const blocked=(x,y,z)=>solid(x,y,z)||hazard(x,y,z);
  const ground=createMobNavigation({loaded,blocked,support:grounded,barrier});
  const clear=(p)=>ground.clear(p.x,p.y,p.z,spec);
  const stand=(p)=>Math.abs(p.y-Math.round(p.y))<.035&&ground.canStand(p.x,p.y,p.z,spec);
  const wet=(p)=>water(p.x,p.y+.38,p.z);
  const walkBlocked=(x,y,z)=>blocked(x,y,z)||water(x+.5,y+.5,z+.5);
  const walk=createMobNavigation({loaded,blocked:walkBlocked,support:grounded,barrier});
  // Helpers budget extra travel to keep clear of hazards, but may still use
  // a dry narrow passage if there is no better route. Other NPC roles are unchanged.
  const cautiousWalk=createMobNavigation({loaded,blocked:walkBlocked,support:grounded,barrier,
    hazard:(x,y,z)=>hazard(x,y,z)?3.6:0});
  const saferStand=p=>{
    if(!stand(p)||wet(p))return false;
    const x=Math.floor(p.x),y=Math.floor(p.y),z=Math.floor(p.z);
    return !axes.some(([dx,dz])=>loaded(x+dx,z+dz)&&
      (hazard(x+dx,y,z+dz)||hazard(x+dx,y-1,z+dz)));
  };
  function wall(p){
    const x=Math.floor(p.x),y=Math.floor(p.y+.22),z=Math.floor(p.z);
    return axes.find(([dx,dz])=>loaded(x+dx,z+dz)&&grounded(x+dx,y,z+dz));
  }
  const pass=(a,b)=>!barrier?.(a.x,a.y,a.z,b.x,b.z,spec);
  const point=(a,b,t)=>{const rise=b.action==='mount'||b.action==='swim'&&b.y>a.y&&distance(a,b)>.01;const h=rise?Math.max(0,t*2-1):t,v=rise?Math.min(1,t*2):t;return {x:a.x+(b.x-a.x)*h,y:a.y+(b.y-a.y)*v+(b.action==='jump'?Math.sin(Math.PI*t)*.83:0),z:a.z+(b.z-a.z)*h};};
  function swept(a,b){
    const steps=Math.ceil(Math.hypot(distance(a,b),b.y-a.y)/.18);
    let prev=a;
    for(let i=1;i<=steps;i++){
      const p=point(a,b,i/steps);
      if(!clear(p)||!pass(prev,p))return false;
      prev=p;
    }
    return true;
  }
  function extras(a,visit,{range},allowClimb=true) {
    const x=Math.floor(a.x),z=Math.floor(a.z),wetFrom=wet(a),wallFrom=wall(a);
    function add(dx,dy,dz,action,valid,cost){
      const q={x:dx?x+dx+.5:a.x,y:a.y+dy,z:dz?z+dz+.5:a.z,action};
      if(!range(q)||!clear(q)||!valid(q)||!swept(a,q))return;
      visit(q,cost);
    }
    if(wetFrom){
      for(const dy of [1,-1])add(0,dy,0,'swim',wet,1.7);
    }else if(wallFrom&&allowClimb){
      for(const dy of [1,-1])add(0,dy,0,'climb',p=>stand(p)||!!wall(p),1.9);
    }
    for(const [dx,dz] of axes){
      const q={x:x+dx+.5,y:a.y,z:z+dz+.5};
      if(wetFrom||wet(q)){
        add(dx,0,dz,'swim',p=>wet(p)||stand(p),1.45);
        if(wetFrom)add(dx,1,dz,'swim',stand,2.1);
      }
      if(!wetFrom&&stand(a)&&!stand(q)&&clear(q)&&!wet(q))
        add(2*dx,0,2*dz,'jump',p=>stand(p)&&!wet(p),2.5);
      if(allowClimb&&wallFrom&&!wetFrom&&solid(x+dx,Math.floor(a.y+.22),z+dz))add(dx,1,dz,'mount',stand,2);
      if(allowClimb&&wallFrom&&!stand(a)&&!wetFrom)
        add(dx,0,dz,'climb',p=>stand(p)||!!wall(p),2);
    }
  }
  function fallback(m,target){
    if(!edit||!stand(m)||wet(m))return null;
    const x=Math.floor(m.x),y=Math.floor(m.y+.01),z=Math.floor(m.z),score=p=>distance(p,target)+Math.abs(p.y-target.y)*1.25;
    const candidates=[];
    for(const [dx,dz] of axes)for(const kind of ['break','place']){
      const bx=x+dx,bz=z+dz,by=kind==='break'?y:y-1;
      const dest={x:bx+.5,y:m.y,z:bz+.5};
      if(score(dest)>=score(m)-.3||!pass(m,dest)||!edit('check',m,kind,bx,by,bz))continue;
      const probe=(a,b,c)=>a===bx&&b===by&&c===bz;
      const virtual=createMobNavigation({loaded,barrier,blocked:(a,b,c)=>probe(a,b,c)?kind==='place':walkBlocked(a,b,c),support:(a,b,c)=>probe(a,b,c)?kind==='place':grounded(a,b,c)});
      if(!virtual.canStand(dest.x,dest.y,dest.z,spec))continue;
      const step=virtual.move(m,dest.x-m.x,dest.z-m.z,spec);
      if(step&&distance(step,dest)<.01&&Math.abs(step.y-dest.y)<.05)candidates.push({kind,bx,by,bz,score:score(dest)});
    }
    candidates.sort((a,b)=>a.score-b.score);
    return candidates[0]??null;
  }
  const bodyCells=p=>{
    const rows=[];
    for(let x=Math.floor(p.x-spec.radius+.0002);x<=Math.floor(p.x+spec.radius-.0002);x++)
      for(let z=Math.floor(p.z-spec.radius+.0002);z<=Math.floor(p.z+spec.radius-.0002);z++)
        for(let y=Math.floor(p.y+.0002);y<=Math.floor(p.y+spec.height-.0002);y++)rows.push({x,y,z});
    return rows;
  };
  const cellKey=({x,y,z})=>x+','+y+','+z;
  function recoverEmbedded(m,now,occupied=()=>false){
    const was=!!m.escapeBlocked;
    if(clear(m)||wet(m)){
      m.escapeBlocked=false;m.escapeDig=null;m.escapeRetry=0;
      if(was){m.route=null;m.next=now;m.stalls=0;}
      return false;
    }
    const body=bodyCells(m);
    if(body.some(p=>!loaded(p.x,p.z)))return false;
    const hits=body.filter(p=>solid(p.x,p.y,p.z)&&!hazard(p.x,p.y,p.z));
    if(!hits.length)return false;
    m.escapeBlocked=true;m.route=null;m.segment=null;m.editing=null;m.navStep=null;m.navVisualY=0;
    m.fall=0;m.fallFrom=null;m.moving=false;m.motion='idle';m.blocked='embedded';
    if(now<(m.escapeRetry??0))return true;
    m.escapeRetry=now+.16;
    const original=new Set(hits.map(cellKey)),x=Math.floor(m.x),y=Math.floor(m.y+.035),z=Math.floor(m.z);
    // Slip at most one cell out of existing overlap, never through another wall.
    for(const [dx,dz] of axes)for(const dy of [0,1]){
      const q={x:x+dx+.5,y:y+dy+.001,z:z+dz+.5};
      if(!saferStand(q)||occupied(q)||!pass(m,q))continue;
      let legal=true;
      for(let i=1;legal&&i<=8;i++){
        const t=i/8,p={x:m.x+(q.x-m.x)*t,y:m.y+(q.y-m.y)*t,z:m.z+(q.z-m.z)*t};
        legal=bodyCells(p).every(p=>loaded(p.x,p.z)&&!hazard(p.x,p.y,p.z)&&(!solid(p.x,p.y,p.z)||original.has(cellKey(p))));
      }
      if(!legal)continue;
      Object.assign(m,q);m.escapeBlocked=false;m.escapeDig=null;m.escapeRetry=0;
      m.next=now;m.stalls=0;return false;
    }
    if(!world.escapeBlock)return true;
    for(const p of hits){
      const time=world.escapeBlock(m,p,false);
      if(!Number.isFinite(time)||time<=0)continue;
      const key=cellKey(p);
      if(m.escapeDig?.key!==key)m.escapeDig={key,done:now+Math.max(.4,time)};
      m.yaw=toward(m,{x:p.x+.5,z:p.z+.5});
      if(now>=(m.escapeSwing??0)){m.swingAt=now;m.escapeSwing=now+.38;}
      if(now>=m.escapeDig.done){world.escapeBlock(m,p,true);m.escapeDig=null;}
      return true;
    }
    m.escapeDig=null;m.escapeRetry=now+.7;
    return true;
  }
  function tick(m,target,dt,now,search,leader=target){
    tickMobStep(m,dt);
    m.moving=false;
    if(!loaded(Math.floor(m.x),Math.floor(m.z)))return;
    const gap=distance(m,target),dy=Math.abs(m.y-target.y),helper=m.role==='helper'&&leader!==undefined;
    const mover=helper?cautiousWalk:walk, shape=helper?helperSpec:spec;
    const special=helper&&!!target.kind,leaderGap=helper?distance(m,leader):gap;
    const occupied=p=>helper&&target.kind!=='home'&&Math.abs(p.y-leader.y)<.84&&distance(p,leader)<.78&&distance(p,leader)<leaderGap-.005;
    if(special)m.editing=null;
    if(m.editing&&(m.wait||!stand(m)))m.editing=null;
    if(m.editing){
      m.motion='idle';
      const e=m.editing;
      if(near(m,e.origin)&&now<e.end)return;
      m.editing=null;
      if(near(m,e.origin)&&gap>1.7&&edit('commit',m,e.kind,e.bx,e.by,e.bz)){m.editCount=(m.editCount??0)+1;m.next=now+.2;}
    }
    if(m.segment){
      const s=m.segment;
      const t=Math.min(1,s.t+dt/s.duration),p=point(s.from,s.to,t);
      const gripping=s.to.action==='climb'||s.to.action==='mount';
      if((!gripping||wall(p)||t===1&&stand(p)||s.to.action==='mount'&&wall(s.from))&&clear(p)&&pass(m,p)&&!occupied(p)&&(t<1||(s.to.action==='swim'?wet(p)||stand(p):stand(p)||s.to.action==='climb'&&wall(p)))){
        Object.assign(m,p);s.t=t;m.motion=s.to.action==='mount'?'climb':s.to.action;m.moving=true;
        m.gaitPhase+=dt*8;
        if(t===1){m.segment=null;m.index++;if(gripping)m.gripUntil=now+.24;}
        return;
      }
      m.segment=null;m.route=null;m.next=now+.25;
    }
    const groundedNow=stand(m), swimming=wet(m), nextGrip=m.route?.[m.index]?.action;
    const attached=!m.wait&&now<(m.gripUntil??0)&&!!wall(m)&&['climb','mount','swim'].includes(nextGrip);
    if(!groundedNow&&!swimming&&!attached){
      m.gripUntil=0;m.route=null;m.navStep=null;m.navVisualY=0;
      const free=y=>world.physicalClear?world.physicalClear(m.x,y,m.z):clear({x:m.x,y,z:m.z});
      if(!free(m.y-.006)&&free(m.y)){const fallen=(m.fallFrom??m.y)-m.y;if(fallen>3)world.land?.(m,fallen);m.fall=0;m.fallFrom=null;m.motion='idle';m.blocked='footing';return;}
      m.motion='fall';m.blocked='fall';m.fallFrom??=m.y;m.fall=Math.min(32,(m.fall??0)+dt*23);
      let safe=m.y;const down=m.fall*dt,steps=Math.max(1,Math.ceil(down/.12));
      for(let i=1;i<=steps;i++){
        const y=m.y-down*i/steps;
        if(!pass({...m,y:safe},{...m,y}))break;
        if(!free(y)){
          let bottom=y,top=safe;
          for(let j=0;j<10;j++){const mid=(bottom+top)/2;if(free(mid))top=mid;else bottom=mid;}
          const floor=Math.round(top)+.001;m.y=Math.abs(floor-top)<.004&&free(floor)?floor:top;
          const fallen=m.fallFrom-m.y;m.fall=0;m.fallFrom=null;m.motion='idle';m.next=now;
          if(fallen>3&&!wet(m))world.land?.(m,fallen);return;
        }
        safe=y;if(wet({...m,y})){m.y=y;m.fall=0;m.fallFrom=null;m.motion='swim';m.next=now;return;}
      }
      m.y=safe;return;
    }
    m.fall=0;m.fallFrom=null;m.blocked=null;
    if(target.kind==='park'&&groundedNow){m.route=null;m.walkPace=0;m.motion='idle';return;}
    if(attached)m.motion='climb';
    if(m.wait&&(groundedNow||swimming)){m.route=null;m.motion=swimming?'swim':m.navStep?(m.navStep.up?'jump':'fall'):'idle';return;}
    const settle=target.kind==='formation'?.44:target.kind==='go'?.49:target.kind==='work'?(target.precise?.065:.40):target.kind==='deliver'?1.70:special?.63:m.role==='hunter'?1.25:helper?(m.close?3.25:2.55):2.05;
    if(gap<settle&&dy<(target.precise?.12:target.kind==='go'?.22:.65)&&(special&&target.kind!=='deliver'||world.sees(m,target))){
      if(helper&&!special)m.close=true;
      if(!groundedNow&&!swimming){m.gripUntil=0;return;}
      m.route=null;m.walkPace=0;m.motion=swimming?'swim':m.navStep?(m.navStep.up?'jump':'fall'):'idle';
      if(!helper)m.yaw=toward(m,target);
      if(m.role==='hunter'&&now>=(m.hitAt??0)){m.hitAt=now+1.12;m.swingAt=now;world.hit(m);}
      return;
    }
    if(!special&&helper)m.close=false;
    if(m.goal&&(distance(m.goal,target)>(special?.72:2.7)||Math.abs(m.goal.y-target.y)>1.2||m.goal.kind!==target.kind||m.goal.noClimb!==target.noClimb)){
      m.route=null;
      if(m.goal.kind!==target.kind)m.next=Math.min(m.next??now,now);
    }
    // A valid work point can be offset within the current cell. Grid routing
    // otherwise stops short of it and repeatedly offers the same unusable stance.
    const advance=()=>{
      let q=m.route?.[m.index];
      while(q&&!q.action&&distance(m,q)<.027&&Math.abs(m.y-q.y)<.10)q=m.route[++m.index];
      return q;
    };
    let q=advance();
    if(target.precise&&groundedNow&&gap<.72&&dy<.12&&!occupied(target)&&canWalkLevel(m,target))q=target;
    if(!q&&now>=(m.next??0)&&search()){
      m.next=now+.54+(m.id%4)*.09;m.goal={x:target.x,y:target.y,z:target.z,kind:target.kind,noClimb:target.noClimb};
      const retry=helper&&!special&&(m.stalls??0)>=2;
      m.route=mover.findPath(m,target.x,target.z,shape,p=>!occupied(p),retry?220:144,{
        y:target.y,range:retry?16:13,reach:target.kind==='formation'?.43:target.kind==='go'?.49:target.kind==='work'?.38:target.kind==='deliver'?1.45:special?.61:m.role==='hunter'?1.15:helper?2.28:1.85,extraEdges:(a,visit,opts)=>extras(a,visit,opts,!target.noClimb),
        acceptTarget:p=>target.kind==='deliver'?world.sees(p,leader):special||world.sees(p,target)
      });
      if(helper&&!special&&m.route.length){
        const last=m.route.at(-1),score=p=>distance(p,target)+Math.abs(p.y-target.y)*1.2;
        const arrives=distance(last,target)<=2.28&&Math.abs(last.y-target.y)<.85&&world.sees(last,target);
        if(!arrives&&score(m)-score(last)<.34)m.route=[];
      }
      m.index=0;q=advance();
      if(!q){
        m.stalls=(m.stalls??0)+1;
        if(target.kind!=='roam'&&world.openDoor?.(m,target)){m.blocked='door';return;}
        if(!special&&m.terrain&&m.stalls>=2&&(m.editCount??0)<16&&now>=(m.editAfter??0)){
          const e=fallback(m,target);
          if(e){m.editAfter=now+2.4;m.editing={...e,end:now+.55,origin:{x:m.x,y:m.y,z:m.z}};m.swingAt=now;m.yaw=toward(m,{x:e.bx+.5,z:e.bz+.5});}
        }
      }else m.stalls=0;
    }
    if(q&&helper&&q!==target&&!q.action&&groundedNow&&!swimming&&now>=(m.cornerAt??0)){
      m.cornerAt=now+.115;
      // Keep the grid search for terrain, but follow a swept chord through open corners.
      // Never skip the start of a climb, jump, swim, or a change of floor height.
      for(let i=m.index+1;i<Math.min(m.index+4,m.route?.length??0);i++){
        const p=m.route[i];if(p.action||Math.abs(p.y-m.y)>.09||distance(m,p)>3.5)break;
        const half={x:(m.x+p.x)*.5,y:m.y,z:(m.z+p.z)*.5};
        if(occupied(p)||occupied(half)||!canWalkLevel(m,p))break;
        q=p;m.index=i;
      }
    }
    if(!q){m.walkPace=Math.max(0,(m.walkPace??0)-dt*18);m.blocked=(m.stalls??0)>=2?'path':null;m.motion=swimming?'swim':attached?'climb':m.navStep?(m.navStep.up?'jump':'fall'):'idle';return;}
    if(distance(m,q)>.02)m.yaw=toward(m,q);
    else if(q.action==='climb'){
      const w=wall(m);if(w)m.yaw=Math.atan2(w[0],-w[1]);
    }
    if(q.action){
      const valid=q.action==='swim'?wet(m)||wet(q):q.action==='jump'?stand(m)&&stand(q):!!wall(m)&&(!!wall(q)||stand(q));
      if(!valid||!swept(m,q)){m.route=null;m.gripUntil=0;m.next=now+.25;return;}
      const from={x:m.x,y:m.y,z:m.z};
      m.motion=q.action==='mount'?'climb':q.action;
      m.segment={from,to:q,t:0,duration:Math.max(.17,Math.hypot(distance(m,q),q.y-m.y)/((q.action==='climb'||q.action==='mount')?2.7:q.action==='jump'?4.7:3))};
      return;
    }
    const d=distance(m,q);
    if(d<.025&&Math.abs(m.y-q.y)<.1){if(q!==target)m.index++;return;}
    const desired=helper?(target.kind==='yield'?4.4:target.kind==='work'?4.5:leaderGap>9?8.35:leaderGap>5?6.3:3.95):m.role==='hunter'?5.35:gap>7?5.8:4.1;
    let speed=desired;
    if(helper&&!swimming&&!attached){
      const braking=gap<settle+.62?Math.max(1.4,Math.sqrt(Math.max(.02,gap-settle)*24)):desired;
      const want=Math.min(desired,braking),pace=m.walkPace??0;
      speed=m.walkPace=Math.max(.9,pace+Math.max(-22*dt,Math.min(18*dt,want-pace)));
    }
    const f=Math.min(1,dt*speed/Math.max(.001,d));
    const next=mover.move(m,(q.x-m.x)*f,(q.z-m.z)*f,shape);
    if(!next||occupied(next)){m.route=null;m.next=now+.25;m.motion='idle';if(helper)m.stalls=(m.stalls??0)+1;return;}
    m.gaitPhase+=distance(m,next)*2.25;
    beginMobStep(m,m.y,next.y);
    Object.assign(m,next);m.moving=true;m.motion=(m.navStep?.up?'jump':m.navStep?'fall':speed>5?'run':'walk');
  }
  const canWalkLevel=(m,p)=>{
    const at=walk.move(m,p.x-m.x,p.z-m.z,helperSpec);
    return !!at&&distance(at,p)<.06&&Math.abs(at.y-m.y)<.06;
  };
  function woodRoute(m,q,leader){
    const safe=p=>!(Math.abs(p.y-leader.y)<.84&&distance(p,leader)<.78&&distance(p,leader)<distance(m,leader)-.005);
    if(!saferStand(q)||!safe(q))return null;
    const path=cautiousWalk.findPath(m,q.x,q.z,helperSpec,safe,104,{
      y:q.y,range:9,reach:.65,extraEdges:(a,visit,opts)=>extras(a,visit,opts,false),
      acceptTarget:p=>Math.abs(p.y-q.y)<.12&&(distance(p,q)<.07||canWalkLevel(p,q))
    });
    const end=path.at(-1);
    if(!end||Math.abs(end.y-q.y)>.12||distance(end,q)>.66||distance(end,q)>.07&&!canWalkLevel(end,q))return null;
    return path;
  }
  return {tick,stand,saferStand,wet,clear,canWalkLevel,woodRoute,recoverEmbedded};
}
