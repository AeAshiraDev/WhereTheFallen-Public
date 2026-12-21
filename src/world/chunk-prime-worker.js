import {generateChunk} from './chunk-world.js?v=overworld1024-flat200-frontier1';
import {overworldProfile} from './overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';

let mode,profile;
self.onmessage=({data:m})=>{
  if(m.config){
    const {name,seed,generation,anchors}=m.config;
    mode=m.config.mode;
    profile=name==='overworld'?overworldProfile(anchors,seed,generation):name;
    return;
  }
  try{
    // Each result contains only immutable-by-convention seed terrain, never
    // edits, fluid simulation or WebGL buffers. Ownership transfers on install.
    for(const [cx,cz] of m.tiles)self.postMessage({base:generateChunk(cx,cz,mode,profile)});
  }catch(error){self.postMessage({error:String(error)});}
};
