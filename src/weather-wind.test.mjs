import assert from 'node:assert/strict';
import {makeWeatherPrecipitation} from './render/weather-precipitation.js';
function mock(){const calls={buffer:null,lines:0,points:0};const gl={drawingBufferHeight:720,LINES:1,POINTS:2,createBuffer:()=>({}),getUniformLocation:()=>0,getAttribLocation:()=>0,
bufferData:(kind,data)=>calls.buffer=Float32Array.from(data),drawArrays:(mode,start,n)=>{if(mode===1)calls.lines=n;else calls.points+=n}};
for(const name of ['bindBuffer','enableVertexAttribArray','vertexAttribPointer','uniformMatrix4fv','uniform1f','uniform3f','useProgram','enable','disable','blendFunc','depthMask','deleteBuffer','deleteProgram'])gl[name]=()=>{};
return {gl,calls,draw:makeWeatherPrecipitation(gl,()=>({}))}}
const matrix=Float32Array.of(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),args={projection:matrix,view:matrix,eye:[0,5,0],dt:1/60,rain:.96,snow:0,roofAt:()=>0};
for(const [wx,wz] of [[0,0],[.75,-.5],[-.65,.8]]){
 const {draw,calls}=mock();for(let i=0;i<100;i++){draw({...args,windX:wx,windZ:wz});assert.ok(draw.stats.roofQueries<=64);}
 assert.ok(calls.lines>100);assert.ok(calls.buffer.every(Number.isFinite));
 for(let i=0;i<calls.lines*5;i+=10){assert.ok(Math.abs(calls.buffer[i+5]-calls.buffer[i]+wx*9*.023)<1e-5);assert.ok(Math.abs(calls.buffer[i+7]-calls.buffer[i+2]+wz*9*.023)<1e-5);assert.ok(calls.buffer[i+6]>calls.buffer[i+1]);}
 assert.equal(draw({...args,underwater:true}),0);
}
const inside=mock();for(let i=0;i<60;i++)assert.equal(inside.draw({...args,roofAt:()=>100,windX:.8,windZ:.6}),0);
const snow=mock();for(let i=0;i<120;i++)snow.draw({...args,rain:0,snow:.96,windX:.8,windZ:-.4,mobile:true});
assert.ok(snow.calls.points>0);assert.ok(snow.calls.buffer.every(Number.isFinite));assert.ok(snow.draw.stats.roofQueries<=36);
console.log('Rain streaks follow wind on both axes; snow mobile finite; roof, underwater, query limits preserved.');
