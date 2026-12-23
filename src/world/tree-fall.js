import {WORLD_CEILING} from './world-height.js';

// Restrict connectivity to one generated tree. Only move cells which lost
// their path to the original root when the cut voxel was removed.
export function detachedWood({root,logs},cut){
  const byKey=new Map(logs.map(p=>[String(p),p]));
  function flood(seed){
    const reached=new Set(),q=[seed];
    for(let i=0;i<q.length;i++){
      const p=q[i],key=String(p);
      if(!byKey.has(key)||reached.has(key))continue;
      reached.add(key);
      for(let a=0;a<3;a++)for(const d of [-1,1]){
        const next=p.slice();next[a]+=d;q.push(next);
      }
    }
    return reached;
  }
  const before=flood(root);
  byKey.delete(String(cut));
  const after=flood(root);
  return [...byKey.values()].filter(p=>p[1]>=cut[1]&&before.has(String(p))&&!after.has(String(p)));
}

export function makeFall(plan,cut,id,player){
  const logs=detachedWood(plan,cut);
  return makeWoodFall(plan,cut,id,player,logs,cut);
}

function makeWoodFall(plan,cut,id,player,logs,originalCut){
  if(!logs.length)return null;
  const [x,y,z]=cut,u=x+.5-player.x,v=z+.5-player.z;
  const dx=Math.abs(u)>Math.abs(v)?Math.sign(u):0,dz=dx?0:Math.sign(v)||1;
  const relative=([a,b,c])=>({along:(a-x)*dx+(c-z)*dz,side:(c-z)*dx-(a-x)*dz,h:b-y});
  const parts=logs.map(relative);
  const leaves=detachedLeaves(plan,logs,originalCut).map(pos=>({...relative(pos),pos}));
  const length=Math.max(1,...parts.map(p=>p.h));
  const drop=parts.some(p=>p.h===1&&!p.along&&!p.side);
  return {x,y,z,id,dx,dz,parts,logs,leaves,drop,angle:0,omega:.32,age:0,gravity:22/length};
}

// Fire can remove a trunk or side branch anywhere, including after the original
// root has burned away. Split the remaining known tree into supported components.
export function makeFireFalls(plan,cut,id,player,solid,loaded=()=>true){
 const cells=new Map(plan.logs.filter(p=>String(p)!==String(cut)).map(p=>[String(p),p])),all=new Set(cells.keys()),falls=[],assigned=new Set();
 const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 // Do not infer loss of support through unloaded chunk edges.
 if([...cells.values()].some(([x,y,z])=>!loaded(x,z)||dirs.some(([a,,c])=>!loaded(x+a,z+c))))return falls;
 while(cells.size){
  const seed=cells.values().next().value,q=[seed],logs=[];cells.delete(String(seed));let supported=false;
  for(let i=0;i<q.length;i++){
   const [x,y,z]=q[i];logs.push(q[i]);
   if(!all.has(String([x,y-1,z]))&&solid(x,y-1,z))supported=true;
   // A side contact to another solid structure is a brace, excluding leaves.
   for(const [a,b,c] of dirs){const t=[x+a,y+b,z+c],k=String(t);
    if(cells.has(k)){q.push(cells.get(k));cells.delete(k);}
    else if(b===0&&!all.has(k)&&solid(...t))supported=true;
   }
  }
  if(supported)continue;
  const low=logs.reduce((a,b)=>a[1]<=b[1]?a:b),pivot=[low[0],low[1]-1,low[2]];
  const f=makeWoodFall(plan,pivot,id,player,logs,cut);if(!f)continue;
  f.leaves=f.leaves.filter(l=>{const k=String(l.pos);if(assigned.has(k))return false;assigned.add(k);return true;});falls.push(f);
 }
 return falls;
}
// Match the existing landing order to its source parts for carried fire state.
export const landingParts=f=>f.start?[f.parts[0]]:f.rest!=null?f.parts:[...f.parts].sort((a,b)=>b.along-a.along);

// Drop into the kerf, then tip about the leading bottom edge on the stump.
// The edge pivot keeps the bottom corner above ground throughout rotation.
const DROP_TIME=Math.sqrt(1/12);
const TIP_TIME=DROP_TIME+.065;
function rotated(f,p,c,s){
  const r=p.along*c+p.h*s,h=p.h*c-p.along*s;
  return f.drop?[r+.5*(1-c-s),h+.5*(s-c-1)]:[r,h];
}
// The leaf physics probe needs only the translated center, not a 4x4 draw
// matrix. Round exactly as the Float32 render matrix did before flooring.
export function fallLeafProbe(f,p,c=Math.cos(f.angle),s=Math.sin(f.angle)){
  if(f.start){
    const pose=fallPose(f,p,f.x,f.z);
    return [f.x+Math.floor(pose[12]),Math.floor(pose[13]-.48),f.z+Math.floor(pose[14])];
  }
  const [r,h]=rotated(f,p,c,s);
  const lift=f.drop?Math.max(0,1-12*f.age*f.age):0;
  const down=Math.max(0,f.age-(f.contact??f.age));
  const height=Math.max(f.contact===undefined?-Infinity:(p.floor??-Infinity),f.y+h+lift-12*down*down);
  return [f.x+Math.floor(Math.fround(f.x-f.x+.5+f.dx*r-f.dz*p.side)),
    Math.floor(Math.fround(height+.5)-.48),f.z+Math.floor(Math.fround(f.z-f.z+.5+f.dz*r+f.dx*p.side))];
}
export function fallPose(f,p,ox=0,oz=0){
  if(f.start){
    const [dx,dz,angle,a,b,c]=f.start;
    const t=Math.min(1,12*f.age*f.age/(f.y-p.floor));
    const ease=t*t*(3-2*t);
    return timberPose([dx,dz,angle+(Math.PI/2-angle)*ease,a*(1-ease),b*(1-ease),c*(1-ease)],
      f.x-ox,f.y-(f.y-p.floor)*t,f.z-oz);
  }
  const {x,y,z,dx,dz,angle}=f,c=Math.cos(angle),s=Math.sin(angle);
  const [r,h]=rotated(f,p,c,s);
  const lift=f.drop?Math.max(0,1-12*f.age*f.age):0;
  const down=Math.max(0,f.age-(f.contact??f.age));
  const height=Math.max(f.contact===undefined?-Infinity:(p.floor??-Infinity),y+h+lift-12*down*down);
  return new Float32Array([1-dx*dx*(1-c),-dx*s,0,0,dx*s,c,dz*s,0,0,-dz*s,1-dz*dz*(1-c),0,
    x-ox+.5+dx*r-dz*p.side,height+.5,z-oz+.5+dz*r+dx*p.side,1]);
}

// Resolve the rotated grid bottom-up. Never replace a player, another log,
// a build or a liquid. A blocked column stacks the remaining wood above it.
export function landing(f,occupied){
  if(f.start){
    let y=f.y;
    while(y<=WORLD_CEILING&&occupied(f.x,y,f.z))y++;
    if(y>WORLD_CEILING)return null;
    while(y>1&&!occupied(f.x,y-1,f.z))y--;
    f.parts[0].floor=y;
    return [[f.x,y,f.z,f.id,[f.dx,f.dz,Math.PI/2,0,0,0]]];
  }
  if(f.rest!=null){
    const rows=leaningRows(f,occupied);
    if(rows)return rows;
    // A late obstruction can leave no free grid cell for a tilted log.
    // Resume the ordinary settling path rather than trapping it in flight.
    delete f.rest;
  }
  const rows=[],used=new Set();
  const busy=(x,y,z)=>used.has([x,y,z].join(','))||occupied(x,y,z);
  for(const p of [...f.parts].sort((a,b)=>b.along-a.along)){
    const x=f.x+f.dx*p.h-f.dz*p.side,z=f.z+f.dz*p.h+f.dx*p.side;
    let y=Math.max(1,f.y-p.along);
    while(y<=WORLD_CEILING&&busy(x,y,z))y++;
    if(y>WORLD_CEILING)return null;
    while(y>1&&!busy(x,y-1,z))y--;
    used.add([x,y,z].join(','));rows.push([x,y,z,f.id,[f.dx,f.dz,Math.PI/2,0,0,0]]);p.floor=y;
  }
  return rows;
}
export function advanceFall(f,dt){
  f.age+=dt;
  if(f.start)return 12*f.age*f.age>=f.y-f.parts[0].floor;
  if(f.drop&&f.age-dt<TIP_TIME){
    if(f.age<=TIP_TIME)return false;
    dt=f.age-TIP_TIME;
  }
  if(f.contact===undefined){
    f.omega+=f.gravity*Math.sin(f.angle+.09)*dt;
    f.angle=Math.min(f.rest??Math.PI/2,f.angle+f.omega*dt);
    if(f.angle===f.rest)return true;
    if(f.angle===Math.PI/2)f.contact=f.age;
    return false;
  }
  return f.parts.every(p=>f.y-p.along-12*(f.age-f.contact)**2<=p.floor);
}

// Multi-source flood: remaining branches win ties at the edge of a cut.
export function detachedLeaves(plan,logs,cut){
  const crown=new Map((plan.leaves??[]).map(p=>[String(p),p]));
  if(!crown.size)return [];
  const moving=new Set(logs.map(String)),queue=[],out=[];
  for(const p of plan.logs)if(!moving.has(String(p))&&String(p)!==String(cut))queue.push([p,false]);
  for(const p of logs)queue.push([p,true]);
  for(let i=0;i<queue.length&&crown.size;i++){
    const [p,falls]=queue[i];
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const q=p.slice();q[axis]+=sign;
      if(!crown.delete(String(q)))continue;
      queue.push([q,falls]);
      if(falls)out.push(q);
    }
  }
  return out;
}

// Sweep the rotating log squares through the vertical plane of the fall.
// Test both world and rotated axes, so a corner cannot pass through a wall.
export function planRest(f,solid){
  // A branch resting on an existing block cannot descend through it.
  if(f.drop&&f.logs.some(([x,y,z])=>solid(x,y-1,z)))f.drop=false;
  const reach=Math.max(...f.parts.map(p=>Math.hypot(p.h,p.along)),1);
  // The sweep tests the same cells at many nearby angles. Terrain cannot
  // change inside this synchronous call. Allocate one local plane per branch
  // side, and discard them before the next tree or after any edit.
  const bound=Math.ceil(reach)+3,stride=2*bound+1;
  const planes=stride*stride<=65536?new Map():null;
  function blocked(a,b,side){
    if(!planes||!Number.isInteger(side)||!Number.isInteger(a)||!Number.isInteger(b)||Math.abs(a)>bound||Math.abs(b)>bound)
      return solid(f.x+f.dx*a-f.dz*side,f.y+b,f.z+f.dz*a+f.dx*side);
    let plane=planes.get(side);
    if(!plane){
      if((planes.size+1)*stride*stride>262144)return solid(f.x+f.dx*a-f.dz*side,f.y+b,f.z+f.dz*a+f.dx*side);
      plane=new Uint8Array(stride*stride);planes.set(side,plane);
    }
    const i=(a+bound)+(b+bound)*stride,value=plane[i];
    if(value)return value===2;
    const hit=solid(f.x+f.dx*a-f.dz*side,f.y+b,f.z+f.dz*a+f.dx*side);
    plane[i]=hit?2:1;return hit;
  }
  function hits(angle){
    const c=Math.cos(angle),s=Math.sin(angle),limit=(1+c+s)*.5-.005;
    for(const p of f.parts){
      const [r,h]=rotated(f,p,c,s);
      for(let a=Math.ceil(r-limit);a<=r+limit;a++)for(let b=Math.ceil(h-limit);b<=h+limit;b++){
        if(b<0||a===0&&b===0)continue;
        const u=a-r,v=b-h;
        if(Math.abs(u*c-v*s)>=limit||Math.abs(u*s+v*c)>=limit)continue;
        if(blocked(a,b,p.side))return true;
      }
    }
    return false;
  }
  const step=.22/reach;
  for(let t=step;t<Math.PI/2+step;t+=step){
    let hi=Math.min(t,Math.PI/2);
    if(!hits(hi))continue;
    let lo=t-step;
    for(let i=0;i<8;i++){
      const mid=(lo+hi)/2;
      if(hits(mid))hi=mid;else lo=mid;
    }
    f.rest=Math.max(0,lo);
    return;
  }
}

// Preserve the continuous pose while assigning one mineable cell per log.
function leaningRows(f,occupied){
  const c=Math.cos(f.rest),s=Math.sin(f.rest),used=new Set(),rows=[];
  for(const p of f.parts){
    const [r,h]=rotated(f,p,c,s);
    let best=null,cost=Infinity;
    for(let a=Math.round(r)-1;a<=Math.round(r)+1;a++)for(let b=Math.round(h)-1;b<=Math.round(h)+1;b++){
      const d=(a-r)**2+(b-h)**2;
      if(d>=cost)continue;
      const x=f.x+f.dx*a-f.dz*p.side,z=f.z+f.dz*a+f.dx*p.side,y=f.y+b;
      if(y<1||y>WORLD_CEILING||used.has(String([x,y,z]))||occupied(x,y,z))continue;
      best=[x,y,z,f.id,[f.dx,f.dz,f.rest,(r-a)*f.dx,h-b,(r-a)*f.dz]];
      cost=d;
    }
    if(!best)return null;
    used.add(String(best.slice(0,3)));rows.push(best);
  }
  return rows;
}
export function timberPose([dx,dz,angle,ax,ay,az],x,y,z){
  const c=Math.cos(angle),s=Math.sin(angle);
  return new Float32Array([1-dx*dx*(1-c),-dx*s,0,0,dx*s,c,dz*s,0,0,-dz*s,1-dz*dz*(1-c),0,
    x+.5+ax,y+.5+ay,z+.5+az,1]);
}

// Timber uses the same rigid transform for its draw pose and close-range NPC sight.
export function timberLocal(pose,x,y,z){
  const a=x-pose[12],b=y-pose[13],c=z-pose[14];
  return [a*pose[0]+b*pose[1]+c*pose[2],a*pose[4]+b*pose[5]+c*pose[6],a*pose[8]+b*pose[9]+c*pose[10]];
}
export function timberWorld(pose,x,y,z){
  return [pose[12]+x*pose[0]+y*pose[4]+z*pose[8],pose[13]+x*pose[1]+y*pose[5]+z*pose[9],pose[14]+x*pose[2]+y*pose[6]+z*pose[10]];
}
export function timberLineEnter(pose,from,to){
  // Same local-space slab calculation, without two temporary vectors per ray.
  const ax=from[0]-pose[12],ay=from[1]-pose[13],az=from[2]-pose[14];
  const bx=to[0]-pose[12],by=to[1]-pose[13],bz=to[2]-pose[14];
  let t0=0,t1=1;
  for(let i=0;i<12;i+=4){
    const a=ax*pose[i]+ay*pose[i+1]+az*pose[i+2];
    const b=bx*pose[i]+by*pose[i+1]+bz*pose[i+2],d=b-a;
    if(Math.abs(d)<1e-7){if(Math.abs(a)>=.5)return null;continue;}
    const m=(-.5-a)/d,n=(.5-a)/d;
    t0=Math.max(t0,Math.min(m,n));t1=Math.min(t1,Math.max(m,n));if(t0>=t1)return null;
  }
  return t0;
}

export function timberOverlap(a,b,slop=.025){
  const delta=[b[12]-a[12],b[13]-a[13],b[14]-a[14]];
  if(Math.hypot(...delta)>=1.733)return false;
  const x=[[a[0],a[1],a[2]],[a[4],a[5],a[6]],[a[8],a[9],a[10]]];
  const y=[[b[0],b[1],b[2]],[b[4],b[5],b[6]],[b[8],b[9],b[10]]];
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const separates=u=>{
    const l=Math.hypot(...u);if(l<1e-6)return false;
    const r=.5*(x.reduce((s,v)=>s+Math.abs(dot(u,v)),0)+y.reduce((s,v)=>s+Math.abs(dot(u,v)),0));
    return r-Math.abs(dot(delta,u))<=slop*l;
  };
  if(x.some(separates)||y.some(separates))return false;
  for(const u of x)for(const v of y)if(separates([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]))return false;
  return true;
}

// Read only occupied timber cells in a small box. Sparse chunk buckets avoid
// hundreds of empty string-coordinate lookups; dense buckets use grid order.
export function timberBoxCells(angles,chunks,x0,y0,z0,x1,y1,z1,xzy=false){
  const buckets=[];let count=0;
  for(let cx=Math.floor(x0/16);cx<=Math.floor(x1/16);cx++)
    for(let cz=Math.floor(z0/16);cz<=Math.floor(z1/16);cz++){
      const rows=chunks.get(cx+','+cz);if(rows?.size){buckets.push(rows);count+=rows.size;}
    }
  const out=[],volume=(x1-x0+1)*(y1-y0+1)*(z1-z0+1);
  if(count<=volume){
    for(const bucket of buckets)for(const [key,p] of bucket){
      const {x,y,z}=p;if(x<x0||x>x1||y<y0||y>y1||z<z0||z>z1)continue;
      const rotation=angles.get(key);if(rotation)out.push({key,x,y,z,rotation});
    }
    out.sort(xzy?(a,b)=>a.x-b.x||a.z-b.z||a.y-b.y:(a,b)=>a.x-b.x||a.y-b.y||a.z-b.z);
  }else{
    const add=(x,y,z)=>{const key=[x,y,z].join(),rotation=angles.get(key);if(rotation)out.push({key,x,y,z,rotation});};
    for(let x=x0;x<=x1;x++){
      if(xzy){for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)add(x,y,z);}
      else{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)add(x,y,z);}
    }
  }
  return out;
}

// Recheck only the connected timber around a removed support. Traverse the
// saved grid (including diagonals used by inclined logs) bottom-up.
export function releaseTimber(changes,angles,read,blocked,brace=blocked,indexCells=null){
  if(!angles.size)return [];
  const seen=new Set(),pending=[],cells=[];
  function visit(x,y,z,key=[x,y,z].join(),rotation=angles.get(key)){
    if(!rotation||seen.has(key))return;
    seen.add(key);
    const id=read(x,y,z);
    if(id)pending.push({x,y,z,id,rotation});
  }
  for(const {x,y,z,check,cutTimber} of changes){
    if(check){visit(x,y,z);continue;}
    const test=(a,b,h,rot,key)=>{
      if(!rot)return;
      const [dx,dz,angle,i,j,k]=rot,c=Math.cos(angle),s=Math.sin(angle);
      const u=(a+i)*dx+(b+k)*dz,v=h+j,limit=(1+c+s)*.5+.015;
      const contact=Math.abs((a+i)*dz-(b+k)*dx)<.5&&
        Math.max(Math.abs(u),Math.abs(v),Math.abs(u*c-v*s),Math.abs(u*s+v*c))<=limit;
      if(contact||cutTimber||(!a&&!b&&h===1))visit(x+a,y+h,z+b,key,rot);
    };
    if(indexCells){
      for(const row of indexCells(x-2,y-2,z-2,x+2,y+2,z+2,true))test(row.x-x,row.z-z,row.y-y,row.rotation,row.key);
    }else for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let h=-2;h<=2;h++){
      const key=[x+a,y+h,z+b].join();test(a,b,h,angles.get(key),key);
    }
  }
  for(let i=0;i<pending.length;i++){
    const p=pending[i];
    if(indexCells){
      for(const row of indexCells(p.x-1,p.y-1,p.z-1,p.x+1,p.y+1,p.z+1,true))visit(row.x,row.y,row.z,row.key,row.rotation);
    }else for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let h=-1;h<=1;h++)
      visit(p.x+a,p.y+h,p.z+b);
  }
  // Only a solid lateral brace above the base can hold an inclined trunk.
  // A low stump or an obstruction below the pivot cannot balance it.
  if(changes.every(p=>p.check)){
    const supported=new Set();
    for(const p of pending){
      const [dx,dz,angle,a,b,c]=p.rotation;
      const x=p.x+a,y=p.y+b,z=p.z+c;
      if(angle>=Math.PI/2||blocked(p.x,p.y-1,p.z)&&!angles.has([p.x,p.y-1,p.z].join()))continue;
      const limit=(1+Math.cos(angle)+Math.sin(angle))*.5+.02;
      for(let i=Math.ceil(y-.45);i<=y+limit;i++){
        const X=Math.round(x+dx*limit),Z=Math.round(z+dz*limit);
        if(!angles.has([X,i,Z].join())&&brace(X,i,Z))supported.add(p);
      }
    }
    const keep=new Set(),index=new Map(pending.map(p=>[[p.x,p.y,p.z].join(),p]));
    for(const p of supported){
      if(keep.has(p))continue;
      keep.add(p);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let h=-1;h<=1;h++){
        const q=index.get([p.x+a,p.y+h,p.z+b].join());
        if(q&&!keep.has(q))supported.add(q);
      }
    }
    for(const p of keep)p.braced=true;
  }
  const freed=new Set(),reserved=new Set();
  for(const p of pending.sort((a,b)=>a.y-b.y)){
    if(p.braced)continue;
    const {x,y,z,rotation,id}=p;
    let floor=y;
    while(floor>1){
      const k=[x,floor-1,z].join();
      if(reserved.has(k)||(!freed.has(k)&&blocked(x,floor-1,z)))break;
      floor--;
    }
    if(floor===y)continue;
    freed.add([x,y,z].join());reserved.add([x,floor,z].join());
    const [dx,dz,angle]=rotation;
    cells.push({x,y,z,dx,dz,angle,id,age:0,leaves:[],parts:[{floor}],start:rotation});
  }
  return cells;
}
