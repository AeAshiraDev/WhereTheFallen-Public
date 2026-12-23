import {isGL2} from './gl-profile.js?v=1';
import {cloudShader} from './shader-clouds.js?v=layers2';
// One lightweight full-screen triangle; draw before terrain; only visible Blocky clouds write useful depth.
export function makeSurvivalSky(gl,link,cloudField){
  const core=isGL2(gl),cloudDepth=core||!!gl.getExtension("EXT_frag_depth");
  function makeVariant(style,writeDepth){
  const p=link(`
    attribute vec2 aPosition;varying vec2 vScreen;
    void main(){vScreen=aPosition;gl_Position=vec4(aPosition,0.0,1.0);}
  `,`
    ${writeDepth&&!core?"#extension GL_EXT_frag_depth : require":""}
    precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float;
    varying vec2 vScreen;
    uniform vec3 uForward,uRight,uUp,uHorizon,uZenith,uSun;
    uniform vec2 uFrustum,uLensOffset,uCloudDepthProjection;
    uniform float uStars,uCloudLight,uCloudQuality,uWeatherVeil,uSkyMist;
    uniform vec3 uCloudEye;
    ${style?cloudShader:""}
    float hash(vec2 cell){vec3 v=fract(vec3(cell.xyx)*.1031);v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
    void main(){
      if(uSkyMist>=1.0){gl_FragColor=vec4(uHorizon,1.0);${writeDepth?"gl_FragDepthEXT=1.0;":""}return;}
      vec3 ray=normalize(uForward+uRight*(vScreen.x+uLensOffset.x)*uFrustum.x+uUp*(vScreen.y+uLensOffset.y)*uFrustum.y);
      float altitude=max(0.0,ray.y);
      vec3 col=mix(uHorizon,uZenith,pow(altitude,.62));
      float along=dot(ray,uSun);
      float solar=smoothstep(-.045,.06,uSun.y);
      col+=vec3(1.0,.61,.26)*solar*(1.0-uWeatherVeil)*(.16*smoothstep(.86,.999,along)+.82*smoothstep(.9987,.9995,along));
      float lunar=1.0-solar;
      col+=vec3(.60,.75,1.0)*lunar*(1.0-uWeatherVeil)*(.08*smoothstep(.91,.998,-along)+.75*smoothstep(.9990,.9996,-along));
      if(uStars>.06&&altitude>.06){
        vec2 grid=(ray.xz/(ray.y+.30))*69.0;
        vec2 cell=floor(grid), d=fract(grid)-.5;
        float speck=(1.0-smoothstep(.025,.115,length(d)))*step(.974,hash(cell));
        col+=vec3(.67,.79,1.0)*speck*smoothstep(.06,.28,altitude)*uStars;
      }
      ${writeDepth?"float depth=1.0;":""}
      ${style===2?`
        vec2 hit=wgBlockSurface(ray,uCloudEye,uSun,uCloudQuality);
        if(hit.x>=0.0){
          float range=hit.x;
          col=wgBlockHit(col,ray,uSun,uCloudLight,hit.y,range);
          // World-space cloud depth lets terrain in front occlude it and keeps
          // the deck visible over terrain below it when looking down.
          ${writeDepth?`if(hit.x>.01&&range<6500.0&&uCloudQuality>-.5){
            float z=max(.001,hit.x*dot(ray,uForward));
            depth=clamp(.5*(1.0-uCloudDepthProjection.x+uCloudDepthProjection.y/z),0.0,1.0);
          }`:""}
        }
      `:style===1?"col=wgSoftClouds(col,ray,uCloudEye,uSun,uCloudLight,uCloudQuality);":""}
      ${writeDepth?"gl_FragDepthEXT=depth;":""}
      gl_FragColor=vec4(mix(col,uHorizon,uSkyMist),1.0);
    }
  `);
  const a=gl.getAttribLocation(p,'aPosition');
  const u=Object.fromEntries(['uForward','uRight','uUp','uHorizon','uZenith','uSun','uFrustum','uLensOffset','uStars','uCloudLight','uCloudEye','uCloudQuality','uCloudField','uCloudBase','uCloudDepthProjection','uWeatherVeil','uSkyMist'].map(name=>[name,gl.getUniformLocation(p,name)]));
  return {p,a,u};
  }
  // Only opaque Blocky decks need fragment-depth export. The other
  // shaders retain the exact sky math without the big dynamic mode branch.
  const variants=[makeVariant(0,false),makeVariant(1,false),makeVariant(2,false)];
  const depthVariant=cloudDepth?makeVariant(2,true):variants[2];
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  return (view,projection,sky,cloudEye,clouds,quality,cloudHeight)=>{
    // Write block faces before the terrain and its depth passes.
    const mist=sky.mist??0;
    if(mist>=1)clouds=0;
    const style=clouds>1.5?2:clouds>.5?1:0,writesDepth=cloudDepth&&style===2&&quality>-.5;
    const {p,a,u}=writesDepth?depthVariant:variants[style];
    if(writesDepth){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);}else gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(writesDepth);
    gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gl.uniform3f(u.uRight,view[0],view[4],view[8]);gl.uniform3f(u.uUp,view[1],view[5],view[9]);gl.uniform3f(u.uForward,-view[2],-view[6],-view[10]);
    if(writesDepth)gl.uniform2f(u.uCloudDepthProjection,projection[10],projection[14]);
    gl.uniform2f(u.uLensOffset,projection[8],projection[9]);
    gl.uniform2f(u.uFrustum,1/projection[0],1/projection[5]);gl.uniform3fv(u.uHorizon,sky.horizon);gl.uniform3fv(u.uZenith,sky.zenith);
    gl.uniform3fv(u.uSun,sky.sun);gl.uniform1f(u.uStars,sky.stars);gl.uniform1f(u.uWeatherVeil,sky.veil??0);gl.uniform1f(u.uSkyMist,mist);
    if(style){
      gl.uniform3fv(u.uCloudEye,cloudEye);gl.uniform1f(u.uCloudQuality,quality);gl.uniform1f(u.uCloudLight,sky.direct);
      gl.uniform1f(u.uCloudBase,cloudHeight);gl.uniform1i(u.uCloudField,5);
      gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,cloudField);gl.activeTexture(gl.TEXTURE0);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);if(writesDepth)gl.depthFunc(gl.LESS);
  };
}
