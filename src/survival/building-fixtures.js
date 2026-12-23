import {WOOD_FAMILIES,EXTRA_WOODS,BUILDING_ONLY_WOODS} from './wood-families.js?v=1';
import {MASONRY} from './masonry.js?v=1';
import {pixelBox} from './furniture-pixel-art.js?v=allshape1';
const WOODS=[...WOOD_FAMILIES,...BUILDING_ONLY_WOODS];
const signPalette=new Map([['oak',['#80582e','#c6a16b','#dbba86']],['poplar',['#957b54','#dbc797','#eee0b9']],['pine',['#514030','#8b7153','#b49670']],...[...EXTRA_WOODS,...BUILDING_ONLY_WOODS].map(([key,,s,m,l])=>[key,[s,m,l]])]);
export const SIGN_BOARD_TILES=WOODS.map(([key])=>'sign_'+key+'_board');
export function drawSignBoard(id,g,glow=false){
 if(glow)return false;
 const match=/^sign_(.+)_board$/.exec(id),palette=match&&signPalette.get(match[1]);if(!palette)return false;
 const [shadow,mid,light]=palette,r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 r(mid,0,0,16,16);r(shadow,0,0,16,1);r(shadow,0,15,16,1);
 r(light,1,1,14,1);r(light,0,2,1,12);r(shadow,15,2,1,12);
 for(const [x,y,w] of [[3,4,4],[8,8,6],[2,12,5]])r(light,x,y,w,1);
 return true;
}
const WALLS=[['stone','Stone','stone'],['cobble','Cobblestone','cobblestone'],['sandstone','Sandstone','sandstone'],['limestone','Limestone','limestone'],['granite','Granite','granite'],['blackstone','Blackstone','blackstone'],['basalt','Basalt','basalt'],['slate','Slate','slate'],...MASONRY.map(([id,name,tile])=>[id,name,tile])];
const directions=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]];
const info=new Map(),defs=[];
const add=(id,name,s,internal=false)=>{info.set(id,s);defs.push({id,name,internal,partial:true,...(s.kind==='ladder'?{cutout:true}:{}),textures:{all:s.tile??s.wood+'_planks'}});};
const gateID=(item,dir,open)=>item+'_'+dir+'_'+Number(open);
const trapID=(item,dir,top,open)=>item+'_'+dir+'_'+Number(top)+'_'+Number(open);
for(const [wood,name] of WOODS){
 const fence=wood+'_fence',gate=wood+'_fence_gate',trap=wood+'_trapdoor',sign=wood+'_sign';
 add(sign,name+' Sign',{kind:'sign',item:sign,wood,dir:0,wall:false});
 for(let d=0;d<4;d++)for(const wall of [false,true])add(sign+'_'+d+'_'+Number(wall),name+' Sign',{kind:'sign',item:sign,wood,dir:d,wall},true);
 add(fence,name+' Fence',{kind:'fence',item:fence,wood,dir:0});
 add(gate,name+' Fence Gate',{kind:'gate',item:gate,wood,dir:0,open:false});
 add(trap,name+' Trapdoor',{kind:'trapdoor',item:trap,wood,dir:0,top:false,open:false});
 for(let d=0;d<4;d++)for(const open of [false,true]){
  add(gateID(gate,d,open),name+' Fence Gate',{kind:'gate',item:gate,wood,dir:d,open},true);
  for(const top of [false,true])add(trapID(trap,d,top,open),name+' Trapdoor',{kind:'trapdoor',item:trap,wood,dir:d,top,open},true);
 }
}
for(const [base,name,tile] of WALLS)add(base+'_wall',name+' Wall',{kind:'wall',item:base+'_wall',base,tile,dir:0});
add('iron_bars','Iron Bars',{kind:'bars',item:'iron_bars',base:'iron_ingot',tile:'outpost_metal',dir:0});
add('ladder','Ladder',{kind:'ladder',item:'ladder',wood:'oak',dir:0});
for(let d=0;d<4;d++)add('ladder_'+d,'Ladder',{kind:'ladder',item:'ladder',wood:'oak',dir:d},true);
export const BUILDING_FIXTURES=Object.freeze(defs);
export const buildingFixtureInfo=id=>info.get(id);
export const isBuildingFixture=id=>info.has(id);
export const buildingFixtureItem=id=>info.get(id)?.item;
export const isFence=id=>info.get(id)?.kind==='fence';
export const isConnectedFixture=id=>{const k=info.get(id)?.kind;return k==='fence'||k==='wall'||k==='bars';};
export const isMasonryFixture=id=>{const k=info.get(id)?.kind;return k==='wall'||k==='bars';};
export const isWoodFixture=id=>!!info.get(id)?.wood;
export const isFenceGate=id=>info.get(id)?.kind==='gate';
export const isLadder=id=>info.get(id)?.kind==='ladder';
export const isSign=id=>info.get(id)?.kind==='sign';
export const signSupport=id=>isSign(id)?info.get(id).wall?directions[info.get(id).dir]:[0,-1,0]:null;
export const isToggleFixture=id=>['gate','trapdoor'].includes(info.get(id)?.kind);
export const ladderSupport=id=>isLadder(id)?directions[info.get(id).dir]:null;
export const highFence=id=>isFence(id)||isFenceGate(id)||info.get(id)?.kind==='wall';
export function buildingFixturePlacement(id,yaw,contact){
 const s=info.get(id);if(!s)return id;
 let dir=(Math.round(yaw/(Math.PI/2))%4+4)%4;
 const n=contact?.normal;
 if(isConnectedFixture(id))return s.item;
 if(s.kind==='gate')return gateID(s.item,dir,false);
 if(s.kind==='sign'){
  if(!n||n[1]===-1)return null;const wall=n[1]===0;
  if(wall){dir=directions.findIndex(([a,,b])=>a===-n[0]&&b===-n[2]);if(dir<0)return null;}
  return s.item+'_'+dir+'_'+Number(wall);
 }
 if(s.kind==='ladder'){
  if(!n||n[1]!==0)return null;
  dir=directions.findIndex(([a,,b])=>a===-n[0]&&b===-n[2]);
  return dir<0?null:'ladder_'+dir;
 }
 if(s.kind==='trapdoor'){
  if(n&&n[1]===0){const d=directions.findIndex(([a,,b])=>a===-n[0]&&b===-n[2]);if(d>=0)dir=d;}
  const top=n?.[1]===-1||n?.[1]!==1&&(contact?.hitY??0)>.5;
  return trapID(s.item,dir,top,false);
 }
 return id;
}
export function toggleFixture(id){
 const s=info.get(id);if(s?.kind==='gate')return gateID(s.item,s.dir,!s.open);
 if(s?.kind==='trapdoor')return trapID(s.item,s.dir,s.top,!s.open);
 return null;
}
export function fenceMask(x,y,z,read,fullSolid){
 let mask=0;
 for(let i=0;i<4;i++){const [dx,,dz]=directions[i],id=read(x+dx,y,z+dz);
  if(isConnectedFixture(id)||isFenceGate(id)||fullSolid(id))mask|=1<<i;
 }
 return mask;
}
const rotate=(x,z,dir)=>dir===1?[1-z,x]:dir===2?[1-x,1-z]:dir===3?[z,1-x]:[x,z];
const rotateBox=(b,d)=>{const a=rotate(b[0],b[2],d),c=rotate(b[3],b[5],d);return [Math.min(a[0],c[0]),b[1],Math.min(a[1],c[1]),Math.max(a[0],c[0]),b[4],Math.max(a[1],c[1])];};
const union=boxes=>[0,1,2].map(i=>Math.min(...boxes.map(b=>b[i]))).concat([3,4,5].map(i=>Math.max(...boxes.map(b=>b[i]))));
const post=[.375,0,.375,.625,1,.625],arms=[
 [.4375,.25,0,.5625,.375,.375],[.625,.25,.4375,1,.375,.5625],[.4375,.25,.625,.5625,.375,1],[0,.25,.4375,.375,.375,.5625]
];
const meshes=new Map();
function rawMesh(id,mask){
 const s=info.get(id);if(!s)return null;
 const tile={all:s.tile??s.wood+'_planks'},metal={all:'outpost_metal'},boxes=[];
 const put=(b,t=tile)=>boxes.push(pixelBox(b,t));
 if(s.kind==='fence'){
  put(post);
  for(let i=0;i<4;i++)if(mask&(1<<i)){put(arms[i]);put(arms[i].map((n,j)=>j===1||j===4?n+.375:n));}
 }else if(s.kind==='wall'){
  const straight=mask===5||mask===10;
  put(straight?[.25,0,.25,.75,.875,.75]:[.1875,0,.1875,.8125,1,.8125]);
  for(let i=0;i<4;i++)if(mask&(1<<i)){
   const arm=[[.25,0,0,.75,.875,.25],[.75,0,.25,1,.875,.75],[.25,0,.75,.75,.875,1],[0,0,.25,.25,.875,.75]][i];
   put(arm);
  }
 }else if(s.kind==='bars'){
  const center=[.4375,0,.4375,.5625,1,.5625];put(center);
  for(let i=0;i<4;i++)if(mask&(1<<i)){
   const unit=[[.4375,0,0,.5625,1,.4375],[.5625,0,.4375,1,1,.5625],[.4375,0,.5625,.5625,1,1],[0,0,.4375,.4375,1,.5625]][i];
   const side=i%2===0?2:0;
   for(const y of [.0,.875]){const rail=unit.slice();rail[1]=y;rail[4]=y+.125;put(rail);}
   const bar=unit.slice();bar[side]=unit[side]+.125;bar[side+3]=bar[side]+.09375;put(bar);
  }
 }else if(s.kind==='gate'){
  put([0,0,.375,.125,1,.625]);put([.875,0,.375,1,1,.625]);
  if(!s.open){for(const y of [.25,.625])put([.125,y,.4375,.875,y+.125,.5625]);put([.4375,.1875,.4375,.5625,.875,.5625]);put([.4375,.5,.375,.5625,.625,.4375],metal);}
  else for(const a of [0,.875]){for(const y of [.25,.625])put([a,y,.5,a+.125,y+.125,1]);put([a,.1875,.875,a+.125,.875,1]);}
 }else if(s.kind==='trapdoor'){
  const lo=s.top?.8125:0,hi=lo+.1875;
  if(s.open){put([0,0,0,1,1,.1875]);for(const x of [.125,.75])put([x,.0625,.1875,x+.125,.1875,.25],metal);}
  else{put([0,lo,0,1,hi,1]);for(const x of [.125,.75])put([x,hi,0,x+.125,hi+.03125,.1875],metal);}
 }else if(s.kind==='sign'){
  const board={all:'sign_'+s.wood+'_board'};
  if(s.wall){put([.0625,.25,.015625,.9375,.8125,.140625],board);}
  else{put([.4375,0,.4375,.5625,.5,.5625]);put([.0625,.4375,.4375,.9375,1,.5625],board);}
 }else if(s.kind==='ladder'){
  for(const x of [.125,.75])put([x,0,.0,x+.125,1,.125]);
  for(const y of [.125,.375,.625,.875])put([.25,y,.03125,.75,y+.09375,.15625]);
 }
 const bounds=union(boxes.map(b=>b.bounds));
 return {dir:s.dir,boxes,bounds};
}
export function buildingFixtureMesh(id,mask=0){
 if(!info.has(id))return null;const key=id+':'+(mask&15);
 if(!meshes.has(key))meshes.set(key,rawMesh(id,mask&15));
 return meshes.get(key);
}
export function fixtureHitboxes(id,mask=0,physics=false){
 const s=info.get(id);if(!s)return null;
 if(physics&&(s.kind==='ladder'||s.kind==='sign'))return [];
 let boxes;
 if(physics&&s.kind==='fence'){
  boxes=[post.map((n,i)=>i===4?1.5:n)];
  for(let i=0;i<4;i++)if(mask&(1<<i))boxes.push(arms[i].map((n,j)=>j===1?0:j===4?1.5:n));
 }else if(physics&&s.kind==='wall'){
  boxes=[mask===5||mask===10?[.25,0,.25,.75,1.5,.75]:[.1875,0,.1875,.8125,1.5,.8125]];
  for(let i=0;i<4;i++)if(mask&(1<<i))boxes.push([[.25,0,0,.75,1.5,.25],[.75,0,.25,1,1.5,.75],[.25,0,.75,.75,1.5,1],[0,0,.25,.25,1.5,.75]][i]);
 }else if(physics&&s.kind==='bars'){
  boxes=[[.4375,0,.4375,.5625,1,.5625]];
  for(let i=0;i<4;i++)if(mask&(1<<i))boxes.push([[.4375,0,0,.5625,1,.4375],[.5625,0,.4375,1,1,.5625],[.4375,0,.5625,.5625,1,1],[0,0,.4375,.4375,1,.5625]][i]);
 }else if(physics&&s.kind==='gate'){
  boxes=s.open?[[0,0,.375,.125,1.5,1],[.875,0,.375,1,1.5,1]]:[[0,0,.375,1,1.5,.625]];
 }else if(physics&&s.kind==='trapdoor'){
  const lo=s.top?.8125:0;boxes=[s.open?[0,0,0,1,1,.1875]:[0,lo,0,1,lo+.1875,1]];
 }else boxes=buildingFixtureMesh(id,mask).boxes.map(b=>b.bounds);
 return boxes.map(b=>rotateBox(b,s.dir));
}
export const buildingFixtureRecipes=()=>[
 ...WOODS.flatMap(([wood])=>[
  [wood+'_fence',3,[wood+'_planks stick '+wood+'_planks',wood+'_planks stick '+wood+'_planks']],
  [wood+'_fence_gate',1,['stick '+wood+'_planks stick','stick '+wood+'_planks stick']],
  [wood+'_trapdoor',2,[Array(3).fill(wood+'_planks').join(' '),Array(3).fill(wood+'_planks').join(' ')]],
  [wood+'_sign',3,[Array(3).fill(wood+'_planks').join(' '),Array(3).fill(wood+'_planks').join(' '),'. stick .']]
 ]),
 ...WALLS.map(([base])=>[base+'_wall',6,[Array(3).fill(base).join(' '),Array(3).fill(base).join(' ')]]),
 ['iron_bars',16,['iron_ingot iron_ingot iron_ingot','iron_ingot iron_ingot iron_ingot']],
 ['ladder',3,['stick . stick','stick stick stick','stick . stick']]
];
// Player ladder contact is determined from actual placed orientation and
// physical reach. No auto-grab across a gap, no flight and no stamina drain.
export function ladderContact(p,read,radius=.17){
 for(let x=Math.floor(p.x-radius);x<=Math.floor(p.x+radius);x++)for(let z=Math.floor(p.z-radius);z<=Math.floor(p.z+radius);z++)for(let y=Math.floor(p.y+.03);y<=Math.floor(p.y+.95);y++){
  const id=read(x,y,z),s=info.get(id);if(s?.kind!=='ladder')continue;
  const [a,,b]=directions[s.dir],d=a<0?p.x-x:a>0?x+1-p.x:b<0?p.z-z:z+1-p.z;
  if(d>=-.05&&d<=.54)return {x,y,z,nx:a,nz:b};
 }
 return null;
}
export function stepLadder(p,dt,contact,{forward=0,side=0,jump=false,down=false,wishX=0,wishZ=0,collides}={}){
 if(!contact)return false;
 // Forward toward supporting wall climbs. Backwards/side movement releases
 // naturally when leaving the ladder. Crouch descends and Space climbs.
 const along=wishX*contact.nx+wishZ*contact.nz;
 const up=jump||forward>0&&along>.02;
 const vertical=down?-2.1:up?2.65:0;
 const speed=1.9,dx=wishX*speed*dt,dz=wishZ*speed*dt;
 let dy=vertical*dt;
 const grounded=!vertical&&collides(p.x,p.y-.06,p.z,.06);
 if(!collides(p.x,p.y+dy,p.z))p.y+=dy;else dy=0;
 if(dx&&!collides(p.x+dx,p.y,p.z))p.x+=dx;
 if(dz&&!collides(p.x,p.y,p.z+dz))p.z+=dz;
 Object.assign(p,{velocityX:0,velocityY:0,velocityZ:0,verticalTick:.05,grounded, sprinting:false,jumpOrigin:p.y});
 return true;
}
