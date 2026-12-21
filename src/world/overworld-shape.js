
export const SEA_LEVEL=52;
export const SHAPE_MIN_Y=13;
export const SHAPE_MAX_Y=280;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function smooth(a,b,value){const t=clamp((value-a)/(b-a),0,1);return t*t*(3-2*t);}
export function makeShape(seed=0){
function hash(x,z,salt){
  let k=(Math.imul(x,0x49c7a785)^Math.imul(z,0x5f356495)^salt^seed)|0;
  k=Math.imul(k^(k>>>15),0x2c1b3c6d);k=Math.imul(k^(k>>>12),0x297a2d39);
  return ((k^(k>>>15))>>>0)/2147483648-1;
}
function noise(x,z,salt){
  const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz;
  const a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);
  return mix(mix(hash(ix,iz,salt),hash(ix+1,iz,salt),a),mix(hash(ix,iz+1,salt),hash(ix+1,iz+1,salt),a),b);
}
function field(x,z,salt){return noise(x,z,salt)*.70+noise(x*2.03+.27,z*2.03-.71,salt^0x631bdf5d)*.30;}


const ISLAND_CELL=576;
const islandChecks=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
function islandOcean(x,z){
  const a=x+noise(x*.0037,z*.0037,0x9278ab11)*70;
  const b=z+noise(x*.0037,z*.0037,0x3e1c442e)*70;
  return field(a*.00165+13.3,b*.00165-8.1,0xd33b80e5)+.18;
}
// Rare jigsaw-free island sites: only selected in an uninterrupted patch of
// ocean. The footprint lives entirely inside its tile and fades to the seabed.
function mushroomRelief(x,z){
  const i=Math.floor(x/ISLAND_CELL),j=Math.floor(z/ISLAND_CELL);
  if(hash(i,j,0x6c105bc9)>.10)return 0;
  const cx=ISLAND_CELL*(i+.5)+hash(i,j,0x42c2eaa7)*134;
  const cz=ISLAND_CELL*(j+.5)+hash(i,j,0x883c564b)*134;
  const dx=x-cx,dz=z-cz;
  if(dx*dx+dz*dz>57*57)return 0;
  if(islandChecks.some(([u,v])=>islandOcean(cx+u*78,cz+v*78)>-.25))return 0;
  const rim=Math.hypot(dx,dz)+noise(x*.034,z*.034,0x305bbc9f)*4;
  return 1-smooth(14,51,rim);
}

// Orthogonal, warped fields are sampled in world coordinates so seams and
// distant terrain do not depend on chunk generation/load order.
return function shapeAt(x,z){
  const warpX=noise(x*.0037,z*.0037,0x9278ab11)*70;
  const warpZ=noise(x*.0037,z*.0037,0x3e1c442e)*70;
  const px=x+warpX,pz=z+warpZ;
  const inlandRaw=field(px*.00165+13.3,pz*.00165-8.1,0xd33b80e5)+.18;
  const spawnDistance=Math.hypot(x-7,z),spawnGuard=1-smooth(27,114,spawnDistance);
  const continentalness=clamp(mix(inlandRaw,Math.max(.28,inlandRaw),spawnGuard),-1,1);
  const moisture=field(px*.0028+21.8,pz*.0028-4.7,0xd1b88ea1);
  const temperature=clamp(field(px*.00235-5.8,pz*.00235+11.6,0x2963cf89),-1,1);
  const erosion=clamp(.5+field(px*.0034-22,pz*.0034+3,0x930f45cb)*.65,0,1);
  const shore=smooth(-.22,.12,continentalness);
  const ocean=SEA_LEVEL-6-35*smooth(-.18,-.80,continentalness)+noise(px*.009,pz*.009,0x42a91483)*4;
  const hills=SEA_LEVEL+6+Math.max(0,continentalness)*29+
    field(px*.013,pz*.013,0xc1cfc740)*(8+11*(1-erosion));
  const plains=mix(ocean,hills,shore);

  const rX=.86*px+.51*pz,rZ=-.51*px+.86*pz;
  const tectonic=field(rX*.0027+5.5,rZ*.0039-13,0x01cb7b43);
  const range= smooth(-.33,.53,tectonic)*smooth(-.02,.30,continentalness)*(1-.92*spawnGuard);
  const axis=field(rX*.0062+12,rZ*.0129-21,0xca71d26f);
  const ridge=1-smooth(.10,.83,Math.abs(axis));
  const foothill=smooth(.05,.62,range);
  const saddle=smooth(.36,.72,erosion+noise(rX*.009,rZ*.0051,0x788a7e7b)*.18);
  const mountain=foothill*(34+63*range+ridge*(42+43*range))*(1-.39*saddle);
  const grain=noise(px*.034,pz*.034,0x3cb96592)*(1.3+foothill*2.4);
  let ground=plains+mountain+grain;

  // Warped contours carve connected, meandering river corridors primarily in
  // lower valleys. Fade high-massif channels out instead of cutting needle cliffs.
  const ribbon=field(px*.0085+2.55,pz*.0085-17.1,0xa1399049);
  const riverWidth=.025+erosion*.025;
  const river=(1-smooth(riverWidth,riverWidth+.115,Math.abs(ribbon)))*
    smooth(-.18,.055,continentalness)*(1-smooth(93,132,ground))*(1-spawnGuard);
  const flowDepth=Math.max(2,4+3*erosion);
  // Shape the river bed, not the water table. Low channels cross the same
  // fixed waterline as the sea; climbing into high country they fade out.
  const bank=smooth(.08,.90,river);
  const incision=clamp(ground-(SEA_LEVEL-flowDepth),0,17);
  ground-=incision*bank;
  // The compact spawn glade is dry and avoids a generated sharp step.
  ground=mix(ground,Math.max(ground,61+noise(px*.021,pz*.021,0xe8cab11d)*3),spawnGuard);
  const island=mushroomRelief(x,z);
  if(island){
    const crest=SEA_LEVEL+14+noise(x*.027,z*.027,0xcb8aa217)*4;
    ground=mix(ground,Math.max(ground,crest),island);
  }
  const height=clamp(Math.round(ground),SHAPE_MIN_Y,SHAPE_MAX_Y);
  const waterY=height<SEA_LEVEL?SEA_LEVEL:null;
  const channel=waterY!==null&&river>.58&&continentalness>-.15;
  const humidity=clamp(moisture+river*.29+(1-shore)*.18,-1,1);
  const snowline=Math.round(140+temperature*34+erosion*10+noise(px*.0051-11,pz*.0051+12,0x017f9ced)*5);
  return {height,temperature,humidity,continentalness,erosion,ridge,river,channel,waterY,snowline,mushroomIsland:island>.18&&waterY===null};
}

}
export const shapeAt=makeShape();
function footHillGrain(foothill){return foothill*2.4;}

