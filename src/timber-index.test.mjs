import assert from 'node:assert/strict';
import {releaseTimber,timberBoxCells} from './world/tree-fall.js';
function qaOldReleaseTimber(changes,angles,read,blocked,brace=blocked){
  const seen=new Set(),pending=[],cells=[];
  function visit(x,y,z){
    const key=[x,y,z].join(),rotation=angles.get(key);
    if(!rotation||seen.has(key))return;
    seen.add(key);
    const id=read(x,y,z);
    if(id)pending.push({x,y,z,id,rotation});
  }
  for(const {x,y,z,check,cutTimber} of changes){
    if(check){visit(x,y,z);continue;}
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let h=-2;h<=2;h++){
      const rot=angles.get([x+a,y+h,z+b].join());
      if(!rot)continue;
      const [dx,dz,angle,i,j,k]=rot,c=Math.cos(angle),s=Math.sin(angle);
      const u=(a+i)*dx+(b+k)*dz,v=h+j,limit=(1+c+s)*.5+.015;
      const contact=Math.abs((a+i)*dz-(b+k)*dx)<.5&&
        Math.max(Math.abs(u),Math.abs(v),Math.abs(u*c-v*s),Math.abs(u*s+v*c))<=limit;
      if(contact||cutTimber||(!a&&!b&&h===1))visit(x+a,y+h,z+b);
    }
  }
  for(let i=0;i<pending.length;i++){
    const p=pending[i];
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let h=-1;h<=1;h++)
      visit(p.x+a,p.y+h,p.z+b);
  }
  // Only a solid lateral brace above the base can hold an inclined trunk.
  // A low stump or an obstruction below the pivot cannot balance it.
  if(changes.every(p=>p.check)){
    const supported=new Set();
    for(const p of pending){
      const [dx,dz,angle,a,b,c]=p.rotation;
      const x=p.x+a,y=p.y+b,z=p.z+c;
      if(angle>=Math.PI/2||blocked(p.x,p.y-1,p.z)&&!angles.has([p.x,p.y-1,p.z].join()))continue;
      const limit=(1+Math.cos(angle)+Math.sin(angle))*.5+.02;
      for(let i=Math.ceil(y-.45);i<=y+limit;i++){
        const X=Math.round(x+dx*limit),Z=Math.round(z+dz*limit);
        if(!angles.has([X,i,Z].join())&&brace(X,i,Z))supported.add(p);
      }
    }
    const keep=new Set(),index=new Map(pending.map(p=>[[p.x,p.y,p.z].join(),p]));
    for(const p of supported){
      if(keep.has(p))continue;
      keep.add(p);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let h=-1;h<=1;h++){
        const q=index.get([p.x+a,p.y+h,p.z+b].join());
        if(q&&!keep.has(q))supported.add(q);
      }
    }
    for(const p of keep)p.braced=true;
  }
  const freed=new Set(),reserved=new Set();
  for(const p of pending.sort((a,b)=>a.y-b.y)){
    if(p.braced)continue;
    const {x,y,z,rotation,id}=p;
    let floor=y;
    while(floor>1){
      const k=[x,floor-1,z].join();
      if(reserved.has(k)||(!freed.has(k)&&blocked(x,floor-1,z)))break;
      floor--;
    }
    if(floor===y)continue;
    freed.add([x,y,z].join());reserved.add([x,floor,z].join());
    const [dx,dz,angle]=rotation;
    cells.push({x,y,z,dx,dz,angle,id,age:0,leaves:[],parts:[{floor}],start:rotation});
  }
  return cells;
}
let seed=81239;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const angles=new Map(),chunks=new Map();
const add=(x,y,z,rotation)=>{
 const key=[x,y,z].join(),chunk=Math.floor(x/16)+','+Math.floor(z/16);angles.set(key,rotation);
 if(!chunks.has(chunk))chunks.set(chunk,new Map());chunks.get(chunk).set(key,{x,y,z});
};
for(let i=0;i<700;i++){
 const x=Math.floor(rand()*70)-35,z=Math.floor(rand()*70)-35,y=2+Math.floor(rand()*8);
 const [dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][i%4];add(x,y,z,[dx,dz,rand()*Math.PI/2,rand()-.5,rand()-.5,rand()-.5]);
}
for(let x=-20;x<-10;x++)for(let z=16;z<26;z++)for(let y=3;y<7;y++)add(x,y,z,[1,0,Math.PI/2,0,0,0]);
const index=(...bounds)=>timberBoxCells(angles,chunks,...bounds);
for(let i=0;i<400;i++){
 const x=Math.floor(rand()*70)-35,z=Math.floor(rand()*70)-35,y=2+Math.floor(rand()*8),r=1+i%4;
 for(const xzy of [true,false]){
  const b=[x-r,y-r,z-r,x+r,y+r,z+r],out=index(...b,xzy),ref=[...angles.keys()].map(key=>{const [x,y,z]=key.split(',').map(Number);return {key,x,y,z,rotation:angles.get(key)}}).filter(p=>p.x>=b[0]&&p.y>=b[1]&&p.z>=b[2]&&p.x<=b[3]&&p.y<=b[4]&&p.z<=b[5]).sort(xzy?(a,b)=>a.x-b.x||a.z-b.z||a.y-b.y:(a,b)=>a.x-b.x||a.y-b.y||a.z-b.z);
  assert.deepEqual(out,ref);
 }
}
const keys=[...angles.keys()],solid=(x,y,z)=>y===1||angles.has([x,y,z].join())||x%7===0&&z%9===0&&y<6;
const read=(x,y,z)=>angles.has([x,y,z].join())?'oak_log':null;
let falls=0;
for(let i=0;i<35;i++){
 const changes=[];for(let j=0;j<8;j++){const [x,y,z]=keys[(i*19+j*47)%keys.length].split(',').map(Number);changes.push(i%3===0?{x,y,z,check:true}:{x,y:y-1,z,cutTimber:i%2===0});}
 const ref=qaOldReleaseTimber(changes,angles,read,solid),out=releaseTimber(changes,angles,read,solid,solid,index);assert.deepEqual(out,ref);falls+=out.length;
}
assert.ok(falls>0);console.log('800 ordered boxes and 35 support batches exact, falls '+falls);
