// A common palette for pigments, glass, panes and construction shapes.
import {portalColors} from '../world/portals.js?v=portal1';
export const DYE_COLORS=Object.freeze(portalColors.map(([key,name,,hex])=>Object.freeze({key,name,hex,dye:'dye_'+key,glass:'stained_glass_'+key,pane:'stained_pane_'+key})));
export const DYE_NAMES=Object.freeze(Object.fromEntries(DYE_COLORS.map(c=>[c.dye,c.name+' Dye'])));
const glassById=new Map(DYE_COLORS.map(c=>[c.glass,c]));
const paneById=new Map(DYE_COLORS.map(c=>[c.pane,c]));
const dyeById=new Map(DYE_COLORS.map(c=>[c.dye,c]));
export const isDye=id=>dyeById.has(id);
export const isStainedGlass=id=>glassById.has(id);
export const isStainedPane=id=>paneById.has(id);
export const isGlassMaterial=id=>id==='glass_block'||isStainedGlass(id);
export const isFullGlassBlock=id=>id==='glass_block'||id==='glass_block_solo'||isStainedGlass(id)||(typeof id==='string'&&id.endsWith('_slab_double')&&isGlassMaterial(id.slice(0,-12)));
export const isGlassBuilding=id=>isFullGlassBlock(id)||(typeof id==='string'&&(id.startsWith('glass_block_')||id.startsWith('stained_glass_'))&&/_(slab|stairs)(?:_|$)/.test(id)&&isGlassMaterial(id.replace(/_(slab|stairs)(?:_.*)?$/,'')));
export const DYE_PLANTS=new Set(['wildflower','sunflower','fern','pink_petals','amber_blossom','blue_bells','creampetals','shelf_mushroom','pale_moss','autumn_shrub']);
const direct=[
 ['white','creampetals'],['silver','pale_moss'],['black','coal',1],['black','charcoal',1],['red','wildflower'],['red','wildberry',1],
 ['orange','amber_blossom'],['yellow','sunflower'],['green','fern'],['green','cactus'],['blue','blue_bells'],['pink','pink_petals'],['violet','shelf_mushroom'],['brown','autumn_shrub'],['brown','dirt',1],
];
const mixes=[['gray','black','white'],['silver','gray','white'],['orange','red','yellow'],['lime','green','yellow'],['cyan','green','blue'],['sky','blue','white'],['violet','red','blue'],['magenta','violet','pink'],['pink','red','white']];
export function dyeRecipes(){
 return [
  ...direct.map(([c,source,count=2])=>['dye_'+c,count,[source],true]),
  ...mixes.map(([c,a,b])=>['dye_'+c,2,['dye_'+a+' dye_'+b],true]),
  ...DYE_COLORS.flatMap(c=>[
   [c.glass,8,['glass_block glass_block glass_block','glass_block '+c.dye+' glass_block','glass_block glass_block glass_block']],
   [c.glass,1,['glass_block '+c.dye],true],
   [c.pane,16,[Array(3).fill(c.glass).join(' '),Array(3).fill(c.glass).join(' ')]],
   ['color_block_'+c.key,4,['stone '+c.dye],true]
  ])
 ];
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const shade=(color,f,b=0)=>'rgb('+rgb(color).map(v=>Math.max(0,Math.min(255,Math.round(v*f+b)))).join(',')+')';
export function drawDyeItem(id,g){
 const c=dyeById.get(id);if(!c)return false;
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 // Pixel-art pigment pile in a tiny paper sachet, same icon for inventory and drops.
 fill(4,5,8,9,'#292328');fill(3,8,10,5,'#292328');fill(4,6,8,7,shade(c.hex,.68));fill(5,5,6,7,c.hex);
 fill(6,4,4,2,shade(c.hex,1.12,12));fill(6,6,3,2,shade(c.hex,1.15,12));fill(5,12,6,1,shade(c.hex,.55));
 fill(4,9,1,2,shade(c.hex,.8));fill(11,9,1,2,shade(c.hex,.75));return true;
}
export function drawStainedGlassTile(id,g,glow=false){
 const c=glassById.get(id)??paneById.get(id)??paneById.get(id.replace(/_edge$/,''));
 if(!c||glow)return false;
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 g.clearRect(0,0,16,16);
 if(id.endsWith('_edge')){fill(0,0,16,16,shade(c.hex,.75,12));return true;}
 // Store tinted transparent pixels; the terrain shader uses the existing
 // stable screen-space coverage mask rather than coarse texture holes.
 fill(0,0,16,1,shade(c.hex,.85,22));fill(0,15,16,1,shade(c.hex,.57,12));
 fill(0,1,1,14,shade(c.hex,.85,22));fill(15,1,1,14,shade(c.hex,.57,12));
 fill(1,1,14,14,'rgba('+rgb(c.hex).join(',')+',.32)');
 for(let i=0;i<5;i++)fill(2+i,8-i,1,1,shade(c.hex,1.03,65));
 return true;
}
