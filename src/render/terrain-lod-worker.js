import {memoSeedColumns} from '../world/seed-column-cache.js?v=1';
import {vistaMesh,packedVista,indexedVista,vistaRequestPatch} from './terrain-lod.js?v=snowhorizon1-zone2-index1';
import {vistaBuildMesh} from './terrain-lod-builds.js?v=snowhorizon1';
import {vistaSurface,vistaTree} from '../world/terrain-profile.js?v=overworld1024-flat200-frontier1-zone2';
import {overworldProfile} from '../world/overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';

let profile,palette,shapes,surface,trees,indexedLOD;
self.onmessage=({data:m})=>{
  if(m.config){
    const {name,seed,generation,anchors,colors}=m.config;
    profile=name==='overworld'?overworldProfile(anchors,seed,generation):name;
    palette=colors;shapes=m.config.shapes;indexedLOD=m.config.indexedLOD;
    surface=memoSeedColumns((x,z)=>vistaSurface(x,z,profile),13);
    trees=memoSeedColumns((x,z)=>vistaTree(x,z,profile));return;
  }
  try{
    const paint=(id,face,biome,fallback)=>palette[id+'/'+face+'/'+(biome??'')]??palette[id+'/'+face+'/']??fallback;
    const mesh=m.build?vistaBuildMesh(m.p,m.rows,surface,paint,shapes):
      vistaMesh(vistaRequestPatch(m.p,m.rows,profile?.skyRuins),surface,trees,paint);
    const compact=indexedLOD?indexedVista(mesh.data,mesh.waterTops):null;
    const data=compact??packedVista(mesh.data,mesh.waterTops);
    self.postMessage({id:m.id,data,indexed:!!compact,minY:mesh.minY,maxY:mesh.maxY,count:mesh.data.length/6,foliageVertices:mesh.foliageVertices,landmarkVertices:mesh.landmarkVertices},[data.buffer]);
  }catch(error){self.postMessage({id:m.id,error:String(error)});}
};
