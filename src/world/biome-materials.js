// Original Wildgrid 16px patterns; no release artwork is used.
const data={
 water:['Water','fluid','waves',['#315d78','#3b758b','#50949d','#71b3ae','#add6c9']],
 gravel:['Gravel','ground','grains',['#615365','#786f80','#8b8191','#9c92a0','#c2b3b5']],
 mud:['Mud','ground','bands',['#43465d','#56586e','#696d7d','#788586','#9ba299']],
 podzol:['Podzol','ground','litter',['#4d465d','#70515e','#8c5b61','#aa7466','#c99075']],
 mycelium:['Mycelium','ground','threads',['#704e79','#8e6594','#a883ab','#ba97b9','#e3bdd0']],
 calcite:['Calcite','rock','bands',['#9693a1','#b8b4bf','#d4cdd3','#e2d9d7','#f0e8de']],
 moss_block:['Moss','ground','litter',['#3f5c60','#4f7270','#719282','#87a18a','#acc098']],
 sulfur:['Sulfur','rock','crystals',['#847951','#ab975d','#c9ae65','#dfc47d','#f4dfa4']],
 cinnabar:['Cinnabar','rock','bands',['#6c413f','#904d53','#ab5d5b','#bf746a','#e09380']],
 sculk:['Sculk','rock','stars',['#192a42','#223955','#28536a','#377c8a','#64d0c3']],
 dripstone_block:['Dripstone','rock','ridges',['#705460','#8b655f','#a37568','#ba8972','#d0a289']],
 birch_log:['Birch Log','wood','birch',['#4e485c','#a69b98','#c9beb4','#ded1bc','#e9dcbe']],
 birch_leaves:['Birch Leaves','foliage','leaves',['#435f58','#6f8864','#91aa6f','#adc584','#d7dba4']],
 cherry_log:['Cherry Log','wood','ridges',['#53364f','#764764','#965779','#b67583','#d08d90']],
 cherry_leaves:['Cherry Leaves','foliage','leaves',['#763e69','#a75783','#cc7f9d','#df9bad','#f3c6c0']],
 pale_oak_log:['Pale Oak Log','wood','ridges',['#53616d','#737f86','#929c9d','#a9afa5','#c8cdc3']],
 pale_oak_leaves:['Pale Oak Leaves','foliage','leaves',['#536668','#708484','#859b99','#9bafaa','#c6cbba']],
 acacia_log:['Acacia Log','wood','ridges',['#4d425a','#6c5869','#8c6871','#ae7a6f','#d49574']],
 acacia_leaves:['Acacia Leaves','foliage','leaves',['#5b6855','#798061','#969970','#acb275','#ced091']],
 jungle_log:['Jungle Log','wood','ridges',['#3f4854','#56665f','#777a62','#979179','#b7a98c']],
 jungle_leaves:['Jungle Leaves','foliage','leaves',['#204d56','#327068','#468c71','#60a77b','#8abc8a']],
 dark_oak_log:['Dark Oak Log','wood','ridges',['#3e3046','#523946','#674754','#855956','#a37066']],
 dark_oak_leaves:['Dark Oak Leaves','foliage','leaves',['#233645','#304e58','#3f6664','#50776a','#6e987c']],
 mangrove_log:['Mangrove Log','wood','ridges',['#523b4b','#754653','#985962','#b57772','#d69587']],
 mangrove_leaves:['Mangrove Leaves','foliage','leaves',['#375253','#4f6d5c','#69836b','#829777','#aec190']],
 mushroom_stem:['Mushroom Stalk','wood','ridges',['#857384','#a292a0','#c1a9ae','#dec4be','#f0d8c9']],
 mushroom_cap:['Mushroom Cap','ground','stars',['#793854','#a2546b','#bd707c','#d98d8a','#f4c5ae']],
};
export const BIOME_MATERIALS=Object.freeze(Object.fromEntries(Object.entries(data).map(([id,[name,material,,palette]])=>[id,
 Object.freeze({id,name,material,color:palette[2],icon:id,texture:id,cutout:material==='foliage',fluid:material==='fluid'}),
])));
export const BIOME_MATERIAL_NAMES=Object.freeze(Object.keys(data));
const mod=(n,b=16)=>((n%b)+b)%b;
const seed=name=>Array.from(name).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261);
function h(x,y,s){let t=Math.imul(mod(x)+1,0x85ebca6b)^Math.imul(mod(y)+1,0x9e3779b1)^s;t=Math.imul(t^(t>>>16),0x7feb352d);return(t^(t>>>15))>>>0;}
const points=[[3,2],[9,0],[14,3],[7,5],[1,7],[12,8],[5,10],[9,13],[15,12],[2,15]];
export function biomeMaterialPixels(name){
 const block=data[name];if(!block)return null;
 const mode=block[2],palette=block[3],s=seed(name),a=new Array(256);
 const put=(x,y,i)=>{a[mod(y)*16+mod(x)]=i===null?null:palette[i];};
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const n=h(x,y,s),wave=Math.round(Math.sin(x*Math.PI/8)*2);
  let i;
  if(mode==='waves')i=[1,1,2,2,2,3,3,2][mod(y-wave-(n%11===0?1:0),8)];
  else if(mode==='grains')i=[0,1,1,2,2,2,3,3,4][n%9];
  else if(mode==='bands')i=[0,1,2,2,2,3,4,3][mod(y+wave+(n%9===0?1:0),8)];
  else if(mode==='ridges')i=[0,1,2,3,2,1,2,4][mod(x+Math.round(Math.sin(y*Math.PI/8)),8)];
  else if(mode==='birch')i=n%21===0?1:[2,3,3,4][n&3];
  else if(mode==='crystals')i=[0,1,2,2,3,2,1,3][mod(x+2*y+((y>>2)&1),8)];
  else if(mode==='threads')i=(x+y)%7===0||mod(x-y,13)===2?3:[1,2,2,3][n&3];
  else if(mode==='litter')i=[0,1,1,2,2,3,3,4][h(x>>1,y>>1,s)%8];
  else if(mode==='stars')i=[0,0,1,1,1,2,2,3][n&7];
  else if(mode==='leaves')i=n%11===0?null:[0,1,1,2,2,3,3,4][h(x>>1,y>>1,s)&7];
  put(x,y,i);
 }
 for(const [j,[x,y]] of points.entries()){
  if(mode==='birch'){put(x,y,0);put(x+1,y,0);put(x+2,y,1);}
  if(mode==='threads'||mode==='stars'){put(x,y,4);put(x+1,y,3);put(x,y-1,3);}
  if(mode==='crystals'){put(x,y,4);put(x+1,y+1,4);put(x+2,y+2,3);}
  if(mode==='grains'){put(x,y,j%2?4:0);put(x+1,y,2);put(x,y-1,3);}
  if(mode==='waves'&&j%2===0){put(x,y,4);put(x+1,y,3);}
  if(mode==='leaves'){put(x,y,null);put(x+1,y,null);}
 }
 return a;
}
export function drawBiomeMaterialTile(name,context,ox=0,oy=0){
 const pixels=biomeMaterialPixels(name);if(!pixels)return false;
 context.clearRect(ox,oy,16,16);
 for(let i=0;i<256;i++)if(pixels[i]){context.fillStyle=pixels[i];context.fillRect(ox+i%16,oy+(i>>4),1,1);}
 return true;
}

