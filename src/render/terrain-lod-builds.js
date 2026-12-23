import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {foliageKind,encodeFoliageRed} from './seasonal-foliage.js?v=foliage1';
// Sparse geometry for player edits. Preserve tall/narrow silhouettes and
// openings, while merging equal-material exposed faces into rectangles.
const faces=[[-1,0,0,.78],[1,0,0,.89],[0,-1,0,.67],[0,1,0,1],[0,0,-1,.82],[0,0,1,.93]];
const clamp=v=>Math.max(0,Math.min(1,v));
export function* vistaBuildSteps(patch,rows,surface,paint,shapes){
  const {x,z}=patch,occupied=new Map(),floor=new Map(),groups=new Map(),palette=new Map();
  const pos=(a,b,c)=>b*256+c*16+a;
  let visited=0,minY=Infinity,maxY=-Infinity;
  const verts=[];
  function face(d,line,u,v,w,h,color,leaf){
    const at=(a,b)=>d<2?[line,b,a]:d<4?[a,line,b]:[a,b,line];
    const corners=[at(u,v),at(u,v+h),at(u+w,v+h),at(u+w,v)];
    const dir=[0,1,4,5,2,3][d],code=d===3?(leaf?leaf+3:3):8+dir+6*leaf;
    for(const i of [0,1,2,0,2,3]){const t=corners[i];verts.push(t[0],t[1],t[2],encodeFoliageRed(color[0],code),color[1],color[2]);minY=Math.min(minY,t[1]);maxY=Math.max(maxY,t[1]);}
  }
  for(const [wx,y,wz,id] of rows){
    if(++visited%48===0)yield;
    if(!id||id==='water'||id==='lava'||shapes?.[id]===false)continue;
    const a=wx-x,c=wz-z;
    if(a<0||a>=16||c<0||c>=16||y<0||y>WORLD_CEILING)continue;
    const col=c*16+a;
    let g=floor.get(col);if(!g){const s=surface(wx,wz);g={y:s.groundY??Math.ceil(s.y),id:s.id,biome:s.biome};floor.set(col,g);}
    if(y<g.y-1||y===g.y-1&&g.id===id)continue; // Ignore buried edits and unchanged skins.
    const boxes=shapes?.[id];
    occupied.set(pos(a,y,c),{a,y,c,id,boxes,skin:y===g.y-1,biome:g.biome});
  }
  for(const item of occupied.values()){
    if(++visited%48===0)yield;
    const {a,y,c,id,boxes,skin,biome}=item,leaf=foliageKind(id),colorFor=d=>{
      const name=d===3?'top':d===2?'bottom':'side',key=id+'/'+name+'/'+(biome??'');
      let color=palette.get(key);if(!color){color=paint(id,name,biome,[.53,.52,.5]);palette.set(key,color);}
      return color;
    };
    if(boxes){
      for(const raw of boxes){
        const [a0,y0,c0,a1,y1,c1]=raw.map(clamp),a2=a+a0,a3=a+a1,y2=y+y0,y3=y+y1,c2=c+c0,c3=c+c1;
        if(a3<=a2||y3<=y2||c3<=c2)continue;
        for(let d=0;d<6;d++){
          if(d<2)face(d,d===0?a2:a3,c2,y2,c3-c2,y3-y2,colorFor(d),leaf);
          else if(d<4)face(d,d===2?y2:y3,a2,c2,a3-a2,c3-c2,colorFor(d),leaf);
          else face(d,d===4?c2:c3,a2,y2,a3-a2,y3-y2,colorFor(d),leaf);
        }
      }
      continue;
    }
    for(let d=0;d<6;d++){
      const [dx,dy,dz]=faces[d],xx=a+dx,zz=c+dz;
      const n=xx>=0&&xx<16&&zz>=0&&zz<16?occupied.get(pos(xx,y+dy,zz)):null;
      if(n&&!n.boxes)continue;
      if(d===2&&skin)continue;
      // A replacement block at the natural surface can share the terrain's
      // depth. Offset that top one packed position unit to retain its paint.
      const line=d<2?a+(d===1?1:0):d<4?y+(d===3?(skin?1+1/64:1):0):c+(d===5?1:0);
      const u=d<2?c:a,v=d===2||d===3?c:y;
      const key=d+','+line+','+id+','+(biome??'');
      let g=groups.get(key);if(!g){g={d,line,color:colorFor(d),leaf,cells:new Set()};groups.set(key,g);}
      g.cells.add(v*16+u);
    }
  }
  for(const {d,line,cells,color,leaf} of groups.values()){
    yield;
    for(const k of [...cells].sort((a,b)=>a-b)){
      if(!cells.has(k))continue;
      const u=k%16,v=Math.floor(k/16);
      let w=1,h=1;
      while(u+w<16&&cells.has(k+w))w++;
      rows:while(true){for(let i=0;i<w;i++)if(!cells.has(k+h*16+i))break rows;h++;}
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)cells.delete(k+j*16+i);
      face(d,line,u,v,w,h,color,leaf);
    }
  }
  return {data:new Float32Array(verts),waterTops:[],minY,maxY};
}
export function vistaBuildMesh(...args){
  let next;const work=vistaBuildSteps(...args);do{next=work.next();}while(!next.done);return next.value;
}
