import {isGL2} from './gl-profile.js?v=1';
import {caveBlackoutShader} from './cave-blackout.js?v=7';
export {bindRenderCaveBlackout} from './cave-blackout.js?v=7';
// Shared torch shading for native CPM packets and the vanilla/fallback mesh.
const COUNT=3, RADIUS=13;
export const FULL_ACTOR_AMBIENT=new Float32Array([1,1,1]);
export const NO_ACTOR_DAYLIGHT=new Float32Array(4);
export const NO_ACTOR_LIGHTS=new Float32Array(COUNT*4);
export function nearbyActorLights(actor, placed, moving, ox, oz, occluded, carried=null){
  const y=actor.y+(actor.lightHeight??(actor.gliding?.8:actor.sneaking?.95:1.05));
  const near=[];
  function offer(x,py,z,strength,source=null){
    const d=(x-actor.x)**2+(py-y)**2+(z-actor.z)**2;
    if(d>=RADIUS**2||!strength)return;
    const score=strength*(1-Math.sqrt(d)/RADIUS);
    near.push({x,y:py,z,strength,score,source});
  }
  for(const t of placed)offer(t.x+.5,t.y+(t.type==='torch'?.65:.50),t.z+.5,t.strength,t);
  for(let i=0;i<moving.length;i+=4)offer(moving[i]+ox,moving[i+1],moving[i+2]+oz,moving[i+3]);
  if(carried)offer(...carried);
  near.sort((a,b)=>b.score-a.score);
  if(!near.length)return NO_ACTOR_LIGHTS;
  const data=new Float32Array(COUNT*4);let n=0;
  for(const light of near){
    // A torch can reach the upper or lower body even beside a one-block step.
    const height=y-actor.y;
    if(occluded(light,actor.x,y,actor.z)&&
       occluded(light,actor.x,y+height*.58,actor.z)&&
       occluded(light,actor.x,actor.y+height*.46,actor.z))continue;
    data.set([light.x-ox,light.y,light.z-oz,light.strength],n*4);
    if(++n===COUNT)break;
  }
  return n?data:NO_ACTOR_LIGHTS;
}
export function actorPointShader(gl){
  const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  const core=isGL2(gl),derivatives=core||!!gl.getExtension('OES_standard_derivatives');
  const varying='varying '+precision+' vec3 vActorPos;';
  const prefix=derivatives&&!core?'#extension GL_OES_standard_derivatives : enable\n':'';
  const fragment=varying+`
    uniform vec4 uActorLights[3];
    uniform vec3 uActorAmbient;
    uniform vec4 uActorDaylight;
    ${caveBlackoutShader}
    vec3 actorCaveColor(vec3 rgb){return rgb*(1.0-wgCaveBlackout(vActorPos));}
    float actorPointLight(){
      if(uActorLights[0].w<=0.0)return 0.0;
` + (derivatives?`
      vec3 crossNormal=cross(dFdx(vActorPos),dFdy(vActorPos));
      vec3 normal=crossNormal*inversesqrt(max(dot(crossNormal,crossNormal),.00000001));
`: '')+`
      float entry=0.0;
      for(int i=0;i<3;i++){
        if(uActorLights[i].w<=0.0)continue;
        vec3 ray=uActorLights[i].xyz-vActorPos;
        float dist=length(ray);
        float reach=(1.0-smoothstep(.15,13.0,dist))*(1.0-smoothstep(2.5,16.0,dist)*.45);
`+(derivatives?`
        float front=max(0.0,dot(normal,ray/max(dist,.001)));
        float face=.24+.76*smoothstep(0.0,.86,front);
`:'        float face=.55;')+`
        float contribution=clamp(reach*face*uActorLights[i].w,0.0,1.0);
        entry+=contribution*(1.0-entry);
      }
      return entry;
    }
    vec3 applyActorLighting(vec3 rgb,float amount,vec3 ambientScale){
      vec3 ambient=rgb*ambientScale;
      float dark=1.0-clamp(max(ambientScale.r,max(ambientScale.g,ambientScale.b)),0.0,1.0);
      vec3 lit=ambient+(rgb*vec3(.72,.36,-.08)+vec3(.10,.063,.026))*amount;
      vec3 warm=(rgb*vec3(1.25,.94,.65)+vec3(.045,.021,.009))*amount;
      return mix(lit,max(lit,warm),smoothstep(.12,.46,dark));
    }
    vec3 applyActorPoint(vec3 rgb,float amount){return applyActorLighting(rgb,amount,uActorAmbient);}
    vec3 applyAvatarDaylight(vec3 rgb,float amount,float sun){
      // Voxel skylight only describes ambient cover. A high ceiling must
      // not multiply away direct sunlight arriving from the side.
      vec3 skyGap=max(uActorDaylight.rgb-uActorAmbient,vec3(0.));
      vec3 indirect=applyActorPoint(rgb*mix(vec3(.55,.62,.73),vec3(1.10,1.04,.97),sun),amount);
      return indirect+rgb*skyGap*vec3(1.10,1.04,.97)*(.84*sun*uActorDaylight.a);
    }
`;
  return {varying,prefix,fragment};
}
