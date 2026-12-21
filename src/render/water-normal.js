import {WATER_DEPTH_LIMIT} from './water-shore.js?v=depth4';
// Wildgrid water: one world-space material for both voxel faces and ocean LOD.
export const waterNormalShader = `
vec2 wgWaterSlope(vec2 world,float seconds,vec2 flow,float distanceM,float incidence,float detail){
  // Integer wave counts keep the phase stable across the floating-origin wrap.
  vec2 u=world*(6.2831853/4096.0);
  float s=mod(seconds,6283.1853);
  float wind=sin(dot(u,vec2(41.,-73.))+s*.48);
  float a=dot(u,vec2(231.,148.))+wind*.68-s*(.93+dot(flow,vec2(.35,.16)));
  float b=dot(u,vec2(-104.,267.))-wind*.43+s*(1.17+dot(flow,vec2(.12,-.22)));
  float nearScale=(1.0-smoothstep(11.0,92.0,distanceM))*mix(.25,1.0,smoothstep(.025,.24,incidence));
  vec2 slope=nearScale*(vec2(.84,.54)*cos(a)*.052+vec2(-.36,.93)*cos(b)*.032);
  float ripples=(1.0-smoothstep(4.0,26.0,distanceM))*smoothstep(.06,.3,incidence);
  if(ripples>.001){
    float c=dot(u,vec2(1009.,-827.))+.9*sin(a)-s*2.1;
    slope+=vec2(.77,-.64)*cos(c)*(.012+.011*detail)*ripples;
  }
  float swell=dot(u,vec2(29.,37.))+wind*.22+s*.73;
  // Slow, crossed offshore swells carry reflection highlights beyond the near ripples.
  float openWater=1.0-smoothstep(.04,.55,dot(flow,flow));
  float swellFade=1.0-smoothstep(190.0,1050.0,distanceM);
  float crossSwell=dot(u,vec2(-22.,44.))-wind*.19-s*.54;
  return slope+swellFade*(vec2(.62,.79)*cos(swell)*mix(.010,.024,openWater)+vec2(-.45,.89)*cos(crossSwell)*.009*openWater);
}
`;
export const waterSurfaceShader = `
// Soft crossed wave fronts. Continuous world coordinates avoid a pixel grid
// or a camera-centered rim; the same source also lights the shallows.
float wgWaterRipple(vec2 world,float seconds){
  vec2 q=world*(6.2831853/4096.0);
  float bend=sin(dot(q,vec2(277.,-189.))+seconds*.67);
  float a=sin(dot(q,vec2(1019.,421.))+1.45*bend-seconds*1.16);
  float b=sin(dot(q,vec2(-613.,1127.))+.88*bend+seconds*1.44);
  return .57*a+.31*b+.12*a*b;
}
float wgWaterFresnel(float incidence){
  float f=1.0-clamp(incidence,0.0,1.0);
  return .0204+.9796*f*f*f*f*f;
}
vec3 wgWaterSky(vec3 ray,vec3 world,vec3 eye,vec3 horizon,vec3 zenith,vec3 cloudEye,
                vec3 sun,float direct,float cloudStyle,float clouds,float dist){
  vec3 sky=mix(horizon,zenith,pow(max(0.0,ray.y),.68));
  float amount=clouds*(1.0-smoothstep(55.0,160.0,dist));
  if(cloudStyle>.5&&amount>.002){
    vec3 from=vec3(cloudEye.x+(world.x-eye.x)*.0105,world.y,cloudEye.z+(world.z-eye.z)*.0105);
    sky=mix(sky,wgCloudDeck(sky,ray,from,sun,direct,cloudStyle,-1.0),amount);
  }
  return sky;
}
vec3 wgWaterMaterial(vec3 sky,vec3 reflectionRay,vec3 sun,vec3 normal,float direct,float mode,float fresnel,float shallow,float top,float dist){
  vec3 deep=mix(vec3(.012,.031,.054),vec3(.024,.093,.147),direct);
  vec3 shelf=mix(vec3(.018,.048,.068),vec3(.060,.182,.220),direct);
  vec3 body=mix(deep,shelf,shallow*.74);
  body*=.95+normal.x*.25+normal.z*.17;
  if(mode<.5||top<.5)return body;
  float gloss=(.12+.42*fresnel)*mix(.75,1.0,step(1.5,mode));
  float power=mix(88.0,41.0,smoothstep(18.0,170.0,dist));
  float highlight=pow(max(0.0,dot(reflectionRay,sun)),power)*direct*(.095+.12*fresnel);
  return mix(body,sky,gloss)+vec3(1.0,.88,.70)*highlight;
}
// Far terrain has no seabed geometry. Gradually converge to the same ocean
// surface for an aerial camera so loaded shore meshing cannot draw a square.
float wgWaterAerial(float heightAbove){
  return smoothstep(9.0,35.0,heightAbove);
}
float wgWaterOpacity(float shallow,float incidence,float fresnel){
  // Approximate the refracted path through the interpolated water column.
  // A ray bends toward the normal, so an oblique view never makes one extra
  // block suddenly opaque. Keep reflection separate from this absorption.
  float thickness=mix(${WATER_DEPTH_LIMIT}.0,1.0,shallow)-.12;
  float travel=thickness*inversesqrt(.435+.565*incidence*incidence);
  float absorption=1.0-exp(-travel*.20);
  float fadeToOcean=1.0-smoothstep(0.0,.22,shallow);
  float opacity=mix(.25+.75*absorption,1.0,fadeToOcean);
  return mix(opacity,1.0,fresnel*.16);
}
float wgWaterHaze(float dist,vec2 range){
  float p=clamp((dist-range.x)/max(1.0,range.y-range.x),0.0,1.0);
  return mix(1.0-exp(-3.3*p*p),1.0,smoothstep(.66,1.0,p));
}
`;
