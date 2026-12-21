
import {readPreviewModel,decodePreviewTexture} from './bbmodel-preview.js?v=2';
import {itemArtNames} from './item-art.js?v=tools2-forge3';
import {BLOCK_BY_ID} from './block-catalog.js?v=building1';
import {isDoorItem} from '../survival/architecture.js?v=allshape1';
import {BED_ITEM} from '../survival/furniture.js?v=building1';

export const isArtBlock=id=>{
 const block=BLOCK_BY_ID.get(id);
 return Boolean(block&&!block.internal&&!block.fluid);
};
export const BLOCK_DISPLAY_MODES=Object.freeze(['auto','cube','model']);
const equipmentIds=new Set(itemArtNames);
export const canSwitchBlockDisplay=id=>isArtBlock(id)||equipmentIds.has(id);

// Auto retains the old project-first precedence. Explicit modes never replace
// the other asset on disk, and an absent selected format uses stock art.
export function blockAppearance(local,project){
 const indexes=list=>new Map(list.map(record=>[record.kind+'/'+record.id,record]));
 const l=indexes(local),p=indexes(project);
 return id=>{
   const key=kind=>kind+'/'+id;
   const source=(kind)=>p.get(key(kind))??l.get(key(kind));
   const setting=p.get(key('display'))??l.get(key('display'));
   const value=setting?.source;
   const mode=canSwitchBlockDisplay(id)&&BLOCK_DISPLAY_MODES.includes(value)?value:'auto';
   const active=mode==='auto'?(p.get(key('cube'))??p.get(key('model'))??l.get(key('cube'))??l.get(key('model'))):source(mode);
   return {mode,active,setting,stored:{cube:source('cube'),model:source('model')}};
 };
}
export const ART_MODELS=Object.freeze({
  ...Object.fromEntries([...BLOCK_BY_ID.values()].filter(block=>isArtBlock(block.id)).map(block=>[block.id,block.name])),
  ...Object.fromEntries(itemArtNames.map(id=>[id,id.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())])),
});
export const ART_SHEET=64,ART_LIMIT=4*1024*1024;
const DB='wildgrid-asset-overrides',SIGNAL='wildgrid-asset-overrides-change';
let open;
function database(){
 if(!open)open=new Promise((ok,no)=>{
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('assets',{keyPath:'key'});
   req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);
 }).catch(e=>{open=null;throw e;});
 return open;
}
async function access(mode,run){
 const db=await database();
 return new Promise((ok,no)=>{
  const tx=db.transaction('assets',mode),req=run(tx.objectStore('assets'));
  tx.oncomplete=()=>ok(req.result);tx.onabort=tx.onerror=()=>no(tx.error??Error('Could not save local art.'));
 });
}
function key(kind,id){
 if(!/^[a-z][a-z0-9_]{0,80}$/.test(id)||!['model','png','cube','display'].includes(kind)
   ||kind==='model'&&!Object.hasOwn(ART_MODELS,id)||kind==='cube'&&!canSwitchBlockDisplay(id)||kind==='display'&&!canSwitchBlockDisplay(id))throw Error('Unknown asset target.');
 return kind+'/'+id;
}
function signal(){
 try{localStorage.setItem(SIGNAL,Date.now()+'-'+Math.random());}catch{}
 window.dispatchEvent(new Event(SIGNAL));
}
export const notifyArtChange=signal;
export const readArt=()=>access('readonly',s=>s.getAll());
export function projectAssetURL(kind,id){
 return './assets/studio-overrides/'+encodeURIComponent(id)+(kind==='model'?'.bbmodel':kind==='cube'?'.cube.png':'.png');
}
export const cubeFaceTile=(id,face)=>'studio:'+id+':'+face;
export const CUBE_FACES=['right','left','front','back','top','bottom'];
// World mesh corners in PNG order: top left, top right, bottom left.
export const CUBE_PNG_CORNERS=[
 [[1,1,1],[1,1,0],[1,0,1]], [[0,1,0],[0,1,1],[0,0,0]],
 [[1,1,1],[0,1,1],[1,0,1]], [[0,1,0],[1,1,0],[0,0,0]],
 [[1,1,0],[1,1,1],[0,1,0]], [[1,0,1],[1,0,0],[0,0,1]],
];
export async function readProjectArt(){
 try{
   const response=await fetch('./asset-studio.php',{cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(!response.ok)throw Error();
   const {writable,records}=await response.json();
   return {writable:writable===true,records:Array.isArray(records)?records:[]};
 }catch{return {writable:false,records:[]};}
}
export async function writeProjectArt(action,kind,id,source){
 const response=await fetch('./asset-studio.php',{
   method:'POST',headers:{'Content-Type':'application/json','X-Wildgrid-Studio':'1'},
   body:JSON.stringify({action,kind,id,source}),
 });
 const result=await response.json().catch(()=>null);
 if(!response.ok||!result?.ok)throw Error(result?.error??'Project storage requires Apache/PHP on localhost.');
}
export async function putArt(kind,id,source){
 const k=key(kind,id);
 if(kind==='model'){
  const prepared=await prepareArtModel(id,source);prepared.image.close();
 }else if(kind==='cube'){
  const image=await readCubePng(source);image.close();
 }else if(kind==='display'){
  if(!BLOCK_DISPLAY_MODES.includes(source))throw Error('Unknown block appearance.');
 }else{const image=await readTilePng(source);image.close();}
 const record={key:k,kind,id,source,stamp:Date.now()+'-'+Math.random()};
 await access('readwrite',s=>s.put(record));signal();return record;
}
export async function removeArt(kind,id){await access('readwrite',s=>s.delete(key(kind,id)));signal();}
export function watchArt(listener){
 const changed=e=>{if(e.key===SIGNAL||e.key===null)listener();};
 window.addEventListener('storage',changed);window.addEventListener(SIGNAL,listener);
 return ()=>{window.removeEventListener('storage',changed);window.removeEventListener(SIGNAL,listener);};
}
export async function readTilePng(source){
 if(typeof source!=='string'||source.length>96*1024||!/^data:image\/png;base64,[a-z0-9+/]+={0,2}$/i.test(source))
  throw Error('Choose a 16 × 16 PNG.');
 const image=await decodePreviewTexture(source);
 if(image.width!==16||image.height!==16){image.close();throw Error('Tile and icon textures must be 16 × 16.');}
 return image;
}
export async function readCubePng(source){
 if(typeof source!=='string'||!/^data:image\/png;base64,[a-z0-9+/]+={0,2}$/i.test(source))throw Error('Invalid block texture.');
 const image=await decodePreviewTexture(source);
 if(image.width!==96||image.height!==16){image.close();throw Error('Expected six 16 × 16 faces.');}
 return image;
}
export function inspectArtModel(id,source){
 if(!Object.hasOwn(ART_MODELS,id))throw Error('Unknown model target.');
 if(typeof source!=='string'||new Blob([source]).size>ART_LIMIT)throw Error('Use a .bbmodel under 4 MB.');
 const m=readPreviewModel(source);
 if(m.triangles>(isArtBlock(id)?480:2400))throw Error('Too many faces. Limit: 480 triangles for a block, 2400 for equipment.');
 if(m.textures.length!==1||!m.batches.has(0)||m.batches.size!==1)throw Error('All visible faces need the same embedded PNG texture.');
 if(isArtBlock(id)){
   const door=isDoorItem(id),bed=id===BED_ITEM;
   const bounds=[1,door?2:1,bed?2:1];
   if(m.min.some(x=>x<-.001)||m.max.some((x,i)=>x>bounds[i]+.001)){
     throw Error(door?'Door models must fit inside 16 × 32 × 16.':bed?'Bunk models must fit inside 16 × 16 × 32.':'Block models must fit inside 0–16 on all axes.');
   }
 }else if(m.min.some(x=>x< -2)||m.max.some(x=>x>2))throw Error('Equipment must fit within ±32 model units, with grip at the origin.');
 return m;
}
export async function prepareArtModel(id,source){
 const m=inspectArtModel(id,source),image=await decodePreviewTexture(m.textures[0].src);
 if(image.width>64||image.height>64){image.close();throw Error('Embed a PNG no larger than 64 × 64.');}
 return {model:m,image};
}
export function artRegion(i,baseRows){
 return {x:(i%2)*ART_SHEET,y:baseRows*16+Math.floor(i/2)*ART_SHEET};
}
export function artFaceRect(src,start){
 const range=axis=>{
   const values=[0,6,12,18,24,30].map(offset=>src[start+offset+axis]*ART_SHEET);
   const low=Math.min(ART_SHEET-1,Math.floor(Math.min(...values)));
   const high=Math.max(low,Math.ceil(Math.max(...values))-1);
   return [low,high];
 };
 const [x0,x1]=range(3),[y0,y1]=range(4);
 return {x0,x1,y0,y1};
}
// Both world chunk meshes and held items use these same atlas coordinates.
export function artVertices(id,model,region,atlasW,atlasH,cubeProbe=false){
 const block=cubeProbe||isArtBlock(id),src=model.batches.get(0),out=new Float32Array(src.length),work=new Float32Array(src.length/6);
 const inset=(value,low,high)=>Math.max(low+.5,Math.min(high+.5,value*ART_SHEET));
 for(let face=0;face<src.length;face+=36){
   const {x0,x1,y0,y1}=artFaceRect(src,face);
   for(let i=face;i<face+36;i+=6){
     out[i]=src[i];out[i+1]=src[i+1];out[i+2]=src[i+2];
     out[i+3]=(region.x+inset(src[i+3],x0,x1))/atlasW;
     out[i+4]=1-(region.y+inset(src[i+4],y0,y1))/atlasH;
     out[i+5]=src[i+5];
   }
 }
 if(!block)return {held:out};
 const held=out.slice();
 const door=isDoorItem(id),bed=id===BED_ITEM,scale=(door||bed) ? .52 : 1;
 for(let i=0;i<held.length;i+=6){
   held[i]=(held[i]-.5)*scale;
   held[i+1]=held[i+1]*scale-.5;
   held[i+2]=(held[i+2]-(bed?1:.5))*scale-(door?.44:0);
 }
 // Neighbor shading has six cardinal bins in the game's terrain shader.
 const faceAreas=new Float32Array(6);
 let boxSurface=out.length===12*18;
 const normalAxis=[0,0,2,2,1,1];
 for(let i=0;i<out.length;i+=18){
   const ax=out[i+6]-out[i],ay=out[i+7]-out[i+1],az=out[i+8]-out[i+2];
   const bx=out[i+12]-out[i],by=out[i+13]-out[i+1],bz=out[i+14]-out[i+2];
   const nx=az*by-ay*bz,ny=ax*bz-az*bx,nz=ay*bx-ax*by,x=Math.abs(nx),y=Math.abs(ny),z=Math.abs(nz);
   const face=y>=x&&y>=z?(ny>=0?4:5):x>=z?(nx>=0?0:1):(nz>=0?2:3);
   work.fill(face,i/6,i/6+3);
   if(boxSurface){
     const axis=normalAxis[face],edge=face%2===0?1:0;
     boxSurface=[0,6,12].every(offset=>Math.abs(out[i+offset+axis]-edge)<1e-5);
     faceAreas[face]+=Math.max(x,y,z)/2;
   }
 }
 const fullCube=boxSurface&&faceAreas.every(area=>Math.abs(area-1)<1e-5);
 return {held,world:out,normals:work,fullCube};
}

