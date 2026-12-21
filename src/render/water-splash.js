// Find a visible free waterline near the swimmer, not an air pocket boundary.
export function waterlineForSplash(p,water,ambient,blocked=()=>false){
  for(const [dx,dz] of [[0,0],[-.22,0],[.22,0],[0,-.22],[0,.22]]){
    const x=p.x+dx,z=p.z+dz,feet=p.y+.08;
    let low=feet;
    if(!water(x,low,z)||!ambient(x,low,z))continue;
    for(let i=1;i<=10;i++){
      let high=feet+i*.18;
      if(ambient(x,high,z)){low=high;continue;}
      for(let n=0;n<8;n++){const mid=(low+high)*.5;if(ambient(x,mid,z))low=mid;else high=mid;}
      const y=(low+high)*.5;
      if(!water(x,y-.018,z)||blocked(x,y+.035,z))break;
      return {x,y,z};
    }
  }
  return null;
}
