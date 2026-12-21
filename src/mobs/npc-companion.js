// Grounded player footsteps, not camera yaw. One short trail per local world.
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const level=(a,b,h=.64)=>Math.abs(a.y-b.y)<h;
const centered=(x,y,z)=>({x:Math.floor(x)+.5,y:Math.round(y)+.001,z:Math.floor(z)+.5});
const formationSlots=[[2.35,1.65],[2.35,-1.65],[4.4,1.65],[4.4,-1.65]];
const fileSlots=[[2,0],[4,0],[6,0],[8,0]];
const ready=(m,p)=>m.role==='helper'&&!m.wait&&!m.restorePending&&!m.fetchJob&&!m.workJob&&(!m.colony||m.colony.mode==='off'&&!m.colony.returning)&&!m.goJob&&!m.portalTrail?.length&&
  level(m,p,1.05)&&gap(m,p)<18;
export function createCompanionFollow(canStand,canUseFormation=canStand){
  const trail=[];let prev=null,time=0,heading=null,moving=false,nextSeq=0,nextSample=0,epoch=0;
  const formation=new Map();
  let formationAfter=0,formationKey='';
  function reset(){formation.clear();formationAfter=0;formationKey='';epoch++;trail.length=0;prev=null;heading=null;moving=false;nextSeq=0;nextSample=0;}
  function observe(player,now){
    time=now;
    const dt=now-(prev?.at??now);
    if(prev&&(dt>1.8||gap(prev,player)>9||Math.abs(player.y-prev.y)>7))reset();
    if(prev&&dt>0){
      const dx=player.x-prev.x,dz=player.z-prev.z,d=Math.hypot(dx,dz);
      moving=d/dt>.75&&player.grounded!==false;
      if(moving){const x=dx/d,z=dz/d;
        if(!heading||heading.x*x+heading.z*z<.25)heading={x,z};
        else{const ax=heading.x*.66+x*.34,az=heading.z*.66+z*.34,n=Math.hypot(ax,az);heading={x:ax/n,z:az/n};}
      }
    }
    prev={x:player.x,y:player.y,z:player.z,at:now};
    while(trail.length&&(now-trail[0].at>42||trail.length>48))trail.shift();
    if(now<nextSample||!player.grounded)return;
    nextSample=now+.12;
    const p=centered(player.x,player.y,player.z),last=trail.at(-1);
    if((!last||gap(p,last)>1.2||!level(p,last))&&canStand(p))trail.push({...p,at:now,seq:++nextSeq});
  }
  function formations(p,others){
    const members=others.filter(m=>ready(m,p)).sort((a,b)=>a.id-b.id);
    const key=members.map(m=>m.id).join(':');
    if(key===formationKey&&time<formationAfter)return;
    formation.clear();formationAfter=time+.28;formationKey=key;
    if(members.length<2||!p.grounded)return;
    const h=heading??{x:0,z:-1};
    for(let i=0;i<members.length;i++){
      const primary=formationSlots[i];
      const tries=primary?[primary,[primary[0],primary[1]*1.65],...fileSlots]:fileSlots;
      for(const [back,side] of tries){
        const q=centered(p.x-h.x*back-h.z*side,p.y,p.z-h.z*back+h.x*side);
        if(gap(p,q)<1.55||!canUseFormation(q,p)||
          [...formation.values()].some(o=>gap(o,q)<1.45)||
          others.some(o=>!ready(o,p)&&!o.restorePending&&level(o,q)&&gap(o,q)<.92))continue;
        formation.set(members[i].id,{...q,kind:'formation'});break;
      }
    }
  }
  function target(m,p,others=[]){
    if(m.helperEpoch!==epoch){m.helperEpoch=epoch;m.helperGoal=m.helperMark=null;m.helperTrailSeq=0;m.helperFormationBlock=null;}
    if(p.grounded===false&&!p.npcSwimming){
      const last=trail.at(-1);
      if(last&&canStand(last)&&gap(last,m)>.8)return {...last,kind:'trail'};
      return {...m,kind:'park'};
    }
    const d=gap(m,p);
    const spacing=level(m,p),xp=m.x-p.x,zp=m.z-p.z;
    const front=heading?(xp*heading.x+zp*heading.z):0, across=heading?(-xp*heading.z+zp*heading.x):0;
    const blocking=spacing&&moving&&front>-.32&&front<3.2&&Math.abs(across)<.95;
    const tooClose=spacing&&d<1.13;
    formations(p,others);
    const slot=formation.get(m.id);
    if(slot&&(m.stalls??0)>=2&&m.goal?.kind==='formation')m.helperFormationBlock={...slot};
    if(!slot||m.helperFormationBlock&&gap(slot,m.helperFormationBlock)>1.5)m.helperFormationBlock=null;
    if(slot&&d<9&&!m.helperMark&&!m.helperFormationBlock){
      m.helperGoal=null;m.helperTrailSeq=0;return slot;
    }
    const hold=m.helperGoal;
    // A short commitment to either flank prevents changing sides each frame.
    if(hold&&time<hold.until&&gap(hold,p)>1.05&&gap(hold,p)<5.6&&level(hold,p)&&canStand(hold)){
      if(gap(m,hold)>.58)return hold;
      m.helperGoal=null;
    }
    if((blocking||tooClose)&&time>=(m.helperSlotAfter??0)){
      m.helperSlotAfter=time+.40;
      const h=heading??(d>.08?{x:-xp/d,z:-zp/d}:{x:0,z:-1});
      const preferred=Math.abs(across)>.2?Math.sign(across):m.id%2?1:-1;
      for(const side of [preferred,-preferred])for(const back of [1.65,2.6])for(const lateral of [1.85,2.65]){
        const q=centered(p.x-h.x*back-h.z*lateral*side,p.y,p.z-h.z*back+h.x*lateral*side);
        if(gap(q,p)<1.65||!canStand(q)||others.some(o=>o!==m&&level(o,q)&&gap(formation.get(o.id)??o.helperGoal??o,q)<.95))continue;
        return m.helperGoal={...q,kind:'yield',until:time+.98};
      }
    }
    // When a direct search dead-ends, reconnect to actual player footsteps.
    // Advance the cursor in order, without retrying a stale/unreachable mark forever.
    const quietlyNear=!moving&&spacing&&d>=1.32&&d<4.35&&!slot&&!m.helperMark&&
      (m.stalls??0)<2&&m.motion!=='fall'&&m.motion!=='climb';
    if(!quietlyNear){
      m.idleSince=null;m.idleRoam=null;
    }else{
      m.idleSince??=time;
      const idle=m.idleRoam;
      if(idle&&time<idle.until&&gap(idle,m)>.62&&canUseFormation(idle,p))return idle;
      m.idleRoam=null;
      if(time-m.idleSince>8.5&&time>=(m.idleNext??0)){
        m.idleNext=time+12+(m.id%4)*.9;
        const h=heading??{x:0,z:-1},side=m.id%2?1:-1;
        for(const i of [side,-side]){
          const q=centered(p.x-h.x*2.05-h.z*2.05*i,p.y,p.z-h.z*2.05+h.x*2.05*i);
          if(gap(m,q)<1.12||gap(m,q)>3.8||!canUseFormation(q,p)||
            others.some(other=>other!==m&&level(other,q)&&gap(other,q)<1.15))continue;
          return m.idleRoam={...q,kind:'roam',until:time+3.6};
        }
      }
    }
    if(d>1.25||!spacing){
      const previous=m.helperMark;
      if(previous&&gap(previous,m)<.85&&level(previous,m)){
        m.helperTrailSeq=previous.seq;m.helperMark=null;
      }else if(previous&&(time>=previous.until||(m.stalls??0)>=3)){
        m.helperTrailSeq=previous.seq;m.helperMark=null;m.stalls=1;
      }else if(previous&&trail.some(p=>p.seq===previous.seq)&&canStand(previous))return previous;
      if((m.stalls??0)>=2||m.helperTrailSeq){
        const newest=trail.at(-1)?.seq??0;
        const candidates=trail.filter(q=>q.seq>(m.helperTrailSeq??0)&&q.seq<newest&&q.at>=time-35&&
          gap(q,m)<12&&Math.abs(q.y-m.y)<=5&&(!level(q,m)||gap(q,m)>=1.05)&&canStand(q));
        const mark=m.helperTrailSeq?candidates[0]:candidates.reduce((best,q)=>
          !best||gap(q,m)+Math.abs(q.y-m.y)*1.5<gap(best,m)+Math.abs(best.y-m.y)*1.5?q:best,null);
        if(mark){m.stalls=0;return m.helperMark={...mark,kind:'trail',until:time+4};}
        m.helperTrailSeq=0;m.helperMark=null;
      }
    }else{m.helperMark=null;m.helperTrailSeq=0;}
    return p;
  }
  return {observe,target,reset};
}
