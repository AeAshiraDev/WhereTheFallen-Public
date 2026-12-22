import {buildingFixtureInfo,isSign} from '../survival/building-fixtures.js?v=1';
const rotate=(x,z,d)=>d===1?[1-z,x]:d===2?[1-x,1-z]:d===3?[z,1-x]:[x,z];
export function signFace(id,x,y,z){
 const s=buildingFixtureInfo(id);if(!isSign(id))return null;
 const top=s.wall?.8125:1,bottom=s.wall?.25:.4375,front=s.wall?.140625:.5625;
 const offset=front+.004;
 const corners=[[.08,top-.035,offset],[.92,top-.035,offset],[.92,bottom+.035,offset],[.08,bottom+.035,offset]].map(([a,b,c])=>{const [u,v]=rotate(a,c,s.dir);return [x+u,y+b,z+v];});
 const normal=[[0,0,1],[-1,0,0],[0,0,-1],[1,0,0]][s.dir];
 return {corners,normal,dark:['dark_oak','mangrove','pine'].includes(s.wood)};
}
export function makeSignRenderer(gl,link){
 const program=link('attribute vec3 aPosition;attribute vec2 aUV;uniform mat4 uProjection,uView;varying vec2 vUV;void main(){gl_Position=uProjection*uView*vec4(aPosition,1.0);vUV=aUV;}','precision mediump float; varying vec2 vUV;uniform sampler2D uText;uniform float uLight;void main(){vec4 c=texture2D(uText,vUV);if(c.a<.25)discard;gl_FragColor=vec4(c.rgb*uLight,c.a);}');
 const position=gl.getAttribLocation(program,'aPosition'),uv=gl.getAttribLocation(program,'aUV'),p=gl.getUniformLocation(program,'uProjection'),v=gl.getUniformLocation(program,'uView'),tex=gl.getUniformLocation(program,'uText'),light=gl.getUniformLocation(program,'uLight'),buffer=gl.createBuffer();
 const cached=new Map(),canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const ctx=canvas.getContext('2d');
 function texture(lines,dark){
  const key=JSON.stringify([dark,lines]);let t=cached.get(key);
  if(t){cached.delete(key);cached.set(key,t);return t;}
  ctx.clearRect(0,0,256,128);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=dark?'#f3e5c9':'#262b24';
  const used=lines.filter(s=>s.trim()).length;const single=used===1;
  for(let i=0;i<4;i++){if(!lines[i])continue;let size=single?36:26;do{ctx.font='bold '+size+'px sans-serif';if(ctx.measureText(lines[i]).width<=244||size<=10)break;size--;}while(true);ctx.fillText(lines[i],128,single?64:16+i*32);}
  t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  cached.set(key,t);if(cached.size>48){const [old,value]=cached.entries().next().value;gl.deleteTexture(value);cached.delete(old);}return t;
 }
 const data=new Float32Array(30),uvs=[[0,0],[1,0],[1,1],[0,1]],indices=[0,1,2,0,2,3];
 function draw(rows,eye,ox,oz,projection,view,read,daylight){
  const near=[];for(const [x,y,z,lines] of rows){const d=(x+.5-eye[0])**2+(y+.5-eye[1])**2+(z+.5-eye[2])**2;if(d>256)continue;const face=signFace(read(x,y,z),x,y,z);if(!face)continue;const c=face.corners[0],n=face.normal;if((eye[0]-c[0])*n[0]+(eye[2]-c[2])*n[2]<=0)continue;near.push({lines,face,d});}
  if(!near.length)return 0;near.sort((a,b)=>a.d-b.d);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(position);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
  gl.uniformMatrix4fv(p,false,projection);gl.uniformMatrix4fv(v,false,view);gl.uniform1i(tex,0);gl.uniform1f(light,Math.max(.4,Math.min(1,daylight)));
  gl.activeTexture(gl.TEXTURE0);const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  for(const {lines,face} of near.slice(0,24)){
    let i=0;for(const k of indices){const [x,y,z]=face.corners[k];data.set([x-ox,y,z-oz,...uvs[k]],i);i+=5;}
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,texture(lines,face.dark));gl.drawArrays(gl.TRIANGLES,0,6);
  }
  gl.depthMask(true);gl.disable(gl.BLEND);if(cull)gl.enable(gl.CULL_FACE);gl.disableVertexAttribArray(position);gl.disableVertexAttribArray(uv);return Math.min(24,near.length);
 }
 return {draw,clear(){for(const t of cached.values())gl.deleteTexture(t);cached.clear();}};
}
