// Paint walkable floors in a bounded vertical slice of loaded chunks.
export const CAVE_COLORS=Object.freeze({
  rock:[27,35,46], passage:[161,179,180], low:[96,111,121],
  open:[58,84,95], water:[44,103,149], lava:[204,92,44],
  above:[213,184,140],below:[87,145,157],space:[67,84,97],
});
const isFluid=(id,material)=>id!=null&&(id==='water'||id==='lava'||(material(id)?.fluid||material(id)?.waterlogged));
const isSolid=(id,material)=>id!=null&&id!=='air'&&!isFluid(id,material)&&!material(id)?.plant&&!material(id)?.cutout;
const OFFSETS=[0,-1,1,-2,2];
export function caveBandCell(typeAt,i,y,top,material,band=5){
  const kind=caveCell(typeAt,i,y,top,material);
  if(band===1||kind==='water'||kind==='lava')return {kind,offset:0};
  // Only show a floor, not an unrelated air block above or below the slice.
  for(let s=0;s<band;s++){
    const offset=OFFSETS[s],level=y+offset;
    if(level>top||level<1)continue;
    const floor=typeAt(i,level-1);
    if(!isSolid(floor,material))continue;
    const foot=typeAt(i,level),head=typeAt(i,level+1);
    if(isSolid(foot,material)||isSolid(head,material))continue;
    return {kind:isFluid(foot,material)?foot==='lava'?'lava':'water':offset>0?'above':offset<0?'below':'passage',offset};
  }
  return {kind:kind==='passage'?'space':kind,offset:0};
}
export function caveCell(typeAt,i,y,top,material){
  const foot=typeAt(i,y),head=typeAt(i,y+1);
  if(isFluid(foot,material))return foot==='lava'?'lava':'water';
  if(isSolid(foot,material))return 'rock';
  if(isSolid(head,material))return 'low';
  return y>top?'open':'passage';
}

const DIRECTIONS=[[1,0],[-1,0],[0,1],[0,-1]];
const FOLLOW=3;
const isClear=(id,material)=>!isSolid(id,material)&&!isFluid(id,material);

// Keep the chosen slice. Outside it, show only a genuine staircase entering
// the slice. Cardinal steps need two blocks of clearance above the shared lip.
export function caveStairOffset(at,topAt,x,z,y,material){
  const floors=(x,h,z)=>h>=1&&h<=topAt(x,z)&&isSolid(at(x,h-1,z),material)
    &&isClear(at(x,h,z),material)&&isClear(at(x,h+1,z),material);
  function joins(x,z,h,dir,left){
    if(!floors(x,h,z))return false;
    if(left===0)return true;
    const next=h-dir,over=Math.max(h,next)+1;
    if(!isClear(at(x,over,z),material))return false;
    for(const [dx,dz] of DIRECTIONS){
      if(isClear(at(x+dx,over,z+dz),material)&&joins(x+dx,z+dz,next,dir,left-1))return true;
    }
    return false;
  }
  for(let i=1;i<=FOLLOW;i++){
    const d=2+i;
    if(joins(x,z,y-d,-1,i))return -d;
    if(joins(x,z,y+d,1,i))return d;
  }
  return 0;
}

export function makeCaveMap({chunks,material}){
  const cache=new Map();
  let stamp=0;
  const key=(id,y,band)=>id+'/'+y+'/'+band;
  function prepare(view,w,h,y,budget=4,band=5){
    const bounds=[view.x-w/2/view.scale,view.z-h/2/view.scale,view.x+w/2/view.scale,view.z+h/2/view.scale];
    const specs=[],loaded=new Map();
    for(const c of chunks()){
      loaded.set(c.id,c);
      const x=c.originX,z=c.originZ;
      if(x+16<bounds[0]||z+16<bounds[1]||x>bounds[2]||z>bounds[3])continue;
      specs.push(c);
    }
    const chunkAt=(x,z)=>loaded.get(Math.floor(x/16)+','+Math.floor(z/16));
    const localIndex=(x,z)=>((z&15)*16)+(x&15);
    const topAt=(x,z)=>chunkAt(x,z)?.blocks.columns[localIndex(x,z)]?.top??-1;
    const readAt=(c,i,y)=>c.blocks.typeAt(i,y)??c.flow?.get(y*256+i)?.type;
    const worldAt=(x,y,z)=>{const c=chunkAt(x,z);return c?readAt(c,localIndex(x,z),y):'stone';};
    specs.sort((a,b)=>(a.originX+8-view.x)**2+(a.originZ+8-view.z)**2-(b.originX+8-view.x)**2-(b.originZ+8-view.z)**2);
    const end=performance.now()+budget;
    let changed=false;
    ++stamp;
    for(const c of specs){
      const k=key(c.id,y,band),existing=cache.get(k);
      const border=band===5?DIRECTIONS.map(([dx,dz])=>chunkAt(c.originX+8+dx*16,c.originZ+8+dz*16)):null;
      // A staircase can also cross a diagonal chunk via two cardinal moves.
      if(border)for(const dx of [-16,16])for(const dz of [-16,16])border.push(chunkAt(c.originX+8+dx,c.originZ+8+dz));
      if(existing?.chunk===c&&(!border||border.every((n,i)=>n===existing.border[i]))){existing.stamp=stamp;continue;}
      if(performance.now()>end)break;
      const tile=document.createElement('canvas');
      tile.width=tile.height=16;
      const ctx=tile.getContext('2d'),img=ctx.createImageData(16,16),data=img.data;
      const at=(i,y)=>readAt(c,i,y);
      for(let i=0;i<256;i++){
        let {kind}=caveBandCell(at,i,y,c.blocks.columns[i].top,material,band);
        if(band===5&&(kind==='rock'||kind==='low'||kind==='space')){
          const x=c.originX+(i&15),z=c.originZ+(i>>4);
          const offset=caveStairOffset(worldAt,topAt,x,z,y,material);
          if(offset)kind=offset>0?'above':'below';
        }
        const heightBelow=band===1?at(i,y-1):null;
        const shade=band===1&&kind==='passage'&&(!heightBelow||heightBelow==='air')?.80:1;
        for(let j=0;j<3;j++)data[i*4+j]=CAVE_COLORS[kind][j]*shade;
        data[i*4+3]=255;
      }
      ctx.putImageData(img,0,0);
      cache.set(k,{chunk:c,tile,stamp,border});changed=true;
    }
    if(cache.size>500){
      const list=[...cache].sort((a,b)=>a[1].stamp-b[1].stamp);
      for(const [k] of list.slice(0,cache.size-440))cache.delete(k);
    }
    return {specs,changed};
  }
  function draw(g,view,w,h,y,specs,band=5){
    g.fillStyle='#141b23';g.fillRect(0,0,w,h);
    for(const c of specs){
      const t=cache.get(key(c.id,y,band));if(t?.chunk!==c)continue;
      const x=Math.round(w/2+(c.originX-view.x)*view.scale),z=Math.round(h/2+(c.originZ-view.z)*view.scale);
      const right=Math.round(w/2+(c.originX+16-view.x)*view.scale),bottom=Math.round(h/2+(c.originZ+16-view.z)*view.scale);
      g.drawImage(t.tile,x,z,right-x,bottom-z);
    }
  }
  return {prepare,draw,reset:()=>cache.clear(),edit(x,y,z){
    const id=Math.floor(x/16)+','+Math.floor(z/16);
    for(let h=y-2;h<=y+2;h++)for(const band of [1,3])cache.delete(key(id,h,band));
    for(let cx=Math.floor((x-FOLLOW)/16);cx<=Math.floor((x+FOLLOW)/16);cx++){
      for(let cz=Math.floor((z-FOLLOW)/16);cz<=Math.floor((z+FOLLOW)/16);cz++){
        for(let h=y-6;h<=y+6;h++)cache.delete(key(cx+','+cz,h,5));
      }
    }
  }};
}
