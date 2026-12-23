// CPM Light reads the actual voxel channels, not the directional shadow buffer.
const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const clamp=n=>Math.max(0,Math.min(15,Math.round(n||0)));
const key=(x,y,z)=>x+','+y+','+z;
function referenceCpmVoxelBlockLight(x,y,z,emitters,opaque){
  const sources=[],lookup=new Map();
  for(const s of emitters){
    const level=clamp(s.level);
    if(Math.abs(s.x-x)+Math.abs(s.y-y)+Math.abs(s.z-z)>=level)continue;
    sources.push(s);lookup.set(key(s.x,s.y,s.z),level);
  }
  if(!sources.length)return 0;
  const root=key(x,y,z),queue=[[x,y,z,0]],seen=new Set([root]);
  let strongest=lookup.get(root)??0;
  for(let i=0;i<queue.length;i++){
    const [a,b,c,d]=queue[i],n=d+1;
    if(n+strongest>=15)break;
    for(const [dx,dy,dz] of dirs){
      const u=a+dx,v=b+dy,w=c+dz,k=key(u,v,w);
      if(seen.has(k))continue;seen.add(k);
      const source=lookup.get(k)??0;
      strongest=Math.max(strongest,source-n);
      if(!sources.some(s=>s.level-n-Math.abs(s.x-u)-Math.abs(s.y-v)-Math.abs(s.z-w)>strongest)||opaque(u,v,w))continue;
      queue.push([u,v,w,n]);
    }
  }
  return strongest;
}
// The meter only reaches 14 cells from the sample. Use a small local
// integer grid, retain the reference for nonstandard inputs.
export function cpmVoxelBlockLight(x,y,z,emitters,opaque){
  if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||!Number.isSafeInteger(z)||
    Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e9)return referenceCpmVoxelBlockLight(x,y,z,emitters,opaque);
  const N=31,L=N*N,C=15*(L+N+1),SIZE=N*L;
  const sources=[],lookup=new Map();
  for(const s of emitters){
    const level=clamp(s.level);
    if(Math.abs(s.x-x)+Math.abs(s.y-y)+Math.abs(s.z-z)>=level)continue;
    if(!Number.isSafeInteger(s.x)||!Number.isSafeInteger(s.y)||!Number.isSafeInteger(s.z)||!Number.isInteger(s.level)||s.level<1||s.level>15)
      return referenceCpmVoxelBlockLight(x,y,z,emitters,opaque);
    const a=s.x-x,b=s.y-y,c=s.z-z;
    sources.push([a,b,c,level]);lookup.set(C+a+b*N+c*L,level);
  }
  if(!sources.length)return 0;
  const seen=new Uint8Array(SIZE),queue=[C*16];seen[C]=1;
  let strongest=lookup.get(C)??0;
  for(let i=0;i<queue.length;i++){
    const packed=queue[i],k=packed>>4,n=(packed&15)+1;
    if(n+strongest>=15)break;
    const c=Math.floor(k/L)-15,rest=k-(c+15)*L,b=Math.floor(rest/N)-15,a=rest-(b+15)*N-15;
    for(const [dx,dy,dz] of dirs){
      const u=a+dx,v=b+dy,w=c+dz,j=k+dx+dy*N+dz*L;
      if(seen[j])continue;seen[j]=1;
      strongest=Math.max(strongest,(lookup.get(j)??0)-n);
      let possible=false;
      for(const [sx,sy,sz,level] of sources)if(level-n-Math.abs(sx-u)-Math.abs(sy-v)-Math.abs(sz-w)>strongest){possible=true;break;}
      if(!possible||opaque(x+u,y+v,z+w))continue;
      queue.push(j*16+n);
    }
  }
  return strongest;
}
export function cpmLightChannels(rawSky,blockLight,daylight=1){
  const dark=Math.round(11*(1-Math.max(0,Math.min(1,daylight))));
  const sky=Math.max(0,clamp(rawSky)-dark),block=clamp(blockLight);
  return {sky,block,value:Math.max(sky,block)};
}
