import { decodePreviewTexture } from '../art/bbmodel-preview.js';
import { DEFAULT_SKIN, fetchSkin, normalizeSkin } from './player-skins.js?v=collection2';

import { readPlayerClips, exportPlayerClips } from './vanilla-animations.js?v=straightlimb1';

export const VANILLA_MODEL_LIMIT=4*1024*1024;
export const PLAYER_PIVOTS=Object.freeze({
  head:[0,24,0],body:[0,24,0],right_arm:[5,22,0],left_arm:[-5,22,0],
  right_leg:[2,12,0],left_leg:[-2,12,0],
});
const names=['north','south','east','west','up','down'];
const limits=(v,length,bound)=>Array.isArray(v)&&v.length===length&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=bound);
const vec=(v,def=[0,0,0],bound=128)=>{
  if(v==null)return def;
  if(!limits(v,3,bound))throw Error('Invalid model coordinates or rotation.');
  return v;
};
const xyz=([x,y,z])=>({x,y,z});
const delta=(a,b)=>[a[0]-b[0],b[1]-a[1],a[2]-b[2]];
const turn=(r)=>{const [x,y,z]=vec(r,undefined,3600);return {x:-x,y,z:-z};};
const partName=n=>typeof n==='string'?n.trim().toLowerCase().replace(/[\s-]+/g,'_'):'';
const jointNames={right_arm:'right_elbow',left_arm:'left_elbow',right_leg:'right_knee',left_leg:'left_knee'};
const isPng=s=>typeof s==='string'&&/^data:image\/png;base64,[a-z0-9+/]+={0,2}$/i.test(s);

export function parseVanillaModel(text) {
  if(typeof text!=='string'||!text.length||text.length>VANILLA_MODEL_LIMIT)throw Error('Use a .bbmodel under 4 MB.');
  let doc;try{doc=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw Error('The file is not valid Blockbench JSON.');}
  if(!Array.isArray(doc?.elements)||!doc.elements.length||doc.elements.length>128||!Array.isArray(doc.outliner)||
    doc.groups!=null&&(!Array.isArray(doc.groups)||doc.groups.length>256))
    throw Error('Use a player rig with 1–128 cuboids. Start with Download rig.');
  const tex=doc.textures??[];
  if(!Array.isArray(tex)||tex.length>1||tex.some(t=>!isPng(t?.source)))throw Error('Embed one PNG in Blockbench. Linked textures and multiple PNGs are not supported.');
  const dim=(n)=>Number.isInteger(n)&&n>0&&n<=1024;
  const w=tex[0]?.uv_width??doc.resolution?.width??64, h=tex[0]?.uv_height??doc.resolution?.height??64;
  if(!dim(w)||!dim(h))throw Error('Texture UV size must be between 1 and 1024 pixels.');
  const cubes=new Map(),groups=new Map(),used=new Set(),classified=new Set();
  for(const e of doc.elements){
    if(!e||e.type&&e.type!=='cube'||typeof e.uuid!=='string'||cubes.has(e.uuid))
      throw Error('Only cuboids with unique IDs are supported. Convert mesh elements to cuboids.');
    cubes.set(e.uuid,e);
  }
  for(const g of doc.groups??[])if(g&&typeof g.uuid==='string')groups.set(g.uuid,g);
  let visits=0,rendered=0;const pivots={},boneIds=new Set(),legacyJoints=new Set(),armMembership=new Map();
  function cube(e,parent){
    if(e.visibility===false||e.export===false)return null;
    const from=vec(e.from,null),to=vec(e.to,null);
    if(!from||!to)throw Error('A cuboid is missing its bounds.');
    const low=[Math.min(from[0],to[0]),Math.max(from[1],to[1]),Math.min(from[2],to[2])];
    const size=from.map((v,i)=>Math.abs(v-to[i]));
    const o=vec(e.origin,parent),inflate=e.inflate??0;
    if(!Number.isFinite(inflate)||Math.abs(inflate)>16)throw Error('A cuboid has invalid inflate.');
    if(size.every(n=>n===0)||size.some(n=>n+2*inflate<0))return null;
    const bbUV=Object.create(null);
    for(const key of names){
      const f=e.faces?.[key];
      if(!f||f.texture===null||f.enabled===false)continue;
      if(tex.length&&f.texture!==0&&f.texture!==tex[0].uuid&&f.texture!=='0')throw Error('A face points to a missing texture.');
      if(!limits(f.uv,4,8192))throw Error('A cuboid has invalid face UVs.');
      const angle=f.rotation??0;
      if(!Number.isFinite(angle)||angle%90!==0)throw Error('Face UV rotation must be a multiple of 90 degrees.');
      const [u,v,U,V]=f.uv;
      const coords=[[u,v],[U,v],[U,V],[u,V]],shift=(key==='up'||key==='down'?2:0)+Math.round(angle/90);
      bbUV[key]=coords.map((_,i)=>coords[((i+shift)%4+4)%4]);
    }
    if(!Object.keys(bbUV).length)return null;
    rendered++;
    return {pos:xyz(delta(o,parent)),rotation:turn(e.rotation),offset:xyz(delta(low,o)),size:xyz(size),mcScale:inflate,bbUV};
  }
  function groupRef(ref){
    if(typeof ref==='string')return groups.get(ref);
    if(!ref||typeof ref!=='object')return null;
    return groups.has(ref.uuid)?{...groups.get(ref.uuid),children:ref.children??groups.get(ref.uuid).children}:ref;
  }
  function readGroup(ref,parent,root,depth){
    if(!ref||depth>20||++visits>1000)throw Error('Invalid or overly nested outliner.');
    const o=vec(ref.origin,parent),name=partName(ref.name);
    const children=ref.children??[];
    if(!Array.isArray(children))throw Error('Invalid group children.');
    const bone={pos:xyz(delta(o,parent)),rotation:turn(ref.rotation),children:[]};
    if(typeof ref.uuid==='string'){
      if(boneIds.has(ref.uuid)||cubes.has(ref.uuid))throw Error('Duplicate outliner group ID.');
      boneIds.add(ref.uuid);
      // Old templates used two cubes per limb. Keep their rest geometry, but ignore tracks on the old hinge.
      if(name===jointNames[root])legacyJoints.add(ref.uuid);
      else bone.bbBone=ref.uuid;
      if(root.endsWith('_arm'))armMembership.set(ref.uuid,root.startsWith('left')?'left':'right');
    }
    if(ref.visibility===false||ref.export===false)return bone;
    if(depth===0){
      pivots[root]=delta(o,[0,24,0]);bone.pos=undefined;
      if(bone.rotation.x||bone.rotation.y||bone.rotation.z)throw Error('Keep rotation at 0 on the six main groups. Rotate the cuboids or child groups instead.');
    }
    for(const child of children){
      if(typeof child==='string'&&cubes.has(child)){
        if(used.has(child))throw Error('A cuboid is used by multiple groups.');
        used.add(child);const part=cube(cubes.get(child),o);if(part)bone.children.push(part);
      }else bone.children.push(readGroup(groupRef(child),o,root,depth+1));
    }
    return bone;
  }
  const elements=[];
  for(const node of doc.outliner){
    const g=groupRef(node),id=partName(g?.name);
    if(!Object.hasOwn(PLAYER_PIVOTS,id)||classified.has(id))throw Error('Keep the six named player groups from Download rig, with all cubes inside them.');
    classified.add(id);
    const before=rendered,bone=readGroup(g,PLAYER_PIVOTS[id],id,0);
    if(rendered===before)throw Error('Group '+id+' needs at least one visible textured cuboid.');
    elements.push({...bone,id,show:false});
  }
  if(classified.size!==6)throw Error('The rig needs head, body, right_arm, left_arm, right_leg and left_leg.');
  for(const [id,e] of cubes)if(!used.has(id)&&e.visibility!==false&&e.export!==false)throw Error('Place every visible cuboid inside one of the six named groups.');
  const clips=readPlayerClips(doc.animations,new Set([...boneIds].filter(id=>!legacyJoints.has(id))));
  return {config:{elements,vanillaModel:{pivots,clips,armMembership},skinSize:{x:w,y:h},idleTracks:[]},source:tex[0]?.source??null,hasAnimations:!!doc.animations?.length};
}

export async function openVanillaModel(file,skinChoice){
  if(!/\.bbmodel$/i.test(file?.name)||file.size>VANILLA_MODEL_LIMIT)throw Error('Choose a .bbmodel under 4 MB.');
  const {config,source,hasAnimations}=parseVanillaModel(await file.text());
  let skin;
  if(source){
    const bitmap=await decodePreviewTexture(source);
    bitmap.close();
    const b=atob(source.slice(source.indexOf(',')+1));
    skin=new Blob([Uint8Array.from(b,c=>c.charCodeAt(0))],{type:'image/png'});
  }else{
    if(config.skinSize.x!==64||config.skinSize.y!==64)throw Error('For a custom UV size, embed a PNG in the model.');
    skin=await normalizeSkin(skinChoice?.blob??await fetchSkin(skinChoice?.ref??DEFAULT_SKIN));
  }
  config.modelId=file.name.slice(0,-8);
  return {config,skin,hasAnimations};
}

const stock={
 head:[[-4,24,-4],[4,32,4],[0,0]],body:[[-4,12,-2],[4,24,2],[16,16]],
 right_arm:[[4,12,-2],[8,24,2],[40,16]],left_arm:[[-8,12,-2],[-4,24,2],[32,48]],
 right_leg:[[0,0,-2],[4,12,2],[0,16]],left_leg:[[-4,0,-2],[0,12,2],[16,48]],
};
function cubeUvs([u,v],[w,h,d]){
  return {
    east:[u,v+d,u+d,v+d+h],north:[u+d,v+d,u+d+w,v+d+h],
    west:[u+d+w,v+d,u+d+w+d,v+d+h],south:[u+d+w+d,v+d,u+2*d+2*w,v+d+h],
    up:[u+d+w,v+d,u+d,v],down:[u+d+w+w,v,u+d+w,v+d],
  };
}
export function vanillaRigTemplate(source){
  const elements=[],outliner=[],groupIds=new Map(),id=()=>crypto.randomUUID();
  for(const [name,[from,to,uv]] of Object.entries(stock)){
    const origin=PLAYER_PIVOTS[name];
    const children=[],group={name,origin,uuid:id(),isOpen:true,children};
    groupIds.set(name,group.uuid);
    const size=to.map((v,i)=>v-from[i]), all=cubeUvs(uv,size);
    const faces=Object.fromEntries(Object.entries(all).map(([face,coords])=>[face,{uv:coords,texture:0}]));
    const uuid=id();
    elements.push({name,type:'cube',box_uv:false,from,to,origin,faces,uuid,autouv:0});
    children.push(uuid);outliner.push(group);
  }
  return {meta:{format_version:'4.10',model_format:'free',box_uv:false},name:'Wildgrid Vanilla Rig',resolution:{width:64,height:64},elements,outliner,animations:exportPlayerClips(groupIds,id),
    textures:[{name:'Wildgrid Explorer.png',id:'0',uuid:id(),width:64,height:64,uv_width:64,uv_height:64,mode:'bitmap',internal:true,source}]};
}
