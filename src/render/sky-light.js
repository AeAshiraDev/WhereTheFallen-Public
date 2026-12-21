// Ambient light from the sky is separate from the sun's real-time cast shadows.
export const SKY_LEVEL=15;
export const SKY_EDIT_RADIUS=9; // 6-cell lateral ray, 2-cell rim, 1-cell face-corner sample
const RAY=6;
const DIR=[[-1,0],[1,0],[0,-1],[0,1]];
const level=n=>Math.max(0,Math.min(SKY_LEVEL,Math.round(n)));
export function buildSkylight(opaque, topOpaque, originX=0,originZ=0,cover=null,{paged=false,denseColumns=false}={}){
  const roofs=new Map(),samples=new Map(),canopies=new Map(),pages=paged?[]:null;
  // The caller builds one 16x16 chunk and no sample travels more than 9 cells
  // outside it; the numeric layout avoids allocating strings in the mesh loop.
  const xy=(x,z)=>(x-originX+16)*64+z-originZ+16;
  // Mesh-height lookups are small signed integers. Cache the regular column
  // window in a compact table, while unusual heights retain the exact map path.
  function columns(read,fallback){
    const table=new Int16Array(4096);
    return (x,z)=>{
      const a=x-originX+16,b=z-originZ+16,k=a*64+b;
      if((a|0)===a&&(b|0)===b&&a>=0&&a<64&&b>=0&&b<64){
        const v=table[k];if(v)return v-2;
        const h=fallback.has(k)?fallback.get(k):read(x,z);
        if(Number.isInteger(h)&&h>=-1&&h<=32765)table[k]=h+2;
        else if(h!==undefined)fallback.set(k,h);
        return h;
      }
      let h=fallback.get(k);
      if(h===undefined)fallback.set(k,h=read(x,z));
      return h;
    };
  }
  const roof=denseColumns?columns(topOpaque,roofs):roofLegacy;
  const canopy=denseColumns&&cover?columns(cover.top,canopies):canopyLegacy;
  function canopyLegacy(x,z){
    const k=xy(x,z);
    let h=canopies.get(k);
    if(h===undefined)canopies.set(k,h=cover.top(x,z));
    return h;
  }
  function roofLegacy(x,z){
    const k=xy(x,z);
    let h=roofs.get(k);
    if(h===undefined)roofs.set(k,h=topOpaque(x,z));
    return h;
  }
  function aperture(x,y,z){
    let rim=0;
    for(const [dx,dz] of DIR)rim+=Math.max(0,roof(x+dx*2,z+dz*2)-y+1);
    // A wide clearing stays bright; a narrow deep shaft sees far less sky.
    const d=rim*.25;
    return SKY_LEVEL*(.09+.91/(1+d*.11));
  }
  return (x,y,z)=>{
    if(y<0)return 0;
    let cache=null,idx=0;
    const a=x-originX+16,b=z-originZ+16;
    if(pages&&Number.isInteger(a)&&Number.isInteger(b)&&Number.isInteger(y)&&a>=0&&a<64&&b>=0&&b<64&&y<1024){
      const page=((y>>3)<<4)|((a>>4)<<2)|(b>>4);
      cache=pages[page]??(pages[page]=new Uint8Array(2048));idx=((y&7)<<8)|((a&15)<<4)|(b&15);
      if(cache[idx])return cache[idx]-1;
    }
    const k=cache?0:(y+2)*4096+xy(x,z);
    if(!cache){const last=samples.get(k);if(last!==undefined)return last;}
    let light=0;
    if(y>roof(x,z)){
      light=aperture(x,y,z);
      if(cover){
        if(canopy(x,z)>=y)light*=.72;
      }
    }
    else if(!opaque(x,y,z)){
      let openSides=0;
      for(const [dx,dz] of DIR)for(let n=1;n<=RAY;n++){
        const xx=x+dx*n, zz=z+dz*n;
        if(y>roof(xx,zz)){
          openSides++;
          light=Math.max(light,Math.max(0,aperture(xx,y,zz)-2.15*n));break;
        }
        if(opaque(xx,y,zz))break;
        if(n===RAY)openSides++;
      }
      // Bounce under raised outdoor decks. Never add sky to buried tunnels.
      if(cover&&openSides>=2&&light<7&&roof(x,z)-y>=4&&y>cover.ground(x,z))
        light=Math.max(light,3+openSides);
    }
    light=level(light);
    if(cache)cache[idx]=light+1;else samples.set(k,light);
    return light;
  };
}
