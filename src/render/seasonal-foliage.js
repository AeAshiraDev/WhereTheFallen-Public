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
// CPU mirror used by the menu preview and deterministic wind tests. The integer
// spatial frequencies repeat seamlessly with the renderer's 4096-block origin.
export function grassWindField(x,z,t,wx,wz){
 const qx=x*(Math.PI*2/4096),qz=z*(Math.PI*2/4096),speed=Math.hypot(wx,wz),sum=Math.max(.04,Math.abs(wx)+Math.abs(wz));
 const broad=(Math.abs(wx)*Math.sin(qx*128-t*1.4*Math.sign(wx))+Math.abs(wz)*Math.sin(qz*128-t*1.4*Math.sign(wz)))/sum;
 const ripple=Math.sin(-173*qx+211*qz-t*1.85+.6*broad),curl=Math.sin(311*qx-189*qz-t*.85),gust=.68+.26*broad+.10*ripple;
 return [wx*(.32+1.02*gust)-wz*curl*.07+.012*ripple,wz*(.32+1.02*gust)+wx*curl*.07+.009*curl];
}
// Grass resists excessive bending: a soft saturation preserves the ripple and
// direction while preventing storm gusts from flattening the tips.
export function grassWindDisplacement(x,z,t,wx,wz,flex,motion=1){const [a,b]=grassWindField(x,z,t,wx,wz),speed=Math.hypot(a,b),bend=flex*motion/(1+1.25*speed),dx=a*bend,dz=b*bend;return [dx,-Math.min(flex*.12,speed*bend*.18),dz];}
export const foliageWindGLSL=`
uniform vec3 uLeafWind;
uniform vec2 uLeafOrigin;
vec2 wgGrassSway(vec3 p){
  vec2 wind=uLeafWind.xy;
  float t=uLeafWind.z;
  vec2 q=(p.xz+uLeafOrigin)*(6.283185307/4096.);
  vec2 weight=abs(wind);
  float broad=dot(weight,sin(q*128.-t*1.4*sign(wind)))/max(.04,weight.x+weight.y);
  float ripple=sin(dot(q,vec2(-173.,211.))-t*1.85+.6*broad);
  float curl=sin(dot(q,vec2(311.,-189.))-t*.85);
  float gust=.68+.26*broad+.10*ripple;
  return wind*(.32+1.02*gust)+vec2(-wind.y,wind.x)*curl*.07+vec2(.012*ripple,.009*curl);
}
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

export const snowGrainGLSL=`
// Stable square texels, softly faded at a distance; no texture fetch.
float wgSnowHash(vec2 q){vec2 h=fract(q*vec2(.1031,.11369));h+=dot(h,h.yx+19.19);return fract(h.x*h.y);}
float wgSnowGrain(vec2 p,float d){
  float strength=1.-smoothstep(7.,22.,d);
  if(strength<.001)return 1.;
  vec2 q=floor(mod(p,64.)*16.);
  float fine=wgSnowHash(q),coarse=wgSnowHash(floor(q*.25)+37.);
  return mix(1.,(.955+.09*fine)*(.98+.04*coarse),strength);
}
`;
export const snowSurfaceGLSL=snowGrainGLSL+`
float wgSnowSurface(vec3 p,float amount,float line){
  float band=smoothstep(line-6.,line+6.,p.y);
  return smoothstep(.065,.38,amount)*band;
}
const vec3 wgSnowAlbedo=vec3(.89,.94,.99);
float wgSnowDepth(float amount,float cutoff){return .494*clamp((amount-cutoff)/max(.001,1.-cutoff),0.,1.);}
vec3 wgSnowDay(float day){return mix(vec3(.17,.22,.31),vec3(.92,.95,.99),clamp(day,.22,1.))*.99;}
`;

// The cover is cosmetic and reflects recent snowfall. Warmth and rain melt it;
// freezing clear weather retains it. Height in the renderer is amount * 0.5.
export function stepSnowAmount(amount,{snow=0,rain=0,temperature=0}={},seconds,preview=false){
  const dt=Math.max(0,seconds||0);
  const deposit=Math.max(0,snow)*(preview?.105:.020);
  const melt=preview&&snow>.15?0:Math.max(0,temperature)*.00155+rain*.017+(temperature>-.5?.00085:.00013);
  return Math.max(0,Math.min(1,amount+dt*(deposit-melt)));
}


