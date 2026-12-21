export function surveyChunks(origin,area){
  const x=Math.floor(origin.x/16),z=Math.floor(origin.z/16);
  const candidates=[];
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
    const cx=x+dx,cz=z+dz;
    if(area){
      const x0=cx*16,z0=cz*16;
      const px=Math.max(x0+.5,Math.min(x0+15.5,area.x)),pz=Math.max(z0+.5,Math.min(z0+15.5,area.z));
      if(Math.hypot(px-area.x,pz-area.z)>area.radius)continue;
    }
    candidates.push({cx,cz,key:cx+','+cz,dist:dx*dx+dz*dz});
  }
  return candidates.sort((a,b)=>a.dist-b.dist||a.cz-b.cz||a.cx-b.cx);
}
export function surveyCells(chunk,start){
  const x=chunk.cx*16,z=chunk.cz*16;
  return Array.from({length:256},(_,i)=>({x:x+i%16,z:z+Math.floor(i/16)}))
    .sort((a,b)=>(a.x+.5-start.x)**2+(a.z+.5-start.z)**2-(b.x+.5-start.x)**2-(b.z+.5-start.z)**2||a.z-b.z||a.x-b.x);
}
export const validSurveyKey=k=>typeof k==='string'&&/^-?\d{1,6},-?\d{1,6}$/.test(k);
export function validSurvey(s){
  return !!s&&[s.x,s.y,s.z].every(v=>Number.isFinite(v)&&Math.abs(v)<1e6)&&
    ['wood','ore','stone'].every(k=>Array.isArray(s[k])&&s[k].length<=1000000&&s[k].every(validSurveyKey)&&new Set(s[k]).size===s[k].length);
}

// Enumerate each annulus clockwise, keeping only the current ring in memory.
export function* outwardChunks(origin){
  const x=Math.floor(origin.x/16),z=Math.floor(origin.z/16);
  yield {cx:x,cz:z,key:x+','+z};
  for(let r=1;r<125000;r++){
    const ring=[];
    for(let a=-r;a<=r;a++){
      const hi=Math.floor(Math.sqrt(r*r-a*a));
      const lo=Math.abs(a)>=r?0:Math.floor(Math.sqrt((r-1)**2-a*a))+1;
      for(let b=lo;b<=hi;b++)for(const dz of b?[b,-b]:[0]){
        const cx=x+a,cz=z+dz;
        if(Math.abs(cx)>=62500||Math.abs(cz)>=62500)continue;
        ring.push({cx,cz,key:cx+','+cz,angle:Math.atan2(dz,a)});
      }
    }
    yield* ring.sort((a,b)=>a.angle-b.angle);
  }
}
