import assert from 'node:assert/strict';
import {outsidePlaneDistance,capturedPoseOutside} from './cpm/cpm-view-culling.js';
import {viewPlanes} from './render/view-culling.js';
const id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const planes=viewPlanes(id,id);
assert.equal(outsidePlaneDistance(planes,0,0,0),0);
assert.equal(outsidePlaneDistance(planes,0,0,9),8);
assert.equal(outsidePlaneDistance([[0,0,-3,3]],0,0,9),8);
const frame=[{stride:5,vertices:new Float32Array([.5,1,.5,0,0,1.5,3,.5,0,0])}];
assert(capturedPoseOutside(frame,4));
assert(!capturedPoseOutside(frame,2));
assert(!capturedPoseOutside([{stride:3,vertices:[0,1,50]}],9),'large models cannot be culled from nominal size');
assert(!capturedPoseOutside([{stride:3,vertices:[NaN,1,1]}],9));
assert(!capturedPoseOutside([],9));
assert(!capturedPoseOutside([{stride:3,vertices:[0,0]}],9));
assert(!capturedPoseOutside([{stride:3,vertices:[4.45,1,.5]}],4),'edge padding');
assert(!capturedPoseOutside([...frame,{stride:3,vertices:[.5,1,6]}],4),'glow or secondary packets count');
let seed=293;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
// Check shader rotations against separating planes: yaw, tilt and roll do
// not change the distance from the pivot. No cull may hide a vertex in view.
for(let k=0;k<160;k++){
 const x=(rnd()-.5)*40,y=(rnd()-.5)*40,z=(rnd()-.5)*40,cx=x,cy=y+1,cz=z;
 const vertices=Array.from({length:60},()=>.5+(rnd()-.5)*24);
 const f=[{stride:3,vertices}];
 if(!capturedPoseOutside(f,outsidePlaneDistance(planes,cx,cy,cz)))continue;
 const t=rnd()*6.28,r=rnd()*6.28,a=rnd()*6.28;
 for(let i=0;i<vertices.length;i+=3){
  let X=.5-vertices[i+2],Y=vertices[i+1]-1,Z=vertices[i]-.5;
  [Y,Z]=[Math.cos(t)*Y-Math.sin(t)*Z,Math.sin(t)*Y+Math.cos(t)*Z];
  [X,Y]=[Math.cos(r)*X-Math.sin(r)*Y,Math.sin(r)*X+Math.cos(r)*Y];
  [X,Z]=[Math.cos(a)*X+Math.sin(a)*Z,Math.cos(a)*Z-Math.sin(a)*X];
  assert(planes.some(([A,B,C,D])=>A*(cx+X)+B*(cy+Y)+C*(cz+Z)+D<0));
 }
}
console.log('CPM frustum tests passed');
