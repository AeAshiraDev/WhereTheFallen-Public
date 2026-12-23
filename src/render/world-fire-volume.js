// World-aligned pixel flames. Each exposed surface has angled layers that
// occupy real world space. All cells share a single cached vertex buffer.
import {caveBlackoutShader,bindRenderCaveBlackout} from './cave-blackout.js?v=7';
export const FIRE_VOLUME_LIMIT=64,FIRE_MAX_QUADS=14;
export function sameFireGeometry(a,b){
  if(a===b)return true;
  if(!a||!b||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++){
    if(!(i in a))continue;
    const p=a[i],q=b[i];
    if(p.bx!==q.bx||p.by!==q.by||p.bz!==q.bz||p.mask!==q.mask||p.seedX!==q.seedX||p.seedY!==q.seedY||p.seedZ!==q.seedZ||p.connectedAbove!==q.connectedAbove||p.distant!==q.distant)return false;
  }
  return true;
}
const SIDE=[[1,0],[-1,0],[0,1],[0,-1]];
const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296};
const cellSeed=(base,s)=>hash(base^Math.imul(s+1,2654435761));
export function fireVolumeVertices(rows,ox=0,oz=0,low=false,target=new Float32Array(FIRE_VOLUME_LIMIT*FIRE_MAX_QUADS*6*7)){
 let i=0,quads=0;
 function emit(x,y,z,u,v,seed,layer){
  target[i++]=x;target[i++]=y;target[i++]=z;target[i++]=u;target[i++]=v;target[i++]=seed;target[i++]=layer;
 }
 function sheet(ax,az,bx,bz,y,h,seed,layer){
  if(i+42>target.length)return;
  const a=ax-ox,b=bx-ox,c=az-oz,d=bz-oz,top=y+h;
  // Preserve the old triangle order and exact Float32 field values without
  // building 4 temporary vertex arrays for every sheet.
  emit(a,y,c,0,0,seed,layer);emit(b,y,d,1,0,seed,layer);emit(b,top,d,1,1,seed,layer);
  emit(a,y,c,0,0,seed,layer);emit(b,top,d,1,1,seed,layer);emit(a,top,c,0,1,seed,layer);
  quads++;
 }
 for(let n=0;n<Math.min(FIRE_VOLUME_LIMIT,rows.length);n++){
  const r=rows[n];
  const x=r.bx,y=r.by,z=r.bz,mask=r.mask;
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!mask)continue;
  const cx=x+.5,cz=z+.5,sx=r.seedX??x,sy=r.seedY??y,sz=r.seedZ??z;
  const seedBase=Math.imul(sx,73856093)^Math.imul(sy,19349663)^Math.imul(sz,83492791);
  for(let j=0;j<4;j++)if(mask&(1<<(j+1))){
   const [dx,dz]=SIDE[j],tx=-dz,tz=dx,seed=cellSeed(seedBase,j),h=(r.connectedAbove?1.79:1.49)+seed*.46;
   // Broad flame curtain on the outer surface; rooted low, tips rise over the block.
   const offset=.54+((x+y+z)&1)*.06,rx=cx+dx*offset,rz=cz+dz*offset;
   sheet(rx-tx*.52,rz-tz*.52,rx+tx*.52,rz+tz*.52,y+.025,h,seed,0);
   if(!low&&!r.distant){
    // Angled intersecting flame fin projects outward, so it is not a painted sprite.
    const skew=(seed-.5)*.18;
    sheet(rx-tx*(.35+skew),rz-tz*(.35+skew),rx+tx*(.35-skew)+dx*.34,rz+tz*(.35-skew)+dz*.34,y+.07,h*.83,cellSeed(seedBase,j+4),1);
    sheet(rx+tx*.30,rz+tz*.30,rx-tx*.30+dx*.25,rz-tz*.30+dz*.25,y+.03,h*.69,cellSeed(seedBase,j+9),2);
   }
  }
  if(mask&1){
   const h=.95+cellSeed(seedBase,13)*.37;
   // Real crossed upper tongues through the air above the block.
   sheet(cx-.44,cz-.44,cx+.44,cz+.44,y+.96,h,cellSeed(seedBase,14),0);
   sheet(cx-.44,cz+.44,cx+.44,cz-.44,y+.96,h*.88,cellSeed(seedBase,15),1);
  }
 }
 return {data:target.subarray(0,i),vertices:i/7,quads};
}
// One tiny repeatable random lattice. Hardware bilinear filtering replaces
// four procedural hashes for every smooth noise lookup, retaining cubic easing.
export const FIRE_NOISE_SIZE=128;
export function fireNoisePixels(size=FIRE_NOISE_SIZE){
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,v=Math.floor(hash(Math.imul(x+17,73856093)^Math.imul(y+37,19349663))*256);
  data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
 }
 return data;
}
export function makeWorldFireVolumeRenderer(gl,link){
 const noise=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noise);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,FIRE_NOISE_SIZE,FIRE_NOISE_SIZE,0,gl.RGBA,gl.UNSIGNED_BYTE,fireNoisePixels());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 gl.bindTexture(gl.TEXTURE_2D,null);
 const pr=link(
  `attribute vec3 aPos;attribute vec2 aUv;attribute vec2 aVariation;
  uniform mat4 uProjection,uView;uniform mediump float uTime;uniform vec3 uEye;
  varying mediump vec2 vUv;varying mediump vec2 vVariation;varying mediump vec3 vFirePos;varying mediump float vFireDistance;
  void main(){
   vec3 p=aPos;float wind=sin(uTime*2.7+aVariation.x*29.+aUv.y*5.);
   p.x+=wind*.055*aUv.y*aUv.y;
   p.z+=cos(uTime*2.1+aVariation.x*41.+aUv.y*4.)*.049*aUv.y*aUv.y;
   gl_Position=uProjection*uView*vec4(p,1.);
   vUv=aUv;vVariation=aVariation;vFirePos=p;vFireDistance=length(p.xz-uEye.xz)+.012*abs(p.y-uEye.y);
  }`,
  `precision mediump float;
  uniform mediump float uTime;
  varying mediump vec2 vUv;varying mediump vec2 vVariation;varying mediump vec3 vFirePos;varying mediump float vFireDistance;
  uniform vec3 uFogColor;uniform vec2 uFogRange;uniform sampler2D uFireNoise;
  ${caveBlackoutShader}
  float h(vec2 p){return texture2D(uFireNoise,(floor(p)+.5)*(1./128.)).r;}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uFireNoise,(i+f+.5)*(1./128.)).r;}
  void main(){
   // Quantized pixel grid, then an independent, continuous upward field.
   // Seed varies per cell and side, not a tiled texture or shared flipbook.
   vec2 pix=(floor(vUv*vec2(16.,22.))+.5)/vec2(16.,22.);
   float s=vVariation.x;float layer=vVariation.y;
   float t=uTime*(1.15+s*.93)+s*38.6+layer*7.17;
   float v=pix.y;
   float bend=(n(vec2(v*3.0+t*.62,s*37.0))- .5)*(.17+.16*v);
   float x=pix.x+bend;
   float tongues=n(vec2(x*(4.6+s*2.5)+s*31.0,t*2.1));
   float edgeNoise=n(vec2(x*10.0+s*43.0,t*1.7+layer*6.0));
   float peak=.38+.54*tongues+.12*edgeNoise;
   float envelope=1.-smoothstep(.35,.54,abs(x-.5)+v*.17);
   float shape=peak-v+(envelope-.66)*.26;
   if(shape<.0 || (v>.46 && envelope<.10))discard;
   vec2 adv=vec2(x*7.0+s*27.0,v*6.9-t*3.5);
   float flow=n(adv),fine=h(floor(vec2(x*16.0,v*22.0-t*6.0)+s*53.0));
   float heat=(1.-v)*.56+flow*.55+fine*.055+.10*envelope;
   // Holes and small red forks break up repeating contours at the very tips.
   if(v>.39 && shape<.08 && flow<.38)discard;
   vec3 col=vec3(.78,.075,.018);
   if(heat>.38)col=vec3(1.,.24,.018);
   if(heat>.54)col=vec3(1.,.43,.035);
   if(heat>.70)col=vec3(1.,.67,.10);
   if(heat>.84)col=vec3(1.,.87,.29);
   if(heat>.96)col=vec3(1.,.97,.62);
   if(shape<.07)col=mix(col,vec3(.85,.12,.020),.42);
   gl_FragColor=vec4(mix(col*(1.-wgCaveBlackout(vFirePos)),uFogColor,smoothstep(uFogRange.x,uFogRange.y,vFireDistance)),1.);
  }`);
 const a=['aPos','aUv','aVariation'].map(k=>gl.getAttribLocation(pr,k));
 const u=['uProjection','uView','uTime','uEye','uFogColor','uFogRange','uFireNoise'].map(k=>gl.getUniformLocation(pr,k));
 const buffer=gl.createBuffer(),scratch=new Float32Array(FIRE_VOLUME_LIMIT*FIRE_MAX_QUADS*6*7);
 let prev=null,px=0,pz=0,pl=false,vertexCount=0;
 function draw(rows,projection,view,ox,oz,time,low=false,eye=[0,0,0],fogColor=[0,0,0],fogRange=[10000,20000],restoreAtlas=null){
  if(!rows.length){prev=null;vertexCount=0;return 0;}
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  if(!sameFireGeometry(prev,rows)||px!==ox||pz!==oz||pl!==low){
   const mesh=fireVolumeVertices(rows,ox,oz,low,scratch);vertexCount=mesh.vertices;
   gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.DYNAMIC_DRAW);prev=rows;px=ox;pz=oz;pl=low;
  }
  if(!vertexCount)return 0;
  gl.useProgram(pr);bindRenderCaveBlackout(gl,pr);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noise);gl.uniform1i(u[6],0);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(a[i]);gl.vertexAttribPointer(a[i],[3,2,2][i],gl.FLOAT,false,28,[0,12,20][i]);}
  gl.uniformMatrix4fv(u[0],false,projection);gl.uniformMatrix4fv(u[1],false,view);gl.uniform1f(u[2],time%64);gl.uniform3fv(u[3],eye);gl.uniform3fv(u[4],fogColor);gl.uniform2fv(u[5],fogRange);
  const cull=gl.isEnabled(gl.CULL_FACE),blend=gl.isEnabled(gl.BLEND);
  if(cull)gl.disable(gl.CULL_FACE);if(blend)gl.disable(gl.BLEND);
  gl.drawArrays(gl.TRIANGLES,0,vertexCount);
  gl.bindTexture(gl.TEXTURE_2D,restoreAtlas);
  if(cull)gl.enable(gl.CULL_FACE);if(blend)gl.enable(gl.BLEND);
  return vertexCount;
 }
 return draw;
}
