import {crossing,portalAcross,portalPoint,portalSide,portalVector} from './portals.js?v=pair1';

// Find only the first linked surface on this physical ray. A second surface
// may stop a remote edit, but must never start another hop.
export function portalRay(index,origin,dir,limit,pad=0){
  let best=null;
  for(const a of index.nearby(origin[0],origin[2],Math.min(limit,16)+pad)){
    const start=portalSide(a,origin[0],origin[2]),speed=a.nx*dir[0]+a.nz*dir[2];
    if(Math.abs(speed)<1e-8)continue;
    const distance=-start/speed;
    if(distance<0||distance>limit||best&&distance>=best.distance)continue;
    const point=origin.map((n,i)=>n+dir[i]*distance),y=point[1]-a.y-1;
    if(Math.abs(portalAcross(a,point[0],point[2]))+pad>a.width/2||y<pad||y>a.height-pad)continue;
    const b=index.next(a);if(!b)continue;
    best={source:a,destination:b,distance,point,side:speed<0?1:-1};
  }
  return best;
}
export function portalSegment(index,from,to){
  const delta=to.map((n,i)=>n-from[i]),length=Math.hypot(...delta);
  if(length<1e-8)return null;
  return portalRay(index,from,delta.map(n=>n/length),length);
}
export function portalEditRay(hit,dir,reach){
  const a=hit.source,b=hit.destination,at=portalPoint(a,b,hit.point),direction=portalVector(a,b,dir);
  if(Math.abs(portalAcross(b,at[0],at[2]))>b.width/2-.002||at[1]<b.y+1||at[1]>b.y+1+b.height)return null;
  const remaining=reach-hit.distance-.004;
  if(remaining<=0)return null;
  return {origin:at.map((n,i)=>n+direction[i]*.004),direction,remaining};
}
export function portalDropMotion(index,from,to,velocity,radius,prepare,hits){
  const delta=to.map((n,i)=>n-from[i]),length=Math.hypot(...delta);
  if(length<1e-8)return null;
  const p=portalRay(index,from,delta.map(n=>n/length),length,radius);
  if(!p)return null;
  // Defer an exact endpoint until the next substep, when the side is clear.
  if(p.distance>=length-1e-8)return null;
  const a=p.source,b=p.destination,lower=v=>[v[0],v[1]-radius,v[2]];
  const step=crossing(a,b,lower(from),lower(to),radius,radius*2);
  if(step){
    const center=v=>[v[0],v[1]+radius,v[2]];
    const exit=center(step.exit);
    prepare(b,exit);
    const begin=center(step.at),span=Math.hypot(...exit.map((n,i)=>n-begin[i]));
    const n=Math.max(1,Math.ceil(span/.10));
    let clear=true;
    for(let i=0;i<=n;i++)if(hits(...begin.map((x,k)=>x+(exit[k]-x)*i/n))){clear=false;break;}
    if(clear)return {at:exit,velocity:portalVector(a,b,velocity),transferred:true};
  }
  // A shut or smaller exit keeps the original item on the sending side.
  const gap=.02*p.side,dot=velocity[0]*a.nx+velocity[2]*a.nz;
  return {at:[p.point[0]+a.nx*gap,p.point[1],p.point[2]+a.nz*gap],
    velocity:[velocity[0]-1.38*dot*a.nx,velocity[1],velocity[2]-1.38*dot*a.nz],transferred:false};
}

