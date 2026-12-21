import {actorPointShader,bindRenderCaveBlackout,NO_ACTOR_LIGHTS,FULL_ACTOR_AMBIENT} from '../render/actor-point-light.js?v=shade4';
import {mobWaterFogShader,makeMobWaterFogBinding} from '../render/underwater-fog.js?v=depth3';
import {prismCubes} from './prism-asset.js?v=skins1';
import {sproutlingCubes,skitterCubes} from './wildlife-asset.js?v=skins1';
import {MOB_FACES,MOB_TRIANGLES,MOB_UV_CORNERS,mobFaceUV,mobSkinTexture} from './mob-skin.js?v=skins1';

export function makeWildlifeRenderer(gl,link){
  const lighting=actorPointShader(gl);
  const program=link(
    'attribute vec3 aPosition;attribute vec2 aUv;attribute vec4 aMotion;attribute float aShade;'+
    'uniform mat4 uProjection,uView;uniform vec3 uWildOrigin;uniform vec4 uWildPose;'+
    'varying vec2 vUv;varying float vShade;'+lighting.varying+'void main(){'+
    'float phase=uWildPose.y+aMotion.x;float stride=uWildPose.z*aMotion.y;'+
    'float a=sin(phase)*stride*.58,cx=cos(a),sx=sin(a);'+
    'vec3 v=aPosition;vec2 limb=v.yz-aMotion.zw;'+
    'v.yz=vec2(cx*limb.x-sx*limb.y,sx*limb.x+cx*limb.y)+aMotion.zw;'+
    'v.y+=max(0.0,cos(phase))*stride*.095+uWildPose.w;'+
    'float c=cos(uWildPose.x),s=sin(uWildPose.x);'+
    'vActorPos=vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z)+uWildOrigin;gl_Position=uProjection*uView*vec4(vActorPos,1.0);'+
    'vUv=aUv;vShade=aShade;}',
    lighting.prefix+'precision mediump float;'+lighting.fragment+mobWaterFogShader+'uniform sampler2D uSkin;uniform float uVariation;'+
    'varying vec2 vUv;varying float vShade;void main(){'+
    'vec4 skin=texture2D(uSkin,vUv);'+
    'vec3 tint=mix(vec3(.90,.96,1.04),vec3(1.10,1.03,.92),uVariation);'+
    'vec3 lit=applyActorPoint(skin.rgb*vShade*tint,actorPointLight());'+
    'gl_FragColor=vec4(actorCaveColor(mobWaterFog(mix(lit,skin.rgb,skin.a))),1.0);}'
  );
  const bindWaterFog=makeMobWaterFogBinding(gl,program);
  const texture=mobSkinTexture(gl),verts=[],ranges=[];
  const stride=10;
  function box(x,y,z,w,h,d,skin,leg=-1,pivot=[y+h,z+d*.5]){
    for(const [name,{quad,shade}] of Object.entries(MOB_FACES)){
      const [[u,v],[U,V]]=mobFaceUV(skin,name,[w*16,h*16,d*16]);
      for(const i of MOB_TRIANGLES){
        const q=quad[i],uv=MOB_UV_CORNERS[i];
        verts.push(x+q[0]*w,y+q[1]*h,z+q[2]*d,uv[0]?U:u,uv[1]?V:v,
          leg<0?0:leg*Math.PI,leg<0?0:1,...pivot,shade);
      }
    }
  }
  function shape(draw){
    const first=verts.length/stride;
    draw();
    ranges.push([first,verts.length/stride-first]);
  }
  shape(()=>sproutlingCubes(box));
  shape(()=>skitterCubes(box));
  shape(()=>prismCubes(box));
  shape(()=>prismCubes(box,true));
  const buffer=gl.createBuffer();
  if(!buffer)throw Error('Cannot allocate wildlife mesh');
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  const names=['aPosition','aUv','aMotion','aShade'],a=names.map(n=>gl.getAttribLocation(program,n));
  const u=Object.fromEntries(['uProjection','uView','uWildOrigin','uActorAmbient','uActorLights[0]','uWildPose','uVariation','uSkin'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const dims=[3,2,4,1],offsets=[0,12,20,36];
  return (projection,view,mobs,ox,oz,mood,eye,range=96,world,skipPrism=false,probe,fog)=>{
    if(!mobs.length)return;
    gl.useProgram(program);bindRenderCaveBlackout(gl,program);bindWaterFog(fog);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
    for(let i=0;i<a.length;i++){gl.enableVertexAttribArray(a[i]);gl.vertexAttribPointer(a[i],dims[i],gl.FLOAT,false,stride*4,offsets[i]);}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(u.uSkin,0);
    gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
    for(const m of mobs){
      if(skipPrism&&m.kind===2)continue;
      if((m.x-eye[0])**2+(m.y-eye[1])**2+(m.z-eye[2])**2>range*range)continue;
      if(world&&!world.chunks.get(Math.floor(m.x/16)+","+Math.floor(m.z/16))?.meshReady)continue;
      const lamps=probe?.(m,m.kind===2?.76:.51);
      gl.uniform4fv(u['uActorLights[0]'],lamps?.pointLights??NO_ACTOR_LIGHTS);
      gl.uniform3fv(u.uActorAmbient,lamps?.ambientLight??mood??FULL_ACTOR_AMBIENT);
      const bob=m.kind===2?Math.sin(m.age*3.1)*.094:Math.abs(Math.sin(m.walk))*m.pace*.036;
      gl.uniform3f(u.uWildOrigin,m.x-ox,m.y+(m.navVisualY??0),m.z-oz);
      gl.uniform4f(u.uWildPose,m.yaw,m.walk,m.pace,bob);
      gl.uniform1f(u.uVariation,m.variation);
      const dx=m.x-eye[0],dy=m.y-eye[1],dz=m.z-eye[2];
      const band=m.kind===2&&(m.forceLOD??(dx*dx+dy*dy+dz*dz>26*26))?3:m.kind;
      gl.drawArrays(gl.TRIANGLES,...ranges[band]);
    }
  };
}

