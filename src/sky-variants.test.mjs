import assert from 'node:assert/strict';
import {makeSurvivalSky} from './render/survival-sky.js';
function fake(depth,core=false){
 const programs=[],calls={active:null,depthMask:null,drawDepthMask:null};
 const gl={getExtension:()=>depth?{}:null,getShaderPrecisionFormat:()=>({precision:23}),getAttribLocation:()=>0,getUniformLocation:()=>0,createBuffer:()=>({}),
   useProgram:p=>calls.active=p,depthMask:v=>{calls.depthMask=v},drawArrays:()=>{calls.drawDepthMask=calls.depthMask}};
 for(const name of ['bindBuffer','bufferData','enable','disable','depthFunc','enableVertexAttribArray','vertexAttribPointer','uniform3f','uniform2f','uniform3fv','uniform1f','uniform1i','activeTexture','bindTexture'])gl[name]=()=>{};
 if(core){gl.texStorage3D=()=>{};gl.createVertexArray=()=>{};}
 const draw=makeSurvivalSky(gl,(v,f)=>{const p={v,f};programs.push(p);return p},{});
 return {programs,calls,draw}
}
const m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],sky={horizon:[0,0,0],zenith:[0,0,1],sun:[0,1,0],stars:0,direct:1,mist:0},eye=[0,250,0];
for(const [depth,core] of [[true,false],[false,false],[false,true]]){
 const {programs,calls,draw}=fake(depth,core);
 assert.equal(programs.length,depth||core?4:3);
 for(const [mode,q,idx,writes] of [[0,1,0,false],[1,1,1,false],[2,-1,2,false],[2,1,depth||core?3:2,depth||core]]){
   draw(m,m,sky,eye,mode,q,320);
   assert.equal(calls.active,programs[idx]);assert.equal(calls.drawDepthMask,writes);
   assert.equal(calls.active.f.includes('gl_FragDepthEXT='),writes);
 }
 draw(m,m,{...sky,mist:1},eye,2,1,320);assert.equal(calls.active,programs[0]);assert.equal(calls.drawDepthMask,false);
 assert.equal(programs[0].f.includes('wgCloudSpan'),false);
}
console.log('Sky mode specialization: off/soft/reflections no depth writes, blocky depth supported, fog switch and no-depth fallback verified.');
