import {plantStageWait,PLANT_MAX_WAIT} from './plant-clock.js?v=java1';
import {TREE_HALO,treePlan,highlandTreeVoxels,WORLD_CEILING} from './terrain-profile.js?v=overworld1024-flat200-frontier1';
const colors={oak:'Oak',pine:'Pine',poplar:'Red Poplar',birch:'Birch',cherry:'Cherry',pale_oak:'Pale Oak',acacia:'Acacia',jungle:'Jungle',dark_oak:'Dark Oak',mangrove:'Mangrove'};
const variants=[['orange_poplar_sapling',{trunk:'poplar_log',leaves:'orange_leaves',name:'Orange Poplar Sapling'}],['yellow_poplar_sapling',{trunk:'poplar_log',leaves:'yellow_leaves',name:'Yellow Poplar Sapling'}]];
// Keep the original poplar_sapling ID as red for old saves. The leaf block, not the shared log ID, identifies autumn colors.
export const FORESTRY_SAPLINGS=Object.freeze(Object.fromEntries([...Object.entries(colors).map(([k,v])=>[k+'_sapling',{trunk:k+'_log',leaves:k==='poplar'?'red_leaves':k+'_leaves',name:v+' Sapling'}]),...variants].map(([id,info])=>[id,Object.freeze(info)])));
const saplingsByLeaf=new Map(Object.entries(FORESTRY_SAPLINGS).map(([id,info])=>[info.leaves,id]));
export const saplingForLog=id=>typeof id==='string'&&id.endsWith('_log')&&Object.hasOwn(FORESTRY_SAPLINGS,id.slice(0,-4)+'_sapling')?id.slice(0,-4)+'_sapling':null;
export const saplingForLeaf=id=>saplingsByLeaf.get(id)??null;
export function foliageLoot(id,skill=()=>false,random=Math.random,bonus=()=>0){
  const sapling=saplingForLeaf(id),drops=[];
  if(!sapling)return drops;
  if(random()<((skill('seed_eye')?.12:.08)+bonus('sprouts')))drops.push({id:sapling,count:1});
  if(random()<((skill('twigs')?.25:.10)+bonus('sticks')))drops.push({id:'stick',count:1});
  return drops;
}
export const canPlantSapling=id=>['grass','dirt','tilled_soil','moss_block','podzol','mycelium','mud','snow_block','rooted_dirt','coarse_dirt'].includes(id);

const seedSpread=[];
for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++)if(x*x+z*z<=144)seedSpread.push([x,z]);
seedSpread.sort((a,b)=>a[0]*a[0]+a[1]*a[1]-b[0]*b[0]-b[1]*b[1]);
export function fallenSaplingSite(drop,allowed){
  const x=Math.floor(drop.x),y=Math.floor(drop.y),z=Math.floor(drop.z);
  for(const [dx,dz] of seedSpread)for(const dy of [0,1,-1,2,-2]){
    const a=x+dx,b=y+dy,c=z+dz;
    if(allowed(a,b,c))return [a,b,c];
  }
  return null;
}
const isLog=id=>!!saplingForLog(id);
const isLeaf=id=>!!saplingForLeaf(id);
const K=p=>p.join(',');
const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const around=[];
const RANGE=6;
for(let a=-RANGE;a<=RANGE;a++)for(let b=-RANGE;b<=RANGE;b++)for(let c=-RANGE;c<=RANGE;c++)if(Math.abs(a)+Math.abs(b)+Math.abs(c)<=RANGE)around.push([a,b,c]);
around.sort((a,b)=>a.reduce((n,x)=>n+Math.abs(x),0)-b.reduce((n,x)=>n+Math.abs(x),0));
const pos=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger)&&Math.abs(p[0])<=1e6&&Math.abs(p[2])<=1e6&&p[1]>0&&p[1]<=WORLD_CEILING;
const MAX=1024,MAX_GROWN=128,MAX_WOOD=96;
export const FORESTRY_KEY='wildgrid-forestry-v1';
export function validForestryState(v){
  return !!v&&(v.version===1||v.version===2)&&Array.isArray(v.scans)&&v.scans.length<=MAX&&v.scans.every(pos)
    &&Array.isArray(v.plants)&&v.plants.length<=MAX&&v.plants.every(p=>Array.isArray(p)&&p.length===(v.version===1?5:7)&&pos(p.slice(0,3))&&Object.hasOwn(FORESTRY_SAPLINGS,p[3])&&Number.isFinite(p[4])&&p[4]>=0&&p[4]<=(v.version===1?120:PLANT_MAX_WAIT)&&(v.version===1||([0,1].includes(p[5])&&[1,1.3].includes(p[6]))))
    &&Array.isArray(v.grown)&&v.grown.length<=MAX_GROWN&&v.grown.every(g=>Array.isArray(g)&&g.length===4&&pos(g[0])&&Object.hasOwn(FORESTRY_SAPLINGS,g[1])&&Array.isArray(g[2])&&g[2].length<=MAX_WOOD&&g[2].every(pos)&&Array.isArray(g[3])&&g[3].length<=1200&&g[3].every(pos));
}
function grownVoxels(root,id){
  const [x,y,z]=root,{trunk,leaves}=FORESTRY_SAPLINGS[id];
  const seed=Math.abs((Math.imul(x,31337)^Math.imul(z,51437))>>>0);
  const isPine=trunk==='pine_log',isPoplar=trunk==='poplar_log';
  const height=(trunk==='jungle_log'?15:isPine||isPoplar?10:6)+seed%4;
  const form=isPine?(seed%2?'pine_spire':'pine_tiered'):trunk==='acacia_log'?'acacia':trunk==='mangrove_log'?'mangrove':isPoplar||trunk==='birch_log'?'poplar':seed%2?'oak_fork':'oak_spread';
  const bits=new Map();
  highlandTreeVoxels(x,z,{top:y-1,height,trunk,leaves,form,turn:seed%4},(a,b,c,type)=>{
    if(b<y)return;const p=[a,b,c],k=K(p);if(!bits.has(k)||type===trunk)bits.set(k,{p,type});
  });
  return bits;
}
// A support chain goes through face-adjacent leaves, never through empty space.
// Unloaded columns are unknown, not air: do not decide a leaf is orphaned there.
export function leafSupport(origin,read,loaded,distance=6){
  const seen=new Set([K(origin)]),q=[[...origin,0]];let unknown=false;
  for(let i=0;i<q.length;i++){
    const [x,y,z,d]=q[i];if(d>=distance)continue;
    for(const [dx,dy,dz] of dirs){
      const p=[x+dx,y+dy,z+dz],k=K(p);
      if(seen.has(k)||p[1]<=0||p[1]>WORLD_CEILING)continue;seen.add(k);
      if(!loaded(p[0],p[2])){unknown=true;continue;}
      const id=read(...p);if(isLog(id))return true;
      if(isLeaf(id))q.push([...p,d+1]);
    }
  }
  return unknown?null:false;
}
export function createForestry({read,loaded,edited=()=>false,write,profile=()=> 'highlands',drop=()=>{},obstructed=()=>false,skill=()=>false,random=Math.random,naturalTree=treePlan}){
  const scans=new Map(),candidates=new Map(),plants=new Map(),grown=new Map(),leafOwner=new Map(),woodOwner=new Map();
  let now=0,growing=false,plantElapsed=0;
  const wait=rate=>plantStageWait(7,random)/rate;
  const seed=(p,type,rate=1)=>({p,type,left:wait(rate),stage:0,rate});
  function queueLog(p){
    if(!pos(p)||scans.has(K(p))||scans.size>=MAX)return;
    scans.set(K(p),{p,next:now,offset:0,missing:false,pending:0});
  }
  function register(root,id,wood,leaves){
    if(grown.size>=MAX_GROWN)return;
    const key=K(root),tree={root,id,wood:new Map(wood.map(p=>[K(p),p])),leaves:new Map(leaves.map(p=>[K(p),p]))};
    grown.set(key,tree);
    for(const k of tree.wood.keys())woodOwner.set(k,key);
    for(const k of tree.leaves.keys())leafOwner.set(k,key);
  }
  function unownWood(p){
    const k=K(p),owner=woodOwner.get(k);
    if(owner===undefined)return;
    woodOwner.delete(k);const t=grown.get(owner);t?.wood.delete(k);if(t&&!t.wood.size&&!t.leaves.size)grown.delete(owner);
  }
  function onEdit(x,y,z,oldType,type){
    if(oldType===type||growing)return;
    const p=[x,y,z],k=K(p);
    if(Object.hasOwn(FORESTRY_SAPLINGS,oldType))plants.delete(k);
    if(Object.hasOwn(FORESTRY_SAPLINGS,type)&&plants.size<MAX)plants.set(k,seed(p,type,skill('nursery')?1.3:1));
    if(isLog(oldType)){unownWood(p);queueLog(p);}
    if(isLeaf(oldType)){const owner=leafOwner.get(k);leafOwner.delete(k);const t=grown.get(owner);t?.leaves.delete(k);if(t&&!t.wood.size&&!t.leaves.size)grown.delete(owner);}
  }
  function planFell(x,y,z,id){
    const start=[x,y,z],k=K(start);
    if(!isLog(id)||read(...start)!==id)return null;
    const owner=woodOwner.get(k),record=owner===undefined?null:grown.get(owner);
    if(record){
      const logs=[...record.wood.values()].filter(p=>loaded(p[0],p[2])&&read(...p)===id).slice(0,MAX_WOOD);
      return logs.length?{root:record.root,logs,sapling:record.id,leaves:[...record.leaves.values()].filter(p=>loaded(p[0],p[2])&&isLeaf(read(...p)))}:null;
    }
    if(edited(...start))return null;
    const p=profile(),range=p==='legacy'?0:TREE_HALO;
    const get=(rx,rz)=>{
      const t=naturalTree(rx,rz,p);
      if(!t||t.trunk!==id||y<t.top+1||y>t.top+t.height+5)return null;
      const root=[rx,t.top+1,rz],logs=new Map(),crown=new Map();
      if(p==='legacy'){
        for(let j=1;j<=t.height;j++){const b=[rx,t.top+j,rz];logs.set(K(b),b);}
        for(let j=t.pine?-3:-1;j<=2;j++){
          const r=t.pine?(j===2?0:j>=0||j===-2?1:2):j===2?1:2;
          for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
            const v=[rx+a,t.top+t.height+j,rz+b];crown.set(K(v),v);
          }
        }
      }
      else highlandTreeVoxels(rx,rz,t,(a,b,c,type)=>{const v=[a,b,c];(type===id?logs:crown).set(K(v),v);});
      if(!logs.has(k))return null;
      const natural=[...logs.values()].filter(p=>loaded(p[0],p[2])&&!edited(...p)&&read(...p)===id).slice(0,MAX_WOOD);
      const fromLeaves=saplingForLeaf(t.leaves);
      const sapling=FORESTRY_SAPLINGS[fromLeaves]?.trunk===id?fromLeaves:saplingForLog(id);
      const leaves=[...crown.values()].filter(v=>loaded(v[0],v[2])&&!edited(...v)&&read(...v)===t.leaves);
      return natural.length?{root,logs:natural,sapling,leaves}:null;
    };
    const direct=get(x,z);if(direct)return direct;
    for(let r=1;r<=range;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
      const found=get(x+a,z+b);if(found)return found;
    }
    return null;
  }
  function shedLeaf(p,id){
    for(const item of foliageLoot(id,skill,random))drop(...p,item);
  }
  function candidate(p,parent){
    const k=K(p);if(candidates.has(k)||candidates.size>=MAX*4)return;
    parent.pending++;candidates.set(k,{p,parent,due:now+1.5+random()*3.5});
  }
  function tick(dt,budget=1.4){
    const elapsed=Math.max(0,Math.min(1,dt));now+=elapsed;plantElapsed+=elapsed;const end=performance.now()+budget;
    let moves=0;
    for(const [key,job] of scans){
      if(job.next>now||!loaded(job.p[0],job.p[2]))continue;
      while(job.offset<around.length&&moves++<360&&performance.now()<end){
        const d=around[job.offset++],p=job.p.map((v,i)=>v+d[i]);
        if(!pos(p))continue;
        if(!loaded(p[0],p[2])){job.missing=true;continue;}
        if(isLeaf(read(...p))&&(!edited(...p)||leafOwner.has(K(p))))candidate(p,job);
      }
      if(job.offset>=around.length){
        if(job.missing){job.offset=0;job.missing=false;job.next=now+10;}
        else if(!job.pending)scans.delete(key);
      }
      if(moves>=360||performance.now()>=end)break;
    }
    let checked=0;
    for(const [k,c] of candidates){
      if(checked>=8||performance.now()>=end)break;
      if(c.due>now||!loaded(c.p[0],c.p[2]))continue;
      checked++;
      const id=read(...c.p),owned=!edited(...c.p)||leafOwner.has(k);
      const support=isLeaf(id)&&owned?leafSupport(c.p,read,loaded):true;
      if(support===null){c.due=now+4;continue;}
      candidates.delete(k);c.parent.pending--;
      if(!support&&write(...c.p,null)!==false){
        shedLeaf(c.p,id);
        // Continue into the next disconnected leaf lobe, without scanning a second cube.
        for(const d of dirs){const n=c.p.map((v,i)=>v+d[i]);if(loaded(n[0],n[2])&&isLeaf(read(...n))&&(!edited(...n)||leafOwner.has(K(n))))candidate(n,c.parent);}
      }
    }
    if(plantElapsed<.75)return false;
    const plantStep=plantElapsed;plantElapsed=0;
    for(const s of plants.values())if(loaded(s.p[0],s.p[2]))s.left=Math.max(0,s.left-plantStep);
    let changed=false,checks=0;
    // Process at most a single tree world edit per update, even if many are ready.
    for(const [key,s] of plants){
      if(s.left>0||!loaded(s.p[0],s.p[2]))continue;
      const [x,y,z]=s.p;
      if(read(...s.p)!==s.type){plants.delete(key);continue;}
      if(!canPlantSapling(read(x,y-1,z))){s.left=wait(s.rate);continue;}
      if(s.stage===0){s.stage=1;s.left=wait(s.rate);continue;}
      if(checks++>=4)break;
      const bits=grownVoxels(s.p,s.type),wood=[],leaves=[];
      if(grown.size>=MAX_GROWN||[...bits.values()].some(({p,type})=>{
        if(!pos(p)||!loaded(p[0],p[2]))return true;
        const existing=read(...p);return isLog(type)&&(obstructed(...p)||!!existing&&K(p)!==key);
      })){s.left=wait(s.rate);continue;}
      growing=true;
      try{
        for(const [k,{p,type}] of bits){
          if(k!==key&&read(...p))continue;
          if(write(...p,type)!==false)(isLog(type)?wood:leaves).push(p);
        }
        if(wood.length)register(s.p,s.type,wood,leaves);
      }finally{growing=false;}
      plants.delete(key);changed=wood.length>0;break;
    }
    return changed;
  }
  function reset(){scans.clear();candidates.clear();plants.clear();grown.clear();leafOwner.clear();woodOwner.clear();now=plantElapsed=0;}
  function load(state,edits=[]){
    reset();
    if(validForestryState(state)){
      for(const p of state.scans)queueLog(p);
      for(const [x,y,z,type,left,stage,rate] of state.plants){
        const p=[x,y,z];plants.set(K(p),state.version===2?{p,type,left,stage,rate}:seed(p,type));
      }
      for(const [root,id,wood,leaves] of state.grown)register(root,id,wood,leaves);
    }
    for(const [x,y,z,id] of edits)if(Object.hasOwn(FORESTRY_SAPLINGS,id)&&plants.size<MAX&&!plants.has(K([x,y,z])))plants.set(K([x,y,z]),seed([x,y,z],id));
  }
  function snapshot(){
    return {version:2,scans:[...scans.values()].map(s=>s.p),plants:[...plants.values()].map(s=>[...s.p,s.type,s.left,s.stage,s.rate]),grown:[...grown.values()].map(t=>[t.root,t.id,[...t.wood.values()],[...t.leaves.values()]])};
  }
  return {onEdit,planFell,shedLeaf,tick,reset,load,snapshot,hasPendingPlants:()=>plants.size>0,hasNurserySpace:()=>plants.size<MAX,isManaged:(...p)=>woodOwner.has(K(p))||leafOwner.has(K(p))};
}

