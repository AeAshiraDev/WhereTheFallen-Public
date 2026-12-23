import {BUILDING_MATERIALS} from './building-shapes.js?v=3';
import {BUILDING_FIXTURES,buildingFixtureInfo} from './building-fixtures.js?v=1';
import {pixelBox} from './furniture-pixel-art.js?v=allshape1';
export const STONECUTTER='stonecutter';
export const STONECUTTER_TILES=['cutter_base','cutter_table','cutter_blade'];
const recipes=new Map();
function register(input,output,count=1){
 if(!recipes.has(input))recipes.set(input,new Map());
 recipes.get(input).set(output,Object.freeze({input,output,count}));
}
for(const [id] of BUILDING_MATERIALS)if(!id.endsWith('_planks')&&id!=='bamboo_mosaic'){
 register(id,id+'_slab',2);register(id,id+'_stairs');
}
for(const f of BUILDING_FIXTURES){
 const s=buildingFixtureInfo(f.id);
 if(s.kind==='wall')register(s.base,f.id);
}
for(const [input,output] of [['stone','stone_brick'],['stone','chiseled_stone_brick'],['stone_brick','chiseled_stone_brick'],['granite','polished_granite'],['basalt','polished_basalt'],['sandstone','cut_sandstone']])register(input,output);
export const cutterInputs=Object.freeze([...recipes.keys()]);
export const cutterRecipes=id=>[...recipes.get(id)?.values()??[]];
export const cutterRecipe=(input,output)=>recipes.get(input)?.get(output);
const boxes=[
 pixelBox([0,0,0,1,.5625,1],{all:'cutter_base'}),
 pixelBox([0,.5625,0,1,.6875,1],{all:'cutter_table'}),
 pixelBox([.1875,.6875,.4375,.8125,.875,.5625],{all:'cutter_blade'}),
 pixelBox([.3125,.875,.4375,.6875,.9375,.5625],{all:'cutter_blade'}),
 pixelBox([.4375,.9375,.4375,.5625,1,.5625],{all:'cutter_blade'})
];
export const cutterMesh={dir:0,bounds:[0,0,0,1,1,1],boxes};
export function drawCutterTile(id,g,glow=false){
 if(glow||!STONECUTTER_TILES.includes(id))return false;
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(id==='cutter_base'){
 r('#4c514f',0,0,16,16);r('#78837b',1,1,14,14);r('#343e3d',2,2,12,12);r('#65736c',3,3,10,10);
 for(let x=4;x<12;x+=3)r('#404b48',x,5,1,6);
 r('#a6aca0',0,0,16,1);r('#273331',0,15,16,1);
 }else if(id==='cutter_table'){
 r('#505b5d',0,0,16,16);r('#95a2a0',1,1,14,14);r('#707e7c',2,2,12,12);
 for(let y=3;y<14;y+=3)r('#8f9b97',2,y,12,1);
 r('#2c3436',2,7,12,2);for(const x of [2,13])for(const y of [2,13])r('#e0d6b5',x,y,1,1);
 }else{
 r('#7d9293',0,0,16,16);r('#b5c6c4',1,1,14,14);r('#657a7d',3,3,10,10);
 r('#d6dedd',6,6,4,4);r('#34494a',7,7,2,2);
 for(const x of [0,5,10,15])r('#eaf0e6',x,0,1,3);
 }return true;
}

