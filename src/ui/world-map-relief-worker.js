import {vistaSurface} from '../world/terrain-profile.js?v=overworld1024-flat200-frontier1';
import {overworldProfile} from '../world/overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';

let current=0,epoch=-1,profile;
self.onmessage=({data:m})=>{
  current=m.id;
  if(m.cancel)return;
  if(m.epoch!==epoch){
    epoch=m.epoch;
    profile=m.profile.name==='overworld'?overworldProfile(m.profile.anchors,m.profile.seed,m.profile.generation):m.profile.name;
  }
  const {xs,zs,id}=m,n=xs.length,size=n*zs.length;
  const values=new Float32Array(size*2),palette=[],keys=new Map();
  let i=0;
  function step(){
    if(id!==current)return;
    const deadline=performance.now()+8;
    for(;i<size;){
      const s=vistaSurface(xs[i%n],zs[(i/n)|0],profile);
      const key=[s.id,s.sub,s.biome,s.wet].join('/');
      let color=keys.get(key);
      if(color===undefined){
        color=palette.length;keys.set(key,color);palette.push({id:s.id,sub:s.sub,biome:s.biome,wet:s.wet,color:s.color});
      }
      values[i*2]=s.y;values[i*2+1]=color;
      if((++i&31)===0&&performance.now()>=deadline){setTimeout(step,0);return;}
    }
    self.postMessage({id,values,palette},[values.buffer]);
  }
  step();
};
