import assert from 'node:assert/strict';
import {cameraClearance,cameraLookAt,cameraNearPlane,clampLookPitch} from './player/camera-clearance.js';
import {cameraClipsVoxel,stepVoidSwimmer} from './mobs/void-swimmer.js';
import {buildingHitboxes} from './survival/building-shapes.js';
const EPS=1e-6,full=[0,0,0,1,1,1];
for(const yaw of [0,.5,Math.PI/2,Math.PI,Math.PI*1.5]){
 for(const p of [-100,100]){
  const pitch=clampLookPitch(p),d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
  assert.equal(Math.abs(pitch),Math.PI/2);
  const eye=[21.5,202.62,13.5],center=eye.map((v,i)=>v+d[i]),m=cameraLookAt(eye,center,[0,1,0],yaw);
  const rows=[[m[0],m[4],m[8]],[m[1],m[5],m[9]],[m[2],m[6],m[10]]];
  for(const row of rows)assert.ok(Math.abs(Math.hypot(...row)-1)<EPS);
  assert.ok(Math.abs(rows[0].reduce((a,v,i)=>a+v*rows[1][i],0))<EPS);
  assert.ok(Math.abs(m[0]-Math.cos(yaw))<EPS);assert.ok(Math.abs(m[8]-Math.sin(yaw))<EPS);
 }
}
const wall=(x,y,z)=>x===0?full:null;
const eye=[1.105,3.5,4.5],fov=84*Math.PI/180;
for(const aspect of [.46,1,16/9,21/9,32/9]){
 const r=cameraNearPlane(eye,.08,fov,aspect,wall);
 assert.equal(r.blocked,false);
 const tangent=Math.tan(fov/2),radius=r.near*Math.sqrt(1+tangent*tangent*(1+aspect*aspect));
 assert.ok(radius<.105,'rectangle circumscribed sphere must not enter opaque wall');
}
assert.equal(cameraNearPlane([.5,3.5,4.5],.08,fov,1.78,wall).blocked,true);
assert.equal(cameraNearPlane([2,3,4],.08,fov,1.78,wall).near,.08);
const boxes=buildingHitboxes('stone_stairs');
assert.ok(cameraClearance([.9,.9,1.5],[0,0,-1],.9,.01,(x,y,z)=>x===0&&y===0&&z===0?boxes:null)>.8);
const stairGuard=cameraNearPlane([.9,.9,.8],.08,fov,1.78,(x,y,z)=>x===0&&y===0&&z===0?boxes:null);
assert.equal(stairGuard.blocked,false);
const raw=[.94,3.5,4.5],d=[-1,0,0];
assert.equal(cameraClipsVoxel(raw,d,2.33,(x,y,z)=>x===0),true);
let a=stepVoidSwimmer(null,true,0,[1.105,3.5,4.5],d);
a=stepVoidSwimmer(a,true,.3,[1.105,3.5,4.5],d);assert.equal(a.alpha,0);
a=stepVoidSwimmer(a,true,1.3,[1.105,3.5,4.5],d);assert.ok(a.alpha>.9);
assert.equal(stepVoidSwimmer(a,false,2,[1.105,3.5,4.5],d),null);
console.log('Camera tests passed: exact +/-90 deg and stable yaw, 5 viewport ratios, collision inside/full/partial, sustained eye apparition and look-away.');
