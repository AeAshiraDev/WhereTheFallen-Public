// Seeded encounters inside both natural cave networks, without editing terrain.
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
export const DEEP_CELL=24;
const key=(x,z)=>x+','+z;
const oddities=['ash','rift','fracture'];
export function naturalCaveFloor(column,tier){
  const low=tier===0?column.gap:column.caveLow2,high=tier===0?column.caveTop:column.caveTop2;
  return high>=low+1&&column.top>=low+8?low:null;
}
function caveMove(a,b,lowA,lowB,tier){
  const topA=tier===0?a.caveTop:a.caveTop2,topB=tier===0?b.caveTop:b.caveTop2;
  return lowB!==null&&Math.abs(lowA-lowB)<=1&&Math.min(topA,topB)>=Math.max(lowA,lowB)+1;
}
function canLand(c,tier,col){
  const y=naturalCaveFloor(c,tier);
  return y===null?0:DIRS.reduce((n,[dx,dz])=>{
    const next=col(c.x+dx,c.z+dz);
    return n+Number(caveMove(c,next,y,naturalCaveFloor(next,tier),tier));
  },0);
}
const sign=(x,y,z,kind,type,phase,tier,entranceSteps)=>({x,y,z,kind,type,phase,
  deep:true,tier,...(entranceSteps==null?{}:{entranceSteps})});
export function surveyCaveCell(gx,gz,seed,col,hash,colors){
  const hits=[];
  for(const tier of [0,1]){
    const roll=hash(gx+69+tier*15,gz-52,seed);
    if(roll<.16)continue;
    let best=null,score=-1;
    for(let i=0;i<32;i++){
      const x=gx*DEEP_CELL+4+Math.floor(hash(gx*37+i*3+18,gz*53+tier*17,seed)*16);
      const z=gz*DEEP_CELL+4+Math.floor(hash(gx*51+tier*31,gz*47+i*5+7,seed)*16);
      const c=col(x,z),width=canLand(c,tier,col);
      if(width<2)continue;
      const next=width+hash(x,z,seed^0x0eab);
      if(next>score){best=c;score=next;}
      if(width===4&&best)break;
    }
    if(!best)continue;
    const {x,z}=best,y=naturalCaveFloor(best,tier)+1;
    const kind=roll<.62?'wisp':oddities[Math.floor(hash(x,z,seed^0x777)*oddities.length)];
    const type=kind==='wisp'?colors[Math.floor(hash(x,z,seed^0x511)*colors.length)]:null;
    hits.push(sign(x,y,z,kind,type,hash(x,z,seed^0x161)*Math.PI*2,tier));
  }
  return hits;
}
// Distances are actual walkable steps from the foot of the stairs, not through rock.
export function beyondCaveEntrance(site,seed,col,hash,colors){
  const exit=site.finish,start=col(exit.x,exit.z),startY=naturalCaveFloor(start,1);
  if(startY===null||startY!==exit.y)return [];
  const walked=new Set([key(exit.x,exit.z)]),queue=[{c:start,y:startY,n:0}],safe=[];
  const entranceFootprint=new Set(site.path.map(([x,,z])=>key(x,z)));
  const nearStairs=(x,z)=>entranceFootprint.has(key(x,z))||DIRS.some(([dx,dz])=>entranceFootprint.has(key(x+dx,z+dz)));
  for(let i=0;i<queue.length&&i<640;i++){
    const {c,y,n}=queue[i],{x,z}=c;
    if(n>=8&&!nearStairs(x,z)&&Math.hypot(x-exit.x,z-exit.z)>=5&&canLand(c,1,col)>=2)safe.push({x,y,z,n});
    if(n>=26)continue;
    for(const [dx,dz] of DIRS){
      const nx=x+dx,nz=z+dz,k=key(nx,nz);
      if(walked.has(k))continue;
      const b=col(nx,nz),floor=naturalCaveFloor(b,1);
      if(!caveMove(c,b,y,floor,1))continue;
      walked.add(k);queue.push({c:b,y:floor,n:n+1});
    }
  }
  const first=safe.find(s=>s.n>=10)??safe[0];
  if(!first)return [];
  const make=(s,kind,type=null)=>sign(s.x,s.y+1,s.z,kind,type,hash(s.x,s.z,seed^0x4fa)*Math.PI*2,1,s.n);
  const second=safe.find(s=>s.n>=18&&Math.hypot(s.x-first.x,s.z-first.z)>=8);
  const result=[make(first,'wisp',colors[Math.floor(hash(exit.x,exit.z,seed)*colors.length)])];
  if(second)result.push(make(second,oddities[Math.floor(hash(exit.x,exit.z,seed^0xfa2)*3)]));
  return result;
}
