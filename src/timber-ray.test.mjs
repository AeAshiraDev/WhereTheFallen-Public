import assert from 'node:assert/strict';
import {timberPose,timberLineEnter,timberLocal} from './world/tree-fall.js';
function old(pose,from,to){
 const a=timberLocal(pose,...from),b=timberLocal(pose,...to);
 let t0=0,t1=1;
 for(let i=0;i<3;i++){
  const d=b[i]-a[i];
  if(Math.abs(d)<1e-7){if(Math.abs(a[i])>=.5)return null;continue;}
  const m=(-.5-a[i])/d,n=(.5-a[i])/d;
  t0=Math.max(t0,Math.min(m,n));t1=Math.min(t1,Math.max(m,n));if(t0>=t1)return null;
 }
 return t0;
}
let seed=1251;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
let hits=0;
for(let i=0;i<24000;i++){
 const [dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][i%4],pose=timberPose([dx,dz,rand()*Math.PI/2,rand()-.5,rand()-.5,rand()-.5],i%3===0?520000:-32,201,-15);
 const point=()=>[pose[12]+rand()*6-3,pose[13]+rand()*6-3,pose[14]+rand()*6-3];
 const a=point(),b=i%17===0?a.slice():point();const reference=old(pose,a,b);
 assert.equal(timberLineEnter(pose,a,b),reference);
 if(reference!==null)hits++;
}
assert.ok(hits>1000);
const identity=timberPose([1,0,0,0,0,0],0,0,0);
for(const [a,b] of [[[1,0,0],[1,1,1]],[[.5,.5,.5],[.5,.5,.5]],[[0,.5,.5],[1,.5,.5]],[[2,.5,.5],[1,.5,.5]]])assert.equal(timberLineEnter(identity,a,b),old(identity,a,b));
console.log('24,000 exact ray results, hits '+hits);
