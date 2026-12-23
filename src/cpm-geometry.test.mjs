import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {makeGeometry} from './cpm/cpm-renderer.js';
const xyz=(x,y,z)=>({x,y,z});
const rootIds=['head','body','right_arm','left_arm','right_leg','left_leg'];
const body={size:xyz(4,6,2),pos:xyz(1.5,-3,2.25),rotation:xyz(12,33,-47),offset:xyz(-1.2,0,-2.1),rscale:xyz(.75,1.3,-1),scale:xyz(1.2,.7,.9),u:4,v:8,textureSize:2,mcScale:.2};
const faceUV={up:{sx:4,sy:5,ex:10,ey:12,rot:90},north:{sx:15,sy:9,ex:24,ey:20,rot:-180},west:{sx:20,sy:22,ex:23,ey:35,rot:270}};
const config={skinSize:{x:128,y:64},skinType:'slim',javaSkinUV:true,elements:rootIds.map((id,i)=>({id,storeID:100+i,show:i!==1,rotation:xyz(i*4,0,0),children:[
 {...body,storeID:200+i,mirror:true,children:[{...body,storeID:300+i,glow:true,faceUV,recolor:true,color:'123456'}]},
 {...body,storeID:400+i,hidden:true,children:[{...body,storeID:500+i,texture:false,color:'f0a94d'}]},
 {...body,storeID:600+i,bbBone:'demo',bbUV:{south:[[1,2],[3,4],[5,6],[7,8]]},javaSkinUV:true}
 ]}))};
const rig=Object.fromEntries(rootIds.map((id,i)=>[id,{x:i*.3,y:-i,z:i/2,rx:i*.21,ry:-i*.13,rz:i*.03,bbScale:[1,.9,1]}]));
const bbFrame={base:new Map([['demo',{position:[1,-2,3],rotation:[5,15,-25],scale:[.5,1,1.5]}]]),alpha:1};
let count=0;const hash=createHash('sha256');
for(let i=0;i<40;i++){
 const poses=new Map(rootIds.flatMap((_,k)=>[[200+k,{pos:[k,i/3,-k],rotation:[i*9,k*11,-k],scale:[1,-.5,.9],color:[20,100,230],visible:k%2===0||i%3===0}],[400+k,{pos:[1,2,3],rotation:[3,2,1],scale:[1,1,1],color:[255,255,255],visible:i%2===1}]]));
 for(const options of [{headRotation:{yaw:i*3,pitch:-i*2},rootMotion:{right_arm:i},additiveArms:true},{vanillaBody:true,vanillaRig:rig,bbFrame},{firstPerson:true,leftHand:false,bbFrame},{firstPerson:true,leftHand:true,bbFrame}]){
 const g=makeGeometry(config,poses,options);count+=g.data.length/10;hash.update(Buffer.from(g.data.buffer));hash.update(JSON.stringify([g.normalCount,g.glowCount,g.headRanges]));
 }
}
const digest=hash.digest('hex');assert.equal(count,64092);assert.equal(digest,'8436efb4e9250cf40a6e6d39d63e7b00b810dbfc91ab908dacc92cfe704522b8');console.log('64,092 exact CPM body/hand/BB rig vertices and head/glow ranges.');

