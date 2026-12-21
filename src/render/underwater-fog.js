// One palette and visibility curve for terrain and actors when the camera is submerged.
export const UNDERWATER_FOG = Object.freeze([.042,.20,.27]);
export const underwaterFogEnd = chunkRadius => Math.min(28,chunkRadius*16-1);
const SEA_FOG=Object.freeze({
 coral_gardens:{color:[.048,.31,.37],end:36},kelp_forest:{color:[.03,.19,.17],end:29},
 basalt_vents:{color:[.041,.105,.15],end:25},abyssal_trench:{color:[.02,.052,.108],end:24},
 sediment_basin:{color:[.052,.16,.21],end:28},drowned_caverns:{color:[.025,.077,.12],end:24},
});
export function waterDaylight(depth){
  const t=Math.max(0,Math.min(1,(depth-14)/68));
  return 1-(t*t*(3-2*t));
}
export function marineFog(id,chunkRadius,depth=0,daylight=1){
  const v=SEA_FOG[id];
  const sun=Math.max(0,Math.min(1,daylight));
  const ambient=.105+.895*sun;
  const lit=waterDaylight(depth)*ambient;
  // Saturated blue water with subtle biome differences and no sky-color seam.
  const water=v?[v.color[0]*.68,v.color[1]*.69,v.color[2]*.87+.079]:UNDERWATER_FOG;
  const near=waterDaylight(depth)**4;
  const base=water.map((c,i)=>c+(Math.max(c,[.064,.235,.375][i])-c)*near*.80);
  const end=(v?.end??underwaterFogEnd(chunkRadius))+22*near*sun;
  return {color:base.map(c=>.001+(c-.001)*lit),end:Math.min(end,chunkRadius*16-1)*(.54+.46*lit),light:lit};
}
export const underwaterFogShader = `
float wgMarineDaylight(float depth){
  return 1.0-smoothstep(14.0,82.0,depth);
}
float wgMarineExtinction(float distanceM,float end){
  float t=clamp(distanceM/max(1.0,end),0.0,1.0);
  return mix(1.0-exp(-3.4*t*t),1.0,smoothstep(.65,1.0,t));
}
vec3 underwaterFogColor(vec3 color,vec3 fog,float weight){
  return mix(color*vec3(.70,.85,.97),fog,weight);
}
`;
export const mobWaterFogShader = underwaterFogShader + `
uniform vec4 uMobWaterView;
uniform vec3 uMobWaterColor;
uniform float uMobWaterLight;
vec3 mobWaterFog(vec3 color){
  if(uMobWaterView.w<=0.0)return color;
  float distanceToEye=length(vActorPos-uMobWaterView.xyz);
  return underwaterFogColor(color*(.06+.94*uMobWaterLight),uMobWaterColor,wgMarineExtinction(distanceToEye,uMobWaterView.w));
}
`;
export function makeMobWaterFogBinding(gl,program){
  const view=gl.getUniformLocation(program,'uMobWaterView');
  const color=gl.getUniformLocation(program,'uMobWaterColor'),light=gl.getUniformLocation(program,'uMobWaterLight');
  return (fog)=>{
    if(!fog){gl.uniform4f(view,0,0,0,0);return;}
    gl.uniform4f(view,...fog.eye,fog.end);
    gl.uniform3fv(color,fog.color??UNDERWATER_FOG);gl.uniform1f(light,fog.light??1);
  };
}
