export function mirroredView(view,plane){
  const m=new Float32Array(view);
  for(let i=0;i<4;i++){m[12+i]+=view[4+i]*(2*plane);m[4+i]=-view[4+i];}
  return m;
}
// At most one reusable half-resolution target, discarded when no visible surface needs it.
export function makeWaterReflection(gl){
  let fbo=null,texture=null,depth=null,w=0,h=0,lastUse=0,failed=false;
  function release(){
    if(fbo)gl.deleteFramebuffer(fbo);
    if(texture)gl.deleteTexture(texture);
    if(depth)gl.deleteRenderbuffer(depth);
    fbo=texture=depth=null;w=h=0;
  }
  function idle(now,enabled){
    if(fbo&&(!enabled||now-lastUse>1800))release();
  }
  function draw(width,height,now,paint){
    if(failed||gl.isContextLost())return null;
    lastUse=now;
    const scale=Math.min(.48,640/width,420/height);
    const rw=Math.max(1,Math.round(width*scale)),rh=Math.max(1,Math.round(height*scale));
    try{
      if(rw!==w||rh!==h||!fbo){
        release();w=rw;h=rh;
        fbo=gl.createFramebuffer();texture=gl.createTexture();depth=gl.createRenderbuffer();
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        for(const setting of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,setting,gl.CLAMP_TO_EDGE);
        for(const setting of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,setting,gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          failed=true;release();return null;
        }
      }else gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.viewport(0,0,w,h);
      paint();
      return texture;
    }finally{
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      gl.viewport(0,0,width,height);gl.activeTexture(gl.TEXTURE0);
    }
  }
  return {draw,idle,release};
}

