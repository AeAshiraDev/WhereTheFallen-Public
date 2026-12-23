import assert from 'node:assert/strict';
import {cpmPosePhase,cpmNextPoseAt} from './cpm/cpm-pose-schedule.js';
assert.deepEqual(Array.from({length:8},(_,i)=>cpmPosePhase(i)).sort((a,b)=>a-b),[0,.125,.25,.375,.5,.625,.75,.875]);
assert.equal(cpmPosePhase(8),0);
for(const rate of [0,60,90])for(const t of [0,1,33.3,100,1000])for(const p of [0,16,50,100])for(const force of [false,true]){
 const i=rate?1000/rate:0;assert.equal(cpmNextPoseAt(t,p,rate,force,true,.75),force||t-p>=i?t+i:p+i);
}
for(const rate of [30,24,20,15,6]){
 const i=1000/rate,phase=cpmPosePhase(3);let next=cpmNextPoseAt(100,0,rate,true,true,phase);
 assert.equal(next,100+i+i*phase);
 assert.equal(cpmNextPoseAt(next-3,next,rate,true,false,phase),next); // pose change immediate, phase retained
 assert.equal(cpmNextPoseAt(next+1,next,rate,true,false,phase),next+i);
 assert.equal(cpmNextPoseAt(next+1,next,rate,false,false,phase),next+i);
}
console.log('Reduced CPM pose rate staggering preserves default cadence and immediate gesture selection.');
