import {CITY_TERRAIN,CITY_GROUND} from './abandoned-city.js?v=1';
import {FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {CAVERN_MOUTHS} from './cave-mouth.js?v=2';
// Procedural biome selection for Wildgrid. Climate is coupled to real shapes;
// related biomes share contiguous thickets, slopes, shores or ocean basins.
import {makeShape,shapeAt} from './overworld-shape.js?v=3';
import {warpedContinents,CONTINENTS,CONTINENT_SEA} from './continents.js?v=mountainranges2-frontier1';
import {makeWideRegions,WIDE_REGIONS} from './wide-regions.js?v=1';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {SKY_RUINS_RARE,isSkyRuins,createSkyRuins} from './sky-ruins.js?v=overworld1024';
import {CAVERN_LAB,CAVERN_VARIETY} from "./organic-gallery.js?v=2";
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const hash=(x,z,s)=>{let n=Math.imul(x^s,0x85ebca6b)^Math.imul(z,0x27d4eb2f);n=Math.imul(n^(n>>>15),0x2c1b3c6d);return ((n^(n>>>16))>>>0)/4294967295;};
export function biomeNoise(x,z,size,salt){
 const a=Math.floor(x/size),b=Math.floor(z/size), u=x/size-a,v=z/size-b;
 const p=u*u*(3-2*u),q=v*v*(3-2*v);
 const x0=hash(a,b,salt),x1=hash(a+1,b,salt),z0=hash(a,b+1,salt),z1=hash(a+1,b+1,salt);
 return (x0+(x1-x0)*p)*(1-q)+(z0+(z1-z0)*p)*q;
}
export function pickBiome(s,x,z){
 const {height:h,temperature:t,humidity:w,continentalness:c,erosion:e,ridge:r,waterY,snowline}=s;
 const patch=biomeNoise(x,z,92,39),sub=biomeNoise(x,z,61,114),pocket=biomeNoise(x,z,220,151);
 if(s.tallOverworld){
   if(s.channel)return t<-.35?'frozen_river':'river';
   if(waterY!=null&&waterY>h){
     const deep=waterY-h>=19;
     if(t<-.45)return deep?'deep_frozen_ocean':'frozen_ocean';
     if(t<-.17)return deep?'deep_cold_ocean':'cold_ocean';
     if(t>.36&&!deep)return 'warm_ocean';
     if(t>.2)return deep?'deep_lukewarm_ocean':'lukewarm_ocean';
     return deep?'deep_ocean':'ocean';
   }
   if(h>=s.snowline)return t<-.25?'frozen_peaks':'jagged_peaks';
   if(s.frontier){
     if(s.region==='plains')return 'plains';
     if(s.region==='canyon'&&h<175)return 'badlands';
     if(h>175&&s.steep>.51)return t<-.30?'snowy_slopes':'stony_peaks';
     if(h>190)return t<-.30?'grove':'windswept_forest';
     if(h>111&&s.fantasy>.41&&t<.37){
       if(t<-.12)return 'moonveil_woods';
       if(w>.07||sub>.60)return 'giantcap_hollows';
       return 'emberwood';
     }
     if(h>112&&s.woodland>.37&&t<.42&&s.region!=='canyon')return t<-.18?'taiga':w>.1?'forest':'dappled_forest';
   }
   if(h>=190)return t<-.30?'snowy_slopes':'stony_peaks';
   if(h<=CONTINENT_SEA+4)return t<-.35?'snowy_beach':r>.7?'stony_shore':'beach';
   if(s.region==='canyon')return 'badlands';
   if(s.region==='plains')return 'plains';
   if(h<CONTINENT_SEA+11&&w>.44&&e>.48)return t>.28?'mangrove_swamp':'swamp';
   if(h>111&&t<-.27)return 'grove';
   if(h>108&&w>.10&&t>-.25&&t<.28)return patch>.59?'cherry_grove':'meadow';
   if(t<-.38)return w<-.12?'snowy_plains':'snowy_taiga';
   if(t<-.13)return w>.16&&patch>.51?'old_growth_pine_taiga':'taiga';
   if(t>.32&&w<-.22)return 'desert';
   if(t>.29&&w>.26)return w>.42&&patch>.54?'bamboo_jungle':w>.36?'jungle':'sparse_jungle';
   if(t>.28&&w<.02)return 'savanna';
   if(w>.38)return 'dark_forest';
   if(w>.16)return sub>.56?'birch_forest':'forest';
   if(w>.01)return patch>.59?'flower_forest':'forest';
   return patch>.67?'sunflower_plains':'plains';
 }
 if(s.continent){
   if(s.channel)return 'river';
   if(s.marine&&waterY>h)return s.marine;
   if(h>=300||h>=snowline)return 'jagged_peaks';
   if(h>=191)return 'stony_peaks';
   if(r>.62&&h>158&&t>.32&&w<-.10)return 'badlands';
   if(h<=CONTINENT_SEA+4)return t<-.47?'snowy_beach':'beach';
   if(s.region==='plains')return 'plains';
   if(s.region==='canyon')return 'badlands';
   if(t>.33&&w<-.19)return r>.84&&h>131?'badlands':'desert';
   if(t<-.43&&w<-.22)return 'snowy_plains';
   if(t>.37&&w>.29)return 'jungle';
   if(w>.27)return t<-.24?'taiga':'forest';
   if(t>.27&&w<.08)return 'savanna';
   return 'plains';
 }
 if(s.wide&&waterY===null){
   // One altitude band for a snow cap, not warm/cold patches on top of each other.
   if(h>=300||h>=snowline)return 'jagged_peaks';
   if(h>=166)return 'stony_peaks';
   if(s.region==='mountain')return h>=130?'windswept_hills':w>.015?'birch_forest':'plains';
 }
 if(s.region==='ocean'&&waterY!=null&&waterY>h)return waterY-h>=19?'deep_ocean':'ocean';
 if(s.region&&waterY===null){
   if(s.region==='canyon')return 'badlands';
   if(s.region==='plains'||s.region==='desert')return s.region;
 }
 if(s.mushroomIsland||(c<-.24&&waterY===null&&patch>.48))return 'mushroom_fields';
 if(waterY!=null&&waterY>h){
   if(s.channel??(s.river>.63&&c>-.15))return t<-.32?'frozen_river':'river';
   if(c>-.08&&waterY-h<=6&&w>.25)return t>.22?'mangrove_swamp':'swamp';
   const deep=waterY-h>=19;
   if(t<-.38)return deep?'deep_frozen_ocean':'frozen_ocean';
   if(t<-.10)return deep?'deep_cold_ocean':'cold_ocean';
   if(t<.23)return deep?'deep_ocean':'ocean';
   if(t<.46||deep)return deep?'deep_lukewarm_ocean':'lukewarm_ocean';
   return 'warm_ocean';
 }
 if(h<=55&&c<.13){
   if(t<-.30)return 'snowy_beach';
   return r>.48||e<.30?'stony_shore':'beach';
 }
 if(h<=62&&c>-.07&&w>.38&&e>.40)return t>.28?'mangrove_swamp':'swamp';
 if(h>=Math.max(120,snowline+8)){
   if(t>.22)return 'stony_peaks';
   if(t<-.27||patch>.66)return 'frozen_peaks';
   return 'jagged_peaks';
 }
 if(h>=96||h>=77&&r>.67){
   if(t<-.25)return patch<.50?'snowy_slopes':'grove';
   if(t>.37&&w<-.17)return patch>.54?'savanna_plateau':'windswept_savanna';
   if(w>-.06&&e>.38)return patch>.57?'cherry_grove':'meadow';
   if(w<-.29||sub<.31)return 'windswept_gravelly_hills';
   return w>.16?'windswept_forest':'windswept_hills';
 }
 if(t<-.38){
   if(w<-.10)return sub>.55?'ice_spikes':'snowy_plains';
   return 'snowy_taiga';
 }
 if(t<-.13){
   if(w>.13)return patch>.50?'old_growth_spruce_taiga':'old_growth_pine_taiga';
   if(patch>.56&&w>-.25)return 'dappled_forest';
   return 'taiga';
 }
 if(t>.33&&w<-.18){
   if(patch>.50||h>74){
     if(sub>.63)return 'eroded_badlands';
     if(w>-.43)return 'wooded_badlands';
     return 'badlands';
   }
   return 'desert';
 }
 if(t>.27&&w>.19){
   if(w>.42&&patch>.52)return 'bamboo_jungle';
   return w<.31||sub<.29?'sparse_jungle':'jungle';
 }
 if(t>.25&&w<.19)return h>76?'savanna_plateau':'savanna';
 if(w>.37)return pocket>.58?'pale_garden':'dark_forest';
 if(w>.15)return sub>.55?'old_growth_birch_forest':'birch_forest';
 if(w>.01)return patch>.58?'flower_forest':'forest';
 if(patch>.61)return 'sunflower_plains';
 if(h>75&&patch<.37)return 'meadow';
 return 'plains';
}
export function pickCaveBiome(x,z,y){
 const p=biomeNoise(x,z,132,181), local=biomeNoise(x,z,76,343);
 if(y<14&&p>.48)return 'deep_dark';
 if(p<.35)return 'dripstone_caves';
 return local>.49?'lush_caves':'sulfur_caves';
}
export function protectOldChunks(rows){
 const set=new Set();
 for(const row of rows??[])if(Array.isArray(row)&&Number.isSafeInteger(row[0])&&Number.isSafeInteger(row[2]))
   set.add(Math.floor(row[0]/16)+','+Math.floor(row[2]/16));
 return [...set].sort();
}
export function overworldProfile(anchors=[],seed=null,generation=null){
 if(generation===CITY_TERRAIN)return Object.freeze({name:'overworld',seed,generation,flat:true,flatY:CITY_GROUND,city:true,shape:()=>({height:CITY_GROUND,waterY:null}),weightAt:()=>1});
 if(generation===FLAT_TERRAIN||generation===LEGACY_FLAT_TERRAIN){
   const flatY=generation===FLAT_TERRAIN?200:4;
   return Object.freeze({name:'overworld',seed,generation,flat:true,flatY,
     shape:()=>({height:flatY,waterY:null}),weightAt:()=>1});
 }
 const frontier=generation===FRONTIER_TERRAIN;
 const mountainRanges=frontier||generation===DEFAULT_TERRAIN;
 const tall=mountainRanges||generation===LEGACY_LOW_TERRAIN||generation===LEGACY_TALL_TERRAIN;
 const mountainGain=generation===LEGACY_LOW_TERRAIN?(512-395)/(395-104):1.65;
 const hash=seedHash(seed),wide=tall||generation===CONTINENTS||generation===CAVERN_LAB||generation===CAVERN_MOUTHS||generation===CAVERN_VARIETY||isSkyRuins(generation)?warpedContinents(hash,mountainRanges,frontier):generation===WIDE_REGIONS?makeWideRegions(hash):null;
 const shape=tall?(x,z)=>{
   const base=wide.shape(x,z);
   const elevation=mountainRanges||base.region==='canyon'?base.height:base.height+Math.round(Math.max(0,base.height-104)*mountainGain);
   return {...base,tallOverworld:true,height:elevation,snowline:Math.max(205,Math.round(base.snowline*1.16))};
 }:wide?.shape??(hash?makeShape(hash):shapeAt);
 const set=new Set(anchors), cache=new Map();
 return Object.freeze({name:'overworld', shape, seed, generation:wide?generation:null, landmarks:wide?.landmarks,organicCaves:(generation===CAVERN_LAB||generation===CAVERN_MOUTHS||generation===CAVERN_VARIETY)?hash:null,skyRuins:tall||isSkyRuins(generation)?createSkyRuins(shape,hash,(frontier||generation===SKY_RUINS_RARE),tall):null, weightAt(x,z){
   if(!set.size)return 1;
   const cx=Math.floor(x/16),cz=Math.floor(z/16),key=cx+','+cz;
   let near=cache.get(key);
   if(!near){
     near=[];
     for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(set.has((cx+dx)+','+(cz+dz)))near.push([(cx+dx)*16,(cz+dz)*16]);
     if(cache.size>=512)cache.delete(cache.keys().next().value);
     cache.set(key,near);
   }
   let d=Infinity;
   for(const [a,b] of near)d=Math.min(d,Math.max(a-x,x-a-15,b-z,z-b-15,0));
   const u=clamp((d-12)/36);
   return u*u*(3-2*u);
 }});
}
