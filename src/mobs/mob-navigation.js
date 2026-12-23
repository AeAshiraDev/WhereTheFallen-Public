// Shared voxel locomotion for small creatures. Geometry is read on demand,
// never cached across world edits, and unloaded columns are treated as walls.
const EPS=.0002, F=.001;
const axes=[[1,0],[0,1],[-1,0],[0,-1]], diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]];
const order=(a,b)=>a.f-b.f||a.h-b.h;
function push(heap,q){
  let i=heap.length;heap.push(q);
  while(i>0){const p=(i-1)>>1;if(order(heap[p],q)<=0)break;heap[i]=heap[p];i=p;}
  heap[i]=q;
}
function pop(heap){
  const q=heap[0],last=heap.pop();
  if(heap.length){let i=0;
    for(let child=1;child<heap.length;child=i*2+1){
      if(child+1<heap.length&&order(heap[child+1],heap[child])<0)child++;
      if(order(last,heap[child])<=0)break;
      heap[i]=heap[child];i=child;
    }
    heap[i]=last;
  }
  return q;
}
export function createMobNavigation({loaded,blocked,support,hazard,barrier}){
  const direct={loaded,blocked,support,terrain:hazard};
  function clearance(x,y,z,spec,probe=direct){
    const r=spec.radius,x0=Math.floor(x-r+EPS),x1=Math.floor(x+r-EPS),z0=Math.floor(z-r+EPS),z1=Math.floor(z+r-EPS),y0=Math.floor(y+EPS),y1=Math.floor(y+spec.height-EPS);
    for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){
      if(!probe.loaded(ix,iz))return false;
      for(let iy=y0;iy<=y1;iy++)if(probe.blocked(ix,iy,iz))return false;
    }
    return true;
  }
  function rests(x,y,z,spec,probe=direct){
    const r=spec.radius,x0=Math.floor(x-r+EPS),x1=Math.floor(x+r-EPS),z0=Math.floor(z-r+EPS),z1=Math.floor(z+r-EPS),foot=Math.floor(y-F*2);
    for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++)if(probe.loaded(ix,iz)&&probe.support(ix,foot,iz,spec))return true;
    return false;
  }
  function move(m,dx,dz,spec,maxDrop=spec.maxDrop??1,probe=direct){
    let x=m.x,y=m.base??m.y,z=m.z;
    const dist=Math.hypot(dx,dz);maxDrop=maxDrop===3?3:maxDrop===2?2:1;
    if(dist<EPS||!Number.isFinite(dist))return null;
    const n=Math.ceil(dist/.22),sx=dx/n,sz=dz/n,startY=y;
    for(let i=0;i<n;i++){
      const nx=x+sx,nz=z+sz;
      if(barrier?.(x,y,z,nx,nz,spec))break;
      if(clearance(nx,y,nz,spec,probe)){
        if(!rests(nx,y,nz,spec,probe)){
          // Step down only when the footprint leaves its previous support
          // and the species can reach a dry landing without crossing a hazard.
          let landing=null;
          for(let h=1;h<=maxDrop&&y-h>=startY-maxDrop-.01;h++){
            if(!clearance(nx,y-h,nz,spec,probe))break;
            if(rests(nx,y-h,nz,spec,probe)){landing=y-h;break;}
          }
          if(landing===null)break;y=landing;
        }
      }else{
        // The current footprint is checked first at head height, then the
        // forward footprint at the raised pose. Unlike center-column floor
        // probes this sees the ledge as soon as the body reaches its face.
        if(y+1>startY+1.01||!clearance(x,y+1,z,spec,probe)||!clearance(nx,y+1,nz,spec,probe)||!rests(nx,y+1,nz,spec,probe))break;
        y++;
      }
      x=nx;z=nz;
    }
    return Math.hypot(x-m.x,z-m.z)>EPS?{x,y,z}:null;
  }

  // Java-style path malus: prefer a wider berth around danger without
  // making the only remaining dry corridor a wall. One hazard sets the cost.
  function malus(x,y,z,probe=direct){
    if(!probe.terrain)return 0;
    const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
    let worst=0;
    for(const [dx,dz] of axes){
      const sx=ix+dx,sz=iz+dz;
      if(!probe.loaded(sx,sz))continue;
      worst=Math.max(worst,probe.terrain(sx,iy,sz),probe.terrain(sx,iy-1,sz));
      if(worst>=5)break;
    }
    return worst;
  }
  const preferDirect=(m,q)=>!!q&&(!hazard||
    Math.floor(m.x)===Math.floor(q.x)&&Math.floor(m.z)===Math.floor(q.z)&&Math.floor(m.base??m.y)===Math.floor(q.y)||
    malus(q.x,q.y,q.z)<=malus(m.x,m.base??m.y,m.z));

  // A bounded 3D search over standable cell centers. Each edge uses the same
  // collision sweep as walking. No terrain is cached after the search ends.
  function findPath(m,gx,gz,spec,admit=()=>true,limit=96,{y:gy,range=9,reach=.62,acceptTarget,extraEdges}={}){
    if(!Number.isFinite(gx)||!Number.isFinite(gz))return [];
    const base=m.base??m.y,sx=Math.floor(m.x),sz=Math.floor(m.z);
    const origin={x:m.x,y:base,z:m.z,g:0,parent:null};
    const vertical=y=>Number.isFinite(gy)?Math.abs(y-gy):0;
    const heuristic=(x,y,z)=>Math.hypot(gx-x,gz-z)+vertical(y)*1.2;
    // Numeric keys are collision-free within the normal search window. Use
    // exact string keys outside it, including unusually wide custom routes.
    function col(x,z){
      const a=x-sx,b=z-sz;
      return Number.isInteger(a)&&Number.isInteger(b)&&Math.abs(a)<64&&Math.abs(b)<64?a*128+b:x+','+z;
    }
    function cell(x,y,z){
      const c=col(x,z);
      return typeof c==='number'&&Number.isInteger(y)&&y>=-32768&&y<32768?c*65536+y:x+','+y+','+z;
    }
    const key=(x,y,z)=>cell(Math.floor(x),Math.floor(y),Math.floor(z));
    origin.h=origin.f=heuristic(origin.x,origin.y,origin.z);
    origin.id=key(origin.x,origin.y,origin.z);
    const todo=[origin],costs=new Map([[origin.id,0]]);
    // A search is synchronous; share geometry answers between neighbor sweeps
    // only inside this search. Walking and the next search still see live edits.
    const columnCache=new Map(),blockedCache=new Map(),supportCache=new Map(),terrainCache=new Map(),malusCache=new Map();
    function memo(cache,key,read,x,y,z){
      let value=cache.get(key);
      if(value===undefined){value=Boolean(read(x,y,z,spec));cache.set(key,value);}
      return value;
    }
    const probe={
      loaded:(x,z)=>memo(columnCache,col(x,z),loaded,x,z),
      blocked:(x,y,z)=>memo(blockedCache,cell(x,y,z),blocked,x,y,z),
      support:(x,y,z)=>memo(supportCache,cell(x,y,z),support,x,y,z),
      terrain:hazard?(x,y,z)=>{
        const id=cell(x,y,z);
        let n=terrainCache.get(id);
        if(n===undefined){n=hazard(x,y,z)||0;terrainCache.set(id,n);}
        return n;
      }:null
    };
    let best=null,bestScore=origin.h+.25;
    const path=q=>{const list=[];for(;q?.parent;q=q.parent)list.push(q.action?{x:q.x,y:q.y,z:q.z,action:q.action}:{x:q.x,y:q.y,z:q.z});return list.reverse();};
    let expanded=0;
    while(todo.length&&expanded<limit){
      const cur=pop(todo);
      if(cur.g!==costs.get(cur.id))continue;
      expanded++;
      const cx=Math.floor(cur.x),cz=Math.floor(cur.z);
      if(cur.parent){
        const near=Math.hypot(gx-cur.x,gz-cur.z)<=reach&&vertical(cur.y)<.85;
        const usable=!near||!acceptTarget||acceptTarget(cur);
        const score=cur.h+cur.g*.07+(usable?0:reach+1);
        if(score<bestScore){bestScore=score;best=cur;}
        if(near&&usable)return path(cur);
      }
      function edge(dx,dz,level=false){
        const x=cx+dx+.5,z=cz+dz+.5;
        if(Math.abs(cx+dx-sx)>range||Math.abs(cz+dz-sz)>range)return null;
        const q=move(cur,x-cur.x,z-cur.z,spec,spec.maxDrop??1,probe);
        const next=q&&Math.hypot(x-q.x,z-q.z)<EPS&&admit(q)?q:null;
        return next&&(!level||Math.abs(next.y-cur.y)<.01)?next:null;
      }
      const visit=(q,cost)=>{
        if(!q)return;
        const id=key(q.x,q.y,q.z);
        let risk=malusCache.get(id);
        if(risk===undefined){risk=malus(q.x,q.y,q.z,probe);malusCache.set(id,risk);}
        const dy=q.y-cur.y;
        const g=cur.g+cost+.34*Math.abs(dy)+Math.max(0,-dy-1)*.45+risk;
        if((costs.get(id)??Infinity)<=g)return;
        costs.set(id,g);
        const h=heuristic(q.x,q.y,q.z);
        push(todo,{...q,id,g,h,f:g+h,parent:cur});
      };
      if(extraEdges)extraEdges(cur,visit,{range:q=>Math.abs(Math.floor(q.x)-sx)<=range&&Math.abs(Math.floor(q.z)-sz)<=range});
      const side=axes.map(([dx,dz])=>edge(dx,dz));
      for(const q of side)visit(q,1);
      for(const [dx,dz] of diagonals){
        // Do not thread diagonally between two corners or jump across an edge.
        const a=side[dx>0?0:2],b=side[dz>0?1:3];
        if(a&&b&&Math.abs(a.y-cur.y)<.01&&Math.abs(b.y-cur.y)<.01)visit(edge(dx,dz,true),Math.SQRT2);
      }
    }
    return path(best);
  }
  function route(m,gx,gz,spec,admit,limit){return findPath(m,gx,gz,spec,admit,limit)[0]??null;}
  return {move,route,findPath,preferDirect,clear:(x,y,z,spec)=>clearance(x,y,z,spec),canStand:(x,y,z,spec)=>clearance(x,y,z,spec)&&rests(x,y,z,spec)};
}

export function clearMobDetour(m,clock){
  m.navPoint=null;m.navPath=null;m.navIndex=0;
  if(clock!==undefined)m.navNext=Math.min(m.navNext??Infinity,clock+.18);
}

// Cache a route across corners instead of searching at every corner and
// accidentally turning back toward the same wall. Real movement rechecks it.
export function mobDetour(navigation,m,gx,gz,spec,admit,clock,limit,goal={}){
  const changed=m.navIntent!==goal.intent||Math.hypot(gx-m.navGoalX,gz-m.navGoalZ)>2.5||
    (Number.isFinite(goal.y)&&(Math.abs(goal.y-m.navGoalY)>.85||!Number.isFinite(m.navGoalY)));
  if(changed){clearMobDetour(m);if(Number.isFinite(m.navGoalX))m.navNext=Math.min(m.navNext??Infinity,clock+.18);}
  const advance=()=>{
    while(m.navPath&&m.navIndex<m.navPath.length){
      const q=m.navPath[m.navIndex];
      if(Math.hypot(q.x-m.x,q.z-m.z)>.10||Math.abs(q.y-(m.base??m.y))>.55)return q;
      m.navIndex++;
    }
    return null;
  };
  m.navPoint=advance();
  if(m.navPoint&&(!admit(m.navPoint)||!navigation.canStand(m.navPoint.x,m.navPoint.y,m.navPoint.z,spec)))clearMobDetour(m,clock);
  if(!m.navPoint&&clock>=(m.navNext??-Infinity)){
    m.navNext=clock+.58+((m.id??0)%5)*.035;
    m.navGoalX=gx;m.navGoalZ=gz;m.navGoalY=goal.y;m.navIntent=goal.intent;
    m.navPath=navigation.findPath(m,gx,gz,spec,admit,limit,goal);
    m.navIndex=0;m.navPoint=advance();
  }
  return m.navPoint;
}

// The collision body is snapped to the safe destination floor. The renderer
// alone eases between floor heights; the signed offset never changes AI,
// reach, torch protection or path lookups.
export function beginMobStep(m,from,to){
  const dy=to-from;if(Math.abs(dy)<.5)return;
  const start=Math.max(-1.18,Math.min(3.12,(m.navVisualY??0)-dy));
  m.navStep={start,time:0,up:dy>0};m.navVisualY=start;
}
export function tickMobStep(m,dt){
  const s=m.navStep;if(!s)return;
  s.time+=dt;
  const t=Math.min(1,s.time/(s.up?.205:.25*Math.sqrt(Math.max(1,s.start))));
  if(t===1){m.navStep=null;m.navVisualY=0;return;}
  m.navVisualY=s.up?s.start*(1-t)**2+.15*Math.sin(Math.PI*t):s.start*(1-t*t);
}
