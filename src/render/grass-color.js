// Turf uses the actual loaded ground atlas image, so pack overrides and
// original textures stay in sync. Subtle daylight grading softens block contrast.
export function grassGroundColor(rgba){
 let r=0,g=0,b=0,n=0;
 for(let i=0;i+3<rgba.length;i+=4){
  const alpha=rgba[i+3]/255;if(alpha<.5)continue;
  r+=rgba[i]*alpha;g+=rgba[i+1]*alpha;b+=rgba[i+2]*alpha;n+=alpha;
 }
 return n?[r/n,g/n,b/n]:[95,135,56];
}
// Mild, hue-preserving warm-green daylight lift; applies only to built-in
// grass top, not custom texture-pack overrides. Keep the original texture
// pixels for the rest of the world and avoid a separate luminous tip color.
export function softGrassSurface(rgba){
 const avg=grassGroundColor(rgba),out=new Uint8ClampedArray(rgba);
 for(let i=0;i+3<out.length;i+=4){
   if(out[i+3]<128)continue;
   const lift=[1.34,1.12,1.16];
   for(let j=0;j<3;j++)out[i+j]=Math.min(255,Math.round((avg[j]+(out[i+j]-avg[j])*.40)*lift[j]));
 }
 return out;
}
export function grassGradient(color){
 return Array.from({length:16},(_,y)=>{
  const factor=.985-.22*Math.pow(y/15,1.50);
  return color.map(c=>Math.round(c*factor));
 });
}
// Per-blade colour variation around the sampled biome pigment: muted olive, green and pale tips.
export function grassBladeColorScale(variation){const d=Math.max(-.24,Math.min(.24,variation-1)),tone=.965+d*.42;return [tone*(1+.72*d),tone*(1-.12*d),tone*(1-.30*d)];}
// Grass-only spare bits in the existing face attribute: two 3-bit horizontal
// normal components, keeping face, torch and skylight values intact.
export function grassFaceCode(angle){const q=v=>Math.max(0,Math.min(7,Math.round((v+1)*3.5)));return q(-Math.sin(angle))+8*q(Math.cos(angle));}
export function packGrassFace(light,angle){return light+2048*grassFaceCode(angle);}
export function unpackGrassFace(packed){const code=Math.floor(packed/2048);return {light:packed%2048,normal:[(code%8)*2/7-1,Math.floor(code/8)*2/7-1]};}
export function grassLeafSun(angle,sun){const n=unpackGrassFace(packGrassFace(4,angle)).normal,side=Math.min(1,Math.abs(n[0]*sun[0]+n[1]*sun[2])),facing=Math.min(1,side/Math.max(.20,Math.hypot(sun[0],sun[2])));return Math.min(1,Math.max(0,sun[1])*(.82+.18*facing)+.24*side);}
// Store actual green tint (six fractional bits) and bounded wind flex in
// the existing negative green marker. No vertex format or draw changes.
export function packGrassGreen(green,flex){
 const g=Math.round(Math.max(0,Math.min(1.98,green))*64),f=Math.max(0,Math.min(3.9,flex));
 return -2-g-f*.25;
}
export function unpackGrassGreen(p){
 const x=-p-2,g=Math.floor(x);
 return [g/64,(x-g)*4];
}

// Build a block-local vertex writer; tint and encoded face are constant within
// each blade. Keep the exact old arithmetic, vertex order and 10-word format.
export function grassVertexWriter(output,ox,y,oz,u,v,U,V,bladeTint,snowCode,light){
 const du=U-u,dv=V-v,snow=4*snowCode;
 let lastVariation=NaN,r,b,greenBase,lastAngle=NaN,face;
 return (x,dy,z,tx,ty,flex,variation,angle)=>{
  if(variation!==lastVariation){
   lastVariation=variation;const tone=grassBladeColorScale(variation);
   r=bladeTint[0]*tone[0];b=bladeTint[2]*tone[2];
   greenBase=-2-Math.round(Math.max(0,Math.min(1.98,bladeTint[1]*tone[1]))*64);
  }
  if(angle!==lastAngle){lastAngle=angle;face=packGrassFace(light,angle);}
  output.push(ox+x,y+dy,oz+z,u+du*tx,v+dv*ty,r,greenBase-Math.max(0,Math.min(3.9,flex))*.25,b,snow+Math.min(3.95,dy),face);
 };
}
