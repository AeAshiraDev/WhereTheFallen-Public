// A biome tint is baked into the existing RGB terrain vertex attribute.
// One spare positive red band selects a thin, world-anchored soot/ash albedo layer.
const masonry=/^(stone|cobble|limestone|sandstone|cut_sandstone|slate|shale|granite|polished_granite|basalt|polished_basalt|blackstone|terra_cotta|brick_block|stone_brick|mossy_stone_brick|chiseled_stone_brick|cracked_stone_brick|calcite)(?:$|_)/;
export function cityWearKind(id){
 if(!id||/glass|lantern|torch|rune|portal|glow|crown_lit|lava|water|ice|snow|sign/.test(id))return 0;
 if(id==='grass'||id==='dirt'||id==='moss_block'||id.endsWith('_leaves'))return 4;
 if(id.startsWith('cast_iron_')||id==='iron_bars'||id.startsWith('iron_door')||id==='furnace'||id==='stonecutter')return 3;
 if(/_(?:planks|log|fence|fence_gate|trapdoor|door)(?:$|_)/.test(id)||['ladder','chest','crafting_table','camp_bunk'].includes(id))return 2;
 if(masonry.test(id)||id.startsWith('color_block_'))return 1;
 return 0;
}
const smooth=n=>n*n*(3-2*n),lerp=(a,b,t)=>a+(b-a)*t;
function hash(x,z){let h=Math.imul(x+113,0x85ebca6b)^Math.imul(z-71,0xc2b2ae35);h=Math.imul(h^(h>>>16),0x7feb352d);return ((h^(h>>>15))>>>0)/4294967295;}
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v);}
export function cityWearTint(kind,x,y,z,tint){
 if(!kind)return null;
 // Coherent 4-12 block pockets, plus subtle variations that follow dirty walls.
 const patch=noise(x*.15,z*.15),smear=noise(x*.31+y*.025,z*.31-y*.06);
 const soot=Math.max(0,Math.min(1,(patch*.7+smear*.3-.28)*1.55));
 const base=kind===1?[.90,.89,.86]:kind===2?[.82,.85,.88]:kind===3?[.82,.80,.76]:[.88,.69,.90];
 const strength=kind===4?.22:.34,low=kind===4?0:Math.max(0,1-Math.abs(y-201)/5)*.065;
 const side=base.map((v,i)=>tint[i]*v*(1-soot*strength-low));
 const top=base.map((v,i)=>tint[i]*Math.min(1,v+.045)*(1-soot*strength*.75));
 return {side,top,layer:kind!==4};
}
export const encodeCityWear=(red,weather)=>weather?.layer?red+2:red;
export function cityWearAverage(color,kind,face){
 if(!kind)return color;
 const w=cityWearTint(kind,19,203,13,[1,1,1]),t=face==='top'?w.top:w.side;
 return color.map((v,i)=>v*t[i]*(kind===4?1:.94));
}
// Single small layer, calculated only on tagged city surfaces. No extra texture,
// draw call, blur, new geometry, or screen-space filter.
// Reuse the palette's representative ageing coefficient but vary it at
// world-anchored vertices, so broad road grime survives the LOD transition.
const lodWearReference=Array.from({length:5},(_,kind)=>cityWearTint(kind,19,203,13,[1,1,1]));
export function cityWearLodColor(color,kind,face,x,y,z){
 if(!kind)return color;
 const sample=lodWearReference[kind],actual=cityWearTint(kind,x,y,z,[1,1,1]),ref=face==='top'?sample.top:sample.side,t=face==='top'?actual.top:actual.side;
 return color.map((v,i)=>Math.max(0,Math.min(1,v*t[i]/Math.max(.01,ref[i]))));
}
export const cityWearGLSL=`
 float wgSootHash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float wgSootNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wgSootHash(i),wgSootHash(i+vec2(1,0)),f.x),mix(wgSootHash(i+vec2(0,1)),wgSootHash(i+vec2(1)),f.x),f.y);}
 vec3 wgCityDirt(vec3 pigment,vec3 p,float face,float distanceToEye){
  // Low-band continuous fields: no per-pixel random hash or integer plane
  // index, which used to flip at face boundaries and sparkle during motion.
  float top=1.-step(.49,abs(face-4.));
  vec2 uv=face<1.5?p.zy:face<3.5?p.xy:p.xz;
  float plane=face<1.5?p.x:face<3.5?p.z:p.y;
  vec2 drift=vec2(plane*.217,plane*.371);
  float grime=wgSootNoise(uv*mix(vec2(.67,.23),vec2(.48),top)+drift);
  // Fade fine breakup as its projected footprint shrinks; the broad baked
  // biome tint remains at every distance, without overlays or depth bias.
  float detail=1.-smoothstep(7.,22.,distanceToEye);
  float grain=.5;
  if(detail>.001)grain=mix(.5,wgSootNoise(uv*2.1+drift*.75),detail);
  float stain=smoothstep(.34,.78,grime)*(.22+.10*grain);
  float ash=smoothstep(.28,.76,1.-grime)*(.12+.12*grain)*mix(.40,.90,top);
  pigment*=1.-stain;
  float lum=dot(pigment,vec3(.299,.587,.114));
  return mix(pigment,vec3(lum*.78+.16,lum*.76+.15,lum*.71+.13),ash);
 }
`;
