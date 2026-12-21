// Connected texture keys use four UV-space edges and optional inside corners.
const corners=[[0,2],[1,2],[1,3],[0,3]],prefix='glass_join_';
const keys=[];
for(let mask=1;mask<256;mask++){
  const edges=mask&15;
  if(edges&&corners.every(([a,b],i)=>!(mask&(16<<i))||Boolean(edges&(1<<a))&&Boolean(edges&(1<<b))))keys.push(prefix+mask);
}
export const CONNECTED_GLASS_TILES=keys;
export const isConnectedGlassTile=name=>name.startsWith(prefix);
export function connectedGlassTile(face,x,y,z,same){
  const c=face.corners,delta=(i,j)=>c[i].map((n,a)=>n-c[j][a]);
  const d=[delta(0,1),delta(1,0),delta(3,0),delta(0,3)];
  const outward=face.delta;
  const joins=(dx,dy,dz)=>same(x+dx,y+dy,z+dz)&&!same(x+dx+outward[0],y+dy+outward[1],z+dz+outward[2]);
  let mask=0;
  for(let i=0;i<4;i++)if(joins(...d[i]))mask|=1<<i;
  for(const [i,[a,b]] of corners.entries())if((mask&(1<<a))&&(mask&(1<<b))&&!joins(...d[a].map((n,j)=>n+d[b][j])))mask|=16<<i;
  return mask?prefix+mask:'clear_glass';
}
export function paintConnectedGlass(canvas,base,name){
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=false;g.drawImage(base,0,0,16,16);
  const original=g.getImageData(0,0,16,16),out=g.getImageData(0,0,16,16),mask=Number(name.slice(prefix.length));
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const xEdge=x===0?0:x===15?1:-1,yEdge=y===0?2:y===15?3:-1;
    const joinX=xEdge>=0&&mask&(1<<xEdge),joinY=yEdge>=0&&mask&(1<<yEdge);
    if(!joinX&&!joinY)continue;
    if(joinX&&joinY&&mask&(16<<corners.findIndex(([a,b])=>a===xEdge&&b===yEdge)))continue;
    const i=4*(y*16+x),sx=joinX?(x===0?1:14):x,sy=joinY?(y===0?1:14):y,j=4*(sy*16+sx);
    out.data.set(original.data.subarray(j,j+4),i);
  }
  g.putImageData(out,0,0);return canvas;
}
