// Plan a one-block descent per column. Leave the stair floor intact and
// open the high cell first so the miner can return along the same route.
export function mineSteps(target,top,read,safe,canCut){
  const depth=top-target.y;
  if(depth<1||depth>16)return null;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const steps=[],floors=[];
    let ok=true;
    for(let i=depth;i>=0&&ok;i--){
      const x=target.x+dx*i,z=target.z+dz*i,y=target.y+i;
      const q={x:x+dx+.5,y:y+1.001,z:z+dz+.5};
      if(i===depth&&!safe(q)||!canCut(x,y-1,z,true)){ok=false;break;}
      floors.push({x,y:y-1,z});
      for(let h=2;h>=0;h--){
        const p={x,y:y+h,z},type=read(x,y+h,z);
        if(!type)continue;
        if(!canCut(x,p.y,z,false)){ok=false;break;}
        steps.push({p,q,type,stair:true});
      }
    }
    const last=steps.at(-1)?.p;
    if(ok&&last?.x===target.x&&last.y===target.y&&last.z===target.z){
      steps.floors=floors;return steps;
    }
  }
  return null;
}
