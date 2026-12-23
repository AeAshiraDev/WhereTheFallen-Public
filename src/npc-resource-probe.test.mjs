import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('./app/main.js',import.meta.url),'utf8');
const extract=(a,b)=>source.slice(source.indexOf('function '+a+'('),source.indexOf('function '+b+'('));
let id='oak_log',below=null,loaded=true,edit,managed=false,home=false,allow=false,core=true,deferred=false,owners=[],read=0,ownerReads=0,guardReads=0;
const p={x:8,y:20,z:8},m={x:9.5,y:20.001,z:8.5};
const c={mode:'survival',roomWorld:null,WORLD_FLOOR:0,validRoomCell:()=>true,worldTime:1,
 world:{loaded:()=>loaded,getLoadedType:(x,y)=>{read++;return loaded?(y===p.y?id:below):undefined},getMeshType:()=>below,getEdit:()=>edit},
 npcCellKey:()=> '8,20,8',npcTreePart:()=>managed,npcTimber:()=>false,npcAllowCampTree:()=>allow,
 npcHomeContains:(x,y,z,a)=>{guardReads++;return home&&!a},canRoomCoreEdit:()=>core,
 isPuzzleBlock:()=>false,isChest:x=>x==='chest',isDoor:()=>false,isRepairBench:()=>false,isBed:()=>false,
 miningOres:new Set(['iron_ore']),npcCanGatherBlock:x=>['stone','dirt','chest'].includes(x),
 npcTimberWorkPose:()=>null,playerNpcs:[],player:{x:0,y:30,z:0},npcHarvestSurroundings:()=>true,npcWoodSight:()=>true,
 getBlock:(x,y,z)=>({type:y===p.y?id:below}),mobSight:()=>true,readCoreOwners:()=>{ownerReads++;return owners}};
vm.createContext(c);vm.runInContext(extract('npcNaturalResource','npcTimberWorkPose')+extract('npcCanHarvest','npcWorkNotice'),c);
const resource=(kind='wood')=>c.npcNaturalResource(p,kind,m,false);
assert.equal(resource(),'oak_log');
below='oak_log';assert.equal(resource(),null);below=null;
edit={type:id};assert.equal(resource(),null);managed=true;assert.equal(resource(),'oak_log');
home=true;assert.equal(resource(),null);allow=true;assert.equal(resource(),'oak_log');allow=false;home=false;
core=false;assert.equal(resource(),null);core=true;edit=undefined;
m.timberDeferred=new Map([['8,20,8',2]]);assert.equal(resource(),null);m.timberDeferred.clear();
id='stone';guardReads=0;assert.equal(resource(),null);assert.equal(guardReads,0);assert.equal(resource('ore'),'stone');
id='chest';assert.equal(resource('ore'),null);id='iron_ore';assert.equal(resource('ore'),'iron_ore');loaded=false;assert.equal(resource('ore'),null);loaded=true;
id='oak_log';const q={x:9.5,y:20.001,z:8.5};let probe={};read=ownerReads=0;
for(let i=0;i<12;i++)assert.equal(c.npcCanHarvest(q,p,id,m,probe),true);
assert.equal(read,1);assert.equal(ownerReads,1);
for(const legacy of [true,false,'tool-wood','repair-wood','material:oak_planks'])assert.equal(c.npcCanHarvest(q,p,id,m,legacy),true);
owners=[[8,20,8]];assert.equal(c.npcCanHarvest(q,p,id,m,{}),false);
assert.equal(c.npcCanHarvest(q,p,id,m),false);
owners=[];id='stone';assert.equal(c.npcCanHarvest(q,p,'oak_log',m,{}),false);
console.log('NPC source protection and synchronous harvest-probe reuse verified');
