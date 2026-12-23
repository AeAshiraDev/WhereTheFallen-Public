import {stackLimit,validItemStack} from './item-stack.js?v=kit1';

export const MAX_WORLD_DROPS=256;
export const MAX_DEATH_DROPS=256;
export const DROP_LIFETIME=300;
export const MANUAL_DROP_DELAY=2.5;
export const PICKUP_RADIUS=2.25;
export const CLICK_PICKUP_RADIUS=6;
export const DROP_WARNING_SECONDS=12;
const MERGE_RADIUS=4,MERGE_INTERVAL=.20,MAX_MERGE_FLIGHTS=24;
export const SAPLING_ROOT_SECONDS=10;
export function sampleMergeFlight(f,t,point){
  const u=Math.max(0,Math.min(1,(t-f.born)/f.duration)),s=u*u*(3-2*u),{a,b}=f;
  point.x=a.x+(b.x-a.x)*s;point.y=a.y+(b.y-a.y)*s+4*s*(1-s)*f.lift;point.z=a.z+(b.z-a.z)*s;
  point.id=f.id;return point;
}
// Fast retro flicker is for the small item sprite only. Beams use a steady fade.
const FINAL_BLINK_SECONDS=2;
export function dropVisible(age,reducedMotion=false,offset=0){
  if(age>=DROP_LIFETIME)return false;
  const elapsed=age-(DROP_LIFETIME-DROP_WARNING_SECONDS);
  if(elapsed<=0||reducedMotion)return true;
  const warning=DROP_WARNING_SECONDS-FINAL_BLINK_SECONDS;
  const e=Math.min(elapsed,warning), tail=elapsed-e;
  const phase=.85*e+.09*e*e+2.65*tail+2.075*tail*tail+offset;
  return phase%1<.68-.04*tail;
}
export function dropBeamOpacity(age){
  return Math.max(0,Math.min(1,(DROP_LIFETIME-age)/FINAL_BLINK_SECONDS));
}
const RADIUS=.14, ACTIVE_RADIUS=56, FLIGHT_SECONDS=.23, RETRY_SECONDS=.8;
const ESCAPE_GAP=RADIUS+.025,ESCAPE_RETRY=.35;
const escapeOffsets=[];
for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){
  if(Math.abs(x)+Math.abs(y)+Math.abs(z)>3||!(x||y||z))continue;
  escapeOffsets.push([x,y,z]);
}
const coord=n=>Number.isFinite(n)&&Math.abs(n)<=1e6;
const speed=n=>Number.isFinite(n)&&Math.abs(n)<=64;
const validStack=(s,isItem)=>validItemStack(s,isItem)&&s.id.length<=64;
function validDrop(d,isItem){
  return validStack(d,isItem)&&[d.x,d.y,d.z].every(coord)&&[d.vx,d.vy,d.vz].every(speed)
    &&Number.isFinite(d.delay)&&d.delay>=0&&d.delay<=5&&Number.isFinite(d.age)&&d.age>=0
    &&d.age<DROP_LIFETIME&&(d.rootTime===undefined||Number.isFinite(d.rootTime)&&d.rootTime>=0&&d.rootTime<=SAPLING_ROOT_SECONDS)&&typeof d.grounded==='boolean'&&(d.death===undefined||d.death===true);
}
export function validWorldDrops(data,isItem=()=>true){
  if(!Array.isArray(data)||data.length>MAX_WORLD_DROPS+MAX_DEATH_DROPS)return false;
  let normal=0,death=0;
  return data.every(d=>validDrop(d,isItem)&&(d.death?++death<=MAX_DEATH_DROPS:++normal<=MAX_WORLD_DROPS));
}
const stackOf=d=>({id:d.id,count:d.count,...(d.wear===undefined?{}:{wear:d.wear})});
const copyDrop=d=>({...stackOf(d),x:d.x,y:d.y,z:d.z,vx:d.vx,vy:d.vy,vz:d.vz,delay:d.delay,age:d.age,grounded:d.grounded,...(d.rootTime?{rootTime:d.rootTime}:{}),...(d.death?{death:true}:{})});
export function createWorldDrops({waterline=null,solid=()=>false,loaded=()=>true,minY=-Infinity,collect=s=>s.count,canCollect=()=>true,changed=()=>{},isItem=()=>true,hasSpace=()=>true,transfer=null,transferEnabled=()=>true,activeAway=null,mergeMotion=()=>true,roots=()=>false,plant=()=>false}={}){
  const items=[],mergeFlights=[], flights=new WeakMap(), retryAt=new WeakMap(),escapeAt=new WeakMap(),incoming=new WeakMap(),rootRetry=new WeakMap();
  let mergeWait=0,clock=0,rootCursor=0,rootSavedAt=0;
  const couriers=new Map(); // Map can reset on load; an item never leaves items while carried.
  function courierEligible(d){
    return !!d&&!d.death&&d.delay<=0&&d.grounded&&d.age<DROP_LIFETIME-12&&!flights.has(d)&&!couriers.has(d);
  }
  function isCourier(d,owner){return couriers.get(d)?.owner===owner&&items.includes(d);}
  function liftForCourier(d,owner){
    if(!owner||!items.includes(d)||!courierEligible(d)||!loaded(Math.floor(d.x),Math.floor(d.z)))return false;
    couriers.set(d,{owner,origin:copyDrop(d)});
    d.grounded=false;d.vx=d.vy=d.vz=0;changed();return true;
  }
  function addCourierItem(d,owner,id){
    if(!isCourier(d,owner)||d.id!==id||d.count>=stackLimit(id))return false;
    d.count++;
    couriers.get(d).origin.count=d.count;
    changed();return true;
  }
  function moveCourier(d,owner,x,y,z){
    if(!isCourier(d,owner)||![x,y,z].every(coord))return false;
    Object.assign(d,{x,y,z});return true;
  }
  function releaseCourier(d,owner,p){
    const state=couriers.get(d);if(state?.owner!==owner)return false;
    couriers.delete(d);
    if(!items.includes(d))return false;
    if(p&&[p.x,p.y,p.z].every(coord)&&p.y>=minY&&!hits(p.x,p.y,p.z)){
      Object.assign(d,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,grounded:false,delay:.23});
    }else Object.assign(d,state.origin);
    changed();return true;
  }
  function workerEligible(d){return courierEligible(d)&&!incoming.has(d)&&loaded(Math.floor(d.x),Math.floor(d.z));}
  function workerReach(d,p){return workerEligible(d)&&Math.hypot(d.x-p.x,d.z-p.z)<=1.38&&Math.abs(d.y-p.y)<.82&&lineClear(p.x,p.y+.69,p.z,d.x,d.y+.13,d.z);}
  function takeForWorker(d,p,accept){
    if(!workerReach(d,p))return 0;
    const i=items.indexOf(d);if(i<0)return 0;
    const moved=accept(stackOf(d));
    if(!Number.isInteger(moved)||moved<=0||moved>d.count)return 0;
    if(moved===d.count)items.splice(i,1);else d.count-=moved;
    changed();return moved;
  }
  const count=(death=false)=>items.reduce((n,d)=>n+Number(Boolean(d.death)===death),0);
  const roomFor=death=>count(death)<(death?MAX_DEATH_DROPS:MAX_WORLD_DROPS);
  function make(stack,pos){
    if(!validStack(stack,isItem)||!pos)return null;
    const {x,y,z,vx=0,vy=0,vz=0,delay=.25}=pos;
    const d={...stackOf(stack),x,y,z,vx,vy,vz,delay,age:0,grounded:false,...(pos.death===true?{death:true}:{})};
    return validDrop(d,isItem)?d:null;
  }
  const canSpawn=(stack,pos)=>roomFor(pos?.death===true)&&Boolean(make(stack,pos));
  function spawn(stack,pos){
    const d=roomFor(pos?.death===true)?make(stack,pos):null;
    if(!d)return null;
    items.push(d);changed();return d;
  }
  function load(data){
    items.length=0;clearMergeFlights();couriers.clear();mergeWait=clock=rootCursor=rootSavedAt=0;
    let normal=0,death=0;
    if(Array.isArray(data)) for(const d of data.slice(0,MAX_WORLD_DROPS+MAX_DEATH_DROPS))if(validDrop(d,isItem)&&(d.death?++death<=MAX_DEATH_DROPS:++normal<=MAX_WORLD_DROPS))items.push(copyDrop(d));
  }
  // A reload mid-flight returns the item to its pre-pickup position, with its current age.
  const snapshot=()=>items.map(d=>{const carry=couriers.get(d);if(carry)return copyDrop(carry.origin);const f=flights.get(d);return copyDrop(f?{...f.origin,...stackOf(d),age:d.age,delay:d.delay,death:d.death}:d);});
  const clear=()=>{items.length=0;clearMergeFlights();couriers.clear();mergeWait=clock=rootCursor=rootSavedAt=0;};
  const obstacle=(x,y,z)=>!loaded(x,z)||solid(x,y,z);
  const cell=(x,y,z)=>obstacle(Math.floor(x),Math.floor(y),Math.floor(z));
  function hits(x,y,z,test=obstacle){
    const ax=Math.floor(x-RADIUS),bx=Math.floor(x+RADIUS),ay=Math.floor(y-RADIUS),by=Math.floor(y+RADIUS),az=Math.floor(z-RADIUS),bz=Math.floor(z+RADIUS);
    for(let ix=ax;ix<=bx;ix++)for(let iy=ay;iy<=by;iy++)for(let iz=az;iz<=bz;iz++)if(test(ix,iy,iz))return true;
    return false;
  }
  function escape(d){
    const {x,y,z}=d,ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
    let best=null,score=Infinity;
    function consider(a,b,c){
      // Prefer a nearby side opening or the top over dropping through a floor.
      const dist=(a-x)**2+(b-y)**2+(c-z)**2+(b<y?.45:0);
      if(dist>=score||b<minY||!coord(a)||!coord(b)||!coord(c)||hits(a,b,c))return;
      best=[a,b,c];score=dist;
    }
    // A corner touching a newly placed block often needs only a tiny nudge.
    consider(Math.floor(x-RADIUS)+1+ESCAPE_GAP,y,z);
    consider(Math.floor(x+RADIUS)-ESCAPE_GAP,y,z);
    consider(x,Math.floor(y-RADIUS)+1+ESCAPE_GAP,z);
    consider(x,y,Math.floor(z-RADIUS)+1+ESCAPE_GAP);
    consider(x,y,Math.floor(z+RADIUS)-ESCAPE_GAP);
    if(!best){
      for(const [dx,dy,dz] of escapeOffsets){
        consider(dx?ix+dx+.5:x,dy?iy+dy+ESCAPE_GAP:y,dz?iz+dz+.5:z);
      }
    }
    if(!best){
      for(let up=4;up<=16&&!best;up++)consider(x,iy+up+ESCAPE_GAP,z);
    }
    if(!best)return false;
    const [a,b,c]=best,length=Math.hypot(a-x,c-z);
    d.x=a;d.y=b;d.z=c;
    d.vx=length?(a-x)/length*.72:0;
    d.vy=1.3;
    d.vz=length?(c-z)/length*.72:0;
    d.grounded=false;return true;
  }
  function motion(d,dt,portalOn){
    const oldGround=d.grounded;
    if(hits(d.x,d.y,d.z,solid)){
      if(clock<(escapeAt.get(d)??0))return false;
      if(escape(d)){escapeAt.delete(d);return true;}
      escapeAt.set(d,clock+ESCAPE_RETRY);
      d.vx=d.vy=d.vz=0;d.grounded=false;return oldGround;
    }
    const surface=waterline?.(d.x,d.y,d.z);
    const afloat=surface!=null&&d.y<=surface+.13;
    if(afloat){
      const lift=Math.min(2.4,(surface+.035-d.y)*11);
      d.vy+=(lift-d.vy)*(1-Math.exp(-12*dt));
      d.vy=Math.max(-2.5,d.vy);
      const drag=Math.exp(-3*dt);
      d.vx*=drag;
      d.vz*=drag;
    }
    if(!afloat&&d.grounded&&hits(d.x,d.y-.045,d.z)&&Math.hypot(d.vx,d.vz)<.035){d.vx=d.vy=d.vz=0;return false;}
    d.grounded=false;
    if(!afloat)d.vy=Math.max(-16,d.vy-18*dt);
    const count=Math.max(1,Math.ceil(Math.max(Math.abs(d.vx),Math.abs(d.vy),Math.abs(d.vz))*dt/.13));
    const h=dt/count;
    for(let i=0;i<count;i++){
      const from=portalOn&&(Math.abs(d.vx)+Math.abs(d.vz)>.0001)?[d.x,d.y,d.z]:null;
      const x=d.x+d.vx*h;if(!hits(x,d.y,d.z))d.x=x;else d.vx=0;
      const z=d.z+d.vz*h;if(!hits(d.x,d.y,z))d.z=z;else d.vz=0;
      const y=d.y+d.vy*h;
      if(!hits(d.x,y,d.z))d.y=y;
      else{
        // Use a few subdivisions to settle at the contact plane rather than floating above it.
        let open=d.y,blocked=y;
        for(let j=0;j<4;j++){const mid=(open+blocked)/2;if(hits(d.x,mid,d.z))blocked=mid;else open=mid;}
        d.y=open;if(d.vy<0)d.grounded=true;d.vy=0;
      }
      if(from){
        const portal=transfer(d,from,[d.x,d.y,d.z],RADIUS,hits);
        if(portal){
          [d.x,d.y,d.z]=portal.at;[d.vx,d.vy,d.vz]=portal.velocity;d.grounded=false;
          return true;
        }
      }
    }
    const damping=Math.exp(-(d.grounded?10:1.35)*dt);
    d.vx*=damping;d.vz*=damping;
    return d.grounded!==oldGround;
  }

  function lineClear(ax,ay,az,bx,by,bz,radius=0){
    const dx=bx-ax,dy=by-ay,dz=bz-az;
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.13));
    if(radius){
      for(let i=1;i<=count;i++){const t=i/count;if(hits(ax+dx*t,ay+dy*t,az+dz*t))return false;}
    }else{
      // Point rays sample at the same positions but visit each consecutive
      // voxel once; full-block pickup/merge barriers cannot vary inside it.
      let lx=NaN,ly=NaN,lz=NaN;
      for(let i=1;i<=count;i++){
        const t=i/count,x=Math.floor(ax+dx*t),y=Math.floor(ay+dy*t),z=Math.floor(az+dz*t);
        if(x===lx&&y===ly&&z===lz)continue;
        lx=x;ly=y;lz=z;
        if(obstacle(x,y,z))return false;
      }
    }
    return true;
  }
  function inside(d,p){
    // Use a horizontal circle rather than a square, and reject other floors.
    const dx=d.x-p.x,dz=d.z-p.z;
    return dx*dx+dz*dz<=PICKUP_RADIUS*PICKUP_RADIUS&&d.y>=p.y-.75&&d.y<=p.y+2.1;
  }
  function canFly(d,p,manual=false){
    const reachable=manual?Math.hypot(d.x-p.x,d.y-p.y-.62,d.z-p.z)<=CLICK_PICKUP_RADIUS:inside(d,p);
    return reachable&&hasSpace(d)&&!hits(d.x,d.y,d.z,solid)&&lineClear(d.x,d.y,d.z,p.x,p.y+.62,p.z)&&canCollect(d,p);
  }
  function ready(d,p,manual=false){
    return d.delay<=0&&clock>=(retryAt.get(d)??0)&&!flights.has(d)&&!couriers.has(d)&&canFly(d,p,manual);
  }
  function beginFlight(d,manual){
    flights.set(d,{manual,time:0,origin:{x:d.x,y:d.y,z:d.z,vx:d.vx,vy:d.vy,vz:d.vz,grounded:d.grounded,id:d.id,count:d.count,wear:d.wear}});
  }
  function target(origin,dir,p,limit=CLICK_PICKUP_RADIUS){
    let best=null;limit=Math.min(limit,CLICK_PICKUP_RADIUS+5);
    for(const d of items){
      if(!d.death&&!dropVisible(d.age)||d.delay>0||flights.has(d)||couriers.has(d))continue;
      const x=d.x-origin[0],y=d.y+.16-origin[1],z=d.z-origin[2],along=x*dir[0]+y*dir[1]+z*dir[2];
      if(along<0||along>limit+.32)continue;
      const off=x*x+y*y+z*z-along*along,r=.32;if(off>r*r)continue;
      const t=Math.max(0,along-Math.sqrt(r*r-off));
      if(t>=limit||!lineClear(origin[0],origin[1],origin[2],d.x,d.y+.16,d.z)||!ready(d,p,true))continue;
      best={item:d,t};limit=t;
    }
    return best;
  }
  function collectAt(d,p){
    if(!d||!items.includes(d)||!ready(d,p,true))return false;
    beginFlight(d,true);return true;
  }
  function clearMergeFlights(){
    for(const f of mergeFlights)incoming.delete(f.target);
    mergeFlights.length=0;
  }
  function expireMergeFlights(){
    let n=0;
    for(const f of mergeFlights){
      if(clock-f.born<f.duration){mergeFlights[n++]=f;continue;}
      const count=(incoming.get(f.target)??0)-f.moved;
      if(count>0)incoming.set(f.target,count);else incoming.delete(f.target);
    }
    mergeFlights.length=n;
  }
  function queueMergeFlight(a,b,moved,player){
    if(mergeFlights.length>=MAX_MERGE_FLIGHTS||couriers.has(a)||couriers.has(b)||
      Math.hypot(a.x-player.x,a.z-player.z)>32)return;
    const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),calm=!mergeMotion();
    const rise=calm?.12:.37+Math.min(.26,d*.07),x=(a.x+b.x)*.5,y=(a.y+b.y)*.5+.14+rise,z=(a.z+b.z)*.5;
    const lift=lineClear(a.x,a.y+.14,a.z,x,y,z)&&lineClear(x,y,z,b.x,b.y+.14,b.z)?rise:0;
    if(d<.08&&!lift)return;
    incoming.set(b,(incoming.get(b)??0)+moved);
    mergeFlights.push({id:a.id,death:a.death===true,moved,target:b,a:{x:a.x,y:a.y,z:a.z},b:{x:b.x,y:b.y,z:b.z},born:clock,duration:calm?.48:.62+Math.min(.26,d*.065),lift});
  }
  function mergeNearby(player){
    const cells=new Map();let dirty=false;
    const cellKey=(id,x,z)=>id+'|'+x+','+z;
    for(const d of items){
      const cap=stackLimit(d.id);
      if(cap===1||d.age>=DROP_LIFETIME-DROP_WARNING_SECONDS||!d.grounded||flights.has(d)||Math.hypot(d.vx,d.vz)>.14)continue;
      const x=Math.floor(d.x/MERGE_RADIUS),z=Math.floor(d.z/MERGE_RADIUS),kind=(d.death?"death:":"normal:")+d.id;
      for(let a=-1;a<=1&&d.count&&!incoming.has(d);a++)for(let b=-1;b<=1&&d.count;b++){
        const bucket=cells.get(cellKey(kind,x+a,z+b));
        if(!bucket)continue;
        for(const pile of bucket){
          if(!d.count)break;
          if(pile.count>=cap||Boolean(pile.delay)!==Boolean(d.delay)||Math.abs(d.y-pile.y)>.32||
            (d.x-pile.x)**2+(d.z-pile.z)**2>MERGE_RADIUS**2||
            !lineClear(d.x,d.y+.08,d.z,pile.x,pile.y+.08,pile.z))continue;
          const moved=Math.min(cap-pile.count,d.count);
          queueMergeFlight(d,pile,moved,player);
          pile.count+=moved;d.count-=moved;
          // Keep the earlier expiry and the later lock, not an infinite refresh or faster pickup.
          pile.age=Math.max(pile.age,d.age);pile.delay=Math.max(pile.delay,d.delay);
          if(d.rootTime)pile.rootTime=Math.max(pile.rootTime??0,d.rootTime);
          retryAt.set(pile,Math.max(retryAt.get(pile)??0,retryAt.get(d)??0));
          dirty=true;
        }
      }
      if(d.count>0&&d.count<cap){
        const key=cellKey(kind,x,z),bucket=cells.get(key);
        if(bucket)bucket.push(d);else cells.set(key,[d]);
      }
    }
    if(dirty){let n=0;for(const d of items)if(d.count>0)items[n++]=d;items.length=n;}
    return dirty;
  }
  function release(d,f,retry=true){
    const {x,y,z,vx,vy,vz,grounded}=f.origin;
    Object.assign(d,{x,y,z,vx,vy,vz,grounded});
    flights.delete(d);
    if(retry)retryAt.set(d,clock+RETRY_SECONDS);
  }
  function step(dt,player){
    if(!Number.isFinite(dt)||dt<=0||!player||![player.x,player.y,player.z].every(coord))return;
    dt=Math.min(dt,.10);
    mergeWait-=dt;clock+=dt;
    if(mergeFlights.length)expireMergeFlights();
    let dirty=false;
    const portalOn=Boolean(transfer&&transferEnabled());
    for(let i=items.length-1;i>=0;i--){
      const d=items[i];if(couriers.has(d))continue;
      const seed=!d.death&&roots(d.id);
      if(seed){if(d.age>0){d.age=0;dirty=true;}}else if(!d.death)d.age+=dt;
      d.delay=Math.max(0,d.delay-dt);
      if(!d.death&&(!seed&&d.age>=DROP_LIFETIME||d.y< -30)){items.splice(i,1);dirty=true;continue;}
      const f=flights.get(d);
      if(f){
        if(!canFly(f.origin,player,f.manual)){release(d,f);continue;}
        f.time=Math.min(FLIGHT_SECONDS,f.time+dt);
        const u=f.time/FLIGHT_SECONDS,t=u*u*(3-2*u);
        const {x,y,z}=f.origin;
        const nx=x+(player.x-x)*t,ny=y+(player.y+.62-y)*t,nz=z+(player.z-z)*t;
        if(!lineClear(d.x,d.y,d.z,nx,ny,nz,RADIUS)){release(d,f);continue;}
        d.x=nx;d.y=ny;d.z=nz;d.grounded=false;
        if(u<1)continue;
        const left=collect(stackOf(d),d);
        if(Number.isInteger(left)&&left>=0&&left<d.count){
          if(left===0){items.splice(i,1);flights.delete(d);}
          else {d.count=left;release(d,f);}
          dirty=true;
        }else release(d,f);
        continue;
      }
      if((Math.abs(d.x-player.x)>ACTIVE_RADIUS||Math.abs(d.z-player.z)>ACTIVE_RADIUS)&&!activeAway?.(d)||!loaded(Math.floor(d.x),Math.floor(d.z)))continue;
      if(motion(d,dt,portalOn))dirty=true;
      if(seed&&d.grounded&&d.delay<=0&&!incoming.has(d)&&Math.abs(d.vy)<.04&&(d.rootTime??0)<SAPLING_ROOT_SECONDS){
        d.rootTime=Math.min(SAPLING_ROOT_SECONDS,(d.rootTime??0)+dt);
        if(clock-rootSavedAt>=4){rootSavedAt=clock;dirty=true;}
      }
    }
    if(mergeWait<=0){dirty=mergeNearby(player)||dirty;mergeWait=MERGE_INTERVAL;}
    for(const d of items)if(ready(d,player))beginFlight(d,false);
    // A settled pile consumes one live item per successful planted cell. The
    // cursor is fair across piles; no work is scheduled for distant/unloaded drops.
    for(let n=items.length,spent=0;n>0&&spent<2&&items.length;n--){
      const i=rootCursor%items.length,d=items[i];rootCursor=i+1;
      if(d.death||!roots(d.id)||!d.grounded||d.delay>0||d.rootTime<SAPLING_ROOT_SECONDS||!d.rootTime||
        flights.has(d)||couriers.has(d)||incoming.has(d)||clock<(rootRetry.get(d)??0)||
        Math.hypot(d.x-player.x,d.z-player.z)>28||!loaded(Math.floor(d.x),Math.floor(d.z)))continue;
      spent++;
      const planted=plant(d,(x,y,z)=>lineClear(d.x,d.y+.13,d.z,x,y,z));
      rootRetry.set(d,clock+(planted?.6:2.5));
      if(!planted)continue;
      if(--d.count===0){items.splice(i,1);rootCursor=i;}
      dirty=true;
    }
    if(dirty)changed();
  }
  return {items,workerEligible,workerReach,takeForWorker,mergeFlights,mergeClock:()=>clock,visualCount:d=>d.count-(incoming.get(d)??0),groundItems:()=>couriers.size?items.filter(d=>!couriers.has(d)):items,courierOwner:d=>couriers.get(d)?.owner,courierEligible,liftForCourier,addCourierItem,isCourier,moveCourier,releaseCourier,normalCount:()=>count(),canSpawn,spawn,step,load,snapshot,clear,target,collectAt,pickupReady:(d,p)=>ready(d,p,true),visibleFrom:(d,eye)=>lineClear(eye[0],eye[1],eye[2],d.x,d.y+.18,d.z)};
}

