import assert from 'node:assert/strict';
import {fireVolumeVertices,sameFireGeometry,FIRE_MAX_QUADS,FIRE_VOLUME_LIMIT} from './render/world-fire-volume.js';
const SIDE=[[1,0],[-1,0],[0,1],[0,-1]];
const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296};
function cellSeed(x,y,z,s){return hash(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^Math.imul(s+1,2654435761))}
function referenceVertices(rows,ox=0,oz=0,low=false,target=new Float32Array(FIRE_VOLUME_LIMIT*FIRE_MAX_QUADS*6*7)){
 let i=0,quads=0;
 function sheet(ax,az,bx,bz,y,h,seed,layer){
  if(i+42>target.length)return;
  const coords=[[ax,y,az,0,0],[bx,y,bz,1,0],[bx,y+h,bz,1,1],[ax,y+h,az,0,1]];
  for(const j of [0,1,2,0,2,3]){const [x,v,z,u,t]=coords[j];target[i++]=x-ox;target[i++]=v;target[i++]=z-oz;target[i++]=u;target[i++]=t;target[i++]=seed;target[i++]=layer;}
  quads++;
 }
 for(const r of rows.slice(0,FIRE_VOLUME_LIMIT)){
  const x=r.bx,y=r.by,z=r.bz,mask=r.mask;
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!mask)continue;
  const cx=x+.5,cz=z+.5,sx=r.seedX??x,sy=r.seedY??y,sz=r.seedZ??z;
  for(let j=0;j<4;j++)if(mask&(1<<(j+1))){
   const [dx,dz]=SIDE[j],tx=-dz,tz=dx,seed=cellSeed(sx,sy,sz,j),h=(r.connectedAbove?1.79:1.49)+seed*.46;
   // Broad flame curtain on the outer surface; rooted low, tips rise over the block.
   const offset=.54+((x+y+z)&1)*.06,rx=cx+dx*offset,rz=cz+dz*offset;
   sheet(rx-tx*.52,rz-tz*.52,rx+tx*.52,rz+tz*.52,y+.025,h,seed,0);
   if(!low&&!r.distant){
    // Angled intersecting flame fin projects outward, so it is not a painted sprite.
    const skew=(seed-.5)*.18;
    sheet(rx-tx*(.35+skew),rz-tz*(.35+skew),rx+tx*(.35-skew)+dx*.34,rz+tz*(.35-skew)+dz*.34,y+.07,h*.83,cellSeed(sx,sy,sz,j+4),1);
    sheet(rx+tx*.30,rz+tz*.30,rx-tx*.30+dx*.25,rz-tz*.30+dz*.25,y+.03,h*.69,cellSeed(sx,sy,sz,j+9),2);
   }
  }
  if(mask&1){
   const h=.95+cellSeed(sx,sy,sz,13)*.37;
   // Real crossed upper tongues through the air above the block.
   sheet(cx-.44,cz-.44,cx+.44,cz+.44,y+.96,h,cellSeed(sx,sy,sz,14),0);
   sheet(cx-.44,cz+.44,cx+.44,cz-.44,y+.96,h*.88,cellSeed(sx,sy,sz,15),1);
  }
 }
 return {data:target.subarray(0,i),vertices:i/7,quads};
}
// 
let s=23451;const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32);
let words=0;
for(let i=0;i<240;i++){
 const rows=Array.from({length:i%80},(_,j)=>({bx:(j%2?1:-1)*Math.floor(rand()*700000)+rand(),by:rand()*500,bz:Math.floor(rand()*100)-50+rand(),mask:Math.floor(rand()*32),...(j%3!==0?{seedX:j-80,seedY:200+j,seedZ:-10*j}:{}),connectedAbove:j%4===0,distant:j%6===0}));
 const ox=i%2?700000:-700000,oz=-12,low=i%4===0,capacity=i%9===0?1200:FIRE_VOLUME_LIMIT*FIRE_MAX_QUADS*6*7;
 const a=referenceVertices(rows,ox,oz,low,new Float32Array(capacity)),b=fireVolumeVertices(rows,ox,oz,low,new Float32Array(capacity));
 assert.equal(a.vertices,b.vertices);assert.equal(a.quads,b.quads);
 assert.deepEqual(new Uint32Array(a.data.buffer,0,a.data.length),new Uint32Array(b.data.buffer,0,b.data.length));words+=a.data.length;
 assert.equal(sameFireGeometry(rows,structuredClone(rows)),true);
 if(rows.length){const copy=structuredClone(rows);copy[0].bx+=.125;assert.equal(sameFireGeometry(rows,copy),false);}
}
console.log('240 mixed moving/static fire meshes, '+words+' Float32 words exact');
