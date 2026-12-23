/** Same sampled visibility ray as actor light shading, but classify each
 * consecutive voxel only once. Partial shapes still test every sample. */
export function traceActorLight(source,tx,ty,tz,shapeAt){
  const {x,y,z}=source,ignore=source.source;
  const len=Math.hypot(tx-x,ty-y,tz-z),count=Math.ceil(len/.24);
  let lastX=NaN,lastY=NaN,lastZ=NaN,shape=null;
  for(let i=1;i<count;i++){
    const f=i/count,px=x+(tx-x)*f,py=y+(ty-y)*f,pz=z+(tz-z)*f;
    const bx=Math.floor(px),by=Math.floor(py),bz=Math.floor(pz);
    if(ignore?.x===bx&&ignore.y===by&&ignore.z===bz)continue;
    if(bx!==lastX||by!==lastY||bz!==lastZ){
      lastX=bx;lastY=by;lastZ=bz;shape=shapeAt(bx,by,bz);
    }
    if(shape===null)continue;
    if(!shape||(px-bx>shape[0]&&px-bx<shape[3]&&py-by>shape[1]&&py-by<shape[4]&&pz-bz>shape[2]&&pz-bz<shape[5]))return false;
  }
  return true;
}
