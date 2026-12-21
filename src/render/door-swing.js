
export const DOOR_SWING_MS=235;
const QUARTER=Math.PI/2,clamp=x=>Math.max(0,Math.min(1,x));
export const doorMotionKey=(x,y,z)=>x+','+y+','+z;

export function doorFraction(motion,now){
  const t=clamp((now-motion.start)/motion.duration);
  return motion.from+(motion.to-motion.from)*(t*t*(3-2*t));
}
export function startDoorSwing(previous,open,now){
  const from=typeof previous==='boolean'?Number(previous):doorFraction(previous,now),to=Number(open);
  return {from,to,start:now,duration:Math.max(65,DOOR_SWING_MS*Math.abs(to-from))};
}
export function doorHinge(x,z,dir){
  const center=15/16;
  return [x+(dir===1||dir===2?1-center:center),z+(dir===2||dir===3?1-center:center)];
}
const normals=[[0,1,2,3],[2,3,1,0],[1,0,3,2],[3,2,0,1]];
export function addSwungDoor(out,vertices,px,pz,fraction){
  const angle=fraction*QUARTER,c=Math.cos(angle),s=Math.sin(angle);
  const turn=(Math.round(fraction)+4)%4;
  for(let i=0;i<vertices.length;i+=10){
    const x=vertices[i]-px,z=vertices[i+2]-pz;
    const packed=vertices[i+9],face=packed%8;
    out.push(px+c*x-s*z,vertices[i+1],pz+s*x+c*z,
      vertices[i+3],vertices[i+4],vertices[i+5],vertices[i+6],vertices[i+7],vertices[i+8],
      face<4?packed-face+normals[turn][face]:packed);
  }
}
// Stationary geometry stays in the same packed terrain draw. Skip only transient bands.
export function withoutDoorBands(first,count,bands,draw){
  const end=first+count;
  let cursor=first;
  for(const band of bands){
    const lo=Math.max(first,band.first),hi=Math.min(end,band.first+band.count);
    if(hi<=lo)continue;
    if(lo>cursor)draw(cursor,lo-cursor);
    cursor=Math.max(cursor,hi);
  }
  if(cursor<end)draw(cursor,end-cursor);
}
