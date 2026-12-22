// Original masonry textures designed around the existing 16px block atlas.
export const MASONRY=[
 ['brick_block','Brick Block','brick_block'],
 ['stone_brick','Stone Brick','stone_brick'],
 ['cracked_stone_brick','Cracked Stone Brick','cracked_stone_brick'],
 ['mossy_stone_brick','Mossy Stone Brick','mossy_stone_brick'],
 ['chiseled_stone_brick','Chiseled Stone Brick','chiseled_stone_brick'],
 ['polished_granite','Polished Granite','polished_granite'],
 ['polished_basalt','Polished Basalt','basalt_cut'],
 ['cut_sandstone','Cut Sandstone','sandstone_cut'],
];
export const MASONRY_IDS=new Set(MASONRY.map(([id])=>id));
export const MASONRY_ITEMS=Object.freeze({clay_ball:'Clay Ball',brick:'Brick'});
export const masonryRecipes=()=>[
 ['clay_ball',4,['clay']],
 ['clay',1,['clay_ball clay_ball','clay_ball clay_ball']],
 ['brick_block',1,['brick brick','brick brick']],
 ['stone_brick',4,['stone stone','stone stone']],
 ['mossy_stone_brick',1,['stone_brick moss_block'],true],
 ['chiseled_stone_brick',1,['stone_brick_slab','stone_brick_slab']],
 ['polished_granite',4,['granite granite','granite granite']],
 ['polished_basalt',4,['basalt basalt','basalt basalt']],
 ['cut_sandstone',4,['sandstone sandstone','sandstone sandstone']],
];
const noise=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663))>>>0)%7;
export function drawMasonryTile(id,g,glow=false){
 if(glow||!['brick_block','stone_brick','cracked_stone_brick','mossy_stone_brick','chiseled_stone_brick','polished_granite'].includes(id))return false;
 const r=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 if(id==='chiseled_stone_brick'){
  r('#525a54',0,0,16,16);r('#9b9f91',1,1,14,14);r('#696f66',2,2,12,12);
  r('#b0ad99',3,3,10,1);r('#414b47',3,12,10,1);r('#7f8578',4,4,8,8);
  for(let y=4;y<12;y++)for(let x=4;x<12;x++)if(Math.abs(x-7.5)+Math.abs(y-7.5)<3.6)r('#454f4b',x,y,1,1);
  r('#bcbba6',7,7,2,2);return true;
 }
 if(id==='polished_granite'){
  r('#806158',0,0,16,16);r('#c4a28e',0,0,16,1);r('#b18c79',1,1,14,14);
  for(let y=1;y<15;y++)for(let x=1;x<15;x++)if(noise(x,y)<2)r(noise(x,y)===0?'#967466':'#ccaa96',x,y,1,1);
  r('#674f49',0,15,16,1);r('#795e56',15,1,1,14);return true;
 }
 const brick=id==='brick_block',moss=id==='mossy_stone_brick';
 const palette=brick?['#643c36','#9f6550','#ae7058','#c28568','#dbc0a1']:['#4d5650','#737d73','#859087','#a1ab9c','#b9c0ae'];
 r(palette[0],0,0,16,16);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const row=Math.floor(y/4),u=(x+(row%2)*4)%8,v=y%4;
  if(v===3||u===7)continue;
  const n=noise(x,y),i=v===0?3:v===2?1:n===0?1:n===1?3:2;
  r(moss&&((y>7&&noise(Math.floor(x/3),Math.floor(y/2))<2)||(x<3&&y>3&&n<4))?['#495d43','#61764e','#77965a'][n%3]:palette[i],x,y,1,1);
 }
 if(id==='cracked_stone_brick'){
  // Interrupted mortar and irregular cracks with chipped edges.
  const path=[[2,0],[3,1],[3,2],[4,3],[6,4],[6,5],[7,6],[6,7],[6,8],[8,9],[9,10],[8,11],[9,12],[11,13],[11,14],[12,15]];
  for(const [x,y] of path){r('#333c39',x,y,1,1);if(x<15)r('#59625c',x+1,y,1,1);}
  for(const [x,y] of [[7,6],[8,5],[9,4],[10,4],[6,8],[5,9],[4,9],[3,10]])r('#46514b',x,y,1,1);
 }
 return true;
}
export function drawMasonryItem(id,g){
 if(!Object.hasOwn(MASONRY_ITEMS,id))return false;
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(id==='clay_ball'){r('#444b57',4,3,8,10);r('#677383',3,5,10,6);r('#a0abb5',4,4,8,6);r('#ced3d3',5,4,4,2);r('#7b8791',6,11,5,1);}
 else{r('#583731',2,6,12,7);r('#a9654e',3,5,10,6);r('#ce8a68',4,4,8,2);r('#7f493c',3,10,10,2);r('#e1b294',4,6,4,1);}
 return true;
}
