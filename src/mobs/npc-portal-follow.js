// The player creates a route ticket only after a real linked crossing.
// It never moves a companion until its own body reaches the same portal.
import {portalSide,portalAcross} from '../world/portals.js?v=pair1';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const center=p=>({x:p.cx,y:p.y+1.001,z:p.cz});
const resetRoute=m=>{m.route=null;m.goal=null;m.next=0;m.stalls=0;m.editing=null;};
export function createNpcPortalFollow({link,stand,clear,keep,travel,safeExit}){
  function cancel(m){
    if(!m.portalTrail?.length)return;
    m.portalTrail=null;m.portalStep=null;resetRoute(m);
  }
  function record(actors,hit,now){
    if(!hit?.source||!hit.destination)return;
    const {source,destination,side}=hit;
    for(const m of actors){
      if(m.role!=='helper'||m.wait)continue;
      const trail=m.portalTrail??[],last=trail.at(-1);
      if(last&&last.source.id===destination.id&&last.destination.id===source.id&&last.side===side){
        trail.pop();
        if(!trail.length){m.portalTrail=null;m.portalStep=null;resetRoute(m);}
        continue;
      }
      const origin=last?center(last.destination):m,entry=center(source);
      if(trail.length>=3||distance(origin,entry)>13.5||Math.abs(origin.y-entry.y)>7)continue;
      if(!trail.length){resetRoute(m);m.portalStep=null;}
      trail.push({source,destination,side,expires:now+25});
      m.portalTrail=trail;
      keep(m,source,destination);
    }
  }
  function plan(m,dt,now){
    const ticket=m.portalTrail?.[0];
    if(!ticket)return null;
    const {source:a,destination:b,side}=ticket;
    if(m.wait||ticket.expires<=now||!link(a,b)){cancel(m);return null;}
    if(now>=(ticket.keepAfter??0)){ticket.keepAfter=now+.35;keep(m,a,b);}
    const y=a.y+1.001,span=Math.min(a.width,b.width)/2;
    const x=portalSide(a,m.x,m.z)*side,across=portalAcross(a,m.x,m.z);
    const point=(d,u)=>({x:a.cx+a.nx*side*d+a.rx*u,y,z:a.cz+a.nz*side*d+a.rz*u});
    if(!m.portalStep){
      if(!m.segment&&x>.004&&x<1.68&&Math.abs(across)<span-.36&&Math.abs(m.y-y)<.045){
        m.portalStep={across};resetRoute(m);
      }else{
        if(!ticket.goal||!stand(ticket.goal)||now>=(ticket.repick??0)&&(m.stalls??0)>=2){
          ticket.repick=now+.75;
          const slots=Array.from({length:Math.floor(span-.35)*2+1},(_,i)=>i-Math.floor(span-.35)).sort((i,j)=>Math.abs(i-across)-Math.abs(j-across));
                    if(ticket.goal&&(m.stalls??0)>=2){
            const prior=portalAcross(a,ticket.goal.x,ticket.goal.z),i=slots.indexOf(prior);
            if(i>=0)slots.push(...slots.splice(i,1));
          }
          ticket.goal=null;
          for(const u of slots)if(stand(point(1,u))){ticket.goal={...point(1,u),kind:'portal'};break;}
        }
        // Pose stays on this side; normal pathfinding may walk around the frame.
        return {target:ticket.goal??{...point(1.1,0),kind:'portal'}};
      }
    }
    if(m.segment)return {target:ticket.goal??{...point(1,0),kind:'portal'}};
    m.motion='idle';m.moving=false;
    if(now<(ticket.tryAfter??0))return {handled:true};
    if(x<-.005||x>1.70||!stand(m)){m.portalStep=null;resetRoute(m);return {target:ticket.goal??{...point(1,0),kind:'portal'}};}
    const next=point(Math.max(-.095,x-Math.min(dt*3.8,.195)),m.portalStep.across);
    if(!clear(next)){m.portalStep=null;resetRoute(m);ticket.repick=now+.3;return {handled:true};}
    m.yaw=Math.atan2(-a.nx*side,a.nz*side);
    if(portalSide(a,next.x,next.z)*side>0){
      if(!stand(next)){m.portalStep=null;resetRoute(m);return {handled:true};}
      m.gaitPhase+=distance(m,next)*2.25;Object.assign(m,next);m.motion='walk';m.moving=true;
      return {handled:true};
    }
    const result=travel(m,next,a,b);
    if(!result||result.blocked||result.pending||!safeExit(result.exit,m)){
      ticket.tryAfter=now+.30;
      return {handled:true};
    }
    const [px,py,pz]=result.exit;
    Object.assign(m,{x:px,y:py,z:pz,yaw:result.turn(m.yaw),navStep:null,navVisualY:0,segment:null,fall:0,portalStep:null});
    m.portalTrail.shift();if(!m.portalTrail.length)m.portalTrail=null;
    m.helperGoal=m.helperMark=null;m.helperTrailSeq=0;m.close=false;
    resetRoute(m);
    return {handled:true,crossed:true};
  }
  return {record,plan,cancel};
}
