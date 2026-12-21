const filters=new Set(['all','wood','mineral']);
export const validGroundFilter=f=>filters.has(f);
const bounded=n=>Number.isSafeInteger(n)&&Math.abs(n)<1e6;
export const groundKey=(x,y,z)=>[x,y,z].join(',');
export function validGroundZone(q){
  return q&&[q.x,q.y,q.z,q.x1,q.z1].every(bounded)&&q.y>=0&&q.y<512&&
    q.x1>=q.x&&q.z1>=q.z&&q.x1-q.x<6&&q.z1-q.z<6&&validGroundFilter(q.filter);
}
export const groundOverlap=(a,b)=>a.y===b.y&&a.x<=b.x1&&b.x<=a.x1&&a.z<=b.z1&&b.z<=a.z1;
export function validGroundZones(value){
  return value===undefined||Array.isArray(value)&&value.length<=12&&value.every((q,i)=>validGroundZone(q)&&!value.slice(0,i).some(p=>groundOverlap(q,p)));
}
export function makeGroundZone(a,b,filter){
  if(!a||!b||a.y!==b.y)return null;
  const q={x:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),y:a.y,z:Math.min(a.z,b.z),z1:Math.max(a.z,b.z),filter};
  return validGroundZone(q)?q:null;
}
export const groundAt=(zones,p)=>zones.find(q=>p.y===q.y&&p.x>=q.x&&p.x<=q.x1&&p.z>=q.z&&p.z<=q.z1);
export function* groundCells(q){
  for(let z=q.z;z<=q.z1;z++)for(let x=q.x;x<=q.x1;x++)yield {x,y:q.y,z,ground:true};
}
