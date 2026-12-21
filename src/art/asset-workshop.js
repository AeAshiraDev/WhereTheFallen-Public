import {drawPortalTile} from './portal-block-art.js?v=portal1';
import {drawRigCoreTile} from './block-catalog.js?v=building1';
import {ARCHIVE,drawArchive} from '../world/echo-archive.js?v=1';
import {drawVaultTile} from '../world/archive-vault.js?v=1';
import {drawArrayTile} from '../world/resonance-array.js?v=1';
import {drawRitualTile} from '../world/shadow-ritual.js?v=1';
import {drawAstraBlock} from './astra-block-art.js?v=astra-tiles2';
import {pixelBox} from '../survival/furniture-pixel-art.js?v=allshape1';
import {plantTexels,paintNativePlant,paintCubeStock} from './pixel-appearance.js?v=1';
import {ART_MODELS,ART_LIMIT,isArtBlock,readArt,putArt,removeArt,readTilePng,prepareArtModel,
 readProjectArt,writeProjectArt,projectAssetURL,notifyArtChange,artVertices,artFaceRect,
 readCubePng,CUBE_FACES,CUBE_PNG_CORNERS,canSwitchBlockDisplay,blockAppearance} from './asset-overrides.js?v=allshape1-forge3';
import {equipmentProfile,itemArtNames,drawItemArt,itemMask} from './item-art.js?v=astra-items1';
import {blockArtNames,drawBlockArt,drawBlockGlow} from './block-art.js?v=woodland1';
import {drawFixtureTile} from '../survival/architecture.js?v=allshape1';
import {drawBiomeMaterialTile,BIOME_MATERIAL_NAMES} from '../world/biome-materials.js?v=woodland1';
import {BIOME_DECOR,PEBBLE_SURFACES,drawBiomeDecor,pebbleParts} from '../world/biome-decor.js?v=woodland1';
import {HIGHLAND_TEXTURE_NAMES,drawHighlandTile} from '../world/highlands-blocks.js';
import {BED_ITEM,bedModelBoxes,furnitureMesh} from '../survival/furniture.js?v=building1';
import {BLOCK_BY_ID,artSapling} from './block-catalog.js?v=building1';
import {isDoorItem,doorModelBoxes} from '../survival/architecture.js?v=allshape1';
import {drawCabinetTile} from '../survival/placed-stations.js?v=2';
import {drawWitchglass} from '../world/liminal-sites.js?v=overworld1024';

const $=id=>document.getElementById(id);
const directions={north:'back',south:'front',west:'left',east:'right',up:'top',down:'bottom'};
const cubeKey=id=>'cube/'+id;
function bakeCube(id,model,image){
 const block=BLOCK_BY_ID.get(id);
 if(!canSwitchBlockDisplay(id))return null;
 const art=artVertices(id,model,{x:0,y:0},64,64,true);
 if(!art.fullCube)return null;
 const source=document.createElement('canvas');source.width=source.height=64;
 const context=source.getContext('2d');context.imageSmoothingEnabled=false;
 context.drawImage(image,0,0,64,64);
 const rgba=context.getImageData(0,0,64,64).data;
 const sheet=document.createElement('canvas');sheet.width=96;sheet.height=16;
 const target=sheet.getContext('2d'),result=target.createImageData(96,16);
 const vertices=model.batches.get(0);
 for(let i=0;i<vertices.length;i+=36){
   const face=art.normals[i/6],{x0,x1,y0,y1}=artFaceRect(vertices,i);
   if((x1-x0+1)*image.width/64!==16||(y1-y0+1)*image.height/64!==16)return null;
   const corners=CUBE_PNG_CORNERS[face].map(point=>{
     for(let j=i;j<i+36;j+=6){
       if(point.every((value,axis)=>Math.abs(vertices[j+axis]-value)<1e-5)){
         return [vertices[j+3]*64,vertices[j+4]*64];
       }
     }
     return null;
   });
   if(corners.some(point=>!point))return null;
   const [a,b,c]=corners;
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     const sx=Math.floor(a[0]+(b[0]-a[0])*(x+.5)/16+(c[0]-a[0])*(y+.5)/16);
     const sy=Math.floor(a[1]+(b[1]-a[1])*(x+.5)/16+(c[1]-a[1])*(y+.5)/16);
     if(sx<x0||sx>x1||sy<y0||sy>y1)return null;
     const p=(sy*64+sx)*4;
     if(rgba[p+3]!==255&&block&&!block.cutout&&!block.partial&&!block.plant)return null;
     result.data.set(rgba.subarray(p,p+4),(y*96+face*16+x)*4);
   }
 }
 target.putImageData(result,0,0);
 return sheet.toDataURL('image/png');
}
function exportCube(id,image){
 const atlas=document.createElement('canvas');atlas.width=64;atlas.height=32;
 const context=atlas.getContext('2d'),faces={};
 // Blockbench faces use a different orientation from the world mesh.
 const angles={north:'mirror',south:'mirror',up:'right',down:'transpose'};
 for(const [direction,face] of Object.entries(directions)){
   const n=CUBE_FACES.indexOf(face),x=n%4*16,y=Math.floor(n/4)*16;
   context.save();context.translate(x+8,y+8);
   if(angles[direction]==='mirror')context.scale(-1,1);
   if(angles[direction]==='right')context.rotate(Math.PI/2);
   if(angles[direction]==='transpose')context.transform(0,1,1,0,0,0);
   context.drawImage(image,n*16,0,16,16,-8,-8,16,16);context.restore();
   faces[direction]={texture:0,uv:[x,y,x+16,y+16]};
 }
 const cube=newCube(ART_MODELS[id],[0,0,0],[16,16,16],faces);
 return project(id,[cube],[cube.uuid],atlas,true);
}
const uid=()=>crypto.randomUUID?.()??'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>(c==='x'?Math.random()*16|0:8+(Math.random()*4|0)).toString(16));
const tile=()=>Object.assign(document.createElement('canvas'),{width:16,height:16});
let serverNames;
async function currentTile(id,override=null,project=false){
 const canvas=tile(),g=canvas.getContext('2d'),glow=id.endsWith('_e');
 if(project){
   const response=await fetch(projectAssetURL('png',id),{cache:'no-store'});
   if(!response.ok)throw Error('Could not read the saved project texture.');
   const image=await createImageBitmap(await response.blob());
   try{g.drawImage(image,0,0);}finally{image.close();}
   return canvas;
 }
 if(override){
   const image=await readTilePng(override);try{g.drawImage(image,0,0);}finally{image.close();}return canvas;
 }
 serverNames??=fetch('./texture-overrides.php?theme=astra63',{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(a=>Array.isArray(a)?new Set(a):new Set()).catch(()=>new Set());
 const available=await serverNames;
 if(available.has(id)){
   try{
     const r=await fetch('./assets/texture-overrides/'+encodeURIComponent(id)+'.png',{cache:'no-store'});
     if(r.ok){
       const image=await createImageBitmap(await r.blob());
       try{if(image.width===16&&image.height===16){g.drawImage(image,0,0);return canvas;}}finally{image.close();}
     }
   }catch{}
 }
 const plain=glow?id.slice(0,-2):id;
 if(glow?(drawBlockGlow(plain,g)||drawFixtureTile(plain,g,true)):
    ((itemArtNames.includes(id)&&drawItemArt(id,g))||drawAstraBlock(id,g)||drawPortalTile(id,g)||drawRigCoreTile(id,g)||(id===ARCHIVE&&(drawArchive(g),true))||drawVaultTile(id,g)||drawArrayTile(id,g)||drawRitualTile(id,g)||drawBlockArt(id,g)||drawFixtureTile(id,g)||drawBiomeDecor(id,g)||drawBiomeMaterialTile(id,g)||drawHighlandTile(id,g)||drawCabinetTile(id,g)||drawWitchglass(id,g)||artSapling(id,g)))return canvas;
 try{
   const r=await fetch('./assets/'+encodeURIComponent(id)+'.png');if(r.ok){
     const image=await createImageBitmap(await r.blob());
     try{g.drawImage(image,0,0,16,16);return canvas;}finally{image.close();}
   }
 }catch{}
 throw Error('There is no editable base texture for this tile yet.');
}
function saveFile(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
// Blockbench initializes six CubeFace objects even if some faces aren't
// visible. Its project loader indexes all six serialized keys.
function editorFaces(faces){
 return Object.fromEntries(Object.keys(directions).map(dir=>[dir,faces[dir]??{uv:[0,0,0,0],texture:null}]));
}
function newCube(name,from,to,faces){
 return {name,from,to,faces:editorFaces(faces),type:'cube',box_uv:false,origin:[0,0,0],uuid:uid()};
}
function editorReady(raw){
 const info=JSON.parse(raw);
 for(const element of info.elements){
   if(element.faces&&(element.type??'cube')==='cube')element.faces=editorFaces(element.faces);
 }
 return JSON.stringify(info,null,2);
}
function project(id,elements,outliner,atlas,block=isArtBlock(id)){
 const tex=uid(),w=atlas.width,h=atlas.height;
 // Java Block/Item puts x/z 8 at the center of the 16-unit editor grid.
 // World coordinates stay 0..16; no translation to undo on re-import.
 const frame=block?elements.reduce(({min,max},cube)=>({
   min:min.map((n,i)=>Math.min(n,cube.from[i])),max:max.map((n,i)=>Math.max(n,cube.to[i])),
 }),{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}):null;
 const target=frame?.min.map((v,i)=>(v+frame.max[i])/2-(i===1?0:8));
 const radius=frame&&Math.max(8,Math.hypot(...frame.min.map((v,i)=>(frame.max[i]-v)/2)));
 return JSON.stringify({
   meta:{format_version:'4.10',model_format:block?'java_block':'free',box_uv:false},name:ART_MODELS[id],model_identifier:id,
   ...(block?{java_block_version:'1.21.11',editor_state:{mode:'edit',selected_elements:[],selected_groups:[],
     previews:{main:{target,position:target.map((n,i)=>n+radius*[-2.35,1.45,-2.65][i]),orthographic:false}}}}:{}),
   resolution:{width:w,height:h},elements,outliner,
   textures:[{id:'0',name:id+'.png',path:'',folder:'',namespace:'',uuid:tex,mode:'bitmap',relative_path:'',
     width:w,height:h,uv_width:w,uv_height:h,source:atlas.toDataURL('image/png'),internal:true,visible:true,saved:false}]
 },null,2);
}
async function template(id,textureLookup,cubeMode=false){
 if(cubeMode){
   const block=BLOCK_BY_ID.get(id),material=block?.textures;
   const sheet=Object.assign(document.createElement('canvas'),{width:96,height:16}),g=sheet.getContext('2d');
   for(const [i,face] of CUBE_FACES.entries()){
     const src=await textureLookup(material?.[face]??material?.side??material?.all??id);
     g.drawImage(paintCubeStock(src,tile(),!block||!!(block.partial||block.plant||block.rock)),16*i,0);
   }
   return exportCube(id,sheet);
 }
 if(!isArtBlock(id)){
   const {grip,upright}=equipmentProfile(id)??{grip:[8,8],upright:true};
   const png=await textureLookup(id),elements=[];
   const mask=itemMask(png.getContext('2d').getImageData(0,0,16,16).data);
      for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     if(mask[y][x]!== '#')continue;
     const visible={north:true,south:true,west:mask[y][x-1]!=='#',east:mask[y][x+1]!=='#',
       up:mask[y-1]?.[x]!=='#',down:mask[y+1]?.[x]!=='#'};
     const faces=Object.fromEntries(Object.keys(directions).filter(dir=>visible[dir])
       .map(dir=>[dir,{uv:[x,y,x+1,y+1],texture:0}]));
     elements.push(newCube('Pixel '+x+', '+y,[x-grip[0],grip[1]-y-1,0],[x-grip[0]+1,grip[1]-y,1],faces));
   }
   if(!elements.length)throw Error('The tool PNG needs at least one visible pixel.');
   const root={name:'Grip at origin',uuid:uid(),origin:[0,0,0],rotation:[0,0,upright?0:45],children:elements.map(e=>e.uuid)};
   return project(id,elements,[root],png);
 }
 const atlas=document.createElement('canvas');atlas.width=64;atlas.height=64;
 const block=BLOCK_BY_ID.get(id),ctx=atlas.getContext('2d'),slots=new Map(),elements=[];
 if(block.plant&&!block.rock){
   const h=plantTexels(block.plant),src=await textureLookup(block.textures.side??block.textures.all);
   ctx.drawImage(paintNativePlant(src,tile(),h),0,0);
   for(const angle of [-45,45]){
     const faces={north:{texture:0,uv:[0,0,16,h]},south:{texture:0,uv:[16,0,0,h]}};
     const node=newCube(ART_MODELS[id],[0,0,8],[16,h,9],faces);
     node.origin=[8,0,8];node.rotation=[0,angle,0];elements.push(node);
   }
   return project(id,elements,elements.map(e=>e.uuid),atlas);
 }
 const pebble=block.rock&&pebbleParts(0,0,0).map(p=>({...pixelBox(p.bounds,{all:block.rock}),angle:p.angle,cx:p.cx,cz:p.cz}));
 const parts=isDoorItem(id)?doorModelBoxes(id):id===BED_ITEM?bedModelBoxes():furnitureMesh(id)?.boxes
   ??(pebble||[{bounds:[0,0,0,1,1,1]}]);
 for(const [i,box] of parts.entries()){
   const faces={};
   for(const [dir,face] of Object.entries(directions)){
     if(box.skip?.includes(face))continue;
     const names=box.tile??block.textures,t=names[face]??names.side??names.all;
     if(!slots.has(t)){
       const n=slots.size,x=(n%4)*16,y=Math.floor(n/4)*16;
       slots.set(t,[x,y]);
       ctx.drawImage(await textureLookup(t),x,y);
     }
     const [x,y]=slots.get(t),[u,v,w,h]=box.uvPixels?.[face]??[0,0,16,16];
     faces[dir]={texture:0,uv:[x+u,y+v,x+u+w,y+v+h]};
   }
   const cube=newCube(ART_MODELS[id]+' '+(i+1),box.bounds.slice(0,3).map(v=>v*16),box.bounds.slice(3).map(v=>v*16),faces);
   if(box.angle){cube.origin=[box.cx*16,0,box.cz*16];cube.rotation=[0,-box.angle*180/Math.PI,0];}
   elements.push(cube);
 }
 return project(id,elements,elements.map(c=>c.uuid),atlas);
}

export function initAssetWorkshop(){
 const model=$('art-model'),status=$('workshop-status'),display=$('art-block-display');
 let appearance=blockAppearance([],[]);
 let records=new Map(),installed=new Set(),writable=false,draft=null,busy=0,previewRevision=0;
 const refresh=async()=>{
   const [local,project]=await Promise.all([readArt().catch(()=>[]),readProjectArt()]);
   records=new Map(local.map(record=>[record.key,record]));
   installed=new Set(project.records.map(({kind,id})=>kind+'/'+id));
   writable=project.writable;
   appearance=blockAppearance(local,project.records);
 };
 const lookup=id=>currentTile(id,records.get('png/'+id)?.source,installed.has('png/'+id));
 const installedKind=id=>appearance(id).active?.kind??(appearance(id).mode!=='auto'?appearance(id).mode:isArtBlock(id)?'model':'png');
 const modelKey=()=>installedKind(model.value)+'/'+model.value;
 const locationOf=key=>installed.has(key)?'Project':records.has(key)?'Browser':'Stock';
 const canRestore=key=>installed.has(key)?writable:records.has(key);
 async function persist(kind,id,source){
   if(writable){
     await writeProjectArt('save',kind,id,source);
     notifyArtChange();
   }else{
     if(installed.has(kind+'/'+id))throw Error('Open Asset Studio through localhost to overwrite the project asset.');
     await putArt(kind,id,source);
   }
   await refresh();
   document.dispatchEvent(new Event('wildgrid-workshop-updated'));
 }
 async function restore(kind,id){
   if(installed.has(kind+'/'+id)){
     await writeProjectArt('restore',kind,id);
     notifyArtChange();
   }else await removeArt(kind,id);
   await refresh();
   document.dispatchEvent(new Event('wildgrid-workshop-updated'));
 }
 const msg=(text,error=false)=>{status.textContent=text;status.dataset.error=String(error);};
 function option(select,id,name){const o=new Option(name,id);select.add(o);}
 for(const [id,name] of Object.entries(ART_MODELS).sort((a,b)=>a[1].localeCompare(b[1])))option(model,id,name);
 model.value='amber_lantern';
 const buttons=()=>{
  const id=model.value,visual=appearance(id),selectable=canSwitchBlockDisplay(id);
  const key=modelKey(),locked=k=>installed.has(k)&&!writable;
  $('art-display-row').hidden=$('art-display-help').hidden=!selectable;
  display.disabled=!!busy||locked('display/'+id);
  display.value=visual.mode;
  $('art-apply-model').textContent=writable?'Save to project':'Save asset in browser';
  $('art-import-model').disabled=!!busy;
  $('art-apply-model').disabled=!draft||draft.id!==model.value||!!busy||locked(draft.kind+'/'+draft.id); $('art-restore-model').disabled=!canRestore(key)||!!busy;
  $('art-download-model').disabled=!!busy;
  $('art-selection-name').textContent=ART_MODELS[id];
  $('art-installed').textContent='Model target: '+locationOf(key)
    +(selectable?' · Cube: '+locationOf(cubeKey(id))+' · 3D: '+locationOf('model/'+id):'')
    +(writable?' · Project storage enabled':' · Browser storage mode');
 };
 async function run(work){
   if(busy)return;
   busy++;buttons();
   try{await work();}catch(error){msg(error.message,true);}finally{busy--;buttons();}
 }
 model.addEventListener('change',()=>{
   draft=null;$('art-import-model').value='';status.textContent='';buttons();
   document.dispatchEvent(new Event('wildgrid-studio-selection'));
   void previewSelected();
 });
 display.addEventListener('change',()=>{
   const id=model.value,value=display.value;
   void run(async()=>{
     await persist('display',id,value);
     const active=appearance(id).active;
     msg('Appearance saved. '+(active?(active.kind==='cube'?'Using six cube textures.':'Using the 3D model.'):'Using stock visuals until the selected asset is saved.'));
   });
 });
 function preview(value,id,unsaved=false){
   previewRevision++;
   document.dispatchEvent(new CustomEvent('wildgrid-preview-asset',{detail:{raw:value,name:ART_MODELS[id],unsaved}}));
 }
 async function previewSelected(){
   const id=model.value,ref=++previewRevision;
   document.dispatchEvent(new CustomEvent('wildgrid-preview-loading',{detail:ART_MODELS[id]}));
   try{const raw=await modelSource(id);if(ref===previewRevision)preview(raw,id);}
   catch(error){if(ref===previewRevision)document.dispatchEvent(new CustomEvent('wildgrid-preview-failed',{detail:error.message}));}
 }
 document.addEventListener('wildgrid-workshop-updated',()=>void previewSelected());
 async function modelSource(id){
   if(canSwitchBlockDisplay(id)){
     if(appearance(id).active?.kind==='cube'){
       let image;
       if(installed.has(cubeKey(id))){
         const response=await fetch(projectAssetURL('cube',id),{cache:'no-store'});
         if(!response.ok)throw Error('Could not read the saved block texture.');
         image=await createImageBitmap(await response.blob());
       }else image=await readCubePng(records.get(cubeKey(id)).source);
       try{return exportCube(id,image);}finally{image.close();}
     }
     if(appearance(id).active?.kind!=='model')return template(id,lookup,appearance(id).mode==='cube');
     if(installed.has('model/'+id)){
       const response=await fetch(projectAssetURL('model',id),{cache:'no-store'});
       if(!response.ok)throw Error('Could not read the saved project model.');
       return response.text();
     }
     if(records.has('model/'+id))return records.get('model/'+id).source;
   }
   return template(id,lookup);
 }
 $('art-download-model').onclick=()=>void run(async()=>{
   const id=model.value;
   saveFile(id+'.bbmodel',editorReady(draft?.preview??await modelSource(id)),'application/json');
   msg('Blockbench file exported with its embedded PNG.');
 });
 async function readModelFile(id,file){
   if(file.size>ART_LIMIT||!file.name.toLowerCase().endsWith('.bbmodel'))throw Error('Choose a .bbmodel under 4 MB.');
   const input=await file.text(),block=isArtBlock(id);
   const {image,model:mesh}=await prepareArtModel(id,input);
   try{
     const mode=appearance(id).mode;
     if(mode==='cube'||block&&mode==='auto'){
       const baked=bakeCube(id,mesh,image);
       if(baked)return {id,kind:'cube',source:baked,preview:input};
     }
     if(block||mode!=='auto'||image.width!==16||image.height!==16)return {id,kind:'model',source:input,preview:input};
     const sprite=tile();
     sprite.getContext('2d').drawImage(image,0,0);
     return {id,kind:'png',source:sprite.toDataURL('image/png'),preview:await template(id,()=>sprite)};
   }finally{image.close();}
 }
 $('art-import-model').onchange=e=>{
   const file=e.target.files[0],id=model.value;e.target.value='';if(!file)return;
   draft=null;buttons();
   void run(async()=>{
      const imported=await readModelFile(id,file);
      if(id!==model.value)return;
      draft=imported;
      preview(imported.preview,id,true);
      msg(imported.kind==='cube'?'Block faces will replace the current art as PNG.':imported.kind==='model'?'Model ready to save.':'Tool PNG ready to save. The preview shows the generated in-game shape.');
   });
 };
 $('art-apply-model').onclick=()=>void run(async()=>{
   const {kind,id,source}=draft;
   await persist(kind,id,source);draft=null;
   const mode=appearance(id).mode,other=mode!=='auto'&&mode!==kind&&kind!=='png';
   msg((writable?'Asset saved to the project.':'Asset saved in this browser.')+(other?' Switch block appearance to '+(kind==='model'?'3D .bbmodel':'Cube')+' to use it.':''));
 });
 $('art-restore-model').onclick=()=>void run(async()=>{
   const id=model.value,kind=installedKind(id);
   await restore(kind,id);draft=null;
   msg('Asset override removed.');
 });
 const initialized=run(async()=>{await refresh();});
 void initialized.then(previewSelected);
 return {
   async source(id){await initialized;return modelSource(id);},
   async download(id){await initialized;saveFile(id+'.bbmodel',editorReady(await modelSource(id)),'application/json');},
   async importFile(id,file){await initialized;return readModelFile(id,file);},
   saveLabel(){return writable?'Save to project':'Save in browser';},
   async save(imported){
     const {kind,id,source}=imported;
     if(busy)throw Error('Asset Studio is busy. Try again in a moment.');
     busy++;buttons();
     try{
       await persist(kind,id,source);
       if(draft?.id===id)draft=null;
     }finally{busy--;buttons();}
   },
   select(id){model.value=id;model.dispatchEvent(new Event('change'));},
 };
}

