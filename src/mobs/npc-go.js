const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function companionGoPoint(hit,m,{ground,stand,occupied}){
  if(!hit||hit.platform||hit.portal||hit.fluid||hit.normal?.[1]!==1||
    ![hit.x,hit.y,hit.z].every(Number.isSafeInteger))return null;
  const p={x:hit.x+.5,y:hit.y+1.001,z:hit.z+.5,kind:'go'};
  if(gap(p,m)>18||Math.abs(p.y-m.y)>8||!ground(hit)||!stand(p)||occupied(p,m))return null;
  return p;
}
const routeReset=m=>{m.route=m.goal=m.editing=null;m.next=m.stalls=0;};
export function companionGoStart(m,point,now){
  const priorWait=m.goJob?.priorWait??!!m.wait;
  m.goJob={point,priorWait,end:now+16,checkAt:now};
  m.wait=false;routeReset(m);
}
export function companionGoStop(m){
  if(!m.goJob)return false;
  m.goJob=null;routeReset(m);return true;
}
export function companionGoStep(m,now,stand){
  const job=m.goJob;if(!job)return null;
  if(!m.segment&&gap(m,job.point)<=.54&&Math.abs(m.y-job.point.y)<.24&&stand(m)){
    companionGoStop(m);m.wait=true;return {arrived:true};
  }
  if(now>=job.end||m.stalls>=4||now>=job.checkAt&&!stand(job.point)){
    companionGoStop(m);m.wait=job.priorWait;return {failed:true};
  }
  if(now>=job.checkAt)job.checkAt=now+.33;
  return {target:job.point};
}
