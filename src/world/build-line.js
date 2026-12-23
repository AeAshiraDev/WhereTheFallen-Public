export const BUILD_LINE_LIMIT=16;
export function planBuildLine(start,end,canPlace){
  if(!start||!end)return {cells:[],reason:'Aim at a block face'};
  const [x,y,z]=start,dx=end[0]-x,dz=end[2]-z;
  if(end[1]!==y)return {cells:[],reason:'Aim at the same height as the start'};
  const axis=Math.abs(dx)>=Math.abs(dz)?0:2,run=axis===0?dx:dz;
  const count=Math.min(BUILD_LINE_LIMIT,Math.abs(run)+1),cells=Array.from({length:count},(_,i)=>axis===0?[x+Math.sign(run)*i,y,z]:[x,y,z+Math.sign(run)*i]);
  return {cells,reason:cells.every(p=>canPlace(...p))?'':'Something blocks this line',limited:Math.abs(run)+1>BUILD_LINE_LIMIT};
}
 
export const BUILD_DRAG_VOLUME_LIMIT=256;
export const CREATIVE_BUILD_LINE_LIMIT=32;
export const CREATIVE_BUILD_DRAG_VOLUME_LIMIT=1024;
export const CREATIVE_BUILD_DRAG_REACH=48;
// Inclusive, axis-aligned bounds: a row, panel, or full box from the same gesture.
export function planBuildDrag(start,end,canPlace,skip=()=>false,{sideLimit=BUILD_LINE_LIMIT,volumeLimit=BUILD_DRAG_VOLUME_LIMIT}={}){
  if(!start||!end)return {cells:[],reason:'Aim at a block face'};
  const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z;
  const width=Math.min(sideLimit,Math.abs(dx)+1),height=Math.min(sideLimit,Math.abs(dy)+1),depth=Math.min(sideLimit,Math.abs(dz)+1);
  const cells=[],volume=width*height*depth;
  const info={cells,width,height,depth,volume,skipped:0,limited:width<=Math.abs(dx)||height<=Math.abs(dy)||depth<=Math.abs(dz)};
  if(volume>volumeLimit)return {...info,reason:'Area exceeds '+volumeLimit+' blocks'};
  // Bottom to top regardless of which corner was picked first.
  const lowY=dy<0?y-height+1:y;
  for(let j=0;j<height;j++)for(let i=0;i<width;i++)for(let k=0;k<depth;k++){
    const p=[x+Math.sign(dx)*i,lowY+j,z+Math.sign(dz)*k];
    if(skip(...p))info.skipped++;else cells.push(p);
  }
  return {...info,reason:cells.every(p=>canPlace(...p))?'':'Something blocks this area'};
}
