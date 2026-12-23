import {EXPANSION_ITEMS,drawExpansionItem} from './catalog-expansion.js?v=1';
import {MASONRY_ITEMS,drawMasonryItem} from '../survival/masonry.js?v=1';
import {DYE_NAMES,drawDyeItem} from '../survival/dye-colors.js?v=1';
import {drawAstraItem,astraItemArtNames,astraEquipmentProfile} from './astra-item-art.js?v=shield-grip1';
// One 16px source for inventory, hands and dropped equipment.
export const ITEM_ALPHA = 108;
export const ITEM_HALF_DEPTH = 1/32;
export function itemMask(pixels){
  return Array.from({length:16},(_,y)=>Array.from({length:16},(_,x)=>
    pixels[(y*16+x)*4+3]>=ITEM_ALPHA?'#':'.').join(''));
}
const metal={
  iron:['#38434e','#75838d','#aebcc3','#f1f4ed'],
};
const ore={
  coal:['#202530','#343d48','#566472','#8998a2'],
  raw_iron:['#51342f','#855444','#be785c','#f6bc8d'],
  echo_shard:['#231c39','#615187','#82bfd0','#d4faf2'],
  fractured_shard:['#211a38','#5b4c87','#9275ce','#91efcb'],
  iron_ingot:metal.iron,
};
const armor={
  iron_helmet:[
    '...111111...', '..13333331..', '.1344443321.', '.1432233321.',
    '.1311111121.', '.132....121.', '.132....121.', '..12....11..',
  ],
  iron_chestplate:[
    '.111....111.', '1343....3311', '134433333321', '132333333221',
    '111344332111', '..13433321..', '..13223221..', '..13333221..',
    '..14333321..', '...111111...',
  ],
  iron_leggings:[
    '.1111111111.', '.1444443321.', '.1335533221.', '.1321112221.',
    '.1331..1221.', '.1431..1321.', '.1331..1221.', '..121..121..', '..111..111..',
  ],
  iron_boots:[
    '..111..111..', '..143..131..', '..132..131..', '..143..131..',
    '.1342..1321.', '13432..13321', '11111..11111',
  ],
};
const legacyItemArtNames=[
  'wooden_shovel','stone_shovel','iron_shovel','shears','bucket','water_bucket','lava_bucket','wooden_axe','stone_axe','iron_axe','wooden_pickaxe','stone_pickaxe','iron_pickaxe','wooden_hoe','stone_sword','iron_sword',
  'grappling_hook','bow','crossbow',...Object.keys(armor),...Object.keys(ore),'charcoal','wildberry','berry_seed','stick',
];
export const itemArtNames=[...new Set([...EXPANSION_ITEMS.map(i=>i.id),...legacyItemArtNames,...astraItemArtNames,...Object.keys(DYE_NAMES),...Object.keys(MASONRY_ITEMS)])];
const armorColors=['','#34404e','#6a7b8a','#a9bbc6','#f0f4ed','#a0886b'];
const toolColors={
  wood:{o:'#4a291d',s:'#87502c',m:'#b9753d',e:'#e0a452',l:'#ffd37a',a:'#e8bd80',w:'#ab713e',h:'#6b3e28',b:'#d89b52',g:'#865132'},
  stone:{o:'#302834',s:'#5b505a',m:'#897782',e:'#ab959c',l:'#c3ada9',a:'#c2a07b',w:'#926447',h:'#5f4236',b:'#bf8a5c',g:'#754e41'},
  iron:{o:'#263544',s:'#58778f',m:'#8caec4',e:'#c4e3ed',l:'#f5fdff',a:'#d2e9ee',w:'#785043',h:'#4d3740',b:'#b37c56',g:'#674754'},
};

// Each head has its own outline. Wood is carved, stone is chipped, and iron has a forged edge.
const axeRows=[
  '........oo......',
  '..ooo..oabo.....',
  '.oleeooooooo....',
  '.olemmsobasoo...',
  'olemmmsobbmso...',
  'olemmmsobbmso...',
  'olemmsooooooo...',
  'oemsoooowho.....',
  'osoo...owho.....',
  'oo.....owho.....',
  '.......oaho.....',
  '.......owho.....',
  '.......owho.....',
  '.......obgo.....',
  '.......ogho.....',
  '........oo......',
];
const toolHeads={
  wooden_axe:axeRows,stone_axe:axeRows,iron_axe:axeRows,
  wooden_pickaxe:[
    "................",".....ooooo......","..oollllllo.....","..ooooommmllo...",
    ".......oommmmo..",".........ommmo..","........hwommmo.",".......hwhhoomo.",
    "......hwhhh.oom.",".....hwhhh...ooo","....hwhhh....ooo","...hwhhh......o.",
    "..hwhhh.......o.",".hwhhh..........","..hhh...........","...h............"
  ],
  stone_pickaxe:[
    "................",".....ooooo......","..oollllllo.....","..ooooommmllo...",
    ".......oommmmo..",".........ommmo..","........hwommmo.",".......hwhhoomo.",
    "......hwhhh.oom.",".....hwhhh...ooo","....hwhhh....ooo","...hwhhh......o.",
    "..hwhhh.......o.",".hwhhh..........","..hhh...........","...h............"
  ],
  iron_pickaxe:[
    "................",".....ooooo......","..oollllllo.....","..ooooommmllo...",
    ".......oommmmo..",".........ommmo..","........hwommmo.",".......hwhhoomo.",
    "......hwhhh.oom.",".....hwhhh...ooo","....hwhhh....ooo","...hwhhh......o.",
    "..hwhhh.......o.",".hwhhh..........","..hhh...........","...h............"
  ],
  wooden_shovel:[
    "..............o.","..........oooomo",".........omllllo",".........olmmmmo",
    "........ommmmmmo",".......oommmmmmo",".......ommmmmoo.",".......oommmoo..",
    "......hwomooo...",".....hwhho......","....hwhhh.......","...hwhhh........",
    "..hwhhh.........",".hwhhh..........","..hhh...........","...h............"
  ],
  stone_shovel:[
    "..............o.","..........oooomo",".........omllllo",".........olmmmmo",
    "........ommmmmmo",".......oommmmmmo",".......ommmmmoo.",".......oommmoo..",
    "......hwomooo...",".....hwhho......","....hwhhh.......","...hwhhh........",
    "..hwhhh.........",".hwhhh..........","..hhh...........","...h............"
  ],
  iron_shovel:[
    "..............o.","..........oooomo",".........omllllo",".........olmmmmo",
    "........ommmmmmo",".......oommmmmmo",".......ommmmmoo.",".......oommmoo..",
    "......hwomooo...",".....hwhho......","....hwhhh.......","...hwhhh........",
    "..hwhhh.........",".hwhhh..........","..hhh...........","...h............"
  ],
  wooden_hoe:[
    '................','......oooooooo..','.....oaeeellmeo.','.....oaammmmsso.',
    '......owhooooso.','......owho..oo..','......owho......','......owho......',
  ],
};
const toolHandle=[
  '......owho......','......owho......','......owho......','......obho......',
  '......ogho......','......obgo......','......oggo......','.......oo.......',
];
const swordRows={
  stone_sword:[
    '............ooo.','...........oemso','..........oemso.','.........oemso..',
    '........oeesso..','.......oemsso...','......oemsso....','...ooommsso.....',
    '...oaeasso......','....oaamooo.....','.....ohoaaao....','....owhoooo.....',
    '...owho.........','..owho..........','..ogho..........','...oo...........',
  ],
  iron_sword:[
    '..............o.','.............olo','............oleo','...........olemo',
    '..........olemso','.........olemso.','........olemso..','.......olemso...',
    '....o.olemso....','...oaolemoo.....','....oaaao.......','....owhoao......',
    '...owho.oao.....','..ogho...o......','..oaao..........','...oo...........',
  ],
};
const rangedRows={
  bow:[
    '.........ooo....',
    '.......ohhbt....',
    '......ohbo.t....',
    '.....ohbo..t....',
    '....ohbo...t....',
    '...ohbo....t....',
    '...obo.....t....',
    '...ogo.....t....',
    '...ogo.....t....',
    '...obo.....t....',
    '...ohbo....t....',
    '....ohbo...t....',
    '.....ohbo..t....',
    '......ohbo.t....',
    '.......ohhbt....',
    '.........ooo....',
  ],
  crossbow:[
    '.......ll.......',
    '......omso......',
    '....oomssmoo....',
    '..oabhossohbao..',
    '.obhhomssmohhbo.',
    'obho..ohho..ohbo',
    'so....obbo....os',
    '.tt...ohho...tt.',
    '...tt.ohho.tt...',
    '.....ttsstt.....',
    '......obho......',
    '......obho......',
    '......obho......',
    '......ohho......',
    '.....omssmo.....',
    '.....oooooo.....',
  ],
};
function makeProfile(id){
  if(id==='crossbow')return {
    rows:rangedRows.crossbow,grip:[8,12],upright:true,sword:false,
    colors:{o:'#2b2021',h:'#613d2b',s:'#85929a',b:'#ae7041',t:'#cdc1a1',m:'#4b5460',l:'#d2d8d4',a:'#ebae5a'},
  };
  if(id==='bow')return {
    rows:rangedRows.bow,grip:[4.5,8],upright:true,sword:false,
    colors:{o:'#392325',h:'#99502c',b:'#e8ab5c',g:'#573338',t:'#e2d6ad'},
  };
  const blade=swordRows[id],head=toolHeads[id];
  if(!blade&&!head)return null;
  const material=id.startsWith('iron_')?'iron':id.startsWith('stone_')?'stone':'wood';
  return {
    rows:blade??(head.length===16?head:[...head,...toolHandle]),
    colors:toolColors[material],
    grip:blade?[4,13]:head===axeRows?[9,13]:[3,13],
    sword:Boolean(blade),
    upright:head===axeRows,
  };
}
const equipment=new Map(legacyItemArtNames.map(id=>[id,makeProfile(id)]).filter(([,profile])=>profile));
export const equipmentProfile=id=>id==='shield'?astraEquipmentProfile(id):equipment.has(id)?(astraEquipmentProfile(id)??equipment.get(id)):null;

function painter(ctx){
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const pixel=(x,y,color)=>rect(x,y,1,1,color);
  const sprite=(rows,x,y,colors)=>{
    for(const [v,row] of rows.entries())for(let u=0;u<row.length;u++){
      const c=colors[row[u]];
      if(c)pixel(x+u,y+v,c);
    }
  };
  return {rect,pixel,sprite};
}
export function drawItemArt(id,ctx){
  if(drawExpansionItem(id,ctx)||drawMasonryItem(id,ctx)||drawDyeItem(id,ctx)||drawAstraItem(id,ctx))return true;
  const {rect:r,pixel:p,sprite}=painter(ctx);
  if(id==='fire_starter'){sprite(['....oy...','...oyyo..','..oryro..','..orroo..','...ob....','..obbo...','..obbo...','.obbo....','.ooo.....'],4,3,{o:'#362720',y:'#ffd171',r:'#e87932',b:'#96613a'});return true;}
  if(id==='grappling_hook'){
    sprite(['.........oss....','........ohhso...','.......om.swo...','.......os.hwo...','..........mso...','....ooo..mmo....','...osso.mmo.....','..oswhommo......','..oswwhmo.......','..oshwsmo.......','...ossoo........','....oo..........'],0,2,
      {o:'#202133',s:'#6b4861',w:'#f4ca72',h:'#ab7553',m:'#acd6da'});
    return true;
  }
  if(id==='warp_coin'){
    sprite(['...oooooo...','..oggggggo..','.ogyyyyyygo.','ogyccccyygo','ogcynnycygo','ogcywyycygo','ogycyycyygo','..ogyyyygo..','...oggggo...','....oooo....'],2,3,{o:'#342147',g:'#af6938',y:'#f4c679',c:'#59dbef',n:'#337092',w:'#edffff'});
    return true;
  }
  if(id==='rig_selector'){
    sprite(['...........ooo..','.........oooto..','.......ooottto..','......oottttoo..','.....ootttoo....','....ootttoo.....','...oottsoo......','..oottsoo.......','.oottsoo........','.otttto.........','.ootoo..........','..oo............'],0,2,{o:'#16333c',t:'#9df9fa',s:'#3e8d99'});
    return true;
  }
  const equipment=equipmentProfile(id);
  if(equipment){sprite(equipment.rows,0,0,equipment.colors);return true;}
  if(armor[id]){
    const shape=armor[id];
    sprite(shape,2,Math.floor((16-shape.length)/2),armorColors);
    return true;
  }
  if(['bucket','water_bucket','lava_bucket'].includes(id)){
    const water=id==='water_bucket',lava=id==='lava_bucket';
    sprite([
      '.....oooooo.....', '...ooeeeeesoo...', '..oeo......oso..',
      '..om........om..', '.oooeooooooeooo.', '.oeeilliiiiijeo.',
      '.oemeeeeeeemmso.', '..oelmmmmmmmmso.', '..oelmmmsmmmso..',
      '..oemmmmsmmoso..', '...oemmmssmso...', '...oemmmsssoo...',
      '....oemssso.....', '.....ooooo......',
    ],0,1,{o:'#263544',s:'#58778f',m:'#8caec4',e:'#c4e3ed',
      i:lava?'#ff6a17':water?'#3885c9':'#455d75',j:lava?'#ce4112':water?'#24589e':'#35465c',l:lava?'#ffce50':water?'#89e5ff':'#6f8799'});
    return true;
  }
  if(id==='shears'){
    sprite([
      '..o..........oo.', '..olo.......oelo', '...oleo....oelo.',
      '....oleo..oelo..', '.....oeoooelo...', '......omeslo....',
      '.......oaoo.....', '......ogobo.....', '....oogoooboo...',
      '...obgo...obgo..', '..obgo.....obgo.', '..ogo.......ogo.',
      '..ogoo.....oogo.', '...ogoo...oogoo.', '....ooo...ooo...',
      '................',
    ],0,0,{o:'#263544',s:'#58778f',m:'#8caec4',e:'#c4e3ed',l:'#f5fdff',a:'#ffc876',b:'#c0784d',g:'#824a36'});
    return true;
  }
  if(id==='charcoal'){
    sprite([
      '..111....','..14311..','.1433221.','.1321321.','13212221.',
      '131221211','.11221231','..112211.','...1111..',
    ],3,3,['','#201a23','#393036','#59444a','#88645c']);
    return true;
  }
  if(id==='raw_iron'){
    sprite([
      '.....11.....','...11431....','..143321.11.', '.1432121131.',
      '.13221143321','132321433321','13321433221.','1221123221..',
      '.11..1111...',
    ],2,3,['',...ore.raw_iron]);
    return true;
  }
  if(id==='echo_shard'){
    sprite(['....1...','...132..','..1342..','.134321.','1234321.','.13231..','..121...','...1....'],4,4,['',...ore.echo_shard]);return true;
  }
  if(id==='fractured_shard'){
    sprite([
      '......1.', '.....141', '....1441','...1431.', '..14331.',
      '.143321.', '143221..','13221...', '.121....','..1.....',
    ],4,3,['',...ore.fractured_shard]);
    return true;
  }
  if(ore[id]){
    const ingot=id==='iron_ingot';
    const rows=ingot?[
      '....11111...', '...1444421..', '..143333321.', '.14333333321',
      '143333333321', '122222222221', '.1111111111.',
    ]:[
      '...111....', '..13331...', '.13433311.', '.13334231.', '1323233221',
      '1322332221', '.12222221.', '..111111..',
    ];
    sprite(rows,ingot?2:3,4,['',...ore[id]]);
    return true;
  }
  if(id==='wildberry'){
    sprite([
      '.....22......','....23.223...','.....2112....','..1111.1111..','.14431144311.',
      '.13331133321.','.13221233211.','..111133321..','....143321...','....13221....','.....111.....',
    ],1,2,['','#602a3a','#a44b57','#d26a73','#efa18b']);
    r(6,2,2,3,'#527648');r(8,3,3,1,'#a0ae63');
    return true;
  }
  if(id==='berry_seed'){
    for(const [x,y] of [[3,8],[7,4],[9,10]]){
      sprite(['.11','1321','.21'],x,y,['','#633e30','#ad7650','#f0c482']);
    }
    return true;
  }
  if(id==='shield'){
    sprite(['1111111111','1233333321','1234543321','1234543321','1234543321',
      '1234543321','1233333321','.12333321.','..123321..','...1221...','....11....'],
      3,2,['','#333648','#9fb1c3','#6c4937','#384964','#d5edf1']);return true;
  }
  if(id==='arrow'){
    for(let x=2;x<=13;x++){
      p(x,15-x,'#b98342');p(x,16-x,'#603e2a');
    }
    sprite(['...sss','..slls','.slmms','ssmms.','..ss..'],10,0,{s:'#465263',l:'#e4edf0',m:'#95a8b5'});
    sprite(['.ww...','.wlw..','.wblw.','..wbww','...ss.'],0,10,{w:'#c6d3da',l:'#f9f4dd',b:'#8496a5',s:'#536071'});
    return true;
  }
  if(['spear','trident','mace','wooden_sword'].includes(id)){
    for(let i=0;i<10;i++){r(2+i,13-i,2,2,'#4d3630');p(3+i,13-i,'#b68a5a');}
    if(id==='trident')sprite(['1.1.1','2.2.2','22222','.232.','..2..'],9,1,['','#406d82','#62abc0','#b1eee1']);
    if(id==='spear')sprite(['.111','1231','131.','11..'],10,1,['','#34465b','#a9b9c4','#dbf6f6']);

    if(id==='mace')sprite(['.1111.','123321','133231','132231','123321','.1111.'],9,1,['','#333746','#61728b','#a6c6d1']);
    if(id==='wooden_sword'){for(let i=0;i<6;i++){r(7+i,8-i,2,2,'#a7734f');p(8+i,8-i,'#deb383');}r(5,8,2,4,'#e6b778');r(7,10,2,2,'#8f623f');}
    return true;
  }
  if(id==='leaf_fiber'){sprite(['.1....12','122..122','.122122.','..1222..','.12221..','122.1...'],4,5,['','#476e52','#b1cc6c']);return true;}
  if(id!=='stick')return false;
  for(let i=0;i<11;i++)r(2+i,13-i,2,2,'#51382e');
  for(let i=0;i<11;i++)p(3+i,13-i,i%3===0?'#d9a16b':'#ac784e');
  return true;
}
