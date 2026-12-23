// Visual smoke palettes: selected from the actual block/smelting input,
// not an arbitrary shared black smoke. Furnace fuel is used when no item is cooking.
const preset=(label,start,end,opacity,growth,buoyancy,life,shape,warm=0)=>Object.freeze({label,start,end,opacity,growth,buoyancy,life,shape,warm});
const PALE=preset('white',.76,.94,.65,.91,1.14,.76,0,.005);
const FOLIAGE=preset('leaf grey',.29,.46,.84,1.06,1.07,.92,0,.025);
const LOG=preset('wood grey',.22,.39,.85,1,1,1,1,.018);
const RESIN=preset('resin grey',.18,.34,.85,1.06,.96,1.04,1,.03);
const PALE_LOG=preset('pale wood grey',.30,.47,.80,.96,1.04,.95,1,.01);
const DRY=preset('dry grey',.42,.62,.70,.88,1.19,.78,0,.042);
const PROCESSED=preset('dark grey',.19,.35,.84,1.06,.94,1.08,1,.025);
const MINERAL=preset('mineral grey',.30,.48,.82,.85,.95,.90,1,0);
const SOOT=preset('black',.047,.14,.91,1.11,.83,1.15,2,.012);
const NEUTRAL=preset('grey',.36,.56,.76,1,1,1,1,.008);
const name=v=>typeof v==='string'?v.toLowerCase():'';
export function smokeProfile(material,fuel=null){
 const id=name(material)||name(fuel);
 if(/coal|charcoal|tar|pitch|oil|rubber/.test(id))return SOOT;
 if(/^(sand|red_sand|glass_block|clay|clay_ball|snow_block|water|ice)(?:$|_)/.test(id))return PALE;
 if(/leaves|needles|sapling|berry|moss|fern|flower|petals|sprout|foliage/.test(id))return FOLIAGE;
 if(/grass|tuft|shrub|bamboo|stick|fiber|reed/.test(id))return DRY;
 if(/(?:pine|spruce|cedar)_log/.test(id))return RESIN;
 if(/(?:birch|poplar|pale_oak)_log/.test(id))return PALE_LOG;
 if(/(?:^|_)log(?:$|_)|mushroom_stem/.test(id))return LOG;
 if(/plank|fence|slab|stair|timber|wood/.test(id))return PROCESSED;
 if(/ore|iron|stone|cobble|brick|metal|slag|copper/.test(id))return MINERAL;
 return NEUTRAL;
}
