// Clip the opening in homogeneous screen space, including when the camera
// is next to the plane and some of its corners are behind the eye.
export function portalAperture(g,view,projection,ox,oz,width,height){
  const mul=(m,v)=>[0,1,2,3].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]*v[3]);
  let poly=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
    const a=(u-.5)*g.width;
    return mul(projection,mul(view,[g.cx-ox+g.rx*a,g.y+1+v*g.height,g.cz-oz+g.rz*a,1]));
  });
  for(const plane of [p=>p[3]-.0001,p=>p[3]+p[0],p=>p[3]-p[0],p=>p[3]+p[1],p=>p[3]-p[1]]){
    const next=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],d=plane(a),e=plane(b);
      if(d>=0)next.push(a);
      if((d>=0)!==(e>=0)){const t=d/(d-e);next.push(a.map((n,j)=>n+(b[j]-n)*t));}
    }
    poly=next;if(poly.length<3)return null;
  }
  const px=poly.map(p=>(p[0]/p[3]+1)*width*.5),py=poly.map(p=>(p[1]/p[3]+1)*height*.5);
  const x=Math.max(0,Math.floor(Math.min(...px))-2),y=Math.max(0,Math.floor(Math.min(...py))-2);
  const w=Math.min(width,Math.ceil(Math.max(...px))+2)-x,h=Math.min(height,Math.ceil(Math.max(...py))+2)-y;
  return w>3&&h>3?{x,y,w,h}:null;
}
export function portalCropProjection(p,{x,y,w,h},width,height){
  const out=new Float32Array(p),sx=width/w,sy=height/h,tx=(width-2*x-w)/w,ty=(height-2*y-h)/h;
  for(let i=0;i<16;i+=4){out[i]=p[i]*sx+p[i+3]*tx;out[i+1]=p[i+1]*sy+p[i+3]*ty;}
  return out;
}
// Map remote points back into the source camera's existing coordinate frame.
export function transferPortalView(view,mappedOrigin,axes){
  const out=new Float32Array(16);
  for(let c=0;c<4;c++){
    const p=c===3?mappedOrigin:axes[c],w=c===3?1:0;
    for(let r=0;r<4;r++)out[c*4+r]=view[r]*p[0]+view[r+4]*p[1]+view[r+8]*p[2]+view[r+12]*w;
  }
  return out;
}
export function makePortalTarget(gl){
  let fbo=null,texture=null,depth=null,w=0,h=0,lastUse=0;
  const maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE),limit=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  function release(){
    if(fbo)gl.deleteFramebuffer(fbo);
    if(texture)gl.deleteTexture(texture);
    if(depth)gl.deleteRenderbuffer(depth);
    fbo=texture=depth=null;w=h=0;
  }
  function paint(rect,width,height,now,fn){
    const max=Math.min(maxSize,limit);
    if(gl.isContextLost()||rect.w>max||rect.h>max)return null;
    lastUse=now;
    try{
      if(!fbo||w<rect.w||h<rect.h){
        const rw=Math.min(max,Math.max(w,Math.ceil(rect.w/128)*128)),rh=Math.min(max,Math.max(h,Math.ceil(rect.h/128)*128));
        release();w=rw;h=rh;
        fbo=gl.createFramebuffer();texture=gl.createTexture();depth=gl.createRenderbuffer();
        gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
        for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24??gl.DEPTH_COMPONENT16,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){release();return null;}
      }else gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.viewport(0,0,rect.w,rect.h);
      gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,rect.w,rect.h);
      fn();
      return {texture,rect,origin:[rect.x,rect.y],size:[w,h]};
    }finally{
      gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      gl.viewport(0,0,width,height);gl.activeTexture(gl.TEXTURE0);
    }
  }
  return {paint,idle:now=>{if(fbo&&now-lastUse>1800)release();},release};
}
