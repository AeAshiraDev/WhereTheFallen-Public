export const plantTexels=height=>Math.max(1,Math.min(16,Math.round(height*16)));
export const plantTextureName=id=>'plant-native:'+id;

// Cut the transparent padding before drawing to the native-height strip.
// Nearest sampling keeps the palette and the output consists of whole texels.
export function paintNativePlant(source,target,height){
 const context=target.getContext('2d');
 context.imageSmoothingEnabled=false;
 let lo=0,hi=15;
 const values=source.getContext('2d')?.getImageData(0,0,16,16).data;
 if(values){
   const has=y=>{for(let x=0;x<16;x++)if(values[(y*16+x)*4+3]>=108)return true;return false;};
   while(lo<hi&&!has(lo))lo++;
   while(hi>lo&&!has(hi))hi--;
 }
 context.drawImage(source,0,lo,16,hi-lo+1,0,0,16,height);
 return target;
}
export function paintCubeStock(source,target,backed=false){
 const context=target.getContext('2d');
 context.imageSmoothingEnabled=false;
 if(backed){
   context.fillStyle='#36424b';context.fillRect(0,0,16,16);
   context.fillStyle='#68777a';context.fillRect(0,0,16,1);context.fillRect(0,0,1,16);
   context.fillStyle='#202a35';context.fillRect(0,15,16,1);context.fillRect(15,0,1,16);
 }
 if(source)context.drawImage(source,0,0,16,16);
 return target;
}
