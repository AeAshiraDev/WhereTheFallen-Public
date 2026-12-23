
import {rotateXZ} from '../survival/furniture.js?v=building1';

export const STATION_VIEW_LIMIT=12, STATION_VIEW_DISTANCE=10;
export const displaySlots=kind=>kind==='chest'?27:9;
export const displayKey=([kind,x,y,z,rev])=>[kind,rev??'world',x,y,z].join('/');
export function isStationDisplay(row,kind=null){
  if(!Array.isArray(row)||row.length!==6)return false;
  const [type,x,y,z,rev,ids]=row;
  return (type==='chest'||type==='craft')&&(!kind||type===kind)&&
    [x,y,z].every(Number.isSafeInteger)&&Math.abs(x)<=999980&&Math.abs(z)<=999980&&y>=-1024&&y<=1024&&
    (rev===null||Number.isSafeInteger(rev)&&rev>0)&&Array.isArray(ids)&&ids.length===displaySlots(type)&&
    ids.every(id=>id===null||typeof id==='string'&&/^[a-z0-9_:.-]{1,64}$/.test(id));
}
export function displayIds(kind,slots,offset=0){
  return Array.from({length:displaySlots(kind)},(_,n)=>slots[offset+n]?.id??null);
}
export function stationDisplayMesh(kind,ids,dir,uv,itemTile,blockFaces=()=>null){
  const data=[],columns=kind==='chest'?9:3,span=kind==='chest'?.738:.66;
  const width=span/columns,length=kind==='chest'?.15:width,depth=length*3;
  const quad=(x,z,y,w,h,rect,light)=>{
    const [u,v,U,V]=rect,q=[[-w,-h,u,V],[w,-h,U,V],[w,h,U,v],[-w,h,u,v]];
    // +Z is the front of a chest at direction 0; column zero is viewer-left.
    for(const i of [0,2,1,0,3,2]){
      const [dx,dz,s,t]=q[i],[px,pz]=rotateXZ(x+dx,z+dz,dir);
      data.push(px,y,pz,s,t,light);
    }
  };
  const cube=(x,z,y,size,faces)=>{
    for(const face of faces){
      const [u,v,U,V]=uv(face.tile),uvs=[[u,v],[U,v],[U,V],[u,V]];
      for(const i of [0,1,2,0,2,3]){
        const [a,h,b]=face.corners[i],[px,pz]=rotateXZ(x+(a-.5)*size,z+(b-.5)*size,dir);
        data.push(px,y+h*size,pz,...uvs[i],face.shade);
      }
    }
  };
  if(kind==='furnace'){
    const shown=ids.filter(Boolean);
    for(let i=0;i<shown.length;i++){
      const id=shown[i],x=.5+(i-(shown.length-1)/2)*.235,faces=blockFaces(id);
      // Several small irregular pieces, not a miniature full-sized ore block.
      if(faces){
        const pieces=shown.length===1?[[-.145,.84,.115,0],[.01,.86,.145,0],[.155,.78,.10,0],[-.06,.69,.11,.02],[.055,.80,.105,.10]]:[[-.047,.85,.10,0],[.046,.77,.12,0]];
        for(const [dx,z,size,dy] of pieces)cube(x+dx,z,.505+dy,size,faces);
      }else{
        const [u,v,U,V]=uv(itemTile(id));
        for(const [dx,size,z] of [[-.047,.145,.92],[.046,.125,.84]]){
          const w=size*.52,y=.51,points=[[-w,0,u,v],[w,0,U,v],[w,size,U,V],[-w,size,u,V]];
          for(const j of [0,1,2,0,2,3]){
            const [q,dy,s,t]=points[j],[px,pz]=rotateXZ(x+dx+q,z,dir);
            data.push(px,y+dy,pz,s,t,1);
          }
        }
      }
    }
    return data;
  }
  const [woodU,woodV,woodRight,woodTop]=uv('oak_planks');
  const u=woodU+(woodRight-woodU)*.53,v=woodV+(woodTop-woodV)*.56;
  const plainWood=[u,v,u,v];
  for(let i=0;i<ids.length;i++){
    const x=.5-span/2+width*(i%columns+.5),z=.5-depth/2+length*(Math.floor(i/columns)+.5);
    if(kind==='chest')quad(x,z,.578,width*.46,width*.46,plainWood,ids[i] ? .52 : i%2 ? .35 : .40);
    if(ids[i]){
      const id=ids[i],faces=blockFaces(id),inChest=kind==='chest';
      if(faces)cube(x,z,inChest?.580:1.006,width*(inChest?.89:.78),faces);
      else{
        const size=width*(inChest?.48:.42);
        quad(x,z,inChest?.610:1.008,size,size,uv(itemTile(id)),1);
      }
    }
  }
  return data;
}

