// Original terrain motifs derived from Wildgrid's canonical art, never used by icons.
const GROUPS={
  turf:['grass_block_top','grass_block_side'],
  soil:['dirt','sand','red_sand','terra_cotta','tilled_soil','mud'],
  rock:['stone','coal_ore','iron_ore','granite','limestone','calcite','gravel','sulfur'],
  frost:['snow_block','packed_ice'],
  courses:['cobblestone','deep_rock','sandstone','shale','slate','basalt','cinnabar','dripstone_block'],
  bark:['oak_log','poplar_log','pine_log','birch_log','cherry_log','pale_oak_log','acacia_log','jungle_log','dark_oak_log','mangrove_log','mushroom_stem'],
  boards:['oak_planks','poplar_planks','pine_planks'],
  needles:['oak_leaves','red_poplar_leaves','orange_poplar_leaves','yellow_poplar_leaves','pine_leaves','birch_leaves','cherry_leaves','pale_oak_leaves','acacia_leaves','jungle_leaves','dark_oak_leaves','mangrove_leaves'],
};
const material=new Map(Object.entries(GROUPS).flatMap(([group,tiles])=>tiles.map(tile=>[tile,group])));
// Only textures without a structural direction can rotate and mirror. Courses,
// timber, pans, trunk faces, and furrows are in the block's authored orientation.
const joined=new Set([...GROUPS.courses,...GROUPS.boards,...GROUPS.bark,'grass_block_side','terra_cotta','tilled_soil','packed_ice']);
const softGrain=new Set(['sand','red_sand']);
const suffix=/~([1-3])$/;
const seedOf=key=>{let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);return h>>>0;};
const hash=(x,y,z,seed)=>{
  let h=seed ^ Math.imul(x|0,0x6417ade3) ^ Math.imul(y|0,0x9e3779b1) ^ Math.imul(z|0,0x85ebca6b);
  h=Math.imul(h^(h>>>16),0x7feb352d); h=Math.imul(h^(h>>>15),0x846ca68b); return (h^(h>>>16))>>>0;
};
const mod=(x,n)=>((x%n)+n)%n;
const dihedral=Array.from({length:8},(_,k)=>Object.freeze(Array.from({length:4},(_,i)=>mod((k>=4?1-i:i)+(k&3),4))));
const identity=dihedral[0];
const faces=new Map(['right','left','front','back','top','bottom'].map((f,i)=>[f,i]));
const registry=new Map([...material.keys()].map(name=>[name,{
  seed:seedOf(name), joined:joined.has(name), faces:[
    Object.freeze({name,slot:0}),
    ...[1,2,3].map(slot=>Object.freeze({name:name+'~'+slot,slot})),
  ].map(tile=>dihedral.map(cornerOrder=>Object.freeze({...tile,cornerOrder}))),
}]));
export function terrainVariantBase(name){
  const match=suffix.exec(name);
  if(!match)return null;
  const base=name.slice(0,-2);
  return material.has(base)?base:null;
}
export const isTerrainVariant=name=>terrainVariantBase(name)!==null;
export function terrainVariantNames(names){
  return [...new Set(names)].flatMap(name=>material.has(name)?[name+'~1',name+'~2',name+'~3']:[]);
}
export function appendTerrainVariants(names){return [...new Set([...names,...terrainVariantNames(names)])];}
const fixedBlocks=new Set(['crafting_table','camp_bunk','furnace','chest','torch']);
export function terrainFaceTile(base,face,x,y,z,blockType=base){
  const info=registry.get(base), f=faces.get(face)??0;
  if(!info||fixedBlocks.has(blockType))return {name:base,slot:0,cornerOrder:identity};
  const h=hash(x,y,z,info.seed ^ Math.imul(f+1,0x45d9f3b));
  const orientation=info.joined?0:(h>>>9)&7;
  return info.faces[h&3][orientation];
}
// Compile the invariant tile/face rules once per mesh material. Only the
// world-coordinate hash (and its original UV transform) varies per voxel.
export function makeTerrainFacePicker(base,face,blockType=base){
  const info=registry.get(base);
  if(!info||fixedBlocks.has(blockType)){
    const tile={name:base,slot:0,cornerOrder:identity};return ()=>tile;
  }
  const seed=info.seed ^ Math.imul((faces.get(face)??0)+1,0x45d9f3b);
  return info.joined?(x,y,z)=>info.faces[hash(x,y,z,seed)&3][0]:(x,y,z)=>{
    const h=hash(x,y,z,seed);return info.faces[h&3][(h>>>9)&7];
  };
}
const settings={
  turf:{light:[3,5,1],dark:[-4,-3,0],gain:8},
  soil:{light:[6,2,-2],dark:[-3,-2,3],gain:8},
  rock:{light:[1,3,5],dark:[1,-2,-3],gain:7},
  courses:{light:[3,1,0],dark:[-2,-1,1],gain:4},
  frost:{light:[-2,2,6],dark:[-3,1,3],gain:5},
  bark:{light:[6,1,-2],dark:[1,-2,4],gain:7},
  boards:{light:[5,2,0],dark:[1,-2,4],gain:6},
  needles:{light:[0,6,4],dark:[-3,-3,1],gain:8},
};
const clamp=channel=>Math.max(0,Math.min(255,channel));
export function deriveTerrainVariant(original,name){
  const base=terrainVariantBase(name);
  if(!base||original.length!==1024)return null;
  const slot=Number(name.at(-1)), group=material.get(base), cfg=settings[group];
  const seed=registry.get(base).seed ^ Math.imul(slot,0x51a7d119);
  const pixels=new Uint8ClampedArray(original);
  if(softGrain.has(base)){
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const i=(y*16+x)*4;if(!original[i+3])continue;
      // Blending a little shuffled fine grain gives variants without adding
      // conspicuous ridges, clumps or differently colored tile boundaries.
      const random=hash(x,y,slot,seed), delta=(random%9)-4;
      const shift=slot===2?-1:slot===1?1:0;
      const f=(random>>>9)&15;
      const xx=(x+(f&3))&15,yy=(base==='sandstone'?y:y+(f>>>2))&15;
      const j=(yy*16+xx)*4;
      for(let c=0;c<3;c++)pixels[i+c]=clamp(Math.round(original[i+c]*.8+original[j+c]*.2+delta+shift));
    }
    return pixels;
  }
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const i=(y*16+x)*4;
    if(!pixels[i+3])continue;
    const vertical=group==='bark', band=joined.has(base)&&!vertical;
    const off=hash(x>>2,y>>2,0,seed)&3;
    const xx=mod(x+(seed&15),16), yy=mod(y+((seed>>>4)&15),16);
    let detail;
    if(group==='needles'){
      detail=(hash(xx>>1,yy>>1,slot,seed)%7)-3;
    }else if(slot===1){
      // Jagged ridges: wood grain is vertical and sediment/plank seams horizontal.
      const ridge=mod(vertical?xx+((yy>>2)&1):band?yy+((xx>>2)&1):xx+yy*2+((yy>>2)&1),11);
      detail=ridge===1?cfg.gain:ridge===2?-cfg.gain:0;
    }else if(slot===2){
      // Sparse pairs of mineral flecks or colored leaf/soil highlights.
      const col=vertical?xx>>1:xx, row=band?yy>>1:yy;
      const g=hash(col,row,1,seed)&31;
      detail=g===0?cfg.gain+6:g===1?-cfg.gain-4:0;
    }else{
      // Low-contrast cloud/strata clusters anchored to the material's directional axis.
      const cluster=vertical?hash(xx>>1,yy>>3,2,seed):band?hash(xx>>3,yy>>1,2,seed):hash(xx>>2,yy>>2,2,seed);
      detail=((cluster&7)-4)*2+(off===0?4:0);
    }
    const source=[original[i],original[i+1],original[i+2]];
    // Preserve the dark seams of logs/planks and the turf/soil silhouette.
    const luma=(source[0]*54+source[1]*183+source[2]*19)>>8;
    if(luma<67)detail*=.45;
    const tint=slot===1?cfg.light:slot===2?cfg.dark:slot===3&&off<2?cfg.light:cfg.dark;
    // Match the canonical first/last two texels on every edge. Variants
    // differ only inside the tile, so no restart line at a neighboring block.
    const fade=joined.has(base)?Math.max(0,Math.min(1,(Math.min(x,y,15-x,15-y)-1)/3)):1;
    for(let c=0;c<3;c++)pixels[i+c]=clamp(source[c]+(detail+tint[c])*fade);
  }
  return pixels;
}
export function paintTerrainVariant(context,name,destX,destY,sourceX,sourceY){
  if(!isTerrainVariant(name))return false;
  const image=context.getImageData(sourceX,sourceY,16,16);
  image.data.set(deriveTerrainVariant(image.data,name));
  context.putImageData(image,destX,destY);
  return true;
}

