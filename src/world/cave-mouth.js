import {CAVERN_VARIETY} from './organic-gallery.js?v=2';
export const CAVERN_MOUTHS='cavern-lab-v2';
const SPACING=160, CAP=2048;
const squares=new WeakMap();
const mix=(x,z,k)=>{
  let h=Math.imul(x^k,0x4b04cde5)^Math.imul(z^0xb62714bd,0x85ebca6b);
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
};
// One rare dry bedrock opening at most per region. Region margins contain the
// entire footprint, so chunk order cannot move or truncate the cave mouth.
export function caveMouth(x,z,profile,land,gallery,climate){
  if(profile?.generation!==CAVERN_MOUTHS&&profile?.generation!==CAVERN_VARIETY)return null;
  const rx=Math.floor(x/SPACING),rz=Math.floor(z/SPACING),tx=x-rx*SPACING,tz=z-rz*SPACING;
  if(tx<12||tx>148||tz<12||tz>148)return null;
  let cache=squares.get(profile);if(!cache)squares.set(profile,cache=new Map());
  const key=rx+','+rz,seed=profile.organicCaves;
  if(!cache.has(key)){
    let found=null;
    if(mix(rx,rz,seed^12813)<.71)for(let i=0;i<12;i++){
      const cx=rx*SPACING+32+Math.floor(96*mix(rx,rz,seed^(10013+i*4519)));
      const cz=rz*SPACING+32+Math.floor(96*mix(rz,rx,seed^(48421+i*6301)));
      if(Math.hypot(cx-7,cz)<72)continue;
      const c=land(cx,cz),g=gallery(cx,cz,c.height);
      if(!c.aa||c.waterY>c.height||c.flood||!g||g[1]-g[0]<7||c.height-g[0]>126)continue;
      const margin=[[0,-11],[-11,0],[0,11],[11,0],[-8,-8],[8,-8],[-8,8],[8,8]];
      if(margin.some(([dx,dz])=>{const q=land(cx+dx,cz+dz);return !q.aa||q.flood||q.waterY>q.height||Math.abs(q.height-c.height)>13;}))continue;
      const angle=mix(rx,rz,seed^6581)*Math.PI;
      found={cx,cz,sin:Math.sin(angle),cos:Math.cos(angle),wide:7+mix(rx,rz,seed^5594)*2,depth:10+mix(rz,rx,seed^9512)*2};break;
    }
    if(cache.size>=CAP)cache.delete(cache.keys().next().value);
    cache.set(key,found);
  }
  const plan=cache.get(key);if(!plan||!climate.aa||climate.waterY>climate.height||climate.flood)return null;
  const {cx,cz,sin,cos,wide,depth}=plan,dx=x-cx,dz=z-cz;
  if(Math.abs(dx)>15||Math.abs(dz)>15)return null;
  const a=(cos*dx+sin*dz)/wide,b=(-sin*dx+cos*dz)/depth,r=Math.hypot(a,b);
  const e=r+(Math.sin(dx*.62+dz*.31)*Math.cos(dz*.43-dx*.20))*.086;
  const top=climate.height;
  if(e>=1)return null;
  if(e<=.69){const g=gallery(x,z,top);if(g&&g[1]-g[0]>=4)return {top:g[0]-1,aperture:true,cx,cz};}
  return {top:top-Math.max(1,Math.round(10*(1-e))),aperture:false,cx,cz};
}

