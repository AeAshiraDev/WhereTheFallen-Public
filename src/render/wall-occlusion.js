// Conservative CPU occlusion for opaque, fully meshed voxel walls.
// A single uninterrupted wall plane must cover the projection of the whole
// padded box. A hit on its center ray alone is never a reason to hide it.
export function makeWallOcclusion(isOpaque,{maxCells=320,maxTargets=38,maxDistance=16,maxFace=72}={}){
  const cells=new Map();
  const eye=[0,0,0],anchor=[0,0,0],scratch=[0,0,0];
  let remaining=0,targets=0,enabled=false,reads=0;
  function opaque(x,y,z){
    const dx=x-anchor[0]+64,dy=y-anchor[1]+64,dz=z-anchor[2]+64;
    if(dx<0||dx>=128||dy<0||dy>=128||dz<0||dz>=128)return false;
    const key=(dx*128+dy)*128+dz;
    if(cells.has(key))return cells.get(key);
    if(remaining<=0)return false;
    const solid=isOpaque(x,y,z)===true;
    remaining--;reads++;cells.set(key,solid);return solid;
  }
  function cover(axis,cell,lo,hi){
    const otherA=(axis+1)%3,otherB=(axis+2)%3,plane=cell[axis]+.5-eye[axis];
    // Strict separation also avoids hiding geometry touching the wall.
    const near=plane>0?lo[axis]-eye[axis]:hi[axis]-eye[axis];
    if(plane*near<=0||Math.abs(near)<=Math.abs(plane)+.008)return false;
    let a0=Infinity,b0=Infinity,a1=-Infinity,b1=-Infinity;
    for(const bound of [lo,hi]){
      const t=plane/(bound[axis]-eye[axis]);
      const a=eye[otherA]+(lo[otherA]-eye[otherA])*t,b=eye[otherB]+(lo[otherB]-eye[otherB])*t;
      const A=eye[otherA]+(hi[otherA]-eye[otherA])*t,B=eye[otherB]+(hi[otherB]-eye[otherB])*t;
      a0=Math.min(a0,a);b0=Math.min(b0,b);a1=Math.max(a1,A);b1=Math.max(b1,B);
    }
    a0=Math.floor(a0-.007);b0=Math.floor(b0-.007);a1=Math.floor(a1+.007);b1=Math.floor(b1+.007);
    if((a1-a0+1)*(b1-b0+1)>maxFace)return false;
    scratch[axis]=cell[axis];
    for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){
      scratch[otherA]=a;scratch[otherB]=b;
      if(!opaque(...scratch))return false;
    }
    return true;
  }
  return {
    begin(position,on=true){
      cells.clear();targets=reads=0;remaining=maxCells;
      for(let i=0;i<3;i++){eye[i]=position[i];anchor[i]=Math.floor(eye[i]);}
      enabled=on&&!opaque(...anchor);
    },
    hidden(x0,y0,z0,x1,y1,z1){
      if(!enabled||targets>=maxTargets||remaining<=0)return false;
      const lo=[x0,y0,z0],hi=[x1,y1,z1];
      const d=lo.map((x,i)=>(x+hi[i])*.5-eye[i]),dist=Math.hypot(...d);
      if(dist<3)return false;
      const cell=anchor.slice(),step=d.map(Math.sign),delta=d.map(v=>v?1/Math.abs(v):Infinity);
      const next=cell.map((v,i)=>step[i]?(v+(step[i]>0?1:0)-eye[i])/d[i]:Infinity);
      const limit=Math.min(.99,maxDistance/dist);targets++;
      for(let i=0;i<maxDistance*2.2&&remaining>0;i++){
        const axis=next[0]<=next[1]&&next[0]<=next[2]?0:next[1]<=next[2]?1:2;
        if(next[axis]>limit)break;
        next[axis]+=delta[axis];cell[axis]+=step[axis];
        if(opaque(...cell)){
          if(cover(axis,cell,lo,hi)||cover((axis+1)%3,cell,lo,hi)||cover((axis+2)%3,cell,lo,hi))return true;
          return false;
        }
      }
      return false;
    },
    get reads(){return reads;}
  };
}
