import {FINISHES} from './architecture-materials.js?v=woodland1';

const dimensions={front:[0,1],back:[0,1],left:[2,1],right:[2,1],top:[2,0],bottom:[2,0]};
// Each face samples as many texels as its geometry covers at 16px/block.
// Layout coordinates can select separate strips of a shared material tile.
export function pixelBox(bounds,tile,skip=null,offsets={}){
 const uvPixels=Object.fromEntries(Object.entries(dimensions).map(([face,[a,b]])=>{
   const w=(bounds[a+3]-bounds[a])*16,h=(bounds[b+3]-bounds[b])*16;
   const [u,v]=offsets[face]??[Math.floor((16-w)/2),Math.floor((16-h)/2)];
   return [face,[u,v,w,h]];
 }));
 return {bounds,tile,skip,uvPixels};
}
const windows=new Map([['frost',['#28383e','#465e63','#718c8a','#b4cfbf','#d7be7a']],
 ...FINISHES.map(f=>[f.key,[f.shadow,f.mid,f.light,f.edge,f.accent]])]);
export const windowStock=key=>'window_native_'+(key??'frost');
export const BUNK_TILES=['bunk_native_head','bunk_native_foot','bunk_native_legacy','bunk_native_edges','bunk_native_wood'];
export const WINDOW_TILES=[...windows.keys()].map(windowStock).concat('window_native_pane');
export function drawFurniturePixels(name,g){
 const rect=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 if(name==='window_native_pane'){
   // 12 by 12 texels, cutout center, no opaque filler or anti-aliasing.
   for(const x of [0,11])for(const y of [0,11])rect('#9bc4bf',x,y);
   for(let i=0;i<4;i++)rect(i===0?'#c5e4dc':'#91b6ba',2+i,6-i,2);
   for(let i=0;i<2;i++)rect('#70989b',8+i,9-i,2);
   return true;
 }
 if(name.startsWith('window_native_')){
   const colors=windows.get(name.slice('window_native_'.length));if(!colors)return false;
   const [dark,mid,lit,edge,accent]=colors;
   rect(mid,0,0,16,16);
   rect(dark,0,2,16);rect(lit,0,5,16);rect(dark,0,10,16);rect(lit,0,13,16);
   rect(lit,0,0,16);rect(dark,0,1,16);
   rect(edge,1,0);rect(edge,14,0);rect(accent,2,0);rect(accent,13,0);
   rect(lit,0,2,1,12);rect(dark,1,2,1,12);
   rect(edge,0,3);rect(accent,0,12);
   rect(dark,3,8,4);rect(lit,9,7,4);
   return true;
 }
 if(!BUNK_TILES.includes(name))return false;
 const [outline,base,white,tick,shadow]=['#304c4c','#48716c','#c1d0be','#80a39a','#365957'];
 if(name==='bunk_native_wood'){
   rect('#796045',0,0,16,16);
   rect('#a9875a',0,0,16);rect('#695037',0,1,16);
   rect('#99754a',0,7,16,2);rect('#573e2d',0,9,16);
   rect('#d1a66a',1,0);rect('#d1a66a',13,0);
   rect('#b69767',7,7);rect('#634829',8,8);
 }else if(name==='bunk_native_edges'){
   for(const y of [0,4,8]){
     rect(shadow,0,y,15,4);rect(tick,0,y,15);rect(base,0,y+1,15,2);
   }
   // A matching plain seam on both long sides; pillow at the outside end only.
   for(const x of [0,14])rect(white,x<7?x:x-3,1,4,1);
   rect(white,3,9,9,2);
 }else{
   const head=name==='bunk_native_head',legacy=name==='bunk_native_legacy';
   rect(outline,0,0,14,15);rect(base,1,0,12,15);
   rect(tick,1,0,1,15);rect(shadow,12,0,1,15);
   if(head||legacy){
     rect(outline,1,0,13,1);rect(shadow,2,1,11,4);
     rect(white,2,1,11,3);rect('#dbe4d0',3,1,9);rect('#9db4a7',3,3,9);
   }
   if(!head){rect(tick,2,12,11);rect(shadow,1,13,13);rect(outline,0,14,14);}
   for(let y=head||legacy?7:2;y<(head?15:12);y+=3)
    for(const x of [4,7,10])rect(tick,x,y);
 }
 return true;
}
