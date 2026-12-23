import {DYE_COLORS} from './dye-colors.js?v=1';
import {WOOD_FAMILIES,BUILDING_ONLY_WOODS} from './wood-families.js?v=1';
// Decorative shapes use the same 16px box geometry, hitboxes and textures as existing slabs.
const rows=[];
const box=(bounds,tile=null)=>({bounds,tile});
const add=(id,name,base,boxes,recipes=[],catalogOnly=false,directions=1)=>rows.push({id,name,base,boxes,recipes,catalogOnly,directions});
for(const c of DYE_COLORS){
 const wool=c.key+'_wool';
 add(c.key+'_carpet',c.name+' Carpet',wool,[box([0,0,0,1,1/16,1])],[[c.key+'_carpet',3,[wool+' '+wool]]]);
 add(c.key+'_banner',c.name+' Banner',wool,[box([7/16,0,8/16,9/16,1,10/16],'oak_planks'),box([2/16,14/16,6/16,14/16,15/16,9/16],'oak_planks'),box([3/16,2/16,6/16,13/16,14/16,7/16])],[[c.key+'_banner',1,[wool+' '+wool+' '+wool,wool+' '+wool+' '+wool,'. stick .']]],false,4);
}
for(const [id,name,base,bar,recipe] of [
 ['rail','Rail','iron_block','iron_block',['iron_ingot . iron_ingot','iron_ingot stick iron_ingot','iron_ingot . iron_ingot']],
 ['powered_rail','Powered Rail','gold_block','gold_block',['gold_ingot . gold_ingot','gold_ingot stick gold_ingot','gold_ingot redstone gold_ingot']],
 ['detector_rail','Detector Rail','iron_block','redstone_block',['iron_ingot . iron_ingot','iron_ingot stone_pressure_plate iron_ingot','iron_ingot redstone iron_ingot']],
 ['activator_rail','Activator Rail','iron_block','copper_block',['iron_ingot stick iron_ingot','iron_ingot redstone_torch iron_ingot','iron_ingot stick iron_ingot']]
]){
 const geom=[];for(let z=0;z<16;z+=4)geom.push(box([1/16,0,z/16,15/16,1/16,(z+2)/16],'oak_planks'));
 for(const x of [3/16,11/16])geom.push(box([x,1/16,0,x+2/16,2/16,1],bar));
 add(id,name,base,geom,[[id,id==='rail'?16:6,recipe]],true,2);
}
for(const [id,name,base] of [...[...WOOD_FAMILIES,...BUILDING_ONLY_WOODS].map(([key,name])=>[key,name,key+'_planks']),['stone','Stone','stone'],['polished_blackstone','Polished Blackstone','polished_blackstone']]){
 add(id+'_pressure_plate',name+' Pressure Plate',base,[box([1/16,0,1/16,15/16,1/16,15/16])],[[id+'_pressure_plate',1,[base+' '+base]]],true);
 add(id+'_button',name+' Button',base,[box([5/16,0,6/16,11/16,2/16,10/16])],[[id+'_button',1,[base]]],true,2);
}
for(const [id,name,base,mat] of [['light_weighted_pressure_plate','Light Weighted Pressure Plate','gold_block','gold_ingot'],['heavy_weighted_pressure_plate','Heavy Weighted Pressure Plate','iron_block','iron_ingot']]){
 add(id,name,base,[box([1/16,0,1/16,15/16,1/16,15/16])],[[id,1,[mat+' '+mat]]],true);
}
for(const [id,name,base] of [['candle','Candle','white_wool'],...DYE_COLORS.map(c=>[c.key+'_candle',c.name+' Candle',c.key+'_wool'])]){
 add(id,name,base,[box([6/16,0,6/16,10/16,7/16,10/16]),box([7/16,7/16,7/16,9/16,8/16,9/16],'coal_block')],id==='candle'?[[id,1,['string','honeycomb']]]:[[id,1,['candle dye_'+id.replace('_candle','')],true]],true);
}
add('flower_pot','Flower Pot','terra_cotta',[box([5/16,0,5/16,11/16,2/16,11/16]),box([5/16,2/16,5/16,11/16,6/16,6/16]),box([5/16,2/16,10/16,11/16,6/16,11/16]),box([5/16,2/16,6/16,6/16,6/16,10/16]),box([10/16,2/16,6/16,11/16,6/16,10/16])],[['flower_pot',1,['brick . brick','. brick .']]],true);
add('decorated_pot','Decorated Pot','terra_cotta',[box([4/16,0,4/16,12/16,2/16,12/16]),box([3/16,2/16,3/16,13/16,12/16,13/16]),box([5/16,12/16,5/16,11/16,15/16,11/16])],[['decorated_pot',1,['. brick .','brick . brick','. brick .']]],true);
add('redstone_repeater','Redstone Repeater','stone',[box([1/16,0,1/16,15/16,2/16,15/16]),box([3/16,2/16,3/16,5/16,6/16,5/16],'redstone_block'),box([11/16,2/16,11/16,13/16,6/16,13/16],'redstone_block')],[],true,4);
add('redstone_comparator','Redstone Comparator','stone',[box([1/16,0,1/16,15/16,2/16,15/16]),box([3/16,2/16,3/16,5/16,6/16,5/16],'redstone_block'),box([11/16,2/16,3/16,13/16,6/16,5/16],'redstone_block'),box([7/16,2/16,11/16,9/16,6/16,13/16],'redstone_block')],[],true,4);
add('lever','Lever','cobble',[box([5/16,0,4/16,11/16,3/16,12/16]),box([7/16,3/16,7/16,9/16,10/16,9/16],'oak_planks')],[['lever',1,['stick','cobble']]],true,4);
add('redstone_torch','Redstone Torch','oak_planks',[box([7/16,0,7/16,9/16,8/16,9/16]),box([6/16,8/16,6/16,10/16,10/16,10/16],'redstone_block')],[['redstone_torch',1,['redstone','stick']]],true);
add('lightning_rod','Lightning Rod','copper_block',[box([5/16,0,5/16,11/16,3/16,11/16]),box([7/16,3/16,7/16,9/16,1,9/16]),box([6/16,13/16,6/16,10/16,1,10/16])],[['lightning_rod',1,['copper_ingot','copper_ingot','copper_ingot']]],true);
add('end_rod','End Rod','quartz_block',[box([5/16,0,5/16,11/16,2/16,11/16]),box([7/16,2/16,7/16,9/16,1,9/16])],[],true);

for(const [id,name,base,boxes,preview] of [
 ['moss_carpet','Moss Carpet','moss_block',[box([0,0,0,1,1/16,1])],false],
 ['snow_layer','Snow Layer','snow_block',[box([0,0,0,1,2/16,1])],true],
 ['lily_pad','Lily Pad','oak_leaves',[box([1/16,0,1/16,14/16,1/16,14/16],'moss_block')],true],
 ['chain','Chain','iron_block',[box([7/16,0,7/16,9/16,1,9/16]),...Array.from({length:4},(_,i)=>box([6/16,i*4/16,6/16,10/16,(i*4+2)/16,10/16]))],false],
 ['amethyst_cluster','Amethyst Cluster','amethyst_block',[box([3/16,0,3/16,7/16,9/16,7/16]),box([9/16,0,4/16,12/16,12/16,7/16]),box([6/16,0,10/16,10/16,7/16,14/16])],false],
 ['small_amethyst_bud','Small Amethyst Bud','amethyst_block',[box([6/16,0,6/16,10/16,4/16,10/16])],false],
 ['medium_amethyst_bud','Medium Amethyst Bud','amethyst_block',[box([4/16,0,5/16,8/16,6/16,9/16]),box([9/16,0,8/16,12/16,5/16,12/16])],false],
 ['large_amethyst_bud','Large Amethyst Bud','amethyst_block',[box([4/16,0,3/16,8/16,10/16,7/16]),box([8/16,0,8/16,12/16,7/16,12/16])],false],
 ['pointed_dripstone','Pointed Dripstone','dripstone_block',[box([4/16,0,4/16,12/16,4/16,12/16]),box([5/16,4/16,5/16,11/16,8/16,11/16]),box([6/16,8/16,6/16,10/16,12/16,10/16]),box([7/16,12/16,7/16,9/16,1,9/16])],true],
 ['turtle_egg','Turtle Egg','bone_block',[box([5/16,0,5/16,11/16,5/16,11/16]),box([6/16,5/16,6/16,10/16,7/16,10/16])],true],
 ['sniffer_egg','Sniffer Egg','red_sandstone',[box([3/16,0,3/16,13/16,9/16,13/16]),box([5/16,9/16,5/16,11/16,13/16,11/16],'moss_block')],true],
 ['frogspawn','Frogspawn','slime_block',[box([1/16,0,1/16,15/16,1/16,15/16])],true],
 ['sea_pickle','Sea Pickle Cluster','moss_block',[box([5/16,0,5/16,8/16,5/16,8/16]),box([9/16,0,9/16,12/16,7/16,12/16]),box([9/16,7/16,9/16,12/16,8/16,12/16],'glowstone')],true],
 ['campfire','Campfire','oak_log',[box([0,0,1/16,1,3/16,4/16],'oak_log'),box([0,0,12/16,1,3/16,15/16],'oak_log'),box([1/16,3/16,0,4/16,6/16,1],'oak_log'),box([12/16,3/16,0,15/16,6/16,1],'oak_log'),box([5/16,1/16,5/16,11/16,3/16,11/16],'coal_block')],true],
 ['soul_campfire','Soul Campfire','soul_soil',[box([0,0,1/16,1,3/16,4/16],'oak_log'),box([0,0,12/16,1,3/16,15/16],'oak_log'),box([1/16,3/16,0,4/16,6/16,1],'oak_log'),box([12/16,3/16,0,15/16,6/16,1],'oak_log'),box([5/16,1/16,5/16,11/16,3/16,11/16])],true],
 ['soul_torch','Soul Torch','oak_planks',[box([7/16,0,7/16,9/16,10/16,9/16]),box([6/16,10/16,6/16,10/16,13/16,10/16],'diamond_block')],true],
 ['soul_lantern','Soul Lantern','iron_block',[box([4/16,0,4/16,12/16,2/16,12/16]),box([5/16,2/16,5/16,11/16,9/16,11/16],'diamond_block'),box([4/16,9/16,4/16,12/16,11/16,12/16]),box([7/16,11/16,7/16,9/16,14/16,9/16])],true],
 ['armor_stand','Armor Stand','oak_planks',[box([2/16,0,2/16,14/16,1/16,14/16],'smooth_stone'),box([5/16,1/16,7/16,7/16,7/16,9/16]),box([9/16,1/16,7/16,11/16,7/16,9/16]),box([7/16,7/16,7/16,9/16,1,9/16]),box([3/16,12/16,7/16,13/16,14/16,9/16])],true],
 ['lectern','Lectern','oak_planks',[box([2/16,0,2/16,14/16,2/16,14/16]),box([6/16,2/16,6/16,10/16,11/16,10/16]),box([1/16,11/16,2/16,15/16,13/16,14/16]),box([3/16,13/16,4/16,13/16,14/16,12/16],'white_wool')],true],
 ['hanging_sign','Hanging Sign','oak_planks',[box([3/16,3/16,7/16,13/16,11/16,9/16]),box([4/16,11/16,7/16,5/16,1,9/16],'iron_block'),box([11/16,11/16,7/16,12/16,1,9/16],'iron_block')],true],
 ['trapped_chest','Trapped Chest','oak_planks',[box([1/16,0,1/16,15/16,13/16,15/16]),box([1/16,10/16,1/16,15/16,15/16,15/16],'chest_top'),box([6/16,9/16,0,10/16,12/16,1/16],'redstone_block')],true],
 ['ender_chest','Ender Chest','obsidian',[box([1/16,0,1/16,15/16,13/16,15/16]),box([1/16,11/16,1/16,15/16,15/16,15/16],'crying_obsidian'),box([6/16,9/16,0,10/16,12/16,1/16],'gold_block')],true],
 ['cake','Cake','white_wool',[box([1/16,0,1/16,15/16,6/16,15/16],'oak_planks'),box([1/16,6/16,1/16,15/16,8/16,15/16]),...[[3,3],[9,5],[5,11],[11,11]].map(([x,z])=>box([x/16,8/16,z/16,(x+2)/16,9/16,(z+2)/16],'red_wool'))],true],
 ['end_portal_frame','End Portal Frame','end_stone',[box([0,0,0,1,11/16,1]),box([1/16,11/16,1/16,15/16,13/16,15/16],'prismarine')],true]
])add(id,name,base,boxes,[],preview,['armor_stand','hanging_sign','lectern','trapped_chest','ender_chest'].includes(id)?4:1);
export const DECOR_SHAPES=Object.freeze(rows);
export const decorRecipes=()=>rows.flatMap(r=>r.recipes);
export function rotateDecorBox(bounds,d){let [x,y,z,X,Y,Z]=bounds;for(let k=0;k<d;k++)[x,z,X,Z]=[1-Z,x,1-z,X];return [x,y,z,X,Y,Z];}
