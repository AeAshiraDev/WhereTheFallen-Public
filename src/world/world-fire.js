// Deliberate local-world fires. Bounded state; no per-frame world scans.
// Scorch is a visual per-cell layer, not a permanent block ID replacement.
export const FIRE_MAX_ACTIVE=64,FIRE_MAX_MARKS=768,FIRE_SCORCH_SECONDS=1800,FIRE_SCORCH_LEVELS=8;
const dirs=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]];
const canopyDirs=[];
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(Math.abs(x)+Math.abs(y)+Math.abs(z)===2)canopyDirs.push([x,y,z]);
const crownLeaf=id=>typeof id==='string'&&/(?:^|_)(?:leaves|needles)(?:$|_)/.test(id);
const key=(x,y,z)=>x+','+y+','+z;
const regionKey=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
const localKey=(x,y,z)=>y*256+(z&15)*16+(x&15);
const grade=t=>Math.ceil(Math.max(0,t)/FIRE_SCORCH_SECONDS*FIRE_SCORCH_LEVELS);
export function fireFuel(id){
 if(typeof id!=='string'||/^(?:stripped_)?(?:crimson|warped)_/.test(id))return 0;
 if(/(?:^|_)(?:leaves|needles|sapling)(?:$|_)/.test(id)||/^(?:short_grass|tall_tuft|dry_grass|dead_shrub|fern|wildflower|pale_moss|bamboo|autumn_shrub|berry_sprout|berry_bush|berry_ripe)$/.test(id))return 8;
 if(/(?:^|_)(?:planks|log)(?:$|_)/.test(id)&&!/door|chest|bed|core|lamp|lantern|sign|furnace|crafting|repair/.test(id))return /_log(?:$|_)/.test(id)?27:19;
 if(/^(?:oak|pine|poplar|cherry|pale_oak|cedar|birch|spruce|maple|willow|ash|ebony|mahogany|acacia|jungle)_.*(?:fence|trapdoor|slab|stair)/.test(id)&&!/gate|trapdoor/.test(id))return 18;
 return 0;
}
export const FIRE_MAX_DEPTH=12;
export const fireAirPassable=id=>!id||fireFuel(id)===8;
export const isScorchable=id=>typeof id==='string'&&!/water|lava|glass|ice|torch|lantern|portal|rune|crown_lit|leaves|needle|sapling|bedrock|flower|crops|berry|grass_tuft|mote/.test(id);
export const encodeScorchRed=(red,level)=>red>=0&&level>0?red+4*Math.min(FIRE_SCORCH_LEVELS,level):red;
export function projectFireState(snapshot,x,y,z,state){
 if(!state)return;
 if(state.active&&snapshot.active.length<FIRE_MAX_ACTIVE)snapshot.active.push([x,y,z,...state.active.slice(3)]);
 if(state.scorch&&snapshot.scorch.length<FIRE_MAX_MARKS)snapshot.scorch.push([x,y,z,...state.scorch.slice(3)]);
}
export function makeWorldFire({read,loaded,wet,consume,dirty,lightDirty=()=>{},canCollapse=()=>false,random=Math.random}){
 const active=new Map(),marks=new Map(),regions=new Map();let elapsed=0,revision=0;
 const get=(x,y,z)=>read(x,y,z);
 const isLoaded=(x,z)=>loaded(x,z);
 function unmark(r){
  const k=key(r.x,r.y,r.z),rk=regionKey(r.x,r.z),a=regions.get(rk);
  if(!marks.delete(k))return;
  a?.delete(localKey(r.x,r.y,r.z));if(a&&!a.size)regions.delete(rk);
  dirty(r.x,r.y,r.z);revision++;
 }
 function stamp(x,y,z,type){
  if(!isScorchable(type))return;
  const k=key(x,y,z),r=marks.get(k);
  if(r&&r.type===type){
   if(r.level!==FIRE_SCORCH_LEVELS){r.level=FIRE_SCORCH_LEVELS;dirty(x,y,z);revision++;}
   r.left=FIRE_SCORCH_SECONDS;return;
  }
  if(r)unmark(r);
  if(marks.size>=FIRE_MAX_MARKS)return;
  const row={x,y,z,type,left:FIRE_SCORCH_SECONDS,level:FIRE_SCORCH_LEVELS};
  marks.set(k,row);const rk=regionKey(x,z);let a=regions.get(rk);if(!a){a=new Map();regions.set(rk,a);}
  a.set(localKey(x,y,z),row);dirty(x,y,z);revision++;
 }
 function stampAround(r){
  stamp(r.x,r.y,r.z,r.type);
  for(const [dx,dy,dz] of dirs){
   const x=r.x+dx,y=r.y+dy,z=r.z+dz;
   if(isLoaded(x,z))stamp(x,y,z,get(x,y,z));
  }
 }
 function open(x,y,z){return dirs.some(([dx,dy,dz])=>fireAirPassable(get(x+dx,y+dy,z+dz)));}
 function ignite(x,y,z,depth=0){
  const k=key(x,y,z),type=get(x,y,z),duration=fireFuel(type);
  if(!duration||!isLoaded(x,z)||active.has(k)||active.size>=FIRE_MAX_ACTIVE||wet(x,y,z)||!open(x,y,z))return false;
  const r={x,y,z,type,left:duration,spread:duration===8?1.2:2.3,depth};
  active.set(k,r);stampAround(r);lightDirty(x,y,z);revision++;return true;
 }
 function spreadCanopy(r){
  if(!crownLeaf(r.type)||r.depth>=FIRE_MAX_DEPTH)return false;
  // Radiant heat can cross a single corner gap in a porous crown, but not solid walls.
  const offset=Math.floor(random()*canopyDirs.length);
  for(let i=0;i<canopyDirs.length;i++){
   const [dx,dy,dz]=canopyDirs[(i+offset)%canopyDirs.length],x=r.x+dx,y=r.y+dy,z=r.z+dz;
   if(!crownLeaf(get(x,y,z)))continue;
   if(!((dx&&fireAirPassable(get(r.x+dx,r.y,r.z)))||(dy&&fireAirPassable(get(r.x,r.y+dy,r.z)))||(dz&&fireAirPassable(get(r.x,r.y,r.z+dz)))))continue;
   if(ignite(x,y,z,r.depth+1))return true;
  }
  return false;
 }
 function extinguish(x,y,z){if(active.delete(key(x,y,z))){lightDirty(x,y,z);revision++;return true;}return false;}
 function replace(x,y,z,newType){
  const k=key(x,y,z),a=active.get(k),m=marks.get(k);
  if(a&&a.type!==newType){active.delete(k);lightDirty(x,y,z);revision++;}
  if(m&&m.type!==newType)unmark(m);
 }
 function step(dt){
  if(!Number.isFinite(dt)||dt<=0||(!active.size&&!marks.size))return false;
  elapsed+=Math.min(dt,1);if(elapsed<.5)return false;
  const t=elapsed;elapsed=0;let changed=false;
  for(const r of [...active.values()]){
   const {x,y,z}=r,k=key(x,y,z);
   if(!active.has(k)||!isLoaded(x,z))continue;
   if(get(x,y,z)!==r.type){replace(x,y,z,get(x,y,z));changed=true;continue;}
   if(wet(x,y,z)||!open(x,y,z)){extinguish(x,y,z);changed=true;continue;}
   r.left-=t;r.spread-=t;
   if(r.spread<=0){
    const foliage=fireFuel(r.type)===8;
    r.spread+=foliage?1.2:2.3;stampAround(r);
    // Only contact-connected fuel, preferentially upward. Bounded generations
    // prevent a single spark from burning an entire procedural world.
    if(r.depth<FIRE_MAX_DEPTH&&active.size<FIRE_MAX_ACTIVE){
     const offset=Math.floor(random()*dirs.length);
     let spreadCount=0;
     for(let i=0;i<dirs.length;i++){
      const [dx,dy,dz]=dirs[(i+offset)%dirs.length];
      const target=get(x+dx,y+dy,z+dz),porous=fireFuel(target)===8;
      if(random()<(dy>0?.95:dy<0?.24:porous||foliage?.78:.58)&&ignite(x+dx,y+dy,z+dz,r.depth+1)){changed=true;if(++spreadCount>=(foliage?2:1))break;}
     }
     if(spreadCount===0&&crownLeaf(r.type)&&random()<.8&&spreadCanopy(r))changed=true;
    }
   }
   if(r.left<=0){
    // Keep a charred lower trunk until the burning upper section is consumed.
    // Bounded grace prevents a floating, still-burning crown without immortal logs.
    if(r.type.endsWith('_log')&&!canCollapse(x,y,z,r.type)&&active.has(key(x,y+1,z))&&(r.hold??0)<22){r.left=.55;r.hold=(r.hold??0)+t;continue;}
    stampAround(r);active.delete(k);lightDirty(x,y,z);revision++;changed=true;
    spreadCanopy(r);
    if(consume(x,y,z,r.type)!==false)replace(x,y,z,get(x,y,z));
   }
  }
  for(const m of [...marks.values()]){
   if(isLoaded(m.x,m.z)&&get(m.x,m.y,m.z)!==m.type){unmark(m);changed=true;continue;}
   if(active.has(key(m.x,m.y,m.z)))continue;
   m.left-=t;
   if(m.left<=0){unmark(m);changed=true;continue;}
   const next=grade(m.left);if(next!==m.level){m.level=next;dirty(m.x,m.y,m.z);revision++;changed=true;}
  }
  return changed;
 }
 function reset(){active.clear();marks.clear();regions.clear();elapsed=0;revision++;}
 function snapshot(){return {active:[...active.values()].map(r=>[r.x,r.y,r.z,r.type,r.left,r.spread,r.depth,r.hold??0]),scorch:[...marks.values()].map(r=>[r.x,r.y,r.z,r.type,r.left])};}
 const validPos=r=>Array.isArray(r)&&r.slice(0,3).length===3&&r.slice(0,3).every(v=>Number.isSafeInteger(v)&&Math.abs(v)<1e6);
 function load(s){
  reset();if(!s||typeof s!=='object')return;
  for(const r of Array.isArray(s.scorch)?s.scorch.slice(0,FIRE_MAX_MARKS):[]){
   if(!validPos(r)||!isScorchable(r[3])||!Number.isFinite(r[4])||r[4]<=0||r[4]>FIRE_SCORCH_SECONDS)continue;
   const [x,y,z,type,left]=r,k=key(x,y,z),rk=regionKey(x,z);if(marks.has(k))continue;
   const m={x,y,z,type,left,level:grade(left)};marks.set(k,m);if(!regions.has(rk))regions.set(rk,new Map());regions.get(rk).set(localKey(x,y,z),m);
  }
  for(const r of Array.isArray(s.active)?s.active.slice(0,FIRE_MAX_ACTIVE):[]){
   if(!validPos(r)||!fireFuel(r[3])||!Number.isFinite(r[4])||r[4]<=0||r[4]>fireFuel(r[3])||!Number.isFinite(r[5])||r[5]<0||r[5]>2.5||!Number.isInteger(r[6])||r[6]<0||r[6]>FIRE_MAX_DEPTH)continue;
   const [x,y,z,type,left,spread,depth,hold=0]=r;active.set(key(x,y,z),{x,y,z,type,left,spread,depth,hold:Number.isFinite(hold)?Math.max(0,Math.min(23,hold)):0});
  }
 }
  function capture(x,y,z){const a=active.get(key(x,y,z)),m=marks.get(key(x,y,z));return a||m?{active:a?[a.x,a.y,a.z,a.type,a.left,a.spread,a.depth,a.hold??0]:null,scorch:m?[m.x,m.y,m.z,m.type,m.left]:null}:null;}
  function restore(x,y,z,state){if(!state)return false;const type=get(x,y,z);
    if(state.scorch&&state.scorch[3]===type){stamp(x,y,z,type);const m=marks.get(key(x,y,z));if(m){m.left=state.scorch[4];m.level=grade(m.left);dirty(x,y,z);}}
    if(state.active&&state.active[3]===type&&ignite(x,y,z,state.active[6])){const a=active.get(key(x,y,z));a.left=state.active[4];a.spread=state.active[5];a.hold=state.active[7]??0;return true;}return false;}
  return {ignite,extinguish,replace,step,reset,snapshot,load,capture,restore,get activeCount(){return active.size;},get markCount(){return marks.size;},get revision(){return revision;},burning:()=>active.values(),has:(x,y,z)=>active.has(key(x,y,z)),region:(cx,cz)=>regions.get(cx+','+cz),markLevel:(region,x,y,z)=>region?.get(localKey(x,y,z))?.level??0};
}

