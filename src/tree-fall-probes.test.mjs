import assert from 'node:assert/strict';
import {planRest,fallPose,fallLeafProbe,landing} from './world/tree-fall.js';
function qaOldRotated(f,p,c,s){const r=p.along*c+p.h*s,h=p.h*c-p.along*s;return f.drop?[r+.5*(1-c-s),h+.5*(s-c-1)]:[r,h];}
function qaOldPlanRest(f,solid){
  // A branch resting on an existing block cannot descend through it.
  if(f.drop&&f.logs.some(([x,y,z])=>solid(x,y-1,z)))f.drop=false;
  const reach=Math.max(...f.parts.map(p=>Math.hypot(p.h,p.along)),1);
  function hits(angle){
    const c=Math.cos(angle),s=Math.sin(angle),limit=(1+c+s)*.5-.005;
    for(const p of f.parts){
      const [r,h]=qaOldRotated(f,p,c,s);
      for(let a=Math.ceil(r-limit);a<=r+limit;a++)for(let b=Math.ceil(h-limit);b<=h+limit;b++){
        if(b<0||a===0&&b===0)continue;
        const u=a-r,v=b-h;
        if(Math.abs(u*c-v*s)>=limit||Math.abs(u*s+v*c)>=limit)continue;
        if(solid(f.x+f.dx*a-f.dz*p.side,f.y+b,f.z+f.dz*a+f.dx*p.side))return true;
      }
    }
    return false;
  }
  const step=.22/reach;
  for(let t=step;t<Math.PI/2+step;t+=step){
    let hi=Math.min(t,Math.PI/2);
    if(!hits(hi))continue;
    let lo=t-step;
    for(let i=0;i<8;i++){
      const mid=(lo+hi)/2;
      if(hits(mid))hi=mid;else lo=mid;
    }
    f.rest=Math.max(0,lo);
    return;
  }
}

let seed=7821;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
let legacyReads=0,newReads=0,leaves=0;
for(let i=0;i<240;i++){
 const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][i%4],x=i%2?31:-31,y=201,z=-12,parts=[],logs=[];
 for(let h=1;h<=4+i%17;h++){parts.push({h,along:0,side:0});logs.push([x,y+h,z]);if(h%3===0){parts.push({h,along:1,side:1});logs.push([x+dx-dz,y+h,z+dz+dx]);}}
 const f={x,y,z,dx,dz,id:'oak_log',parts,logs,drop:i%5!==0,angle:0,age:0};
 const obstacles=new Set();for(let k=0;k<12;k++)obstacles.add([x+Math.floor(rand()*23)-11,y+Math.floor(rand()*12),z+Math.floor(rand()*23)-11].join());
 const solid=(a,b,c)=>b<y||obstacles.has([a,b,c].join());
 const a=structuredClone(f),b=structuredClone(f);
 qaOldPlanRest(a,(...p)=>{legacyReads++;return solid(...p)});
 planRest(b,(...p)=>{newReads++;return solid(...p)});
 assert.deepEqual(a,b);assert.deepEqual(landing(a,solid),landing(b,solid));
 for(let j=0;j<100;j++){
   const t={...f,angle:rand()*Math.PI/2,age:rand()*1.8,contact:j%2===0?.6:undefined};
   const p={along:Math.floor(rand()*9)-4,side:Math.floor(rand()*7)-3,h:rand()*20,floor:j%3===0?y:undefined};
   const original=fallPose(t,p,t.x,t.z);
   assert.deepEqual(fallLeafProbe(t,p),[t.x+Math.floor(original[12]),Math.floor(original[13]-.48),t.z+Math.floor(original[14])]);
   leaves++;
 }
}
assert.ok(newReads<legacyReads*.5);
console.log('240 trees and '+leaves+' leaf probes exact; terrain reads '+legacyReads+' -> '+newReads);
