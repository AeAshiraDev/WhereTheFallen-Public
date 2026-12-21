// Wildgrid material set, all 16x16 artwork authored procedurally here.
// Original woodland colors, carved stone, oiled timber and woven canvas.
const tables={
 grass_block_top:['turf','#4b6238','#6b8943','#819b4b','#a7af61'],
 dirt:['earth','#584133','#795740','#8e674a','#ac8260'],
 sand:['sand','#b69e79','#d4bd91','#e1cc9e','#f2dfba'],
 red_sand:['sand','#99523a','#b87048','#c98354','#dea271'],
 gravel:['gravel','#514d49','#777573','#95938b','#b0aa9a'],
 mud:['earth','#393b39','#56584a','#696958','#868171'],
 podzol:['litter','#44382b','#6c5237','#89623d','#b78956'],
 mycelium:['litter','#4e4354','#78627e','#967b95','#bca2b1'],
 moss_block:['litter','#344a34','#4e693d','#688147','#8a9b5f'],
 tilled_soil:['furrow','#41302a','#5b3f30','#75503a','#956748'],
 stone:['stone','#535a57','#727972','#838a80','#a0a495'],
 deep_rock:['layer','#262c33','#414952','#535e67','#707580'],
 cobblestone:['cobble','#4e534e','#727872','#878e82','#a6ac99'],
 coal_ore:['ore','#525752','#707872','#848a80','#a0a495'],
 iron_ore:['ore','#545956','#727b76','#848d84','#a3a89a'],
 sandstone:['layer','#9d805c','#c2a778','#d6be8d','#e7d2a2'],
 sandstone_cut:['stone','#b19a73','#c8b085','#dbc596','#e7d2ad'],
 terra_cotta:['layer','#834638','#a66048','#bf795d','#d79775'],
 shale:['layer','#4d4e5b','#675e73','#807489','#a0929c'],
 slate:['layer','#344a52','#4b6670','#5b7b82','#84a19e'],
 granite:['gravel','#7e5d55','#9f7768','#b78a79','#d0a492'],
 limestone:['stone','#818272','#a3a189','#bfbba0','#d6d0b4'],
 reef_coral_pink:['gravel','#4a2531','#964960','#cc7182','#f5a890'],
 reef_coral_teal:['gravel','#1f4649','#317c77','#57b6a2','#a4e2bf'],
 vent_chimney:['layer','#1d2228','#343640','#69504a','#e88a45'],
 lava:['layer','#f35015','#f97c14','#ffae27','#ffe069'],
 obsidian:['stone','#130e20','#231832','#372447','#58406b'],
 blackstone:['stone','#181c21','#282a31','#38383e','#52515a'],
 magma_block:['layer','#3b2929','#512c25','#9f3820','#ef8422'],
 basalt:['layer','#2b2f36','#424a53','#565f66','#707982'],
 basalt_cut:['stone','#303740','#4a515b','#5e6970','#85908e'],
 calcite:['stone','#9a9c9d','#bfc2bb','#d9d9cc','#eee9d9'],
 snow_block:['sand','#b0c4cf','#cbdce1','#e0e9e6','#faf4e4'],
 packed_ice:['ice','#497990','#77a7bb','#9bc4cd','#d2e7db'],
 cinnabar:['layer','#66383f','#965349','#b96c59','#da927a'],
 sulfur:['ore','#625e48','#89815a','#a79a66','#d1b96d'],
 sculk:['litter','#152e36','#234754','#2f6470','#54ada4'],
 dripstone_block:['layer','#644c42','#88674f','#a68162','#c7a47a'],
 oak_log:['bark','#403327','#624933','#866241','#b08659'],
 poplar_log:['bark','#504836','#786950','#a68c61','#cdb487'],
 pine_log:['bark','#302f29','#514237','#716052','#98775f'],
 birch_log:['birch','#5e5650','#c5baaa','#dbd1bd','#efe5d0'],
 cherry_log:['bark','#493442','#684354','#885569','#b57a83'],
 pale_oak_log:['bark','#3f4a47','#65746e','#849084','#aeb9a4'],
 acacia_log:['bark','#453d3b','#625450','#867062','#bf8c64'],
 jungle_log:['bark','#3a3b2d','#616246','#7b7851','#9e9864'],
 dark_oak_log:['bark','#302623','#493329','#644735','#926447'],
 mangrove_log:['bark','#4b3434','#745044','#935d4a','#b78163'],
 mushroom_stem:['bark','#716577','#a39199','#c7b4b1','#e1c7bd'],
 mushroom_cap:['litter','#6c3a40','#a95e57','#c77766','#efb49b'],
 oak_log_top:['rings','#51402e','#8b6844','#b68750','#dda96c'],
 poplar_log_top:['rings','#6a5740','#ab8e61','#ccad77','#e8ca93'],
 pine_log_top:['rings','#48362f','#765540','#a27553','#c18e66'],
 oak_planks:['plank','#6e4c30','#9f7246','#bc8e59','#d4a972'],
 poplar_planks:['plank','#8d7251','#be9f6d','#d4b787','#ebd1a0'],
 pine_planks:['plank','#4b3e32','#765c44','#947453','#b28d67'],
 oak_leaves:['leaf','#304b34','#4e6c3d','#6a8648','#92a35f'],
 red_poplar_leaves:['leaf','#6f3438','#9c473e','#c5644a','#dd8d64'],
 orange_poplar_leaves:['leaf','#7c492d','#ae6539','#cb8246','#e1aa65'],
 yellow_poplar_leaves:['leaf','#73602e','#9b823c','#c4a54d','#e0c269'],
 pine_leaves:['leaf','#26433b','#3a6052','#517b63','#739675'],
 birch_leaves:['leaf','#3f5237','#607747','#86a05b','#b2bc72'],
 cherry_leaves:['leaf','#694459','#975f7b','#bf8296','#e2afb2'],
 pale_oak_leaves:['leaf','#434f4b','#63786f','#81958a','#b4bda8'],
 acacia_leaves:['leaf','#465136','#687347','#899156','#abaa65'],
 jungle_leaves:['leaf','#24503f','#376e4e','#4c895e','#79a46b'],
 dark_oak_leaves:['leaf','#243d32','#38563e','#4f704a','#75905e'],
 mangrove_leaves:['leaf','#2b4c3e','#476b4f','#63845d','#92a470'],
};
const pattern={
 wildflower:'flowers',short_grass:'grass',dry_grass:'grass',sunflower:'sun',
 fern:'fern',bamboo:'bamboo',cactus:'cactus',autumn_shrub:'flowers',pink_petals:'flowers',
 pale_moss:'grass',reeds:'rush',dead_shrub:'grass',amber_blossom:'flowers',blue_bells:'bells',
 creampetals:'flowers',tall_tuft:'grass',frost_tuft:'grass',wetland_rush:'rush',
 shelf_mushroom:'mushroom',field_pebbles:'pebbles',ochre_pebbles:'pebbles',frost_pebbles:'pebbles',
 berry_sprout:'berry',berry_bush:'berry',berry_ripe:'berry',torch:'torch'
};
const foliage={
 wildflower:['#3d5430','#779052','#efc775','#f1a9ae'],amber_blossom:['#415831','#79904d','#b87535','#eeb96a'],
 blue_bells:['#365955','#64836a','#626da8','#a5b1dc'],creampetals:['#475b35','#809350','#cca66c','#f4e7b9'],
 autumn_shrub:['#58362e','#8d5038','#b97146','#dda169'],pink_petals:['#55603b','#818b52','#c58599','#efd1c6'],
 short_grass:['#354d2c','#638043','#8c9d53','#b6b56a'],tall_tuft:['#34492f','#58774a','#809754','#aab56a'],
 dry_grass:['#655439','#987b4b','#bfa165','#dfc389'],frost_tuft:['#536975','#80959c','#adbec0','#e0e7d7'],
 pale_moss:['#46534d','#708379','#9cac97','#ced1ad'],dead_shrub:['#514235','#896d4e','#af8a60','#c5a171'],
 fern:['#2f5040','#4a7554','#78a06f','#abbc7a'],sunflower:['#425b34','#77904d','#ad7635','#f3c55f'],
 bamboo:['#465b38','#738c49','#a6ab62','#cfbc75'],cactus:['#365646','#5a7c55','#84a66c','#c7c484'],
 reeds:['#435639','#718251','#9b9b60','#c4ae73'],wetland_rush:['#405846','#667b53','#a1764e','#d3a368'],
 berry_sprout:['#3c5335','#648044','#8f9e52','#c1b76e'],berry_bush:['#344f34','#587d46','#829a59','#aeb568'],
 berry_ripe:['#344936','#587446','#b34e50','#ee8a76'],
 shelf_mushroom:['#563e52','#815c70','#b7828e','#eac3b2'],
 field_pebbles:['#44504a','#677368','#9aa18d','#bec2aa'],ochre_pebbles:['#65472f','#987150','#c69a6c','#ead0a2'],frost_pebbles:['#4b6874','#65868e','#a1b9bd','#dfebe0'],
};
export const logEndNames=Object.keys(tables).filter(name=>name.endsWith('_log')&&!tables[name+'_top']).map(id=>id+'_top');
for(const name of logEndNames){
  const [kind,bark,wood,body,light]=tables[name.slice(0,-4)];
  tables[name]=['rings',bark,wood,body,light];
}
const fixtureNames=['grass_block_side','grass_block_side_overlay','chest_top','chest_front','chest_side','chest_back','crafting_table','crafting_table_side','crafting_table_front','camp_bunk_top','camp_bunk_side','camp_bunk_head_top','camp_bunk_foot_top','camp_bunk_head_side','camp_bunk_foot_side','camp_bunk_head_end','camp_bunk_foot_end','furnace_front','furnace_side','furnace_top'];
export const blockArtNames=new Set([...Object.keys(tables),...Object.keys(pattern),...fixtureNames]);
function seedOf(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h;}
function rand(x,y,s){let h=Math.imul(x+253,0x9e3779b1)^Math.imul(y+179,0x85ebca6b)^s;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0;}
const mod=(x,n)=>((x%n)+n)%n;
const lit=['#f3ddac','#b3926a','#54453b'];
const caseWood=['#493225','#77533a','#a77549','#cd9e64'];
const steel=['#323937','#545e58','#9aab9e','#d1d9c0'];
const brass=['#674628','#a9783f','#dfad5f','#ffdb84'];
const fabric=['#253d38','#35574a','#547762','#8fa484'];
const ores={coal_ore:[[4,3],[10,8],[5,12]],iron_ore:[[5,2],[12,8],[5,11]],sulfur:[[4,3],[11,7],[5,12]]};
const glows={iron_ore:[[5,1],[5,2],[12,8],[12,9],[5,11],[5,12]],berry_ripe:[[9,5],[4,7],[11,7],[7,10]]};
export const blockGlowNames=Object.keys(glows);
export function drawBlockGlow(name,ctx){
 const points=glows[name];if(!points)return false;
 ctx.clearRect(0,0,16,16);
 ctx.fillStyle=name==='iron_ore'?'#c18252':'#ca5263';
 for(const [x,y] of points)ctx.fillRect(x,y,1,1);
 return true;
}
const clip=(v,l=0,h=3)=>Math.min(h,Math.max(l,v));
function field(x,y,seed){
 const lx=x>>2,ly=y>>2,fx=(x&3)/4,fy=(y&3)/4;
 const corner=(dx,dy)=>rand((lx+dx)&3,(ly+dy)&3,seed)&255;
 return (corner(0,0)*(1-fx)+corner(1,0)*fx)*(1-fy)+(corner(0,1)*(1-fx)+corner(1,1)*fx)*fy;
}
function terrain(ctx,name,kind,p){
 const banded=kind==='layer'||kind==='furrow'||kind==='plank'||kind==='cobble';
 const key=seedOf(name), set=(x,y,i)=>{ctx.fillStyle=p[clip(i)];ctx.fillRect(x,y,1,1);};
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  // Stitch the coarse grain at the wrap axis but leave the mortar profile
  // alone in the direction where rows repeat. The structural pattern below
  // repeats every 16 pixels, including on the other side of a chunk seam.
  const nx=banded&&x===15?0:x,ny=(kind==='bark'||kind==='birch')&&y===15?0:y;
  const n=rand(nx,ny,key)&255,b=field(nx,ny,key^4189);let k=1;
  if(kind==='sand')k=n<7?0:n<57?1:n<234?2:3;
  else if(kind==='gravel'){
    const yy=y+((x>>2)&1)*2,xx=x+((yy>>1)&1);
    k=(mod(xx,4)===0&&n<169||mod(yy,3)===0&&n<124)?0:(n<42?1:b<132?2:1);if(n>242)k++;
  }else if(kind==='earth'||kind==='turf'||kind==='litter'){
    k=b<77?0:b<133?1:2;
    if(n>218&&b>103)k=3;
    if(n<35&&k>0)k--;
  }else if(kind==='stone'||kind==='ore'){
    const line=mod(x+2*y+(b>>5),13);
    k=line===0&&b<93||n<19?0:b<123?1:2;
    if(n>230&&line>3)k++;
  }else if(kind==='layer'||kind==='furrow'){
    const bump=[0,0,0,1,1,1,2,2,2,1,1,1,0,0,0,0][x];
    const yy=mod(y+bump,8);
    k=yy===0?0:yy<4?1:2;if(n>220&&k)k++;if(n<31&&k>1)k--;
  }else if(kind==='cobble'){
    const yy=mod(y+(nx>=5&&nx<12?1:0),8),row=mod(y+(nx>=5&&nx<12?1:0),16)>>3;
    const xx=mod(nx+(row?4:0),8);
    const edge=xx===0&&(yy>1&&yy<7)||yy===0&&xx>0;
    k=edge?0:yy===1||xx===1&&yy>2&&yy<7?3:b<113||n<52?1:2;
  }else if(kind==='bark'||kind==='birch'){
    const bend=mod(x+[0,0,0,1,1,1,1,2,2,2,1,1,1,0,0,0][y],6);
    k=kind==='birch'?2:([0,1,2,2,1,3][bend]);
    if(kind==='birch'&&(b&7)<3&&mod(ny,5)===0&&mod(x+(ny>>1),7)<4)k=(x&1);
    if(n>239)k++;if(n<25&&k)k--;
  }else if(kind==='plank'){
    const row=y>>2,xx=mod(nx+[4,10,6,13][row],16);
    k=y%4===0||xx===1?0:y%4===1||xx===2?3:b<118||n<52?1:2;
    if(y%4===2&&xx>=7&&xx<=10&&row%2===0)k=1;
  }else if(kind==='rings'){
    const a=Math.abs(x-7),d=Math.abs(y-8),r=Math.max(a,d)+Math.round(Math.min(a,d)*.47);
    k=x===0||x===15||y===0||y===15?0:r%3===1?1:r%3===2?2:3;
    if(r<3)k=2;
  }else if(kind==='ice'){
    const crack=mod(x+2*y+(y>>2),19);
    k=crack===0?3:crack===1?0:n<45?1:n>195?3:2;
  }else if(kind==='leaf'){
    const seam=mod(x+2*y+(y>>1&1),9);
    if(b<74&&n<220||n%23===0)continue;
    k=seam===2||seam===3?2:b<116?0:1;
    if(n>213&&k>0)k++;
  }
  set(x,y,k);
 }
 if(ores[name]){
  const metal=name==='iron_ore'?['#58483b','#9c6848','#c48d60','#e9b982']:name==='sulfur'?['#766744','#b49748','#d7b957','#f2d681']:['#252a2a','#383f40','#525958','#696f68'];
  ores[name].forEach(([x,y],i)=>{
   const r=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(a,b,c,d);};
   r(x-2,y+1,4,2,metal[0]);r(x-1,y,5,2,metal[0]);r(x-1,y-1,3,1,metal[1]);
   r(x,y-1,2,2,metal[2]);r(x,y+1,2,1,metal[1]);r(x+2,y,1,1,metal[1]);r(x+(i&1),y,1,1,metal[3]);
  });
  if(glows[name])for(const [x,y] of glows[name]){ctx.fillStyle=metal[3];ctx.fillRect(x,y,1,1);}
 }
}
function paintFixture(name,d){
 const {r,line,box,grain}=d;
 if(name.startsWith('grass_block_side')){
  const overlay=name.endsWith('overlay');
  if(!overlay)terrain(d.ctx,'dirt','earth',tables.dirt.slice(1));
  const colors=tables.grass_block_top.slice(1), profile=[4,3,3,5,5,4,4,3,3,2,3,4,4,5,3,4];
  for(let x=0;x<16;x++)for(let y=0;y<=profile[x];y++){
   const n=rand(x===15?0:x,y,54)&7;
   r(x,y,1,1,colors[y===profile[x]?0:y===0?2:n<3?1:2]);
  }
  return;
 }
 if(name.startsWith('chest_')){
  grain(0,0,16,16,caseWood,caseWood[2],253);
  if(name==='chest_top'){
   box(0,0,16,16,caseWood[0],caseWood[3],caseWood[1]);
   for(let y=4;y<13;y+=4){r(1,y,14,1,caseWood[1]);r(1,y+1,14,1,caseWood[3]);}
   for(const x of [2,12]){r(x,0,2,16,steel[0]);r(x,1,1,14,steel[2]);r(x+1,4,1,1,brass[3]);r(x+1,11,1,1,brass[3]);}
  }else{
   r(0,0,16,1,caseWood[3]);r(0,5,16,1,caseWood[0]);r(0,6,16,1,caseWood[3]);r(0,12,16,1,caseWood[1]);r(0,15,16,1,caseWood[0]);
   for(const x of [1,13]){r(x,0,2,16,steel[0]);r(x,1,1,14,steel[2]);r(x,3,1,1,brass[3]);r(x,12,1,1,brass[3]);}
   if(name==='chest_front'){box(6,4,4,5,brass[0],brass[3],brass[1]);r(8,6,1,2,steel[0]);}
   if(name==='chest_back'){for(const x of [4,10]){r(x,4,2,4,brass[0]);r(x,4,1,3,brass[2]);}}
   if(name==='chest_side'){r(5,8,6,3,caseWood[0]);r(6,8,4,1,steel[2]);r(5,9,1,2,steel[1]);r(10,9,1,2,steel[1]);}
  }
  return;
 }
 if(name.startsWith('crafting_table')){
  if(name==='crafting_table'){
   grain(0,0,16,16,caseWood,caseWood[1],833);
   box(0,0,16,16,caseWood[0],caseWood[3],caseWood[0]);
   r(2,2,12,12,'#3c4b3c');r(3,3,10,10,'#596a4e');
   for(const k of [5,8,11]){r(k,3,1,10,'#78896a');r(3,k,10,1,'#78896a');}
   line(3,10,8,5,'#d8ae66');line(4,11,9,6,'#eac782');r(8,4,3,1,steel[3]);r(10,5,2,1,steel[1]);
   for(const [x,y] of [[1,1],[14,1],[1,14],[14,14]])r(x,y,1,1,brass[2]);
  }else{
   grain(0,0,16,16,caseWood,caseWood[1],78);
   r(0,0,16,2,caseWood[3]);r(0,2,16,1,caseWood[0]);r(0,13,16,3,caseWood[0]);r(0,13,16,1,caseWood[2]);
   for(const k of [0,14]){r(k,3,2,13,caseWood[2]);r(k,3,1,13,caseWood[3]);}
   if(name.endsWith('front')){
    box(3,4,10,5,caseWood[0],caseWood[3],caseWood[0]);r(5,6,6,1,brass[2]);r(6,7,4,1,brass[0]);
    r(4,10,8,1,steel[0]);r(5,11,1,2,steel[2]);r(10,11,1,2,steel[2]);
   }else{
    r(3,4,10,2,caseWood[0]);r(3,5,10,1,caseWood[3]);
    r(5,6,1,5,steel[2]);r(4,9,3,2,steel[1]);r(10,6,1,5,brass[3]);r(9,6,3,1,steel[2]);r(11,7,1,1,steel[1]);
   }
  }
  return;
 }
 if(name.startsWith('camp_bunk')){
  const head=name.includes('_head_'),end=name.endsWith('_end'),legacy=name==='camp_bunk_top'||name==='camp_bunk_side';
  if(name.endsWith('_top')){
   grain(0,0,16,16,caseWood,caseWood[1],12);
   const q=head?7:legacy?6:0;
   r(1,0,14,16,fabric[0]);r(2,q,12,16-q,fabric[2]);
   r(2,q,1,16-q,fabric[3]);r(13,q,1,16-q,fabric[1]);
   if(q){
    r(2,0,12,q,fabric[1]);r(3,1,10,q-1,steel[1]);r(3,1,9,q-2,lit[0]);r(4,2,8,q-3,'#b6c5bd');r(11,2,1,q-2,lit[1]);
    r(2,q,12,1,fabric[3]);
   }
   for(let y=q+2;y<16;y+=3){
    for(let x=4;x<=11;x+=3)r(x+(y&1),y,1,1,'#6d8d8f');
   }
   if(!head||legacy){r(2,13,12,1,'#7caaa1');r(2,14,12,1,fabric[1]);r(3,15,10,1,brass[2]);}
  }else{
   r(0,0,16,16,caseWood[0]);r(0,0,16,7,fabric[2]);r(0,0,16,1,fabric[3]);r(0,6,16,1,fabric[1]);
   if(head&&!end){r(0,0,6,5,lit[0]);r(0,4,6,1,lit[1]);}
   if(head&&end){r(1,0,14,4,lit[0]);r(2,4,12,1,lit[1]);}
   if(!head){r(1,2,14,1,'#6f9e97');for(let x=3;x<15;x+=4)r(x,4,1,1,'#99aba5');}
   grain(0,7,16,5,caseWood,caseWood[2],617);r(0,7,16,1,caseWood[3]);r(0,11,16,1,caseWood[1]);
   for(const x of end||legacy?[1,13]:head?[1]:[13]){r(x,9,2,7,caseWood[2]);r(x,10,1,5,caseWood[3]);r(x+1,9,1,1,brass[2]);}
  }
  return;
 }
 if(name.startsWith('furnace_')){
  grain(0,0,16,16,steel,steel[1],930);
  box(0,0,16,16,steel[0],steel[2],steel[1]);
  if(name==='furnace_front'){
   r(3,5,10,7,steel[0]);r(4,4,8,9,steel[0]);r(4,4,8,1,steel[2]);r(5,5,6,7,'#302820');
   r(5,10,6,2,'#6d4530');r(6,9,1,1,'#b46d3d');r(9,9,1,1,'#dc994d');r(3,12,10,1,steel[2]);r(4,13,8,1,steel[0]);
  }else if(name==='furnace_top'){box(3,3,10,10,steel[0],steel[2],steel[1]);for(let y=5;y<12;y+=2)r(5,y,6,1,steel[0]);}
  else{for(let y=4;y<=12;y+=4){r(2,y,12,1,steel[0]);r(2,y+1,12,1,steel[2]);}r(7,5,2,7,steel[1]);}
 }
}
function decorate(name,kind,d){
 const {r,line}=d,p=foliage[name]??['#43564a','#63865e','#b16076','#f5a886'];
 const q=(x,y,i)=>r(x,y,1,1,p[i]);
 const stem=(x,y,t)=>{
  line(x,15,t,y,p[0]);
  if(y<13){line(x,14,t,y+1,p[1]);q(x+1,13,1);}
 };
 const fleck=(x,y)=>{q(x,y,2);q(x-1,y,3);q(x+1,y,2);q(x,y-1,3);q(x,y+1,3);};
 switch(kind){
 case 'grass':for(const [x,y,t] of [[4,7,2],[5,4,3],[7,3,6],[9,5,10],[10,7,13],[12,10,14]]){stem(x,y,t);q(t,y,3);q(t,y+1,2);}break;
 case 'flowers':
 case 'bells':{
  const coords=name==='pink_petals'?[[3,11],[7,9],[11,12]]:[[4,8],[9,4],[12,10]];
  for(const [i,[x,y]] of coords.entries()){
   stem(5+i*3,y,x);q(x+(i&1?1:-1),Math.min(y+4,15),1);
   if(kind==='bells'){q(x-1,y+1,2);q(x,y+1,3);q(x+1,y,3);q(x,y+2,3);q(x+1,y+2,2);}else fleck(x,y);
  }
  break;
 }
 case 'sun':
  stem(7,5,8);line(8,13,11,10,p[1]);line(7,11,4,9,p[1]);
  for(let y=1;y<=8;y++)for(let x=4;x<=12;x++){const d=(x-8)**2+(y-4.5)**2;if(d<17)q(x,y,d<6?2:3);}
  q(7,3,0);q(9,5,0);break;
 case 'fern':
  stem(8,3,8);
  for(let i=0;i<4;i++){const y=6+i*2,s=i<2?2+i:4;
   line(8,y+2,8-s,y,p[1]);line(8,y+2,8+s,y-1,p[2]);q(8-s,y-1,3);q(8+s,y-2,3);}
  q(8,3,3);break;
 case 'bamboo':
 case 'rush':
  for(const [x,y,t] of [[4,5,3],[8,2,8],[12,7,13]]){
   stem(x,y,t);
   if(kind==='rush'){r(t,y,2,3,p[2]);q(t,y,3);}
   else for(let yy=y+2;yy<15;yy+=4){q(x,yy,2);line(x,yy,x-2,yy-2,p[3]);}
  }break;
 case 'cactus':
  r(6,3,5,13,p[0]);r(7,2,3,14,p[1]);r(8,4,1,11,p[2]);r(3,7,2,5,p[1]);r(4,11,3,2,p[0]);r(10,9,3,2,p[0]);r(12,6,2,5,p[1]);for(const [x,y] of [[3,7],[8,4],[7,8],[10,14],[13,6]])q(x,y,3);break;
 case 'mushroom':
  for(const [x,y,w] of [[5,6,3],[11,10,2]]){
   stem(x+1,y,x);r(x-w,y,w*2+1,2,p[2]);r(x-w+1,y-1,w*2-1,1,p[3]);r(x-w+1,y+1,w*2-1,1,p[1]);q(x+1,y,3);
  }break;
 case 'pebbles':
  r(4,7,5,1,p[2]);r(3,8,7,2,p[2]);r(2,9,9,2,p[2]);r(3,11,7,1,p[0]);r(4,10,6,1,p[1]);r(5,8,2,1,p[3]);r(12,10,2,1,p[2]);r(11,11,4,1,p[1]);r(12,12,3,1,p[0]);break;
 case 'berry':{
  const spots=name==='berry_sprout'?[[6,11],[9,10]]:[[9,5],[4,7],[11,7],[7,10]];
  spots.forEach(([x,y],i)=>{stem(6+i,y+1,x);r(x-2,y+1,3,2,p[1]);q(x+1,y+1,0);
   if(name==='berry_ripe'){r(x,y,2,2,p[2]);q(x,y,3);}else q(x,y,3);});
  break;
 }
 case 'torch':
  r(7,5,2,11,'#5d442a');r(7,6,1,9,'#a77a48');r(6,3,4,4,'#9a5635');r(7,1,3,4,'#ee9d52');r(8,0,1,4,'#ffd481');r(7,4,2,1,'#ffedb4');r(6,7,4,1,'#c3a779');break;
 }
}
export function drawBlockArt(name,ctx){
 if(name==='sea_kelp'){
   ctx.clearRect(0,0,16,16);
   const dot=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,1,1);};
   for(let y=0;y<16;y++){
     const x=7+Math.round(1.7*Math.sin(y*Math.PI/8));
     dot(x,y,'#235541');dot(x+1,y,'#64a85d');dot(x+2,y,'#397a50');
     for(const [base,dir,width] of [[4,-1,5],[8,1,6],[13,-1,5]]){
       const reach=width-Math.abs(y-base)*2;if(reach<1||y<base-2||y>base+1)continue;
       for(let i=1;i<=reach;i++)dot(x+1+i*dir,y,i===reach?'#275d47':y===base?'#82b966':'#468553');
     }
   }return true;
 }
 if(!blockArtNames.has(name))return false;
 ctx.clearRect(0,0,16,16);
 if(tables[name]){terrain(ctx,name,tables[name][0],tables[name].slice(1));return true;}
 const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const line=(x,y,u,v,c)=>{const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)r(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),1,1,c);};
 const box=(x,y,w,h,b,l,s)=>{r(x,y,w,h,b);r(x,y,w,1,l);r(x,y,1,h,l);r(x,y+h-1,w,1,s);r(x+w-1,y,1,h,s);};
 const grain=(x,y,w,h,p,base,s)=>{r(x,y,w,h,base);for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const v=rand((i/2)|0,j,s)%31;if(v<4)r(x+i,y+j,1,1,p[v===0?0:v===1?3:1]);
 }};
 const draw={ctx,r,line,box,grain};
 if(pattern[name])decorate(name,pattern[name],draw);
 else paintFixture(name,draw);
 return true;
}
