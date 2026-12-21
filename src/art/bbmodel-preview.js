// Small, local-only Blockbench cuboid adapter. Not a gameplay model loader.
const MAX_TEXT=4*1024*1024,MAX_CUBES=512,MAX_TEXTURES=8;
const tri=[0,1,2,0,2,3];
const faces={
 north:[[1,1,0],[0,1,0],[0,0,0],[1,0,0]],
 south:[[0,1,1],[1,1,1],[1,0,1],[0,0,1]],
 west:[[0,1,0],[0,1,1],[0,0,1],[0,0,0]],
 east:[[1,1,1],[1,1,0],[1,0,0],[1,0,1]],
 up:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],
 down:[[0,0,1],[1,0,1],[1,0,0],[0,0,0]]
};
const shade=[.88,.68,.74,.80,1,.59],p3=(a,def=null)=>Array.isArray(a)&&a.length===3&&a.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=4096)?a:def;
const rotate=(point,pivot,angle)=>{
 let [x,y,z]=point.map((value,i)=>value-pivot[i]);
 let c=Math.cos(angle[0]),s=Math.sin(angle[0]);[y,z]=[c*y-s*z,s*y+c*z];
 c=Math.cos(angle[1]);s=Math.sin(angle[1]);[x,z]=[c*x+s*z,-s*x+c*z];
 c=Math.cos(angle[2]);s=Math.sin(angle[2]);[x,y]=[c*x-s*y,s*x+c*y];
 return [x+pivot[0],y+pivot[1],z+pivot[2]];
};
function transform(o){
 const pivot=p3(o.origin,[0,0,0]),angle=p3(o.rotation,[0,0,0]).map(v=>v*Math.PI/180);
 return angle.some(a=>a!==0)?v=>rotate(v,pivot,angle):v=>v;
}
function textureEntry(t,project){
 const src=typeof t.source==='string'&&/^data:image\/png;base64,[a-z0-9+/]+={0,2}$/i.test(t.source)?t.source:null;
 const dim=(n,f)=>Number.isSafeInteger(n)&&n>0&&n<=1024?n:f;
 return {src,width:dim(t.uv_width,dim(project.resolution?.width,dim(t.width,16))),height:dim(t.uv_height,dim(project.resolution?.height,dim(t.height,16))),uuid:typeof t.uuid==='string'?t.uuid:'',emissive:t.emissive,renderMode:t.render_mode};
}
export function readPreviewModel(text,rig=false,allowMesh=false,materialShade=null){
 if(typeof text!=='string'||text.length>MAX_TEXT)throw Error('Use a .bbmodel under 4 MB.');
 let o;try{o=JSON.parse(text);}catch{throw Error('File is not valid .bbmodel JSON.');}
 if(!o||!Array.isArray(o.elements)||!o.elements.length||o.elements.length>MAX_CUBES)throw Error('Expected 1–512 cuboid elements.');
 if(o.elements.some(e=>!e||e.type&&e.type!=='cube'&&!(allowMesh&&e.type==='mesh')))throw Error(allowMesh?'Use cubes or meshes in the Sky Whale model.':'Only cuboids are supported. Meshes and other element types are not imported.');
 const textures=Array.isArray(o.textures)?o.textures:[],groups=Array.isArray(o.groups)?o.groups:[];
 if(textures.length>MAX_TEXTURES)throw Error('Use at most eight PNG textures.');
 if(groups.length>2000||textures.some(t=>!t||typeof t!=='object'))throw Error('Invalid model metadata.');
 const tex=textures.map(t=>textureEntry(t,o));
 const parents=new Map(),byGroup=new Map(groups.filter(g=>g&&typeof g.uuid==='string').map(g=>[g.uuid,g]));
 const byCube=new Set(o.elements.map(e=>e.uuid));
 const bones=[],boneForCube=new Map(),boneBatches=new Map(),lodBoneBatches=new Map();
 let visits=0;
 function tree(nodes,chain=[],depth=0,parent=-1){
   if(!Array.isArray(nodes))return;
   if(depth>32)throw Error('Too many nested groups.');
   for(const n of nodes){
     if(++visits>4000)throw Error('Too many outliner entries.');
     if(typeof n==='string'&&byCube.has(n)){parents.set(n,chain);if(rig)boneForCube.set(n,parent);continue;}
     const ref=typeof n==='string'?byGroup.get(n):n;
     if(!ref||typeof ref!=='object')continue;
     const g=byGroup.get(ref.uuid)??ref;
     if(rig&&(g.visibility===false||g.export===false)){markHidden(ref.children??g.children);continue;}
     let index=parent;
     if(rig){
       if(bones.length>=23)throw Error('Use at most 23 bone groups per mob.');
       index=bones.length;bones.push({id:g.uuid??'',parent,pivot:p3(g.origin,[0,0,0]).map(v=>v/16),rot:p3(g.rotation,[0,0,0])});
     }
     tree(ref.children??g.children,[transform(g),...chain],depth+1,index);
   }
 }
 function markHidden(nodes,depth=0){
   if(!Array.isArray(nodes))return;
   if(depth>32)throw Error('Too many nested groups.');
   for(const n of nodes){
     if(++visits>4000)throw Error('Too many outliner entries.');
     if(typeof n==='string'&&byCube.has(n))boneForCube.set(n,-2);
     else{const g=typeof n==='string'?byGroup.get(n):n;markHidden(g?.children??byGroup.get(g?.uuid)?.children,depth+1);}
   }
 }
 tree(o.outliner);
 const batches=new Map(),cubeFaces=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 let triangles=0;
 for(const e of o.elements){
   if(e.visibility===false||rig&&(e.export===false||boneForCube.get(e.uuid)===-2))continue;
   if(e.type==='mesh'){
     const vertices=Object.entries(e.vertices??{}),faces=Object.values(e.faces??{});
     if(!vertices.length||vertices.length>4096||faces.length>2400||!Array.isArray(e.origin)||!p3(e.origin))
       throw Error('Invalid mesh or too many vertices.');
     const atlas=new Map(),local=transform(e),chain=parents.get(e.uuid)??[];
     for(const [key,vertex] of vertices){
       if(!p3(vertex))throw Error('Invalid mesh vertex.');
       let p=local(vertex.map((n,i)=>n+e.origin[i]));
       for(const next of chain)p=next(p);
       atlas.set(key,p.map(n=>n/16));
     }
     for(const face of faces){
       if(face?.texture===null||face?.enabled===false)continue;
       const ids=face?.vertices;
       if(!Array.isArray(ids)||![3,4].includes(ids.length)||new Set(ids).size!==ids.length||ids.some(k=>!atlas.has(k)))
         throw Error('Use triangular or quad mesh faces.');
       const f=face.texture, id=typeof f==='string'?(/^[0-7]$/.test(f)?Number(f):tex.findIndex(t=>t.uuid===f)):f;
       const t=tex[id],batchId=t?.src?id:-1;
       if(!batches.has(batchId))batches.set(batchId,[]);
       const stream=batches.get(batchId);
       const order=ids.length===3?[0,1,2]:tri;
       for(const index of order){
         const k=ids[index],pos=atlas.get(k),uv=Object.hasOwn(face.uv??{},k)?face.uv[k]:null;
         if(t?.src&&(!Array.isArray(uv)||uv.length!==2||!uv.every(Number.isFinite)))throw Error('Mesh face has an invalid UV.');
         pos.forEach((v,i)=>{min[i]=Math.min(min[i],v);max[i]=Math.max(max[i],v);});
         stream.push(...pos,t?.src?Math.max(0,Math.min(1,uv[0]/t.width)):0,t?.src?Math.max(0,Math.min(1,uv[1]/t.height)):0,materialShade?materialShade(1,e,face,t):1);
       }
       if(!boneBatches.has(batchId))boneBatches.set(batchId,[]);
       boneBatches.get(batchId).push(...Array(order.length).fill((boneForCube.get(e.uuid)??-1)+1));
       triangles+=order.length/3;
       if(triangles>2400)throw Error('Simplify the mesh to at most 2,400 triangles.');
     }
     continue;
   }
   const a=p3(e.from),b=p3(e.to);
   if(!a||!b)throw Error('A cube has invalid bounds.');
   const grow=typeof e.inflate==='number'&&Number.isFinite(e.inflate)?Math.max(-64,Math.min(e.inflate,64)):0;
   const low=a.map((v,i)=>Math.min(v,b[i])-grow),high=a.map((v,i)=>Math.max(v,b[i])+grow);
   if(low.some((v,i)=>v>=high[i]))continue;
   const local=transform(e),chain=parents.get(e.uuid)??[];
   Object.entries(faces).forEach(([name,quad],fi)=>{
      const f=e.faces?.[name];
      if(f?.texture===null||f?.enabled===false||e.faces&&!f) return;
      const id=typeof f?.texture==='string'?(/^[0-7]$/.test(f.texture)?Number(f.texture):tex.findIndex(t=>t.uuid===f.texture)):f?.texture;
      const t=tex[id],uv=Array.isArray(f?.uv)&&f.uv.length===4&&f.uv.every(v=>typeof v==='number'&&Number.isFinite(v))?f.uv:null;
      const batchId=t?.src&&uv?id:-1;
      if(!batches.has(batchId))batches.set(batchId,[]);
      const stream=batches.get(batchId),start=stream.length,[u,v,U,V]=(uv&&t?uv.map((n,i)=>Math.max(0,Math.min(1,n/(i%2?t.height:t.width)))):[0,0,1,1]);
      const weight=materialShade?materialShade(shade[fi],e,f,t):shade[fi];
      const corners=[[u,v],[U,v],[U,V],[u,V]],spin=((Math.round((Number(f?.rotation)||0)/90)%4)+4)%4;
      for(const k of tri){
        let pos=local(quad[k].map((n,i)=>n?high[i]:low[i]));
        for(const next of chain)pos=next(pos);
        pos=pos.map(v=>v/16);
        pos.forEach((v,i)=>{min[i]=Math.min(min[i],v);max[i]=Math.max(max[i],v);});
        stream.push(...pos,...corners[(k+spin)%4],weight);
      }
      if(rig){if(!boneBatches.has(batchId))boneBatches.set(batchId,[]);boneBatches.get(batchId).push(...Array(6).fill((boneForCube.get(e.uuid)??-1)+1));}
      cubeFaces.push([batchId,start,6,Math.hypot(...high.map((n,i)=>(n-low[i])/16))]);
      triangles+=2;
   });
 }
 if(!triangles)throw Error('No visible model faces.');
 const center=min.map((v,i)=>(v+max[i])/2),radius=Math.max(.15,Math.hypot(...max.map((v,i)=>v-center[i])));
 let lodBatches=new Map();
 const largest=Math.max(...max.map((n,i)=>n-min[i]));
 for(const [id,start,count,extent] of cubeFaces){
   if(allowMesh||extent<largest*.16&&batches.get(id)[start+5]<2)continue; // The whale's thin fins need their full silhouettes.
   if(!lodBatches.has(id))lodBatches.set(id,[]);
   lodBatches.get(id).push(...batches.get(id).slice(start,start+count*6));
   if(rig){if(!lodBoneBatches.has(id))lodBoneBatches.set(id,[]);lodBoneBatches.get(id).push(...boneBatches.get(id).slice(start/6,start/6+count));}
 }
 if(!lodBatches.size)lodBatches=batches;
 const warnings=[];
 if(!rig&&o.animations?.length)warnings.push('Imported model shown in bind pose; its animation tracks are not loaded.');
 if(tex.some(t=>!t.src))warnings.push('External textures are not fetched. Embed PNG textures in Blockbench to preview them.');
 return {name:String(o.name??o.model_identifier??'Imported cuboids').slice(0,90),pixelGrid:o.wildgrid_pixel_grid===1,textures:tex,triangles,center,radius,min,max,warnings,batches,lodBatches,...(rig?{bones,boneBatches,lodBoneBatches:lodBatches===batches?boneBatches:lodBoneBatches,animations:o.animations}:null)};
}
export async function decodePreviewTexture(src){
 if(!src)return null;
 const bytes=Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0));
 if(bytes.length<33||bytes.length>2*1024*1024)throw Error('Embedded PNG is too large or incomplete.');
 const v=new DataView(bytes.buffer);
 if(v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a||v.getUint32(12)!==0x49484452||![v.getUint32(16),v.getUint32(20)].every(n=>n>0&&n<=1024))throw Error('Embedded image must be a PNG up to 1024 × 1024.');
 return createImageBitmap(new Blob([bytes],{type:'image/png'}));
}
