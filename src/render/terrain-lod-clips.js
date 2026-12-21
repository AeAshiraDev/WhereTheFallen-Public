// Identical parent and dither level: adjacent clips can be unioned, but
// an L-shaped set must never fill its missing corner.
export function mergeVistaClips(parts){
  if(parts.length<2){
    const p=parts[0];return p?[{x:p.x,z:p.z,w:p.size,h:p.size}]:[];
  }
  parts.sort((a,b)=>a.z-b.z||a.size-b.size||a.x-b.x);
  const rows=[];
  for(const p of parts){
    const last=rows[rows.length-1];
    if(last&&last.z===p.z&&last.h===p.size&&last.x+last.w===p.x)last.w+=p.size;
    else rows.push({x:p.x,z:p.z,w:p.size,h:p.size});
  }
  rows.sort((a,b)=>a.x-b.x||a.w-b.w||a.z-b.z);
  const result=[];
  for(const r of rows){
    const last=result[result.length-1];
    if(last&&last.x===r.x&&last.w===r.w&&last.z+last.h===r.z)last.h+=r.h;
    else result.push(r);
  }
  return result;
}
