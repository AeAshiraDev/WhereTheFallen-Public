import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {highlandTreeVoxels,roundTreeCorner,TREE_HALO} from '../world/terrain-profile.js?v=overworld1024-flat200-frontier1';

import {foliageKind} from './seasonal-foliage.js?v=foliage1';

// Use the generator's exact shapes near the voxel join. Coarser tiles can
// bin the same voxels without inventing a cylinder/cone or moving a root.
export const treeVistaPitch=s=>s<=16?1:s<=64?2:4;
export const treeScanPitch=s=>s<=32?1:s<=64?2:4;
const sideLight=[.77,.87,.82,.92,.68,1];
function legacyTreeVoxels(x,z,tree,emit){
  const base=tree.top+1,tip=base+tree.height-1;
  for(let y=base;y<=tip;y++)emit(x,y,z,tree.trunk);
  for(let dy=tree.pine?-3:-1;dy<=2;dy++){
    const r=tree.pine?(dy===2?0:dy>=0||dy===-2?1:2):dy===2?1:2;
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
      if(Math.abs(dx)===r&&Math.abs(dz)===r&&(tree.pine?r>1:roundTreeCorner(x+dx,z+dz,dy)))continue;
      emit(x+dx,tip+dy,z+dz,tree.leaves);
    }
  }
}
export function* vistaTreeCellSteps({x,z,size,treeEdit},trees){
  const pitch=treeVistaPitch(size),stride=treeScanPitch(size),width=size/pitch;
  const map=new Map(),palette=[],stems=[];
  const coverage=pitch>2?new Map():null;
  const index=(u,y,v)=>(y*width+v)*width+u;
  const labels=new Map();
  function material(id,wood,fallback){
    if(labels.has(id))return labels.get(id);
    const k=palette.length;labels.set(id,k);palette.push({id,wood,fallback});return k;
  }
  // Pad roots by the actual crown radius. Shared scan coordinates are tied
  // to the world, including negative chunks; adjacent tiles retain their
  // pieces of an identical tree. A tile may contain a crown but no trunk.
  const padding=TREE_HALO+pitch-1;
  const aligned=v=>Math.floor(v/stride)*stride;
  let scans=0;
  for(let xx=aligned(x-padding);xx<x+size+padding;xx+=stride)
  for(let zz=aligned(z-padding);zz<z+size+padding;zz+=stride){
    if(++scans%24===0)yield;
    const tree=trees(xx,zz);
    if(!tree||!treeRootPresent(treeEdit,xx,zz,tree))continue;
    const stem=pitch>1&&xx>=x&&xx<x+size&&zz>=z&&zz<z+size?new Set():null;
    (tree.form?highlandTreeVoxels:legacyTreeVoxels)(xx,zz,tree,(wx,y,wz,id)=>{
      if(wx<x||wx>=x+size||wz<z||wz>=z+size||y<1||y>WORLD_CEILING||!treeVoxelPresent(treeEdit,wx,y,wz,id))return;
      const wood=id===tree.trunk;
      // Never stretch a single log to a 2x2 or 4x4 voxel. Keep only the
      // actual center stem in the woody layer; limbs read as foliage at LOD.
      if(wood&&pitch>1){if(wx===xx&&wz===zz)stem?.add(y);return;}
      const u=Math.floor((wx-x)/pitch),v=Math.floor((wz-z)/pitch),h=Math.floor(y/pitch);
      const k=index(u,h,v),prev=map.get(k);
      if(coverage)coverage.set(k,(coverage.get(k)??0)+1);
      if(prev!==undefined&&(!wood||palette[prev].wood))return;
      map.set(k,material(id,wood,wood?[.31,.24,.17]:(tree.color??[.29,.48,.26])));
    });
    if(stem?.size)stems.push({x:xx-x,z:zz-z,id:tree.trunk,levels:[...stem].sort((a,b)=>a-b)});
  }
  // An isolated leaf shouldn't turn an entire 4^3 volume at the crown
  // boundary into a solid cube. Keep thin tops if supported from below.
  if(coverage)for(const [k,n] of coverage)if(n<3&&(coverage.get(k-width*width)??0)<5)map.delete(k);
  return {map,palette,width,pitch,index,stems};
}
function finish(steps){let step;do{step=steps.next();}while(!step.done);return step.value;}
export function vistaTreeCells(patch,trees){return finish(vistaTreeCellSteps(patch,trees));}
export function emitVistaTrees(patch,trees,paint,rect){finish(emitVistaTreeSteps(patch,trees,paint,rect));}
function treeVoxelPresent(edit,x,y,z,id){
  const value=edit?.(x,y,z);
  return value===undefined||value===id;
}
function treeRootPresent(edit,x,z,tree){
  if(!edit)return true;
  for(let y=tree.top+1;y<=tree.top+Math.min(tree.height,3);y++)
    if(!treeVoxelPresent(edit,x,y,z,tree.trunk))return false;
  return true;
}
// Separate foliage layer for wide tiles. Bin actual roots, not arbitrary
// green noise. Keep the tallest surviving representative in each occupied bin.
export function* emitVistaCanopySteps({x,z,size,treeEdit,cover},trees,paint,rect){
  if(!trees)return;
  const cell=size>=WORLD_CEILING?32:size>=256?16:8;
  const stride=cover?Math.max(2,cell/4):Math.max(4,cell/4);
  let count=0;
  for(let az=0;az<size;az+=cell)for(let ax=0;ax<size;ax+=cell){
    let best=null,bx=0,bz=0,roots=0;
    // Vary the sample within each world-aligned microcell to avoid straight rows.
    for(let dz=0;dz<cell;dz+=stride)for(let dx=0;dx<cell;dx+=stride){
      if(++count%32===0)yield;
      const u=x+ax+dx,v=z+az+dz,h=(Math.imul(u+317,1664525)^Math.imul(v-113,1013904223))>>>0;
      const xx=u+h%stride,zz=v+(h>>>12)%stride,t=trees(xx,zz);
      if(!t||!treeRootPresent(treeEdit,xx,zz,t))continue;
      roots++;
      if(!best||t.top+t.height>best.top+best.height){best=t;bx=xx-x+.5;bz=zz-z+.5;}
    }
    if(!best)continue;
    const pine=best.pine||best.form?.startsWith('pine'),tip=best.top+best.height;
    const color=paint(best.leaves,'top',undefined,best.color??[.29,.48,.26]);
    const leaf=foliageKind(best.leaves)||1;
    function crown(r,b,t,shade){
      const a=Math.max(0,bx-r),c=Math.min(size,bx+r),n=Math.max(0,bz-r),s=Math.min(size,bz+r);
      rect([a,t,n],[a,t,s],[c,t,s],[c,t,n],color,shade,leaf+3);
      rect([a,b,n],[a,t,n],[a,t,s],[a,b,s],color,shade*.77,leaf);
      rect([c,b,n],[c,t,n],[c,t,s],[c,b,s],color,shade*.87,leaf);
      rect([a,b,n],[a,t,n],[c,t,n],[c,b,n],color,shade*.82,leaf);
      rect([a,b,s],[a,t,s],[c,t,s],[c,b,s],color,shade*.92,leaf);
    }
    const breadth=best.form==="giantcap"?5.25:best.form==="elm_umbrella"?4.45:best.form==="moonveil"?4.05:pine?2.35:3.05;
    const r=breadth+Math.min(.65,Math.sqrt(roots-1)*.26);
    crown(r,Math.max(best.top+1,tip-(pine?6:3)),tip+(pine?-1:1),.92);
    crown(r*(pine?.47:.66),tip+(pine?-1:1),tip+(pine?2:3),1);
  }
}
export function* emitVistaTreeSteps(patch,trees,paint,rect){
  if(!trees)return;
  if(patch.size>=256||patch.cover){yield* emitVistaCanopySteps(patch,trees,paint,rect);return;}
  const {map,palette,width,pitch,index,stems}=yield* vistaTreeCellSteps(patch,trees);
  for(const {x,z,id,levels} of stems){
    yield;
    const side=paint(id,'side',undefined,[.31,.24,.17]),top=paint(id,'top',undefined,side);
    const a=x+.07,c=x+.93,n=z+.07,s=z+.93;
    for(let i=0;i<levels.length;i++){
      const b=levels[i];
      while(levels[i+1]===levels[i]+1)i++;
      const t=levels[i]+1;
      rect([a,t,n],[a,t,s],[c,t,s],[c,t,n],top,1);
      rect([a,b,n],[a,t,n],[a,t,s],[a,b,s],side,.77);
      rect([c,b,n],[c,t,n],[c,t,s],[c,b,s],side,.87);
      rect([a,b,n],[a,t,n],[c,t,n],[c,b,n],side,.82);
      rect([a,b,s],[a,t,s],[c,t,s],[c,b,s],side,.92);
    }
  }
  if(!map.size)return;
  const colors=palette.map(({id,fallback})=>['side','top'].map(face=>paint(id,face,undefined,fallback)));
  const groups=new Map();
  const has=(u,y,v)=>u>=0&&v>=0&&u<width&&v<width&&map.has(index(u,y,v));
  function face(dir,plane,u,v,id){
    const key=((plane*palette.length+id)*6+dir);
    let list=groups.get(key);
    if(!list){list={plane,dir,id,tiles:new Set()};groups.set(key,list);}
    list.tiles.add(v*width+u);
  }
  let scanned=0;
  for(const [key,id] of map){
    if(++scanned%96===0)yield;
    const y=Math.floor(key/(width*width)),u=key%width,v=Math.floor(key/width)%width;
    if(!has(u-1,y,v))face(0,u,v,y,id);
    if(!has(u+1,y,v))face(1,u+1,v,y,id);
    if(!has(u,y,v-1))face(2,v,u,y,id);
    if(!has(u,y,v+1))face(3,v+1,u,y,id);
    if(!has(u,y-1,v))face(4,y,u,v,id);
    if(!has(u,y+1,v))face(5,y+1,u,v,id);
  }
  // Greedy 2D merge per face/material. No buried faces between leaves,
  // and neighboring branches of the same material reuse rectangles.
  for(const {plane,dir,id,tiles} of groups.values()){
    yield;
    const C=colors[id][dir===5?1:0],k=sideLight[dir],line=plane*pitch,leaf=palette[id].wood?0:foliageKind(palette[id].id)||1;
    for(const pos of [...tiles].sort((a,b)=>a-b)){
      if(!tiles.has(pos))continue;
      const u=pos%width,v=Math.floor(pos/width);
      let wi=1,he=1;
      while(u+wi<width&&tiles.has(pos+wi))wi++;
      rows:while(true){
        for(let i=0;i<wi;i++)if(!tiles.has(pos+he*width+i))break rows;
        he++;
      }
      for(let j=0;j<he;j++)for(let i=0;i<wi;i++)tiles.delete(pos+j*width+i);
      const a=u*pitch,b=v*pitch,c=(u+wi)*pitch,d=(v+he)*pitch;
      if(dir<2)rect([line,b,a],[line,d,a],[line,d,c],[line,b,c],C,k,leaf);
      else if(dir<4)rect([a,b,line],[a,d,line],[c,d,line],[c,b,line],C,k,leaf);
      else rect([a,line,b],[a,line,d],[c,line,d],[c,line,b],C,k,leaf&&dir===5?leaf+3:leaf);
    }
  }
}
