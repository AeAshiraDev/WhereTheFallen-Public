import {isGL2} from './gl-profile.js?v=1';
// A short directional ray through camera depth, not a second shadow map.
export const contactMaskFragment=String.raw`
precision highp float;
varying vec2 vUV;
uniform sampler2D uTexture;
uniform vec4 uProjection; // x/y scales, z coefficients
uniform vec3 uSunView;
uniform float uStrength;
float linearDepth(float n){return uProjection.w/(n*2.-1.+uProjection.z);}
void main(){
  float d=texture2D(uTexture,vUV).r;
  if(d>=.999999){gl_FragColor=vec4(0.);return;}
  float z=linearDepth(d);
  float fade=1.-smoothstep(14.,28.,z);
  if(fade<=0.||z<.13){gl_FragColor=vec4(0.);return;}
  vec3 p=vec3((vUV*2.-1.)*z/uProjection.xy,-z);
  float shadow=0.;
  for(int i=0;i<8;i++){
    float t=.075+float(i)*.114;
    vec3 q=p+uSunView*t;
    if(q.z>=-.08)break;
    vec2 uv=.5+q.xy*uProjection.xy/(-2.*q.z);
    if(any(lessThan(uv,vec2(.003)))||any(greaterThan(uv,vec2(.997))))break;
    float gap=-q.z-linearDepth(texture2D(uTexture,uv).r);
    float bias=.018+z*.0014;
    if(gap>bias && gap<.10+t*.07){
      shadow=(1.-.65*t)*smoothstep(bias,bias+.027,gap);
      break;
    }
  }
  vec2 edge=smoothstep(vec2(0.),vec2(.042),min(vUV,1.-vUV));
  gl_FragColor=vec4(shadow*fade*edge.x*edge.y*uStrength,0.,0.,1.);
}
`;
const vertex='attribute vec2 aPos;varying vec2 vUV;void main(){vUV=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}';
const blend='precision mediump float; varying vec2 vUV;uniform sampler2D uTexture;void main(){gl_FragColor=vec4(0.,0.,0.,texture2D(uTexture,vUV).r);}';
const present='precision mediump float; varying vec2 vUV;uniform sampler2D uTexture;void main(){gl_FragColor=texture2D(uTexture,vUV);}';

export function makeContactShadows(gl,link,{nativeFX=true}={}){
  const core=isGL2(gl),fast=core&&nativeFX&&gl.getContextAttributes()?.antialias===false;
  if((!core&&!gl.getExtension('WEBGL_depth_texture'))||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision)return null;
  let w=0,h=0,mw=0,mh=0,scene,mask,color,depth,coverage,failed=false;
  const programs=[];
  function prepare(fragment,names=[]){
    const program=link(vertex,fragment);programs.push(program);
    return {program,a:gl.getAttribLocation(program,'aPos'),uniforms:Object.fromEntries(['uTexture',...names].map(n=>[n,gl.getUniformLocation(program,n)]))};
  }
  let ray,tint,copy;
  try{ray=prepare(contactMaskFragment,['uProjection','uSunView','uStrength']);tint=prepare(blend);copy=prepare(present);}
  catch(e){for(const p of programs)gl.deleteProgram(p);throw e;}
  const triangle=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,triangle);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  function release(){
    for(const f of [scene,mask])if(f)gl.deleteFramebuffer(f);
    for(const t of [color,depth,coverage])if(t)gl.deleteTexture(t);
    scene=mask=color=depth=coverage=null;w=h=0;
  }
  function tex(width,height,format,type,filter,internal=format){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,internal,width,height,0,format,type,null);
    return t;
  }
  function begin(width,height){
    if(failed)return false;
    if(w!==width||h!==height){
      release();
      w=width;h=height;mw=Math.ceil(w/2);mh=Math.ceil(h/2);
      gl.activeTexture(gl.TEXTURE0);
      color=tex(w,h,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);
      depth=tex(w,h,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST,core?gl.DEPTH_COMPONENT24:gl.DEPTH_COMPONENT);
      coverage=tex(mw,mh,fast?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR,fast?gl.R8:gl.RGBA);
      scene=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,scene);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
      const good=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      mask=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,mask);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,coverage,0);
      if(!good||gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);failed=true;release();return false;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,scene);gl.viewport(0,0,w,h);return true;
  }
  function quad(p,texture,uniforms){
    gl.useProgram(p.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(p.uniforms.uTexture,0);uniforms?.(p.uniforms);
    gl.bindBuffer(gl.ARRAY_BUFFER,triangle);gl.enableVertexAttribArray(p.a);
    gl.vertexAttribPointer(p.a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disableVertexAttribArray(p.a);
  }
  function apply(projection,view,sun,strength){
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);
    gl.bindFramebuffer(gl.FRAMEBUFFER,mask);gl.viewport(0,0,mw,mh);
    quad(ray,depth,u=>{
      gl.uniform4f(u.uProjection,projection[0],projection[5],projection[10],projection[14]);
      gl.uniform3f(u.uSunView,view[0]*sun[0]+view[4]*sun[1]+view[8]*sun[2],
        view[1]*sun[0]+view[5]*sun[1]+view[9]*sun[2],view[2]*sun[0]+view[6]*sun[1]+view[10]*sun[2]);
      gl.uniform1f(u.uStrength,strength);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER,scene);gl.viewport(0,0,w,h);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    quad(tint,coverage);
    gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  }
  function finish(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
    gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);
    gl.colorMask(true,true,true,true);
    if(fast){
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene);
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
    }else quad(copy,color);
    gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  }
  return {begin,apply,finish,release};
}

// Never feed the readability lift into the voxel light meter or gameplay.
export const avatarSkylightFactor=(sky,readable)=>readable?1:.20+.80*sky/15;

