import {CITY_CORE,inRadialCore,radialStreet,arterialStreet,touchesArterial,radialParcels,arterialParcel} from './city-street-plan.js?v=1';
// Original deterministic voxel city. Features are generated per chunk, never
// written into a user's save. The central square is also the title panorama.
export const CITY_TERRAIN='abandoned-city-v1';
export const CITY_RADIUS=512, CITY_GROUND=200;
export const CITY_WALL_RADIUS=480;
export const CITY_WALL_SIDES=['north','south','west','east'];
export const cityGateCenters=Object.freeze(Array.from({length:15},(_,i)=>-448+i*64));
export const cityWallPoint=(side,u,v)=>side==='north'?[7+u,-CITY_WALL_RADIUS+v]:side==='south'?[7+u,CITY_WALL_RADIUS-v]:side==='west'?[7-CITY_WALL_RADIUS+v,u]:[7+CITY_WALL_RADIUS-v,u];
export const isGrandCityGate=u=>u===0||Math.abs(u)===256;
export const CITY_CANAL=Object.freeze({minX:-189,maxX:203,z:128,halfWidth:4,waterY:CITY_GROUND-2,bedY:CITY_GROUND-4});
export const cityBridgeCenters=Object.freeze(Array.from({length:13},(_,i)=>-185+i*32));
// Distinct places along real roads in the same playable capital. Yaw points
// from the subject toward the camera; the city landmark is behind the subject.
export const CITY_TITLE_SITES=Object.freeze([
 {id:'royal-square',x:7,z:0,yaw:0},
 {id:'market-street',x:-3,z:30,yaw:0},
 {id:'chapel-road',x:39,z:32,yaw:0},
 {id:'western-houses',x:-89,z:-32,yaw:-Math.PI/4},
 {id:'clocktower-road',x:-57,z:-32,yaw:Math.PI/2},
 {id:'industrial-street',x:135,z:0,yaw:Math.PI/4},
 {id:'factory-crossing',x:167,z:32,yaw:-Math.PI/4},
 {id:'farm-road',x:7,z:256,yaw:Math.PI/4},
 {id:'palace-courtyard',x:7,z:-40,yaw:0},
 {id:'market-arcade',x:-105,z:64,yaw:0},
 {id:'canal-bridge',x:7,z:138,yaw:0},
 {id:'canal-quay',x:20,z:135,yaw:Math.PI/4},
 {id:'ruined-court',x:-137,z:96,yaw:0},
 {id:'north-city-gate',x:7,z:-469,yaw:0},
 {id:'south-city-gate',x:7,z:469,yaw:Math.PI},
 {id:'central-roundabout',x:7,z:91,yaw:0},
 {id:'radial-avenue',x:45,z:66,yaw:Math.PI/2},
]);
export function nextCityTitleSite(previous,random=Math.random){
 const candidates=CITY_TITLE_SITES.filter(s=>s.id!==previous);
 return candidates[Math.min(candidates.length-1,Math.max(0,Math.floor(random()*candidates.length)))];
}
const mod=(n,m)=>((n%m)+m)%m;
function hash(x,z,s=0){let n=Math.imul(x^s,0x85ebca6b)^Math.imul(z,0x27d4eb2f);n=Math.imul(n^(n>>>15),0x2c1b3c6d);return ((n^(n>>>16))>>>0)/4294967296;}
// Retain a contiguous roof bay along a supported end. A jagged advancing
// collapse edge replaces independent random holes (which made roof islands).
export function retainedRoofCell(a,b,x0,x1,z0,z1,seed,loss=.38){
 const span=z1-z0+1,reverse=hash(x0,z0,seed+733)<.5;
 const stableDistance=reverse?z1-b:b-z0;
 const rough=hash(Math.floor((a-x0)/2),z0,seed+734);
 const retain=Math.max(2,Math.min(span,Math.round(span*(1-loss)+((rough-.5)*2))));
 return stableDistance<retain;
}
export const inCity=(x,z)=>Math.abs(x-7)<CITY_RADIUS&&Math.abs(z)<CITY_RADIUS;
export function cityZone(x,z){
 if(!inCity(x,z))return 'plains';
 if(x>-42&&x<56&&z>-76&&z<25)return 'royal';
 if(z>230||Math.abs(x-7)>370)return 'farming';
 if(x>106&&z>-210)return 'production';
 return 'residential';
}
// Lot origin = (7 + 32*tx + 5, 32*tz + 5). These permanent civic
// anchors give the capital recognizable landmarks across seeds.
const landmarkLots=new Map([
 ['-3,-2','terrace'],['3,-1','foundry'],['5,0','rail-yard'],['-1,7','farmstead'],
 ['-4,1','covered-market'],['2,-3','terrace'],['4,2','foundry'],
 ['-5,2','ruined-court'],['-2,5','ruined-court'],['5,5','ruined-workshop'],
]);
export function cityLotPlan(tx,tz,seed=0){
 const x=12+tx*32,z=5+tz*32,zone=cityZone(x+8,z+8),r=hash(tx,tz,seed+31);
 const fixed=landmarkLots.get(tx+','+tz);
 if(inRadialCore(x+10,z+10))return 'radial-core';
 // Keep the two lots touching each curtain wall low and open, forming
 // a real farm/orchard belt instead of cutting through buildings.
 if(Math.abs(Math.abs(x+11-7)-CITY_WALL_RADIUS)<23||Math.abs(Math.abs(z+11)-CITY_WALL_RADIUS)<23)return 'wall-garden';
 if(!fixed&&touchesArterial(x-2,z-2,28,28))return 'arterial-frontage';
 // Reserve the lots alongside the canal, so its quays do not cut through houses.
 if((tz===3||tz===4)&&x>=CITY_CANAL.minX&&x<=CITY_CANAL.maxX-22)
  return zone==='production'&&r<.75?'canal-warehouse':r<.35?'canal-warehouse':'canal-park';
 if(fixed)return fixed;
 const decay=hash(tx,tz,seed+1444);
 if(zone==='residential'&&decay<.095)return 'ruined-court';
 if(zone==='production'&&decay<.065)return 'ruined-workshop';
 if(zone==='farming'&&r<.52)return 'farmstead';
 if(zone==='production'&&r<.42)return 'foundry';
 if(zone==='residential'&&r>=.26&&r<.48)return 'terrace';
 if(zone==='residential'&&r>=.105&&r<.15)return 'covered-market';
 return 'legacy';
}
const stone='stone',cobble='cobble',light='limestone',dark='blackstone',roof='slate';
// Coherent architectural palettes, selected once per building rather
// than randomizing each roof tile. Royal landmarks retain their slate.
export function cityHousePalette(x,z,seed=0){
 const r=hash(x,z,seed+652),zone=cityZone(x,z);
 if(zone==='royal')return {wall:'limestone',roof:'slate',timber:false};
 if(zone==='farming')return {wall:r<.48?'pine_planks':'sandstone',roof:r<.65?'pine_planks':'shale',timber:true};
 if(r<.22)return {wall:'limestone',roof:'terra_cotta',timber:true};
 if(r<.45)return {wall:'sandstone',roof:'shale',timber:true};
 if(r<.66)return {wall:'terra_cotta',roof:'blackstone',timber:false};
 return {wall:'limestone',roof:'slate',timber:false};
}
const step=(base,dir=0,top=false)=>base+'_stairs'+(dir===0&&!top?'':'_'+dir+'_'+Number(top)+'_straight');
const slab=(base,top=false)=>base+'_slab'+(top?'_top':'');
function rawCityChunkRows(cx,cz,seed=0){
 const ox=cx*16,oz=cz*16,rows=new Map();
 const put=(x,h,z,id)=>{if(x>=ox&&x<ox+16&&z>=oz&&z<oz+16)rows.set([x,h,z].join(','),[x,CITY_GROUND+h,z,id]);};
 const box=(x1,x2,z1,z2,h1,h2,id)=>{for(let x=Math.max(x1,ox);x<=Math.min(x2,ox+15);x++)for(let z=Math.max(z1,oz);z<=Math.min(z2,oz+15);z++)for(let h=h1;h<=h2;h++)put(x,h,z,id);};
 const aged=(x,z,h,base=stone)=>{const v=hash(x+h*19,z-h*41,seed);return v<.09?cobble:v<.12?'moss_block':base;};
 function walls(x1,x2,z1,z2,h,base=stone,ruin=false){
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
   if(x!==x1&&x!==x2&&z!==z1&&z!==z2)continue;
   const end=ruin&&hash(x,z,seed+81)<.24?Math.max(2,h-2-Math.floor(hash(z,x,seed+22)*3)):h;
   for(let y=1;y<=end;y++){
    if(z===z2&&Math.abs(x-Math.round((x1+x2)/2))<=1&&y<=3)continue;
    const window=(z===z1||z===z2)?mod(x-x1,4)===2:mod(z-z1,4)===2;
    if(window&&y>=3&&y%4>=2&&y<end-1)continue;
    put(x,y,z,aged(x,z,y,base));
   }
  }
 }
 function floor(x1,x2,z1,z2,y,id){box(x1,x2,z1,z2,y,y,id);}
 // Fallen fragments cluster around the damaged facade and taper into small
 // rubble/grass at the edges. Never fill the central doors or street cells.
 function rubbleApron(x,z,w,d,wall,roofTile){
  const mid=x+Math.floor((w-1)/2);
  for(let a=x;a<x+w;a++)for(let b=z+d+1;b<=z+d+3;b++){
   if(Math.abs(a-mid)<=2||radialStreet(a,b)||arterialStreet(a,b))continue;
   if(Math.abs(mod(a-7+16,32)-16)<=4||Math.abs(mod(b+16,32)-16)<=4)continue;
   if(Math.abs(b-128)<=10)continue;
   const old=rows.get([a,1,b].join(','))?.[3],above=rows.get([a,2,b].join(','))?.[3];
   if(above||old&&!['short_grass','fern','dry_grass','brick_rubble','field_pebbles','dead_shrub'].includes(old))continue;
   const r=hash(a,b,seed+1951),edge=b-z-d;
   if(r<.12&&edge===1)put(a,1,b,slab(wall));
   else if(r<.24&&edge<3)put(a,1,b,step(r<.18?roofTile:'cracked_stone_brick',mod(a+b,4)));
   else if(r<.43-edge*.045)put(a,1,b,'brick_rubble');
   else if(r<.54-edge*.05){put(a,0,b,'moss_block');put(a,1,b,r<.47?'dry_grass':'dead_shrub');}
  }
 }
 function home(x,z,w=9,d=9,height=5,ruin=false){
  const x2=x+w-1,z2=z+d-1,palette=cityHousePalette(x,z,seed),wall=palette.wall,tiles=palette.roof;
  floor(x,x2,z,z2,0,cobble);walls(x,x2,z,z2,height,wall,ruin);
  for(let a of [x,x2])for(let b of [z,z2])box(a,a,b,b,1,height,stone);
  for(let y of [1,height]){box(x,x2,z,z,y,y,stone);box(x,x2,z2,z2,y,y,stone);}
  if(palette.timber){
   // Exposed structural beams and upper framing; the doorway is cleared
   // below after the decoration, so it remains usable.
   for(const a of [x,x2])for(const b of [z,z2])box(a,a,b,b,2,height,'dark_oak_log');
   for(const b of [z,z2]){
    for(let a=x+3;a<x2;a+=4)box(a,a,b,b,2,height,'dark_oak_log');
    box(x,x2,b,b,height,height,'dark_oak_log');
    if(height>5)box(x,x2,b,b,4,4,'dark_oak_log');
   }
   for(const a of [x,x2])box(a,a,z,z2,height,height,'dark_oak_log');
  }
  const door=Math.round((x+x2)/2);
  for(let y=1;y<=3;y++)for(let a=door-1;a<=door+1;a++)put(a,y,z2,null);
  for(let a=door-1;a<=door+1;a++)put(a,1,z2+1,step('stone',0));
  if(height>6){
   floor(x+1,x2-1,z+1,z2-1,4,'pine_planks');
   // Four usable rising steps, with clear headroom through the upper floor.
   for(let i=0;i<4;i++){put(x+1+i,i+1,z+1,step('pine_planks',1));if(i>=1)put(x+1+i,4,z+1,i===3?step('pine_planks',1):null);}
  }
  // Half-block eaves and true directional roof stairs, with missing rafters.
  for(let a=x-1;a<=x2+1;a++){
   const rise=Math.min(a-(x-1),x2+1-a);
   for(let b=z-1;b<=z2+1;b++){
    if(ruin&&!retainedRoofCell(a,b,x-1,x2+1,z-1,z2+1,seed+69))continue;
    if(a===Math.floor((x+x2)/2))put(a,height+1+rise,b,slab(tiles));
    else put(a,height+1+rise,b,step(tiles,a<(x+x2)/2?1:3));
   }
  }
  for(let a=x;a<=x2;a++)for(let y=height+1;y<height+1+Math.min(a-x,x2-a);y++){
   if(!ruin||retainedRoofCell(a,z,x-1,x2+1,z-1,z2+1,seed+69))put(a,y,z,wall);
    if(!ruin||retainedRoofCell(a,z2,x-1,x2+1,z-1,z2+1,seed+69))put(a,y,z2,wall);
  }
  // Continuous wall plates below the surviving sloped eaves.
  for(const a of [x,x2])for(let b=z;b<=z2;b++)if(!ruin||retainedRoofCell(a,b,x-1,x2+1,z-1,z2+1,seed+69)){
   put(a,height+1,b,palette.timber?'dark_oak_log':wall);
   if(ruin&&mod(b-z,3)===0)box(a,a,b,b,1,height,wall);
  }
  if(!ruin){box(x2-1,x2-1,z+2,z+2,height+1,height+5,cobble);put(x2-1,height+6,z+2,slab(stone));}
  else rubbleApron(x,z,w,d,wall,tiles);
 }
 function tower(x,z,r,h,damaged=false){
  for(let a=x-r;a<=x+r;a++)for(let b=z-r;b<=z+r;b++){
   if(Math.abs(a-x)===r||Math.abs(b-z)===r){
    if(Math.abs(a-x)===r&&Math.abs(b-z)===r)continue;
    const end=damaged&&b<=z&&hash(a,b,seed+5)<.38?h-3:h;
    for(let y=1;y<=end;y++){
     if((a===x||b===z)&&y>3&&y%5===3)continue;
     if(b===z+r&&a===x&&y<=3)continue;
     put(a,y,b,aged(a,b,y,cobble));
    }
    if(end===h){put(a,h+1,b,mod(a+b,2)===0?stone:slab(light));}
    if(end===h&&(a===x-r||a===x+r||b===z-r||b===z+r))put(a,Math.floor(h/2),b,light);
   }
  }
  // Open spiral stair follows the inner perimeter; floors only occupy the core.
  const lo=-r+1,hi=r-1,ring=[];
  for(let a=lo;a<hi;a++)ring.push([a,hi,1]);
  for(let b=hi;b>lo;b--)ring.push([hi,b,0]);
  for(let a=hi;a>lo;a--)ring.push([a,lo,3]);
  for(let b=lo;b<hi;b++)ring.push([lo,b,2]);
  // Start near the doorway on the south edge.
  const offset=ring.findIndex(([a,b])=>a===0&&b===hi);
  for(let y=1;y<h;y++){
   const [a,b,dir]=ring[mod(y-1+offset,ring.length)];
   put(x+a,y,z+b,step(stone,dir));
  }
  // Clear the top arrival slot rather than blocking the stair with a ceiling.
  floor(x+lo,x+hi,z+lo,z+hi,h,stone);
  const [endA,endB]=ring[mod(h-2+offset,ring.length)];
  put(x+endA,h,z+endB,null);
  for(let back=1;back<=2;back++){const [a,b]=ring[mod(h-2+offset-back,ring.length)];put(x+a,h,z+b,null);}
  if(!damaged&&h>=15){
   // Sloped slate spire on the castle's tall, intact watchtower.
   for(let i=0;i<r;i++){
    const R=r-i,Y=h+2+i;
    for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){
     if(Math.abs(a)!==R&&Math.abs(b)!==R)continue;
     const dir=Math.abs(a)>=Math.abs(b)?(a<0?1:3):(b<0?2:0);
     put(x+a,Y,z+b,step(roof,dir));
    }
   }
   put(x,h+2+r,z,slab(stone));
  }
 }
 function arch(x,z,width=7,height=7,base=light){
  const half=Math.floor(width/2);
  for(const s of [-1,1]){
   const a=x+s*half;
   box(a-1,a+1,z-1,z+1,1,1,cobble);
   box(a,a,z-1,z+1,2,height-2,base);
   box(a-1,a+1,z-1,z+1,height-1,height-1,base);
   for(let y=2;y<=height-2;y++)put(a+s,y,z,aged(a,z,y,stone));
   for(let b=z-1;b<=z+1;b++)put(a-s,height-2,b,step(base,s<0?3:1,true));
  }
  box(x-half,x+half,z-1,z+1,height,height,base);
  for(let a=x-half;a<=x+half;a++)put(a,height+1,z,slab(stone));
  box(x-1,x+1,z,z,height+1,height+1,stone);
 }
 function hall(x,z,w,d,h,broken=false){
  const x2=x+w-1,z2=z+d-1;
  floor(x,x2,z,z2,0,stone);walls(x,x2,z,z2,h,light,broken);
  for(let a=x;a<=x2;a+=3)for(let b of [z,z2]){
   box(a,a,b,b,1,h,light);put(a,h+1,b,slab(stone));
  }
  for(let a=x;a<=x2;a++)for(let b=z;b<=z2;b++){
   if(broken&&!retainedRoofCell(a,b,x,x2,z,z2,seed+16,.53))continue;
   if(a===x||a===x2||b===z||b===z2)put(a,h+1,b,slab(stone));
   else put(a,h+1,b,roof);
  }
  const mid=Math.floor((x+x2)/2);
  for(let y=1;y<=3;y++)for(let a=mid-1;a<=mid+1;a++)put(a,y,z2,null);
  for(let a=mid-2;a<=mid+2;a++)put(a,1,z2+1,step(light,0));
 }
 function garden(x,z,w,d){
  for(let a=x;a<x+w;a++)for(let b=z;b<z+d;b++){
   if(a===x||a===x+w-1||b===z||b===z+d-1){put(a,0,b,cobble);if(hash(a,b,seed)>.35)put(a,1,b,slab(stone));}
   else if(mod(a-x,4)===1)put(a,0,b,'tilled_soil');
   else if(mod(a-x,4)===2)put(a,0,b,'dirt');
   else if(hash(a,b,seed+7)<.25)put(a,1,b,'dry_grass');
  }
 }
 function factory(x,z){
  hall(x,z,13,11,5,true);
  for(let a=x+2;a<x+10;a+=3){box(a,a+1,z+2,z+3,1,2,cobble);put(a,1,z+4,cobble);put(a,2,z+4,'furnace');}
  for(let a=x+2;a<x+11;a+=4){box(a,a,z+1,z+1,4,9,stone);put(a,10,z+1,slab('basalt'));}
  put(x+4,1,z+8,'crafting_table');
  for(let a=x;a<x+12;a+=3)put(a,1,z+12,slab(cobble));
 }
 function lamp(x,z,echo=false){
  if(radialStreet(x,z)===2||arterialStreet(x,z)===2)return;
  put(x,0,z,stone);put(x,1,z,'cast_iron_plinth');
  put(x,2,z,'cast_iron_post');put(x,3,z,'cast_iron_post');put(x,4,z,'cast_iron_post');
  put(x,5,z,'cast_iron_crown');
 }
 function well(x,z,covered=true){
  // Raised stone cistern, full-block rim contains actual water sources.
  floor(x-2,x+2,z-2,z+2,0,stone);
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   const rim=Math.abs(a)===2||Math.abs(b)===2;
   put(x+a,1,z+b,rim?cobble:'water');
   if(rim)put(x+a,2,z+b,slab(light));
  }
  if(!covered)return;
  for(const a of [-2,2]){box(x+a,x+a,z,z,2,5,'oak_log');put(x+a,6,z,slab('oak_planks'));}
  box(x-2,x+2,z,z,5,5,'pine_planks');
  for(let a=-3;a<=3;a++)for(let b=-1;b<=1;b++){
   const rise=2-Math.abs(b);
   put(x+a,5+rise,z+b,b===0?slab(roof):step(roof,b<0?2:0));
  }
  put(x,4,z,'cast_iron_post');put(x,3,z,'cast_iron_post');
 }
 function market(x,z){
  floor(x,x+19,z,z+17,0,cobble);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
   const sx=x+2+a*11,sz=z+1+b*10;
   const torn=hash(sx,sz,seed+431)<.35;
   for(const i of [0,5])for(const j of [0,5])box(sx+i,sx+i,sz+j,sz+j,1,4,'oak_log');
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    if(torn&&!retainedRoofCell(sx+i,sz+j,sx,sx+5,sz,sz+5,seed+3,.36))continue;
    const fabric=i%2===0?'terra_cotta':'sandstone';put(sx+i,4+(i===2||i===3?1:0),sz+j,i===1?step(fabric,1):i===4?step(fabric,3):slab(fabric));
   }
   box(sx+1,sx+4,sz+1,sz+1,1,1,'pine_planks');
   put(sx+1,1,sz+4,'chest');put(sx+4,1,sz+4,'crafting_table');
  }
  lamp(x+9,z+8);lamp(x+9,z+16);
 }
 function townhouse(x,z,damaged=false){
  // Late-century terracotta row house with stone lintels, narrow glass bays,
  // steps to entrance and dark mansard roof.
  const w=9,d=12,h=8,x2=x+w-1,z2=z+d-1;
  const ratio=hash(x,z,seed+832),tiles=ratio<.33?'blackstone':ratio<.66?'terra_cotta':'slate',facade=ratio<.22?'shale':'terra_cotta';
  floor(x,x2,z,z2,0,stone);walls(x,x2,z,z2,h,facade,damaged);
  for(const a of [x,x2])for(const b of [z,z2])box(a,a,b,b,1,h,light);
  for(const y of [1,5,8]){box(x,x2,z,z,y,y,light);box(x,x2,z2,z2,y,y,light);}
  const front=z2;
  for(const a of [x+1,x2-1]){
   put(a,2,front+1,step(light,0));put(a,3,front+1,'cast_iron_post');put(a,4,front+1,slab(stone,true));
  }
  for(const a of [x+2,x+6])for(const y of [3,6]){
   put(a,y,front,'glass_pane_0');put(a,y+1,front,'glass_pane_0');
   put(a,y-1,front+1,slab(light));put(a,y+2,front+1,step(light,0,true));
   for(const u of [a-1,a+1])put(u,y,front,light);
  }
  for(let y=1;y<=3;y++)put(x+4,y,front,null);
  for(let a=x+3;a<=x+5;a++)put(a,1,front+1,step(stone,0));
  floor(x+1,x2-1,z+1,z2-1,4,'pine_planks');
  for(let i=0;i<4;i++){put(x+1+i,i+1,z+1,step('pine_planks',1));if(i>=1)put(x+1+i,4,z+1,i===3?step('pine_planks',1):null);}
  for(let a=x-1;a<=x2+1;a++)for(let b=z-1;b<=z2+1;b++){
   const edge=Math.min(a-(x-1),x2+1-a,b-(z-1),z2+1-b);
   if(damaged&&!retainedRoofCell(a,b,x-1,x2+1,z-1,z2+1,seed+700,.30))continue;
   put(a,h+1+Math.min(2,edge),b,edge>=2?tiles:step(tiles,Math.abs(a-(x+4))>Math.abs(b-(z+5))?(a<x+4?1:3):(b<z+5?2:0)));
  }
  if(!damaged||retainedRoofCell(x+4,z2-1,x-1,x2+1,z-1,z2+1,seed+700,.30)){put(x+4,10,z2-1,'glass_pane_0');put(x+4,11,z2-1,slab(light));}
 }
 function depot(x,z){
  // A derelict freight depot with raised loading platform and track-like rails.
  hall(x,z,16,11,7,true);
  for(let a=x+1;a<x+15;a+=4)for(let y=2;y<=4;y++)put(a,y,z+10,'glass_pane_0');
  for(let a=x+5;a<=x+9;a++)for(let y=1;y<=4;y++)put(a,y,z+10,null);
  floor(x,x+15,z+11,z+13,1,stone);
  for(let a=x;a<=x+15;a++){put(a,1,z+14,step(stone,0));if(a%2===0)put(a,0,z+17,'pine_planks');put(a,1,z+16,slab(dark));put(a,1,z+18,slab(dark));}
  for(let a=x+2;a<x+14;a+=4)put(a,2,z+12,'chest');
  lamp(x+18,z+13);
 }
 function chapel(x,z){
  // A tall Gothic nave with stepped gables, stained glass and shattered roof.
  home(x,z,11,15,8,true);
  for(let b=z+2;b<z+13;b+=4)for(const a of [x,x+10]){
   for(let y=3;y<=5;y++)put(a,y,b,y===4?'witchglass_rose':'glass_pane_1');
   put(a,6,b,step(light,0,true));
   box(a,a,b-1,b-1,1,7,cobble);
  }
  for(let a=x+3;a<=x+7;a++)for(let y=4;y<=7;y++)
   if(Math.abs(a-(x+5))+Math.abs(y-5)<=2)put(a,y,z+14,'witchglass_teal');
  for(let b=z+2;b<z+11;b+=3)for(const a of [x+2,x+7]){box(a,a+1,b,b,1,1,slab('pine_planks'));put(a,1,b-1,step('pine_planks',2));}
  floor(x+3,x+7,z+1,z+3,1,light);put(x+5,2,z+2,'cast_iron_crown');
  tower(x+15,z+5,3,16,false);
  put(x+15,21,z+5,light);put(x+15,22,z+5,light);put(x+15,23,z+5,slab(light));
 }
 function clocktower(x,z){
  tower(x,z,3,16,false);
  // Clock dial on the south-facing frontage, with a contrasting block hand.
  for(let a=-2;a<=2;a++)for(let y=10;y<=14;y++){
   if(Math.abs(a)===2&&Math.abs(y-12)===2)continue;
   put(x+a,y,z+4,Math.abs(a)===2||y===10||y===14?stone:light);
  }
  for(const [a,y] of [[0,12],[0,13],[1,12]])put(x+a,y,z+5,dark);
  put(x,9,z+4,slab(light));lamp(x+5,z+5);
 }
 function monument(x,z){
  floor(x-3,x+3,z-3,z+3,0,cobble);
  floor(x-2,x+2,z-2,z+2,1,stone);
  for(const a of [-2,2])for(const b of [-2,2]){put(x+a,2,z+b,slab(light));put(x+a,3,z+b,'cast_iron_crown');}
  box(x-1,x+1,z-1,z+1,2,2,light);
  box(x,x,z,z,3,6,dark);put(x,7,z,'witchglass_teal');put(x,8,z,slab(light));
 }
 function tree(x,z){
  // Blighted trees have a crooked silhouette, exposed branching limbs and
  // no leaves. Branches are ordinary thin fence pieces, not particles.
  if(hash(x,z,seed+415)<.57){
   box(x,x,z,z,1,4,'dark_oak_log');
   const side=hash(x,z,seed+416)<.5?-1:1;
   put(x,5,z,'dark_oak_fence');put(x,6,z,'dark_oak_fence');
   put(x+side,3,z,'dark_oak_log');put(x+2*side,3,z,'dark_oak_fence');
   put(x+2*side,4,z,'dark_oak_fence');put(x+2*side,5,z,'dark_oak_fence');
   put(x-side,4,z,'dark_oak_fence');put(x-side,5,z,'dark_oak_fence');
   put(x,3,z+side,'dark_oak_fence');put(x,4,z+side,'dark_oak_fence');
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(hash(x+dx,z+dz,seed+418)<.58){
    const a=x+dx,b=z+dz;
    if(!radialStreet(a,b)&&!arterialStreet(a,b)&&!rows.get([a,1,b].join(','))?.[3]){put(a,0,b,'dirt');put(a,1,b,'dead_shrub');}
   }
   return;
  }
  box(x,x,z,z,1,4,'oak_log');
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let y=3;y<=6;y++)
   if(Math.abs(a)+Math.abs(b)+Math.abs(y-4.5)<4.6&&hash(x+a,z+b,y+seed)>.12)put(x+a,y,z+b,'oak_leaves');
 }
 // Walkable lane uses flat, full-block paving. Never leaves a decoration
 // where a player should walk, and avoids changing upper floors.
 function lane(x1,x2,z1,z2,material=cobble){
  floor(x1,x2,z1,z2,0,material);
  box(x1,x2,z1,z2,1,2,null);
 }
 function terrace(x,z){
  // Two rows facing a common courtyard; their front doors and a central
  // passage meet the public street. Not four isolated houses.
  lane(x,x+22,z,z+22,light);
  townhouse(x+1,z+1,hash(x,z,seed+87)<.4);
  townhouse(x+13,z+1,hash(x,z,seed+88)<.4);
  home(x+1,z+16,8,6,4,true);
  home(x+14,z+16,8,6,5,true);
  // The path between both house rows and the transverse courtyard.
  lane(x+10,x+12,z,z+22,cobble);
  lane(x,x+22,z+13,z+15,cobble);
  lane(x+4,x+6,z+12,z+15,light);
  lane(x+16,x+18,z+12,z+15,light);
  // Recess the bench and tree into the courtyard ends, not the passage.
  for(const a of [x+1,x+21]){put(a,1,z+14,slab('pine_planks'));put(a,1,z+15,slab('pine_planks'));}
  lamp(x+1,z+13);lamp(x+21,z+13);
 }
 function foundry(x,z){
  lane(x,x+22,z,z+22,cobble);
  const x1=x+1,x2=x+15,z1=z+1,z2=z+13,h=7;
  walls(x1,x2,z1,z2,h,'terra_cotta',false);
  // Tall paired windows and external buttresses, stone base, brick top.
  for(let y of [1,6]){box(x1,x2,z1,z1,y,y,stone);box(x1,x2,z2,z2,y,y,stone);}
  for(let b=z1+2;b<z2;b+=3)for(const a of [x1,x2]){
   for(let y=3;y<=5;y++)put(a,y,b,'glass_pane_1');
   if(b<z2-1)box(a, a,b+1,b+1,1,6,light);
  }
  // Gabled workshop roof, uneven broken section on the north slope.
  for(let a=x1-1;a<=x2+1;a++)for(let b=z1-1;b<=z2+1;b++){
   const rise=Math.min(b-(z1-1),z2+1-b);
   if(b<z1+3&&a>x1+4&&a<x2-3)continue;
   put(a,h+1+rise,b,b===(z1+z2)/2?slab(roof):step(roof,b<(z1+z2)/2?2:0));
  }
  // Tall rectangular chimneys are masonry, not active fires.
  for(const b of [z+3,z+9]){
   box(x+17,x+19,b,b+2,1,11,'terra_cotta');
   box(x+16,x+20,b-1,b+3,11,11,stone);
   box(x+17,x+19,b,b+2,12,13,'terra_cotta');
   put(x+18,13,b+1,null);
  }
  // Real workshop furnaces and chests around an open center aisle.
  for(const a of [x+3,x+12])for(let b=z+3;b<=z+9;b+=3){
   put(a,1,b,'furnace');put(a,1,b+1,'stone');
  }
  put(x+3,1,z+11,'crafting_table');put(x+12,1,z+11,'chest');
  for(let a=x+6;a<=x+10;a++)for(let y=1;y<=4;y++)put(a,y,z2,null);
  lane(x+6,x+10,z+12,z+22,light);
  // Open cart yard, raised loading platform and covered coal bins.
  floor(x+1,x+5,z+16,z+20,1,stone);
  for(let a=x+1;a<=x+5;a++)put(a,1,z+21,step(light,0));
  put(x+2,2,z+18,'chest');put(x+4,2,z+18,'chest');
  hall(x+14,z+16,8,6,4,true);
  lamp(x+1,z+22);lamp(x+12,z+22);
 }
 function railYard(x,z){
  lane(x,x+22,z,z+22,cobble);
  depot(x+1,z+1);
  // Parallel, inactive tracks with sleepers. Platforms remain accessible
  // across both track ends, no simulated minecart promised.
  for(let a=x+1;a<=x+21;a++){
   if(a%2===0)floor(a,a,z+17,z+21,0,'pine_planks');
   for(const b of [z+17,z+19,z+21])put(a,1,b,slab(dark));
  }
  lane(x+20,x+22,z+14,z+22,light);
  home(x+18,z+1,5,9,4,true);
  lamp(x+3,z+22);
 }
 function farmstead(x,z){
  // Irrigated tilled rows, a water channel surrounded by full blocks
  // below and a continuous dry route into the storehouse and fields.
  lane(x,x+22,z,z+22,'dirt');
  home(x+1,z+1,10,8,5,true);
  hall(x+14,z+1,8,8,4,true);
  lane(x+11,x+13,z,z+22,cobble);
  lane(x,x+22,z+9,z+10,cobble);
  for(const left of [x+1,x+14]){
   const right=left+7;
   for(let a=left;a<=right;a++)for(let b=z+12;b<=z+21;b++){
    if(a===left||a===right||b===z+12||b===z+21){put(a,0,b,cobble);continue;}
    if(a===left+3){put(a,-1,b,stone);put(a,0,b,'water');}
    else{put(a,0,b,'tilled_soil');if(hash(a,b,seed+227)<.12)put(a,1,b,'berry_sprout');}
   }
   // Narrow crossing stays dry; the water remains at either side.
   put(left+3,0,z+17,cobble);
  }
  put(x+2,1,z+10,'chest');well(x+19,z+9,false);
  // Well's outer boundary stays clear of the main lane.
  lane(x+11,x+13,z+9,z+22,light);
 }
 function coveredMarket(x,z){
  lane(x,x+22,z,z+22,light);
  market(x+1,z+1);
  // An open arcaded entry and a central market aisle, never a solid wall.
  arch(x+11,z+20,9,6,light);
  lane(x+9,x+12,z+2,z+22,cobble);
  for(const a of [x+3,x+19])put(a,1,z+20,slab('pine_planks'));
 }
 function civicCourt(x,z){
  floor(x,x+22,z,z+22,0,light);
  for(let a=x+1;a<x+22;a++)for(let b=z+1;b<z+22;b++){
   if((a===x+11||b===z+11)||Math.abs(a-(x+11))<=2&&Math.abs(b-(z+11))<=2)put(a,0,b,cobble);
   else if(hash(Math.floor(a/2),Math.floor(b/2),seed+404)<.09)put(a,0,b,'moss_block');
  }
  well(x+11,z+11,false);
  for(const [a,b] of [[3,3],[19,3],[3,19],[19,19]]){
   tree(x+a,z+b);
   for(let i=-1;i<=1;i++)put(x+a+i,1,z+b+3,slab('pine_planks'));
  }
  for(const [a,b] of [[1,11],[21,11],[11,1],[11,21]])lamp(x+a,z+b);
 }
 // City streets and weathered gardens, no per-frame work.
 for(let x=ox;x<ox+16;x++)for(let z=oz;z<oz+16;z++){
  if(!inCity(x,z))continue;
  const centralRoad=radialStreet(x,z),arterial=arterialStreet(x,z);
  if(inRadialCore(x,z)||arterial){
   const style=centralRoad||arterial,r=hash(x,z,seed+6);
   if(style===3){put(x,0,z,'grass');if(r<.09)put(x,1,z,'dry_grass');}
   else if(style){put(x,0,z,style===1?'limestone':r<.12?'cracked_stone_brick':'stone_brick');put(x,1,z,null);}
   else if(r<.15)put(x,1,z,r<.06?'fern':'dry_grass');
   continue;
  }
  const a=mod(x-7+16,32)-16,b=mod(z+16,32)-16;
  const central=x>-34&&x<48&&z>-53&&z<19;
  const plaza=central&&z>-9&&z<10&&x>-18&&x<23;
  const road=Math.abs(a)<=2||Math.abs(b)<=2||plaza;
  const v=hash(x,z,seed);
  // Main carriageways, narrow connecting streets and a continuous stone
  // pedestrian verge. Material wear is correlated by patch, not salt-and-pepper.
  const majorX=mod(x-7+64,128)-64,majorZ=mod(z+64,128)-64;
  const avenue=Math.abs(majorX)<=3||Math.abs(majorZ)<=3;
  const sidewalk=!central&&!road&&!avenue&&(Math.abs(a)<=4||Math.abs(b)<=4);
  const px=Math.floor(x/5),pz=Math.floor(z/5),u=mod(x,5)/5,w=mod(z,5)/5;
  const weather=(hash(px,pz,seed+62)*(1-u)*(1-w)+hash(px+1,pz,seed+62)*u*(1-w)+
    hash(px,pz+1,seed+62)*(1-u)*w+hash(px+1,pz+1,seed+62)*u*w)*.83+v*.17;
  if(road||avenue){
   const fracture=weather>.72&&v<.7&&!plaza;
   put(x,0,z,fracture?'cracked_stone_brick':weather<.20?'moss_block':avenue?(v<.14?cobble:stone):(v<.85?cobble:stone));
   const shoulder=Math.min(Math.abs(a),Math.abs(b))>=2;
   if(!plaza&&shoulder&&weather<.23&&v<.26)put(x,1,z,v<.1?'dry_grass':'brick_rubble');
   else if(v<.012&&!(x>=4&&x<=11&&z>=-3&&z<=5))put(x,1,z,'field_pebbles');
  }
  else if(sidewalk){
   put(x,0,z,weather<.19?'moss_block':weather>.78?'cracked_stone_brick':light);
   if(weather<.22&&v<.38)put(x,1,z,v<.12?'fern':v<.23?'dry_grass':'brick_rubble');
  }
  else if(v<.14)put(x,1,z,v<.065?'short_grass':v<.10?'fern':'dry_grass');
 }
 // Lamps line both major and minor roads, with one post each side of a junction.
 for(let gx=Math.floor((ox-7)/32)-1;gx<=Math.floor((ox+15-7)/32)+1;gx++)for(let gz=Math.floor(oz/32)-1;gz<=Math.floor((oz+15)/32)+1;gz++){
  const x=7+gx*32,z=gz*32;
  if(!inCity(x,z)||inRadialCore(x,z)||arterialStreet(x,z)||x>-42&&x<56&&z>-76&&z<25)continue;
  const r=hash(gx,gz,seed+456);
  if(r>.12){lamp(x-3,z+8,r>.9);lamp(x+3,z-8,false);}
  if(r>.45){lamp(x+8,z+3,false);lamp(x-8,z-3,false);}
 }
 // Central royal district: the panorama uses precisely this same playable square.
 if(ox<56&&ox+15>-42&&oz<31&&oz+15>-76){
  // Near colonnade, ruined houses, distant gate and castle.
  home(-16,-18,9,10,5,true);home(17,-14,9,10,6,true);
  home(-27,-23,11,12,7,false);home(28,-24,11,12,7,true);
  arch(-5,-12,7,6);arch(-5,-19,7,6);
  tower(-13,-27,3,12,true);tower(14,-28,3,13,false);
  arch(5,-26,11,9);
  // The palace sits beyond a walkable courtyard, not inside the curtain wall.
  hall(-10,-62,23,18,12,true);
  tower(-14,-55,4,18,false);tower(16,-55,4,16,true);
  for(let a=-10;a<=13;a++)for(let b=-44;b<=-36;b++)
   if(a> -3&&a<10||hash(a,b,seed+17)<.5)put(a,0,b,aged(a,b,0,stone));
  // Royal hall roof and monumental facade. Clear the old flat roof only
  // within the hall then build a weathered pitched roof with proper gables.
  box(-10,12,-62,-45,13,13,null);
  for(let a=-11;a<=13;a++)for(let b=-63;b<=-44;b++){
   const rise=Math.min(b+63,-44-b);
   if(b<-58&&a>-5&&a<4)continue;
   put(a,13+rise,b,(b===-54||b===-53)?slab('blackstone'):step('slate',b<-53?2:0));
  }
  for(const a of [-10,12])for(let b=-62;b<=-45;b++)
   for(let h=13;h<13+Math.min(b+63,-44-b);h++)put(a,h,b,aged(a,b,h,light));
  // Front bays: stone buttresses, coloured tall windows, a deep arched
  // entrance. Keep all five entrance columns actually open through the wall.
  for(const a of [-8,-4,6,10]){
   box(a,a,-44,-44,1,10,cobble);put(a,11,-44,slab(light));
   for(let h=5;h<=9;h++)put(a+1,h,-45,h===7?'witchglass_rose':'glass_pane_0');
  }
  for(let a=-1;a<=3;a++)for(let h=1;h<=5;h++)put(a,h,-45,null);
  for(const a of [-2,4]){box(a,a,-45,-44,1,5,light);put(a,6,-44,step(light,a<0?3:1,true));}
  box(-2,4,-44,-44,7,7,light);
  for(let a=-2;a<=4;a++)put(a,8,-44,slab(stone));
  for(let a=-1;a<=3;a++)for(let h=9;h<=11;h++)if(Math.abs(a-1)+Math.abs(h-10)<=2)put(a,h,-45,'witchglass_teal');
  // Rear towers frame the hall and a connecting ruined wall, rather than
  // leaving the keep as a disconnected box against an empty skyline.
  tower(-14,-70,4,16,true);tower(16,-70,4,17,false);
  for(let a=-10;a<=12;a++)if(Math.abs(a-1)>2){
   box(a,a,-72,-72,1,5,aged(a,-72,3,cobble));put(a,6,-72,mod(a,3)?stone:slab(light));
  }
  // Paved courtyard with side gardens and unobstructed approach.
  lane(-3,10,-44,-36,light);
  lane(5,9,-39,-34,cobble);
  for(const a of [-15,19]){
   floor(a-3,a+3,-43,-38,0,cobble);
   for(let u=a-2;u<=a+2;u++)for(let b=-42;b<=-39;b++)put(u,0,b,'grass');
   tree(a,-41);put(a,1,-38,slab('pine_planks'));
  }
  // Great hall: columns, a raised throne dais, side chambers and two stair entries.
  for(let b=-58;b<=-48;b+=5)for(const a of [-6,8]){
   floor(a-1,a+1,b-1,b+1,1,light);box(a,a,b,b,2,10,light);put(a,11,b,slab(stone));
  }
  floor(-2,4,-60,-56,1,stone);
  for(let a=-2;a<=4;a++)put(a,1,-55,step(stone,0));
  box(-1,3,-60,-59,2,2,light);
  box(0,2,-60,-60,3,4,light);
  put(1,3,-59,step('terra_cotta',0));put(1,4,-60,slab(light));
  for(const a of [-8,10]){box(a,a,-61,-55,1,4,cobble);put(a,1,-57,null);put(a,2,-57,null);}
  // Processional stone mosaic, ornate seat, and broken heraldic panel.
  // The center path remains flat and navigable all the way to the dais.
  lane(-1,3,-54,-46,'terra_cotta');
  lane(-2,-2,-54,-46,dark);lane(4,4,-54,-46,dark);
  for(let b=-53;b<=-47;b+=3)put(1,0,b,light);
  for(let a=-1;a<=3;a++)put(a,1,-56,'blackstone');
  for(const a of [-1,3]){put(a,2,-59,step(dark,0));put(a,3,-60,slab(light));}
  box(0,2,-60,-60,3,5,'blackstone');
  put(1,4,-59,'terra_cotta');put(1,3,-59,step('terra_cotta',0));
  for(let a=-2;a<=4;a++)put(a,6,-60,slab(light));
  for(let a=-2;a<=4;a++)for(let h=7;h<=11;h++){
   const d=Math.abs(a-1)+Math.abs(h-9);
   if(d<=3)put(a,h,-62,d===3?light:d===0?'witchglass_teal':'terra_cotta');
  }
  // Smaller ruins behind the residence indicate fallen service wings.
  hall(-27,-61,10,14,5,true);hall(20,-61,12,14,6,true);
  // Broken castle curtain wall with merlons and a wide central opening.
  for(let a=-24;a<=26;a++)if(Math.abs(a-7)>5){
   box(a,a,-35,-35,1,6,aged(a,-35,2,cobble));
   put(a,7,-35,mod(a,3)!==0?stone:slab(light));
  }
  arch(7,-35,11,8);
  // A stepped plaza fountain (dry) and collapsed pillars, leaving the actor clear.
  for(let a=-1;a<=3;a++)for(let b=-7;b<=-3;b++)put(a,0,b,stone);
  for(let a=-1;a<=3;a++)for(let b=-7;b<=-3;b++){
   if(a===-1||a===3||b===-7||b===-3){put(a,1,b,slab(light));}
   else {put(a,-1,b,stone);put(a,0,b,'water');put(a,1,b,null);}
  }
  put(1,0,-5,stone);put(1,1,-5,cobble);put(1,2,-5,slab(light));
  for(let a=-10;a<=-8;a++)put(a,1,-3,step(cobble,1));tree(-19,-8);tree(23,-7);
  for(let y=3;y<6;y++)if(y%3!==1){put(-16,y,-17,'oak_leaves');put(17,y,-10,'oak_leaves');}
  garden(-24,3,12,12);
  // Civic landmarks around the royal square, outside the character's sightline.
  lamp(4,-8);lamp(12,-8);lamp(4,7);lamp(12,7);lamp(-9,-7,true);lamp(16,-5);
  well(-8,6,true);market(-11,11);chapel(29,0);
  clocktower(-35,-38);monument(-33,-9);
  townhouse(29,17,true);townhouse(-37,-5,false);
  for(const [x,z] of [[-3,-32],[17,-32],[1,-41],[11,-41]])lamp(x,z,true);
 }
 function ruinedPavement(x,z,inside=false){
  const patch=hash(Math.floor(x/3),Math.floor(z/3),seed+192),grain=hash(x,z,seed+193),v=patch*.85+grain*.15;
  return v<.35?'cracked_stone_brick':v<.59?'stone_brick':v<.75?'cobble':v<.86?'gravel':inside?'moss_block':'dirt';
 }
 function ruinShell(x,z,w,d,h,facade='brick_block'){
  const x2=x+w-1,z2=z+d-1,mid=Math.floor((x+x2)/2),collapse=hash(x,z,seed+827)<.5?1:-1;
  for(let a=x;a<=x2;a++)for(let b=z;b<=z2;b++){const id=ruinedPavement(a,b,true);put(a,0,b,id);if(id==='moss_block'&&Math.abs(a-mid)>1&&hash(a,b,seed+83)<.4)put(a,1,b,'fern');}
  // Retain a coherent high end, leave the opposite end visibly collapsed.
  for(let a=x;a<=x2;a++)for(let b=z;b<=z2;b++){
   if(a!==x&&a!==x2&&b!==z&&b!==z2)continue;
   const along=collapse>0?a-x:x2-a,damaged=along>=(w-1)*.44;
   const yMax=damaged?Math.max(1,Math.round(h*(1-along/w))+(hash(a,b,seed+158)>.62?1:-1)):h-(hash(a,b,seed+52)<.18?1:0);
   for(let y=1;y<=yMax;y++){
    if(b===z2&&Math.abs(a-mid)<=1&&y<=3)continue;
    const window=(b===z||b===z2)?mod(a-x,4)===2:mod(b-z,4)===2;
    if(window&&y>=3&&y<=4&&yMax>4){
     if(y===3&&hash(a,b,seed+97)>.52)put(a,y,b,'glass_pane_0');
     continue;
    }
    put(a,y,b,hash(a+y,b,seed+19)<.18?'cracked_stone_brick':facade);
   }
   // Fragmented cornice and stone buttresses.
   if(yMax>=h-1&&mod(a+b,3)!==0)put(a,yMax+1,b,slab('stone_brick'));
  }
  const stable=collapse>0?x:x2,side=collapse>0?1:-1;
  for(const b of [z,z2]){box(stable,stable,b,b,1,h,'stone_brick');put(stable,h+1,b,slab('stone_brick'));}
  // Two short roof bays stay supported by full end wall and posts; the rest
  // has fallen into the rooms instead of hanging as disconnected roof tiles.
  const inner=stable+side*2;
  for(const b of [z+1,z2-1]){box(inner,inner,b,b,1,h,'dark_oak_log');put(inner,h+1,b,slab('dark_oak_planks'));}
  for(let b=z;b<=z2;b++){
   box(stable,stable,b,b,h,h,'dark_oak_log');box(inner,inner,b,b,h,h,'dark_oak_log');
   if(mod(b-z,3)===0)box(Math.min(stable,inner),Math.max(stable,inner),b,b,h,h,'dark_oak_log');
   for(let a=stable;Math.abs(a-stable)<=2;a+=side)if(a===stable||mod(b-z,4)!==3)put(a,h+1,b,step('slate',side>0?1:3));
  }
  // Debris remains at the broken end only; a 3-wide entrance and center aisle
  // stay clear. Low rubble and grass are actual world blocks / ground cover.
  const damagedEnd=collapse>0?x2-1:x+1;
  for(let b=z+1;b<z2;b++){
   const r=hash(damagedEnd,b,seed+178);
   if(Math.abs(damagedEnd-mid)>1&&r<.62){
    put(damagedEnd,1,b,r<.26?slab('brick_block'):r<.38?step('cracked_stone_brick',mod(b,4)):'brick_rubble');
    if(r<.13)put(damagedEnd-side,1,b,'brick_rubble');
   }
   if(r>.78&&b%2===0)put(stable+side,1,b,'fern');
  }
  for(let a=mid-1;a<=mid+1;a++)for(let b=z+1;b<=z2+1;b++)for(let y=1;y<=2;y++)put(a,y,b,null);
  for(let a=mid-1;a<=mid+1;a++)put(a,0,z2+1,'cracked_stone_brick');
 }
 function ruinedCourt(x,z,workshop=false){
  // Surviving streets border a failed block, with a clear pedestrian loop.
  lane(x,x+22,z,z+22,'cracked_stone_brick');
  for(let a=x;a<=x+22;a++)for(let b=z;b<=z+22;b++){
   const id=ruinedPavement(a,b);put(a,0,b,id);
   if(id==='dirt'&&Math.abs(a-x-11)>3&&hash(a,b,seed+120)<.38)put(a,1,b,'dry_grass');
  }
  if(workshop){
   ruinShell(x+2,z+2,19,12,7,'brick_block');
   const a=x+3,b=z+4;
   box(a,a+2,b,b+2,1,9,'brick_block');box(a+1,a+1,b+1,b+1,2,10,null);
   for(const u of [a,a+2])put(u,10,b,slab('stone_brick'));
   put(x+17,1,z+11,'furnace');put(x+18,1,z+11,'stonecutter');
  }else{
   ruinShell(x+1,z+2,9,12,8,'brick_block');ruinShell(x+13,z+2,9,12,6,'limestone');
  }
  // Low rubble heaps on either side of an intact central lane to public road.
  for(const [a,b] of [[x+3,z+17],[x+17,z+17],[x+19,z+5]]){
   put(a,1,b,slab('cracked_stone_brick'));put(a+1,1,b,step('brick_block',1));put(a,1,b+1,'brick_rubble');put(a+1,1,b+1,'brick_rubble');
   put(a+2,1,b+1,'dry_grass');put(a-1,1,b,'dead_shrub');
   if(a<x+19){put(a,1,b+2,slab('brick_block'));put(a+1,1,b+2,'brick_rubble');put(a+2,1,b+2,'fern');put(a+1,0,b+3,'moss_block');put(a+1,1,b+3,'dry_grass');}
  }
  lane(x+9,x+13,z+15,z+22,'cracked_stone_brick');
  for(let a=x+1;a<=x+21;a+=4){if(Math.abs(a-x-11)>3){put(a,0,z+21,'moss_block');put(a,1,z+21,'dry_grass');}}
  tree(x+2,z+20);put(x+20,1,z+20,'stone_brick_wall');put(x+19,1,z+20,'iron_bars');
 }
 function canalLot(x,z,plan){
  const north=z<128,depth=north?105:139;
  floor(x,x+22,z,z+22,0,'grass');
  lane(x,x+22,north?118:137,north?120:138,'stone_brick');
  // Keep a connected cross-axis between public road, garden and waterside.
  lane(x+9,x+13,north?101:137,north?120:157,'cobble');
  if(plan==='canal-warehouse'){
   const a=x+2,b=depth;
   const width=19,length=10;
   floor(a,a+width-1,b,b+length-1,0,'stone_brick');
   walls(a,a+width-1,b,b+length-1,6,'brick_block',true);
   for(let k=a;k<a+width;k+=4)for(const c of [b,b+length-1]){
    box(k,k,c,c,1,6,'stone_brick');put(k,7,c,slab('stone_brick'));
   }
   for(let k=a-1;k<=a+width;k++)for(let c=b-1;c<=b+length;c++){
    const rise=Math.min(c-b+1,b+length-c);
    if(c<b+3&&k>a+5&&k<a+11)continue;
    put(k,7+rise,c,step('slate',c<b+5?2:0));
   }
   const front=north?b+length-1:b;
   for(let k=x+9;k<=x+13;k++)for(let h=1;h<=4;h++)put(k,h,front,null);
   for(const k of [a+2,a+width-3]){for(let h=3;h<=5;h++)put(k,h,front,'stained_pane_silver_0');put(k,1,b+5,'chest');}
   for(const k of [a+4,a+width-5])put(k,1,b+4,'stonecutter');
  }else{
   // A public riverside garden with an avenue, seating and damaged iron railings.
   for(const a of [x+2,x+19])for(const c of [depth+1,depth+8]){
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)put(a+dx,0,c+dz,'moss_block');
    tree(a,c);
   }
   lane(x+2,x+20,depth+4,depth+6,'limestone');
   for(const a of [x+4,x+15]){
    for(let k=a;k<a+4;k++){put(k,1,depth+2,slab('dark_oak_planks'));put(k,1,depth+1,'dark_oak_fence');}
    put(a,1,depth+9,'stone_brick_wall');put(a+1,1,depth+9,'iron_bars');put(a+2,1,depth+9,'iron_bars');put(a+3,1,depth+9,'stone_brick_wall');
   }
   if(hash(x,z,seed+8)>.5)well(x+5,depth+5,false);
  }
 }
 function canal(){
  const {minX,maxX,z:mid,halfWidth:w}=CITY_CANAL;
  if(ox>maxX||ox+15<minX||oz>mid+10||oz+15<mid-10)return;
  // The water occupies ordinary source cells, over a continuous masonry bed.
  // Side and end retaining walls contain the water even across chunk seams.
  for(let a=Math.max(minX,ox);a<=Math.min(maxX,ox+15);a++)for(let b=mid-w-3;b<=mid+w+3;b++){
   const end=a===minX||a===maxX,edge=Math.abs(b-mid)===w+1;
   if(Math.abs(b-mid)<=w&&!end){
    put(a,-4,b,'stone_brick');put(a,-3,b,'water');put(a,-2,b,'water');
    for(let h=-1;h<=5;h++)put(a,h,b,null);
   }else if(edge||end&&Math.abs(b-mid)<=w){
    for(let h=-4;h<=0;h++)put(a,h,b,aged(a,b,h,'stone_brick'));
    for(let h=1;h<=5;h++)put(a,h,b,null);
   }else{
    put(a,0,b,Math.abs(b-mid)===w+2?'cut_sandstone':'stone_brick');
    for(let h=1;h<=5;h++)put(a,h,b,null);
   }
  }
  // Quay parapets have openings at all bridge entrances and dock stairs.
  for(let a=Math.max(minX,ox);a<=Math.min(maxX,ox+15);a++){
   const nearest=7+32*Math.round((a-7)/32),dx=a-nearest;
   const dock=Math.abs(mod(a-7+16,32)-16)>=13;
   for(const b of [mid-w-1,mid+w+1]){
    if(Math.abs(dx)<=4||dock||a===minX||a===maxX)continue;
    put(a,1,b,mod(a,8)===0?'stone_brick_wall':'iron_bars');
    if(mod(a-3,16)===0)lamp(a,b+(b<mid?-2:2));
   }
   // Short timber piers give fishermen and storage yards direct water access.
   if(dock){
    for(const side of [-1,1]){
     const bank=mid+side*(w+1);
     put(a,0,bank,step('dark_oak_planks',side<0?0:2));
     put(a,-1,bank-side,'dark_oak_planks');
     put(a,-1,bank-2*side,'dark_oak_planks');
     if(mod(a,4)===0){put(a,-3,bank-2*side,'dark_oak_log');put(a,-2,bank-2*side,'dark_oak_log');}
    }
   }
  }
  for(const center of cityBridgeCenters){
   if(center+5<ox||center-5>ox+15)continue;
   // Two half-step approaches lead to a raised five-block-wide masonry deck.
   // Real arch underside uses upper stairs and stone abutments at each bank.
   for(let a=center-3;a<=center+3;a++)for(let b=mid-7;b<=mid+7;b++){
    if(b===mid-7||b===mid+7){put(a,1,b,step('stone_brick',b<mid?2:0));continue;}
    put(a,1,b,'stone_brick');for(let h=2;h<=4;h++)put(a,h,b,null);
    if(Math.abs(a-center)===3&&Math.abs(b-mid)<=4){
     put(a,2,b,mod(b,4)===0?'stone_brick_wall':'iron_bars');
     if(Math.abs(b-mid)>=3)put(a,0,b,step('stone_brick',b<mid?0:2,true));
     else put(a,0,b,slab('stone_brick',true));
    }
    if(Math.abs(b-mid)===5){put(a,0,b,'stone_brick');put(a,-1,b,'stone_brick');}
   }
   // Side access on both promenades joins the bridge without a jump.
   for(const side of [-1,1])for(const b of [mid-6,mid+6]){
    put(center+side*4,1,b,step('stone_brick',side<0?1:3));put(center+side*4,2,b,null);
   }
   // Broken decorative piers, never a light source.
   for(const side of [-1,1])for(const b of [mid-5,mid+5]){
    put(center+3*side,2,b,'cast_iron_plinth');put(center+3*side,3,b,'cast_iron_post');put(center+3*side,4,b,'cast_iron_crown');
   }
  }
 }
 // Neighboring tiles create districts across a 1024-by-1024 city. Each lot's
 // layout depends only on its coordinates + seed, and never on chunk order.
 for(let tx=Math.floor((ox-7)/32)-1;tx<=Math.floor((ox+15-7)/32)+1;tx++)for(let tz=Math.floor(oz/32)-1;tz<=Math.floor((oz+15)/32)+1;tz++){
  const x=7+tx*32+5,z=tz*32+5;
  if(!inCity(x,z)||x>-48&&x<57&&z>-84&&z<26)continue;
  if(x-2>ox+15||x+25<ox||z-2>oz+15||z+25<oz)continue;
  const zone=cityZone(x+8,z+8),r=hash(tx,tz,seed+31);
  const plan=cityLotPlan(tx,tz,seed);
  if(plan==='radial-core')continue;
  if(plan==='arterial-frontage'){
   const parcel=arterialParcel(x,z,seed);
   if(parcel)home(parcel.x,parcel.z,parcel.w,parcel.d,parcel.h,hash(x,z,seed+82)<.28);
   continue;
  }
  if(plan==='wall-garden'){garden(x+2,z+2,19,19);tree(x+4,z+4);tree(x+18,z+18);continue;}
  if(plan==='ruined-court'||plan==='ruined-workshop'){ruinedCourt(x,z,plan==='ruined-workshop');continue;}
  if(plan==='canal-park'||plan==='canal-warehouse'){canalLot(x,z,plan);continue;}
  if(plan==='terrace'){terrace(x,z);continue;}
  if(plan==='foundry'){foundry(x,z);continue;}
  if(plan==='rail-yard'){railYard(x,z);continue;}
  if(plan==='farmstead'){farmstead(x,z);continue;}
  if(plan==='covered-market'){coveredMarket(x,z);continue;}
  if(zone==='farming'){
   if(r<.4){garden(x,z,20,14);home(x+2,z+17,10,6,4,true);tree(x+19,z+18);}else if(r<.75){garden(x,z,12,20);garden(x+14,z+3,8,12);home(x+14,z+17,8,6,4,false);}else{hall(x,z,11,8,4,true);garden(x+1,z+10,20,12);tree(x+17,z+5);}
  }else if(zone==='production'){
   if(r<.55){factory(x,z);home(x+15,z+1,8,9,4,true);hall(x+2,z+14,17,8,5,true);}else if(r<.8){hall(x,z,19,11,7,true);for(let a=x+3;a<x+16;a+=4){box(a,a+1,z+2,z+3,1,3,'terra_cotta');put(a,4,z+2,slab(stone));put(a,1,z+4,'furnace');}home(x+2,z+14,16,8,5,false);}else{depot(x,z);home(x+17,z+1,6,10,5,true);}
  }else{
   if(r<.045){civicCourt(x,z);}
   else if(r<.105){chapel(x+1,z+1);monument(x+10,z+20);}
   else if(r<.15){market(x+1,z+2);well(x+20,z+21,false);}
   else if(r<.20){clocktower(x+7,z+7);hall(x+13,z+1,9,10,5,true);garden(x+1,z+14,20,8);}
   else if(r<.26){hall(x+2,z+1,18,13,7,true);tower(x+20,z+18,3,11,true);}
   else if(r<.37){tower(x+6,z+6,4,10+Math.floor(r*20),true);garden(x+13,z+2,9,16);}
   else if(r<.58){townhouse(x,z,r<.48);townhouse(x+12,z+1,r>.52);home(x+4,z+15,13,7,4,true);}
   else{home(x,z,10,9,4+Math.floor(r*5),r<.65);home(x+13,z+1,9,10,5,r>.77);home(x+3,z+13,12,9,6,true);}
   tree(x+20,z+20);
  }
 }
 function radialCore(){
  const C=CITY_CORE;
  if(ox>C.maxX||ox+15<C.minX||oz>C.maxZ||oz+15<C.minZ)return;
  for(const lot of radialParcels(seed)){
   const {x,z,w,d,h,ruin,kind}=lot;
   if(x-2>ox+15||x+w+2<ox||z-2>oz+15||z+d+2<oz)continue;
   // Paved yards follow each accepted irregular footprint, so the open
   // wedges look like a civic neighborhood rather than grass between boxes.
   for(let a=x-1;a<=x+w;a++)for(let b=z-1;b<=z+d+1;b++)if(!radialStreet(a,b))put(a,0,b,'cobble');
   if(kind==='hall')hall(x,z,w,d,h,ruin);else home(x,z,w,d,h,ruin);
   const mid=x+Math.floor((w-1)/2);
   // Short forecourt on the safe reserved frontage. The rest is open public
   // pedestrian space, rather than rectangular isolated fenced lots.
   lane(mid-1,mid+1,z+d,z+d+1,'cobble');
  }
  // The roundabout is a real circular carriageway with a civic island and
  // existing-style landmark. Keep the ring entirely free of obstacles.
  for(let a=C.x-8;a<=C.x+8;a++)for(let b=C.z-8;b<=C.z+8;b++){
   const r=Math.hypot(a-C.x,b-C.z);
   if(r<=7)put(a,0,b,r>5.3?'stone_brick':'grass');
   if(r>6&&r<7.5)put(a,1,b,slab('limestone'));
  }
  // Large weathered fountain/obelisk forms the visual anchor and remains
  // visible from all eight avenues. The shallow basin contains real water.
  for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
   const r=Math.hypot(dx,dz),a=C.x+dx,b=C.z+dz;
   if(r>5.2)continue;
   put(a,-1,b,'stone_brick');put(a,0,b,r<4.3&&r>2.8?'water':'limestone');
   if(r>=4.3)put(a,1,b,slab('stone_brick'));
  }
  box(C.x-2,C.x+2,C.z-2,C.z+2,1,1,'stone_brick');
  box(C.x-1,C.x+1,C.z-1,C.z+1,2,3,'limestone');
  for(let y=4;y<=10;y++)put(C.x,y,C.z,y%3===0?'chiseled_stone_brick':'limestone');
  box(C.x-1,C.x+1,C.z-1,C.z+1,11,11,'stone_brick');
  put(C.x,12,C.z,'chiseled_stone_brick');put(C.x,13,C.z,slab('limestone'));
  for(const [dx,dz] of [[-4,-4],[4,-4],[-4,4],[4,4]]){
   put(C.x+dx,0,C.z+dz,'grass');put(C.x+dx,1,C.z+dz,'dead_shrub');
  }
  // Deliberately place posts on broad sidewalk at the outer edge of plaza,
  // never on the circular road.
  for(const [dx,dz] of [[-18,-4],[18,4],[-4,18],[4,-18]]){
   const a=C.x+dx,b=C.z+dz;if(radialStreet(a,b)===1)lamp(a,b);
  }
 }
 function perimeterWalls(){
  const R=CITY_WALL_RADIUS,sideMaterial=(u,v,y)=>hash(u+v*9,y,seed+1923)<.16?'cracked_stone_brick':hash(u,y+v,seed+1044)<.07?'mossy_stone_brick':'stone_brick';
  // For each side, local U follows its road direction, V points inward.
  for(const side of CITY_WALL_SIDES){
   const [wx,wz]=cityWallPoint(side,0,0),horizontal=side==='north'||side==='south';
   const perpendicular=horizontal?wz:wx,lo=horizontal?oz:ox;
   if(perpendicular<lo-12||perpendicular>lo+27)continue;
   const u0=horizontal?ox-7:oz,u1=u0+15;
   if(u1<-R-6||u0>R+6)continue;
   const set=(u,v,h,id)=>{const [a,b]=cityWallPoint(side,u,v);put(a,h,b,id);};
   const rect=(a,b,c,d,y1,y2,id)=>{for(let u=Math.max(a,u0);u<=Math.min(b,u1);u++)for(let v=c;v<=d;v++)for(let h=y1;h<=y2;h++)set(u,v,h,id);};
   // Stair heading in local positive/negative U or V, mapped to world axis.
   function dir(du,dv){const a=cityWallPoint(side,0,0),b=cityWallPoint(side,du,dv),dx=b[0]-a[0],dz=b[1]-a[1];return dz<0?0:dx>0?1:dz>0?2:3;}
   for(let u=Math.max(-R,u0);u<=Math.min(R,u1);u++){
    const center=64*Math.round(u/64),dist=Math.abs(u-center);
    const breach=Math.abs(mod(u+32,64)-32)>=29; // alternate old-road openings
    const isGate=cityGateCenters.includes(center)&&dist<=4;
    if(isGate||breach)continue;
    const broken=hash(Math.floor(u/11),CITY_WALL_SIDES.indexOf(side),seed+551)<.22;
    const end=broken?3+Math.floor(hash(Math.floor(u/3),CITY_WALL_SIDES.indexOf(side),seed+553)*2):5;
    for(let v=-2;v<=2;v++){
     set(u,v,0,'cobble');
     for(let h=1;h<=end;h++)set(u,v,h,sideMaterial(u,v,h));
     if(Math.abs(v)===2&&end===5){set(u,v,6,mod(u,3)===0?'stone_brick':slab('stone_brick'));if(mod(u,3)===0)set(u,v,7,slab('limestone'));}
    }
    if(broken&&mod(u,3)===0){set(u,3,1,'brick_rubble');set(u,4,1,'dry_grass');}
   }
   // Every 64 blocks an extant arch; halfway between is a ruined breach
   // preserving the original 32-block road grid and access for farmers.
   for(const center of cityGateCenters){
    const grand=isGrandCityGate(center),span=grand?12:7;
    if(center+span<u0||center-span>u1)continue;
    // Unobstructed threshold and approach, including formerly random cover.
    rect(center-4,center+4,-8,8,0,0,'stone_brick');
    rect(center-3,center+3,-8,8,1,5,null);
    for(const v of [-2,-1,0,1,2]){
     for(const a of [center-4,center+4])for(let h=1;h<=7;h++)set(a,v,h,sideMaterial(a,v,h));
     for(let a=center-3;a<=center+3;a++){
      set(a,v,6,'stone_brick');
      set(a,v,7,mod(a-center,2)===0?'stone_brick':slab('stone_brick'));
     }
     // Upper arch corners are above walking headroom.
     set(center-3,v,5,step('limestone',dir(1,0),true));
     set(center+3,v,5,step('limestone',dir(-1,0),true));
    }
    for(const v of [-3,3])for(let a=center-5;a<=center+5;a++){
     set(a,v,6,'limestone');set(a,v,7,slab('limestone'));
    }
    if(!grand){
     for(const a of [center-5,center+5]){
      rect(a,a,-3,3,1,5,'stone_brick');set(a,0,8,slab('stone_brick'));
     }
     continue;
    }
    // Grand entrance: two watch towers, with a walkable vaulted carriageway
    // between them, stained panes and fractured crenellations.
    for(const sign of [-1,1]){
     const t=center+sign*7,damaged=(side==='east'||side==='south')&&sign===1;
     rect(t-3,t+3,-4,4,0,0,'stone_brick');
     rect(t-2,t+2,-3,3,1,13,null);rect(t,t,4,4,1,3,null);
     for(let a=Math.max(t-3,u0);a<=Math.min(t+3,u1);a++)for(let v=-4;v<=4;v++){
      if(a!==t-3&&a!==t+3&&Math.abs(v)!==4)continue;
      const yEnd=damaged&&v<0&&mod(a-t,3)===0?10:13;
      for(let h=1;h<=yEnd;h++){
       if(v===4&&a===t&&h<=3)continue;
       if((v===-4||v===4)&&a===t&&(h===5||h===9)){set(a,v,h,'stained_pane_blue_'+(horizontal?0:1));continue;}
       set(a,v,h,h===1||h===6||h===12?'limestone':sideMaterial(a,v,h));
      }
      if(yEnd===13)set(a,v,14,mod(a+v,3)===0?'stone_brick':slab('stone_brick'));
     }
     // Interior floors, ladder well and real wall-mounted ladder. The ground
     // doorway opens to the inner courtyard; vertical access reaches the roof.
     for(const h of [5,10,13]){rect(t-2,t+2,-3,3,h,h,'dark_oak_planks');rect(t-2,t-2,-1,0,h,h,null);}
     for(let h=1;h<=13;h++)set(t-2,0,h,'ladder_'+dir(-1,0));
     for(let v=-4;v<=4;v++)set(t-3,v,0,'stone_brick');
     if(!damaged){for(let a=t-3;a<=t+3;a++)for(let v=-4;v<=4;v++){
      if(Math.abs(a-t)===3||Math.abs(v)===4)set(a,v,13,'stone_brick');
     }}
     // Stone plinths mark the outside approach, deliberately not lamps.
     for(const v of [-7,7]){
      set(t,v,0,'stone_brick');set(t,v,1,'cast_iron_plinth');set(t,v,2,'cast_iron_post');set(t,v,3,'cast_iron_crown');
     }
    }
    rect(center-3,center+3,-2,2,8,8,'stone_brick');
    for(let a=center-3;a<=center+3;a++){set(a,-2,9,mod(a,2)?slab('stone_brick'):'stone_brick');set(a,2,9,mod(a,2)?slab('stone_brick'):'stone_brick');}
    // An ornamental crest, not a glowing rune. Large gate remains open.
    for(const v of [-3,3])for(let du=-1;du<=1;du++)set(center+du,v,8,du===0?'chiseled_stone_brick':'limestone');
   }
   // Re-open broken intermediate roads (including vegetation from lots).
   for(let center=-416;center<=416;center+=64){
    if(center+3<u0||center-3>u1)continue;
    rect(center-2,center+2,-5,5,0,0,'cracked_stone_brick');
    rect(center-2,center+2,-5,5,1,4,null);
    for(const sign of [-1,1]){rect(center+sign*3,center+sign*3,-2,2,1,2,'cracked_stone_brick');set(center+sign*3,0,3,slab('stone_brick'));}
   }
  }
  // Four corner bastions (existing tower helper provides real floors, openings
  // and stair access). Do not generate them for distant unrelated chunks.
  for(const x of [7-R,7+R])for(const z of [-R,R]){
   if(x+6<ox||x-6>ox+15||z+6<oz||z-6>oz+15)continue;
   box(x-5,x+5,z-5,z+5,1,5,null);
   tower(x,z,5,16,true);
  }
 }
 radialCore();
 // Preserve diagonal public road surfaces after agricultural verge generation.
 // Road-aware building parcels already avoid these cells entirely.
 for(let a=ox;a<ox+16;a++)for(let b=oz;b<oz+16;b++)if(inCity(a,b)&&arterialStreet(a,b)===2){
  put(a,0,b,'stone_brick');for(let h=1;h<=7;h++)put(a,h,b,null);
 }
 canal();
 perimeterWalls();
 return [...rows.values()];
}

// Remove small detached masonry fragments left aloft after intersecting generation
// passes (for example an arterial road cutting a ruined wall). Neighbor
// chunks are consulted only for an otherwise isolated border cell, so
// chunk load order cannot remove an attached stair or eave.
const masonryFragment=id=>id&&/^(?:stone|cobble|limestone|sandstone|slate|shale|granite|basalt|blackstone|terra_cotta|brick_block|stone_brick|mossy_stone_brick|chiseled_stone_brick|cracked_stone_brick)(?:$|_)/.test(id);
export function cityChunkRows(cx,cz,seed=0){
 const rows=rawCityChunkRows(cx,cz,seed),maps=new Map();
 const index=rs=>new Map(rs.filter(r=>r[3]).map(r=>[r.slice(0,3).join(','),r[3]]));
 const local=index(rows);maps.set(cx+','+cz,local);
 const read=(x,y,z)=>{
  const a=Math.floor(x/16),b=Math.floor(z/16),key=a+','+b;
  if(!maps.has(key))maps.set(key,index(rawCityChunkRows(a,b,seed)));
  return maps.get(key).get([x,y,z].join(','));
 };
 const kept=new Set(),removed=new Set();
 // Only investigate exposed small components; connected architecture
 // normally reaches a larger body or the ground within a few cells.
 const neighbors=[];
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)if(dx||dy||dz)neighbors.push([dx,dy,dz]);
 const check=(start,cross)=>{
  const queue=[start],seen=new Set([start.join(',')]);let border=false;
  for(let n=0;n<queue.length;n++){
   const [x,y,z]=queue[n],key=queue[n].join(',');
   if(y<=CITY_GROUND+3||kept.has(key)||queue.length>12)return {seen,supported:true,border};
   for(const [dx,dy,dz] of neighbors){
    const a=x+dx,h=y+dy,b=z+dz,k=[a,h,b].join(',');
    if(seen.has(k))continue;
    const outside=Math.floor(a/16)!==cx||Math.floor(b/16)!==cz;
    if(outside&&!cross){border=true;continue;}
    if((outside?read(a,h,b):local.get(k))){seen.add(k);queue.push([a,h,b]);}
   }
  }
  return {seen,supported:false,border};
 };
 for(const [x,y,z,id] of rows){
  if(y<CITY_GROUND+4||!masonryFragment(id))continue;
  const key=[x,y,z].join(',');if(kept.has(key)||removed.has(key))continue;
  // A dozen immediate neighbors already exceed our tiny-fragment limit.
  let count=0;for(const [dx,dy,dz] of neighbors)if(local.has([x+dx,y+dy,z+dz].join(','))&&++count>=12)break;
  if(count>=12){kept.add(key);continue;}
  let result=check([x,y,z],false);
  if(!result.supported&&result.border)result=check([x,y,z],true);
  for(const k of result.seen)(result.supported?kept:removed).add(k);
 }
 return rows.map(r=>removed.has(r.slice(0,3).join(','))?[r[0],r[1],r[2],null]:r);
}

// Bounded cache of true generated roof/road heights for the minimap and distant
// world LOD. Air cuts and non-solid ground cover do not create fake columns.
const surfaceCache=new Map();
const cover=new Set(['short_grass','dry_grass','fern','field_pebbles','brick_rubble','dead_shrub']);
export function citySurfaceAt(x,z,seed){
 x=Math.floor(x);z=Math.floor(z);
 if(!inCity(x,z))return null;
 const cx=Math.floor(x/16),cz=Math.floor(z/16),key=[seed,cx,cz].join(',');
 let cells=surfaceCache.get(key);
 if(!cells){
  const rs=cityChunkRows(cx,cz,seed),columns=Array.from({length:256},()=>new Map());
  for(const [a,y,b,id] of rs)columns[(b-cz*16)*16+a-cx*16].set(y,id);
  const height=(y,id)=>y+(id==='water'?.878:id.endsWith('_slab')?.5:1);
  const material=id=>id.replace(/_(?:stairs|slab)(?:_.*)?$/,'');
  cells=columns.map(col=>{
   let base=CITY_GROUND;while(col.has(base)&&!col.get(base))base--;
   const id=col.has(base)?col.get(base):base===CITY_GROUND?'grass':'dirt';
   let top={id,y:height(base,id)};
   for(const [y,m] of col)if(m&&!cover.has(m)&&height(y,m)>top.y)top={id:m,y:height(y,m)};
   if(top.id==='water'){
    let bed=Math.floor(top.y);while(col.get(bed)==='water')bed--;
    top.groundY=bed+1;top.depth=Math.max(0,top.y-top.groundY);
   }
   top.id=material(top.id);
   top.baseY=base+1;top.baseId=material(id);
   // Cache actual material runs above ground. Do not paint a whole facade
   // with the block sampled from its roof. Air/door/window openings survive.
   const bands=[],counts=new Map();
   for(const [y,m] of [...col].sort((a,b)=>a[0]-b[0])){
    if(!m||cover.has(m)||y<=base||m==='water')continue;
    const materialId=material(m),h=height(y,m),last=bands.at(-1);
    if(last&&last[1]===y&&last[2]===materialId)last[1]=h;else bands.push([y,h,materialId]);
    if(y<top.y-1&&!/glass|door|lamp|iron_bars|leaves/.test(materialId))counts.set(materialId,(counts.get(materialId)??0)+h-y);
   }
   top.bands=bands;top.wallId=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]??null;
   return top;
  });
  // Interior roof columns may be hollow. A nearby real facade gives coarse
  // LOD a stable material rather than borrowing the roof colour.
  for(let i=0;i<256;i++){const c=cells[i];if(c.wallId||!c.bands.length)continue;
    for(let radius=1;radius<=3&&!c.wallId;radius++)for(let dz=-radius;dz<=radius&&!c.wallId;dz++)for(let dx=-radius;dx<=radius&&!c.wallId;dx++){
     if(Math.abs(dx)+Math.abs(dz)!==radius)continue;const a=(i&15)+dx,b=(i>>4)+dz;
     if(a>=0&&a<16&&b>=0&&b<16)c.wallId=cells[b*16+a].wallId;
    }
  }
  if(surfaceCache.size>=192)surfaceCache.delete(surfaceCache.keys().next().value);
  surfaceCache.set(key,cells);
 }
 return cells[(z-cz*16)*16+x-cx*16];
}
