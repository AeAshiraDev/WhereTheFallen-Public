
import {emitterLevel} from '../survival/architecture.js?v=3';
export const TORCH_LEVEL=13;
export const MAX_LIGHT_LEVEL=15;
export const LIGHT_LOSS=1;
export const LIGHT_RADIUS=Math.floor((TORCH_LEVEL-1)/LIGHT_LOSS);
export const MAX_LIGHT_RADIUS=Math.floor((MAX_LIGHT_LEVEL-1)/LIGHT_LOSS);
const NEIGHBORS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const key=(x,y,z)=>x+','+y+','+z;

// The frontier spreads through air only. A wall blocks direct light but a real
// doorway or a path around it can still carry weaker light to the other side.
export function blockLight(sources,passable,levelOf=emitterLevel,seedInSolid=false) {
  const values=new Map(),queue=[];
  function offer(x,y,z,n) {
    const k=key(x,y,z);
    if((values.get(k)??0)>=n||!passable(x,y,z))return;
    values.set(k,n);queue.push([x,y,z,n]);
  }
  for(const {x,y,z,type} of sources){
    const n=levelOf(type);
    if(seedInSolid){values.set(key(x,y,z),n);queue.push([x,y,z,n]);}
    else offer(x,y,z,n);
  }
  for(let i=0;i<queue.length;i++){
    const [x,y,z,n]=queue[i],level=n-LIGHT_LOSS;
    if(level<1)continue;
    for(const [dx,dy,dz] of NEIGHBORS)offer(x+dx,y+dy,z+dz,level);
  }
  return (x,y,z)=>values.get(key(x,y,z))??0;
}

// Blend the open cells touching one corner on the air side of the face.
// Never sample through the face or diagonally between two solid side cells.
// Return integer levels for the existing four-bit mesh attribute. The GPU
// interpolates the four corner values across each rendered block face.
export function sampleFaceLight(level,passable,x,y,z,normal,corner,occlusion=null,index=0) {
  if(!level)return 0;
  const dx=normal[0]?0:corner[0]?1:-1;
  const dy=normal[1]?0:corner[1]?1:-1;
  const dz=normal[2]?0:corner[2]?1:-1;
  const ax=dx,ay=dx?0:dy,az=dx||dy?0:dz;
  const bx=x+dx-ax,by=y+dy-ay,bz=z+dz-az;
  const base=level(x,y,z),sideA=level(x+ax,y+ay,z+az),sideB=level(bx,by,bz);
  const diagonal=level(x+dx,y+dy,z+dz);
  if(!occlusion&&!(base||sideA||sideB||diagonal))return 0;
  const openA=sideA>0||passable(x+ax,y+ay,z+az);
  const openB=sideB>0||passable(bx,by,bz);
  const openDiagonal=(openA||openB)&&(diagonal>0||passable(x+dx,y+dy,z+dz));
  // Blocked sides close the diagonal too. Keep this independent of torch levels.
  if(occlusion)occlusion[index]=3-Number(openA)-Number(openB)-Number(openDiagonal);
  const value=(base+sideA+sideB+(openDiagonal?diagonal:0))/(1+openA+openB+Boolean(openDiagonal));
  return Math.round(value);
}


// Corner occlusion on the surface of a fractional box. Sample the three
// neighboring half-voxel centers on the air side, including the block itself
// for an inside stair corner. The result uses the terrain AO range 0..3.
export function shapeCornerAO(point,normal,center,occupied,step=.5){
 const axes=[0,1,2].filter(i=>normal[i]===0);
 const signs=axes.map(i=>point[i]<center[i]?-1:1);
 const at=point.map((v,i)=>v+normal[i]*step*.5);
 for(let j=0;j<2;j++)at[axes[j]]-=signs[j]*step*.5;
 const sample=(a,b)=>{
  const p=at.slice();
  p[axes[0]]+=a*step;p[axes[1]]+=b*step;
  return Number(!!occupied(...p));
 };
 const [a,b]=signs;
 const sideA=sample(a,0),sideB=sample(0,b),diagonal=sample(a,b);
 return sideA&&sideB?3:sideA+sideB+diagonal;
}




// Repeated samples on the air side of one cube face: four corners share
// their center and edge neighbors. The same sampleFaceLight rules apply.
const facePlans=new WeakMap();
export function faceLightPlan(face){
 let old=facePlans.get(face);if(old)return old;
 const cells=[[0,0,0]],index=new Map([['0,0,0',0]]),corners=[];
 const add=(x,y,z)=>{
  const k=key(x,y,z);let id=index.get(k);
  if(id===undefined){id=cells.length;index.set(k,id);cells.push([x,y,z]);}return id;
 };
 const n=face.delta;
 for(const c of face.corners){
  const x=n[0]?0:c[0]?1:-1,y=n[1]?0:c[1]?1:-1,z=n[2]?0:c[2]?1:-1;
  const ax=x,ay=x?0:y,az=x||y?0:z;
  corners.push([add(ax,ay,az),add(x-ax,y-ay,z-az),add(x,y,z)]);
 }
 old={cells,corners};facePlans.set(face,old);return old;
}
export function makeFaceLightSampler(){
 const levels=new Uint8Array(9),open=new Int8Array(9);
 return function sample(level,passable,x,y,z,plan,out,occlusion=null){
  if(!level){out.fill(0);return;}
  const {cells,corners}=plan;
  for(let k=0;k<cells.length;k++){
   const dx=x+cells[k][0],dy=y+cells[k][1],dz=z+cells[k][2];
   levels[k]=level(dx,dy,dz);open[k]=levels[k]>0?1:-1;
  }
  function allow(k){
   let result=open[k];
   if(result<0){const c=cells[k];result=Number(!!passable(x+c[0],y+c[1],z+c[2]));open[k]=result;}
   return result;
  }
  const base=levels[0];
  for(let k=0;k<4;k++){
   const [a,b,d]=corners[k],la=levels[a],lb=levels[b],ld=levels[d];
   if(!occlusion&&!(base||la||lb||ld)){out[k]=0;continue;}
   const sa=allow(a),sb=allow(b),diag=(sa||sb)?allow(d):0;
   if(occlusion)occlusion[k]=3-sa-sb-diag;
   out[k]=Math.round((base+la+lb+diag*ld)/(1+sa+sb+diag));
  }
 };
}


// Keep normal light fields local and use flat byte storage instead of a Map
// of coordinate strings. Bounds cover the radius of every emitter. Very
// spread out fields use numeric sparse storage; extreme/nonstandard fields
// retain the reference path. A wider dense field is bounded to 256 KiB.
export function localBlockLight(sources,passable,levelOf=emitterLevel,seedInSolid=false,target=null){
  if(!sources.length)return blockLight(sources,passable,levelOf,seedInSolid);
  const strengths=new Uint8Array(sources.length);
  let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity;
  for(let k=0;k<sources.length;k++){
    const {x,y,z,type}=sources[k],n=levelOf(type);
    if(!Number.isInteger(n)||n<1||n>MAX_LIGHT_LEVEL||
       !Number.isSafeInteger(x)||!Number.isSafeInteger(y)||!Number.isSafeInteger(z)||
       Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e9)return blockLight(sources,passable,levelOf,seedInSolid);
    const r=n-1;strengths[k]=n;
    lx=Math.min(lx,x-r);ly=Math.min(ly,y-r);lz=Math.min(lz,z-r);
    hx=Math.max(hx,x+r);hy=Math.max(hy,y+r);hz=Math.max(hz,z+r);
  }
  const w=hx-lx+1,h=hy-ly+1,d=hz-lz+1,layer=w*h,size=layer*d;
  if(size>8388608||w>2048||h>2048||d>2048)return blockLight(sources,passable,levelOf,seedInSolid);
  // A path that cannot reach a requested X/Z cell before its residual
  // light expires cannot contribute to any rendered face in that chunk.
  // The full reference is retained lazily for custom models sampling outside.
  const clipped=!seedInSolid&&target&&target.length===4&&target.every(Number.isSafeInteger)&&target[0]<=target[2]&&target[1]<=target[3];
  const distX=clipped?Uint16Array.from({length:w},(_,i)=>Math.min(65535,Math.max(0,target[0]-lx-i,lx+i-target[2]))):null;
  const distZ=clipped?Uint16Array.from({length:d},(_,i)=>Math.min(65535,Math.max(0,target[1]-lz-i,lz+i-target[3]))):null;
  const dense=size<=262144,levels=dense?new Int8Array(size):null,sparse=dense?null:new Map(),queue=[];
  const get=i=>dense?levels[i]:sparse.get(i)??0;
  const set=(i,n)=>{if(dense)levels[i]=n;else sparse.set(i,n);};
  let full=null;
  const index=(x,y,z)=>x-lx+(y-ly)*w+(z-lz)*layer;
  function offer(x,y,z,i,n){
    const old=get(i);
    if(old===-1||old>=n)return;
    if(clipped&&distX[x-lx]+distZ[z-lz]>=n)return;
    if(!passable(x,y,z)){
      // A seed placed in solid may already carry light; keep its value.
      if(!old)set(i,-1);
      return;
    }
    set(i,n);queue.push(i*16+n);
  }
  for(let k=0;k<sources.length;k++){
    const {x,y,z}=sources[k],n=strengths[k],i=index(x,y,z);
    if(seedInSolid){set(i,n);queue.push(i*16+n);}
    else offer(x,y,z,i,n);
  }
  for(let k=0;k<queue.length;k++){
    const data=queue[k],n=(data&15)-1;if(n<1)continue;
    const i=data>>4,z=Math.floor(i/layer),rest=i-z*layer,y=Math.floor(rest/w),x=rest-y*w;
    const wx=lx+x,wy=ly+y,wz=lz+z;
    // Iterate in the reference order, retaining previously enqueued seed
    // levels even when a duplicate seed later replaces its origin.
    if(x+1<w)offer(wx+1,wy,wz,i+1,n);
    if(x>0)offer(wx-1,wy,wz,i-1,n);
    if(y+1<h)offer(wx,wy+1,wz,i+w,n);
    if(y>0)offer(wx,wy-1,wz,i-w,n);
    if(z+1<d)offer(wx,wy,wz+1,i+layer,n);
    if(z>0)offer(wx,wy,wz-1,i-layer,n);
  }
  return (x,y,z)=>{
    const a=x-lx,b=y-ly,c=z-lz;
    if(a<0||a>=w||b<0||b>=h||c<0||c>=d||!Number.isInteger(a)||!Number.isInteger(b)||!Number.isInteger(c))return 0;
    if(clipped&&(x<target[0]||z<target[1]||x>target[2]||z>target[3])){
      full??=localBlockLight(sources,passable,levelOf,seedInSolid);
      return full(x,y,z);
    }
    return Math.max(0,get(a+b*w+c*layer));
  };
}
