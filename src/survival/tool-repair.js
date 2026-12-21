
import {toolLife} from './survival-mining.js?v=building1';

export const REPAIR_BENCH='repair_bench';
const lateral=[[1,0],[0,1],[-1,0],[0,-1]],byId=new Map();
const partId=(dir,half)=>REPAIR_BENCH+'_'+dir+'_'+half;
export const REPAIR_BENCH_PARTS=lateral.flatMap((_,dir)=>[0,1].map(half=>{
  const id=partId(dir,half);byId.set(id,{dir,half});return id;
}));
export const repairBenchPart=id=>byId.get(id);
export const isRepairBench=id=>id===REPAIR_BENCH||byId.has(id);
export function repairBenchPlacement(x,y,z,yaw,free){
  const dir=((Math.round(yaw/(Math.PI/2))%4)+4)%4,[dx,dz]=lateral[dir];
  const cells=[[x,y,z],[x+dx,y,z+dz]];
  return cells.every(p=>free(...p))?cells.map((p,i)=>[...p,partId(dir,i)]):null;
}
export function repairBenchPair(x,y,z,id,read){
  const row=byId.get(id),p=[x,y,z];if(!row)return {anchor:p,partner:null};
  const {dir,half}=row,[dx,dz]=lateral[dir],sign=half?-1:1;
  const other=[x+dx*sign,y,z+dz*sign];
  if(read(...other)!==partId(dir,1-half))return {anchor:p,partner:null};
  return {anchor:half?other:p,partner:other};
}
export const gearWornOut=stack=>{
  const life=toolLife(stack?.id);
  return life>0&&(stack.wear??0)>=life;
};
export function repairMaterial(id){
  if(!toolLife(id))return null;
  if(id.startsWith('wooden_'))return 'plank';
  if(id.startsWith('stone_'))return 'cobble';
  if(id==='bow')return 'leaf_fiber';
  return 'iron_ingot';
}
export const REPAIR_BENCH_TILES=['repair_bench_top_left','repair_bench_top_right','repair_bench_edge','repair_bench_steel'];
export function drawRepairBenchTile(name,g){
  const n=REPAIR_BENCH_TILES.indexOf(name);if(n<0)return false;
  const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  r('#3b2a21',0,0,16,16);
  for(let y=1;y<16;y+=3){r('#825037',0,y,16,2);r('#a76944',0,y,16,1);}
  if(n===2){r('#27313b',0,3,16,4);r('#435563',0,3,16,1);for(const x of [2,7,13])r('#e5ad64',x,4,1,1);return true;}
  if(n===3){r('#26313b',0,0,16,16);r('#445764',1,1,14,14);r('#687c86',2,2,12,1);return true;}
  r('#312d30',1,0,2,16);r('#312d30',13,0,2,16);
  if(n===0){r('#252f37',4,5,8,7);r('#6d8590',5,5,6,2);r('#43535d',5,7,6,3);}
  else{r('#322322',4,5,8,6);r('#ab8250',6,4,1,8);r('#61727c',5,3,5,3);r('#d4e1dc',5,3,4,1);}
  return true;
}

