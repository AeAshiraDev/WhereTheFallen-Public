export const CREATIVE_TABS=Object.freeze([
 ['all','All items','compass'],
 ['building','Building blocks','stone_brick'],
 ['colored','Colored blocks & decor','red_wool'],
 ['nature','Natural blocks','oak_sapling'],
 ['functional','Functional & furniture','crafting_table'],
 ['redstone','Redstone & mechanisms','redstone'],
 ['transport','Transport & vehicles','minecart'],
 ['tools','Tools & utility','iron_pickaxe'],
 ['combat','Combat & armor','iron_sword'],
 ['food','Food & potions','apple'],
 ['materials','Materials & ingredients','iron_ingot']
]);
export function creativeCategoryFor(id,block,gear=false){
 if(/^(rig_|vehicle_)|(?:^|_)(?:rail|minecart|boat|raft)(?:_|$)|^(?:warp_coin|elytra|saddle|carrot_on_a_stick|warp_pad)$/.test(id))return 'transport';
 if(/(?:redstone|piston|observer|dropper|dispenser|pressure_plate|button|lever|comparator|repeater|target|hopper|lightning_rod|note_block|daylight_detector|tripwire)/.test(id))return 'redstone';
 if(/(?:^|_)(?:sword|helmet|chestplate|leggings|boots|shield|bow|crossbow|arrow|trident|mace|spear|horse_armor|wolf_armor)(?:_|$)/.test(id))return 'combat';
 if(!block&&/(?:potion|apple|carrot|potato|beetroot|bread|cookie|pie|stew|soup|berries|wildberry|beef|porkchop|chicken|mutton|rabbit|cod|salmon|tropical_fish|pufferfish|rotten_flesh|spider_eye|milk_bucket|honey_bottle|chorus_fruit|melon_slice|dried_kelp)/.test(id)&&!/_seed|_bucket$/.test(id.replace('milk_bucket','milk')))return 'food';
 if(gear||/(?:pickaxe|shovel|_axe|_hoe|shears|bucket|fishing_rod|brush|flint_and_steel|grappling_hook|compass|clock|spyglass|fire_starter|lead|bundle|map|goat_horn|totem_of_undying)/.test(id))return 'tools';
 if(block&&/(?:bed|bunk|chest|furnace|crafting_table|repair_bench|stonecutter|barrel|loom|cartography_table|fletching_table|smithing_table|enchanting_table|grindstone|anvil|brewing_stand|cauldron|jukebox|composter|shulker_box|beacon|lodestone|campfire|lantern|torch|candle|sign|door|trapdoor|fence|pressure_plate|flower_pot|lectern|armor_stand|spawner|vault|portal|frame)/.test(id))return 'functional';
 if(block&&/(?:wool|carpet|banner|concrete|terracotta|terra_cotta|stained_|color_block|glazed_|glass|mosaic)/.test(id))return 'colored';
 if(block&&(block.plant||/(?:leaves|sapling|grass|flower|seed|mushroom|coral|vines?|lichen|cactus|snow|ice|clay|dirt|mud|sand|_log$|_wood$|ore|moss|dripstone|amethyst_cluster|amethyst_bud|pebble|sponge|ore_|kelp|water|lava|bedrock)/.test(id)))return 'nature';
 return block?'building':'materials';
}

