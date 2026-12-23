import {DYE_COLORS} from '../survival/dye-colors.js?v=1';
// Original 16px pixel artwork. Catalog-only systems are deliberately not simulated.
const blocks=[],items=[],tiles=new Map();
const title=id=>id.split('_').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
const block=(id,kind,color,more={})=>{blocks.push({id,name:title(id),textures:{all:id},...more});tiles.set(id,{kind,color});};
for(const c of DYE_COLORS){
  for(const [kind,suffix] of [['wool','wool'],['concrete','concrete'],['powder','concrete_powder'],['terracotta','terracotta']])block(c.key+'_'+suffix,kind,c.hex,{name:c.name+' '+title(suffix)});
}
for(const [id,color,kind] of [
 ['coarse_dirt','#846142','earth'],['rooted_dirt','#80603e','root'],['clay','#a0a6b4','earth'],['diorite','#a6a49e','stone'],['andesite','#777e7e','stone'],['tuff','#656b62','stone'],['deepslate','#494b55','stone'],['cobbled_deepslate','#494955','brick'],['polished_deepslate','#51545b','panel'],['deepslate_bricks','#53545e','brick'],['deepslate_tiles','#44464d','tile'],['quartz_block','#e0d7c4','panel'],['quartz_bricks','#dbd2c1','brick'],['prismarine','#559989','brick'],['dark_prismarine','#32685c','tile'],['end_stone','#b6b384','stone'],['purpur_block','#ad83ac','panel'],['nether_bricks','#593e48','brick'],['red_nether_bricks','#98464a','brick'],['netherrack','#834a4a','stone'],['soul_sand','#79584c','earth'],['soul_soil','#6d5249','earth'],['ice','#8fc5dd','crystal'],['blue_ice','#76abc9','crystal'],['sponge','#c4a644','sponge'],['wet_sponge','#a7a94e','sponge'],['hay_block','#c5ad4b','hay'],['dried_kelp_block','#536447','hay'],['bookshelf','#96724b','books'],['chiseled_bookshelf','#836143','books'],['melon','#75944d','stripe'],['pumpkin','#c58538','stripe'],['carved_pumpkin','#c58538','face'],['copper_block','#b97850','metal'],['exposed_copper','#b08b62','metal'],['weathered_copper','#6e9c7a','metal'],['oxidized_copper','#4d9e87','metal'],['iron_block','#bbc6ce','metal'],['gold_block','#dcb454','metal'],['diamond_block','#5ecbbd','metal'],['emerald_block','#53a86f','metal'],['lapis_block','#3c578e','metal'],['redstone_block','#a24646','metal'],['coal_block','#34373c','metal'],['amethyst_block','#9374ba','crystal'],['netherite_block','#4e474f','metal'],['raw_copper_block','#aa805a','nuggets'],['raw_iron_block','#b18c72','nuggets'],['raw_gold_block','#bca04e','nuggets'],
])block(id,kind,color);
for(const [metal,color] of [['copper','#c08354'],['gold','#d2b44f'],['diamond','#63d6c7'],['emerald','#55bd72'],['lapis','#5278ca'],['redstone','#dc4548'],['quartz','#e1d7c7']]){
 block(metal+'_ore','ore',color);block('deepslate_'+metal+'_ore','deepore',color);
}
for(const [id,color,kind] of [
 ['blast_furnace','#646c75','furnace'],['smoker','#89664b','furnace'],['barrel','#98704b','barrel'],['loom','#a88760','loom'],['cartography_table','#a48863','map'],['fletching_table','#b79c68','map'],['smithing_table','#55616b','panel'],['enchanting_table','#684b6b','altar'],['grindstone','#8e9296','panel'],['anvil','#606570','metal'],['brewing_stand','#877967','altar'],['cauldron','#545b67','pot'],['note_block','#9c6747','music'],['jukebox','#78513e','music'],['dispenser','#7d8589','face'],['dropper','#899094','face'],['observer','#778485','face'],['piston','#9c845c','piston'],['sticky_piston','#71965c','piston'],['hopper','#5a626d','pot'],['target','#d5c4a3','target'],['redstone_lamp','#a26f43','lamp'],['sea_lantern','#b7d8d0','lamp'],['glowstone','#c6a75c','lamp'],['respawn_anchor','#56475f','altar'],['beacon','#81c6cb','crystal'],['bell','#c2a04c','metal'],['composter','#916f43','barrel'],['tnt','#bd5450','stripe'],['slime_block','#84bd6e','crystal'],['honey_block','#dbae48','crystal'],['honeycomb_block','#d69c48','tile']
])block(id,kind,color,{catalogOnly:true});
const item=(id,style,color,gear=false)=>items.push({id,name:title(id),style,color,gear,catalogOnly:true});
for(const [material,color] of [['golden','#e2be58'],['diamond','#62cdbd'],['netherite','#777180']]){
 for(const tool of ['pickaxe','axe','shovel','hoe','sword','helmet','chestplate','leggings','boots'])item(material+'_'+tool,tool,color,true);
}
for(const material of ['stone','iron'])item(material+'_hoe','hoe',material==='stone'?'#928b88':'#c0cbd0',true);
for(const [id,style,c] of [
 ['fishing_rod','rod','#b98a54'],['flint_and_steel','flint','#a3aab0'],['brush','brush','#d7c090'],['spyglass','scope','#c09258'],['compass','compass','#d0bd83'],['clock','clock','#d5b65d'],['map','scroll','#d8c89e'],['empty_map','scroll','#ede0b4'],['lead','loop','#bd9061'],['saddle','saddle','#ad704a'],['elytra','wings','#9097aa'],['totem_of_undying','totem','#cfb85b'],['firework_rocket','rocket','#dd6653'],['minecart','cart','#a7b4bc'],['boat','boat','#9c6944'],['carrot_on_a_stick','rod','#d99a43']
])item(id,style,c,true);
for(const [id,style,c] of [
 ['string','loop','#d5d2c7'],['leather','hide','#a86f4d'],['feather','feather','#dfddd1'],['flint','gem','#696976'],['paper','scroll','#ddd4bd'],['book','book','#a06b45'],['writable_book','book','#ae8260'],['enchanted_book','book','#9672b5'],['name_tag','tag','#bfa87c'],['bone','bone','#ded7c1'],['bone_meal','dust','#e1dfd2'],['gunpowder','dust','#5c5c68'],['redstone','dust','#b94a4a'],['glowstone_dust','dust','#d9b25d'],['copper_ingot','ingot','#c78254'],['raw_copper','gem','#bd8e60'],['gold_ingot','ingot','#e2bd56'],['raw_gold','gem','#ccb057'],['gold_nugget','gem','#e4c763'],['iron_nugget','gem','#b2c0ca'],['diamond','gem','#6ed8c8'],['emerald','gem','#52c078'],['lapis_lazuli','gem','#597dc9'],['quartz','gem','#e0d9c9'],['amethyst_shard','gem','#ac86d5'],['netherite_ingot','ingot','#6d6271'],['netherite_scrap','gem','#93776e'],['slime_ball','orb','#89bc64'],['ender_pearl','orb','#4c9d93'],['blaze_rod','stick','#d69a43'],['blaze_powder','dust','#e3ac44'],['ghast_tear','gem','#cfdacb'],['prismarine_shard','gem','#63afa2'],['prismarine_crystals','gem','#a2d6c5'],['honeycomb','gem','#e4b457'],['glass_bottle','bottle','#a8c6d3'],['potion','bottle','#a787ce'],['experience_bottle','bottle','#9dcc66'],['egg','egg','#e6ddc5'],['snowball','orb','#e1eff1'],['apple','fruit','#cf534d'],['golden_apple','fruit','#dfb94d'],['carrot','carrot','#df8542'],['potato','egg','#bd9456'],['baked_potato','egg','#c7954e'],['beetroot','fruit','#9d5366'],['wheat','wheat','#cbbb68'],['wheat_seeds','dust','#8aa35b'],['beetroot_seeds','dust','#a28669'],['pumpkin_seeds','dust','#d3c99c'],['melon_seeds','dust','#635643'],['sugar','dust','#ebe2ce'],['bread','bread','#c08d52'],['cookie','cookie','#c39161'],['cake','cake','#e1c8b3'],['melon_slice','melon','#d46561'],['sweet_berries','fruit','#b24f62'],['glow_berries','fruit','#e7b848'],['raw_beef','meat','#b85b57'],['cooked_beef','meat','#8d5843'],['raw_porkchop','meat','#db8a83'],['cooked_porkchop','meat','#bd855d'],['raw_chicken','meat','#dbb1a2'],['cooked_chicken','meat','#b58351'],['raw_mutton','meat','#bd7571'],['cooked_mutton','meat','#9a614b'],['raw_rabbit','meat','#b68a77'],['cooked_rabbit','meat','#936a4d'],['cod','fish','#9eafaa'],['salmon','fish','#d18472'],['tropical_fish','fish','#e4ae58'],['pufferfish','orb','#d9b563'],['cooked_cod','fish','#c4a47a'],['cooked_salmon','fish','#b77d5b'],['rotten_flesh','meat','#9c6c54'],['spider_eye','orb','#9e525c'],['milk_bucket','bottle','#e4e3d7'],['water_bottle','bottle','#78aacd'],['honey_bottle','bottle','#d6ad52']
])item(id,style,c);
export const EXPANSION_BLOCKS=Object.freeze(blocks);
export const EXPANSION_ITEMS=Object.freeze(items);
export const EXPANSION_NAMES=Object.freeze(Object.fromEntries(items.map(x=>[x.id,x.name])));
const byId=new Map(items.map(x=>[x.id,x]));
export const expansionGear=id=>!!byId.get(id)?.gear;
export const expansionPlaceholder=id=>byId.has(id)||blocks.some(b=>b.id===id&&b.catalogOnly);
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const shade=(c,m=1,a=0)=>'rgb('+rgb(c).map(v=>Math.max(0,Math.min(255,Math.round(v*m+a)))).join(',')+')';
const noise=(x,y)=>((Math.imul(x+21,374761393)^Math.imul(y+91,668265263))>>>0)%31/30;
export function drawExpansionTile(name,g){
 const t=tiles.get(name);if(!t)return false;
 let {kind,color:c}=t;const r=(x,y,w,h,co)=>{g.fillStyle=co;g.fillRect(x,y,Math.min(w,16-x),Math.min(h,16-y))};
 const s=(x,y,w,h,m,a=0)=>r(x,y,w,h,shade(c,m,a));
 if(kind==='ore'||kind==='deepore'){const base=kind==='ore'?'#858784':'#4d4f58'; for(let y=0;y<16;y++)for(let x=0;x<16;x++)r(x,y,1,1,shade(base,.84+noise(x,y)*.32));for(const [x,y] of [[2,3],[10,2],[6,8],[12,12],[2,13]]){s(x,y,3,3,.65);s(x+1,y,2,2,1.16);s(x,y+1,1,1,1.34);}return true;}
 const amp=kind==='concrete'?.06:kind==='terracotta'?.11:kind==='powder'?.22:kind==='wool'?.19:.25;
 for(let y=0;y<16;y++)for(let x=0;x<16;x++)s(x,y,1,1,1-amp/2+amp*noise(x,y));
 if(kind==='wool')for(let y=0;y<16;y+=2)for(let x=y%4?1:0;x<16;x+=4){s(x,y,2,1,.79);s(x,y+1,1,1,1.16);}
 if(kind==='brick'||kind==='tile'||kind==='books')for(let y=0;y<16;y+=kind==='brick'?5:8){s(0,y,16,1,.58);for(let x=(y%2?4:0);x<16;x+=8){s(x,y,1,5,.63);s(x+1,y+1,6,1,1.13);}}
 if(kind==='books'){for(let y of [2,10])for(let x=1;x<15;x+=3){r(x,y,2,5,['#a75c49','#537e71','#a99354','#666a91'][Math.floor(x/3)%4]);r(x,y+4,2,1,'#d1b88b');}}
 if(['metal','panel','furnace','pot','music','map','altar','piston','face','barrel','loom','lamp'].includes(kind)){s(0,0,16,1,.52);s(0,0,1,16,.73);s(15,0,1,16,.48);s(1,1,14,1,1.2);s(1,14,14,1,.65);}
 if(kind==='furnace'||kind==='face'||kind==='pot'){r(3,5,10,8,'#37353b');s(4,6,8,2,.7);if(kind==='furnace')s(5,10,6,2,1.3,18);if(kind==='face'){s(4,5,2,2,1.3);s(10,5,2,2,1.3);}}
 if(kind==='barrel'||kind==='hay'||kind==='stripe')for(let x=2;x<16;x+=4)s(x,1,1,14,.63);
 if(kind==='barrel'){r(0,3,16,2,'#525863');r(0,11,16,2,'#525863');}
 if(kind==='music')for(let y=3;y<14;y+=3)for(let x=3;x<14;x+=3)s(x,y,1,1,.47);
 if(kind==='map'||kind==='loom'){s(3,3,10,10,1.23);for(let i=4;i<12;i+=2)s(i,4,1,8,.7);}
 if(kind==='altar'||kind==='lamp'||kind==='target'){s(3,3,10,10,.62);s(4,4,8,8,1.32);s(6,6,4,4,kind==='target'?.50:1.55);}
 if(kind==='piston'){s(1,1,14,5,1.3);s(6,6,4,8,.52);}
 if(kind==='root')for(let y=2;y<16;y+=3)s((y*3)%13,y,3,1,.55);
 if(kind==='crystal'||kind==='nuggets'||kind==='sponge')for(const [x,y] of [[2,2],[9,3],[5,8],[12,10],[2,13]]){s(x,y,3,2,.65);s(x+1,y,2,1,1.24);}
 return true;
}
const shapes={
 rod:['.............##.','............##..','...........##..x','..........##...x','.........##....x','........##.....x','.......##......x','......##.......x','.....##.......xx','....##........x.','...##.........x.','..##..........x.','.##...........x.','##............xx'],
 pickaxe:['..########..','....######xx','.......#xxx.','.......##xx.','......##.xx.','.....##.....','....##......','...##.......','..##........','.##.........','##..........'],
 axe:['..######....','.########...','#######xx...','#######x....','.####xx.....','....##......','...##.......','..##........','.##.........','##..........'],
 shovel:['.......###..','......#####.','.....######.','.....#####..','......###...','.....##.....','....##......','...##.......','..##........','.##.........','##..........'],
 hoe:['..########..','..##..####..','......##....','.....##.....','....##......','...##.......','..##........','.##.........','##..........'],
 sword:['.........###','........####','.......####.','......####..','.....####...','....####....','...####.....','..####......','#####.......','.###........','###.........','##..........'],
 helmet:['..########..','.##########.','############','############','###......###','###......###','##........##'],
 chestplate:['###......###','####....####','############','############','..########..','..########..','..########..','..########..'],
 leggings:['############','############','###......###','###......###','###......###','###......###','###......###'],
 boots:['.###....###.','.###....###.','.###....###.','####....####','#####..#####'],
 gem:['...######...','..########..','.##########.','############','.##########.','..########..','...######...','....####....'],
 ingot:['...########.','..##########','.##########.','############','###########.','.#########..'],
 orb:['...######...','..########..','.##########.','.##########.','############','############','.##########.','..########..','...######...'],
 egg:['....####....','...######...','..########..','..########..','.##########.','.##########.','..########..','...######...'],
 dust:['..........#.','...##..##...','..########..','.##########.','############','###########.','.#########..'],
 loop:['...######...','..##....##..','.##......##.','.##......##.','.##......##.','..##....##..','...######...','.........##.','..........##'],
 scroll:['.##########.','############','..########..','..########..','..########..','..########..','.##########.','############'],
 tag:['..#######...','.#########..','##.########.','############','.###########','..#########.','...#######..'],
 book:['.##########.','############','##x#########','##x#########','##x#########','##x#########','##xxxxxxxx##','.##########.'],
 bottle:['....####....','....####....','.....##.....','....####....','...######...','..########..','..########..','..########..','...######...'],
 fruit:['.....##.....','....##..x...','..########..','.##########.','############','############','.##########.','..###..###..'],
 carrot:['.........xx.','........xxx.','......####x.','.....#####..','....#####...','...#####....','..#####.....','.####.......','##..........'],
 wheat:['.......##...','....##.##...','.....#####..','...##.###...','....####....','..##.##.....','...####.....','..##........','.##.........'],
 bread:['..########..','.##########.','############','############','.##########.','..########..'],
 cookie:['...######...','..########..','.##########.','############','############','.##########.','..########..','...######...'],
 cake:['............','..########..','.##########.','############','xxxxxxxxxxxx','############','############','.##########.'],
 melon:['............','............','############','############','.##########.','..########..','...######...','....####....'],
 meat:['....#####...','...#######..','..#########.','.###########','############','..#########.', '...#######..','....#####...'],
 fish:['......###...','..########..','x###########','xx##########','x###########','..########..','......###...'],
 bone:['##........##','###......###','.##########.','..########..','.##########.','###......###','##........##'],
 feather:['.........###','.......#####','.....######.','...######...','..#####.....','.####.......','##..........'],
 hide:['##........##','####....####','.##########.','..########..','.##########.','####....####','##........##'],
 flint:['...####.....','..#######...','.#########..','##########..','.#####..xx..','.......xxxx.','......xx..xx','.......xxxx.'],
 brush:['........####','.......#####','......#####.','.....####...','....xx......','...xx.......','..xx........','.xx.........'],
 scope:['.........###','........####','......#####.','....#####...','..#####.....','#####.......','###.........'],
 compass:['....####....','..########..','.##########.','#####x######','####xxx#####','#####x######','.##########.','..########..','....####....'],
 clock:['....####....','..########..','.##########.','#######x####','######xx####','#####x######','.##########.','..########..','....####....'],
 saddle:['..########..','.##########.','############','###########.','...#....#...','...#....#...','..##....##..'],
 wings:['###......###','####....####','#####..#####','#####..#####','####....####','###......###','##........##','#..........#'],
 totem:['....####....','...######...','....####....','############','.##########.','....####....','....####....','...##..##...'],
 rocket:['.....##.....','....####....','....####....','....####....','...######...','...######...','.....xx.....','.....xx.....'],
 cart:['............','############','############','.##########.','..########..','...##..##...'],
 boat:['............','............','##........##','############','############','.##########.','..########..'],
 stick:['.........##.','........###.','.......###..','......###...','.....###....','....###.....','...###......','..###.......','.###........']
};
export function drawExpansionItem(id,g){
 const i=byId.get(id);if(!i)return false;const rows=shapes[i.style]??shapes.gem,c=i.color,w=Math.max(...rows.map(r=>r.length)),ox=Math.floor((16-w)/2),oy=Math.floor((16-rows.length)/2);
 const r=(x,y,color)=>{if(x<0||y<0||x>=16||y>=16)return;g.fillStyle=color;g.fillRect(x,y,1,1);};
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)if(rows[y][x]!==' '&&rows[y][x]!=='.')for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]])r(ox+x+dx,oy+y+dy,shade(c,.32));
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){const ch=rows[y][x];if(ch==='.'||ch===' ')continue;let color=ch==='x'?'#a48562':shade(c,.80+noise(x,y)*.35+(y<2?.16:0));if(['pickaxe','axe','hoe','sword','shovel'].includes(i.style)&&y>=rows.length*.57)color=shade('#ac8050',.78+noise(x,y)*.42);if(i.style==='rod'&&ch==='x')color='#e0d9c8';r(ox+x,oy+y,color);}
 return true;
}

