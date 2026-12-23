import {bindDirectPalette,DIRECT_PALETTE_UNIT,directPalettePositionGLSL} from '../cpm/cpm-direct-palette.js';
import {isGL2,setGLShadowProfile,getGLShadowProfile,bindHardwarePCF,legacyPair} from './gl-profile.js?v=1';
import {viewPlanes} from './view-culling.js?v=1';
// Independent WebGL implementation of the shadow-pass pattern documented by Iris.
// No desktop shader pack code is embedded or executed.
export const SHADOW_DISTANCES=[0,16,32,48,64,96];
export function shadowDistance(value){
  return SHADOW_DISTANCES.includes(Number(value))?Number(value):0;
}
export function shadowExtent(distance,mobile,quality=0){
  return shadowDistance(distance)||(mobile?[24,20,16]:[40,28,20])[Math.max(0,Math.min(2,quality|0))];
}
export function shadowFocus(anchor,surfaceY,radius){
  // Keep the sun map over the terrain when flying high, but stay with the
  // player underground or on a structure close to the local surface.
  return {x:anchor.x,z:anchor.z,y:Number.isFinite(surfaceY)?Math.min(anchor.y,surfaceY+Math.min(12,radius*.28)):anchor.y};
}
export const SUN=[-.55,.74,.39];
const mat4=(a,b)=>{
  const m=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];
  return m;
};
const ortho=(r,n,f)=>new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const IDENTITY=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
export function enableNativeShadowMaps(gl,mode='native'){setGLShadowProfile(gl,mode);}
export function shadowShaderPrefix(gl,enable=true){
  const core=isGL2(gl);
  if((!core&&!gl.getExtension('OES_standard_derivatives'))||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)return '';
  const mode=getGLShadowProfile(gl);
  return (enable&&!core?'#extension GL_OES_standard_derivatives : enable\n':'')+'#define WG_RECEIVER_PLANE 1\n'+(mode?'#define WG_NATIVE_DEPTH 1\n':'')+(mode==='pcf'?'#define WG_HARDWARE_PCF 1\n':'');
}
export const shadowUniforms=`
uniform float uLighting;
uniform sampler2D uFarShadowMap,uPlayerShadowMap;
#ifdef WG_HARDWARE_PCF
uniform highp sampler2DShadow uShadowMap;
#else
uniform sampler2D uShadowMap;
#endif
uniform float uShadowPixel,uShadowDepthScale,uPlayerShadowOn;
uniform vec4 uPlayerShadowTransform,uFarShadowTransform,uHullShadowTransform;
uniform vec4 uFarShadowData,uHullShadowData,uShadowAtlas,uShadowFootprint;
varying vec4 vLight;
float wgShadowDepth(vec2 v){
#ifdef WG_NATIVE_DEPTH
  return v.r;
#else
  return v.r+v.g/255.0;
#endif
}
vec3 wgShadowPosition(vec3 p,vec4 trans,float dz){
  return (p*vec3(trans.xx,dz)+trans.yzw)*.5+.5;
}
float wgShadowCoverage(vec3 uv,float edge){
  float margin=max(abs(uv.x*2.0-1.0),abs(uv.y*2.0-1.0));
  return (1.0-smoothstep(edge,.98,margin))*smoothstep(.002,.045,min(uv.z,1.0-uv.z));
}
// A neighboring light-map texel is a different point on the receiver.
// Correct depth at its texel center; blindly reusing depth produces stripes.
vec3 wgReceiverSlope(vec3 p){
#ifdef WG_RECEIVER_PLANE
  vec3 n=cross(dFdx(p),dFdy(p));
  if(abs(n.z)>max(max(abs(n.x),abs(n.y))*1.e-5,1.e-18))return vec3(-n.xy/n.z,1.0);
#endif
  return vec3(0.0);
}
float wgCompare(float z,float depth,vec2 delta,vec3 plane,float bias,float scale,float footprint){
  float correction=clamp(dot(plane.xy,delta),-scale*.068,scale*.068);
  float fallback=(1.0-plane.z)*footprint*scale;
  // Allow for the 16-bit raster depth + RG packing.
  return step(z+correction-bias-fallback-.00004,depth);
}
float wgWeight(vec2 f,vec2 tap){vec2 w=mix(1.0-f,f,tap);return w.x*w.y;}
float wgTent(float f,int i){return i<0?.5*(1.0-f)*(1.0-f):i>0?.5*f*f:.75-(f-.5)*(f-.5);}
float wgAtlasShadow(vec3 uv,vec3 slope,float size,float start,float bias,float scale,float footprint){
  vec2 grid=uv.xy*size-.5,base=floor(grid)+.5,f=fract(grid);
  float total=0.0;
  for(int x=0;x<2;x++)for(int y=0;y<2;y++){
    vec2 tap=vec2(float(x),float(y)),p=clamp(base+tap,vec2(.5),vec2(size-.5));
    float depth=wgShadowDepth(texture2D(uPlayerShadowMap,vec2(start+p.x,p.y)*uShadowAtlas.xy).rg);
    total+=wgWeight(f,tap)*wgCompare(uv.z,depth,p/size-uv.xy,slope,bias,scale,footprint);
  }
  return total;
}
#ifdef WG_HARDWARE_PCF
// Fold the nine tent weights into four bilinear comparison fetches.
// Receiver-plane correction is evaluated at the center of each pair.
float wgNearPCF(vec3 uv,vec2 phase,vec2 base,vec3 plane,float bias){
  vec2 w0=.5*(1.-phase)*(1.-phase),w1=.75-(phase-.5)*(phase-.5),w2=.5*phase*phase;
  vec2 blend0=w0+w1,low=base-w0/blend0;
  float fallback=(1.-plane.z)*uShadowFootprint.x*uShadowDepthScale;
  float weighted=0.;
  for(int y=0;y<2;y++)for(int x=0;x<2;x++){
    vec2 tap=vec2(x==0?low.x:base.x+1.,y==0?low.y:base.y+1.)*uShadowPixel;
    float correction=clamp(dot(plane.xy,tap-uv.xy),-uShadowDepthScale*.068,uShadowDepthScale*.068);
    float weight=(x==0?blend0.x:w2.x)*(y==0?blend0.y:w2.y);
    weighted+=weight*texture(uShadowMap,vec3(tap,uv.z+correction-bias*uShadowDepthScale-fallback-.00004));
  }
  return weighted;
}
#endif
float wgWorldSun(float bias,vec3 p,vec3 plane){
  vec3 nearUv=p*.5+.5;
  float nearWeight=wgShadowCoverage(nearUv,.70);
  float distant=1.0;
  if(nearWeight<.999&&uFarShadowData.w>.5){
    vec3 f=wgShadowPosition(p,uFarShadowTransform,uFarShadowData.x);
    float weight=wgShadowCoverage(f,.82);
    if(weight>.001){
      float sum=0.0;
      float pixel=uFarShadowData.z;
      vec2 grid=f.xy/pixel-.5,base=(floor(grid)+.5)*pixel,frac=fract(grid);
      vec3 slope=vec3(plane.xy*uFarShadowData.x/uFarShadowTransform.x,plane.z);
      for(int x=0;x<2;x++)for(int y=0;y<2;y++){
        vec2 tap=vec2(float(x),float(y)),uv=base+tap*pixel;
        float depth=wgShadowDepth(texture2D(uFarShadowMap,uv).rg);
        sum+=wgWeight(frac,tap)*wgCompare(f.z,depth,uv-f.xy,slope,bias*uFarShadowData.y,uFarShadowData.y,uShadowFootprint.y);
      }
      distant=mix(1.0,sum,weight);
    }
  }
  float sun=distant;
  if(nearWeight>.001){
    float total=0.0;
    vec2 grid=nearUv.xy/uShadowPixel,phase=fract(grid),base=floor(grid)+.5;
    #ifdef WG_HARDWARE_PCF
    total=wgNearPCF(nearUv,phase,base,plane,bias);
    #else
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 uv=(base+vec2(float(x),float(y)))*uShadowPixel;
      float weight=wgTent(phase.x,x)*wgTent(phase.y,y);
      total+=weight*wgCompare(nearUv.z,wgShadowDepth(texture2D(uShadowMap,uv).rg),uv-nearUv.xy,plane,bias*uShadowDepthScale,uShadowDepthScale,uShadowFootprint.x);
    }
    #endif
    sun=mix(distant,total,nearWeight);
  }
  if(uHullShadowData.w>.5){
    vec3 h=wgShadowPosition(p,uHullShadowTransform,uHullShadowData.x);
    float coverage=wgShadowCoverage(h,.88);
    if(coverage>.001){
      vec3 slope=vec3(plane.xy*uHullShadowData.x/uHullShadowTransform.x,plane.z);
      float sum=wgAtlasShadow(h,slope,uShadowAtlas.w,uShadowAtlas.z,max(.0017,bias*.62)*uHullShadowData.y,uHullShadowData.y,uShadowFootprint.z);
      sun=min(sun,mix(1.0,sum,coverage));
    }
  }
  if(uPlayerShadowOn<.5)return sun;
  vec3 q=wgShadowPosition(p,uPlayerShadowTransform,1.0);
  float actorCoverage=wgShadowCoverage(q,.94);
  if(actorCoverage<.001)return sun;
  vec3 slope=vec3(plane.xy/uPlayerShadowTransform.x,plane.z);
  float actor=wgAtlasShadow(q,slope,uShadowAtlas.z,0.0,max(.0015,bias*.55)*uShadowDepthScale,uShadowDepthScale,uShadowFootprint.w);
  return min(sun,mix(1.0,actor,actorCoverage));
}
float worldSun(float bias){
  if(uLighting<.5)return 1.0;
  vec3 p=vLight.xyz/vLight.w;
  return wgWorldSun(bias,p,wgReceiverSlope(p));
}
#ifdef WG_RECEIVER_PLANE
uniform highp mat4 uLightMatrix;
#endif
float worldSunOnModel(float bias,vec3 world,float hullDiffuse){
  if(uLighting<.5)return 1.0;
  vec3 p=vLight.xyz/vLight.w;
#ifdef WG_RECEIVER_PLANE
  // Recover the geometric plane in world space before applying the
  // shadow projection. Large/deep hulls no longer infer surface slope
  // from tiny differences between already packed depth coordinates.
  vec3 a=vec3(uLightMatrix[0].x,uLightMatrix[1].x,uLightMatrix[2].x);
  vec3 b=vec3(uLightMatrix[0].y,uLightMatrix[1].y,uLightMatrix[2].y);
  vec3 c=vec3(uLightMatrix[0].z,uLightMatrix[1].z,uLightMatrix[2].z);
  vec3 n=cross(dFdx(world),dFdy(world));
  // Orthographic depth increases away from the sun, so -c points to it.
  // Compare against the visible surface normal before looking up occlusion.
  // A back face cannot receive direct light even when the map has no coverage.
  float n2=dot(n,n);
  float facing=hullDiffuse>.5&&n2>1.e-20?smoothstep(0.0,.45,dot(n,-normalize(c))*inversesqrt(n2)):1.0;
  if(facing<=0.0)return 0.0;
  vec3 m=vec3(dot(n,a)/dot(a,a),dot(n,b)/dot(b,b),dot(n,c)/dot(c,c));
  vec3 receiver=abs(m.z)>max(max(abs(m.x),abs(m.y))*1.e-5,1.e-18)?vec3(-m.xy/m.z,1.0):vec3(0.0);
  return facing*wgWorldSun(bias,p,receiver);
#else
  return wgWorldSun(bias,p,wgReceiverSlope(p));
#endif
}
float worldSunOnModel(float bias,vec3 world){return worldSunOnModel(bias,world,0.0);}
`;
export function makeSunShadow(gl,link,lookAt,{mobile=false,enabled=true}={}){
  if(!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)return null;
  const nativeDepth=Boolean(getGLShadowProfile(gl)),hardware=getGLShadowProfile(gl)==='pcf';
  const size=Math.min(mobile?512:1024,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  if(size<256)return null;
  const actorSize=Math.min(size,mobile?192:384), minimumActorExtent=3.25;
  const maxSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const hullSize=Math.min(size,mobile?512:1024,maxSize-actorSize);
  const hullFits=hullSize>=128;
  const terrain={size},far={size:Math.min(size,mobile?256:512)};
  const actor={size:actorSize,width:actorSize+(hullFits?hullSize:0),height:hullFits?Math.max(actorSize,hullSize):actorSize};
  let allocationFailed=false,farAllocationFailed=false,actorAllocationFailed=false,actorReady=false,farReady=false,hullReady=false;
  function release(map){
    if(map.texture)gl.deleteTexture(map.texture);
    if(map.fbo)gl.deleteFramebuffer(map.fbo);
    if(map.depth)gl.deleteRenderbuffer(map.depth);
    map.texture=map.fbo=map.depth=null;
  }
  function allocate(map){
    if(map.texture)return true;
    if(gl.isContextLost())return false;
    const w=map.width??map.size,h=map.height??map.size;
    map.texture=gl.createTexture();map.fbo=gl.createFramebuffer();map.depth=nativeDepth?null:gl.createRenderbuffer();
    if(!map.texture||!map.fbo||(!nativeDepth&&!map.depth)){release(map);return false;}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,map.texture);
    if(nativeDepth)gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,w,h);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,map.fbo);
    if(nativeDepth){
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,map.texture,0);
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    }else{
      gl.bindRenderbuffer(gl.RENDERBUFFER,map.depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map.texture,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,map.depth);
    }
    const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);
    if(!ready)release(map);
    return ready;
  }
  if(enabled&&!allocate(terrain))return null;
  let p,paletteShadow=isGL2(gl);
  const compileShadow=()=>link(...legacyPair(gl,`
    attribute vec3 aPosition;attribute vec2 aUv;attribute float aGrassTint;
    uniform mat4 uLightMatrix,uItemModel;uniform float uUseItemModel;uniform vec3 uOrigin;uniform float uYaw,uNative,uTilt,uImpactRoll;
    varying vec2 vUv;
    ${paletteShadow?directPalettePositionGLSL:""}
    void main(){
      if(aGrassTint<=-2.){gl_Position=vec4(2.,2.,2.,1.);vUv=aUv;return;}
      if(uUseItemModel>.5){gl_Position=uLightMatrix*uItemModel*vec4(aPosition,1.0);vUv=aUv;return;}
      vec3 v=${paletteShadow?"cpmWorldPosition(aPosition)":"aPosition"};
      if(uNative>.5)v=vec3(.5-v.z,v.y,v.x-.5);
      float tc=cos(uTilt),ts=sin(uTilt),yy=v.y-1.0;v=vec3(v.x,1.0+tc*yy-ts*v.z,ts*yy+tc*v.z);float rc=cos(uImpactRoll),rs=sin(uImpactRoll);v=vec3(rc*v.x-rs*(v.y-1.0),1.0+rs*v.x+rc*(v.y-1.0),v.z);
      float c=cos(uYaw),s=sin(uYaw);
      vec3 w=vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x)+uOrigin;
      gl_Position=uLightMatrix*vec4(w,1.0);vUv=aUv;
    }`,`
    precision highp float;
    uniform sampler2D uTex;uniform float uAlpha,uNative;
    varying vec2 vUv;
    void main(){
      if(uAlpha>0.0&&texture2D(uTex,uNative>.5?fract(vUv):vUv).a<uAlpha)discard;
      float d=min(gl_FragCoord.z,.999999)*255.0;
      gl_FragColor=vec4(floor(d)/255.0,fract(d),0.0,1.0);
    }`,true));
  try{p=compileShadow();}catch(e){if(paletteShadow){paletteShadow=false;try{p=compileShadow();}catch(fallback){release(terrain);throw fallback;}}else{release(terrain);throw e;}}
  const a=['aPosition','aUv','aGrassTint','cpmPart'].map(k=>gl.getAttribLocation(p,k));
  const u=Object.fromEntries(['uLightMatrix','uItemModel','uUseItemModel','uOrigin','uYaw','uNative','uTilt','uImpactRoll','uTex','uAlpha','uCpmPalette','uCpmDirect'].map(k=>[k,gl.getUniformLocation(p,k)]));
  let depth=120,matrix=IDENTITY,signature='',farSignature='',hullSignature='',hullIdentity=null,farMatrix=IDENTITY,hullMatrix=IDENTITY;
  const actorTransform=new Float32Array(4),farTransform=new Float32Array(4),hullTransform=new Float32Array(4);
  const farData=new Float32Array(4),hullData=new Float32Array(4),footprint=new Float32Array(4);
  const atlasData=new Float32Array([1/actor.width,1/actor.height,actorSize,hullSize]);
  function lightMatrix(center,radius,light,span=depth){
    const eye=center.map((v,i)=>v+light[i]*(span*.51));
    return mat4(ortho(radius,1,span),lookAt(eye,center,[0,1,0]));
  }
  function stableTerrainMatrix(center,radius,light,span,map,ox,oz){
    const matrix=lightMatrix(center,radius,light,span),texel=2/map.size;
    // Lock the sampling grid to the world, not the rounded focus position
    // or the floating local origin. Refocusing only shifts by whole texels.
    for(let i=0;i<2;i++){
      const worldPhase=matrix[12+i]-ox*matrix[i]-oz*matrix[8+i];
      matrix[12+i]+=Math.round(worldPhase/texel)*texel-worldPhase;
    }
    return matrix;
  }
  function transformBetween(out,other,ratio,zratio){
    out.set([ratio,other[12]-ratio*matrix[12],other[13]-ratio*matrix[13],other[14]-zratio*matrix[14]]);
  }
  function pass(map,transform,width,height,draw,planes,x=0,side=map.size){
    gl.bindFramebuffer(gl.FRAMEBUFFER,map.fbo);gl.viewport(x,0,side,side);
    gl.clearColor(1,1,0,1);gl.depthMask(true);gl.depthFunc(gl.LESS);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    if(map.width){gl.enable(gl.SCISSOR_TEST);gl.scissor(x,0,side,side);}
    gl.clear(nativeDepth?gl.DEPTH_BUFFER_BIT:gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(map.width)gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(p);gl.uniformMatrix4fv(u.uLightMatrix,false,transform);gl.uniform1i(u.uTex,0);
    let itemMode=false;gl.uniform1f(u.uUseItemModel,0);if(u.uCpmPalette){gl.uniform1i(u.uCpmPalette,DIRECT_PALETTE_UNIT);bindDirectPalette(gl);gl.uniform1i(u.uCpmDirect,0);}
    try{
      const submit=(buffer,count,stride,uv,material,x,y,z,yaw=0,native=false,index=null,cutout=.42,tilt=0,first=0,model=null,impactRoll=0,indexType=gl.UNSIGNED_SHORT,terrainGrass=false,palette=null)=>{
        if(!count)return;
        if(u.uCpmDirect){gl.uniform1i(u.uCpmDirect,palette?1:0);if(palette)bindDirectPalette(gl,palette.texture);}
        if(Boolean(model)!==itemMode){itemMode=Boolean(model);gl.uniform1f(u.uUseItemModel,itemMode?1:0);}
        if(model)gl.uniformMatrix4fv(u.uItemModel,false,model);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        if(a[3]>=0){if(palette){gl.enableVertexAttribArray(a[3]);gl.vertexAttribPointer(a[3],1,gl.FLOAT,false,stride,32);}else gl.disableVertexAttribArray(a[3]);}
        if(terrainGrass){gl.enableVertexAttribArray(a[2]);gl.vertexAttribPointer(a[2],1,gl.FLOAT,false,stride,24);}
        else{gl.disableVertexAttribArray(a[2]);gl.vertexAttrib1f(a[2],0.);}
        gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],3,gl.FLOAT,false,stride,0);
        if(material){
          gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,material);
          gl.enableVertexAttribArray(a[1]);gl.vertexAttribPointer(a[1],2,gl.FLOAT,false,stride,uv);
        }else{gl.disableVertexAttribArray(a[1]);gl.vertexAttrib2f(a[1],0,0);}
        gl.uniform1f(u.uAlpha,material?cutout:0);
        gl.uniform3f(u.uOrigin,x,y,z);gl.uniform1f(u.uYaw,yaw);gl.uniform1f(u.uNative,native?1:0);gl.uniform1f(u.uTilt,tilt);gl.uniform1f(u.uImpactRoll,impactRoll);
        if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.drawElements(gl.TRIANGLES,count,indexType,first*(indexType===gl.UNSIGNED_INT?4:2));}
        else gl.drawArrays(gl.TRIANGLES,first,count);
      };submit.cpmPalette=!!u.uCpmDirect;draw(submit,planes);
    }finally{if(a[3]>=0)gl.disableVertexAttribArray(a[3]);gl.disableVertexAttribArray(a[2]);gl.vertexAttrib1f(a[2],0.);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);}
  }
  let nearLayout='',nearCasterKey=null,nearAtlas=null;
  function render({target,focus=target,originX,originZ,revision,width,height,light=SUN,extent=mobile?24:40,
    nearCasterSignature=null,stableRevision='',casterAtlas=null,
    farExtent=extent*2.6,liveExtent=minimumActorExtent,hull},draw,drawActor,drawHull){
    actorReady=farReady=hullReady=false;
    if(allocationFailed)return;
    if(!allocate(terrain)){allocationFailed=true;return;}
    depth=Math.max(120,extent*3.4);
    // Conservative compatibility path only: analytical taps above remain tight.
    const lowSun=1/Math.max(.20,Math.abs(light[1]));
    footprint[0]=3.5*extent*lowSun/(size*119);footprint[1]=3.2*farExtent*lowSun/(far.size*119);
    const step=extent>=48?8:4;
    const cx=Math.round(focus.x/step)*step,cz=Math.round(focus.z/step)*step,cy=Math.round(focus.y/step)*step;
    const next=[cx,cy,cz,originX,originZ,extent,...light,revision].join('/');
    if(next!==signature){
      signature=next;
      const layout=nearCasterSignature?[cx,cy,cz,originX,originZ,extent,...light,stableRevision].join('/'):'';
      if(!layout||layout!==nearLayout)
        matrix=stableTerrainMatrix([cx-originX,cy,cz-originZ],extent,light,depth,terrain,originX,originZ);
      const planes=viewPlanes(IDENTITY,matrix);
      const casters=nearCasterSignature?.(planes)??null;
      if(!layout||layout!==nearLayout||casterAtlas!==nearAtlas||casters!==nearCasterKey)
        pass(terrain,matrix,width,height,draw,planes);
      nearLayout=layout;nearCasterKey=casters;nearAtlas=casterAtlas;
    }
    if(farExtent>extent&&!farAllocationFailed){
      if(!allocate(far))farAllocationFailed=true;
      else{
        const span=Math.max(720,farExtent*3.5),grid=Math.max(12,Math.round(farExtent/9));
        const snap=n=>Math.round(n/grid)*grid;
        const fx=snap(focus.x),fy=snap(focus.y),fz=snap(focus.z);
        const key=[fx,fy,fz,originX,originZ,farExtent,...light,revision].join('/');
        if(key!==farSignature){
          farSignature=key;
          farMatrix=stableTerrainMatrix([fx-originX,fy,fz-originZ],farExtent,light,span,far,originX,originZ);
          pass(far,farMatrix,width,height,draw,viewPlanes(IDENTITY,farMatrix));
        }
        const zratio=(depth-1)/(span-1);
        transformBetween(farTransform,farMatrix,extent/farExtent,zratio);
        farData.set([zratio,119/(span-1),1/far.size,1]);farReady=true;
      }
    }
    if((!drawActor&&!(drawHull&&hull&&hullFits))||actorAllocationFailed)return;
    if(!allocate(actor)){actorAllocationFailed=true;return;}
    if(drawHull&&hull&&hullFits){
      const span=Math.max(1200,hull.radius*4),zratio=(depth-1)/(span-1);
      const key=[...hull.center,hull.radius,originX,originZ,...light,...hull.pose,hull.revision].join('/');
      if(hullIdentity!==hull.identity||hullSignature!==key){
        hullIdentity=hull.identity;hullSignature=key;
        hullMatrix=lightMatrix([hull.center[0]-originX,hull.center[1],hull.center[2]-originZ],hull.radius,light,span);
        pass(actor,hullMatrix,width,height,drawHull,undefined,actorSize,hullSize);
      }
      transformBetween(hullTransform,hullMatrix,extent/hull.radius,zratio);
      hullData.set([zratio,119/(span-1),0,1]);footprint[2]=3.2*hull.radius*lowSun/(hullSize*119);hullReady=true;
    }
    if(drawActor){
      const actorExtent=Math.min(extent,Math.max(minimumActorExtent,liveExtent));
      footprint[3]=3.2*actorExtent*lowSun/(actorSize*119);
      const live=lightMatrix([target.x-originX,target.y+.9,target.z-originZ],actorExtent,light);
      transformBetween(actorTransform,live,extent/actorExtent,1);
      pass(actor,live,width,height,hull&&drawHull&&!hullFits?send=>{drawActor(send);drawHull(send);}:drawActor);
      actorReady=true;
    }
  }
  const cached=new WeakMap();
  function apply(program,enabled=true,receiveActor=false){
    let k=cached.get(program);
    if(!k){k=Object.fromEntries(['uLighting','uLightMatrix','uShadowPixel','uShadowDepthScale','uShadowMap','uPlayerShadowMap',
      'uPlayerShadowOn','uPlayerShadowTransform','uFarShadowMap','uFarShadowTransform','uFarShadowData','uHullShadowTransform','uHullShadowData','uShadowAtlas','uShadowFootprint'].map(n=>[n,gl.getUniformLocation(program,n)]));cached.set(program,k);}
    enabled=enabled&&!!terrain.texture;
    const actorOn=enabled&&actorReady&&receiveActor, hullOn=enabled&&hullReady;
    gl.uniform1f(k.uLighting,enabled?1:0);
    gl.uniform1i(k.uShadowMap,1);gl.uniform1i(k.uPlayerShadowMap,2);gl.uniform1i(k.uFarShadowMap,7);
    gl.uniform1f(k.uPlayerShadowOn,actorOn?1:0);
    if(!enabled){if(hardware)bindHardwarePCF(gl);return;}
    gl.uniformMatrix4fv(k.uLightMatrix,false,matrix);
    gl.uniform1f(k.uShadowPixel,1/size);gl.uniform1f(k.uShadowDepthScale,119/(depth-1));
    gl.uniform4fv(k.uShadowAtlas,atlasData);gl.uniform4fv(k.uShadowFootprint,footprint);
    if(actorOn)gl.uniform4fv(k.uPlayerShadowTransform,actorTransform);
    farData[3]=Number(farReady);hullData[3]=Number(hullOn);
    gl.uniform4fv(k.uFarShadowTransform,farTransform);gl.uniform4fv(k.uFarShadowData,farData);
    gl.uniform4fv(k.uHullShadowTransform,hullTransform);gl.uniform4fv(k.uHullShadowData,hullData);
    if(hardware)bindHardwarePCF(gl,terrain.texture);
    else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,terrain.texture);}
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,(actorOn||hullOn)?actor.texture:terrain.texture);
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,farReady?far.texture:terrain.texture);
    gl.activeTexture(gl.TEXTURE0);
  }
  function reset(){
    signature=farSignature=hullSignature=nearLayout='';hullIdentity=nearCasterKey=nearAtlas=null;
    actorReady=farReady=hullReady=false;
    allocationFailed=farAllocationFailed=actorAllocationFailed=false;
  }
  return {render,apply,setEnabled(on){reset();if(!on){release(terrain);release(far);release(actor);}},
    dispose(){gl.deleteProgram(p);release(terrain);release(far);release(actor);}};
}
