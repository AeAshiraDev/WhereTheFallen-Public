import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {compileMobRig,mobPose} from './mobs/mob-rig.js';
const bones=[
 {id:'root',parent:-1,pivot:[.13,.28,-.35],rot:[6,-11,17]},
 {id:'staticChild',parent:0,pivot:[.4,.7,0],rot:[5,22,-9]},
 {id:'animatedChild',parent:1,pivot:[-.2,.61,.12],rot:[0,13,-25]},
 {id:'nestedStatic',parent:2,pivot:[.61,.2,-.7],rot:[3,2,1]},
 {id:'otherRoot',parent:-1,pivot:[0,-.02,.15],rot:[-7,-9,12]},
 {id:'otherChild',parent:4,pivot:[.2,.3,.1],rot:[8,0,4]}
];
const frame=(channel,time,value,interpolation='linear')=>({channel,time,interpolation,data_points:[value]});
const clips=[
 {name:'idle',loop:'loop',length:1,animators:{animatedChild:{keyframes:[frame('rotation',0,[0,0,0]),frame('rotation',.5,[25,-17,8]),frame('rotation',1,[0,0,0])]},root:{keyframes:[frame('position',0,[0,0,0]),frame('position',1,[1,2,3])]} }},
 {name:'walk',loop:'loop',length:.8,animators:{otherChild:{keyframes:[frame('scale',0,[1,1,1]),frame('scale',.8,[1.1,.7,1.2])]} }},
 {name:'death',loop:'once',length:1,animators:{root:{keyframes:[frame('rotation',0,[0,0,0]),frame('rotation',1,[90,0,-10])]} }}
];
const rig=compileMobRig(bones,clips),hash=createHash('sha256');let n=0;
for(const state of ['idle','walk','death','attack','run'])for(let i=0;i<48;i++){const pose=mobPose(rig,{previewState:state,previewTime:i/17,age:i*.07});hash.update(Buffer.from(pose.buffer,pose.byteOffset,pose.byteLength));n+=pose.length;}
for(let i=0;i<40;i++){const pose=mobPose(rig,{age:i*.13,gaitPhase:i*.31,pace:i%3*.35,death:i%4===0?i/40:undefined});hash.update(Buffer.from(pose.buffer,pose.byteOffset,pose.byteLength));n+=pose.length;}
const h=hash.digest('hex');assert.equal(h,'340f4d34b8ca5b343ddea83cdedf199aff33b95fa1ae375148e37f3d883733b6');assert.equal(n,31360);console.log('Mob palette exact',n);
assert.deepEqual(mobPose(compileMobRig(bones,[]),{}),compileMobRig(bones,[]).bind);
