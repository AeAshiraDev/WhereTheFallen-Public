import {stackLimit,validItemStack} from '../survival/item-stack.js?v=kit1';
import {toolLife,miningRule} from '../survival/survival-mining.js?v=building1';
import {RECIPES} from '../survival/crafting-recipes.js';
import {BLOCK_BY_ID} from '../art/block-catalog.js?v=building1-glass-solo2';
import {validCompanionName} from './npc-name.js?v=1';
import {outwardChunks,surveyCells,validSurvey} from './npc-chunk-survey.js?v=2';
import {forgeFuelSeconds,forgeInputsFor,forgeRecipeProducts,FINISH_SECONDS} from '../survival/survival-furnace.js?v=npc-recipes1';
import {FRACTURE_ORE} from '../world/fracture.js?v=2';
const oreTypes={iron:'iron_ore',coal:'coal_ore',shard:FRACTURE_ORE};
export const validOreTarget=value=>typeof value==='string'&&(value==='any'||Object.hasOwn(oreTypes,value));
export const matchesOreTarget=(value,block)=>value===undefined||value==='any'||oreTypes[value]===block;
import {repairMaterial} from '../survival/tool-repair.js?v=1';
const modes=['off','wood','ore','both','craft'],filters=['all','wood','mineral','match'];
export const exactStockId=filter=>typeof filter==='string'&&/^exact:[a-z0-9_]{1,72}$/.test(filter)?filter.slice(6):null;
const parsedStock=new Map();
export function listStockIds(filter){
  if(typeof filter!=='string'||!/^((list)|(restrict)):/.test(filter)||filter.length>280000)return null;
  if(parsedStock.has(filter))return parsedStock.get(filter);
  const strict=filter.startsWith('restrict:');
  const raw=filter.slice(strict?9:5),ids=raw?raw.split(','):[];
  if(ids.length<(strict?0:2)||ids.length>4000||!ids.every(id=>/^[a-z0-9_]{1,72}$/.test(id))||new Set(ids).size!==ids.length)return null;
  if(parsedStock.size>=48)parsedStock.clear();
  parsedStock.set(filter,ids);return ids;
}
export const validStockFilter=filter=>filters.includes(filter)||!!exactStockId(filter)||!!listStockIds(filter);
export const validStockPriority=p=>p==='high'||p==='normal'||p==='low';
export const stockPriorityRank=p=>p==='high'?2:p==='low'?0:1;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(a,b,r=.53)=>distance(a,b)<r&&Math.abs(a.y-b.y)<.23;
export const validWoodTarget=value=>typeof value==='string'&&(value==='any'||/^[a-z0-9_]{1,68}_log$/.test(value));
const workWoodTarget=c=>c?.mode==='ore'?undefined:c?.woodTarget;
export const matchesWoodTarget=(value,type)=>!value||value==='any'||value===type;
const woodSource=id=>typeof id==='string'&&id.endsWith('_log')&&recipes.has(id.replace(/_log$/,'_planks'));
const log=id=>id?.endsWith('_log'),plank=id=>id?.endsWith('_planks')||id==='plank';
const isWood=id=>log(id)||plank(id)||id==='stick';
const mineral=id=>['coal','raw_iron','cobble','fractured_shard'].includes(id);
const empty=()=>Array(36).fill(null);
const key=p=>[p.x,p.y,p.z].join(',');
const pos=p=>p&&typeof p==='object'&&['x','y','z'].every(k=>Number.isFinite(p[k]))&&Math.abs(p.x)<1e6&&Math.abs(p.z)<1e6&&Math.abs(p.y)<4096;
const cell=p=>pos(p)&&[p.x,p.y,p.z].every(Number.isInteger);
const copy=bag=>(bag??empty()).map(s=>s?{...s}:null);
const each=(bag,fn)=>bag.reduce((n,s)=>n+(s&&fn(s.id)?s.count:0),0);
const sortedStacks=bag=>[...bag.keys()].filter(i=>bag[i]);
export const acceptsStock=(filter,id,slots)=>filter==='exact:'+id||(filter==='restrict:'||listStockIds(filter)?.includes(id))||filter==='all'||filter==='wood'&&isWood(id)||filter==='mineral'&&(mineral(id)||id==='stone'||id==='obsidian')||filter==='match'&&slots.some(s=>s?.id===id);
export const validWorkRadius=r=>r===4||r===8||r===12||r===24;
export const validWorkArea=a=>pos(a)&&validWorkRadius(a.radius);
export const inWorkArea=(a,p)=>!a||Math.abs(p.y+.5-a.y)<=5.5&&Math.hypot(p.x+.5-a.x,p.z+.5-a.z)<=a.radius;
export const needsStonePick=c=>c?.gatherList?c.gatherList.includes('iron_ore'):!['coal','shard'].includes(c?.oreTarget);
const workOres=['iron_ore','coal_ore',FRACTURE_ORE];
const profiles=new Map(),sources=new Map(),toolsForDrop=['','wooden_pickaxe','stone_pickaxe','iron_pickaxe','shears'];
const neverGather=new Set(['bedrock','sea_kelp','tilled_soil','chest','furnace','repair_bench','crafting_table','camp_bunk']);
for(const [id,block] of BLOCK_BY_ID){
  if(neverGather.has(id)||block.fluid||block.legacyWindow||(block.internal&&!workOres.includes(id)))continue;
  const required=toolsForDrop.find(tool=>{const r=miningRule(id,tool);return !r.blocked&&!!r.drop&&Number.isFinite(r.seconds);});
  if(required===undefined)continue;
  const drop=miningRule(id,required).drop;
  profiles.set(id,{drop,required});
  if(!sources.has(drop))sources.set(drop,[]);
  sources.get(drop).push(id);
}
export const npcGatherProducts=Object.freeze([...profiles.keys()]);
export const npcCanGatherBlock=id=>profiles.has(id);
const naturalSources=id=>sources.get(id)??[];
export const validGatherList=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=npcGatherProducts.length&&new Set(ids).size===ids.length&&ids.every(npcCanGatherBlock);
const workAllowsResource=(c,kind,type,tools=false)=>{
  if(tools==='repair-wood'&&!repairPlanks.has(type?.replace(/_log$/,'_planks')))return false;
  if(typeof tools==='string'&&tools.startsWith('material:'))return naturalSources(tools.slice(9)).includes(type);
  if(c?.mode==='craft'||tools&&kind==='ore'){
    if(kind==='ore')return type==='iron_ore';
    if(kind==='wood'){
      if(c.craftItem?.endsWith('_planks'))return type===c.craftItem.replace(/_planks$/,'_log');
      return !!recipes.get(type?.replace(/_log$/,'_planks'));
    }
  }
  const ids=c?.gatherList;
  if(ids&&kind!=='stone'){
    if(tools&&kind==='wood')return !!recipes.get(type.replace(/_log$/,'_planks'));
    return ids.includes(type);
  }
  return kind==='ore'?workOres.includes(type)&&matchesOreTarget(c?.oreTarget,type):kind==='wood'?matchesWoodTarget(workWoodTarget(c),type):true;
};
export const npcStationProducts=['crafting_table','furnace','repair_bench'];
export const npcCraftProducts=Object.freeze([...new Set([...npcStationProducts,...RECIPES.map(r=>r.id),...forgeRecipeProducts])]);
const craftProducts=new Set(npcCraftProducts);
export const validCraftProduct=id=>craftProducts.has(id);
export const isNpcStationProduct=id=>npcStationProducts.includes(id);
export const validDeliveryGoal=q=>!!q&&Number.isSafeInteger(q.version)&&q.version>0&&Number.isInteger(q.count)&&q.count>=1&&q.count<=9999&&(q.batch===undefined||q.batch===true);
export function validColonyActor(c){
  return c===undefined||!!c&&modes.includes(c.mode)&&(c.oreTarget===undefined||validOreTarget(c.oreTarget))&&(c.woodTarget===undefined||validWoodTarget(c.woodTarget))&&(c.workArea===undefined||validWorkArea(c.workArea))&&(c.deliveryGoal===undefined||validDeliveryGoal(c.deliveryGoal))&&(c.gatherList===undefined||validGatherList(c.gatherList))&&(c.survey===undefined||validSurvey(c.survey))&&(c.craftItem===undefined||validCraftProduct(c.craftItem))&&Array.isArray(c.bag)&&c.bag.length===36&&c.bag.every(s=>s===null||typeof s.id==='string'&&s.id.length<=80&&validItemStack(s))&&
    (c.home===null||pos(c.home))&&(c.bed===null||cell(c.bed))&&typeof c.returning==='boolean'&&typeof c.respawn==='boolean'&&(c.haulPending===undefined||typeof c.haulPending==='boolean')&&
    (c.haulTurn===undefined||Number.isSafeInteger(c.haulTurn)&&c.haulTurn>0)&&
    (c.extraLoot===undefined||Array.isArray(c.extraLoot)&&c.extraLoot.length<=36&&c.extraLoot.every(id=>typeof id==='string'&&/^[a-z0-9_]{1,80}$/.test(id)));
}
export function validStockpiles(value){
  return value===undefined||Array.isArray(value)&&value.length<=18&&value.every(r=>r&&cell(r)&&validStockFilter(r.filter)&&(r.name===undefined||validCompanionName(r.name))&&(r.priority===undefined||validStockPriority(r.priority)))&&new Set(value.map(key)).size===value.length;
}
export function npcColony(m){
  return m.colony??={mode:'off',bag:empty(),home:null,bed:null,returning:false,respawn:false};
}
export function bagAdd(bag,stack){
  if(!validItemStack(stack))return null;
  const next=copy(bag);let n=stack.count;
  for(const i of sortedStacks(next)){
    const s=next[i];
    if(s.id!==stack.id||(s.wear??0)!==(stack.wear??0))continue;
    const delta=Math.min(n,stackLimit(s.id)-s.count);s.count+=delta;n-=delta;
    if(!n)return next;
  }
  for(let i=0;i<next.length;i++)if(!next[i]){
    const count=Math.min(n,stackLimit(stack.id));next[i]={...stack,count};n-=count;if(!n)return next;
  }
  return null;
}
function pay(bag,id){
  const match=id==='plank'?plank:s=>s===id;
  const i=bag.findIndex(s=>s&&match(s.id));if(i<0)return false;
  if(--bag[i].count===0)bag[i]=null;
  return true;
}
const recipes=new Map();
for(const {id,count:n,rows} of RECIPES){
  if(!recipes.has(id))recipes.set(id,[]);
  recipes.get(id).push({id,n,inputs:rows.flat().filter(i=>i!=='.'),table:rows.length>2||rows.some(r=>r.length>2)});
}
const missingInputs=(bag,r)=>{const next=copy(bag);return r.inputs.filter(id=>!pay(next,id));};
export function npcBatchSize(id){
  if(isNpcStationProduct(id)||!validCraftProduct(id))return 0;
  const yields=new Set((recipes.get(id)??[]).map(r=>r.n));
  if(forgeInputsFor(id).length)yields.add(1);
  return yields.size===1?[...yields][0]:0;
}
export function npcCraftGoal(old,previous,product,mode,once,version){
  if(mode!=='craft')return old;
  if(once){const count=npcBatchSize(product);return count?{version,count,batch:true}:old;}
  if(!old||product===previous||isNpcStationProduct(product))return old;
  const batch=old.batch===true&&npcBatchSize(product)>0;
  return {version,count:batch?npcBatchSize(product):old.count,...(batch?{batch:true}:{})};
}
export function npcRecipePreview(id,bag){
  if(!validCraftProduct(id))return [];
  const used=new Set(),options=[];
  function add(station,count,inputs){
    const sig=[station,count,...inputs.slice().sort()].join('|');
    if(used.has(sig))return;
    used.add(sig);
    const trial=copy(bag),items=new Map();
    for(const material of inputs){
      if(!items.has(material))items.set(material,{id:material,need:0,have:0});
      const row=items.get(material);row.need++;
      if(pay(trial,material))row.have++;
    }
    if(station==='furnace'){
      const fuel=trial.find(item=>item&&forgeFuelSeconds(item.id)>=FINISH_SECONDS);
      items.set('fuel',{id:'fuel',need:1,have:fuel?1:0,icon:fuel?.id??'coal'});
    }
    const materials=[...items.values()];
    options.push({station,count,materials,missing:materials.reduce((sum,item)=>sum+item.need-item.have,0)});
  }
  for(const r of recipes.get(id)??[])add(r.table?'table':'hand',r.n,r.inputs);
  for(const input of forgeInputsFor(id))add('furnace',1,[input]);
  return options.sort((a,b)=>a.missing-b.missing);
}
export function craftNpc(bag,id,hasTable){
  for(const r of recipes.get(id)??[]){
    if(r.table&&!hasTable)continue;
    const next=copy(bag);
    if(r.inputs.every(token=>pay(next,token))){
      const out=bagAdd(next,{id,count:r.n,...(toolLife(id)?{wear:0}:{})});
      if(out)return out;
    }
  }
  return null;
}
const working=(bag,w,stone=false)=>bag.findIndex(s=>s&&s.id.endsWith('_'+w)&&(!stone||!s.id.startsWith('wooden'))&&(s.wear??0)<toolLife(s.id));
const repairPlanks=new Set(['oak_planks','poplar_planks','pine_planks']);
const npcRepairInput=(bag,id)=>{
  const material=repairMaterial(id);
  return material?bag.findIndex(s=>s&&(material==='plank'?repairPlanks.has(s.id):s.id===material)):-1;
};
export function repairNpcTool(bag,index,id){
  const item=bag[index],max=toolLife(id);
  if(!item||!max||item.id!==id||(item.wear??0)<max)return null;
  const reagent=npcRepairInput(bag,id);if(reagent<0)return null;
  const next=copy(bag);
  if(--next[reagent].count===0)next[reagent]=null;
  delete next[index].wear;
  return next;
}
const selectedJob=m=>m.colony?.mode==='both'?(m.colonyKind??'wood'):m.colony?.mode;
export function npcCargoFilter(m,includeExtras=true){
  const primary=primaryCargoFilter(m);
  if(!includeExtras||!m.colony?.extraLoot?.length)return primary;
  const extra=new Set(m.colony.extraLoot);
  return s=>primary(s)||!toolLife(s.id)&&extra.has(s.id);
}
function primaryCargoFilter(m){
  const c=m.colony;
  if(!c)return ()=>false;
  if(c.mode==='craft')return s=>!!c.craftItem&&!isNpcStationProduct(c.craftItem)&&s.id===c.craftItem&&(!toolLife(s.id)||!s.wear);
  // Stair spoil is inventory, not the objective of a selected gather order.
  // Otherwise a chest filtered to ore can keep a worker waiting with only dirt left to unload.
  if(c.gatherList?.length){
    const drops=new Set(c.gatherList.map(id=>profiles.get(id)?.drop).filter(Boolean));
    return s=>drops.has(s.id);
  }
  if(c.mode==='ore'){
    const drops=new Set(workOres.filter(id=>matchesOreTarget(c.oreTarget,id)).map(id=>profiles.get(id)?.drop).filter(Boolean));
    return s=>drops.has(s.id);
  }
  const wood=each(c.bag,log)>3||selectedJob(m)==='wood'&&working(c.bag,'axe')>=0;
  const cobble=(c.mode==='ore'||c.mode==='both')&&c.gatherList?.some(id=>id==='stone'||id==='cobble')||each(c.bag,id=>id==='cobble')>6;
  return s=>{
    if(toolLife(s.id)||s.id==='crafting_table'||s.id==='repair_bench'||s.id==='stick'||plank(s.id))return false;
    if(c.gatherList?.some(id=>profiles.get(id)?.drop===s.id))return true;
    if(log(s.id))return wood;
    if(s.id==='cobble')return cobble;
    return mineral(s.id)||!isWood(s.id);
  };
}
const offsets=[];
for(let x=-25;x<=25;x++)for(let z=-25;z<=25;z++)if(Math.hypot(x,z)<=25)offsets.push([x,z]);
offsets.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
const nearbyOffsets=offsets.filter(([x,z])=>Math.hypot(x,z)<=14);
const woodNearOffsets=nearbyOffsets.filter(([x,z])=>x*x+z*z<=49);
const woodCloseOffsets=woodNearOffsets.filter(([x,z])=>x*x+z*z<=5);
const woodNearLevels=[0,-1,1,-2,2,-3,3];
const areaOffsets=new Map([4,8,12,24].map(r=>[r,offsets.filter(([x,z])=>Math.hypot(x,z)<=r+1)]));
const heights=[0,1,-1,2,-2,3,-3,4,-4,5,-5];
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
const timberAngles=[...directions,[1,1],[1,-1],[-1,1],[-1,-1],...directions.flatMap(([a,b])=>[[a*.83,b*.83],[a*1.33,b*1.33],[a+b*.42,b+a*.42],[a-b*.42,b-a*.42]])];
const aim=(m,p)=>{m.yaw=Math.atan2(p.x+.5-m.x,m.z-p.z-.5);};
const goal=(p,kind)=>({...p,kind});
const stay=m=>goal(m,'park');
const harvestGoal=t=>({...goal(t.q,'work'),noClimb:t.resource==='wood'||t.localStone===true,precise:t.resource==='wood'});
const reset=m=>{m.route=null;m.goal=null;m.next=0;m.stalls=0;m.editing=null;};
export function npcWorkDetail(m){
  const c=m.colony,t=m.colonyTask,product=c?.mode==='craft'?c.craftItem:null;
  if(!c||c.mode==='off'||m.wait||c.returning||c.respawn||m.goJob||m.fetchJob||m.workJob||m.portalTrail?.length)return null;
  if(t?.kind==='harvest')return {phase:'gather',item:t.type,product};
  if(t?.kind==='craft')return {phase:t.table&&t.begin==null?'to-table':'craft',item:t.id,product};
  if(t?.kind==='smelt')return {phase:t.begin==null?'to-furnace':'smelt',item:t.id,product};
  if(t?.kind==='repair')return {phase:t.begin==null?'to-repair':'repair',item:t.id,product};
  if(t?.kind==='place-station'||m.colonyIntent==='station-blocked')return {phase:m.colonyIntent==='station-blocked'?'no-spot':'place',item:t?.id??m.stationToPlace,product};
  if(!product)return null;
  if(m.colonyIntent==='station-ready'||m.colonyIntent==='goal-done')return {phase:'done',item:product};
  if(m.colonyIntent==='no-stock'||m.colonyIntent==='storage-busy'||t?.kind==='haul')return null;
  return m.craftNeed?{phase:m.colonyIntent==='needs-material'?'missing':'search',item:m.craftNeed,product}:null;
}
export function createNpcColony(world){
  let localTurn=0;
  function queue(m,c){
    if(c.haulPending&&c.haulTurn)return;
    c.haulPending=true;c.haulTurn=world.nextHaulTurn?.()??++localTurn;world.save();
  }
  function restart(m){
    if(m.colonyTask?.portable)world.packTable?.(m,m.colonyTask);
    m.timberJob=null;m.looseTimberAt=0;m.looseTimberScanKey=null;m.looseTimberCursor=0;m.fallenSettlingSince=null;m.woodNear=null;m.woodRouteIssue=null;m.stoneUpgrade=null;m.stoneUpgradeAfter=0;m.stoneProbe=null;m.lastChop=null;
    m.colonyTask=null;m.colonyTarget=null;m.colonyHarvestMiss=false;m.colonyProbe=null;m.colonyRetry={};m.woodIssue=null;m.upgradePick=false;m.surveyRoutes=null;m.surveyProgress=null;m.mineRoute=null;m.mineExit=null;m.toolWoodScan=null;m.nearSurvey=null;m.supplyAfter=0;m.craftNeed=null;m.stationToPlace=null;m.colonySearch=null;m.colonyChunkSearch=null;m.colonySurveyDelay=null;m.colonyBootstrapChecked=null;m.colonyIntent=null;m.colonyAfter=0;m.colonyAvoid=null;m.colonyRepairAfter=0;reset(m);
  }
  function harvestAngles(m,p,type,kind,tools,extended=false){
    const wood=kind==='wood',out=[];
    if(wood&&world.safe(m)&&world.canHarvest(m,p,type,m,tools))out.push({x:m.x,y:m.y,z:m.z});
    for(const [dx,dz] of directions)for(const h of [0,-1,1]){
      const q={x:p.x+.5+dx,y:p.y+h+.001,z:p.z+.5+dz};
      if(world.safe(q)&&world.canHarvest(q,p,type,m,tools))out.push(q);
    }
    if(wood&&(extended||!out.length))for(const [dx,dz] of timberAngles.slice(4))for(const h of [0,-1,1]){
      const q={x:p.x+.5+dx,y:p.y+h+.001,z:p.z+.5+dz};
      if(world.safe(q)&&world.canHarvest(q,p,type,m,tools))out.push(q);
    }
    const lean=wood&&!out.length&&world.timberPoint?.(p);
    if(lean)for(const [dx,dz] of timberAngles)for(const h of [-1,-2,0,1]){
      const q={x:lean.x+dx,y:Math.floor(lean.y)+h+.001,z:lean.z+dz};
      if(world.safe(q)&&world.canHarvest(q,p,type,m,tools))out.push(q);
    }
    return out.sort((a,b)=>distance(m,a)+Math.abs(m.y-a.y)*1.6-distance(m,b)-Math.abs(m.y-b.y)*1.6);
  }
  function task(m,kind,now,extra={}){
    if(kind==='harvest'){
      m.woodRouteIssue=null;
      if(extra.resource==='wood'&&!m.timberJob){
        const pile=world.adoptTimber?.(m,extra.p,extra.tools);
        if(pile)extra={...extra,pileJob:pile,settledLog:true};
      }
    }
    reset(m);m.colonyTask={kind,until:now+38,...extra};
  }
  function queueCraft(m,id,now,center=null){
    const {bag}=npcColony(m),bench=()=>{const t=world.table(m);return t&&(!center||distance(t.q,center)<=7&&Math.abs(t.q.y-center.y)<=3)?t:null;};
    if(craftNpc(bag,id,false)){
      // Use a carried bench for hand recipes too, except when making the bench itself.
      if(!center&&id!=='crafting_table'&&bag.some(s=>s?.id==='crafting_table')&&world.placeStation){
        const table=bench();
        if(table)task(m,'craft',now,{id,table});
        else task(m,'place-station',now,{id:'crafting_table',product:id});
      }else task(m,'craft',now,{id});
      return true;
    }
    const rows=recipes.get(id);
    if(!rows?.some(r=>r.table))return false;
    const carried=bag.some(s=>s?.id==='crafting_table'),table=bench();
    if(table){if(craftNpc(bag,id,true)){task(m,'craft',now,{id,table});return true;}return false;}
    if(carried&&world.placeStation){
      if(!craftNpc(bag,id,true))return false;
      task(m,'place-station',now,{id:'crafting_table',product:id});return true;
    }
    if(carried&&craftNpc(bag,id,true)){task(m,'craft',now,{id,campTable:true});return true;}
    return !carried&&queueCraft(m,'crafting_table',now,center);
  }
  function localStone(m,center,now,skip=null){
    const choices=[],x=Math.floor(center.x),y=Math.floor(center.y),z=Math.floor(center.z);
    for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++)for(const dy of [0,1,-1,2,3]){
      if(dx*dx+dz*dz>25)continue;
      const p={x:x+dx,y:y+dy,z:z+dz},k=key(p);
      if(skip?.has(k)||(m.colonyAvoid?.get(k)??0)>now||world.harvestClaimed?.(m,p))continue;
      const type=world.resource(p,'stone',m,true);
      if(!type||miningRule(type,'wooden_pickaxe').drop!=='cobble')continue;
      const points=[];
      for(const [a,b] of directions)for(const h of [0,-1,1]){
        const q={x:p.x+.5+a,y:p.y+h+.001,z:p.z+.5+b};
        if(distance(q,center)>6||!world.safe(q)||!world.canHarvest(q,p,type,m))continue;
        points.push(q);
      }
      const score=q=>distance(m,q)+Math.abs(m.y-q.y)*1.6;
      points.sort((a,b)=>score(a)-score(b));
      if(points.length)choices.push({score:score(points[0]),p,q:points[0],type,resource:'stone',tools:true,scanned:true,approaches:points.slice(1)});
    }
    return choices.sort((a,b)=>a.score-b.score);
  }
  function stoneUpgrade(m,t,now){
    if(t.tools||t.dig||t.settledLog||m.timberJob||m.stoneUpgrade||t.upgradeDone||now<(m.stoneUpgradeAfter??0))return false;
    const b=m.colony.bag,base=toolFor(b,t.type).rule;
    const id=(t.resource==='wood'?['stone_axe']:['stone_shovel','stone_pickaxe']).find(id=>{
      const r=miningRule(t.type,id);
      return r.drop&&!r.blocked&&r.drop===base.drop&&r.seconds<base.seconds-.02;
    });
    if(!id)return false;
    let center={x:m.x,y:m.y,z:m.z};
    const materials=each(b,woodSource)*4+each(b,plank)+each(b,i=>i==='stick')*2+each(b,i=>i==='cobble')*3;
    const prior=m.stoneProbe;
    if(prior&&prior.id===id&&prior.materials===materials&&now<prior.until&&distance(m,prior)<3&&Math.abs(m.y-prior.y)<1.5)return false;
    m.stoneProbe={...center,id,materials,until:now+8};
    const need=Math.max(0,(id==='stone_shovel'?1:3)-each(b,i=>i==='cobble'));
    if(need){
      const skip=new Set([key(t.p)]);
      if(localStone(m,center,now,skip).length<need){
        const anchor=t.root;
        if(!anchor||distance(m,anchor)>8||Math.abs(m.y-anchor.y)>3||localStone(m,anchor,now,skip).length<need)return false;
        center=anchor;
      }
    }
    let trial=b,ops=[];
    const table=world.table(m),hasTable=!!table&&distance(table.q,m)<=7&&Math.abs(table.q.y-m.y)<=3;
    const craft=(product,table=false)=>{
      const next=craftNpc(trial,product,table);
      if(!next)return false;
      trial=next;ops.push({id:product});return true;
    };
    const ensure=(test,count)=>{
      while(each(trial,test)<count){
        const source=trial.find(s=>s&&woodSource(s.id));
        if(!source||!craft(source.id.replace(/_log$/,'_planks')))return false;
      }
      return true;
    };
    const sticks=()=>{
      if(each(trial,i=>i==='stick')>=2)return true;
      return ensure(plank,2)&&craft('stick');
    };
    if(!hasTable&&!each(trial,i=>i==='crafting_table')&&(!ensure(plank,4)||!craft('crafting_table')))return false;
    const needPick=need&&working(b,'pickaxe')<0;
    if(needPick&&(!ensure(plank,3)||!sticks()||!ensure(plank,3)||!craft('wooden_pickaxe',true)))return false;
    if(!sticks())return false;
    if(need){
      trial=bagAdd(trial,{id:'cobble',count:need});if(!trial)return false;
      ops.push({stone:need});
    }
    if(!craft(id,true))return false;
    m.stoneUpgradeAfter=now+10;
    m.stoneUpgrade={original:t.preHaul?null:{...t,upgradeDone:true},center,ops,skip:new Set([key(t.p)]),until:now+40};
    m.colonyTask=null;reset(m);
    return true;
  }
  function stepStoneUpgrade(m,now){
    const u=m.stoneUpgrade;
    if(now>=u.until||!u.ops.length||distance(m,u.center)>11){
      const old=u.original;
      m.stoneUpgrade=null;m.colonyAfter=0;m.stoneUpgradeAfter=now+12;
      if(old)task(m,'harvest',now,{...old,until:now+38});
      return stay(m);
    }
    const op=u.ops[0],b=m.colony.bag;
    if(op.stone){
      const have=each(b,id=>id==='cobble');
      op.target??=have+op.stone;
      if(have>=op.target){u.ops.shift();return stay(m);}
      const next=working(b,'pickaxe')>=0&&localStone(m,u.center,now,u.skip)[0];
      if(next){
        u.skip.add(key(next.p));task(m,'harvest',now,{...next,localStone:true});
        m.colonyIntent='tool-stone';return (m.colonyTarget=harvestGoal(m.colonyTask));
      }
    }else{
      if(op.before!=null&&each(b,id=>id===op.id)>op.before){u.ops.shift();return stay(m);}
      if((op.tries??0)<2){
        op.before=each(b,id=>id===op.id);op.tries=(op.tries??0)+1;
        if(queueCraft(m,op.id,now,u.center))return stay(m);
      }
    }
    u.ops.length=0;return stay(m);
  }
  function queueSupply(m,now,kind,count){
    if(!world.supply||now<(m.supplyAfter??0))return false;
    const plan=world.supply(m,kind,Math.max(1,count),now);
    if(!plan){m.supplyAfter=now+1.5;return false;}
    task(m,'take-supply',now,plan);m.colonyIntent='taking-wood';return true;
  }
  function equip(m,w,stone,now){
    const b=npcColony(m).bag;
    if(working(b,w,stone)>=0)return null;
    // A wooden pick can already mine the stone needed to upgrade it.
    if(stone&&working(b,'pickaxe')>=0&&each(b,id=>id==='cobble')<3)return 'stone';
    if(world.repair&&(m.colonyRepairAfter??0)<=now){
      const worn=s=>s&&s.id.endsWith('_'+w)&&(!stone||!s.id.startsWith('wooden'))&&
        toolLife(s.id)>0&&(s.wear??0)>=toolLife(s.id);
      const funded=b.findIndex(s=>worn(s)&&npcRepairInput(b,s.id)>=0);
      const canMineStone=working(b,'pickaxe')>=0;
      const candidate=funded>=0?funded:b.findIndex(s=>worn(s)&&
        (repairMaterial(s.id)==='plank'||repairMaterial(s.id)==='cobble'&&canMineStone));
      if(candidate>=0){
        const bench=world.repair(m,now);
        if(bench&&funded>=0){
          task(m,'repair',now,{id:b[funded].id,index:funded,bench,destination:bench.anchor});
          m.colonyIntent='repairing';return 'queued';
        }
        // Prefer one real reagent over a duplicate tool; do not recurse through a broken pick.
        // No bench, full bag, or exhausted survey preserves the normal replacement route.
        if(bench&&funded<0&&!b.every(Boolean)){
          const material=repairMaterial(b[candidate].id),kind=material==='plank'?'wood':'stone';
          const supply=kind==='wood'&&b.find(s=>s&&log(s.id)&&repairPlanks.has(s.id.replace(/_log$/,'_planks')));
          if(supply&&queueCraft(m,supply.id.replace(/_log$/,'_planks'),now))return 'queued';
          if(harvestSearch(m,kind,now,kind==='wood'?'repair-wood':true)!==null){m.colonyIntent=kind;return 'queued';}
        }
        if(!bench&&world.placeStation&&!world.repairExists?.(m)){
          if(b.some(s=>s?.id==='repair_bench')){
            task(m,'place-station',now,{id:'repair_bench',maintenance:true});return 'queued';
          }
          // Never start an open-ended bench chain while lacking a usable mining tool.
          // A carried table can be placed by queueCraft; otherwise leave tool replacement available.
          if(craftNpc(b,'repair_bench',true)&&(world.table(m)||b.some(s=>s?.id==='crafting_table'))&&queueCraft(m,'repair_bench',now))return 'queued';
        }
        m.colonyRepairAfter=now+2;
      }
    }
    const id=(stone?'stone':'wooden')+'_'+w;
    if(queueCraft(m,id,now))return 'queued';
    const planksNeeded=each(b,t=>t==='crafting_table')||world.table(m)?3:7;
    if(each(b,plank)<planksNeeded){
      const supply=b.find(s=>s&&log(s.id)&&recipes.has(s.id.replace(/_log$/,'_planks')));
      if(supply&&queueCraft(m,supply.id.replace(/_log$/,'_planks'),now))return 'queued';
      if(w==='pickaxe'&&queueSupply(m,now,'wood',planksNeeded-each(b,plank)))return 'queued';
      return 'wood';
    }
    if(each(b,i=>i==='stick')<2){if(queueCraft(m,'stick',now)||w==='pickaxe'&&queueSupply(m,now,'stick',2-each(b,i=>i==='stick')))return 'queued';return 'wood';}
    if(stone){
      const pre=equip(m,'pickaxe',false,now);
      if(pre)return pre;
      if(each(b,id=>id==='cobble')<3)return 'stone';
    }
    if(each(b,plank)<4&&!each(b,t=>t==='crafting_table')&&!world.table(m))return 'wood';
    return 'materials';
  }
  function planSource(m,id,now,depth){
    const bag=npcColony(m).bag,types=naturalSources(id);
    if(!types.length)return 'materials';
    const need=types.find(type=>toolFor(bag,type).rule.drop===id);
    if(!need){
      const required=profiles.get(types[0])?.required;
      if(required==='wooden_pickaxe'||required==='stone_pickaxe'){
        const next=equip(m,'pickaxe',required==='stone_pickaxe',now);
        if(next==='wood')m.craftNeed='wood';
        if(next==='stone')m.craftNeed='cobble';
        return next??'materials';
      }
      if(required)return planProduction(m,required,now,depth+1);
      return 'materials';
    }
    m.craftNeed=id;m.materialSearch='material:'+id;
    return log(need)?'wood':'ore';
  }
  function planProduction(m,id,now,depth=0){
    if(depth>10)return 'materials';
    const c=npcColony(m),b=c.bag,rows=recipes.get(id);
    if(rows){
      if(queueCraft(m,id,now))return 'queued';
      const modernTable=world.table(m);
      if(rows.every(r=>r.table)&&!modernTable&&!b.some(s=>s?.id==='crafting_table'))return planProduction(m,'crafting_table',now,depth+1);
      const options=rows.map(r=>missingInputs(b,r)).sort((a,b)=>a.length-b.length);
      const missing=options.find(list=>list.length&&list.every(material=>material==='plank'||recipes.has(material)||naturalSources(material).length||forgeInputsFor(material).length))?.[0]??options[0]?.[0];
      if(missing==='plank'){
        const logStack=b.find(s=>s&&log(s.id)&&recipes.has(s.id.replace(/_log$/,'_planks')));
        if(!logStack){m.craftNeed='wood';return 'wood';}
        return planProduction(m,logStack.id.replace(/_log$/,'_planks'),now,depth+1);
      }
      if(missing){m.craftNeed=missing;return planProduction(m,missing,now,depth+1);}
      return b.every(Boolean)?'pack':'materials';
    }
    const inputs=forgeInputsFor(id);
    if(inputs.length){
      if(id==='coal'&&!b.some(item=>item&&inputs.includes(item.id)))return planSource(m,id,now,depth);
      const furnace=world.furnace?.(m);
      if(!furnace){
        if(world.furnaceExists?.(m))return 'station-busy';
        if(b.some(s=>s?.id==='furnace')&&world.placeStation){task(m,'place-station',now,{id:'furnace'});return 'queued';}
        return planProduction(m,'furnace',now,depth+1);
      }
      const input=b.find(item=>item&&inputs.includes(item.id))?.id;
      if(!input){m.craftNeed=inputs[0];return planProduction(m,inputs[0],now,depth+1);}
      const after=copy(b);pay(after,input);
      const fuel=after.find(item=>item&&forgeFuelSeconds(item.id)>=FINISH_SECONDS)?.id;
      if(!fuel){m.craftNeed='fuel';return 'wood';}
      task(m,'smelt',now,{id,input,fuel,p:furnace.p,q:furnace.q});return 'queued';
    }
    return planSource(m,id,now,depth);
  }
  function chunkHarvest(m,kind,now,tools){
    const c=m.colony,area=c.workArea;
    if(!c.survey){
      const origin=area??m;
      c.survey={x:origin.x,y:origin.y,z:origin.z,wood:[],ore:[],stone:[]};
      world.save();
    }
    const book=c.survey,done=book[kind],center=area??book;
    const pass=kind+':'+tools;
    m.colonyChunkSearch??={};m.surveyRoutes??=new Map();
    let route=m.surveyRoutes.get(pass);
    if(!route||route.book!==book){
      const marks=tools&&kind!=='stone'?[]:done;
      route={book,marks,visited:new Set(marks),iterator:outwardChunks(center),later:new Map()};
      m.surveyRoutes.set(pass,route);
    }
    let state=m.colonyChunkSearch[kind];
    if(!state||state.route!==route){
      let chunk;
      for(const [k,retry] of route.later)if(retry.at<=now){chunk=retry.chunk;route.later.delete(k);break;}
      for(let budget=0;!chunk&&budget<64;budget++){
        const next=route.iterator.next();if(next.done)return null;
        if(!route.visited.has(next.value.key))chunk=next.value;
      }
      if(!chunk)return false;
      state=m.colonyChunkSearch[kind]={book,route,chunk,i:0,at:now,tools,retryAt:Infinity};
      m.colonyProbe=null;
    }
    const chunk=state.chunk;
    m.surveyProgress={key:chunk.key,checked:route.visited.size,active:!!state.active};
    const skip=()=>{
      route.later.set(chunk.key,{chunk,at:now+90});
      delete m.colonyChunkSearch[kind];m.colonyProbe=null;reset(m);return false;
    };
    if(now>=(state.keepAt??0)){
      state.keepAt=now+.6;
      world.requestSurvey?.(chunk);
    }
    if(!world.surveyReady(chunk)){
      state.loading??=now;
      return now-state.loading>5?skip():false;
    }
    state.loading=null;
    if(!state.cells)state.cells=surveyCells(chunk,area??m);
    if(!state.prioritized&&area){
      state.prioritized=true;
      state.cells.sort((a,b)=>Number(Math.hypot(a.x+.5-area.x,a.z+.5-area.z)>area.radius)-Number(Math.hypot(b.x+.5-area.x,b.z+.5-area.z)>area.radius));
    }
    const inside=Math.floor(m.x/16)===chunk.cx&&Math.floor(m.z/16)===chunk.cz;
    if(!inside){
      state.entered=false;
      if(!state.q||m.stalls>=2||now>=state.until||!world.safe(state.q)){
        if((state.tries??0)>=3)return skip();
        state.tries=(state.tries??0)+1;state.until=now+Math.max(10,distance(m,state.cells[0])/2+6);
        reset(m);state.q=null;
        for(let n=(state.tries-1)*24;n<state.cells.length;n++){
          const {x,z}=state.cells[n],y=world.surveyY?.(x,z)??Math.floor(center.y);
          for(const h of [0,1,-1]){
            const q={x:x+.5,y:y+h+.001,z:z+.5};
            if(world.safe(q)){state.q=q;break;}
          }
          if(state.q)break;
        }
        if(!state.q)return skip();
      }
      m.colonyProbe=state.q;return false;
    }
    if(!world.stand(m))return false;
    if(!state.entered){state.q=null;state.tries=0;state.walkQ=null;m.colonyProbe=null;}
    state.entered=true;
    if(kind==='wood'&&!tools&&world.walkClear){
      if(state.walkQ&&(near(m,state.walkQ,.58)||(m.stalls??0)>=2||!world.safe(state.walkQ)))state.walkQ=null;
      if(!state.walkQ&&now>=(state.walkAt??0)){
        state.walkAt=now+.9;
        const from=Math.floor(state.i/heights.length);
        for(let i=from+4;i<Math.min(state.cells.length,from+20);i++){
          const {x,z}=state.cells[i],y=Math.floor(m.y+.035)+.001,q={x:x+.5,y,z:z+.5};
          const gap=distance(m,q);
          if(gap<2||gap>7||!inWorkArea(area,{x,y:Math.floor(y),z})||!world.safe(q)||!world.walkClear(m,q))continue;
          state.walkQ=q;break;
        }
      }
      m.colonyProbe=state.walkQ;
    }else m.colonyProbe=null;
    if(now<state.at)return false;
    state.at=now+.045;
    const max=state.cells.length*heights.length,stop=Math.min(max,state.i+132);
    while(state.i<stop){
      const cell=state.cells[Math.floor(state.i/heights.length)],dy=heights[state.i++%heights.length];
      cell.y??=world.surveyY?.(cell.x,cell.z)??Math.floor(center.y);
      const p={x:cell.x,y:cell.y+dy,z:cell.z};
      const type=world.resource(p,kind,m,tools);
      if(area&&kind==='wood'&&!tools&&m.woodIssue!=='wood-blocked'){
        if(type)m.woodIssue=workAllowsResource(m.colony,kind,type)?'wood-blocked':m.woodIssue??'wood-empty';
        else if(!m.woodIssue)m.woodIssue=world.surveyIssue?.(p,kind,m);
      }
      if(!type||state.mineFloors?.has(key(p))||!workAllowsResource(c,kind,type,tools))continue;
      if(kind==='ore'&&!toolFor(c.bag,type).rule.drop){
        if(type==='iron_ore'&&!m.upgradePick){m.upgradePick=true;state.i--;return false;}
        continue;
      }
      const avoid=m.colonyAvoid?.get(key(p))??0;
      if(avoid>now||world.harvestClaimed?.(m,p)){
        state.retryAt=Math.min(state.retryAt,Math.max(now+4,avoid));continue;
      }
      const options=harvestAngles(m,p,type,kind,tools);
      if(options.length){
        options.sort((a,b)=>distance(m,a)+Math.abs(m.y-a.y)*1.6-distance(m,b)-Math.abs(m.y-b.y)*1.6);
        state.active=true;m.surveyProgress.active=true;
        task(m,'harvest',now,{p,q:options[0],type,resource:kind,tools,scanned:true,approaches:options.slice(1,4)});
        return true;
      }
    }
    if(state.i>=max){
      if(world.minePlan&&(kind==='stone'||kind==='ore')&&working(c.bag,'pickaxe')>=0){
        state.deep??=0;
        for(let n=0;n<4&&state.deep<state.cells.length;n++){
          const cell=state.cells[state.deep++];
          const steps=world.minePlan(cell,m,id=>{
            if(!workAllowsResource(c,kind,id,tools)||!(kind==='stone'?id==='stone'||id==='cobble':workOres.includes(id)))return false;
            if(id==='iron_ore'&&!toolFor(c.bag,id).rule.drop&&!m.upgradePick){m.upgradePick=true;state.deep--;return true;}
            return !!toolFor(c.bag,id).rule.drop;
          },p=>!state.mineFloors?.has(key(p))&&(m.colonyAvoid?.get(key(p))??0)<=now);
          if(kind==='ore'&&m.upgradePick&&working(c.bag,'pickaxe',true)<0&&!c.gatherList)return false;
          if(!steps)continue;
          if(steps.some(s=>state.mineFloors?.has(key(s.p))||(m.colonyAvoid?.get(key(s.p))??0)>now||world.harvestClaimed?.(m,s.p))){
            state.retryAt=Math.min(state.retryAt,now+12);continue;
          }
          if(steps.some(s=>!toolFor(c.bag,s.type).rule.drop))continue;
          state.mineFloors??=new Set();
          for(const floor of steps.floors??[])state.mineFloors.add(key(floor));
          m.mineRoute=steps;m.mineSurveyKind=kind;
          if(steps.floors){
            state.lastMinePath=[];
            m.mineExit=[];
          }else{
            const path=state.lastMinePath??[];
            const q=steps[0].q;
            const i=path.findLastIndex(p=>distance(p,q)<1.5&&Math.abs(p.y-q.y)<1.1);
            m.mineExit=i>=0?path.slice(0,i+1):[];
          }
          state.active=true;m.surveyProgress.active=true;return false;
        }
        if(state.deep<state.cells.length)return false;
      }
      if(Number.isFinite(state.retryAt))return skip();
      route.visited.add(chunk.key);route.marks.push(chunk.key);
      delete m.colonyChunkSearch[kind];world.save();
      if(c.mode==='both'&&!tools)m.colonyKind=kind==='wood'?'ore':'wood';
      m.colonyHarvestMiss=true;
    }
    return false;
  }
  // Check the blocks around the worker before sweeping a chunk from its center.
  // A worker may not abandon an active survey chunk or break a different filter.
  function nearWood(m,now,tools){
    const pass=String(tools),x=Math.floor(m.x),z=Math.floor(m.z),y=Math.floor(m.y+.12),c=m.colony;
    let s=m.woodNear;
    if(!s||s.pass!==pass||Math.hypot(x-s.x,z-s.z)>1.7||Math.abs(y-s.y)>1||now>=s.retryAt){
      s=m.woodNear={x,y,z,pass,i:0,retryAt:now+1.8,next:now};m.woodIssue=null;
    }
    if(s.i>=woodNearOffsets.length)return null;
    if(now<s.next)return false;
    s.next=now+.055;
    const end=Math.min(woodNearOffsets.length,s.i+(s.i===0?woodCloseOffsets.length:28));
    let best=null;
    while(s.i<end){
      const [dx,dz]=woodNearOffsets[s.i++],a=s.x+dx,b=s.z+dz;
      if(c.workArea&&Math.hypot(a+.5-c.workArea.x,b+.5-c.workArea.z)>c.workArea.radius)continue;
      const levels=woodNearLevels.map(o=>s.y+o);
      // Terrain/top sampling is more expensive than looking at the nearby body-height cells.
      // Use it only outside immediate swing range; include slopes without searching sky foliage.
      if(dx*dx+dz*dz>5){const top=world.surveyY?.(a,b);if(Number.isInteger(top)&&Math.abs(top-y)<=5&&!levels.includes(top))levels.push(top);}
      for(const h of levels){
        if(world.woodAt&&!world.woodAt(a,h,b))continue;
        const p={x:a,y:h,z:b};
        if(!inWorkArea(c.workArea,p)||(m.colonyAvoid?.get(key(p))??0)>now||world.harvestClaimed?.(m,p))continue;
        const type=world.resource(p,'wood',m,tools);
        if(!type){if(!m.woodIssue)m.woodIssue=world.surveyIssue?.(p,'wood',m);continue;}
        if(!workAllowsResource(c,'wood',type,tools)){m.woodIssue??='wood-empty';continue;}
        if(!toolFor(c.bag,type).rule.drop)continue;
        const angles=harvestAngles(m,p,type,'wood',tools);
        if(!angles.length){m.woodIssue='wood-blocked';continue;}
        const q=angles[0],score=Math.hypot(p.x+.5-m.x,p.y+.5-m.y,p.z+.5-m.z)+.25*distance(m,q)+.50*Math.abs(m.y-q.y);
        const hit={p,q,type,resource:'wood',tools,scanned:true,approaches:angles.slice(1,6)};
        if(near(m,q,.07)){
          m.woodIssue=null;task(m,'harvest',now,hit);return true;
        }
        if(!best||score<best.score)best={score,hit};
      }
    }
    if(best){m.woodIssue=null;task(m,'harvest',now,best.hit);return true;}
    return s.i>=woodNearOffsets.length?null:false;
  }
  function nearHarvest(m,kind,now,tools){
    const c=m.colony,state=m.colonyChunkSearch?.[kind],pass=kind+':'+tools;
    const active=state?.route===m.surveyRoutes?.get(pass)&&state?.active?state.chunk:null;
    const x=Math.floor(m.x),z=Math.floor(m.z),y=Math.floor(m.y+.12);
    if(active&&(Math.floor(x/16)!==active.cx||Math.floor(z/16)!==active.cz))return null;
    let s=m.nearSurvey;
    if(!s||s.pass!==pass||Math.hypot(s.x-x,s.z-z)>2||Math.abs(s.y-y)>2||now>=s.retryAt){
      m.nearSurvey=s={pass,x,y,z,i:0,at:now,retryAt:now+3};
    }
    if(s.i>=81)return null;
    if(now<s.at)return false;
    s.at=now+.07;
    for(let budget=0;budget<22&&s.i<81;budget++){
      const [dx,dz]=nearbyOffsets[s.i++];
      if(dx*dx+dz*dz>25){s.i=81;break;}
      const a=s.x+dx,b=s.z+dz;
      if(active&&(Math.floor(a/16)!==active.cx||Math.floor(b/16)!==active.cz))continue;
      const ground=kind==='wood'?world.surveyY?.(a,b):null;
      const levels=kind==='wood'&&Number.isInteger(ground)&&Math.abs(ground-y)<=5?[ground,y,y-1,y+1,y-2]:[y,y-1,y+1,y-2,y+2];
      for(const h of new Set(levels)){
        const p={x:a,y:h,z:b};
        if(!active&&c.workArea&&!inWorkArea(c.workArea,p)||m.colonyAvoid?.get(key(p))>now||state?.mineFloors?.has(key(p)))continue;
        const type=world.resource(p,kind,m,tools);
        if(!type||!workAllowsResource(c,kind,type,tools)||!toolFor(c.bag,type).rule.drop||world.harvestClaimed?.(m,p))continue;
        const choices=harvestAngles(m,p,type,kind,tools);
        if(!choices.length)continue;
        choices.sort((u,v)=>distance(m,u)+Math.abs(m.y-u.y)*1.6-distance(m,v)-Math.abs(m.y-v.y)*1.6);
        const reach=choices[0],score=Math.hypot(p.x+.5-m.x,p.y+.5-m.y,p.z+.5-m.z)+
          .22*distance(m,reach)+.45*Math.abs(m.y-reach.y);
        if(!s.best||score<s.best.score)s.best={score,p,q:reach,type,approaches:choices.slice(1,4)};
      }
    }
    if(s.i<81)return false;
    if(s.best){
      const {p,q,type,approaches}=s.best;s.best=null;
      if((m.colonyAvoid?.get(key(p))??0)>now||world.resource(p,kind,m,tools)!==type||!world.safe(q)||!world.canHarvest(q,p,type,m,tools)||world.harvestClaimed?.(m,p))return null;
      if(active){state.active=true;if(m.surveyProgress)m.surveyProgress.active=true;}
      task(m,'harvest',now,{p,q,type,resource:kind,tools,scanned:true,approaches});return true;
    }
    return null;
  }
  function fallenSearch(m,now,tools=false){
    const revision=world.timberRevision?.()??0;
    const scanKey=[Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),revision,tools].join(':');
    if(!world.nearbyTimber||m.looseTimberScanKey===scanKey&&now<(m.looseTimberAt??0))return null;
    const c=m.colony,footing=world.stand(m),candidate=[],usable=new Map();
    let settling=false;
    const areaCache=new Map();
    for(const p of world.nearbyTimber(m)){
      if((m.colonyAvoid?.get(key(p))??0)>now||!(world.timberInArea?.(m,p,areaCache)??inWorkArea(c.workArea,p))||world.harvestClaimed?.(m,p))continue;
      const type=world.resource(p,'wood',m,tools);
      if(!type||!workAllowsResource(c,'wood',type,tools))continue;
      if(world.timberReady?.(m,p)===false){settling=true;continue;}
      if(!usable.has(type)){
        const {rule}=toolFor(c.bag,type);
        usable.set(type,Boolean(rule.drop&&!rule.blocked&&bagAdd(c.bag,{id:rule.drop,count:1})));
      }
      if(!usable.get(type))continue;
      if(footing&&Math.abs(p.y-m.y)<4&&distance(m,p)<4&&world.canHarvest(m,p,type,m,tools)){
        const q={x:m.x,y:m.y,z:m.z};
        task(m,'harvest',now,{p,q,type,resource:'wood',tools,scanned:true,settledLog:true});return true;
      }
      candidate.push({p,type});
    }
    if(m.looseTimberScanKey!==scanKey){m.looseTimberScanKey=scanKey;m.looseTimberCursor=0;m.looseTimberAt=0;}
    const from=m.looseTimberCursor??0,to=Math.min(candidate.length,from+8);
    let best=null;
    for(let i=from;i<to;i++){
      const {p,type}=candidate[i],angles=harvestAngles(m,p,type,'wood',tools,true);
      if(!angles.length)continue;
      const q=angles[0],score=distance(m,q)+Math.abs(q.y-m.y)*2.2+(world.walkClear?.(m,q)?0:3);
      if(!best||score<best.score)best={p,q,type,score,approaches:angles.slice(1,6)};
    }
    if(best){m.looseTimberCursor=0;task(m,'harvest',now,{...best,resource:'wood',tools,scanned:true,settledLog:true});return true;}
    if(to<candidate.length){m.looseTimberCursor=to;return false;}
    m.looseTimberCursor=0;m.looseTimberAt=now+.4;
    if(!settling){m.fallenSettlingSince=null;return null;}
    m.fallenSettlingSince??=now;
    if(now-m.fallenSettlingSince<1.2){m.looseTimberAt=0;return false;}
    return null;
  }
  function harvestSearch(m,kind,now,tools=false){
    if(kind==='wood'){
      const fallen=fallenSearch(m,now,tools);
      if(fallen!==null)return fallen;
    }
    if(world.surveyReady){
      const local=kind==='wood'?nearWood(m,now,tools):nearHarvest(m,kind,now,tools);
      if(local===true)return true;
      if(local===false)return false;
      if(kind==='wood'&&tools){
        let s=m.toolWoodScan;
        if(!s||distance(m,s)>5||now>=s.retryAt){
          m.toolWoodScan=s={x:m.x,y:m.y,z:m.z,i:0,retryAt:now+12};
        }
        const max=230;
        let remaining=28;
        while(s.i<max&&remaining-->0){
          const [dx,dz]=nearbyOffsets[s.i++],x=Math.floor(s.x)+dx,z=Math.floor(s.z)+dz;
          if(dx*dx+dz*dz>64){s.i=max;break;}
          const y=world.surveyY?.(x,z);
          if(!Number.isInteger(y)||Math.abs(y-s.y)>5)continue;
          for(const h of [0,-1,1]){
            const p={x,y:y+h,z},type=world.resource(p,'wood',m,tools);
            if(!woodSource(type)||!workAllowsResource(m.colony,'wood',type,tools)||(m.colonyAvoid?.get(key(p))??0)>now||world.harvestClaimed?.(m,p))continue;
            const choices=harvestAngles(m,p,type,'wood',tools);
            if(choices.length){task(m,'harvest',now,{p,q:choices[0],type,resource:'wood',tools,scanned:true,approaches:choices.slice(1,5)});m.toolWoodScan=null;return true;}
          }
        }
        if(s.i<max){m.colonyProbe=null;return false;}
      }
      return chunkHarvest(m,kind,now,tools);
    }
    const avoid=m.colonyAvoid,area=m.colony?.workArea,center=area??m;
    const scan=areaOffsets.get(area?.radius)??nearbyOffsets;
    let s=m.colonySearch;
    if(!s||s.kind!==kind){
      s=m.colonySearch={kind,at:now,x:Math.floor(center.x),y:Math.floor(center.y),z:Math.floor(center.z),i:0};
    }
    if(now<s.at)return false;
    s.at=now+.11;
    const max=scan.length*heights.length,to=Math.min(max,s.i+132);
    while(s.i<to){
      const [dx,dz]=scan[Math.floor(s.i/heights.length)],dy=heights[s.i++%heights.length];
      const p={x:s.x+dx,y:s.y+dy,z:s.z+dz};
      if(!inWorkArea(area,p)||avoid?.get(key(p))>now||world.harvestClaimed?.(m,p))continue;
      const type=world.resource(p,kind,m,tools);
      if(area&&kind==='wood'&&!tools&&m.woodIssue!=='wood-blocked'){
        if(type)m.woodIssue=workAllowsResource(m.colony,kind,type)?'wood-blocked':m.woodIssue??'wood-empty';
        else if(!m.woodIssue)m.woodIssue=world.surveyIssue?.(p,kind,m);
      }
      if(!type||!workAllowsResource(m.colony,kind,type,tools))continue;
      const candidates=harvestAngles(m,p,type,kind,tools);
      if(candidates.length){
        candidates.sort((a,b)=>distance(m,a)-distance(m,b));
        task(m,'harvest',now,{p,q:candidates[0],type,resource:kind,tools,approaches:candidates.slice(1,5)});
        m.colonySearch=null;return true;
      }
    }
    if(s.i>=max){m.colonySearch=null;m.colonyAfter=now+4;return null;}
    return false;
  }
  function toolFor(bag,type){
    let i=-1,rule=miningRule(type,'');
    for(let n=0;n<bag.length;n++){
      const item=bag[n],life=toolLife(item?.id);
      if(!life||(item.wear??0)>=life)continue;
      const r=miningRule(type,item.id);
      if(r.drop&&!r.blocked&&(!rule.drop||r.seconds<rule.seconds)){i=n;rule=r;}
    }
    return {i,rule};
  }
  function workTask(m,c,t,now){
    const fail=(target,delay=16)=>{
      if(t.portable)world.packTable?.(m,t);
      if(t.dig&&target)m.mineRoute=null;
      if(target&&t.kind==='harvest'){
        if(t.pileJob===m.timberJob&&t.pileJob){
          t.pileJob.failures=(t.pileJob.failures??0)+1;
          t.pileJob.lastFailed=key(target);
          m.colonyIntent='wood-blocked';
        }
        m.nearSurvey=null;
        if(t.resource==='wood')m.woodIssue='wood-blocked';
        const scan=m.colonyChunkSearch?.[t.surveyKind??t.resource];
        if(scan&&scan.book===c.survey)scan.retryAt=Math.min(scan.retryAt,now+delay);
      }
      if(target){m.colonyAvoid??=new Map();if(m.colonyAvoid.size>=24)m.colonyAvoid.clear();m.colonyAvoid.set(key(target),now+delay);}
      m.colonyTask=null;reset(m);return stay(m);
    };
    if(t.kind==='loose-pickup'){
      const miss=()=>{(m.looseAvoid??=new WeakMap()).set(t.drop,now+8);return fail();};
      if(now>=t.until||!world.looseValid?.(t.drop))return miss();
      if(world.looseTake?.(m,t.drop))return fail();
      if((m.stalls??0)>=2||near(m,t.q,.28)||!world.safe(t.q)){
        const next=t.alternates?.shift();if(!next)return miss();t.q=next;reset(m);
      }
      return {...goal(t.q,'work'),precise:true,noClimb:true};
    }
    if(t.kind==='clear-stock'){
      if(now>=t.until||(m.stalls??0)>=2||near(m,t.q,.45)||!world.safe(t.q))return fail();
      return goal(t.q,'work');
    }
    if(t.kind==='work-area'){
      if(near(m,t.q,1))return fail();
      if(now>=t.until||(m.stalls??0)>=3){m.colonyAfter=now+4;m.colonyIntent='area-blocked';return fail();}
      return goal(t.q,'work');
    }
    const haulDetour=()=>{
      if((t.failedApproaches?.size??0)<2){
        t.failedApproaches??=new Set();t.failedApproaches.add(key(t.q));
        const next=world.alternateHaulApproach?.(m,t);
        if(next&&!t.failedApproaches.has(key(next))){t.q=next;t.checkAt=now+.4;reset(m);return goal(next,'work');}
      }
      return fail(t.destination);
    };
    if(now>=t.until||(m.stalls??0)>=3&&!(t.kind==='harvest'&&t.resource==='wood')){
      if(t.kind==='haul'&&now<t.until&&world.canHaul?.(m,t))return haulDetour();
      if(t.maintenance)m.colonyRepairAfter=now+24;
      return fail(t.p??t.destination);
    }
    if(t.kind==='repair'){
      if(!world.validRepair(t.bench)||c.bag[t.index]?.id!==t.id||(c.bag[t.index].wear??0)<toolLife(t.id)||npcRepairInput(c.bag,t.id)<0)return fail();
      if(!near(m,t.bench.q)||!world.stand(m)){t.begin=null;return goal(t.bench.q,'work');}
      if(!world.safe(t.bench.q))return fail(t.destination);
      t.begin??=now;m.colonyTool=t.id;aim(m,t.bench.p);
      if(now>=(t.swing??0)){m.swingAt=now;t.swing=now+.42;}
      if(now-t.begin>=1.1){
        const next=repairNpcTool(c.bag,t.index,t.id);
        if(next&&world.storeBag(m,next))world.repaired?.();
        else m.colonyRepairAfter=now+2;
        return fail();
      }
      return stay(m);
    }
    if(t.kind==='place-station'){
      if(t.id==='repair_bench'&&world.repairExists?.(m))return fail();
      if(t.q&&!near(m,t.q,.62))return goal(t.q,'work');
      if(!world.stand(m))return stay(m);
      const placed=world.placeStation?.(m,t.id,!!t.product);
      if(placed){
        if(t.product&&placed.p){
          task(m,'craft',now,{id:t.product,table:placed,portable:true});
          aim(m,placed.p);m.swingAt=now;return stay(m);
        }
        return fail();
      }
      if(!t.q){
        const next=world.findStationStand?.(m,t.id);
        if(next){t.q=next;reset(m);return goal(next,'work');}
      }
      if(t.maintenance)m.colonyRepairAfter=now+24;
      if(t.product){
        if(craftNpc(c.bag,t.product,false)){task(m,'craft',now,{id:t.product});return stay(m);}
        m.colonyAfter=now+4;m.colonyIntent='station-blocked';return fail();
      }
      m.stationToPlace=t.id;m.colonyAfter=now+4;m.colonyIntent='station-blocked';return fail();
    }
    if(t.kind==='smelt'){
      if(!world.validFurnace?.(t.p))return fail(t.p);
      if(!near(m,t.q)||!world.stand(m)){t.begin=null;return goal(t.q,'work');}
      const next=copy(c.bag);
      if(!forgeInputsFor(t.id).includes(t.input)||!pay(next,t.input)||forgeFuelSeconds(t.fuel)<FINISH_SECONDS||!pay(next,t.fuel))return fail();
      const made=bagAdd(next,{id:t.id,count:1});if(!made)return fail();
      t.begin??=now;aim(m,t.p);
      if(now-t.begin>=FINISH_SECONDS){world.storeBag(m,made);return fail();}
      return stay(m);
    }
    if(t.kind==='craft'){
      if(t.table&&!world.validTable(t.table.p))return fail();
      if(t.table&&!near(m,t.table.q))return goal(t.table.q,'work');
      if(!world.stand(m))return stay(m);
      t.begin??=now;m.colonyIntent='crafting';
      if(t.table)aim(m,t.table.p);
      if(now>=(t.swing??0)){m.swingAt=now;t.swing=now+.32;}
      if(now-t.begin>=.9){
        const next=craftNpc(c.bag,t.id,Boolean(t.table)||t.campTable);
        if(next)world.storeBag(m,next);
        return fail();
      }
      return stay(m);
    }
    if(t.kind==='take-supply'){
      if(!world.safe(t.q))return fail(t.destination,8);
      if(!near(m,t.q))return goal(t.q,'work');
      if(!world.stand(m))return stay(m);
      if(!world.takeSupply?.(m,t,now))return fail(t.destination,5);
      world.save();return fail();
    }
    if(t.kind==='haul'){
      if(now>=(t.checkAt??0)){
        t.checkAt=now+.4;
        if(!world.stock(t.destination)||world.canHaul&&!world.canHaul(m,t))return fail();
        if(!world.safe(t.q))return haulDetour();
      }
      if(!near(m,t.q))return goal(t.q,'work');
      if(!world.safe(t.q)||world.haulApproachValid&&!world.haulApproachValid(m,t))return haulDetour();
      if(!world.stand(m))return stay(m);
      aim(m,t.destination);
      if(t.openAt==null){t.openAt=now;m.swingAt=now;}
      if(now-t.openAt<.3)return stay(m);
      const s=c.bag[t.index];
      if(s&&s.id===t.id&&(world.put(m,t.destination,t.index)>0)){
        const base=npcCargoFilter(m),allow=t.treeFull?s=>base(s)||log(s.id):base;
        const next=world.nextHaulSlot?.(m,t,allow);
        if(next){Object.assign(t,next,{checkAt:now+.25});return stay(m);}
        m.colonyStreak=0;if(c.mode==='both'&&!world.surveyReady)m.colonyKind=m.colonyKind==='ore'?'wood':'ore';
        delete c.haulTurn;
        if(c.bag.some(s=>s&&npcCargoFilter(m)(s)))queue(m,c);else{c.haulPending=false;world.save();}
        const exit=world.clearStockPoint?.(m,t);
        if(exit){
          task(m,'clear-stock',now,{q:exit,destination:t.destination,until:now+2.4});
          m.colonyIntent='clearing-stock';
          return goal(exit,'work');
        }
      }else if(s)return fail(t.destination,1.25);
      return fail();
    }
    if(t.kind==='harvest'){
      if(!t.scanned&&!inWorkArea(c.workArea,t.p)&&!(t.settledLog&&t.pileJob&&t.pileJob===m.timberJob&&t.pileJob.rows.has(key(t.p))&&world.timberInArea?.(m,t.p)))return fail();
      if(t.dig){
        if(!world.mineSafe(t.p,t.type)||!world.safe(t.q)){m.mineRoute=null;return fail(t.p);}
      }else if(!workAllowsResource(c,t.resource,t.type,t.tools))return fail();
      if((!t.dig&&world.resource(t.p,t.resource,m,t.tools)!==t.type)||world.harvestClaimed?.(m,t.p))return fail(t.p);
      const inPosition=near(m,t.q),wood=t.resource==='wood';
      // Wood may be cleanly reachable before the NPC reaches the chosen center of the next cell.
      // Keep the exact stance rule for dig stairs and other mining.
      const canWork=(wood||inPosition)&&world.stand(m)&&world.canHarvest(m,t.p,t.type,m,t.tools);
      if(!canWork){
        if(t.pileJob&&now-(t.pileJob.progressAt??now)>=13)return fail(t.p,8);
        if(wood&&world.elevatedWoodRoute&&t.q.y-m.y>1.15&&!t.checkedHigh){
          const low=t.approaches?.findIndex(q=>q.y-m.y<=1.15&&world.safe(q)&&world.canHarvest(q,t.p,t.type,m,t.tools))??-1;
          if(low>=0){t.q=t.approaches.splice(low,1)[0];t.walkBest=null;reset(m);}
          else{
            const options=[t.q,...(t.approaches??[])].filter((q,i,all)=>world.safe(q)&&world.canHarvest(q,t.p,t.type,m,t.tools)&&all.findIndex(a=>key(a)===key(q))===i).slice(0,2);
            let ok=false;
            for(const q of options){
              const path=world.elevatedWoodRoute(m,q);if(!path?.length)continue;
              t.q=q;t.checkedHigh=key(q);t.walkBest=null;
              m.route=path;m.index=0;m.stalls=0;m.goal={...q,kind:'work',noClimb:true};m.next=now+.4;ok=true;break;
            }
            if(!ok){m.woodRouteIssue='no route to upper log';t.phase='reposition';return fail(t.p,22);}
          }
        }
        if(wood&&t.begin!=null&&world.stand(m)){
          // Briefly obstructed swings freeze, not reset. Never credit time without reach.
          t.angleLostAt??=now;
          if(now-t.angleLostAt<.30){t.phase='angle-hold';t.swing=now;return stay(m);}
        }
        t.angleLostAt=null;
        if(wood)t.phase=inPosition?'reposition':null;
        if(!t.dig){
          const distanceLeft=distance(m,t.q)+Math.abs(m.y-t.q.y)*1.6;
          if(t.walkBest==null||distanceLeft<t.walkBest-.24){t.walkBest=distanceLeft;t.walkSince=now;}
          if(!world.safe(t.q)||(wood&&(m.stalls??0)>=3)||now-t.walkSince>(wood?(inPosition?.85:2.4):4.8)){
            const next=t.approaches?.findIndex(q=>!t.triedAngles?.includes(key(q))&&world.safe(q)&&world.canHarvest(q,t.p,t.type,m,t.tools))??-1;
            if(next<0){
              const failed=new Set((t.triedAngles??=[]).concat(key(t.q)));
              const alt=wood&&failed.size<6&&harvestAngles(m,t.p,t.type,'wood',t.tools,true).find(q=>!failed.has(key(q))&&distance(q,t.q)+Math.abs(q.y-t.q.y)>.11);
              if(!alt)return fail(t.p,wood?10:20);
              t.triedAngles=[...failed];t.q=alt;
            }else{(t.triedAngles??=[]).push(key(t.q));t.q=t.approaches.splice(next,1)[0];}
            t.walkBest=null;t.checkedHigh=null;reset(m);
          }
        }
        t.begin=null;return harvestGoal(t);
      }
      if(wood&&world.timberReady?.(m,t.p)===false){t.phase='settling';t.begin=null;t.angleLostAt=null;return stay(m);}
      if(t.angleLostAt!=null){if(t.begin!=null)t.begin+=now-t.angleLostAt;t.angleLostAt=null;}
      t.phase=null;
      if(stoneUpgrade(m,t,now))return stay(m);
      const {i,rule}=toolFor(c.bag,t.type),tool=c.bag[i]?.id??'';
      if(!rule.drop||!Number.isFinite(rule.seconds)||rule.blocked)return fail(t.p);
      if(!bagAdd(c.bag,{id:rule.drop,count:1})){m.colonyHarvestMiss=true;m.colonyIntent='pack-full';m.colonyAfter=now+.35;return fail(t.p,2);}
      t.begin??=now;
      m.colonyTool=tool||null;if(!world.faceHarvest?.(m,t.p))aim(m,t.p);
      if(now>=(t.swing??0)){m.swingAt=now;t.swing=now+.39;}
      if(now-t.begin>=Math.max(.65,rule.seconds)){
        if(!world.breakBlock(m,t.p,t.type,t.resource,t.tools))return fail(t.p);
        if(t.dig){
          m.mineRoute.shift();
          if(t.stair&&(!m.mineExit.length||!near(m.mineExit.at(-1),t.q,.1))){
            m.mineExit.push(t.q);
            m.colonyChunkSearch?.[t.surveyKind]?.lastMinePath?.push(t.q);
          }
        }
        if(t.resource==='wood'&&!t.tools&&!m.lastChop)
          m.lastChop={p:t.p,root:{x:t.q.x,y:t.q.y,z:t.q.z},type:t.type,resource:'wood',preHaul:true};
        if(m.timberJob&&t.resource==='wood'){
          m.timberJob.blockedSince=null;m.timberJob.progressAt=now;m.timberJob.failures=0;
          if(m.timberJob.pending)m.timberJob.tools=t.tools;
        }
        const next=bagAdd(c.bag,{id:rule.drop,count:1});
        if(rule.wear&&i>=0)next[i].wear=Math.min(toolLife(tool),(next[i].wear??0)+1);
        world.storeBag(m,next);m.nearSurvey=null;m.colonyStreak=(m.colonyStreak??0)+1;world.save();
        return fail();
      }
      return stay(m);
    }
    return fail();
  }
  function step(m,now){
    const c=m.colony;m.colonyTool=null;
    if(!c||c.mode==='off'&&!c.returning)return null;
    if(m.segment)return m.colonyTarget??stay(m);
    if(!m.wait&&!c.returning&&now>=(m.looseGrabAt??0)){
      m.looseGrabAt=now+.30;
      const close=world.looseFind?.(m,now,true);
      if(close)world.looseTake?.(m,close.drop);
    }
    if(c.returning){
      m.colonyIntent='returning';
      const home=c.home;
      if(!home||distance(m,home)<1.05&&Math.abs(m.y-home.y)<.62){
        c.returning=false;m.wait=c.mode==='off';restart(m);world.save();return stay(m);
      }
      return (m.colonyTarget=goal(home,'home'));
    }
    if(m.wait)return null;
    const remaining=c.deliveryGoal&&!(c.mode==='craft'&&isNpcStationProduct(c.craftItem))?Math.max(0,c.deliveryGoal.count-(world.goalDelivered?.(m)??0)):Infinity;
    if(remaining===0&&m.colonyTask?.kind!=='clear-stock'){
      if(m.colonyIntent!=='goal-done')restart(m);
      if(c.haulPending||c.haulTurn){c.haulPending=false;delete c.haulTurn;world.save();}
      m.colonyIntent='goal-done';return stay(m);
    }
    if(m.stoneUpgrade&&now>=m.stoneUpgrade.until&&m.colonyTask){
      if(m.colonyTask.portable)world.packTable?.(m,m.colonyTask);
      m.colonyTask=null;reset(m);
    }
    if(m.colonyTask){
      if(m.colonyTask.kind!=='craft')m.colonyIntent=m.colonyTask.kind==='loose-pickup'?'loose-pickup':m.colonyTask.kind==='haul'?'hauling':m.colonyTask.kind==='take-supply'?'taking-wood':m.colonyTask.kind==='clear-stock'?'clearing-stock':m.colonyTask.kind==='repair'?'repairing':m.colonyTask.kind==='work-area'?'walking-area':m.colonyTask.kind==='place-station'?'placing-station':m.colonyTask.kind==='smelt'?'smelting':m.colonyTask.resource;
      return (m.colonyTarget=workTask(m,c,m.colonyTask,now));
    }
    if(m.stoneUpgrade)return (m.colonyTarget=stepStoneUpgrade(m,now));
    const wantsWood=(c.mode==='wood'||c.mode==='both')&&(!c.gatherList||c.gatherList.some(id=>id.endsWith('_log')));
    if(now<(m.colonyAfter??0)&&(!wantsWood||world.timberRevision?.()===m.fallenWaitRevision))return stay(m);
    m.fallenWaitRevision=world.timberRevision?.();
    let treeFull=false;
    // The tree owns its exact pieces until they are harvested, including after
    // physics moves them. Only a full pack can interrupt for a delivery.
    if(m.timberJob){
      const job=m.timberJob;
      m.colonyIntent='wood';
      if(job.pending||now<(job.settleUntil??0)){m.colonyIntent='timber-settling';return stay(m);}
      if(!job.rows.size)m.timberJob=null;
      else{
        job.progressAt??=now;
        if(now<(job.retryAt??0)){m.colonyIntent='wood-blocked';return stay(m);}
        const parts=[...job.rows.values()].sort((a,b)=>distance(m,a)+Math.abs(m.y-a.y)-distance(m,b)-Math.abs(m.y-b.y));
        const candidates=[],footing=world.stand(m);let settling=false;
        for(const p of parts){
          const type=world.resource(p,'wood',m,job.tools);
          if(!type||!workAllowsResource(c,'wood',type,job.tools)||world.harvestClaimed?.(m,p))continue;
          const {rule}=toolFor(c.bag,type);
          if(!rule.drop||rule.blocked)continue;
          if(!bagAdd(c.bag,{id:rule.drop,count:1})){treeFull=true;continue;}
          if((m.colonyAvoid?.get(key(p))??0)>now)continue;
          if(world.timberReady?.(m,p)===false){settling=true;continue;}
          if(footing&&world.canHarvest(m,p,type,m,job.tools)){
            const q={x:m.x,y:m.y,z:m.z};
            task(m,'harvest',now,{p,q,type,resource:'wood',tools:job.tools,settledLog:true,pileJob:job});
            return (m.colonyTarget=workTask(m,c,m.colonyTask,now));
          }
          candidates.push({p,type});
        }
        if(candidates.length){
          const n=candidates.length,limit=Math.min(12,n),start=(job.sweep??0)%n;
          let best=null;
          for(let i=0;i<limit;i++){
            const {p,type}=candidates[(start+i)%n],choices=harvestAngles(m,p,type,'wood',job.tools,true);
            const q=choices[0];if(!q)continue;
            const direct=world.walkClear?.(m,q),score=distance(m,q)+1.65*Math.abs(m.y-q.y)+(direct?0:3);
            if(!best||score<best.score)best={p,type,q,approaches:choices.slice(1,7),score};
            if(direct&&distance(m,q)<1.2)break;
          }
          job.sweep=(start+limit)%n;
          if(best){job.sweepMiss=0;task(m,'harvest',now,{...best,resource:'wood',tools:job.tools,settledLog:true,pileJob:job});return (m.colonyTarget=workTask(m,c,m.colonyTask,now));}
          job.sweepMiss=(job.sweepMiss??0)+limit;
        }
        if(!treeFull&&world.deferTimber&&(!settling&&(!candidates.length||job.sweepMiss>=candidates.length)||now-job.progressAt>=13)){
          // Let another reachable pile take over on this decision, not after a search pause.
          world.deferTimber(m,job,now);m.timberJob=null;m.looseTimberAt=0;m.nearSurvey=null;m.woodNear=null;reset(m);
        }else if(!treeFull){job.retryAt=now+.16;m.colonyIntent=settling?'timber-settling':'wood-blocked';return stay(m);}
        else job.progressAt=now; // Capacity, unlike a failed stance, routes to storage.
      }
    }
    if(m.mineRoute?.length){
      const step=m.mineRoute[0],rule=toolFor(c.bag,step.type).rule;
      if(rule.drop&&bagAdd(c.bag,{id:rule.drop,count:1})&&!world.harvestClaimed?.(m,step.p)){
        task(m,'harvest',now,{...step,resource:'dig',scanned:true,dig:true,surveyKind:m.mineSurveyKind});
        m.colonyIntent='dig';return (m.colonyTarget=goal(step.q,'work'));
      }
      m.mineRoute=null;
    }
    if(m.mineExit?.length){
      while(m.mineExit.length&&near(m,m.mineExit.at(-1),.45))m.mineExit.pop();
      const q=m.mineExit.at(-1);
      if(q){
        m.colonyIntent='mine-exit';
        if(!world.safe(q)||(m.stalls??0)>=3){reset(m);m.colonyAfter=now+1.5;return stay(m);}
        return (m.colonyTarget=goal(q,'work'));
      }
      m.mineExit=null;
    }
    const configured=world.stockCount();
    if(!configured&&c.mode==='craft'&&!isNpcStationProduct(c.craftItem)){m.colonyIntent='no-stock';m.colonyAfter=now+2;return stay(m);}
    const wood=wantsWood;
    const ore=(c.mode==='ore'||c.mode==='both')&&(!c.gatherList||c.gatherList.some(id=>!log(id)&&npcCanGatherBlock(id)));
    const select=wood&&ore?(m.colonyKind??'wood'):ore?'ore':'wood';
    const idle=m.colonyHarvestMiss??false,full=c.bag.every(Boolean);
    const primaryCargo=npcCargoFilter(m,false),normalCargo=npcCargoFilter(m),allow=treeFull?s=>normalCargo(s)||log(s.id):normalCargo;
    const readyQuota=remaining<Infinity&&c.bag.reduce((n,s)=>n+(s&&primaryCargo(s)?s.count:0),0)>=remaining;
    if(wood&&!m.timberJob&&!readyQuota){
      const fallen=fallenSearch(m,now);
      if(fallen!==null){
        m.colonyHarvestMiss=false;m.colonyProbe=null;m.colonyIntent=fallen?'wood':'timber-settling';
        return (m.colonyTarget=fallen?workTask(m,c,m.colonyTask,now):stay(m));
      }
    }
    // A first tree can provide the table, sticks and pick. Make the upgrade
    // before the normal delivery batch dumps all of that wood into stock.
    if(m.lastChop&&!m.timberJob){
      const timber=m.lastChop;m.lastChop=null;
      if(wood&&!full&&stoneUpgrade(m,timber,now))return stay(m);
    }
    const woodLoad=wood?each(c.bag,s=>log(s)&&normalCargo({id:s})):0;
    const woodTrip=woodLoad>=24||woodLoad>=8&&c.bag.filter(s=>s===null).length<=2;
    const otherTrip=select!=='wood'&&woodLoad===0&&(m.colonyStreak??0)>=3;
    if(configured&&(treeFull||c.mode==='craft'&&c.bag.some(s=>s&&allow(s))||c.haulPending||woodTrip||otherTrip||idle||full||readyQuota)){
      const hasCargo=c.bag.some(s=>s&&allow(s));
      if(hasCargo)queue(m,c);
      const prepared=hasCargo?world.haul(m,allow,now):null;
      if(prepared){
        m.colonyHarvestMiss=false;task(m,'haul',now,{...prepared,treeFull});m.colonyIntent='hauling';
        return goal(prepared.q,'work');
      }
      if(hasCargo&&(full||treeFull||c.bag.some(s=>s&&primaryCargo(s)))){
        m.colonyIntent='storage-busy';m.colonyAfter=now+.8+(m.id%4)*.12;return stay(m);
      }
      if(c.haulPending){c.haulPending=false;delete c.haulTurn;world.save();}
    }
    if(m.timberJob){m.colonyIntent='storage-busy';m.colonyAfter=now+.9;return stay(m);}
    if(now>=(m.looseDetourAt??0)&&!full){
      m.looseDetourAt=now+2;
      const loose=world.looseFind?.(m,now,false);
      if(loose){task(m,'loose-pickup',now,{...loose,until:now+5});m.colonyIntent='loose-pickup';return (m.colonyTarget=workTask(m,c,m.colonyTask,now));}
    }
    const area=c.workArea;
    if(area&&!world.surveyReady&&(distance(m,area)>area.radius+5||Math.abs(m.y-area.y)>7)){
      task(m,'work-area',now,{q:area});m.colonyIntent='walking-area';
      return (m.colonyTarget=goal(area,'work'));
    }
    if(c.mode==='craft'){
      const id=c.craftItem;
      if(!validCraftProduct(id)){m.colonyIntent='choose-product';return stay(m);}
      if(isNpcStationProduct(id)){
        const ready=id==='crafting_table'?world.table(m):id==='furnace'?(world.furnaceExists?.(m)||world.furnace?.(m)):(world.repairExists?.(m)||world.repair?.(m,now));
        if(ready){m.colonyIntent='station-ready';return stay(m);}
        if(c.bag.some(s=>s?.id===id)&&world.placeStation){task(m,'place-station',now,{id});return stay(m);}
      }
      m.craftNeed=null;m.materialSearch=null;
      const need=planProduction(m,id,now);
      if(['wood','stone','ore'].includes(need)){
        m.colonyIntent=need==='wood'?'wood':need==='stone'?'stone':'ore';
        if(harvestSearch(m,need,now,m.materialSearch??true)===null){m.colonyAfter=now+4;m.colonyIntent='needs-material';}
      }else if(need!=='queued'){
        m.colonyIntent=need==='pack'?'pack-full':need==='station-busy'?'station-busy':'needs-material';m.colonyAfter=now+2;
      }
      if(m.colonyProbe&&!m.colonyTask)return (m.colonyTarget=goal(m.colonyProbe,'work'));
      return stay(m);
    }
    if(!wood&&!ore){m.colonyIntent='filter-empty';m.colonyAfter=now+2;return stay(m);}
    m.materialSearch=null;
    const blocks=c.gatherList?.filter(id=>!log(id))??[];
    const missingTool=select!=='wood'&&blocks.find(id=>profiles.get(id)?.required&&!toolFor(c.bag,id).rule.drop);
    const required=profiles.get(missingTool)?.required;
    // Use bare hands for logs until there is enough wood, and use an
    // existing pick for exposed ore instead of waiting for an upgrade.
    const canMineBasic=working(c.bag,'pickaxe')>=0&&(!c.oreTarget||c.oreTarget==='any')&&!m.upgradePick;
    let resource=null;
    if(select==='wood'){
      if(each(c.bag,log)||each(c.bag,plank))resource=equip(m,'axe',false,now);
      if(resource==='wood')resource=null;
    }else if(!c.gatherList)resource=equip(m,'pickaxe',needsStonePick(c)&&!canMineBasic,now);
    else if(required==='iron_pickaxe'||required==='shears')resource=planProduction(m,required,now);
    else if(required)resource=equip(m,'pickaxe',required==='stone_pickaxe',now);
    if(resource==='queued')return stay(m);
    const prerequisites=['wood','stone','ore'].includes(resource);
    if(full&&!configured){m.colonyIntent='no-stock';m.colonyAfter=now+2;return stay(m);}
    if(full||['materials','station-busy','pack'].includes(resource)){
      m.colonyIntent=full?'pack-full':'needs-material';m.colonyAfter=now+2;return stay(m);
    }
    const kind=prerequisites?resource:select;
    m.colonyIntent=kind;
    if(kind==='stone'&&prerequisites&&working(c.bag,'pickaxe')>=0&&now>=(m.localStoneAfter??0)){
      m.localStoneAfter=now+2;
      const close=localStone(m,m,now)[0];
      if(close){task(m,'harvest',now,{...close,localStone:true});m.colonyIntent='tool-stone';return (m.colonyTarget=harvestGoal(m.colonyTask));}
    }
    const result=harvestSearch(m,kind,now,m.materialSearch??(prerequisites&&kind==='wood'?'tool-wood':prerequisites));
    if(result===null){
      if(wood&&ore&&!prerequisites)m.colonyKind=select==='wood'?'ore':'wood';
      m.colonyHarvestMiss=true;m.colonyIntent=prerequisites?'needs-material':kind==='wood'&&m.woodIssue?m.woodIssue:kind==='ore'&&c.oreTarget&&c.oreTarget!=='any'?'ore-empty':kind==='wood'&&workWoodTarget(c)&&workWoodTarget(c)!=='any'?'wood-empty':c.workArea?(kind==='wood'?m.woodIssue??'no-trees':'area-empty'):'no-resource';
    }else if(result===true){
      m.colonyHarvestMiss=false;m.colonyProbe=null;
      return (m.colonyTarget=m.colonyTask.kind==='harvest'?workTask(m,c,m.colonyTask,now):goal(m.colonyTask.q,'work'));
    }else{
      m.colonyIntent=prerequisites?'tool-'+kind:kind==='wood'&&m.woodIssue&&!m.colonyProbe?m.woodIssue:'survey-'+kind;
      if(m.colonyProbe&&(m.stalls??0)<2&&!near(m,m.colonyProbe))
        return (m.colonyTarget={...goal(m.colonyProbe,'work'),noClimb:kind==='wood'});
    }
    return stay(m);
  }
  return {step,restart};
}
