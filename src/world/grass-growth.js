import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const GRASS_GROWTH_KEY='wildgrid-survival-grass-v1';
const MAX_CELLS=8192,MAX_TIME=720*1e7,MAX_NOTES=2048;
const sides=[[1,0],[-1,0],[0,1],[0,-1]],cellKey=(x,y,z)=>x+','+y+','+z;
const chunkKey=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
const validRow=a=>Array.isArray(a)&&a.length===4&&a.slice(0,3).every(Number.isSafeInteger)&&
  Math.abs(a[0])<=1e6&&Math.abs(a[2])<=1e6&&a[1]>0&&a[1]<=WORLD_CEILING&&Number.isFinite(a[3])&&a[3]>=0&&a[3]<=MAX_TIME;
export function validGrassGrowth(rows){return Array.isArray(rows)&&rows.length<=MAX_CELLS&&rows.every(validRow)&&new Set(rows.map(r=>cellKey(...r))).size===rows.length;}
export function grassDelay(x,y,z){return 4+((Math.imul(x,73856093)^Math.imul(y,83492791)^Math.imul(z,19349663))>>>0)%6;}
export function makeGrassGrowth(storage){
  const regions=new Map(),notes=new Map();let seen=new WeakSet(),size=0,dirty=false,nextSave=0,discovery=[];
  function add(row){
    const [x,y,z,due]=row,ck=chunkKey(x,z),key=cellKey(x,y,z);
    let cells=regions.get(ck);const old=cells?.get(key);
    if(old&&old[3]<=due||!old&&size>=MAX_CELLS||!validRow(row))return;
    if(!cells)regions.set(ck,cells=new Map());
    if(!old)size++;cells.set(key,row);dirty=true;
  }
  function save(){
    if(!dirty)return;
    try{storage?.setItem(GRASS_GROWTH_KEY,JSON.stringify([...regions.values()].flatMap(c=>[...c.values()])));dirty=false;}catch{}
  }
  function reset(){regions.clear();notes.clear();seen=new WeakSet();size=0;nextSave=0;discovery=[];dirty=true;}
  function load(){reset();try{const rows=JSON.parse(storage?.getItem(GRASS_GROWTH_KEY));if(validGrassGrowth(rows))for(const row of rows)add(row);}catch{}dirty=false;}
  function note(x,z){if(notes.size<MAX_NOTES)notes.set(x+','+z,[x,z]);}
  function step(now,{chunks,loaded,type,top,write}){
    // World time is persisted. Unloaded chunks keep deadlines, not active ticks.
    const expose=(x,y,z)=>top(x,z)===y&&type(x,y+1,z)!=='water';
    const source=(x,y,z)=>sides.some(([dx,dz])=>{
      const sx=x+dx,sz=z+dz;if(!loaded(sx,sz))return false;
      const sy=top(sx,sz);return Math.abs(sy-y)<=1&&type(sx,sy,sz)==='grass'&&type(sx,sy+1,sz)!=='water';
    });
    const observe=(x,z,clock)=>{
      if(!loaded(x,z))return;
      const y=top(x,z);
      if(y>0&&type(x,y,z)==='dirt'&&type(x,y+1,z)!=='water'&&source(x,y,z))
        add([x,y,z,Math.min(MAX_TIME,clock+grassDelay(x,y,z))]);
    };
    for(const c of chunks.values())if(!seen.has(c)){seen.add(c);discovery.push(c);}
    let scan=1,done=0;
    while(scan>0&&discovery.length){
      const c=discovery.shift();if(chunks.get(c.id)!==c)continue;scan--;
      // Include the neighboring strips so grass sources at a reloaded seam can wake dirt.
      for(let dz=-1;dz<=16;dz++)for(let dx=-1;dx<=16;dx++)
        if((dx>=0&&dx<16)||(dz>=0&&dz<16))observe(c.originX+dx,c.originZ+dz,now);
    }
    let inspections=48;
    for(const [k,[x,z]] of notes){
      notes.delete(k);observe(x,z,now);for(const [dx,dz] of sides)observe(x+dx,z+dz,now);
      if(--inspections===0)break;
    }
    inspections=48;
    for(const [id,chunk] of chunks){
      const cells=regions.get(id);if(!cells)continue;
      for(const [key,[x,y,z,due]] of cells){
        if(due>now)continue;
        cells.delete(key);size--;dirty=true;
        if(type(x,y,z)==='dirt'&&expose(x,y,z)&&source(x,y,z)&&write(x,y,z,'grass')!==false){
          done++;
          // Use the original deadline so several steps catch up after a long absence.
          for(const [dx,dz] of sides)observe(x+dx,z+dz,due);
        }
        if(--inspections===0)break;
      }
      if(!cells.size)regions.delete(id);
      if(inspections===0)break;
    }
    if(dirty&&now>=nextSave){nextSave=now+4;save();}
    return done;
  }
  return {load,save,reset,note,step};
}
