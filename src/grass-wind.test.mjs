import assert from 'node:assert/strict';
import {grassWindField,grassWindDisplacement} from './render/seasonal-foliage.js';
for(const [wx,wz] of [[.2,.7],[.7,.2],[-.7,.2],[.2,-.7],[-.5,-.5],[.1,0]]){
 for(let t=0;t<20;t+=.2){
  const a=grassWindField(7.3,12.1,t,wx,wz),b=grassWindField(7.3+4096,12.1-4096,t,wx,wz);
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9);
  assert.ok(a[0]*wx+a[1]*wz>0);
  const root=grassWindDisplacement(7.3,12.1,t,wx,wz,0);assert.ok(root.every(v=>v===0));
  const off=grassWindDisplacement(7.3,12.1,t,wx,wz,.43,0);assert.ok(off.every(v=>v===0));
  const tip=grassWindDisplacement(7.3,12.1,t,wx,wz,.43),mid=grassWindDisplacement(7.3,12.1,t,wx,wz,.43*.27);
  assert.ok(Math.hypot(tip[0],tip[2])>Math.hypot(mid[0],mid[2])*3.6&&tip[1]<=0&&tip[1]>=-.12900001);
 }
}
for(const t of [0,1,9,100,1000]){
 let a=grassWindField(2,3,t,-.00001,.4),b=grassWindField(2,3,t,.00001,.4);assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.0002);
}
const strength=[];for(let t=0;t<8;t+=.1){const w=grassWindField(12,8,t,.8,.2);strength.push(Math.hypot(...w));}
assert.ok(Math.max(...strength)-Math.min(...strength)>.25);
console.log('Coherent wind follows all directions, gusts vary, roots remain fixed, zero slider disables movement and 4096-block rebasing preserves phase.');
// Gust damping must not remove the wind direction or pin the blades.
// Storm displacement stays below half a leaf height at standard weather speeds.
let maximum=0,oldMaximum=0,minRatio=1;
for(let x=-10;x<10;x+=.7)for(let z=-10;z<10;z+=.9)for(let t=0;t<12;t+=.5){
 const [a,b]=grassWindField(x,z,t,.9,.3),len=Math.hypot(a,b);
 const [dx,dy,dz]=grassWindDisplacement(x,z,t,.9,.3,.43),fraction=Math.hypot(dx,dz)/.43;
 maximum=Math.max(maximum,fraction);oldMaximum=Math.max(oldMaximum,len);
 assert.ok(fraction<len&&dy>=-.43*.12-1e-9);assert.ok(dx*a+dz*b>0);
 const [cx,cy,cz]=grassWindDisplacement(x,z,t,.09,.03,.43);
 minRatio=Math.min(minRatio,Math.hypot(cx,cz)/(.43*Math.hypot(...grassWindField(x,z,t,.09,.03))));
}
assert.ok(maximum<.56&&maximum>0.35&&maximum<oldMaximum*.5);
assert.ok(minRatio>.80);
console.log({oldStormMax:oldMaximum,newStormMax:maximum,calmRetention:minRatio});
