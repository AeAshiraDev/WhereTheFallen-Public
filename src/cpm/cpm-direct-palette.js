const unit=9, fallback=new WeakMap();
export const DIRECT_PALETTE_UNIT=unit;
export const directPalettePositionGLSL=`
precision highp sampler2D;
attribute float cpmPart;
uniform sampler2D uCpmPalette;uniform bool uCpmDirect;
vec4 cpmM(int x){return texelFetch(uCpmPalette,ivec2(x,int(cpmPart)),0);}
vec3 cpmPosition(vec3 v,int off){vec4 q=vec4(v,1.0);return vec3(dot(cpmM(off),q),dot(cpmM(off+1),q),dot(cpmM(off+2),q));}
bool cpmShared(){return textureSize(uCpmPalette,0).x==8;}
vec4 cpmAt(int x,int row){return texelFetch(uCpmPalette,ivec2(x,row),0);}
vec3 cpmWorldPosition(vec3 v){if(!uCpmDirect)return v;vec3 q=cpmPosition(v,0);if(cpmShared()){int row=int(cpmM(6).x)-1;if(row>=0){vec4 t=vec4(q,1.0);q=vec3(dot(cpmAt(0,row),t),dot(cpmAt(1,row),t),dot(cpmAt(2,row),t));}}else if(cpmM(12).x>0.0)q=cpmPosition(q,6);return q;}
`;
export const directPaletteColorGLSL=`
attribute vec3 cpmNormal;
uniform bool uCpmShade;
vec3 cpmNorm(vec3 n,int off){return vec3(dot(cpmM(off).xyz,n),dot(cpmM(off+1).xyz,n),dot(cpmM(off+2).xyz,n));}
vec4 cpmColor(vec4 color){
 if(!uCpmDirect)return color;
 bool shared=cpmShared();vec4 outColor=cpmM(shared?7:13);
 if(uCpmShade){
  vec3 q=cpmNorm(cpmNormal,3);if(shared){int row=int(cpmM(6).y)-1;if(row>=0)q=vec3(dot(cpmAt(3,row).xyz,q),dot(cpmAt(4,row).xyz,q),dot(cpmAt(5,row).xyz,q));}else if(cpmM(12).y>0.0)q=cpmNorm(q,9);
  vec3 v=vec3(q.x,-q.y,q.z*0.05000000074505806);float len=length(v);
  if(len>9.999999747378752E-6){v/=len;float f=min(1.0,0.6000000238418579+0.4000000059604645*(max(0.0,dot(v,vec3(0.16168999671936035,0.8084499835968018,-0.5659199953079224)))+max(0.0,dot(v,vec3(-0.16168999671936035,0.8084499835968018,0.5659199953079224)))));outColor.rgb*=f;}
 }
 return outColor;
}
`;
export function bindDirectPalette(gl,texture=null){
 gl.activeTexture(gl.TEXTURE0+unit);
 if(!texture){texture=fallback.get(gl);if(!texture){texture=gl.createTexture();fallback.set(gl,texture);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,1,1,0,gl.RGBA,gl.FLOAT,new Float32Array([0,0,0,1]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}}
 gl.bindTexture(gl.TEXTURE_2D,texture);gl.activeTexture(gl.TEXTURE0);
}
export function packSharedOuter(pal,slot,maxSize){
 const h=pal.commands.length;if(!slot.outerId||slot.outerId.length!==h)slot.outerId=new Int32Array(h);
 const ids=slot.outerId,pp=slot.outerP??(slot.outerP=[]),oo=slot.outerO??(slot.outerO=[]);pp.length=oo.length=0;let lastP,lastO,row=-1;
 for(let i=0;i<h;i++){const c=pal.commands[i],p=c.p2,o=c.o2;if(p!==lastP||o!==lastO){lastP=p;lastO=o;if(p||o){row=pp.length;pp.push(p);oo.push(o);}else row=-1;}ids[i]=row;}
 const rows=h+pp.length;if(rows>maxSize||pp.length>h/2)return null;
 if(!slot.sharedData||slot.sharedData.length!==rows*32)slot.sharedData=new Float32Array(rows*32);
 const data=slot.sharedData;
 for(let i=0,b=0;i<h;i++,b+=32){const c=pal.commands[i],p=c.p,o=c.o,r=c.rgba,k=ids[i]>=0?h+ids[i]+1:0;
  data[b]=p[0];data[b+1]=p[1];data[b+2]=p[2];data[b+3]=p[3];data[b+4]=p[4];data[b+5]=p[5];data[b+6]=p[6];data[b+7]=p[7];data[b+8]=p[8];data[b+9]=p[9];data[b+10]=p[10];data[b+11]=p[11];
  data[b+12]=o[0];data[b+13]=o[1];data[b+14]=o[2];data[b+16]=o[3];data[b+17]=o[4];data[b+18]=o[5];data[b+20]=o[6];data[b+21]=o[7];data[b+22]=o[8];
  data[b+24]=c.p2?k:0;data[b+25]=c.o2?k:0;data[b+28]=r[0];data[b+29]=r[1];data[b+30]=r[2];data[b+31]=r[3];
 }
 for(let i=0,b=h*32;i<pp.length;i++,b+=32){const p=pp[i],o=oo[i];if(p){data[b]=p[0];data[b+1]=p[1];data[b+2]=p[2];data[b+3]=p[3];data[b+4]=p[4];data[b+5]=p[5];data[b+6]=p[6];data[b+7]=p[7];data[b+8]=p[8];data[b+9]=p[9];data[b+10]=p[10];data[b+11]=p[11];}if(o){data[b+12]=o[0];data[b+13]=o[1];data[b+14]=o[2];data[b+16]=o[3];data[b+17]=o[4];data[b+18]=o[5];data[b+20]=o[6];data[b+21]=o[7];data[b+22]=o[8];}}
 return {data,rows};
}
// Only synchronous palette preparation runs inside this batch. No draw/atlas upload is allowed.
const uploadBatches=new WeakSet();
export function withDirectPaletteUploadBatch(gl,prepare){
 if(typeof gl.texStorage3D!=='function'||uploadBatches.has(gl))return prepare();
 const keys=[gl.UNPACK_FLIP_Y_WEBGL,gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_ROWS,gl.UNPACK_SKIP_PIXELS],old=keys.map(k=>gl.getParameter(k));
 for(let i=0;i<keys.length;i++)if(old[i])gl.pixelStorei(keys[i],0);
 uploadBatches.add(gl);
 try{return prepare();}finally{uploadBatches.delete(gl);for(let i=0;i<keys.length;i++)if(old[i])gl.pixelStorei(keys[i],old[i]);gl.activeTexture(gl.TEXTURE0);}
}
export function createDirectPalette(gl){
 if(typeof gl.texStorage3D!=='function'||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1||gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)<=unit)return null;
 const maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE),slots=new Map();
 function prepare(p,buf){
  const pal=p.palette,h=pal?.commands.length??0;
  if(!pal?.valid||!h||h>maxSize||pal.vertices!==(p.vertexCount??p.vertices?.length/p.stride))return null;
  let q=slots.get(buf);if(!q){q={points:gl.createBuffer(),texture:gl.createTexture(),specs:null,size:0,data:new Float32Array(0)};slots.set(buf,q);}
  
    // Match the ordered immutable mesh objects; avoid string and temporary array allocation.
  const specs=q.specs;let changed=!specs||specs.length!==h;
  if(!changed)for(let i=0;i<h;i++)if(specs[i]!==pal.commands[i].spec){changed=true;break;}
  if(changed){
   const source=new Float32Array(pal.vertices*9);let at=0;
   for(let i=0;i<h;i++){const l=pal.commands[i].spec.local;for(let k=0;k<l.length;){const nx=l[k++],ny=l[k++],nz=l[k++];for(let j=0;j<4;j++){source[at++]=l[k++];source[at++]=l[k++];source[at++]=l[k++];source[at++]=nx;source[at++]=ny;source[at++]=nz;source[at++]=l[k++];source[at++]=l[k++];source[at++]=i;}}}
   gl.bindBuffer(gl.ARRAY_BUFFER,q.points);gl.bufferData(gl.ARRAY_BUFFER,source,gl.STATIC_DRAW);q.specs=pal.commands.map(c=>c.spec);
  }
  const shared=packSharedOuter(pal,q,maxSize);
  let data,rows,width;if(shared){data=shared.data;rows=shared.rows;width=8;}else{
  rows=h;width=14;if(q.data.length!==h*56)q.data=new Float32Array(h*56);
  data=q.data;
  
  for(let i=0,b=0;i<h;i++,b+=56){const c=pal.commands[i],p=c.p,o=c.o,p2=c.p2,o2=c.o2,r=c.rgba;
   data[b]=p[0];data[b+1]=p[1];data[b+2]=p[2];data[b+3]=p[3];data[b+4]=p[4];data[b+5]=p[5];data[b+6]=p[6];data[b+7]=p[7];data[b+8]=p[8];data[b+9]=p[9];data[b+10]=p[10];data[b+11]=p[11];
   data[b+12]=o[0];data[b+13]=o[1];data[b+14]=o[2];data[b+16]=o[3];data[b+17]=o[4];data[b+18]=o[5];data[b+20]=o[6];data[b+21]=o[7];data[b+22]=o[8];
   if(p2){data[b+24]=p2[0];data[b+25]=p2[1];data[b+26]=p2[2];data[b+27]=p2[3];data[b+28]=p2[4];data[b+29]=p2[5];data[b+30]=p2[6];data[b+31]=p2[7];data[b+32]=p2[8];data[b+33]=p2[9];data[b+34]=p2[10];data[b+35]=p2[11];}
   if(o2){data[b+36]=o2[0];data[b+37]=o2[1];data[b+38]=o2[2];data[b+40]=o2[3];data[b+41]=o2[4];data[b+42]=o2[5];data[b+44]=o2[6];data[b+45]=o2[7];data[b+46]=o2[8];}
   data[b+48]=p2?1:0;data[b+49]=o2?1:0;data[b+52]=r[0];data[b+53]=r[1];data[b+54]=r[2];data[b+55]=r[3];
  }
  }
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,q.texture);
  // beginUpload/endUpload isolate pixel transfer state for the entire model revision.
  if(q.size<rows||q.width!==width){q.width=width;q.size=Math.min(maxSize,Math.ceil(rows/128)*128);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,width,q.size,0,gl.RGBA,gl.FLOAT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,width,rows,gl.RGBA,gl.FLOAT,data);gl.activeTexture(gl.TEXTURE0);
  return {points:q.points,texture:q.texture,shade:pal.shade};
 }
 function dispose(){for(const q of slots.values()){gl.deleteBuffer(q.points);gl.deleteTexture(q.texture);}slots.clear();}
 const keys=[gl.UNPACK_FLIP_Y_WEBGL,gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_ROWS,gl.UNPACK_SKIP_PIXELS];
 // Palette preparation is synchronous and never changes unpack state itself. Only change nonzero keys. Preserve the queried values, even for nondefault row/skip flags.
 function beginUpload(){if(uploadBatches.has(gl))return null;const old=keys.map(k=>gl.getParameter(k));for(let i=0;i<keys.length;i++)if(old[i])gl.pixelStorei(keys[i],0);return old;}
 function endUpload(old){for(let i=0;i<keys.length;i++)if(old[i])gl.pixelStorei(keys[i],old[i]);gl.activeTexture(gl.TEXTURE0);}
 return {prepare,beginUpload,endUpload,dispose};
}
