// One deterministic ritual per eligible hall. The opened gate and claimed cache are ordinary saved edits.
export const RITUAL_ALTAR='shadow_altar',RITUAL_SEAL='shadow_seal',RITUAL_CACHE='shadow_cache';
export const RITUAL_BLOCKS=Object.freeze({
  [RITUAL_ALTAR]:'Veiled Altar',[RITUAL_SEAL]:'Sealed Stone',[RITUAL_CACHE]:'Echo Reliquary'
});
export function ritualPlan(site){
  if(site?.kind!=='ritual')return null;
  const {x,y,z,dx,dz,layout}=site;
  const at=(u,h,v)=>[x+u*dx-v*dz,y+h,z+u*dz+v*dx];
  return {at,altar:at(6,0,2),gate:[at(7,-1,3),at(7,-1,4)],cache:at(11,-3,3),layout};
}
export function stampRitual(site,put){
  const r=ritualPlan(site);if(!r)return;
  // Two-wide stairs, with a shallow hidden room below the hall's undisturbed floor.
  for(let u=7;u<=12;u++)for(let v=2;v<=5;v++){
    const floor=-Math.min(3,u-6)-1,aisle=v>=3&&v<=4&&u<10;
    const room=u>=10&&u<=12&&v>=3&&v<=4;
    put(u,floor,v,'slate');
    if(aisle||room){
      put(u,floor+1,v,null);put(u,floor+2,v,null);
      if(aisle&&u<9)put(u,floor+3,v,null);
      if(room)put(u,-1,v,'basalt');
    }else for(let h=-3;h<=-1;h++)put(u,h,v,'basalt');
  }
  for(let v=2;v<=5;v++)for(let h=-3;h<=-1;h++)put(13,h,v,'basalt');
  for(let v=3;v<=4;v++){
    put(6,0,v,null);put(6,1,v,null);put(6,-1,v,'slate');
    put(7,0,v,null);put(7,1,v,null);put(7,-1,v,RITUAL_SEAL);
  }
  put(6,-1,2,'basalt');put(6,0,2,RITUAL_ALTAR);put(6,1,2,null);
  put(11,-3,3,RITUAL_CACHE);
  put(12,-4,4,['witchglass_amber','witchglass_ice','witchglass_rose'][r.layout]);
}
const same=(a,x,y,z)=>a[0]===x&&a[1]===y&&a[2]===z;
export function ritualAt(siteAt,cell,profile,x,y,z,type){
  if(type!==RITUAL_ALTAR&&type!==RITUAL_CACHE)return null;
  // The architecture stays inside its 96x96 seed cell.
  const r=ritualPlan(siteAt(Math.floor(x/cell),Math.floor(z/cell),profile));
  return r&&same(type===RITUAL_ALTAR?r.altar:r.cache,x,y,z)?r:null;
}
export const ritualOpen=(r,read)=>r.gate.every(p=>read(...p)!==RITUAL_SEAL);
export function ritualAction(r,type,{read,hidden,weather=true,edit,award}){
  if(!r)return null;
  const opened=ritualOpen(r,read);
  if(type===RITUAL_ALTAR){
    if(opened)return 'open';
    if(!hidden&&weather)return 'dormant';
    for(const p of r.gate)if(read(...p)===RITUAL_SEAL)edit(...p,null);
    return 'unsealed';
  }
  if(type!==RITUAL_CACHE||read(...r.cache)!==RITUAL_CACHE)return null;
  if(!opened)return 'sealed';
  if(!award())return 'full';
  edit(...r.cache,'basalt');
  return 'claimed';
}
export function drawRitualTile(id,g){
  if(!Object.hasOwn(RITUAL_BLOCKS,id))return false;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  rect(0,0,16,16,'#25232b');rect(0,0,16,1,'#50475a');rect(0,15,16,1,'#15151b');
  for(let n=0;n<37;n++)rect(n*59%16,1+n*97%14,1+(n%3===1),1,n%3?'#322e39':'#3c3544');
  if(id===RITUAL_SEAL){
    for(let y=2;y<15;y++)rect(7+(y%6<3?1:0),y,1,1,'#14131a');
    for(let x=2;x<15;x++)rect(x,3+(x%5<2?1:0),1,1,'#635258');
  }else{
    const ink=id===RITUAL_CACHE?'#c5a46d':'#736477',core=id===RITUAL_CACHE?'#ecd49b':'#8c788b';
    for(let n=0;n<13;n++){const k=6-Math.abs(n-6);rect(7-k,n+2,1,1,ink);rect(8+k,n+2,1,1,ink)}
    for(const [x,y,w,h] of [[7,5,2,3],[5,7,6,1],[7,8,2,4],[4,11,2,1],[10,11,2,1]])rect(x,y,w,h,core);
  }
  return true;
}
