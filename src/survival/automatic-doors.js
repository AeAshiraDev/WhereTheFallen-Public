
export const AUTO_DOOR_MOB_RANGE=4;
const CLOSE_DELAY=.48;
const NORMALS=[[0,1],[-1,0],[0,-1],[1,0]];
const key=d=>d.x+','+d.y+','+d.z;
function passage(d,p,depthLimit,width){
  const [nx,nz]=NORMALS[d.dir],dx=p.x-(d.x+.5),dz=p.z-(d.z+.5);
  const depth=dx*nx+dz*nz, across=Math.abs(dx*nz-dz*nx);
  return {inside:p.y>d.y-1.30&&p.y<d.y+2.08&&Math.abs(depth)<=depthLimit&&across<=width,depth,nx,nz};
}
export function approachesDoor(d,p){
  if(!p.moving||p.sneaking)return false;
  const {inside,depth,nx,nz}=passage(d,p,1.72,.70);
  const forward=p.dx*nx+p.dz*nz;
  return inside&&Math.abs(forward)>.055&&(Math.abs(depth)<.38||depth*forward<0);
}
export function mobNearDoor(d,mobs){
  return mobs.some(m=>m.hp!==0&&!(m.hp<0)&&m.y>d.y-2&&m.y<d.y+3.75&&
    (m.x-d.x-.5)**2+(m.z-d.z-.5)**2+(m.y-d.y)**2<=AUTO_DOOR_MOB_RANGE**2);
}
export function createAutomaticDoors(){
  const auto=new Map(),manual=new Map();
  return {
    reset(){auto.clear();manual.clear();},
    hasWork(){return !!(auto.size||manual.size);},
    manual(d,now){const k=key(d);auto.delete(k);manual.set(k,{...d,until:now+.9});},
    step(now,doors,players,mobs,read,toggle){
      for(const [k,d] of manual){
        if(!read(d)||now>=d.until&&!players.some(p=>passage(d,p,1.82,.85).inside))manual.delete(k);
      }
      for(const [k,pending] of auto){
        const d=read(pending.door);
        if(!d?.open||d.id!==pending.door.id||d.dir!==pending.door.dir){auto.delete(k);continue;}
        if(mobNearDoor(d,mobs)||players.some(p=>passage(d,p,1.40,.88).inside)){pending.clearAt=null;continue;}
        pending.clearAt??=now;
        if(now-pending.clearAt>=CLOSE_DELAY&&toggle(d,false))auto.delete(k);
      }
      for(const d of doors){
        const k=key(d);
        if(d.open||manual.has(k)||auto.has(k)||mobNearDoor(d,mobs)||!players.some(p=>approachesDoor(d,p)))continue;
        if(toggle(d,true))auto.set(k,{door:d,clearAt:null});
      }
    }
  };
}

// An active route across this exact doorway is a short reservation, not an
// instruction to keep a door open whenever a companion happens to be nearby.
function intendingPassage(d,p){
  if(p.role!=='helper'||p.wait||p.restorePending||!p.route?.length)return false;
  const from=passage(d,p,7,.98);
  const distance=Math.hypot(p.x-d.x-.5,p.z-d.z-.5);
  if(distance>7||Math.abs(p.y-d.y)>1.3||Math.abs(from.depth)<.25)return false;
  const start=p.index??0;
  let a=p;
  for(let i=start;i<Math.min(p.route.length,start+9);i++){
    const b=p.route[i],da=passage(d,a,8,8).depth,db=passage(d,b,8,8).depth;
    if(Math.sign(from.depth)*db<-.14&&Math.sign(from.depth)*da>=-.14){
      const fraction=Math.max(0,Math.min(1,da/(da-db)));
      const cross={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction,z:a.z+(b.z-a.z)*fraction};
      return passage(d,cross,.3,.73).inside;
    }
    a=b;
  }
  return false;
}
// NPCs own only doors they successfully opened themselves. Any successful
// external edit transfers control back to the world/player.
export function createHelperDoorClosers(){
  const touched=new Map();
  let next=0;
  return {
    reset(){touched.clear();next=0;},
    invalidate(x,y,z){touched.delete(key({x,y,z}));touched.delete(key({x,y:y-1,z}));},
    open(d){
      if(!d?.open)return;
      if(touched.size>=16)touched.delete(touched.keys().next().value);
      touched.set(key(d),{door:d,clearAt:null,approach:new Map()});
    },
    step(now,read,actors,close){
      if(!touched.size||now<next)return false;
      next=now+.12;
      let closed=false;
      const occupants=actors();
      for(const [k,pending] of touched){
        const d=read(pending.door);
        if(!d?.open||d.type!==pending.door.type){touched.delete(k);continue;}
        if(occupants.some(p=>!p.restorePending&&p.hp!==0&&!(p.hp<0)&&passage(d,p,1.6,.95).inside)){
          pending.clearAt=null;continue;
        }
        let incoming=false;
        for(const p of occupants){
          if(!intendingPassage(d,p)){pending.approach.delete(p.id);continue;}
          const dist=Math.hypot(p.x-d.x-.5,p.z-d.z-.5),mem=pending.approach.get(p.id);
          if(!mem||dist<mem.dist-.20)pending.approach.set(p.id,{dist,until:now+1.8});
          if(now<pending.approach.get(p.id).until)incoming=true;
        }
        if(incoming){pending.clearAt=null;continue;}
        pending.clearAt??=now;
        if(now-pending.clearAt>=.72&&close(d)){touched.delete(k);closed=true;}
      }
      return closed;
    }
  };
}
