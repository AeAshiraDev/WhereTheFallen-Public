import {plantStageWait,PLANT_MAX_WAIT} from '../world/plant-clock.js?v=java1';
export const FARM_KEY='wildgrid-survival-farm-v1';
export const STAGES=Object.freeze(['berry_sprout','berry_bush','berry_ripe']);
export const HEIGHTS=Object.freeze([.30,.53,.72]);
const MAX_PLOTS=4096,MAX_CLOCK=720*1e7;
const key=(x,y,z)=>[x,y,z].join(',');
const coordinate=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e6;
const time=n=>Number.isFinite(n)&&n>=0&&n<=MAX_CLOCK;
const validRate=n=>Number.isFinite(n)&&n>=1&&n<=2;
const rate=n=>validRate(n)?n:1;
const validPlot=v=>Array.isArray(v)&&v.slice(0,3).every(coordinate)&&(v.length===8
  ? validRate(v[3])&&v.slice(4).every(time)&&v[5]>0&&v[6]>v[5]&&v[7]>v[6]&&v[7]<=3*PLANT_MAX_WAIT&&v[4]<=v[7]+4
  : (v.length===4||v.length===5&&validRate(v[4]))&&time(v[3]));
export function validFarm(v){
  return Array.isArray(v)&&v.length<=MAX_PLOTS&&v.every(validPlot)&&new Set(v.map(([x,y,z])=>key(x,y,z))).size===v.length;
}
export function plantRay(origin,direction,x,y,z,height,maxDistance){
  const hi=[x+.85,y+height,z+.85],lo=[x+.15,y,z+.15];
  let near=0,far=maxDistance;
  for(let i=0;i<3;i++){
    if(Math.abs(direction[i])<1e-9){if(origin[i]<lo[i]||origin[i]>hi[i])return false;continue;}
    const a=(lo[i]-origin[i])/direction[i],b=(hi[i]-origin[i])/direction[i];
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
    if(near>far)return false;
  }
  return true;
}
export const FARM_AUTOMATION_RADIUS=24;
export function cropHarvest(active, {automatic=false,clear=false}={},random=Math.random,bonus=()=>0){
  const replant=automatic||(!clear&&active("farm_replant"));
  const berries=3+Number(random()<((active("farm_yield")?.25:0)+(automatic?0:bonus("fruit"))))-Number(replant);
  const items=[{id:"wildberry",count:berries}];
  if(random()<((active("farm_seed")?.35:0)+(automatic?0:bonus("seed"))))items.push({id:"berry_seed",count:1});
  return {replant,items,toPack:!automatic&&active("farm_pouch")};
}
const NEIGHBORS=[[-1,0],[1,0],[0,-1],[0,1]];
export function connectedFarm([x,y,z],{passable,eligible=()=>true,radius,limit}){
  if(limit<=0||!passable(x,y,z))return [];
  const queue=[[x,y,z]],seen=new Set([key(x,y,z)]),out=[],limit2=radius*radius;
  for(let i=0;i<queue.length&&out.length<limit;i++){
    const [px,py,pz]=queue[i];
    if(eligible(px,py,pz))out.push(queue[i]);
    for(const [dx,dz] of NEIGHBORS){
      const nx=px+dx,nz=pz+dz,id=key(nx,y,nz);
      if((nx-x)**2+(nz-z)**2>limit2||seen.has(id))continue;
      seen.add(id);if(passable(nx,y,nz))queue.push([nx,y,nz]);
    }
  }
  return out;
}
// Count only connected tilled soil at the same height, matching Row Sowing's reach.
export function fieldSurvey(origin,passable,read){
  const result={ripe:0,growing:0,empty:0,blocked:0};
  for(const p of connectedFarm(origin,{passable,radius:6,limit:113})){
    const crop=read(...p);
    if(crop===STAGES[2])result.ripe++;
    else if(crop===STAGES[0]||crop===STAGES[1])result.growing++;
    else if(!crop)result.empty++;
    else result.blocked++;
  }
  return result;
}
export function makeFarm(storage,random=Math.random){
  const plots=new Map();let sinceSave=0;
  function record(x,y,z,growth){
    const g=rate(growth),step=()=>plantStageWait(5,random)/g;
    const a=step(),b=a+step(),c=b+step();
    return [x,y,z,g,0,a,b,c];
  }
  function save(){try{storage.setItem(FARM_KEY,JSON.stringify([...plots.values()]));sinceSave=0;}catch{}}
  function load(){
    plots.clear();sinceSave=0;
    try {const list=JSON.parse(storage.getItem(FARM_KEY));if(validFarm(list))for(const row of list)plots.set(key(...row.slice(0,3)),row);}catch{}
  }
  function plant(x,y,z,clock,growth=1,restart=false,defer=false){
    const id=key(x,y,z),exists=plots.has(id);
    if(![x,y,z].every(coordinate)||!time(clock)||(exists&&!restart)||(!exists&&plots.size>=MAX_PLOTS))return false;
    plots.set(id,record(x,y,z,growth));if(!defer)save();return true;
  }
  function remove(x,y,z,defer=false){if(plots.delete(key(x,y,z))&&!defer)save();}
  function timeLeft(x,y,z){const p=plots.get(key(x,y,z));return p?.length===8?Math.max(0,p[7]-p[4]):null;}
  function growthStatus(x,y,z){
    const p=plots.get(key(x,y,z));if(p?.length!==8)return null;
    const remaining=timeLeft(x,y,z),total=p[7];
    return {percent:Math.floor(Math.max(0,1-remaining/total)*100),remaining};
  }
  function scan(elapsed,read,write,{keepRipe=false,automatic=null,loaded=null}={}){
    if(!Number.isFinite(elapsed)||elapsed<=0)return false;
    let changed=false,dirty=false,harvested=0,progress=false;
    for(const [id,row] of plots){
      const [x,y,z]=row;
      if(loaded&&!loaded(x,z))continue;
      const stage=STAGES.indexOf(read(x,y,z));
      if(stage<0||read(x,y-1,z)!=='tilled_soil'){plots.delete(id);dirty=true;continue;}
      const p=row.length===8?row:record(x,y,z,row[4]);
      if(p!==row){p[4]=stage===2?p[7]:stage===1?p[5]:0;plots.set(id,p);dirty=true;}
      const old=p[4];p[4]=Math.min(p[7]+4,old+elapsed);progress||=p[4]>old;
      const should=p[4]>=p[7]?2:p[4]>=p[5]?1:0;
      if(should>stage){if(write(x,y,z,STAGES[should])===false)continue;changed=dirty=true;}
      if(Math.max(stage,should)!==2)continue;
      if(!keepRipe){plots.delete(id);dirty=true;continue;}
      if(stage===2&&harvested<6&&p[4]>=p[7]+4&&automatic){
        const next=automatic(x,y,z);
        if(next){plots.set(id,record(x,y,z,next));dirty=changed=true;harvested++;}
      }
    }
    if(progress)sinceSave+=elapsed;
    if(dirty||sinceSave>=15)save();
    return changed;
  }
  return {load,save,plant,remove,scan,timeLeft,growthStatus,reset(){plots.clear();save();}};
}
