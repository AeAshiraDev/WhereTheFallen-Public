// Vehicle-local hyperspace plane and a bounded, inexpensive WebGL draw pass.
// Gameplay, collisions, and replication still use the complete hull.
import {vehicleOrigin} from '../world/assembled-vehicle.js?v=sidewheel2';
import {rigFacing} from '../world/vehicle-layout.js?v=overworld1024';

const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
const WARP_GATE_CLEARANCE=10;

export function vehicleWarpSweep(v,progress01,arriving=false){
  if(!v?.assembled||!v.extent?.every(Number.isFinite)||!Number.isFinite(progress01))return null;
  const facing=rigFacing(v.core),axis=facing%2?0:2,sign=facing===1||facing===2?1:-1;
  const min=v.extent[axis],max=v.extent[axis+3],front=sign>0?max:min,back=sign>0?min:max;
  const p=clamp(progress01),travel=ease(p);
  const start=front+sign*WARP_GATE_CLEARANCE,end=back-sign*WARP_GATE_CLEARANCE;
  const plane=start+(end-start)*travel;
  const pastTail=clamp((back-plane)*sign/WARP_GATE_CLEARANCE);
  // Close in reverse order: first compress height into a horizontal line,
  // then contract the line into a point. Never shrink while crossing the hull.
  const high=1-.992*ease(pastTail/.69);
  const wide=1-.992*ease((pastTail-.69)/.31);
  const alpha=.9*ease((1-pastTail)*8);
  return {axis,sign,plane,alpha,wide,high,arriving,visible(cell){
    if(!cell)return true;
    const center=(axis===0?cell.x:cell.z)+(cell.bounds?(cell.bounds[axis]+cell.bounds[axis+3])*.5:.5);
    const ahead=(center-plane)*sign>0;
    return arriving?ahead:!ahead;
  }};
}

// At T-4 grow the horizontal line first, then open the vertical aperture.
export function vehicleWarpGate(v,remaining){
  const gate=vehicleWarpSweep(v,0,false);if(!gate)return null;
  const t=Math.max(0,4000-remaining);
  return {...gate,clip:false,wide:.008+.992*ease(t/1250),high:.008+.992*ease((t-1250)/2050),alpha:.9};
}

const gpu=new WeakMap();
function buffers(gl,program){
  const old=gpu.get(gl);if(old?.program===program&&gl.isBuffer(old.buffer))return old;
  if(old&&gl.isBuffer(old.buffer))gl.deleteBuffer(old.buffer);
  const state={program,buffer:gl.createBuffer(),at:gl.getAttribLocation(program,'aPosition'),
    proj:gl.getUniformLocation(program,'uProjection'),view:gl.getUniformLocation(program,'uView'),
    color:gl.getUniformLocation(program,'uOutlineColor'),alpha:gl.getUniformLocation(program,'uOutlineAlpha')};
  gpu.set(gl,state);return state;
}

export function drawVehicleWarpPlane(gl,lineProgram,projection,view,v,ox,oz,sweep){
  if(!sweep||sweep.alpha<=0)return;
  const {axis,plane,alpha,sign}=sweep,across=axis===0?2:0;
  const l=v.extent[across]-.45,h=v.extent[across+3]+.45,b=v.extent[1]-.25,t=v.extent[4]+.45;
  const mu=(l+h)*.5,my=(b+t)*.5,w=(h-l)*.5*(sweep.wide??1),rise=(t-b)*.5*(sweep.high??1);
  const lo=mu-w,hi=mu+w,bottom=my-rise,top=my+rise;
  const edge=Math.min(.4,(hi-lo)*.16,(top-bottom)*.34);
  const point=(u,y,at=plane)=>{
    const p=[0,y,0];p[axis]=at;p[across]=u;
    const [x,Y,z]=vehicleOrigin(v,...p);return [x-ox,Y,z-oz];
  };
  const rect=(l,b,r,t)=>[point(l,b),point(r,b),point(r,t),point(l,t)];
  const tris=q=>[q[0],q[1],q[2],q[0],q[2],q[3]].flat();
  const outer=rect(lo,bottom,hi,top),inner=rect(lo+edge,bottom+edge,hi-edge,top-edge);
  const rim=[];
  for(let i=0;i<4;i++){const j=(i+1)%4;rim.push(...tris([outer[i],outer[j],inner[j],inner[i]]));}
  const lines=[];
  for(let i=0;i<4;i++)lines.push(...outer[i],...outer[(i+1)%4]);
  // Fill just the solid cells met by the cut, not the whole portal rectangle.
  // Batch every slice face into one draw call regardless of hull size.
  const cap=[];
  if(sweep.clip!==false){
    const at=plane+sign*(sweep.arriving?.002:-.002);
    // Skip the entire hull scan while the gate travels through clear space.
    const cells=at>=v.extent[axis]&&at<v.extent[axis+3]?v.blocks.values():[];
    for(const b of cells){
      if(!b.solid||b.waterPane)continue;
      const q=b.bounds,along=axis===0?b.x:b.z,side=axis===0?b.z:b.x;
      if(!q||at<along+q[axis]||at>=along+q[axis+3])continue;
      const u=side+q[across],w=side+q[across+3],y=b.y+q[1],h=b.y+q[4];
      cap.push(...tris([point(u,y,at),point(w,y,at),point(w,h,at),point(u,h,at)]));
    }
  }
  const geometry=new Float32Array([...tris(outer),...rim,...lines,...cap]);
  const state=buffers(gl,lineProgram);
  if(!state.buffer||state.at<0)return;
  const blend=gl.isEnabled(gl.BLEND),cull=gl.isEnabled(gl.CULL_FACE),write=gl.getParameter(gl.DEPTH_WRITEMASK);
  const srcRgb=gl.getParameter(gl.BLEND_SRC_RGB),dstRgb=gl.getParameter(gl.BLEND_DST_RGB);
  const srcAlpha=gl.getParameter(gl.BLEND_SRC_ALPHA),dstAlpha=gl.getParameter(gl.BLEND_DST_ALPHA);
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,state.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(state.at);gl.vertexAttribPointer(state.at,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(state.proj,false,projection);gl.uniformMatrix4fv(state.view,false,view);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  // Respect world depth: the transit gate cannot shine through surrounding terrain.
  gl.depthMask(false);gl.disable(gl.CULL_FACE);
  if(cap.length){
    gl.uniform3f(state.color,.69,.93,1);gl.uniform1f(state.alpha,.90);
    gl.drawArrays(gl.TRIANGLES,38,cap.length/3);
  }
  gl.uniform3f(state.color,.33,.43,1);gl.uniform1f(state.alpha,.20*alpha);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.uniform3f(state.color,.45,.86,1);gl.uniform1f(state.alpha,.47*alpha);gl.drawArrays(gl.TRIANGLES,6,24);
  gl.uniform3f(state.color,.79,1,1);gl.uniform1f(state.alpha,alpha);gl.drawArrays(gl.LINES,30,8);
  gl.depthMask(write);if(cull)gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(srcRgb,dstRgb,srcAlpha,dstAlpha);if(!blend)gl.disable(gl.BLEND);
  gl.disableVertexAttribArray(state.at);
}

