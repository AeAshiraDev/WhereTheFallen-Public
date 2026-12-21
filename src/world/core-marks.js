import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const validCorePoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger)
  &&Math.abs(p[0])<=999980&&Math.abs(p[2])<=999980&&p[1]>0&&p[1]<=WORLD_CEILING;
export const coreMarkKey=p=>p.join(',');
const bound=(n,a,b)=>Math.max(a,Math.min(b,Math.floor(n)));
export function validCoreMarkPrefs(raw){
  if(!Array.isArray(raw))return [];
  const seen=new Set(),out=[];
  for(const [point,name,color,icon,hidden] of raw.filter(r=>Array.isArray(r)&&r.length===5).slice(0,1024)){
    if(!validCorePoint(point)||typeof name!=='string'||name.trim().length>40||
      !/^#[0-9a-f]{6}$/i.test(color)||!['core','diamond','flag','star','camp','danger'].includes(icon)||typeof hidden!=='boolean')continue;
    const key=coreMarkKey(point);if(seen.has(key))continue;
    seen.add(key);out.push([point,name.trim(),color.toLowerCase(),icon,hidden]);
  }
  return out;
}
export function makeCoreMark(point,pos,details,live=false,onboard=false){
  return {kind:'core',coreKey:coreMarkKey(point),coreOrigin:point,x:bound(pos[0],-999980,999980),y:bound(pos[1],0,WORLD_CEILING),z:bound(pos[2],-999980,999980),
    ...(live?{liveCenter:pos,onboard}:{}),
    name:details?.[1]||'Vehicle Core',color:details?.[2]||'#4ee6ff',icon:details?.[3]||'core',hidden:details?.[4]===true};
}
