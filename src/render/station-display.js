
import {rotateXZ} from '../survival/furniture.js?v=building1';

export const STATION_VIEW_LIMIT=12, STATION_VIEW_DISTANCE=10;
export const displaySlots=kind=>kind==='chest'?27:kind==='furnace'?6:9;
export const displayKey=([kind,x,y,z,rev])=>[kind,rev??'world',x,y,z].join('/');
export function isStationDisplay(row,kind=null){
  if(!Array.isArray(row)||row.length!==6)return false;
  const [type,x,y,z,rev,ids]=row;
  return (type==='chest'||type==='craft'||type==='furnace')&&(!kind||type===kind)&&
    [x,y,z].every(Number.isSafeInteger)&&Math.abs(x)<=999980&&Math.abs(z)<=999980&&y>=-1024&&y<=1024&&
    (rev===null||Number.isSafeInteger(rev)&&rev>0)&&Array.isArray(ids)&&ids.length===displaySlots(type)&&
    ids.every(id=>id===null||(type==='furnace'?typeof id==='object'&&!Array.isArray(id)&&typeof id.id==='string'&&/^[a-z0-9_:.-]{1,64}$/.test(id.id)&&Number.isSafeInteger(id.count)&&id.count>=1&&id.count<=9999:typeof id==='string'&&/^[a-z0-9_:.-]{1,64}$/.test(id)));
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
    // The six entries are real input/output stacks. A physical piece represents
    // one item, up to 12 per lane; overflow uses a compact pixel count.
    const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
    const pixel=(x,y,z,size,rect,top=false)=>{
      const [u,v]=rect,points=top?[[0,0,0],[size,0,0],[size,0,size],[0,0,size]]:[[0,0,0],[size,0,0],[size,size,0],[0,size,0]];
      for(const i of [0,1,2,0,2,3]){const [dx,dy,dz]=points[i],[px,pz]=rotateXZ(x+dx,z+dz,dir);data.push(px,y+dy,pz,u,v,1);}
    };
    const countLabel=(count,x,y,z)=>{
      const text=String(count),unit=.012,wide=(text.length*4-1)*unit,left=x-wide/2;
      const [u,v,U,V]=uv('snow_block'),white=[(u+U)/2,(v+V)/2];
      for(let c=0;c<text.length;c++){const glyph=digits[Number(text[c])];for(let i=0;i<15;i++)if(glyph[i]==='1')pixel(left+(c*4+i%3)*unit,y+(4-Math.floor(i/3))*unit,z,unit,white);}
    };
    function group(stacks,top){
      const filled=stacks.filter(Boolean),laneWidth=.68/Math.max(1,filled.length);
      for(let i=0;i<filled.length;i++){
        const row=filled[i],id=typeof row==='string'?row:row.id,count=typeof row==='string'?1:row.count;
        if(!Number.isSafeInteger(count)||count<1)continue;
        const center=.5+(i-(filled.length-1)/2)*laneWidth,faces=blockFaces(id);
        const n=Math.min(count,12),cols=n===1?1:2,rows=Math.min(3,Math.ceil(n/cols)),size=Math.min(.15,laneWidth*.41,.26/rows);
        const gap=size*1.12,base=top?1.008:.510;
        for(let k=0;k<n;k++){
          const col=k%cols,rowIndex=Math.floor(k/cols)%3,layer=Math.floor(k/(cols*3));
          const used=Math.min(cols,n-layer*cols*3-rowIndex*cols),x=center+(col-(used-1)/2)*gap;
          const z=(top?.53:.78)+(rowIndex-(rows-1)/2)*gap,y=base+layer*size;
          if(faces)cube(x,z,y,size,faces);
          else if(top){
            // Lean the sprite back, like a small item resting on the furnace,
            // so finished charcoal/ingots are readable from the front as well as above.
            const [u,v,U,V]=uv(itemTile(id)),w=size*.58,tilt=size*.60,high=size*.74;
            const points=[[-w,0,tilt*.5,u,v],[w,0,tilt*.5,U,v],[w,high,-tilt*.5,U,V],[-w,high,-tilt*.5,u,V]];
            for(const j of [0,1,2,0,2,3]){const [q,dy,dz,ss,t]=points[j],[px,pz]=rotateXZ(x+q,z+dz,dir);data.push(px,y+dy+.006,pz,ss,t,1);}
          }
          else{
            const [u,v,U,V]=uv(itemTile(id)),w=size*.5,points=[[-w,0,u,v],[w,0,U,v],[w,size,U,V],[-w,size,u,V]];
            for(const j of [0,1,2,0,2,3]){const [q,dy,ss,t]=points[j],[px,pz]=rotateXZ(x+q,z,dir);data.push(px,y+dy,pz,ss,t,1);}
          }
        }
        if(count>12)countLabel(count,center,top?1.23:.805,top?.82:.985);
      }
    }
    group(ids.slice(0,3),false);group(ids.slice(3,6),true);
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

