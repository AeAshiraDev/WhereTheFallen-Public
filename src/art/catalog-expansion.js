import {WOOD_FAMILIES,EXTRA_WOODS} from '../survival/wood-families.js?v=1';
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

const timbers=[['oak','#bb925d','#88603e'],['poplar','#c1ad80','#927458'],['pine','#987650','#65513c'],...EXTRA_WOODS.map(([id,name,dark,mid,light])=>[id,mid,dark])];
for(const [id,mid,bark] of timbers){
  const end='stripped_'+id+'_log_top',log='stripped_'+id+'_log';
  block(log,'stripped',mid,{textures:{side:log,top:end,bottom:end}});tiles.set(end,{kind:'rings',color:mid});
  block(id+'_wood','bark',bark);block('stripped_'+id+'_wood','stripped',mid);
}
for(const c of DYE_COLORS)block(c.key+'_glazed_terracotta','glazed',c.hex,{name:c.name+' Glazed Terracotta'});
for(const [id,c,k] of [
 ['smooth_stone','#a2a4a2','panel'],['mossy_cobblestone','#697d59','brick'],['polished_diorite','#c6c5bd','panel'],['polished_andesite','#8d9292','panel'],['polished_tuff','#777e6c','panel'],['chiseled_tuff','#858a76','target'],['tuff_bricks','#777b6d','brick'],['chiseled_tuff_bricks','#7d8172','tile'],['chiseled_deepslate','#575962','target'],['cracked_deepslate_bricks','#50515a','brick'],['cracked_deepslate_tiles','#41434b','tile'],['chiseled_quartz_block','#ddd4c2','target'],['quartz_pillar','#e6dccc','stripe'],['smooth_quartz','#e8ded0','panel'],['prismarine_bricks','#629b92','brick'],['end_stone_bricks','#b9b58d','brick'],['purpur_pillar','#b092b4','stripe'],['chiseled_sandstone','#ceb58a','target'],['smooth_sandstone','#ddc69a','panel'],['red_sandstone','#b77b54','stone'],['cut_red_sandstone','#bd845e','panel'],['chiseled_red_sandstone','#bd8059','target'],['smooth_red_sandstone','#d29467','panel'],['cracked_nether_bricks','#60414c','brick'],['chiseled_nether_bricks','#64404c','target'],['polished_blackstone','#4a4650','panel'],['polished_blackstone_bricks','#4e4c55','brick'],['cracked_polished_blackstone_bricks','#45434d','brick'],['chiseled_polished_blackstone','#54505c','target'],['gilded_blackstone','#d4ac59','deepore'],['ancient_debris','#816462','rings'],['crying_obsidian','#7f5897','deepore'],['nether_wart_block','#a54f4a','sponge'],['warped_wart_block','#4d8f84','sponge'],['shroomlight','#d79a6c','lamp'],['ochre_froglight','#dbcc80','lamp'],['verdant_froglight','#9ccb8a','lamp'],['pearlescent_froglight','#d5aaca','lamp'],['mushroom_red_block','#b75c4c','sponge'],['mushroom_brown_block','#a17c5d','sponge'],['bone_block','#d7ceb7','stripe'],['packed_mud','#99765b','panel'],['mud_bricks','#946f57','brick'],['bamboo_block','#b1a754','stripe'],['stripped_bamboo_block','#c6b66e','stripped'],['bamboo_planks','#cdb671','bark'],['bamboo_mosaic','#bead66','tile'],['crimson_planks','#904d64','bark'],['warped_planks','#488e88','bark'],['crimson_stem','#8d4b60','rings'],['warped_stem','#4e8880','rings'],['stripped_crimson_stem','#b86c82','stripped'],['stripped_warped_stem','#66b2a3','stripped'],
 ['deepslate_coal_ore','#454550','deepore'],['deepslate_iron_ore','#bb8e73','deepore'],['nether_gold_ore','#d4b354','ore'],['nether_quartz_ore','#e0d3bb','ore'],['budding_amethyst','#a187c1','crystal'],['reinforced_deepslate','#626575','panel'],['sculk_catalyst','#587878','sponge'],['sculk_sensor','#426c70','crystal'],['sculk_shrieker','#587276','altar'],
 ['tube_coral_block','#4e83b0','sponge'],['brain_coral_block','#d78eac','sponge'],['bubble_coral_block','#9d71b7','sponge'],['fire_coral_block','#c55755','sponge'],['horn_coral_block','#d5b95a','sponge'],['dead_tube_coral_block','#81888f','sponge'],['dead_brain_coral_block','#9a8c91','sponge'],['dead_bubble_coral_block','#8c8398','sponge'],['dead_fire_coral_block','#95817d','sponge'],['dead_horn_coral_block','#9b9880','sponge'],
 ['lodestone','#aeb4ad','target']
])block(id,k,c,{...(['sculk_sensor','sculk_shrieker','sculk_catalyst','lodestone','budding_amethyst'].includes(id)?{catalogOnly:true}:{})});
for(const [prefix,c] of [['','#b97850'],['exposed_','#b08b62'],['weathered_','#6e9c7a'],['oxidized_','#4d9e87']]){
 for(const [id,k] of [['cut_copper','tile'],['chiseled_copper','target'],['copper_grate','panel'],['copper_bulb','lamp']])block(prefix+id,k,c,{catalogOnly:id==='copper_bulb'||id==='copper_grate'});
 const base=prefix?prefix+'copper':'copper_block';
 for(const [id,k] of [[base,'metal'],[prefix+'cut_copper','tile'],[prefix+'chiseled_copper','target']])block('waxed_'+id,k,c,{catalogOnly:true});
}
for(const [id,c] of [['dandelion','#eac55b'],['poppy','#cf5550'],['blue_orchid','#60add0'],['allium','#b48acb'],['azure_bluet','#e6d9ba'],['red_tulip','#d66057'],['orange_tulip','#e18b50'],['white_tulip','#e9e2ce'],['pink_tulip','#dba0bd'],['oxeye_daisy','#f1e3bb'],['cornflower','#658dc9'],['lily_of_the_valley','#e3e9d4'],['wither_rose','#3f3b4a'],['torchflower','#f09b4c'],['pitcher_plant','#89b59d'],['spore_blossom','#bc83a9'],['rose_bush','#ac4c66'],['lilac','#b793ca'],['peony','#e2acc1'],['brown_mushroom','#a97a55'],['red_mushroom','#c25a54']]){
 block(id,id.endsWith('mushroom')?'mushroom':'flower',c,{plant:id==='pitcher_plant'||id==='rose_bush'||id==='lilac'?.95:.64,cutout:true,placeable:true});
}

for(const c of DYE_COLORS)block(c.key+'_shulker_box','shulker',c.hex,{name:c.name+' Shulker Box',catalogOnly:true});
block('shulker_box','shulker','#a68fb7',{catalogOnly:true});
for(const [id,color,kind] of [
 ['spawner','#566877','panel'],['trial_spawner','#aa8860','face'],['vault','#6e757b','face'],['ominous_vault','#6a6492','face'],['dragon_egg','#4c455e','rings'],['suspicious_sand','#c5af7d','earth'],['suspicious_gravel','#88847c','earth'],['infested_stone','#89877f','stone'],['infested_cobblestone','#7d8079','brick'],['infested_stone_bricks','#80837e','brick'],
 ['frosted_ice','#b6d4e2','crystal'],['beehive','#ba965f','barrel'],['bee_nest','#bc9a5e','hay'],['waxed_copper_grate','#b97850','panel'],
 ['waxed_exposed_copper_grate','#b08b62','panel'],['waxed_weathered_copper_grate','#6e9c7a','panel'],['waxed_oxidized_copper_grate','#4d9e87','panel'],['waxed_copper_bulb','#b97850','lamp'],['waxed_exposed_copper_bulb','#b08b62','lamp'],['waxed_weathered_copper_bulb','#6e9c7a','lamp'],['waxed_oxidized_copper_bulb','#4d9e87','lamp']
])block(id,kind,color,{catalogOnly:true});
for(const [id,c,k] of [['dead_bush','#a58b69','flower'],['crimson_fungus','#c86673','mushroom'],['warped_fungus','#62afa0','mushroom'],['crimson_roots','#b95f70','flower'],['warped_roots','#58a894','flower'],['nether_sprouts','#70b7a8','flower'],['weeping_vines','#9e5367','vine'],['twisting_vines','#579e96','vine'],['vines','#71995d','vine'],['cave_vines','#8aab67','vine'],['hanging_roots','#ad8b68','vine'],['seagrass','#68a482','vine'],['tall_seagrass','#6ba78a','vine'],['small_dripleaf','#8aab65','flower'],['big_dripleaf','#75995b','flower'],['wildflowers','#e6da6f','flower'],['leaf_litter','#b88c5e','flower'],['cactus_flower','#db9cae','flower'],['open_eyeblossom','#e1a36e','flower'],['closed_eyeblossom','#9b886a','flower'],['sweet_berry_bush','#bd5365','flower'],['wheat_crop','#c7ae55','vine'],['carrot_crop','#83ac62','vine'],['potato_crop','#9fa76a','vine'],['beetroot_crop','#a85a72','vine'],['nether_wart_crop','#a94e66','mushroom'],['cobweb','#d4d6d0','web']]){
 block(id,k,c,{plant:.65,cutout:true,placeable:true,catalogOnly:true});
}
const item=(id,style,color,gear=false)=>items.push({id,name:title(id),style,color,gear,catalogOnly:true});
for(const [material,color] of [['golden','#e2be58'],['diamond','#62cdbd'],['netherite','#777180']]){
 for(const tool of ['pickaxe','axe','shovel','hoe','sword','helmet','chestplate','leggings','boots'])item(material+'_'+tool,tool,color,true);
}
for(const material of ['stone','iron'])item(material+'_hoe','hoe',material==='stone'?'#928b88':'#c0cbd0',true);
for(const [id,style,c] of [
 ['fishing_rod','rod','#b98a54'],['flint_and_steel','flint','#a3aab0'],['brush','brush','#d7c090'],['spyglass','scope','#c09258'],['compass','compass','#d0bd83'],['clock','clock','#d5b65d'],['map','scroll','#d8c89e'],['empty_map','scroll','#ede0b4'],['lead','loop','#bd9061'],['saddle','saddle','#ad704a'],['elytra','wings','#9097aa'],['totem_of_undying','totem','#cfb85b'],['firework_rocket','rocket','#dd6653'],['minecart','cart','#a7b4bc'],['boat','boat','#9c6944'],['carrot_on_a_stick','rod','#d99a43']
])item(id,style,c,true);
for(const [id,style,c] of [
 ['string','loop','#d5d2c7'],['leather','hide','#a86f4d'],['feather','feather','#dfddd1'],['flint','gem','#696976'],['paper','scroll','#ddd4bd'],['book','book','#a06b45'],['writable_book','book','#ae8260'],['enchanted_book','book','#9672b5'],['name_tag','tag','#bfa87c'],['bone','bone','#ded7c1'],['bone_meal','dust','#e1dfd2'],['gunpowder','dust','#5c5c68'],['redstone','dust','#b94a4a'],['glowstone_dust','dust','#d9b25d'],['copper_ingot','ingot','#c78254'],['raw_copper','gem','#bd8e60'],['gold_ingot','ingot','#e2bd56'],['raw_gold','gem','#ccb057'],['gold_nugget','gem','#e4c763'],['iron_nugget','gem','#b2c0ca'],['diamond','gem','#6ed8c8'],['emerald','gem','#52c078'],['lapis_lazuli','gem','#597dc9'],['quartz','gem','#e0d9c9'],['amethyst_shard','gem','#ac86d5'],['netherite_ingot','ingot','#6d6271'],['netherite_scrap','gem','#93776e'],['slime_ball','orb','#89bc64'],['ender_pearl','orb','#4c9d93'],['blaze_rod','stick','#d69a43'],['blaze_powder','dust','#e3ac44'],['ghast_tear','gem','#cfdacb'],['prismarine_shard','gem','#63afa2'],['prismarine_crystals','gem','#a2d6c5'],['honeycomb','gem','#e4b457'],['glass_bottle','bottle','#a8c6d3'],['potion','bottle','#a787ce'],['experience_bottle','bottle','#9dcc66'],['egg','egg','#e6ddc5'],['snowball','orb','#e1eff1'],['apple','fruit','#cf534d'],['golden_apple','fruit','#dfb94d'],['carrot','carrot','#df8542'],['potato','egg','#bd9456'],['baked_potato','egg','#c7954e'],['beetroot','fruit','#9d5366'],['wheat','wheat','#cbbb68'],['wheat_seeds','dust','#8aa35b'],['beetroot_seeds','dust','#a28669'],['pumpkin_seeds','dust','#d3c99c'],['melon_seeds','dust','#635643'],['sugar','dust','#ebe2ce'],['bread','bread','#c08d52'],['cookie','cookie','#c39161'],['melon_slice','melon','#d46561'],['sweet_berries','fruit','#b24f62'],['glow_berries','fruit','#e7b848'],['raw_beef','meat','#b85b57'],['cooked_beef','meat','#8d5843'],['raw_porkchop','meat','#db8a83'],['cooked_porkchop','meat','#bd855d'],['raw_chicken','meat','#dbb1a2'],['cooked_chicken','meat','#b58351'],['raw_mutton','meat','#bd7571'],['cooked_mutton','meat','#9a614b'],['raw_rabbit','meat','#b68a77'],['cooked_rabbit','meat','#936a4d'],['cod','fish','#9eafaa'],['salmon','fish','#d18472'],['tropical_fish','fish','#e4ae58'],['pufferfish','orb','#d9b563'],['cooked_cod','fish','#c4a47a'],['cooked_salmon','fish','#b77d5b'],['rotten_flesh','meat','#9c6c54'],['spider_eye','orb','#9e525c'],['milk_bucket','bottle','#e4e3d7'],['water_bottle','bottle','#78aacd'],['honey_bottle','bottle','#d6ad52']
])item(id,style,c);

for(const [material,c] of [['leather','#b77b51'],['chainmail','#8c9da9']]){
 for(const a of ['helmet','chestplate','leggings','boots'])item(material+'_'+a,a,c,true);
}
item('turtle_helmet','helmet','#6eae6b',true);
for(const [id,c] of [['leather','#b57c55'],['iron','#b2bec8'],['golden','#d8b75b'],['diamond','#6bcfc0']])item(id+'_horse_armor','horsearmor',c,true);
for(const [id,c] of timbers){if(id!=='oak')item(id+'_boat','boat',c,true);item(id+'_chest_boat','chestboat',c,true);}
item('bamboo_raft','boat','#c8b675',true);item('bamboo_chest_raft','chestboat','#c4ad69',true);
for(const [id,c] of [['chest_minecart','#b28f64'],['furnace_minecart','#75808a'],['hopper_minecart','#596879'],['tnt_minecart','#c26052']])item(id,'cartload',c,true);
for(const [id,style,c] of [
 ['bundle','sack','#ad815e'],['recovery_compass','compass','#78b8be'],['end_crystal','crystal','#e1a7dc'],['eye_of_ender','eye','#9bc97d'],['dragons_breath','bottle','#cb91d2'],['shulker_shell','shell','#ae92b9'],['phantom_membrane','hide','#c2b8ca'],['rabbit_foot','feather','#b18e70'],['rabbit_hide','hide','#b68b6c'],['ink_sac','sack','#47434d'],['glow_ink_sac','sack','#74c4c5'],['nautilus_shell','shell','#d7bc86'],['heart_of_the_sea','orb','#5ca8d4'],['scute','shell','#87b77b'],['armadillo_scute','shell','#b69779'],['wind_charge','orb','#c8e2db'],['breeze_rod','stick','#97c3cf'],['heavy_core','ingot','#777e89'],['trial_key','key','#bea057'],['ominous_trial_key','key','#7187c4'],['ominous_bottle','bottle','#7e75a9'],['disc_fragment','disc','#647582'],['pottery_sherd','gem','#b38561'],['nether_star','star','#dce7c5'],['spectral_arrow','arrow','#ddda8b'],['tipped_arrow','arrow','#ad80bd'],['fire_charge','orb','#d98950'],['golden_carrot','carrot','#e1b850'],['rabbit_stew','bowl','#b9a079'],['mushroom_stew','bowl','#b88d73'],['beetroot_soup','bowl','#a55f72'],['suspicious_stew','bowl','#858f72'],['pumpkin_pie','cake','#d5a164'],['dried_kelp','hide','#558769'],['chorus_fruit','fruit','#a586b2'],['popped_chorus_fruit','fruit','#d2b4af'],['poisonous_potato','egg','#8c9a58'],['glistering_melon_slice','melon','#d5b05c'],['fermented_spider_eye','eye','#9d7768'],['nether_wart','fruit','#a64657'],['sugar_cane','stick','#9cb56a'],['cocoa_beans','dust','#8d6247'],['kelp','feather','#67916a'],['glow_lichen','dust','#8fb7ad'],['sculk_vein','dust','#4d7979'],
 ['salmon_bucket','bucket','#cf8f71'],['cod_bucket','bucket','#a6b8ae'],['pufferfish_bucket','bucket','#dbb962'],['tropical_fish_bucket','bucket','#d39d56'],['axolotl_bucket','bucket','#e0a6b9'],['tadpole_bucket','bucket','#779a6a'],['powder_snow_bucket','bucket','#e4edf3'],
 ['goat_horn','horn','#bcb9af'],['painting','frame','#95785a'],['item_frame','frame','#a78354'],['glow_item_frame','frame','#9fc7a0']
])item(id,style,c,['bundle','recovery_compass','goat_horn'].includes(id));
for(const [id,c] of [['13','#e6bd61'],['cat','#85b96e'],['blocks','#cf8c56'],['chirp','#b75b5e'],['far','#8abf94'],['mall','#aa88bf'],['mellohi','#bf91bd'],['stal','#787983'],['strad','#d7d2bb'],['ward','#7fa465'],['11','#62656c'],['wait','#83adc6'],['pigstep','#c05e57'],['otherside','#8aadd1'],['5','#7f8c70'],['relic','#c6a371'],['creator','#b6877d'],['precipice','#8a9ab5']])item('music_disc_'+id,'disc',c);
for(const [id,c] of [['netherite','#77707d'],['sentry','#b76e55'],['dune','#d4bd83'],['coast','#6b9cae'],['wild','#7da36d'],['ward','#758b8f'],['eye','#8dba7d'],['vex','#a9b5d0'],['tide','#5ea6a0'],['snout','#c18c64'],['rib','#9d8280'],['spire','#ac85bb'],['silence','#575f77'],['wayfinder','#bd9c72'],['shaper','#9d8975'],['raiser','#c78479'],['host','#8a9f95'],['flow','#82c8c4'],['bolt','#b2a785']])item(id+'_smithing_template','scroll',c);

for(const [effect,c] of [['healing','#d96d78'],['regeneration','#e28ebd'],['swiftness','#81bddc'],['slowness','#7889ac'],['strength','#b95151'],['weakness','#887c9a'],['poison','#83ad63'],['fire_resistance','#e5a563'],['water_breathing','#5789c6'],['night_vision','#7789db'],['invisibility','#c5bfd7'],['slow_falling','#d1ddc6'],['leaping','#94c78a'],['turtle_master','#65865d'],['luck','#64b87b'],['harming','#694d85'],['wind_charged','#b2d6d0'],['weaving','#a4a7d4'],['oozing','#80b68c'],['infested','#8f8773']]){
 item('potion_'+effect,'bottle',c);item('splash_potion_'+effect,'splash',c);item('lingering_potion_'+effect,'lingering',c);
}
for(const [id,c] of [['flow','#ae835f'],['guster','#a87550'],['angler','#b88d6c'],['archer','#af876e'],['arms_up','#b77a54'],['blade','#c48c62'],['brewer','#b98964'],['burn','#ae6d52'],['danger','#c08c60'],['explorer','#be9674'],['friend','#ba906b'],['heart','#bd815d'],['heartbreak','#a76e54'],['howl','#af8265'],['miner','#c09874'],['mourner','#9e765e'],['plenty','#c99669'],['prize','#cba275'],['scrape','#b59172'],['sheaf','#bba07a'],['shelter','#b28b68'],['skull','#a58165'],['snort','#bd9975']])item(id+'_pottery_sherd','shard',c);
for(const [id,c] of [['flower','#c992a2'],['creeper','#6ba16c'],['skull','#bdd0c9'],['thing','#d9b67b'],['globe','#7fa8bc'],['snout','#c08d6e'],['flow','#7fb8b0'],['guster','#bcb4d5'],['field_masoned','#ab9582'],['bordure_indented','#b6a0af']])item(id+'_banner_pattern','scroll',c);
for(const [id,c] of [['brambleback','#b69a6a'],['dune_skitter','#c4a469'],['sproutling','#8ca77e'],['stillwatch','#9f9eae'],['prism_mote','#97bbc9'],['sky_whale','#8da9ce'],['gloamling','#9275ad']])item(id+'_spawn_egg','speckled_egg',c);
for(const [id,style,c] of [['netherite_upgrade_smithing_template','scroll','#84717d'],['dragon_head','helmet','#66556c'],['wither_skeleton_skull','helmet','#474a52'],['skeleton_skull','helmet','#d6d4c7'],['zombie_head','helmet','#779469'],['creeper_head','helmet','#91b778'],['player_head','helmet','#b88b73'],['piglin_head','helmet','#c59b89'],['wolf_armor','horsearmor','#a7a18d'],['firework_star','star','#caa6d1'],['debug_stick','stick','#b795dd'],['knowledge_book','book','#8fbf8a'],['written_book','book','#b28e68'],['enchanted_golden_apple','fruit','#e3bb6b']])item(id,style,c);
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
 
 if(kind==='web'){for(let i=1;i<15;i++){r(i,i,1,1,shade(c,i%2?1:.8));r(15-i,i,1,1,shade(c,i%2?.8:1));}for(const v of [3,8,13]){r(v,2,1,12,c);r(2,v,12,1,c);}return true;}
 if(kind==='vine'){for(let y=0;y<16;y++){const x=7+Math.round(Math.sin(y*.55)*2);r(x,y,2,1,shade(c,.85));if(y%4===0){r(x-2,y,3,2,c);r(x+2,y+1,2,1,shade(c,1.16));}}return true;}
 if(kind==='flower'||kind==='mushroom'){const dark='#456747',leaf='#6f9459';if(kind==='flower'){r(7,5,2,11,dark);r(4,10,4,2,leaf);r(9,8,4,2,leaf);r(6,10,2,1,'#9fba76');s(5,3,6,4,.7);s(4,4,8,2,1);s(6,2,4,6,1.15);r(7,4,2,2,'#d5ba67');}else{r(7,7,2,9,'#bea78e');s(3,5,10,3,.73);s(4,3,8,3,1);s(6,2,4,2,1.15);s(5,4,1,1,1.35);s(10,5,1,1,1.3);}return true;}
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

 if(kind==='stripped'||kind==='bark'){for(let x=1;x<16;x+=3){s(x,0,1,16,kind==='bark'?.63:.82);s(x+1,2,1,8,1.14);}if(kind==='bark')for(let y=4;y<16;y+=6)s((y*3)%14,y,2,3,.72);}
 if(kind==='rings'){for(let i=1;i<8;i+=2){s(i,i,16-i*2,1,.72);s(i,15-i,16-i*2,1,.78);s(i,i,1,16-i*2,.72);s(15-i,i,1,16-i*2,.78);}}
 if(kind==='glazed'){for(let y=0;y<16;y++)for(let x=0;x<16;x++){const a=(x+y)%8,b=(x-y+16)%8;s(x,y,1,1,a<2||b<2?.60:a<4&&b<4?1.27:.96);}}
 if(kind==='shulker'){s(0,0,16,1,.54);s(0,15,16,1,.58);s(0,0,1,16,.72);s(15,0,1,16,.65);s(1,1,14,1,1.23);s(0,8,16,2,.58);s(2,10,12,1,1.15);s(6,6,4,6,.70);s(7,7,2,4,1.15);}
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


 splash:['....###.....','....###.....','.....##.....','....####....','...######...','..########..','.##########.','.##########.','..########..','...######...'],
 lingering:['....####....','....####....','.....##.....','...######...','..########..','.##########.','############','############','.##########.','..########..','...######...'],
 shard:['......###...','...######...','..#######...','.##########.','############','.###########','..#########.','...######...','.....###....'],
 speckled_egg:['....####....','...##x###...','..########..','..x####x##..','.##########.','.###x######.','..######x#..','...######...'],
 disc:['....####....','..########..','.##########.','############','############','#####xx#####','#####xx#####','############','############','.##########.','..########..','....####....'],
 chestboat:['............','.....####...','.....####...','##........##','############','############','.##########.','..########..'],
 cartload:['...######...','...######...','############','############','.##########.','..########..','...##..##...'],
 horsearmor:['.....###....','....#####...','...#######..','..##########','.###########','#######xx###','##..####.###','....####.###','....##...##.'],
 sack:['.....##.....','....####....','...######...','..########..','.##########.','############','############','.##########.'],
 shell:['.....###....','...######...','..########..','.##########.','######xx####','#####xxx####','.####xx####.','..########..','....####....'],
 eye:['............','..########..','.##########.','####xxxx####','####xxxx####','.##########.','..########..'],
 key:['.......####.','......######','......##..##','......######','.......####.','......##....','.....##.....','....##......','...####.....','..##........','.####.......','##..........'],
 star:['.....##.....','.....##.....','....####....','############','.##########.','..########..','...######...','..########..','..###..###..'],
 arrow:['.........###','........####','.......#####','......###...','.....###....','....###.....','...###......','..###.......','####........','###.........'],
 bowl:['...#######..','..#########.','############','############','.##########.','..########..','...######...'],
 bucket:['..########..','.##########.','##xxxxxxxx##','##xxxxxxxx##','.##########.','.##########.','..########..','...######...'],
 horn:['.......####.','......######','.....######.','...#######..','..######....','.#####......','####........','###.........'],
 frame:['############','##xxxxxxxx##','##xxxxxxxx##','##xxxxxxxx##','##xxxxxxxx##','##xxxxxxxx##','##xxxxxxxx##','############'],
 crystal:['.....##.....','....####....','...######...','..########..','.##########.','############','.##########.','..########..','...######...','....####....','.....##.....'],
 stick:['.........##.','........###.','.......###..','......###...','.....###....','....###.....','...###......','..###.......','.###........']
};
export function drawExpansionItem(id,g){
 const i=byId.get(id);if(!i)return false;const rows=shapes[i.style]??shapes.gem,c=i.color,w=Math.max(...rows.map(r=>r.length)),ox=Math.floor((16-w)/2),oy=Math.floor((16-rows.length)/2);
 const r=(x,y,color)=>{if(x<0||y<0||x>=16||y>=16)return;g.fillStyle=color;g.fillRect(x,y,1,1);};
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)if(rows[y][x]!==' '&&rows[y][x]!=='.')for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]])r(ox+x+dx,oy+y+dy,shade(c,.32));
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){const ch=rows[y][x];if(ch==='.'||ch===' ')continue;let color=ch==='x'?'#a48562':shade(c,.80+noise(x,y)*.35+(y<2?.16:0));if(['pickaxe','axe','hoe','sword','shovel'].includes(i.style)&&y>=rows.length*.57)color=shade('#ac8050',.78+noise(x,y)*.42);if(i.style==='rod'&&ch==='x')color='#e0d9c8';if(i.style==='disc')color=ch==='x'?c:shade('#30333d',.75+noise(x,y)*.63);if(i.style==='bucket')color=ch==='x'?c:shade('#bdc3cb',.74+noise(x,y)*.38);if(i.style==='eye')color=ch==='x'?'#302f32':shade(c,.8+noise(x,y)*.35);r(ox+x,oy+y,color);}
 return true;
}



