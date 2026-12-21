// Shared flags and shader so full terrain, edited LOD, canopies and portals use
// one seasonal palette without touching textures or rebuilding on a season change.
export function foliageKind(id){
  if(typeof id!=='string'||!/(?:_leaves|_needles)$/.test(id))return 0;
  if(/pine|fir_|spruce|cedar|cypress|_needles|moonveil|emberwood|crystal/.test(id))return 2;
  return 1;
}
export function encodeFoliageRed(red,kind){return kind?-(2*kind+red):red;}
export const leafPalette=Object.freeze({
  spring:[.52,.88,.35,.28],
  summer:[.34,.72,.23,.19],
  autumn:[1.0,.48,.135,.84],
  winter:[.70,.78,.72,.69],
});
export const foliageColorGLSL=`
uniform vec4 uSeasonLeaf;
vec3 wgSeasonLeaf(vec3 c,float kind){
  float weight=uSeasonLeaf.a*(kind>1.5?.25:1.);
  float lum=dot(c,vec3(.27,.63,.10));
  return mix(c,min(vec3(1.),uSeasonLeaf.rgb*(lum*1.8+.025)),weight);
}
`;
export const foliageWindGLSL=`
uniform vec3 uLeafWind;
uniform vec2 uLeafOrigin;
vec2 wgLeafSway(vec3 p){
  vec2 q=(p.xz+uLeafOrigin)*(.0015339808);
  float wave=sin(dot(q,vec2(89.,47.))+p.y*.32-uLeafWind.z*2.8);
  float flutter=sin(dot(q,vec2(211.,-317.))+p.y*1.7+uLeafWind.z*4.1);
  // Independent breeze keeps foliage moving even with weather disabled.
  float breeze=sin(dot(q,vec2(121.,-67.))+p.y*.38-uLeafWind.z*1.65);
  float gust=.74+.26*sin(dot(q,vec2(31.,19.))-uLeafWind.z*.79);
  return gust*(vec2(.049*breeze+.013*flutter,.031*wave+.009*breeze)
               +uLeafWind.xy*(.025+.095*wave+.032*flutter));
}
`;

export const snowSurfaceGLSL=`
float wgSnowSurface(vec3 p,float amount,float line){
  float band=smoothstep(line-6.,line+6.,p.y);
  return smoothstep(.015,.88,amount)*band;
}
const vec3 wgSnowAlbedo=vec3(.89,.94,.99);
`;

// The cover is cosmetic and reflects recent snowfall. Warmth and rain melt it;
// freezing clear weather retains it. Height in the renderer is amount * 0.5.
export function stepSnowAmount(amount,{snow=0,rain=0,temperature=0}={},seconds,preview=false){
  const dt=Math.max(0,seconds||0);
  const deposit=Math.max(0,snow)*(preview?.105:.020);
  const melt=preview&&snow>.15?0:Math.max(0,temperature)*.00155+rain*.017+(temperature>-.5?.00085:.00013);
  return Math.max(0,Math.min(1,amount+dt*(deposit-melt)));
}

