import {strict as a} from 'node:assert';
import {createPoseBlend} from './cpm/pose-blend.js';
let seed=54321;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const scalar=()=>rnd()<.025?-0:rnd()<.015?NaN:(rnd()-.5)*19;
const fields=['px','py','pz','rx','ry','rz','scaleX','scaleY','scaleZ'];
function node(id){let v={id};for(const k of fields)v[k]=scalar();v.color=[null,undefined,-0,NaN,0,0xffffff,Math.floor(rnd()*0xffffff)][Math.floor(rnd()*7)];return v;}
let checks=0;
for(const linear of [true,false]){
 const ref=createPoseBlend({linear}), dense=createPoseBlend({linear,dense:true});
 let now=0;
 for(let i=0;i<2400;i++){
   now+=rnd()*42;
   if(i%7===0||rnd()<.22){
     let key=i%9===0?'same':i;
     const immediate=i%11===0;
     ref.select(key,now,immediate);dense.select(key,now,immediate);
     if(i%13===0){ref.select('rapid',now+.1);dense.select('rapid',now+.1);}
     ref.select(i%13===0?'rapid':key,now+.2,true);dense.select(i%13===0?'rapid':key,now+.2,true);
   }
   const nodes=Array.from({length:i%29===0?0:80},(_,k)=>node(k%19===0?k*313:k));
   if(i%17===0)nodes.push(node(2),node(2));
   if(i%31===0)nodes.push(node(65535));
   if(i%37===0)nodes.push(node(65536),node('foreign'),node(-0));
   if(i%41===0)nodes.push({...node(12),ry:undefined});
   if(i%43===0)nodes.push({...node(31),color:'invalid'});
   const b=ref.sample(nodes,now),c=dense.sample(nodes,now);
   a.deepEqual(c,b);checks+=b.length*10;
   // A consumer may mutate returned transition values; both must preserve the same behavior.
   if(i%23===0&&b.length){b[0].rx=c[0].rx=999;}
   for(const n of nodes)n.px=77;
   if(i%23===0){now+=200;const next=[node(0),node(2)];a.deepEqual(dense.sample(next,now),ref.sample(next,now));}
 }
}
console.log('exact paired transition scalar fields:',checks);