import {MAX_VEHICLE_BLOCKS} from './vehicle-layout.js?v=overworld1024';

export const RIG_SELECTOR='rig_selector';
// World/save precision guard, not a Frame or Core-radius capture rule.
export const RIG_LOCAL_LIMIT=70;
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger);
export const rigOffset=(origin,p)=>p.map((n,i)=>n-origin[i]);
export const rigWithinSave=(origin,p)=>point(p)&&rigOffset(origin,p).every(n=>Math.abs(n)<=RIG_LOCAL_LIMIT);
export const selectionBox=(a,b)=>[a.map((n,i)=>Math.min(n,b[i])),a.map((n,i)=>Math.max(n,b[i]))];
export function selectionPlan(origin,raw,valid){
  if(!Array.isArray(raw)||raw.length!==2||!Array.isArray(raw[1]))return null;
  const [mode,points]=raw;
  if(mode==='box'?points.length!==2:mode!=='pick'||!points.length||points.length>MAX_VEHICLE_BLOCKS)return null;
  if(Array.from(points).some(p=>!rigWithinSave(origin,p)||!valid(...p)))return null;
  if(mode==='box'){
    const [a,b]=selectionBox(...points);
    return {box:[a,b],has:(x,y,z)=>[x,y,z].every((n,i)=>n>=a[i]&&n<=b[i])};
  }
  const unique=new Set(points.map(p=>p.join(',')));
  return {box:null,points,has:(x,y,z)=>unique.has([x,y,z].join(','))};
}

export function wireBoxes(boxes){
  const line=[];
  for(const [a,b] of boxes)for(let axis=0;axis<3;axis++)for(let mask=0;mask<4;mask++){
    const p=a.slice(),q=a.slice();
    for(let k=1;k<=2;k++){const i=(axis+k)%3;p[i]=q[i]=(mask&(1<<(k-1)))?b[i]:a[i];}
    q[axis]=b[axis];line.push(...p,...q);
  }
  return new Float32Array(line);
}
// Emit the creases of a union of unit cubes, not the 12 edges of each cube.
export function selectionEdges(cells){
  const runs=new Map();
  const key=(a,b)=>a+','+b;
  for(const p of cells){
    for(let axis=0;axis<3;axis++){
      const u=(axis+1)%3,w=(axis+2)%3,along=p[axis];
      let grid=runs.get(axis);if(!grid)runs.set(axis,grid=new Map());
      for(let mask=0;mask<4;mask++){
        const a=p[u]+(mask&1),b=p[w]+(mask>>1),k=key(a,b);
        let line=grid.get(k);if(!line)grid.set(k,line={a,b,units:new Map()});
        line.units.set(along,(line.units.get(along)??0)|(1<<mask));
      }
    }
  }
  const result=[];
  for(const [axis,grid] of runs){
    const u=(axis+1)%3,w=(axis+2)%3;
    for(const {a,b,units} of grid.values()){
      const positions=[];
      for(const [i,mask] of units){
        // Four filled quadrants make an interior edge. Two adjacent
        // quadrants make a coplanar seam. Keep corners/re-entrant edges.
        if(mask!==15&&mask!==3&&mask!==5&&mask!==10&&mask!==12)positions.push(i);
      }
      positions.sort((a,b)=>a-b);
      for(let i=0;i<positions.length;){
        const start=positions[i++];let end=start+1;
        while(positions[i]===end){i++;end++;}
        const p=[],q=[];
        p[u]=q[u]=a;p[w]=q[w]=b;p[axis]=start;q[axis]=end;
        result.push(...p,...q);
      }
    }
  }
  return new Float32Array(result);
}
// Exposed unit faces only. Merge adjacent cells into strips without
// bridging holes; a rectangular hull needs just a few flat strips.
export function selectionSurface(cells){
  const key=p=>p.join(',');
  const filled=new Map(cells.map(p=>[key(p),p])),rows=[];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    const u=(axis+1)%3,w=(axis+2)%3,planes=new Map();
    for(const p of filled.values()){
      const neighbor=p.slice();neighbor[axis]+=sign;
      if(filled.has(key(neighbor)))continue;
      const d=p[axis]+Number(sign>0),row=p[w],k=d+','+row;
      let line=planes.get(k);if(!line)planes.set(k,line={d,row,units:[]});
      line.units.push(p[u]);
    }
    for(const {d,row,units} of planes.values()){
      units.sort((a,b)=>a-b);
      for(let i=0;i<units.length;){
        const start=units[i++];let end=start+1;
        while(units[i]===end){i++;end++;}
        for(const mask of [0,1,3,0,3,2]){
          const p=[];p[axis]=d;p[u]=(mask&1)?end:start;p[w]=row+(mask>>1);rows.push(...p);
        }
      }
    }
  }
  return new Float32Array(rows);
}
export function airshipPreset(size){
  const spec={128:[8,8,2],512:[8,16,4],1024:[16,16,4],2048:[16,16,8],4096:[16,32,8]}[size];
  if(!spec)return null;
  const [w,l,h]=spec,rows=[],perSide={128:2,512:4,1024:6,2048:8,4096:12}[size];
  const rotorRows=new Set(Array.from({length:perSide},(_,i)=>Math.round(-l/2+1+(l-2)*i/(perSide-1))));
  for(let y=1-h;y<=0;y++)for(let z=-l/2;z<l/2;z++)for(let x=-w/2;x<w/2;x++){
    let id=y===0?'oak_planks':'stone';
    if(y===0){
      if(x===0&&z===0)id='rig_core_mk3';
      else if(x===0&&z===-2)id='rig_helm';
      else if(Math.abs(x)===w/2-1&&rotorRows.has(z))id='rig_rotor';
    }
    rows.push([x,y,z,id]);
  }
  return {rows,corners:[[-w/2,1-h,-l/2],[w/2-1,0,l/2-1]]};
}

export function packSelection(origin,data){
  if(data?.[0]!=='pick')return data;
  let packed='';
  for(const p of data[1]){
    if(!rigWithinSave(origin,p))return null;
    for(const n of rigOffset(origin,p))packed+=String.fromCharCode(n+RIG_LOCAL_LIMIT);
  }
  return ['packed',btoa(packed)];
}
export function unpackSelection(origin,data){
  if(data?.[0]!=='packed')return data;
  const code=data[1];
  if(typeof code!=='string'||code.length<4||code.length>MAX_VEHICLE_BLOCKS*4||code.length%4||!/^[A-Za-z0-9+/]+$/.test(code))return null;
  const packed=atob(code),points=[];
  if(packed.length%3)return null;
  for(let i=0;i<packed.length;i+=3)points.push(origin.map((n,j)=>n+packed.charCodeAt(i+j)-RIG_LOCAL_LIMIT));
  return ['pick',points];
}
