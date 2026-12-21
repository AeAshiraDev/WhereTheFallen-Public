import {pixelBox} from '../survival/furniture-pixel-art.js?v=allshape1';

// Built-in chest art only. The collision and inventory still use the closed block.
const clamp=t=>Math.max(0,Math.min(1,t));
const HINGE_Z=1/16,LID_ANGLE=Math.PI*.44;
const faces=['front','back','left','right'];
export function splitChestBoxes(boxes, fallbackTile){
  const [shell,...rest]=boxes,[x,y,z,X,Y,Z]=shell.bounds;
  const split=Y-3/16;
  const tile=shell.tile??Object.fromEntries([...faces,'top','bottom'].map(f=>[f,fallbackTile(f)]));
  const bodyUV={...shell.uvPixels},lidUV={...shell.uvPixels},slice=3;
  for(const face of faces){
    const [u,v,w,h]=shell.uvPixels[face];
    bodyUV[face]=[u,v+slice,w,h-slice];lidUV[face]=[u,v,w,slice];
  }
  const inset=1/16, lipY=split-1/512,floorY=split-2/16;
  const joinedL=shell.skip?.includes('left'),joinedR=shell.skip?.includes('right');
  const innerL=joinedL?x:x+inset,innerR=joinedR?X:X-inset;
  const inside=['front','back','left','right','top','bottom'];
  const panel=(bounds,face)=>pixelBox(bounds,{all:'chest_interior_dark'},inside.filter(f=>f!==face));
  const floor=panel([innerL,floorY,z+inset,innerR,floorY,Z-inset],'top');
  // Interior walls and flat ledges never duplicate exterior or shared faces.
  const rim=[
    panel([x,lipY,z,X,lipY,z+inset],'top'),
    panel([x,lipY,Z-inset,X,lipY,Z],'top'),
    panel([innerL,floorY,z+inset,innerR,lipY,z+inset],'front'),
    panel([innerL,floorY,Z-inset,innerR,lipY,Z-inset],'back'),
    ...(joinedL?[]:[
      panel([x,lipY,z+inset,innerL,lipY,Z-inset],'top'),
      panel([innerL,floorY,z+inset,innerL,lipY,Z-inset],'right')]),
    ...(joinedR?[]:[
      panel([innerR,lipY,z+inset,X,lipY,Z-inset],'top'),
      panel([innerR,floorY,z+inset,innerR,lipY,Z-inset],'left')]),
  ];
  const body=[{...shell,bounds:[x,y,z,X,split,Z],tile,uvPixels:bodyUV,skip:[...shell.skip??[],'top']},...rest,floor,...rim];
  const lid={...shell,bounds:[x,split,z,X,Y,Z],tile:{...tile,bottom:'chest_interior_dark'},uvPixels:lidUV};
  return {body,lid,hingeY:split,hingeZ:HINGE_Z};
}
export function chestLidFraction(row,now){
  const t=clamp((now-row.start)/row.ms);
  return row.from+(row.to-row.from)*t*t*(3-2*t);
}
export function retargetChestLid(row,open,now){
  const from=row?chestLidFraction(row,now):0,to=Number(open);
  return {from,to,start:now,ms:Math.max(1,Math.abs(to-from)*(open?265:220))};
}
// A matrix about the back/top hinge in the default centered vehicle mesh.
export function chestLidMatrix(pose,fraction,hingeY,hingeZ=HINGE_Z){
  const a=LID_ANGLE*fraction,c=Math.cos(a),s=Math.sin(a),y=hingeY-.5,z=hingeZ-.5;
  const dy=y-c*y-s*z,dz=z+s*y-c*z,out=new Float32Array(pose);
  for(let i=0;i<3;i++){
    out[4+i]=c*pose[4+i]-s*pose[8+i];out[8+i]=s*pose[4+i]+c*pose[8+i];
    out[12+i]+=pose[4+i]*dy+pose[8+i]*dz;
  }
  return out;
}
export function addChestLid(out,verts,x,y,z,dir,fraction,hingeY,hingeZ=HINGE_Z){
  const a=LID_ANGLE*fraction,c=Math.cos(a),s=Math.sin(a);
  const dx=[0,-1,0,1][dir],dz=[1,0,-1,0][dir];
  const px=x+.5+dx*(hingeZ-.5),pz=z+.5+dz*(hingeZ-.5),py=y+hingeY;
  for(let i=0;i<verts.length;i+=10){
    const yy=verts[i+1]-py,zz=dx*(verts[i]-px)+dz*(verts[i+2]-pz);
    const dy=c*yy+s*zz-yy,df=-s*yy+c*zz-zz;
    out.push(verts[i]+dx*df,verts[i+1]+dy,verts[i+2]+dz*df,
      verts[i+3],verts[i+4],verts[i+5],verts[i+6],verts[i+7],verts[i+8],verts[i+9]);
  }
}
