import {medievalSites,buildMedievalSite} from './medieval-sites.js';
import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {createCaveHalls} from './cave-halls.js?v=threefold1';
import {CAVE_LIGHT_IDS,CAVE_LIGHT_COLORS} from './cave-light-colors.js?v=1';
import {FRACTURE_ORE} from './fracture.js?v=2';
import {columnType} from './terrain-profile.js?v=overworld1024-flat200-frontier1';
import {DEEP_CELL,surveyCaveCell,beyondCaveEntrance} from './deep-cave-signs.js?v=2';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';

export const LIMINAL_LIGHTS=CAVE_LIGHT_IDS;
export const liminalLight=id=>LIMINAL_LIGHTS.includes(id);
const CELL=112, dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const REGION_CELLS=4;
function hash(x,z,seed){
  let h=Math.imul(x+seed,0x9e3779b1)^Math.imul(z^seed,0x85ebca77);
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
const id=(x,z)=>x+','+z;
const wet=c=>c.waterY!=null&&c.waterY>c.top;
export function createLiminalPlanner(terrainColumn){
  const halls=createCaveHalls(terrainColumn,hash);
  const objectCaches=new WeakMap(),stringCaches=new Map(),lightCaches=new WeakMap(),phenomenonCaches=new WeakMap(),deepCaches=new WeakMap(),oreCaches=new WeakMap();
  function cacheFor(profile){
    const caches=typeof profile==='object'&&profile!==null?objectCaches:stringCaches;
    if(!caches.has(profile))caches.set(profile,new Map());
    return caches.get(profile);
  }
  function plan(gx,gz,profile,cache){
    const key=id(gx,gz);if(cache.has(key))return cache.get(key);
    const seed=seedHash(profile?.seed)||617;
    const roll=(a,b)=>hash(gx+a*87,gz+b*53,seed);
    // One shared slot per region. Using only the inner cells leaves a buffer
    // between neighboring regions even when they choose opposite edges.
    const rx=Math.floor(gx/REGION_CELLS),rz=Math.floor(gz/REGION_CELLS);
    const slotX=rx*REGION_CELLS+1+Math.floor(hash(rx,rz,seed^0x613f)*2);
    const slotZ=rz*REGION_CELLS+1+Math.floor(hash(rx,rz,seed^0x398b)*2);
    const landmarkSlot=gx===slotX&&gz===slotZ;
    const caveSlot=landmarkSlot&&hash(rx,rz,seed^0x872d)<.35;
    const columns=new Map(),chunks=new Map(),phenomena=new Map(),sites=[];
    const col=(x,z)=>{
      const k=id(x,z);
      if(!columns.has(k))columns.set(k,terrainColumn(x,z,'survival',profile));
      return columns.get(k);
    };
    const push=(x,y,z,type)=>{
      if(y<=0||y>=WORLD_CEILING)return;
      const k=id(Math.floor(x/16),Math.floor(z/16));
      let bin=chunks.get(k);if(!bin)chunks.set(k,bin=new Map());
      bin.set(x+','+y+','+z,{x,y,z,type});
    };
    // These are render/light anchors, never voxels or save entries.
    const placePhenomenon=(x,y,z,kind,type=null)=>{
      const k=id(Math.floor(x/16),Math.floor(z/16));
      if(!phenomena.has(k))phenomena.set(k,[]);
      phenomena.get(k).push({x,y,z,kind,type,phase:hash(x+y,z,seed)*Math.PI*2});
    };
    const hauntPath=(path,start,gap)=>{
      let count=0;
      for(let i=start;i<path.length-3;i+=gap){
        const [x,y,z]=path[i];if(col(x,z).top<y+4)continue;
        placePhenomenon(x,y+1,z,'wisp',LIMINAL_LIGHTS[((count++)+Math.floor(roll(22,9)*LIMINAL_LIGHTS.length))%LIMINAL_LIGHTS.length]);
      }
    };
    const markDeep=(path)=>{
      // Deeper signs are sparse and don't repeat at every cave mouth.
      if(path.length<20)return;
      const kind=roll(93,14)<.52?'rift':'ash';
      for(let i=Math.floor(path.length*.68);i<path.length-2;i++){
        const [x,y,z]=path[i];if(col(x,z).top<y+6)continue;
        const k=id(Math.floor(x/16),Math.floor(z/16));
        if((phenomena.get(k)??[]).some(p=>p.x===x&&p.y===y+1&&p.z===z))continue;
        placePhenomenon(x,y+1,z,kind);break;
      }
    };
    const markFracture=(path)=>{
      for(let i=Math.max(7,Math.floor(path.length*.42));i<path.length-4;i++){
        const [x,y,z]=path[i],k=id(Math.floor(x/16),Math.floor(z/16));
        if(col(x,z).top<y+6||(phenomena.get(k)??[]).some(f=>f.x===x&&f.y===y+1&&f.z===z))continue;
        placePhenomenon(x,y+1,z,'fracture');break;
      }
    };
    const startX=gx*CELL,startZ=gz*CELL;
    const validLand=(x,z,r,relief)=>{
      if(Math.hypot(x-7,z)<24)return false;
      let min=Infinity,max=-Infinity;
      for(const ox of [-r,0,r])for(const oz of [-r,0,r]){
        const c=col(x+ox,z+oz);if(wet(c))return false;
        min=Math.min(c.top,min);max=Math.max(c.top,max);
      }
      return max-min<=relief;
    };
    function apron(x,y,z,dx,dz){
      let level=y,steps=[];
      for(let i=1;i<=7;i++){
        const a=x-dx*i,b=z-dz*i,c=col(a,b),natural=c.top+1;
        if(wet(c))break;
        level=Math.max(level-1,Math.min(level+1,natural));
        push(a,level-1,b,'gravel');
        for(let h=level;h<=Math.max(level+3,c.top+10);h++)push(a,h,b,null);
        steps.push([a,level,b]);
        if(level===natural&&i>=3)break;
      }
      return steps.reverse();
    }
    const variant=Math.floor(roll(35,1)*(medievalSites.length+2));
    for(let n=0;landmarkSlot&&!caveSlot&&n<7;n++){
      const x=startX+12+Math.floor(roll(11+n,3)*29),z=startZ+14+Math.floor(roll(14+n,6)*79);
      if(!validLand(x,z,4,4))continue;
      const level=col(x,z).top,dir=Math.floor(roll(n,5)*4),[dx,dz]=dirs[dir];
      const make=(u,v,y,type)=>push(x+u*dz+v*dx,level+y,z-u*dx+v*dz,type);
      if(variant>=2){
        const kind=medievalSites[variant-2];
        for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
          const ground=col(x+u*dz+v*dx,z-u*dx+v*dz).top-level;
          for(let h=Math.min(ground+1,0);h<=0;h++)make(u,v,h,h===0?'gravel':'cobble');
          for(let h=1;h<=Math.max(13,ground+8);h++)make(u,v,h,null);
        }
        buildMedievalSite(kind,make);
        sites.push({kind,x,y:level,z,facing:[dx,dz]});
      }else if(variant===0){
        for(let u=-3;u<=3;u++)for(let v=-2;v<=3;v++){
          for(let y=1;y<=11;y++)make(u,v,y,null);
          const c=col(x+u*dz+v*dx,z-u*dx+v*dz);
          for(let y=Math.min(0,c.top-level+1);y<=0;y++)make(u,v,y,y===0?'pine_planks':'cobble');
          if(Math.abs(u)===3||v===-2||v===3){
            const post=Math.abs(u)===3&&(v===-2||v===3),door=v===3&&u===0;
            for(let y=1;y<=4;y++){
              if(door&&y<4||!post&&y===2&&(u===-2||u===2)&&v===3||hash(x+u*23+y,v+z,seed)<.085)continue;
              make(u,v,y,post?'pine_log':y===1?'cobble':'pine_planks');
            }
          }
        }
        for(let u=-4;u<=4;u++)for(let v=-3;v<=4;v++){
          const roof=8-Math.abs(u);
          if(v>=0&&u>=0&&roll(u+61,v+5)<.52||v===4&&Math.abs(u)<2)continue;
          make(u,v,roof,Math.abs(u)===4?'pine_log':'slate');
          if(v===-2&&Math.abs(u)<3)for(let y=5;y<roof;y++)make(u,v,y,'pine_planks');
        }
        for(let y=1;y<=8;y++)make(2,-2,y,y>6?'basalt':'cobble');
        make(-2,-1,1,'chest');make(-2,1,1,'crafting_table');make(2,2,1,'witchglass_violet');
        for(let v=4;v<=6;v++)make(0,v,Math.min(0,col(x+v*dx,z+v*dz).top-level),'gravel');
        sites.push({kind:'house',x,y:level,z,facing:[dx,dz]});
      }else{
        for(const [u,v,h] of [[-4,-2,4],[-2,3,2],[0,-4,5],[3,-2,3],[4,2,5],[1,4,2]]){
          const base=col(x+u*dz+v*dx,z-u*dx+v*dz).top-level;
          for(let y=1;y<=h;y++)make(u,v,base+y,y===h-1&&h>3?'witchglass_teal':y%2?'basalt':'slate');
          if(h>3)make(u+(u>0?-1:1),v,base+h,'slate');
        }
        make(0,0,0,'basalt');make(0,0,1,'witchglass_violet');make(0,0,2,'slate');
        sites.push({kind:'circle',x,y:level,z,facing:[dx,dz]});
      }
      break;
    }
    // Route the cut to a real generated upper cave, not to a sealed pocket.
    let entranceMade=false;
    for(let n=0;caveSlot&&n<9;n++){
      const x=startX+47+Math.floor(roll(n+31,23)*18),z=startZ+17+Math.floor(roll(n+32,33)*78);
      const surface=col(x,z),base=surface.top+1;
      if(base<29||base>86||!validLand(x,z,2,3))continue;
      let path=null,finish=null;
      for(let turn=0;turn<4&&!path;turn++){
        const [dx,dz]=dirs[(turn+Math.floor(roll(n+3,6)*4))%4];
        // Prefer directing shafts away from the primary building quadrant.
        if(dx===-1&&x-startX<58)continue;
        for(let len=Math.max(12,base-25);len<=76;len++){
          const dest=col(x+len*dx,z+len*dz),floor=dest.caveLow2;
          const depth=base-floor;
          if(depth<8||depth>len||dest.caveTop2<floor+2||wet(dest))continue;
          const ramp=[];let blocked=false;
          for(let i=0;i<=len;i++){
            const px=x+i*dx,pz=z+i*dz,y=base-Math.floor(depth*i/len);
            for(let w=-1;w<=1;w++)if(wet(col(px+w*dz,pz-w*dx))){blocked=true;break;}
            if(blocked)break;
            ramp.push([px,y,pz]);
          }
          if(blocked)continue;
          path={ramp,dx,dz};finish={x:dest.x,y:floor,z:dest.z};break;
        }
      }
      if(!path)continue;
      const {ramp,dx,dz}=path;
      for(let i=0;i<ramp.length;i++){
        const [px,y,pz]=ramp[i];
        for(let w=-1;w<=1;w++){
          const a=px+w*dz,b=pz-w*dx,c=col(a,b);
          if(i<ramp.length-1||w!==0)push(a,y-1,b,i<4?'gravel':'slate');
          // The top few steps are open to sky; underground columns get head clearance.
          const cap=i<5?Math.max(y+3,c.top+13):y+3;
          for(let h=y;h<=cap;h++)push(a,h,b,null);
        }
      }
      const py=base,sideX=dz*2,sideZ=-dx*2;
      for(const sign of [-1,1]){
        const a=x+sign*sideX,b=z+sign*sideZ,top=col(a,b).top;
        for(let y=top+1;y<=Math.max(top+2,py+1);y++)push(a,y,b,y%2?'basalt':'slate');
      }
      const approach=apron(x,base,z,dx,dz);
      hauntPath(ramp,6,8);markDeep(ramp);markFracture(ramp);
      sites.push({kind:'entrance',x,y:base,z,finish,path:ramp,approach});
      entranceMade=true;break;
    }
    // High mountain biomes can sit hundreds of voxels above the existing cave
    // level. A compact switchback stair descends to it without a vertical drop.
    if(caveSlot&&!entranceMade){
      outer:for(let z=startZ+24;z<startZ+91;z+=5)for(let x=startX+45;x<startX+91;x+=3){
        const cave=col(x,z),floor=cave.caveLow2;
        if(cave.caveTop2<floor+2||wet(cave)||!validLand(x,z,6,19))continue;
        const ring=[];
        for(let u=-5;u<5;u++)ring.push([x+u,z-5]);
        for(let v=-5;v<5;v++)ring.push([x+5,z+v]);
        for(let u=5;u>-5;u--)ring.push([x+u,z+5]);
        for(let v=5;v>-5;v--)ring.push([x-5,z+v]);
        if(ring.some(([a,b])=>wet(col(a,b))))continue;
        const [sx,sz]=ring[0],top=col(sx,sz).top+1;
        if(top-floor<16||top>486)continue;
        const stairs=[],walls=new Map(),doorway=[];
        const placeFloor=(a,y,b)=>walls.set(a+','+(y-1)+','+b,[a,y-1,b,'slate']);
        const carve=(points,open=0)=>{
          for(let i=0;i<points.length;i++){
            const [a,y,b]=points[i],h=i<open?Math.max(y+3,col(a,b).top+11):y+3;
            for(let p=y;p<=h;p++)push(a,p,b,null);
          }
        };
        for(let i=0;i<=top-floor;i++){
          const [a,b]=ring[i%ring.length];stairs.push([a,top-i,b]);
        }
        let [ex,,ez]=stairs.at(-1);
        const lastCells=new Set(stairs.slice(-6).map(([a,,b])=>id(a,b)));
        // Step toward the interior immediately instead of cutting beneath
        // the preceding stair tread at the bottom of the ring.
        while(ex!==x||ez!==z){
          const ax=ex+Math.sign(x-ex),az=ez+Math.sign(z-ez);
          const preferZ=Math.abs(ez-z)===5&&Math.abs(ex-x)<5;
          if(ez!==z&&!lastCells.has(id(ex,az))&&(preferZ||ex===x||lastCells.has(id(ax,ez))))ez=az;
          else if(ex!==x)ex=ax;
          else ez=az;
          doorway.push([ex,floor,ez]);
        }
        for(const [a,y,b] of [...stairs,...doorway])placeFloor(a,y,b);
        for(const [a,y,b,type] of walls.values())push(a,y,b,type);
        carve(stairs,3);carve(doorway);
        for(const px of [sx-1,sx+1])for(let y=col(px,sz-1).top+1;y<=Math.max(col(px,sz-1).top+2,top+1);y++)push(px,y,sz-1,'basalt');
        const approach=apron(sx,top,sz,1,0);
        hauntPath(stairs,9,11);markDeep([...stairs,...doorway]);markFracture(stairs);
        sites.push({kind:'entrance',x:sx,y:top,z:sz,finish:{x,y:floor,z},path:[...stairs,...doorway],approach,spiral:true});
        break outer;
      }
    }
    let deepBranches=null;
    const branches=()=>{
      if(!deepBranches){
        deepBranches=new Map();
        for(const site of sites)if(site.kind==='entrance')
          for(const f of beyondCaveEntrance(site,seed,col,hash,LIMINAL_LIGHTS)){
            const k=id(Math.floor(f.x/16),Math.floor(f.z/16));
            if(!deepBranches.has(k))deepBranches.set(k,[]);
            deepBranches.get(k).push(f);
          }
      }
      return deepBranches;
    };
    const entry={chunks,sites,phenomena,branches};cache.set(key,entry);
    if(cache.size>100)cache.delete(cache.keys().next().value);
    return entry;
  }
  function chunk(cx,cz,profile){
    if(profile==='legacy'||profile?.flat)return [];
    const gx=Math.floor(cx*16/CELL),gz=Math.floor(cz*16/CELL),out=[...halls.chunk(cx,cz,profile)],cache=cacheFor(profile);
    for(let x=gx-1;x<=gx+1;x++)for(let z=gz-1;z<=gz+1;z++){
      // All encoded placements stay within a cell or its immediate neighbor.
      const bin=plan(x,z,profile,cache).chunks.get(id(cx,cz));if(bin)out.push(...bin.values());
    }
    return out;
  }
  function lights(cx,cz,profile){
    const plans=cacheFor(profile);
    let cached=lightCaches.get(plans);if(!cached){cached=new Map();lightCaches.set(plans,cached);}
    const k=id(cx,cz);
    if(!cached.has(k)){
      const cells=new Map();for(const t of chunk(cx,cz,profile))cells.set([t.x,t.y,t.z].join(','),t);
      cached.set(k,[...cells.values()].filter(t=>liminalLight(t.type)));
      if(cached.size>1024)cached.delete(cached.keys().next().value);
    }
    return cached.get(k);
  }
  function deepCell(gx,gz,profile,plans){
    let cached=deepCaches.get(plans);
    if(!cached){cached=new Map();deepCaches.set(plans,cached);}
    const k=id(gx,gz);
    if(!cached.has(k)){
      const columns=new Map(),col=(x,z)=>{
        const c=id(x,z);if(!columns.has(c))columns.set(c,terrainColumn(x,z,'survival',profile));return columns.get(c);
      };
      cached.set(k,surveyCaveCell(gx,gz,seedHash(profile?.seed)||617,col,hash,LIMINAL_LIGHTS));
      if(cached.size>768)cached.delete(cached.keys().next().value);
    }
    return cached.get(k);
  }
  function signs(cx,cz,profile){
    if(profile==='legacy'||profile?.flat)return [];
    const plans=cacheFor(profile);
    let cached=phenomenonCaches.get(plans);
    if(!cached){cached=new Map();phenomenonCaches.set(plans,cached);}
    const k=id(cx,cz);
    if(!cached.has(k)){
      const gx=Math.floor(cx*16/CELL),gz=Math.floor(cz*16/CELL),at=new Map(),priority=[];
      const add=f=>at.set([f.x,f.y,f.z].join(','),f);
      for(let x=gx-1;x<=gx+1;x++)for(let z=gz-1;z<=gz+1;z++){
        const entry=plan(x,z,profile,plans);
        for(const f of entry.phenomena.get(k)??[])priority.push(f);
        for(const f of entry.branches().get(k)??[])priority.push(f);
      }
      for(let x=Math.floor(cx*16/DEEP_CELL);x<=Math.floor((cx*16+15)/DEEP_CELL);x++)
        for(let z=Math.floor(cz*16/DEEP_CELL);z<=Math.floor((cz*16+15)/DEEP_CELL);z++)
          for(const f of deepCell(x,z,profile,plans)){
            if(Math.floor(f.x/16)!==cx||Math.floor(f.z/16)!==cz)continue;
            if(!priority.some(p=>(p.x-f.x)**2+(p.y-f.y)**2+(p.z-f.z)**2<25))add(f);
          }
      for(const f of priority)add(f);
      cached.set(k,[...at.values()]);if(cached.size>1024)cached.delete(cached.keys().next().value);
    }
    return cached.get(k);
  }
  function ores(cx,cz,profile){
    if(profile==='legacy'||profile?.flat)return [];
    const plans=cacheFor(profile),cell=id(cx,cz);
    let cached=oreCaches.get(plans);
    if(!cached){cached=new Map();oreCaches.set(plans,cached);}
    if(cached.has(cell))return cached.get(cell);
    const found=new Map(),targetChunks=new Map();
    const read=(x,y,z)=>{
      const cx=Math.floor(x/16),cz=Math.floor(z/16),k=id(cx,cz),coord=[x,y,z].join(',');
      if(!targetChunks.has(k))targetChunks.set(k,new Map(chunk(cx,cz,profile).map(e=>[[e.x,e.y,e.z].join(','),e.type])));
      const over=targetChunks.get(k);
      return over.has(coord)?over.get(coord):columnType(terrainColumn(x,z,'survival',profile),y,'survival');
    };
    for(const [sx,sz] of [[cx,cz],...dirs.map(([a,b])=>[cx+a,cz+b])]){
      for(const s of signs(sx,sz,profile)){
        if(s.kind!=='fracture'||read(s.x,s.y,s.z))continue;
        const offset=Math.floor(s.phase*4/Math.PI/2);
        const candidates=Array.from({length:4},(_,i)=>{
          const [dx,dz]=dirs[(i+offset)%4];return [dx,0,dz];
        });
        candidates.push([0,-2,0]); // set into the tread if the chamber is wider than the passage.
        for(const [dx,dy,dz] of candidates){
          const x=s.x+dx,y=s.y+dy,z=s.z+dz;
          const rock=read(x,y,z);
          if(!rock||!(/stone|granite|slate|shale|basalt|limestone|terra_cotta|_ore|cobble/.test(rock)))continue;
          if(Math.floor(x/16)===cx&&Math.floor(z/16)===cz){
            const pos=[x+.5-dx*.57,y+.5-Math.sign(dy)*.57,z+.5-dz*.57];
            found.set([x,y,z].join(','),{x,y,z,phase:s.phase,pos,kind:'fracture',type:FRACTURE_ORE,deep:s.deep});
          }
          break;
        }
      }
    }
    const list=[...found.values()];
    cached.set(cell,list);if(cached.size>768)cached.delete(cached.keys().next().value);
    return list;
  }
  return {chunk,lights,signs,ores,hallSite:halls.site,sites:(gx,gz,profile)=>plan(gx,gz,profile,cacheFor(profile)).sites};
}

export function drawWitchglass(name,g,glow=false){
  if(!liminalLight(name))return false;
  const {ink,edge,rune,spark}=CAVE_LIGHT_COLORS[name];
  const pixel=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  if(!glow){
    pixel(ink,0,0,16,16);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(hash(x,y,65)<.25)pixel(edge,x,y);
  }
  for(const [x,y,w,h] of [[1,11,3,1],[3,8,2,4],[4,7,4,1],[7,4,2,4],[8,3,3,1],[10,1,1,3],[9,9,3,2],[11,11,2,1],[12,12,3,2]]){
    pixel(rune,x,y,w,h);
    pixel(spark,x,y,1,1);
  }
  return true;
}
