
export const isGL2=gl=>typeof gl?.texStorage3D==='function'&&typeof gl?.createVertexArray==='function';
export function legacyPair(gl,vertex,fragment,force=false){
 if(!isGL2(gl)||!force&&!/\b(dFdx|dFdy|fwidth|gl_FragDepthEXT)\s*(?:\(|=)/.test(fragment))return [vertex,fragment];
 const convert=(src,frag)=>{
  if(/^\s*#version\s+300\s+es/m.test(src))return src;
  src=src.replace(/^\s*#version\s+100\s*$/gm,'')
    .replace(/^\s*#extension\s+GL_(?:OES_standard_derivatives|EXT_frag_depth)\s*:[^\n]*/gm,'')
    .replace(/\battribute\b/g,'in').replace(/\bvarying\b/g,frag?'in':'out')
    .replace(/\btexture2D\b|\btextureCube\b/g,'texture')
    .replace(/\bgl_FragDepthEXT\b/g,'gl_FragDepth');
  let header='#version 300 es\n';
  if(frag&&/\bgl_FragColor\b/.test(src)){
   header+='out highp vec4 wgFragment;\n';src=src.replace(/\bgl_FragColor\b/g,'wgFragment');
  }
  return header+src;
 };
 return [convert(vertex,false),convert(fragment,true)];
}
export function actorSource(gl,type,source){
 return (type===gl.FRAGMENT_SHADER?legacyPair(gl,'',source,true)[1]:legacyPair(gl,source,'',true)[0]);
}


const shadowProfiles=new WeakMap(),unlitLocations=new WeakMap();
export function setGLShadowProfile(gl,mode){
 if(isGL2(gl)&&gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)shadowProfiles.set(gl,{mode,sampler:null,white:null});
}
export function getGLShadowProfile(gl){return shadowProfiles.get(gl)?.mode;}
// Unit 1 is reserved for the near shadow map; far and actor maps keep regular samplers.
export function bindHardwarePCF(gl,texture=null){
 const p=shadowProfiles.get(gl);if(p?.mode!=="pcf")return;
 if(!p.sampler){
  const s=p.sampler=gl.createSampler();
  gl.samplerParameteri(s,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.samplerParameteri(s,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.samplerParameteri(s,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.samplerParameteri(s,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.samplerParameteri(s,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.samplerParameteri(s,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 }
 gl.activeTexture(gl.TEXTURE1);
 if(!texture&&!p.white){
  p.white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,p.white);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT16,1,1,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,new Uint16Array([65535]));
 }
 gl.bindTexture(gl.TEXTURE_2D,texture??p.white);gl.bindSampler(1,p.sampler);gl.activeTexture(gl.TEXTURE0);
}
export function unlitSun(gl,program){
 let loc=unlitLocations.get(program);
 if(!loc){loc={light:gl.getUniformLocation(program,"uLighting"),map:gl.getUniformLocation(program,"uShadowMap")};unlitLocations.set(program,loc);}
 gl.uniform1f(loc.light,0);
 if(getGLShadowProfile(gl)==="pcf"){gl.uniform1i(loc.map,1);bindHardwarePCF(gl);}
}
