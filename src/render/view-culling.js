
export function viewPlanes(projection,view){
  const m=new Float64Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=projection[k*4+r]*view[c*4+k];
  return [0,1,2].flatMap(i=>[-1,1].map(s=>[m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]]));
}
export function boxInView(planes,x0,y0,z0,x1,y1,z1){
  for(const [a,b,c,d] of planes)if(a*(a>=0?x1:x0)+b*(b>=0?y1:y0)+c*(c>=0?z1:z0)+d<0)return false;
  return true;
}
export function* meshBounds(data,stride=10){
  if(!data.length)return null;
  let a=Infinity,b=Infinity,c=Infinity,x=-Infinity,y=-Infinity,z=-Infinity;
  for(let i=0;i<data.length;i+=stride){
    const px=data[i],py=data[i+1],pz=data[i+2];
    if(px<a)a=px;if(py<b)b=py;if(pz<c)c=pz;
    if(px>x)x=px;if(py>y)y=py;if(pz>z)z=pz;
    if(i&&i%(stride*12288)===0)yield;
  }
  // Animated panels can extend slightly beyond a still frame.
  const pad=.45;
  return [a-pad,b-pad,c-pad,x+pad,y+pad,z+pad];
}
export function chunkInView(planes,c,b,ox,oz){
  if(!b)return true;
  const x=c.originX-ox,z=c.originZ-oz;
  return boxInView(planes,b[0]+x,b[1],b[2]+z,b[3]+x,b[4],b[5]+z);
}

// Static 16x16x16 terrain sections share their chunk's vertex buffer.
// Only exact padded mesh bounds, never nominal section bounds, decide visibility.
export function hiddenSections(planes,chunk,ox,oz){
  let hidden=null;
  for(const section of chunk.terrainSections??[]){
    if(chunkInView(planes,chunk,section.bounds,ox,oz))continue;
    (hidden??=[]).push(section);
  }
  return hidden;
}
export function drawOutsideSections(first,count,hidden,draw){
  if(!hidden?.length){if(count>0)draw(first,count);return;}
  const end=first+count;
  for(const {first:start,count:length} of hidden){
    if(start>=end)break;
    const stop=start+length;
    if(stop<=first)continue;
    if(start>first)draw(first,start-first);
    first=stop;
    if(first>=end)return;
  }
  if(end>first)draw(first,end-first);
}
export function unionMeshBounds(a,b){
  if(!a||!b)return a??b;
  return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),
          Math.max(a[3],b[3]),Math.max(a[4],b[4]),Math.max(a[5],b[5])];
}
