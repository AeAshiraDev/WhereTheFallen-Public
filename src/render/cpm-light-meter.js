// CPM Light reads the actual voxel channels, not the directional shadow buffer.
const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const clamp=n=>Math.max(0,Math.min(15,Math.round(n||0)));
const key=(x,y,z)=>x+','+y+','+z;
export function cpmVoxelBlockLight(x,y,z,emitters,opaque){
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
export function cpmLightChannels(rawSky,blockLight,daylight=1){
  const dark=Math.round(11*(1-Math.max(0,Math.min(1,daylight))));
  const sky=Math.max(0,clamp(rawSky)-dark),block=clamp(blockLight);
  return {sky,block,value:Math.max(sky,block)};
}
