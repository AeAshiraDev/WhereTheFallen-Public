import {readPreviewModel,decodePreviewTexture} from './bbmodel-preview.js?v=2';

// Render the catalog with one offscreen context and copy the result to each card.
export function createModelThumbnail(){
 const sample=document.createElement('canvas');
 sample.width=sample.height=144;
 const gl=sample.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [type,code] of [
   [gl.VERTEX_SHADER,`
     attribute vec3 position; attribute vec2 uv; attribute float shade;
     uniform vec3 center; uniform float scale;
     varying vec3 surface;
     void main(){
       vec3 p=position-center;
       float x=.866*p.x-.5*p.z;
       float z=.5*p.x+.866*p.z;
       gl_Position=vec4(x*scale,(.891*p.y-.454*z)*scale,-(.454*p.y+.891*z)*scale*.5,1.);
       surface=vec3(uv,shade);
     }`],
   [gl.FRAGMENT_SHADER,`
     precision mediump float;
     uniform sampler2D image;
     varying vec3 surface;
     void main(){
       vec4 color=texture2D(image,surface.xy);
       if(color.a<.42) discard;
       gl_FragColor=vec4(color.rgb*(.27+.73*surface.z),1.);
     }`],
 ]){
   const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);
 const center=gl.getUniformLocation(program,'center'),scale=gl.getUniformLocation(program,'scale');
 const buffer=gl.createBuffer(),texture=gl.createTexture();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const [name,value] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],
    [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,name,value);
 for(const [name,size,offset] of [['position',3,0],['uv',2,12],['shade',1,20]]){
   const loc=gl.getAttribLocation(program,name);
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,24,offset);
 }
 gl.enable(gl.DEPTH_TEST);
 return async (source,canvas)=>{
   const model=readPreviewModel(source),batch=model.batches.get(0);
   const image=await decodePreviewTexture(model.textures[0]?.src);
   if(!image||!batch){image?.close();return;}
   try{
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.uniform3fv(center,model.center);gl.uniform1f(scale,.92/model.radius);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(batch),gl.STREAM_DRAW);
     gl.drawArrays(gl.TRIANGLES,0,batch.length/6);
     canvas.getContext('2d').drawImage(sample,0,0,canvas.width,canvas.height);
   }finally{image.close();}
 };
}
