// One kinematic rig, independent of terrain voxels. Positions are deck-top coordinates.
export const HALF_X=2.5, HALF_Z=1.5, DECK_DEPTH=.36, BUILD_HEIGHT=4;
const EPS=1e-5, FULL=[0,0,0,1,1,1];
const overlaps=(a,b)=>a[0]<b[3]-EPS&&a[3]>b[0]+EPS&&a[1]<b[4]-EPS&&a[4]>b[1]+EPS&&a[2]<b[5]-EPS&&a[5]>b[2]+EPS;
export const platformKey=(x,y,z)=>[x,y,z].join(',');
export function platformBuildCell(x,y,z){
  return Number.isInteger(x)&&x>=0&&x<5&&Number.isInteger(y)&&y>=0&&y<BUILD_HEIGHT&&Number.isInteger(z)&&z>=0&&z<3;
}
const tiles=Array.from({length:15},(_,i)=>{
  const x=i%5,z=Math.floor(i/5);
  return {x,y:-1,z,id:z===1?'oak_planks':'stone',bounds:[0,1-DECK_DEPTH,0,1,1,1],locked:true};
});
const wheels=[[-1.55,-1.22],[-1.55,1.22],[1.55,-1.22],[1.55,1.22]];
export function makePlatform(kind,x,y,z,direction=1) {
  return {kind,x,y,z,startX:x,startY:y,phase:0,direction,travel:0,running:true,blocks:new Map()};
}
export function platformAdd(v,x,y,z,id,bounds=FULL,dir=0){
  if(!v||!platformBuildCell(x,y,z)||!id)return false;
  const key=platformKey(x,y,z);
  if(v.blocks.has(key))return false;
  v.blocks.set(key,{x,y,z,id,bounds,dir});
  return true;
}
export function platformRemove(v,x,y,z){return !!v&&platformBuildCell(x,y,z)&&v.blocks.delete(platformKey(x,y,z));}
export function platformBox(v,b,x=v.x,y=v.y,z=v.z){
  const ox=x-HALF_X+b.x,oy=y+b.y,oz=z-HALF_Z+b.z;
  return b.bounds.map((n,i)=>n+[ox,oy,oz][i%3]);
}
export function platformBoxCollision(v,box,x=v.x,y=v.y,z=v.z){
  if(overlaps(box,[x-HALF_X,y-DECK_DEPTH,z-HALF_Z,x+HALF_X,y,z+HALF_Z]))return true;
  if(box[0]>=x+HALF_X||box[3]<=x-HALF_X||box[2]>=z+HALF_Z||box[5]<=z-HALF_Z||box[4]<=y||box[1]>=y+BUILD_HEIGHT)return false;
  for(const b of v.blocks.values())if(overlaps(box,platformBox(v,b,x,y,z)))return true;
  return false;
}
export function platformCollision(v,x,y,z,height,radius=.29) {
  return !!v&&platformBoxCollision(v,[x-radius,y,z-radius,x+radius,y+height,z+radius]);
}
export function onPlatform(v,player) {
  if(!v||!player.grounded)return false;
  const {x,y,z}=player;
  return platformCollision(v,x,y-.024,z,.024)&&!platformCollision(v,x,y+.002,z,.015);
}
export function platformRay(v,origin,direction,max,rayBounds) {
  if(!v)return null;
  const baseX=v.x-HALF_X,baseZ=v.z-HALF_Z;
  if(!rayBounds(origin,direction,baseX,v.y,baseZ,[0,-1.2,0,5,BUILD_HEIGHT,3],max)&&
     (origin[0]<baseX||origin[0]>baseX+5||origin[1]<v.y-1.2||origin[1]>v.y+BUILD_HEIGHT||origin[2]<baseZ||origin[2]>baseZ+3))return null;
  let best=null;
  const test=b=>{
    const x=baseX+b.x,y=v.y+b.y,z=baseZ+b.z;
    const hit=rayBounds(origin,direction,x,y,z,b.bounds,best?.distance??max);
    if(!hit||!hit.normal||best&&hit.distance>=best.distance)return;
    const n=hit.normal;
    const cell=b.decor?null:[b.x+n[0],b.y+n[1],b.z+n[2]];
    best={x,y,z,type:b.id,bounds:b.bounds,distance:hit.distance,normal:n,platform:v,cell:b,buildCell:cell,previous:null};
  };
  for(const tile of tiles)test(tile);
  for(const b of v.blocks.values())test(b);
  for(const [x,z] of wheels){
    const depth=v.kind==='air'?.82:1.10;
    test({x:x+HALF_X,y:0,z:z+HALF_Z,id:'cobblestone',locked:true,decor:true,bounds:[-.40,-depth,-.30,.40,-.36,.30]});
  }
  return best;
}

// Move the rig and a standing rider by the same delta before walking/gravity.
export function stepPlatform(v,p,dt,{blocked,canRide,bodyBlocked,onCarry=null,riding=null}) {
  if(!v?.running||dt<=0)return false;
  const rider=riding??(canRide&&onPlatform(v,p));
  const pieces=Math.ceil(dt/.025),step=dt/pieces;
  let moved=false;
  for(let i=0;i<pieces;i++){
    const distance=(v.kind==='air'?2.5:2.1)*v.direction*step;
    const phase=v.phase+step;
    const x=v.x+distance,y=v.kind==='air'?v.startY+Math.sin(phase*.67)*.85:v.y,z=v.z;
    const dx=x-v.x,dy=y-v.y;
    if(Math.abs(x-v.startX)>(v.kind==='air'?12:9)||blocked(v,x,y,z)||
        rider&&bodyBlocked(p.x+dx,p.y+dy,p.z)){
      v.direction*=-1;
      return moved;
    }
    v.x=x;v.y=y;v.phase=phase;v.travel+=distance;moved=true;
    if(rider){
      p.x+=dx;p.y+=dy;
      if(Number.isFinite(p.jumpOrigin))p.jumpOrigin+=dy;
      onCarry?.(dx,dy);
    }
  }
  return moved;
}

export function drawPlatform(v,ox,oz,draw) {
  if(!v)return;
  const mat=(x,y,z,sx,sy,sz,a=0,yaw=0)=>{
    const c=Math.cos(a),s=Math.sin(a),cy=Math.cos(yaw),syaw=Math.sin(yaw);
    return new Float32Array([
      sx*c*cy,sx*s,sx*c*syaw,0,-sy*s*cy,sy*c,-sy*s*syaw,0,-sz*syaw,0,sz*cy,0,
      v.x+x-ox,v.y+y,v.z+z-oz,1
    ]);
  };
  for(const {x,z,id} of tiles)draw(id,mat(x-2,-DECK_DEPTH/2,z-1,1,DECK_DEPTH,1));
  for(const b of v.blocks.values())draw(b.id,mat(b.x-2,b.y+.5,b.z-1,1,1,1,0,b.dir*Math.PI/2),b);
  if(v.kind==='air'){
    for(const [x,z] of wheels)draw('cobblestone',mat(x,-.59,z,.82,.46,.60));
  }else{
    for(const [x,z] of wheels)draw('cobblestone',mat(x,-.70,z,.57,.57,.42,-v.travel/.39));
  }
}
