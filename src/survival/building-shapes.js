import {DECOR_SHAPES,rotateDecorBox,decorRecipes} from './catalog-decor.js?v=1';
import {WOOD_FAMILIES} from './wood-families.js?v=1';
import {MASONRY} from './masonry.js?v=1';
import {DYE_COLORS} from './dye-colors.js?v=1';
import {pixelBox} from './furniture-pixel-art.js?v=allshape1';
export const BUILDING_MATERIALS=Object.freeze([
 ...WOOD_FAMILIES.map(([key,name])=>[key+'_planks',name]),
 ['stone','Stone'],['cobble','Cobblestone'],['sandstone','Sandstone'],['shale','Shale'],
 ['slate','Slate'],['granite','Granite'],['limestone','Limestone'],['basalt','Basalt'],
 ['blackstone','Blackstone'],['terra_cotta','Terracotta'],['glass_block','Clear Glass'],
 ...DYE_COLORS.map(c=>[c.glass,c.name+' Stained Glass']),
 ...DYE_COLORS.map(c=>['color_block_'+c.key,c.name+' Stone']),...MASONRY.map(([id,name])=>[id,name]),
 ...[['smooth_stone','Smooth Stone'],['mossy_cobblestone','Mossy Cobblestone'],['polished_diorite','Polished Diorite'],['polished_andesite','Polished Andesite'],['tuff_bricks','Tuff Bricks'],['deepslate_bricks','Deepslate Bricks'],['deepslate_tiles','Deepslate Tiles'],['quartz_block','Quartz'],['quartz_bricks','Quartz Bricks'],['prismarine_bricks','Prismarine Bricks'],['end_stone_bricks','End Stone Bricks'],['mud_bricks','Mud Bricks'],['red_sandstone','Red Sandstone'],['cut_red_sandstone','Cut Red Sandstone'],['polished_blackstone','Polished Blackstone'],['polished_blackstone_bricks','Polished Blackstone Bricks'],['bamboo_planks','Bamboo'],['bamboo_mosaic','Bamboo Mosaic'],['crimson_planks','Crimson'],['warped_planks','Warped']]
]);
const byId=new Map(),materials=new Map(),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export const SHAPES=['straight','inner_left','inner_right','outer_left','outer_right'];
const slabId=(base,half)=>base+'_slab'+(half==='bottom'?'':'_'+half);
const stairId=(base,dir,top,shape)=>base+'_stairs'+(dir===0&&!top&&shape==='straight'?'':'_'+dir+'_'+Number(top)+'_'+shape);
for(const [base,name] of BUILDING_MATERIALS){
 for(const half of ['bottom','top','double']){
  const id=slabId(base,half);byId.set(id,{base,kind:'slab',half,item:slabId(base,'bottom')});
 }
 for(let dir=0;dir<4;dir++)for(const top of [false,true])for(const shape of SHAPES){
  const id=stairId(base,dir,top,shape);byId.set(id,{base,kind:'stairs',dir,top,shape,item:stairId(base,0,false,'straight')});
 }
 materials.set(base,name);
}
for(const decor of DECOR_SHAPES)for(let dir=0;dir<decor.directions;dir++){const id=dir?decor.id+'_dir'+dir:decor.id;byId.set(id,{kind:'decor',dir,base:decor.base,item:decor.id,decor});}
export const buildingShape=id=>byId.get(id);
export const buildingItem=id=>byId.get(id)?.item??id;
export function buildingDefinitions(){return [...byId].map(([id,s])=>({id,name:s.kind==='decor'?s.decor.name:materials.get(s.base)+(s.kind==='slab'?' Slab':' Stairs'),partial:s.kind==='stairs'||s.half!=='double',internal:id!==s.item,baseMaterial:s.base,...(s.decor?.catalogOnly?{catalogOnly:true}:{})}));}
export function slabPlacement(item,half){const s=byId.get(item);return s?.kind==='slab'?slabId(s.base,half):item;}
export function stairPlacement(item,yaw,top){const s=byId.get(item);if(s?.kind==='decor'){const d=((Math.round(yaw/(Math.PI/2))%s.decor.directions)+s.decor.directions)%s.decor.directions;return d?s.item+'_dir'+d:s.item;}if(s?.kind!=='stairs')return item;return stairId(s.base,((Math.round(yaw/(Math.PI/2))%4)+4)%4,top,'straight');}
const turn=(d,n)=>(d+n+4)%4;
const same=(a,b)=>a?.kind==='stairs'&&b?.kind==='stairs'&&a.top===b.top;
export function resolveStair(id,x,y,z,read){
 const s=byId.get(id);if(s?.kind!=='stairs')return id;
 const {dir:d,top,base}=s,[dx,dz]=dirs[d];
 const at=(a,b)=>byId.get(read(x+a,y,z+b));
 const front=at(dx,dz),back=at(-dx,-dz);
 const sideFree=n=>{const [a,b]=dirs[n],q=at(a,b);return !same(s,q)||q.dir!==d;};
 let shape='straight';
 if(same(s,front)&&front.dir%2!==d%2&&sideFree(turn(front.dir,2)))
  shape=front.dir===turn(d,-1)?'outer_left':'outer_right';
 else if(same(s,back)&&back.dir%2!==d%2&&sideFree(back.dir))
  shape=back.dir===turn(d,-1)?'inner_left':'inner_right';
 return stairId(base,d,top,shape);
}
const cache=new Map();
function makeBoxes(id){
 const s=byId.get(id);if(!s)return null;
 const tile=null;
 if(s.kind==='decor')return s.decor.boxes.map(b=>pixelBox(rotateDecorBox(b.bounds,s.dir),b.tile?{all:b.tile}:null));
 if(s.kind==='slab'){
  const lo=s.half==='top'?.5:0,hi=s.half==='bottom'?.5:1;
  const p=pixelBox([0,lo,0,1,hi,1],tile);
  for(const face of ['front','back','left','right'])p.uvPixels[face]=[0,s.half==='top'?0:s.half==='bottom'?8:0,16,(hi-lo)*16];
  return [p];
 }
 const cells=new Set();
 const forward=(x,z)=>s.dir===0?z===0:s.dir===1?x===1:s.dir===2?z===1:x===0;
 
 const onLeft=(x,z)=>s.dir===0?x===0:s.dir===1?z===0:s.dir===2?x===1:z===1;
 for(let x=0;x<2;x++)for(let z=0;z<2;z++){
  const f=forward(x,z),l=onLeft(x,z);
  const raised=s.shape==='straight'?f:s.shape==='outer_left'?f&&l:s.shape==='outer_right'?f&&!l:s.shape==='inner_left'?f||l:f||!l;
  cells.add([x,s.top?1:0,z].join());
  if(raised)cells.add([x,s.top?0:1,z].join());
 }
 const sides=[['front',0,0,1],['back',0,0,-1],['left',-1,0,0],['right',1,0,0],['top',0,1,0],['bottom',0,-1,0]];
 return [...cells].map(key=>{
  const [x,y,z]=key.split(',').map(Number),skip=sides.filter(([,a,b,c])=>cells.has([x+a,y+b,z+c].join())).map(([n])=>n);
  const p=pixelBox([x/2,y/2,z/2,(x+1)/2,(y+1)/2,(z+1)/2],tile,skip);
  // Match the texture coordinates of the original cube across the stair pieces.
  const u=x*8,v=(1-y)*8,w=z*8;
  p.uvPixels={front:[8-u,v,8,8],back:[u,v,8,8],right:[8-w,v,8,8],left:[w,v,8,8],
    top:[w,8-u,8,8],bottom:[8-w,8-u,8,8]};
  return p;
 });
}
export function buildingMesh(id){
 if(!byId.has(id))return null;
 if(!cache.has(id))cache.set(id,{dir:0,boxes:makeBoxes(id)});
 return cache.get(id);
}
export function buildingHitboxes(id){return buildingMesh(id)?.boxes.map(b=>b.bounds)??null;}
export function buildingBounds(id){
 const boxes=buildingHitboxes(id);if(!boxes)return null;
 return [0,1,2].map(i=>Math.min(...boxes.map(b=>b[i]))).concat([3,4,5].map(i=>Math.max(...boxes.map(b=>b[i]))));
}
export function buildingRecipes(){return [...decorRecipes(),...BUILDING_MATERIALS.flatMap(([base])=>[
 [slabId(base,'bottom'),6,[base+' '+base+' '+base]],
 [stairId(base,0,false,'straight'),4,[base+' . .',base+' '+base+' .',base+' '+base+' '+base]]
])];}


// A double slab is one world cell and yields two slabs when mined.
export function mergeSlab(item,existing,normal){
 const a=byId.get(item),b=byId.get(existing);
 if(a?.kind!=='slab'||b?.kind!=='slab'||a.base!==b.base||b.half==='double')return null;
 if(b.half==='bottom'&&normal?.[1]!==1||b.half==='top'&&normal?.[1]!==-1)return null;
 return slabId(a.base,'double');
}
// The adjacent destination may already contain the opposite slab half.
// This is distinct from clicking the exposed top/bottom face of a slab.
export function mergePlacedSlab(item,existing,half){
 const a=byId.get(item),b=byId.get(existing);
 return a?.kind==='slab'&&b?.kind==='slab'&&a.base===b.base&&b.half!=='double'&&
  (half==='top'&&b.half==='bottom'||half==='bottom'&&b.half==='top')?slabId(a.base,'double'):null;
}
export function placementHalf(normal,hitY){
 return normal?.[1]===-1||normal?.[1]!==1&&hitY>.5?'top':'bottom';
}




// // Work on the same half-block grid as slabs and stairs. A single occupancy
// boundary prevents coincident faces between pieces and with the world.
export function buildingPreviewSurface(rows,readWorld=()=>null){
 const occupied=new Set(),key=(x,y,z)=>[x,y,z].join(',');const decorFaces=[];
 for(const [x,y,z,id] of rows){
  if(buildingShape(id)?.kind!=='decor')continue;if(readWorld(x,y,z)===true)continue;
  const origin=[x,y,z];
  for(const {bounds:b} of buildingMesh(id).boxes)for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const coord=b[axis+(sign>0?3:0)],adj=origin.slice();adj[axis]+=sign;
   if(coord===(sign>0?1:0)&&readWorld(...adj)===true)continue;
   const other=[0,1,2].filter(k=>k!==axis),points=[];
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const p=origin.slice();p[axis]+=coord;p[other[0]]+=b[other[0]+u*3];p[other[1]]+=b[other[1]+v*3];points.push(p);}
   if(sign!==(axis===1?-1:1))points.reverse();decorFaces.push({axis,plane:origin[axis]+coord,points});
  }
 }
 for(const [x,y,z,id] of rows.filter(row=>buildingShape(row[3])?.kind!=='decor'))for(const {bounds:b} of buildingMesh(id)?.boxes??[]){
  for(let a=Math.round(b[0]*2);a<Math.round(b[3]*2);a++)
   for(let c=Math.round(b[1]*2);c<Math.round(b[4]*2);c++)
    for(let d=Math.round(b[2]*2);d<Math.round(b[5]*2);d++)occupied.add(key(x*2+a,y*2+c,z*2+d));
 }
 const worldCache=new Map();
 function worldHas(a,b,c){
  const x=Math.floor(a/2),y=Math.floor(b/2),z=Math.floor(c/2),k=key(x,y,z);
  if(!worldCache.has(k))worldCache.set(k,readWorld(x,y,z));
  const value=worldCache.get(k);
  if(value===true)return true;
  if(!value)return false;
  const boxes=buildingHitboxes(value);
  if(!boxes)return false;
  const p=[(a+.5)/2-x,(b+.5)/2-y,(c+.5)/2-z];
  return boxes.some(box=>p.every((v,i)=>v>box[i]&&v<box[i+3]));
 }
 const faces=decorFaces,sides=[
  [0,-1],[0,1],[1,-1],[1,1],[2,-1],[2,1]
 ];
 for(const cell of occupied){
  const p=cell.split(',').map(Number);
  if(worldHas(...p))continue;
  for(const [axis,sign] of sides){
   const n=p.slice();n[axis]+=sign;
   if(occupied.has(key(...n))||worldHas(...n))continue;
   const axes=[0,1,2].filter(i=>i!==axis),points=[];
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const q=p.slice();q[axis]+=sign>0?1:0;q[axes[0]]+=u;q[axes[1]]+=v;
    points.push(q.map(t=>t/2));
   }
   if(sign!==(axis===1?-1:1))points.reverse();
   faces.push({axis,plane:(p[axis]+Number(sign>0))/2,points});
  }
 }
 return faces;
}
export function buildingPreviewEdges(rows,ox=0,oz=0,readWorld){
 const edges=new Map();
 for(const {axis,plane,points} of buildingPreviewSurface(rows,readWorld))for(let i=0;i<4;i++){
  const a=points[i],c=points[(i+1)%4],k=[a.join(),c.join()].sort().join('|');
  const e=edges.get(k)??{a,c,planes:new Set()};e.planes.add(axis+':'+plane);edges.set(k,e);
 }
 const out=[];
 for(const {a,c,planes} of edges.values())if(planes.size>1){
  for(const p of [a,c])out.push(p[0]-ox,p[1],p[2]-oz);
 }
 return new Float32Array(out);
}
export function buildingPreviewFaces(rows,ox=0,oz=0,readWorld){
 const out=[];
 for(const {points} of buildingPreviewSurface(rows,readWorld))for(const i of [0,1,2,0,2,3]){
  const [x,y,z]=points[i];out.push(x-ox,y,z-oz);
 }
 return new Float32Array(out);
}


