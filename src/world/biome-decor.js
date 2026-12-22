// Original small 16px silhouettes for biome landmarks and plant patches.
const decor={
  wildflower:['Wildflowers',.42,'#525f3d','#829457','#eed7a7','#d77091'],
  short_grass:['Meadow Grass',.38,'#4c6541','#789752','#a4ba68','#c9c978'],
  dry_grass:['Dry Grass',.42,'#6d653d','#9a864a','#bca558','#d6bf77'],
  sunflower:['Sunflower',.79,'#596d3c','#719149','#c79b3e','#f2c554'],
  fern:['Fern',.61,'#365949','#527f62','#75a271','#95b076'],
  bamboo:['Bamboo',.96,'#4f6f48','#789854','#a0b45c','#c4c878'],
  cactus:['Cactus',.94,'#436546','#6b8852','#8ea663','#c3c87a'],
  autumn_shrub:['Autumn Shrub',.60,'#704b50','#a35555','#c4705f','#e29973'],
  pink_petals:['Pink Petals',.19,'#646750','#8c8867','#d886ac','#f4bcd4'],
  pale_moss:['Pale Moss Sprigs',.48,'#555d64','#76867f','#a5ada1','#c5cabe'],
  reeds:['Reeds',.65,'#516749','#7a8e58','#b7aa66','#d3b97d'],
  amber_blossom:['Amber Blossoms',.48,'#435639','#74924e','#cf8637','#f3cb67'],
  blue_bells:['Blue Starbells',.56,'#3e6256','#5b8c72','#6578b2','#9ab9ea'],
  creampetals:['Cream Petals',.35,'#4f6748','#8ba471','#e5b66b','#fff1c8'],
  tall_tuft:['Windgrass',.63,'#394e43','#608859','#94ad66','#c5c278'],
  frost_tuft:['Frost Tuft',.31,'#667e8a','#9bacb4','#c1cbcd','#e6dbbb'],
  wetland_rush:['Copper Rush',.71,'#475c47','#687f54','#ad8057','#dbad74'],
  shelf_mushroom:['Lilac Shelf Mushrooms',.34,'#504260','#78546c','#ad7795','#e9acc6'],
  brick_rubble:['Brick Rubble',.17,'#553d35','#815849','#aa7f66','#c79c7d','brick_rubble_surface'],
  field_pebbles:['Field Pebbles',.17,'#3f4750','#616869','#929994','#bbc1ad','field_pebble_surface'],
  ochre_pebbles:['Ochre Pebbles',.17,'#6f4837','#9e674b','#ca9370','#e6bb94','ochre_pebble_surface'],
  frost_pebbles:['Frost Pebbles',.17,'#485e72','#63778b','#8fa3ad','#cedbe0','frost_pebble_surface'],
  dead_shrub:['Dead Shrub',.47,'#685344','#947256','#b89165','#e0bf85'],
};
export const BIOME_DECOR=Object.freeze(Object.fromEntries(Object.entries(decor).map(([id,[name,plant,,,,,rock]])=>
 [id,Object.freeze({id,name,plant,rock,placeable:true,cutout:true,textures:{all:id}})])));
// Tall column plants are intentional obstacles/builds, not replaceable ground cover.
export const isReplaceableCover=id=>id!=='bamboo'&&id!=='cactus'&&Object.hasOwn(BIOME_DECOR,id);
export const PEBBLE_SURFACES=['field_pebble_surface','ochre_pebble_surface','frost_pebble_surface','brick_rubble_surface'];
const pebbleColors=[['#626962','#7b8478','#a1a892'],['#896442','#ad8057','#ca9d6f'],['#6f8790','#91aab2','#b5c6c7'],['#57463e','#90644e','#b58e71']];
export function pebbleBoxes(x,z){
 const spin=(Math.imul(x,73856093)^Math.imul(z,19349663))>>>0;
 const wide=6+(spin>>>5&1);
 const boxes=[[3,0,4,3+wide,2,10],[11,0,9,13,1,12]].map(b=>b.map(n=>n/16));
 return boxes.map(([x0,y0,z0,x1,y1,z1])=>{
   if(spin&1)[x0,z0,x1,z1]=[z0,x0,z1,x1];
   if(spin&2)[x0,x1]=[1-x1,1-x0];
   return [x0,y0,z0,x1,y1,z1];
 });
}
const TAU=2*Math.PI;
function pebbleHash(x,y,z,part){
 let h=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca77)^Math.imul(z,0xc2b2ae3d)^Math.imul(part+1,0x27d4eb2d);
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
 return (h^(h>>>16))>>>0;
}
// Same geometry for the mesher, outline and ray test. Angle depends on
// the world cell and the individual pebble, not chunk load order or time.
export function pebbleParts(x,y,z){
 return pebbleBoxes(x,z).map((bounds,i)=>{
   const angle=pebbleHash(x,y,z,i)*TAU/0x100000000;
   return {bounds,angle,c:Math.cos(angle),s:Math.sin(angle),
     cx:(bounds[0]+bounds[3])/2,cz:(bounds[2]+bounds[5])/2};
 });
}
export function rotatePebbleXZ({cx,cz,c,s},x,z,inverse=false){
 const dx=x-cx,dz=z-cz,k=inverse?-s:s;
 return [cx+dx*c-dz*k,cz+dx*k+dz*c];
}
// Use the same 16 texels per block as full-size terrain. A 7/16-wide
// stone face samples seven texels, not the full sixteen of a rock tile.
export function pebbleFaceUV([u0,v0,u1,v1],corners,bounds){
 const extent=axis=>bounds[axis+3]-bounds[axis];
 const span=(a,b)=>Math.abs(a[0]-b[0])*extent(0)+Math.abs(a[1]-b[1])*extent(1)+Math.abs(a[2]-b[2])*extent(2);
 const wide=span(corners[0],corners[1]),high=span(corners[0],corners[3]);
 const u=u0+Math.floor((1-wide)*8)/16*(u1-u0),v=v0+Math.floor((1-high)*8)/16*(v1-v0);
 return [u,v,u+wide*(u1-u0),v+high*(v1-v0)];
}
export function pebbleItemMesh(id){
 const surface=BIOME_DECOR[id]?.rock;if(!surface)return null;
 return {scale:1.10,centerY:.04,pixelDensity:true,boxes:pebbleParts(0,0,0).map(part=>({...part,tile:{all:surface}}))};
}
export function drawBiomeDecor(name,ctx){
 const surface=PEBBLE_SURFACES.indexOf(name);
 if(surface!==-1){
   const [shade,base,lit]=pebbleColors[surface];
   ctx.fillStyle=base;ctx.fillRect(0,0,16,16);
   ctx.fillStyle=shade;ctx.fillRect(8,8,4,3);ctx.fillRect(10,7,2,1);
   ctx.fillStyle=lit;ctx.fillRect(5,5,3,2);ctx.fillRect(5,7,1,1);
   return true;
 }
 const spec=decor[name];if(!spec)return false;
 ctx.clearRect(0,0,16,16);
 const [,,a,b,c,d]=spec;
 const pixel=(x,y,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,1,1);};
 const stem=(x,target,offset=0)=>{for(let y=15;y>=target;y--){
   const k=x+Math.round((15-y)*offset/Math.max(1,15-target));
   pixel(k,y,y%4?a:b);if(y%5===0&&y>target+1){pixel(k-1,y-1,b);pixel(k+1,y-1,c);}
 }};
 if(BIOME_DECOR[name].rock){
   const row=(y,x,n,color)=>{for(let i=0;i<n;i++)pixel(x+i,y,color);};
   row(7,4,5,c);row(8,3,7,d);row(9,2,9,c);row(10,2,9,b);row(11,3,7,a);
   row(10,12,2,c);row(11,11,4,b);row(12,12,3,a);
 }else if(name==='shelf_mushroom'){
   for(const [x,y,w] of [[5,6,3],[11,9,2]]){
     for(let j=y+1;j<16;j++)pixel(x,j,j%3?a:b);
     for(let k=-w;k<=w;k++){pixel(x+k,y,c);if(Math.abs(k)<w)pixel(x+k,y-1,d);pixel(x+k,y+1,b);}
   }
 }else if(name==='blue_bells'){
   stem(7,2,1);stem(11,8,1);
   for(const [x,y] of [[7,3],[5,6],[10,5],[12,9],[6,10]]){
     pixel(x,y,c);pixel(x-1,y+1,c);pixel(x,y+1,d);pixel(x+1,y+1,d);pixel(x+1,y+2,c);
   }
 }else if(name==='creampetals'||name==='amber_blossom'){
   for(const [x,y] of [[4,8],[10,4],[12,10]]){
     stem(x,y);pixel(x-1,y,d);pixel(x+1,y,d);pixel(x,y-1,d);pixel(x,y+1,d);pixel(x,y,c);
     if(name==='amber_blossom'){pixel(x-1,y-1,c);pixel(x+1,y-1,c);}
   }
 }else if(name==='short_grass'||name==='dry_grass'||name==='tall_tuft'||name==='frost_tuft'){
   for(const [x,tip,lean] of [[4,5,-3],[6,3,-2],[8,1,-1],[9,6,2],[10,4,4],[11,9,3]]){
     for(let j=15;j>=tip;j--){
       const k=x+Math.round(lean*((15-j)/(15-tip))**1.3);
       pixel(k,j,j===tip?d:j<tip+4?c:j<13?b:a);
       if(j>tip+4&&j<15)pixel(k+(lean>0?-1:1),j,a);
     }
   }
 }else if(name==='wetland_rush'){
   stem(5,4,-1);stem(10,2,1);stem(8,8,1);
   for(const [x,y] of [[4,4],[11,2],[9,8]])for(let j=0;j<4;j++){
     pixel(x,y+j,j<2?d:c);if(j<3)pixel(x+1,y+j,c);
   }
 }else if(name==='cactus'){
   for(let x=5;x<=10;x++)for(let y=2;y<=15;y++)if(y>3||x>5&&x<10)pixel(x,y,(x+y)%5===0?c:x%2?a:b);
   for(const [x,y] of [[4,7],[3,6],[3,5],[11,10],[12,9],[12,8]])pixel(x,y,b);
 }else if(name==='bamboo'||name==='reeds'){
   stem(5,1);stem(10,4);for(const [x,y] of [[4,3],[8,6],[9,8],[11,9],[3,11],[12,12]])pixel(x,y,c);
 }else if(name==='sunflower'){
   stem(7,7,1);for(let y=1;y<8;y++)for(let x=4;x<13;x++)if((x-8)**2+(y-4)**2<17)pixel(x,y,(x-8)**2+(y-4)**2<4?c:d);
 }else if(name==='wildflower'||name==='pink_petals'||name==='autumn_shrub'){
   for(const [x,y,k] of [[4,6,0],[8,3,1],[11,8,0],[6,10,1],[12,11,1]]){
     stem(x,y);pixel(x,y,k?d:c);pixel(x-1,y+1,k?c:d);pixel(x+1,y+1,k?d:c);
   }
 }else{
   stem(5,6,-2);stem(8,3,-1);stem(9,5,2);stem(11,8,2);
 }
 return true;
}
