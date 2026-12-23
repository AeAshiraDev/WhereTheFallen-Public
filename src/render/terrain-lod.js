import {snowZone} from '../world/weather-climate.js?v=weather1-zone2';
import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {mergeVistaClips} from './terrain-lod-clips.js?v=1';
import {waterNormalShader,waterSurfaceShader} from './water-normal.js?v=wateroverhead1-swell1';
import {cloudShader} from './shader-clouds.js?v=layers2';
import {emitVistaTreeSteps} from './terrain-lod-trees.js?v=directional-all1';
import {vistaBuildSteps} from './terrain-lod-builds.js?v=directional-all1';
import {emitVistaRuins} from './terrain-lod-ruins.js?v=directional-all1';
import {chunkFadeShader} from './chunk-fade.js?v=1';
import {cityWearKind,cityWearLodColor} from './city-weathering.js?v=2';
import {encodeFoliageRed,foliageColorGLSL,snowSurfaceGLSL} from './seasonal-foliage.js?v=snowhorizon1';
const IDENTITY_LEAF=new Float32Array([1,1,1,0]);
// The distance field is scenery only. It never creates voxel chunks, lighting,
// liquid updates, actors or collision. Patch levels are aligned in world space.
export const VISTA_OPTIONS=Object.freeze([0,16,32,64,96,128,256,512]);
export function vistaChunks(value,near,mobile){
  if(value==='auto')return mobile?16:32;
  const n=Number(value);return VISTA_OPTIONS.includes(n)&&n>near?n:0;
}
const PATCH=512;
const gap=(x,z,size,px,pz)=>Math.hypot(Math.max(x-px,0,px-x-size),Math.max(z-pz,0,pz-z-size));
export function vistaPlan(cx,cz,near,radius,omitNear=1){
  if(!radius)return [];
  const ox=(cx+.5)*16,oz=(cz+.5)*16,r=radius*16,plan=[],root=radius>128?PATCH:256;
  const inside=(x,z,s,n)=>x<(cx+n+1)*16&&x+s>(cx-n)*16&&z<(cz+n+1)*16&&z+s>(cz-n)*16;
  function visit(x,z,size){
    const d=gap(x,z,size,ox,oz);
    if(d>r+12)return;
    if(size>16&&(inside(x,z,size,near+1)||d<size*2.2)){
      const m=size/2;
      visit(x,z,m);visit(x+m,z,m);visit(x,z+m,m);visit(x+m,z+m,m);
    }else if(omitNear<0||!inside(x,z,size,omitNear)){
      plan.push({x,z,size,d,id:x+','+z+','+size,detail:size===16&&inside(x,z,size,near)});
    }
  }
  for(let z=Math.floor((oz-r-12)/root)*root;z<=oz+r+12;z+=root)
    for(let x=Math.floor((ox-r-12)/root)*root;x<=ox+r+12;x+=root)visit(x,z,root);
  return plan.sort((a,b)=>a.d-b.d);
}

// One height/material sample per rectangular column. Never slope a surface
// between samples: exposed vertical faces are what keep a distant voxel look.
export const vistaPitch=size=>Math.max(1,size/16);
const directions=[[-1,0],[1,0],[0,-1],[0,1]];
// Face codes 8.. encode direction and optional foliage class in existing metadata.
export const vistaSideCode=(side,leaf=0)=>8+side+6*leaf;
const keyAt=(x,z,s)=>Math.floor(x/s)*s+','+Math.floor(z/s)*s+','+s;
function tileTopology(plan,extended){
  const tiles=new Map(plan.map(p=>[p.id,p]));
  const pitchAt=(x,z,fallback)=>{
    for(let size=16;size<=PATCH;size*=2){
      const p=tiles.get(keyAt(x,z,size));if(p)return vistaPitch(size);
    }
    return fallback;
  };
  const prepare=p=>{
    if(p.meshKey)return p;
    const {x,z,size}=p,parts=[];
    for(let i=0;i<size;i+=16)parts.push(pitchAt(x-1,z+i,1),pitchAt(x+size,z+i,1),
      pitchAt(x+i,z-1,1),pitchAt(x+i,z+size,1));
    p.meshKey=p.id+'|'+parts.join('.');
    p.edges=parts;
    p.edgePitch=(x,z)=>pitchAt(x,z,1);return p;
  };
  return {tiles,prepare};
}

export function vistaMesh(patch,...args){
  const steps=vistaMeshSteps(patch,...args);
  let step;do{step=steps.next();}while(!step.done);
  return step.value;
}
export function* vistaMeshSteps(patch,surface,trees,paint=(id,face,biome,fallback)=>fallback){

  const {x,z,size}=patch,step=patch.samplePitch??vistaPitch(size),n=size/step,grid=[],verts=[],waterTops=[];
  const fetched=new Map();
  let low=Infinity,high=-Infinity;
  // Shared sampling coordinates are anchored to the global grid for every
  // level, including negative chunks. Neighbours agree on the lower face.
  const sample=(px,pz,s=step)=>{
    const u=Math.floor(px/s)*s+Math.floor(s*.5),v=Math.floor(pz/s)*s+Math.floor(s*.5);
    const id=u+','+v;
    if(!fetched.has(id))fetched.set(id,surface(u,v));
    return fetched.get(id);
  };
  const cityTint=(c,id,face)=>{
    const color=paint(id,face,c.biome,c.color),kind=cityWearKind(id);
    return c.biome==='abandoned_city'&&kind?(p)=>cityWearLodColor(color,kind,face,x+p[0],p[1],z+p[2]):color;
  };
  const tint=(c,face)=>c.wet ? c.color : cityTint(c,c.id,face);
  function rect(a,b,c,d,col,k=1,leaf=0){
    if(typeof col!=='function'){const r=encodeFoliageRed(col[0]*k,leaf),g=col[1]*k,h=col[2]*k;for(const p of [a,b,c,a,c,d]){verts.push(...p,r,g,h);low=Math.min(low,p[1]);high=Math.max(high,p[1]);}return;}
    const corners=[a,b,c,d],colors=corners.map(col);
    for(const i of [0,1,2,0,2,3]){const p=corners[i],rgb=colors[i];verts.push(...p,encodeFoliageRed(rgb[0]*k,leaf),rgb[1]*k,rgb[2]*k);low=Math.min(low,p[1]);high=Math.max(high,p[1]);}
  }
  function top(a,b,c,d,y,col,land){
    rect([a,y,b],[a,y,d],[c,y,d],[c,y,b],col,1,land?3:0);
  }
  function wall(axis,line,a,b,lo,hi,col,k,shadeCode=0){
    if(hi-lo<.0005||b<=a)return;
    if(axis===0)rect([line,lo,a],[line,hi,a],[line,hi,b],[line,lo,b],col,k,shadeCode);
    else rect([a,lo,line],[a,hi,line],[b,hi,line],[b,lo,line],col,k,shadeCode);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    grid.push(sample(x+i*step,z+j*step));
    if(grid.length%8===0)yield;
  }
  // Merge coplanar equal-material tops, especially the sea (one quad per
  // open-ocean patch). The cells still participate in side-face meshing.
  const done=new Uint8Array(grid.length);
  const same=(a,b)=>a.y===b.y&&a.id===b.id&&a.biome===b.biome&&a.wet===b.wet&&a.weatherZone===b.weatherZone;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,c=grid[k];if(k%16===0)yield;
    if(done[k])continue;
    let w=1,h=1;
    while(i+w<n&&!done[k+w]&&same(c,grid[k+w]))w++;
    rows:for(;j+h<n;h++){
      for(let a=0;a<w;a++){const index=k+h*n+a;if(done[index]||!same(c,grid[index]))break rows;}
    }
    for(let a=0;a<h;a++)done.fill(1,k+a*n,k+a*n+w);
    if(c.wet)waterTops.push(verts.length/6);
    top(i*step,j*step,(i+w)*step,(j+h)*step,c.y,tint(c,'top'),!c.wet&&snowZone(c.weatherZone??c.biome??'plains','winter'));
  }
  function cliff(axis,line,a,b,lower,c,side){
    if(c.y<=lower)return;
    if(c.wet){wall(axis,line,a,b,lower,c.y,c.color,.84);return;}
    if(c.biome==='abandoned_city'&&c.bands){
      // The ground is still a continuous mass. Above it, actual facade
      // materials (rather than roof-material stripes) follow generated runs.
      const base=Math.min(c.y,c.baseY??c.y),draw=(lo,hi,id)=>wall(axis,line,a,b,Math.max(lower,lo),Math.min(c.y,hi),cityTint(c,id,'side'),1,8+side);
      if(lower<base)draw(lower,base,c.baseId??c.id);
      let y=base;
      for(const [lo,hi,id] of c.bands){
        if(lo>y)draw(y,lo,c.wallId??c.baseId??id); // keep the height proxy closed; avoid sky holes
        draw(lo,hi,id);y=Math.max(y,hi);
      }
      if(y<c.y)draw(y,c.y,c.wallId??c.id);
      return;
    }
    const topBase=c.y-1,deepEnd=c.y-4,code=vistaSideCode(side);
    wall(axis,line,a,b,Math.max(lower,topBase),c.y,tint(c,'side'),1,code);
    const under=c.sub??c.id,rock=c.stone??under;
    wall(axis,line,a,b,Math.max(lower,deepEnd),topBase,paint(under,'side',c.biome,c.color),.92,code);
    wall(axis,line,a,b,lower,deepEnd,paint(rock,'side',c.biome,c.color),.87,code);
    // When only the top half block is visible, the two deeper wall segments
    // are automatically empty (wall() checks their height).
  }
  let seamSamples=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const c=grid[j*n+i];if((j*n+i)%6===0)yield;
    for(const [side,[dx,dz]] of directions.entries()){
      const ii=i+dx,jj=j+dz,axis=dx?0:1;
      const boundary=ii<0||jj<0||ii>=n||jj>=n;
      let line=(axis===0?i+(dx>0):j+(dz>0))*step;
      const a=(axis===0?j:i)*step;
      if(!boundary){cliff(axis,line,a,a+step,grid[jj*n+ii].y,c,side);continue;}
      // Compare against the actual coarser/finer cell's column, not a shared
      // sloped skirt. Split at finer cell boundaries, so the seam is closed.
      const px=axis===0?x+line+(dx<0?-1:0):x+a;
      const pz=axis===1?z+line+(dz<0?-1:0):z+a;
      const pitchAt=(offset)=>patch.edgePitch?.(px+(axis===1?offset:0),pz+(axis===0?offset:0))??step;
      const otherStep=pitchAt(0);
      // Tiny inset only beside full-res terrain to avoid coplanar walls.
      if(otherStep===1&&size===16)line+=(dx<0||dz<0?.001:-.001);
      for(let offset=0;offset<step;){
        if(++seamSamples%8===0)yield;
        const pitch=pitchAt(offset),width=patch.samplePitch?step-offset:Math.min(step-offset,pitch,16-(a+offset)%16);
        const other=sample(px+(axis===1?offset:0),pz+(axis===0?offset:0),pitch);
        const seam=pitch===step||patch.samplePitch?0:Math.min(22,Math.max(step,pitch)*.70);
        cliff(axis,line,a+offset,a+offset+width,Math.min(other.y,c.y-seam),c,side);
        offset+=width;
      }
    }
  }
  const groundVertices=verts.length/6;
  yield* emitVistaTreeSteps(patch,trees,paint,rect);
  const foliageVertices=verts.length/6-groundVertices;
  yield* emitVistaRuins(patch,paint,rect);
  yield;
  return {data:new Float32Array(verts),waterTops,minY:low,maxY:high,foliageVertices,landmarkVertices:verts.length/6-groundVertices-foliageVertices};
}

function frustum(projection,view){
  // Projection * view. Extract homogeneous planes; AABB tests are conservative.
  const m=new Float64Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=projection[k*4+r]*view[c*4+k];
  return [0,1,2].flatMap(i=>[-1,1].map(s=>[m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]]));
}
// Quantize patch-local positions to 1/64 block and store baked RGB as bytes.
// A 512-block patch and the world build height both fit without clipping.
function packVistaRecord(data,src,q,b,dst){
  const i=dst*5,j=dst*10,leaf=Math.floor(Math.max(0,-data[src+3])*.5);
  for(let k=0;k<3;k++){
    q[i+k]=Math.max(0,Math.min(65535,Math.round(data[src+k]*64)));
    const color=k===0&&leaf?-data[src+3]-2*leaf:data[src+3+k];b[j+6+k]=Math.round(Math.min(1,Math.max(0,color))*255);
  }
  if(leaf)b[j+9]=leaf+1;
}
export function packedVista(data,waterTops=[]){
  const out=new ArrayBuffer(data.length/6*10),q=new Uint16Array(out),b=new Uint8Array(out);
  for(let src=0,dst=0;src<data.length;src+=6,dst++)packVistaRecord(data,src,q,b,dst);
  for(const first of waterTops)for(let i=first;i<first+6;i++)b[i*10+9]=1;
  return b;
}
export function indexedVista(data,waterTops=[]){
  const quads=data.length/36;
  // Keep the general path for non-quads or patches larger than uint16.
  if(!Number.isInteger(quads)||quads<32||quads>16384)return null;
  for(const first of waterTops)if(first%6||first<0||first>=quads*6)return null;
  for(let i=0;i<data.length;i+=36)for(let k=0;k<6;k++){
    if(data[i+k]!==data[i+18+k]||data[i+12+k]!==data[i+24+k])return null;
  }
  const out=new ArrayBuffer(quads*40),q=new Uint16Array(out),b=new Uint8Array(out);
  for(let i=0,dst=0;i<data.length;i+=36,dst+=4){
    packVistaRecord(data,i,q,b,dst);packVistaRecord(data,i+6,q,b,dst+1);
    packVistaRecord(data,i+12,q,b,dst+2);packVistaRecord(data,i+30,q,b,dst+3);
  }
  for(const first of waterTops)for(let i=first/6*4,end=i+4;i<end;i++)b[i*10+9]=1;
  return b;
}
export function vistaQuadIndices(quads){
  if(!Number.isInteger(quads)||quads<1||quads>16384)throw new RangeError("vista index capacity");
  const out=new Uint16Array(quads*6);
  for(let k=0,i=0;k<quads;k++,i+=6){const v=k*4;out[i]=v;out[i+1]=v+1;out[i+2]=v+2;out[i+3]=v;out[i+4]=v+2;out[i+5]=v+3;}
  return out;
}
// Serialized jobs reconstruct exactly the same horizontal seam samples.
export function vistaRequestPatch({x,z,size,edges,samplePitch,cover,landmarkPitch},rows=[],skyRuins=null){
  const edits=rows.length?new Map(rows.map(([x,y,z,id])=>[x+','+y+','+z,id])):null;
  const editColumns=new Map();
  if(skyRuins)for(const [x,y,z] of rows){
    const key=x+','+z;let c=editColumns.get(key);if(!c)editColumns.set(key,c=[]);c.push(y);
  }
  return {x,z,size,samplePitch,cover,landmarkPitch,skyRuins,editColumns,treeEdit:edits?(x,y,z)=>edits.get(x+','+y+','+z):null,
    edgePitch:edges?(px,pz)=>{
      if(px<x||px>=x+size){const i=Math.floor((pz-z)/16)*4+(px<x?0:1);return edges[i]??1;}
      const i=Math.floor((px-x)/16)*4+(pz<z?2:3);return edges[i]??1;
    }:null};
}
// Same outdoor light coefficients as the detailed voxel shader, without
// sampling a shadow map or adding any work per LOD pixel.
const VISTA_SUN_GAIN=[.48*1.06+.69,.55*1.06+.56,.66*1.06+.39];
export function vistaGroundMood(out,mood,lighting,direct){
  const gain=lighting?Math.max(0,Math.min(1,direct)):0;
  for(let i=0;i<3;i++)out[i]=mood[i]*(1+(VISTA_SUN_GAIN[i]-1)*gain);
  return out;
}
// Apply the detailed terrain's ambient and diffuse formula once per face per frame.
export function vistaDirectionalLights(out,sun,direct){
 const shades=[.74,.82,.78,.88,.58,1],dots=[-sun[0],sun[0],-sun[2],sun[2],-sun[1],sun[1]],ambient=[.54,.61,.72],diffuse=[.64,.52,.36];
 const gain=Math.max(0,Math.min(1,direct));
 for(let face=0;face<6;face++)for(let i=0;i<3;i++)out[face*3+i]=shades[face]*(1-gain)+(ambient[i]*(.56+.44*shades[face])+diffuse[i]*Math.max(0,dots[face]))*gain;
 return out;
}
export function makeTerrainVista(gl,link,onFree,cloudField,workerConfig,{cacheBytes=48*1024*1024,coverBytes=12*1024*1024,fastLOD=new URLSearchParams(globalThis.location?.search??'').get('lodFast')==='1',indexedLOD=new URLSearchParams(globalThis.location?.search??"").get("lodmesh")!=="legacy"}={}){
  const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  const vertex=
    'attribute vec3 aPos,aVistaColor;attribute float aVistaWater;uniform mat4 uProjection,uView;uniform vec2 uTile;uniform vec3 uVistaFaceLight[6];varying float vVistaWater;varying vec3 vVistaFaceLight;'+
    'varying vec3 vVistaPos,vVistaColor;void main(){vVistaPos=aPos*.015625+vec3(uTile.x,0.0,uTile.y);vVistaColor=aVistaColor;vVistaWater=aVistaWater;float face=aVistaWater>=9.?mod(aVistaWater-9.,6.):5.;vVistaFaceLight=face<.5?uVistaFaceLight[0]:face<1.5?uVistaFaceLight[1]:face<2.5?uVistaFaceLight[2]:face<3.5?uVistaFaceLight[3]:face<4.5?uVistaFaceLight[4]:uVistaFaceLight[5];gl_Position=uProjection*uView*vec4(vVistaPos,1.0);}';
  const clipTests=
    'if(dot(vec4(vVistaPos,1.),uVistaPortalClip)<0.)discard;if(uVistaClip>.5&&(any(lessThan(vVistaPos.xz,uVistaRect.xy))||any(greaterThanEqual(vVistaPos.xz,uVistaRect.zw))))discard;'+
    'if(uVistaDetail>0.0&&wgChunkMask(gl_FragCoord.xy)<uVistaDetail)discard;';
  const fragment=(mask)=>
    'precision '+precision+' float;varying vec3 vVistaPos,vVistaColor;uniform vec3 uVistaEye,uHorizon,uMood;uniform vec2 uVistaFog,uVistaSnow;uniform float uBrightness,uVistaDetail,uVistaClip;uniform vec4 uVistaRect,uVistaPortalClip;varying float vVistaWater;varying vec3 vVistaFaceLight;'+
    chunkFadeShader+cloudShader+waterNormalShader+waterSurfaceShader+foliageColorGLSL+snowSurfaceGLSL+
    'uniform vec3 uVistaZenith,uVistaCloudEye,uVistaSun;uniform vec2 uVistaWaveOrigin;uniform float uVistaWaterTime,uVistaDirect,uVistaClouds,uVistaReflect;'+
    'void main(){'+mask+
    `
      float d=length(vVistaPos.xz-uVistaEye.xz);
      if(vVistaWater>.5&&vVistaWater<1.5){
        d+=.012*abs(vVistaPos.y-uVistaEye.y);
        vec3 ray=normalize(vVistaPos-uVistaEye+vec3(.0001,0.,0.));
        vec2 p=vVistaPos.xz+uVistaWaveOrigin;
        vec2 slope=wgWaterSlope(p,uVistaWaterTime,vec2(0.0),d,abs(ray.y),step(1.5,uVistaReflect));
        vec3 normal=normalize(vec3(slope.x,1.0,slope.y));
        vec3 rr=reflect(ray,normal),sky=vec3(0.0);
        if(uVistaReflect>.5){
          sky=wgWaterSky(rr,vVistaPos,uVistaEye,uHorizon,uVistaZenith,uVistaCloudEye,uVistaSun,uVistaDirect,uVistaClouds,step(1.5,uVistaReflect),d);
        }
        float fresnel=wgWaterFresnel(dot(-ray,normal));
        vec3 ink=wgWaterMaterial(sky,rr,uVistaSun,normal,uVistaDirect,uVistaReflect,fresnel,0.0,1.0,d);
        gl_FragColor=vec4(mix(ink,uHorizon,wgWaterHaze(d,uVistaFog)),1.0);return;
      }
      float fog=smoothstep(uVistaFog.x,uVistaFog.y,d);
      bool hasFace=vVistaWater>=9.;
      float leaf=hasFace?floor((vVistaWater-9.)/6.):vVistaWater>4.5?vVistaWater-4.:(vVistaWater>1.5&&vVistaWater<3.5?vVistaWater-1.:0.);
      vec3 ink=leaf>0.?wgSeasonLeaf(vVistaColor,leaf):vVistaColor;
        float snowCoat=0.;
      if(!hasFace&&vVistaWater>3.5&&uVistaSnow.x>.015){
        float coat=wgSnowSurface(vVistaPos,uVistaSnow.x,uVistaSnow.y);
        snowCoat=coat*(leaf>0.?.82:1.);
      }
      vec3 mood=uMood*vVistaFaceLight;
      gl_FragColor=vec4(mix(mix(ink*mood,wgSnowDay(uMood.g)*wgSnowGrain(vVistaPos.xz+mod(uVistaWaveOrigin,64.),d),snowCoat)*uBrightness,uHorizon,fog),1.0);}`;
  const program=link(vertex,fragment(clipTests));
  // Unclipped tiles can depth-test before running the water/terrain shader.
  // Never use this variant for portal planes, coverage clips or LOD fades.
  let fast=null;
  if(typeof gl.createVertexArray==='function'&&fastLOD){
    try{fast=link(vertex,fragment(''));}catch(error){console.warn('Fast LOD unavailable:',error);}
  }
  const describe=(program)=>({a:['aPos','aVistaColor','aVistaWater'].map(n=>gl.getAttribLocation(program,n)),u:Object.fromEntries(['uProjection','uView','uTile','uVistaEye','uHorizon','uMood','uVistaFog','uVistaSnow','uSeasonLeaf','uBrightness','uVistaDetail','uVistaClip','uVistaRect','uVistaPortalClip','uVistaZenith','uVistaCloudEye','uVistaSun','uVistaWaveOrigin','uVistaWaterTime','uVistaDirect','uVistaFaceLight[0]','uVistaClouds','uVistaReflect','uCloudField','uCloudBase'].map(n=>[n,gl.getUniformLocation(program,n)])),program});
  const general=describe(program),unclipped=fast?describe(fast):null,attributes=new Set([...general.a,...(unclipped?.a??[])]);
  const faceLight=new Float32Array(18);
  const cache=new Map(),byTile=new Map(),childCount=new Map(),coarse=new Map(),builds=new Map();
  const buildRev=new Map();let buildPlan=[],buildStamp='',buildWork=null,buildShapes=null,buildDraws=0,buildWrites=0;
  let plan=[],topology=null,work=null,stamp='',currentProfile=null,bytes=0,landmarkSubmits=0;
  // Priority is measured from the streaming origin, not the current frustum.
  // Otherwise two headings fight over the same bytes and repeatedly upload
  // the same GPU buffers. Queue priority can still follow the camera.
  let fineLimit=Infinity,coverLimit=Infinity,coarseBytes=0,evicted=0,coarseEvicted=0,residencyAnchor=null;
  const KEEP_RADIUS_MARGIN=256;
  const fineScore=(p,px,pz)=>gap(p.x,p.z,p.size,px,pz)
    +(topology.tiles.has(p.id)?0:20000)
    +(topology.tiles.get(p.id)?.meshKey&&topology.tiles.get(p.id).meshKey!==p.key?80:0);
  const coverScore=(p,px,pz)=>gap(p.x,p.z,p.size,px,pz)+(p.size===PATCH?0:80);
  const fineOK=(p,px,pz)=>gap(p.x,p.z,p.size,px,pz)<fineLimit;
  const coverOK=(p,px,pz)=>coverScore(p,px,pz)<coverLimit;
  function removeCover(id){
    const old=coarse.get(id);if(!old)return;
    gl.deleteBuffer(old.buffer);coarseBytes-=old.bytes;coarse.delete(id);onFree?.();
  }
  function insertCover(id,row){
    removeCover(id);
    coarse.set(id,row);coarseBytes+=row.bytes;
  }
  let quadBuffer=null,quadLimit=0,quadDraws=0;
  function ensureIndices(count){
    if(count<=quadLimit)return true;
    quadBuffer??=gl.createBuffer();if(!quadBuffer)return false;
    let limit=Math.max(384,quadLimit);while(limit<count)limit=Math.min(98304,limit*2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,vistaQuadIndices(limit/6),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
    quadLimit=limit;return true;
  }
  let workers=[],workerDisabled=false,serial=0,previousX=null,previousZ=null,leadX=0,leadZ=0;
  const pending=new Map(),ready=[],revisions=new Map();
  const revision=id=>revisions.get(id)??0;
  const coarseId=(p,size=Math.max(128,p.size))=>keyAt(p.x,p.z,size);
  function stopWorker(){for(const slot of workers)slot.worker.terminate();workers=[];pending.clear();ready.length=0;}
  function startWorker(profile){
    if(!workerConfig)return;
    let config;
    try{
      config=workerConfig(profile);buildShapes=config?.shapes??null;
      if(!config||workerDisabled||typeof Worker!=='function')return;
      const count=(globalThis.navigator?.hardwareConcurrency??4)>=8&&config.parallel!==false?2:1;
      for(let i=0;i<count;i++){
        const worker=new Worker(new URL('./terrain-lod-worker.js?v=directional-all1',import.meta.url),{type:'module'});
        const slot={worker,busy:0};workers.push(slot);
        worker.onmessage=({data})=>{
          const job=pending.get(data.id);if(!job||job.slot!==slot)return;
          pending.delete(data.id);slot.busy--;
          if(data.error){workerDisabled=true;stopWorker();return;}
          if(job.rev===jobRevision(job.p,job.build))ready.push({...job,...data});
        };
        worker.onerror=()=>{if(workers.includes(slot)){workerDisabled=true;stopWorker();}};
        worker.postMessage({config:{...config,indexedLOD}});
      }
    }catch{workerDisabled=true;stopWorker();}
  }
  function invalidateAt(x,z){
    const affected=new Set();
    for(let size=16;size<=PATCH;size*=2)
      for(const a of [x-8,x+8])for(const b of [z-8,z+8])affected.add(keyAt(a,b,size));
    for(const id of affected){
      // A pending result for an edited region must never replace newer geometry.
      revisions.set(id,revision(id)+1);
      for(const key of [...(byTile.get(id)?.keys()??[])])remove(key);
      const old=coarse.get(id);
      if(old&&(old.quality||old.landmarkAware))removeCover(id);
    }
    if(work&&affected.has(work.p.id))work=null;
  }
  const jobRevision=(p,build)=>build?(buildRev.get(p.id)??0):revision(p.id);
  function removeBuild(id){
    const old=builds.get(id);if(old?.buffer){gl.deleteBuffer(old.buffer);onFree?.();}
    builds.delete(id);
  }
  function invalidateBuild(x,z){
    const id=keyAt(x,z,16);
    buildRev.set(id,(buildRev.get(id)??0)+1);
    // Defer GL work to render: one invalidation for a pasted assembly,
    // without touching terrain/tree buffers.
    buildStamp='';
    if(buildWork?.p.id===id)buildWork=null;
  }
  function queueMesh(p,cover,readEdits,build=false){
    const key=build?'build:'+p.id:cover?'cover:'+p.id:p.meshKey, rev=jobRevision(p,build);
    if([...pending.values(),...ready].some(j=>j.key===key&&j.rev===rev))return false;
    let slot=workers[0];for(const s of workers)if(s.busy<slot.busy)slot=s;
    if(slot.busy>=2)return false;
    const job={p,cover,key,rev,slot,build};slot.busy++;
    pending.set(++serial,job);
    slot.worker.postMessage({id:serial,build,p:{x:p.x,z:p.z,size:p.size,edges:p.edges,cover,samplePitch:cover?p.size/16:undefined},
      rows:readEdits?.(p.x,p.z,p.size,build?0:8)??[]});
    return true;
  }
  function childDelta(tile,delta){
    for(let size=tile.size*2;size<=PATCH;size*=2){
      const id=keyAt(tile.x,tile.z,size),n=(childCount.get(id)??0)+delta;
      if(n)childCount.set(id,n);else childCount.delete(id);
    }
  }
  function remove(id){
    const c=cache.get(id);if(!c)return;
    for(const loc of attributes)gl.disableVertexAttribArray(loc);
    gl.deleteBuffer(c.buffer);cache.delete(id);bytes-=c.bytes;onFree?.();
    const versions=byTile.get(c.id);versions.delete(id);
    if(!versions.size){byTile.delete(c.id);childDelta(c,-1);}
  }
  function insert(p,mesh,buffer,usedBytes,indexed=false){
    let versions=byTile.get(p.id);
    if(!versions){byTile.set(p.id,versions=new Map());childDelta(p,1);}
    const c={x:p.x,z:p.z,size:p.size,id:p.id,key:p.meshKey,buffer,bytes:usedBytes,indexed,landmarkVertices:mesh.landmarkVertices??0,minY:mesh.minY,maxY:mesh.maxY,count:mesh.data.length/6};
    bytes+=c.bytes;cache.set(c.key,c);versions.set(c.key,c);
  }
  function clear(){for(const id of builds.keys())removeBuild(id);buildRev.clear();buildPlan=[];buildStamp='';buildWork=null;buildDraws=0;buildWrites=0;for(const id of cache.keys())remove(id);for(const id of coarse.keys())removeCover(id);fineLimit=coverLimit=Infinity;residencyAnchor=null;evicted=coarseEvicted=0;plan=[];topology=null;work=null;stamp='';currentProfile=null;previousX=previousZ=null;leadX=leadZ=0;revisions.clear();stopWorker();}
  function latest(id){
    const versions=byTile.get(id);if(!versions)return null;
    let c=null;for(const item of versions.values())c=item;return c;
  }
  function coverFromParent(p){
    for(let size=p.size*2;size<=PATCH;size*=2){
      const old=latest(keyAt(p.x,p.z,size));if(old)return old;
    }
    return null;
  }
  // A lightweight height mesh of the same terrain, used only where no
  // final tile (or old finer tiles) can cover the view yet.
  function coarseFor(p){
    for(let size=Math.max(128,p.size);size<=PATCH;size*=2){
      const c=coarse.get(keyAt(p.x,p.z,size));if(c)return c;
    }
    return null;
  }
  function coarseTile(p,surface,paint,readEdits,size=Math.max(128,p.size)){
    const id=keyAt(p.x,p.z,size);
    if(coarse.has(id))return false;
    const x=Math.floor(p.x/size)*size,z=Math.floor(p.z/size)*size;
    const skyRuins=currentProfile?.skyRuins;
    const landmarkAware=!!skyRuins?.area(x,z,size).length;
    // A terrain-only placeholder cannot replace a retiring tower or spire.
    // Use the seed's landmarks plus saved edits, without loading voxel chunks.
    const patch=vistaRequestPatch({x,z,size,samplePitch:size/4,landmarkPitch:4},
      landmarkAware?readEdits?.(x,z,size,8)??[]:[],landmarkAware?skyRuins:null);
    const mesh=vistaMesh(patch,surface,null,paint);
    const buffer=gl.createBuffer();if(!buffer)return false;
    const data=packedVista(mesh.data,mesh.waterTops);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    insertCover(id,{x,z,size,id,key:'coarse:'+id,buffer,bytes:data.byteLength,minY:mesh.minY,maxY:mesh.maxY,landmarkAware,landmarkVertices:mesh.landmarkVertices,count:mesh.data.length/6});
    return true;
  }
  function hasTile(cx,cz){
    const x=cx*16,z=cz*16,id=keyAt(x,z,16),p={x,z,size:16};
    return byTile.has(id)||!!coverFromParent(p)||!!coarseFor(p);
  }
  function draw({camera,px,pz,near,radius,profile,surface,trees,paint,detail,warm,projection,view,ox,oz,horizon,mood,brightness,budget,water,groundLighting=false,readEdits,readBuildChunks,portalClip=null,fogRange=null,foliage=IDENTITY_LEAF,snowAmount=0,snowLine=0}){
    if(!radius){if(cache.size||work||plan.length)clear();return 0;}
    if(profile!==currentProfile){clear();currentProfile=profile;startWorker(profile);}
    if(previousX!==null){leadX=leadX*.85+(px-previousX)*.15;leadZ=leadZ*.85+(pz-previousZ)*.15;}
    previousX=px;previousZ=pz;
    const cx=Math.floor(px/16),cz=Math.floor(pz/16),key=[cx,cz,near,radius].join(',');
    const moved=key!==stamp;
    if(moved){
      fineLimit=coverLimit=Infinity;
      plan=vistaPlan(cx,cz,near,radius,-1);topology=tileTopology(plan,radius>128);stamp=key;
      if(work){
        const next=topology.tiles.get(work.p.id);
        if(!next||topology.prepare(next).meshKey!==work.p.meshKey||work.extended!==(radius>128))work=null;
      }
    }
    const planes=frustum(projection,view);if(portalClip)planes.push(portalClip);
    const matches=(p,lo,hi)=>!planes.some(([a,b,c,d])=>
      a*(p.x-ox+(a>0?p.size:0))+b*(b>0?hi:lo)+c*(p.z-oz+(c>0?p.size:0))+d<0);
    const alpha=p=>p.size===16?(detail.get(p.x/16+','+p.z/16)??0):0;
    const deadline=performance.now()+budget,extended=radius>128;
    if(readBuildChunks&&buildStamp!==key){
      const tiles=[];
      for(const tag of readBuildChunks()){
        const comma=tag.indexOf(','),x=Number(tag.slice(0,comma))*16,z=Number(tag.slice(comma+1))*16;
        const d=gap(x,z,16,px,pz);
        if(d<=radius*16+12)tiles.push({x,z,size:16,d,id:keyAt(x,z,16)});
      }
      buildPlan=tiles.sort((a,b)=>a.d-b.d);buildStamp=key;
      // Expired edited tiles are never drawn again, including stale results
      // returned by a worker after the final placed block was removed.
      for(const [id,c] of builds)if(c.rev!==jobRevision(c,true))removeBuild(id);
    }
    const visibleBuilds=buildPlan.filter(p=>alpha(p)<1&&matches(p,0,WORLD_CEILING+2));
    function installBuild(p,data,minY,maxY,count=data.byteLength/10,indexed=false){
      removeBuild(p.id);
      const buffer=count?gl.createBuffer():null;
      if(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);}
      builds.set(p.id,{...p,key:'build:'+p.id,rev:jobRevision(p,true),count:buffer?count:0,buffer,minY,maxY,indexed});buildWrites++;
    }
    let uploads=0,front=0,back=0;
    // Cover missing visible ground first, then continue the sliced detail job.
    const visible=plan.filter(p=>alpha(p)<1&&matches(p,0,530));
    // Coverage is an independent priority, not optional detail work. Make
    // up to four 512-block placeholders before spending any more of this
    // frame on fine tiles. This also covers missing children of old meshes.
    // Each placeholder uses only a 4x4 grid, even at the 512-chunk setting.
    let emergency=0;
    for(const p of visible){
      if(p.d>640||emergency>=4)break;
      if(!latest(p.id)&&!coarseFor(p)&&!coverFromParent(p)&&coverOK({x:Math.floor(p.x/PATCH)*PATCH,z:Math.floor(p.z/PATCH)*PATCH,size:PATCH},px,pz)&&coarseTile(p,surface,paint,readEdits,PATCH))emergency++;
    }
    let covers=0;
    for(const p of visible){
      if(covers>=2||performance.now()>deadline-.45)break;
      const size=Math.max(128,p.size);
      const x=Math.floor(p.x/size)*size,z=Math.floor(p.z/size)*size;
      if(!latest(p.id)&&!coarseFor(p)&&!coverFromParent(p)&&coverOK({x,z,size},px,pz)&&
         coarseTile(p,surface,paint,readEdits,size))covers++;
    }
    if(workers.length){
      while(ready.length&&uploads<3&&performance.now()<deadline){
        const job=ready.shift(),p=job.p;
        if(job.rev!==jobRevision(p,job.build)||!job.build&&!job.cover&&cache.has(p.meshKey))continue;
        if(job.indexed&&!ensureIndices(job.count))continue;
        if(job.build){installBuild(p,job.data,job.minY,job.maxY,job.count,job.indexed);uploads++;continue;}
        if(job.cover?!coverOK(p,px,pz):!topology.tiles.has(p.id)||!fineOK(p,px,pz))continue;
        const buffer=gl.createBuffer();if(!buffer)break;
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,job.data,gl.STATIC_DRAW);
        if(job.cover){
          insertCover(p.id,{...p,key:'coarse:'+p.id,quality:true,foliageVertices:job.foliageVertices,landmarkVertices:job.landmarkVertices??0,buffer,bytes:job.data.byteLength,minY:job.minY,maxY:job.maxY,count:job.count,indexed:job.indexed});
        }else insert(p,{minY:job.minY,maxY:job.maxY,landmarkVertices:job.landmarkVertices??0,data:{length:job.count*6}},buffer,job.data.byteLength,job.indexed);
        uploads++;
      }
      const queueBuilding=()=>visibleBuilds.some(p=>!builds.has(p.id)&&queueMesh(p,false,readEdits,true));
      for(let sent=0;sent<(workers.length===2?3:1)&&pending.size+ready.length<workers.length*2;sent++){
        // Build an intermediate 128-block tile with its own trees and shoreline
        // so flying toward new ground doesn't expose the 512-block emergency grid.
        // Interleave buildings with terrain. Even a far-off tower needn't
        // wait until the regular rings around the player finish.
        let queued=(serial&1)===0&&queueBuilding();
        if(!queued&&serial%3!==2)for(const p of visible){
          if(p.d>1580)break;
          const size=p.d<520?128:256;
          if(p.size>size||latest(p.id)||coverFromParent(p)||coarse.get(coarseId(p,size))?.quality)continue;
          const x=Math.floor(p.x/size)*size,z=Math.floor(p.z/size)*size;
          if(coverOK({x,z,size},px,pz)&&queueMesh({x,z,size,id:keyAt(x,z,size)},true,readEdits)){queued=true;break;}
        }
        if(!queued){
          const targetX=px+Math.max(-96,Math.min(96,leadX*70)),targetZ=pz+Math.max(-96,Math.min(96,leadZ*70));
          let best=null,score=Infinity;
          for(const p of plan){
            // Sorted by distance; moving the focus at most 136 blocks cannot
            // make a much farther candidate beat an already selected nearby tile.
            if(p.d>score+152)break;
            if(p.meshKey&&cache.has(p.meshKey)||(alpha(p)>=1&&!(p.size===16&&warm?.has(p.x/16+','+p.z/16))))continue;
            const looking=matches(p,0,530);if(!fineOK(p,px,pz)||!looking&&bytes>=cacheBytes*.88)continue;
            const value=gap(p.x,p.z,p.size,targetX,targetZ)+(looking?0:225);
            if(value>=score)continue;
            topology.prepare(p);
            if(cache.has(p.meshKey)||[...pending.values(),...ready].some(j=>j.key===p.meshKey&&j.rev===revision(p.id)))continue;
            best=p;score=value;
          }
          if(!(best&&queueMesh(best,false,readEdits))&&!queueBuilding())break;
        }
      }
    }
    if(!workers.length&&uploads<3&&visibleBuilds.length&&performance.now()<deadline){
      if(!buildWork){
        const p=visibleBuilds.find(p=>!builds.has(p.id));
        if(p)buildWork={p,steps:vistaBuildSteps(p,readEdits?.(p.x,p.z,16,0)??[],surface,paint,buildShapes)};
      }
      while(buildWork&&performance.now()<deadline-.1){
        const {p,steps}=buildWork,step=steps.next();
        if(step.done){const m=step.value;installBuild(p,packedVista(m.data),m.minY,m.maxY);buildWork=null;uploads++;break;}
      }
    }
    // Budget applies between actual terrain/vegetation sample batches, not
    // merely between whole tiles. Keep the unfinished tile across frames.
    while(!workers.length&&uploads<3&&performance.now()<deadline){
      if(!work){
        let tile=null;
        while(!tile&&(front<plan.length||back<plan.length)&&performance.now()<deadline){
          const looking=front<plan.length;
          const p=plan[looking?front++:back++];
          if(p.meshKey&&cache.has(p.meshKey)||matches(p,0,530)!==looking||!fineOK(p,px,pz)||!looking&&bytes>=cacheBytes*.88||
             (alpha(p)>=1&&!(p.size===16&&warm?.has(p.x/16+','+p.z/16))))continue;
          topology.prepare(p);
          if(!cache.has(p.meshKey))tile=p;
        }
        if(!tile)break;
        const patch=vistaRequestPatch(tile,readEdits?.(tile.x,tile.z,tile.size),profile?.skyRuins);
        work={p:tile,extended,steps:vistaMeshSteps(patch,surface,trees,paint)};
      }
      const step=work.steps.next();
      if(!step.done)continue;
      const p=work.p,mesh=step.value;work=null;
      const buffer=gl.createBuffer();if(!buffer)break;
      const packed=packedVista(mesh.data,mesh.waterTops);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
      insert(p,mesh,buffer,packed.byteLength);uploads++;
    }
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    function setup(u){
      gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
      gl.uniform3f(u.uVistaEye,camera[0]-ox,camera[1],camera[2]-oz);
      if(portalClip)gl.uniform4fv(u.uVistaPortalClip,portalClip);else gl.uniform4f(u.uVistaPortalClip,0,0,0,0);
      gl.uniform3fv(u.uHorizon,horizon);gl.uniform3fv(u.uMood,mood);gl.uniform3fv(u["uVistaFaceLight[0]"],vistaDirectionalLights(faceLight,water.sun,water.direct));
      gl.uniform2f(u.uVistaFog,fogRange?.[0]??radius*16*.16,fogRange?.[1]??radius*16);gl.uniform4fv(u.uSeasonLeaf,foliage);gl.uniform2f(u.uVistaSnow,snowAmount,snowLine);gl.uniform1f(u.uBrightness,brightness);
      gl.uniform3fv(u.uVistaZenith,water.zenith);
      gl.uniform3fv(u.uVistaSun,water.sun);gl.uniform3fv(u.uVistaCloudEye,water.cloudEye);
      gl.uniform2f(u.uVistaWaveOrigin,ox%4096,oz%4096);
      gl.uniform1f(u.uVistaWaterTime,water.seconds);gl.uniform1f(u.uVistaDirect,water.direct);
      gl.uniform1f(u.uVistaClouds,water.clouds);gl.uniform1f(u.uCloudBase,water.height);
      gl.uniform1i(u.uCloudField,5);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,cloudField);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(u.uVistaReflect,water.reflect);
    }
    let calls=0,quadBound=false,lastVertexBuffer=null,activeVariant=null,generalReady=false,fastReady=false;landmarkSubmits=quadDraws=0;
    const fastEnabled=unclipped&&!portalClip;
    const used=new Set();
    function submit(c,clip,detailed,checked=false){
      if(!checked&&!matches(clip,c.minY,c.maxY))return;
      const w=clip.w??clip.size,h=clip.h??clip.size;
      const clipped=c.x!==clip.x||c.z!==clip.z||c.size!==w||c.size!==h;
      const variant=fastEnabled&&!clipped&&!(detailed>0)?unclipped:general;
      const {a,u}=variant;
      if(activeVariant!==variant){
        gl.useProgram(variant.program);lastVertexBuffer=null;activeVariant=variant;
        if(variant===general){if(!generalReady){setup(u);generalReady=true;}}
        else if(!fastReady){setup(u);fastReady=true;}
      }
      used.add(c.key);
      if(lastVertexBuffer!==c.buffer){
      lastVertexBuffer=c.buffer;gl.bindBuffer(gl.ARRAY_BUFFER,c.buffer);
      gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],3,gl.UNSIGNED_SHORT,false,10,0);
      gl.enableVertexAttribArray(a[1]);gl.vertexAttribPointer(a[1],3,gl.UNSIGNED_BYTE,true,10,6);
      gl.enableVertexAttribArray(a[2]);gl.vertexAttribPointer(a[2],1,gl.UNSIGNED_BYTE,false,10,9);
      }
      gl.uniform2f(u.uTile,c.x-ox,c.z-oz);
      if(variant===general){
        gl.uniform1f(u.uVistaDetail,detailed);
        gl.uniform1f(u.uVistaClip,clipped?1:0);
        if(clipped)gl.uniform4f(u.uVistaRect,clip.x-ox-.0001,clip.z-oz-.0001,clip.x-ox+w+.0001,clip.z-oz+h+.0001);
      }
      if(c.indexed){
        if(!quadBound){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadBuffer);quadBound=true;}
        gl.drawElements(gl.TRIANGLES,c.count,gl.UNSIGNED_SHORT,0);quadDraws++;
      }else gl.drawArrays(gl.TRIANGLES,0,c.count);
      calls++;
      if(c.landmarkVertices)landmarkSubmits++;
    }
    const clips=new Map();
    function queueDraw(c,p,detailed){
      if(c.x===p.x&&c.z===p.z&&c.size===p.size){submit(c,p,detailed);return;}
      if(!matches(p,c.minY,c.maxY))return;
      let byFade=clips.get(c);
      if(!byFade){byFade=new Map();clips.set(c,byFade);}
      let parts=byFade.get(detailed);
      if(!parts){parts=[];byFade.set(detailed,parts);}
      parts.push(p);
    }
    function drawChildren(x,z,size,detailed){
      const id=keyAt(x,z,size),c=latest(id);
      if(c){queueDraw(c,c,detailed);return;}
      if(size<=16||!childCount.has(id)){const cover=coarseFor({x,z,size});if(cover)queueDraw(cover,{x,z,size},detailed);return;}
      const m=size/2;
      drawChildren(x,z,m,detailed);drawChildren(x+m,z,m,detailed);
      drawChildren(x,z+m,m,detailed);drawChildren(x+m,z+m,m,detailed);
    }
    for(const p of visible){
      const amount=alpha(p);
      const c=cache.get(p.meshKey)??latest(p.id)??coverFromParent(p);
      if(c)queueDraw(c,p,amount);
      else if(childCount.has(p.id))drawChildren(p.x,p.z,p.size,amount);
      else {const cover=coarseFor(p);if(cover)queueDraw(cover,p,amount);}
    }
    for(const [c,byFade] of clips)for(const [detail,parts] of byFade)
      for(const rect of mergeVistaClips(parts))submit(c,rect,detail,true);
    buildDraws=0;
    for(const p of visibleBuilds){
      const c=builds.get(p.id);
      if(!c?.count||c.rev!==jobRevision(p,true))continue;
      const before=calls;submit(c,c,alpha(p));buildDraws+=calls-before;
    }
    let buildFreed=0;
    if(builds.size>384)for(const [id,c] of builds){
      if(builds.size<=384||buildFreed>=8)break;
      if(!used.has(c.key)&&(gap(c.x,c.z,c.size,px,pz)>radius*16+24||alpha(c)>=1)){removeBuild(id);buildFreed++;}
    }
    // A stable spatial working set for coverage, even if none of the
    // buffers on the opposite side of the player were drawn this frame.
    if(moved)for(const [id,c] of coarse){
      if(gap(c.x,c.z,c.size,px,pz)>radius*16+KEEP_RADIUS_MARGIN){removeCover(id);coarseEvicted++;}
    }
    if(coarse.size>768||coarseBytes>coverBytes){
      const ranked=[...coarse.values()].sort((a,b)=>coverScore(b,px,pz)-coverScore(a,px,pz));
      for(const c of ranked){
        if(coarse.size<=768&&coarseBytes<=coverBytes)break;
        coverLimit=Math.min(coverLimit,coverScore(c,px,pz));removeCover(c.id);coarseEvicted++;
      }
    }
    // Retain last-known tiles until replacements can draw. A recently split
    // parent can cover individual child rectangles rather than both stacking.
    const active=key=>used.has(key)||!!topology.tiles.has(cache.get(key)?.id);
    let spare=0,freed=0;
    for(const id of [...cache.keys()].reverse())if(!active(id)&&++spare>80){remove(id);if(++freed>=8)break;}
    if(bytes>cacheBytes){
      const ranked=[...cache.values()].sort((a,b)=>fineScore(b,px,pz)-fineScore(a,px,pz));
      for(const c of ranked){
        if(bytes<=cacheBytes)break;
        // Obsolete edge variants and past tiles free memory without
        // restricting admission of new geometry at the same distance.
        const d=gap(c.x,c.z,c.size,px,pz),p=topology.tiles.get(c.id);
        if(p&&(!p.meshKey||p.meshKey===c.key))fineLimit=Math.min(fineLimit,d);
        remove(c.key);evicted++;
      }
    }
    if(quadBound)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
    return calls;
  }
  return {draw,clear,setCacheBudget:(fine,cover)=>{cacheBytes=fine;coverBytes=cover;},dispose:()=>{clear();if(quadBuffer)gl.deleteBuffer(quadBuffer);quadBuffer=null;quadLimit=0;gl.deleteProgram(program);if(fast)gl.deleteProgram(fast);},hasTile,invalidateAt,invalidateBuild,stats:()=>({indexedDraws:quadDraws,indexBufferBytes:quadLimit*2,cachedTiles:cache.size,cacheBytes:bytes,coarseTiles:coarse.size,coarseBytes,evicted,coarseEvicted,buildDraws,buildWrites,landmarkSubmits,landmarkPlaceholders:[...coarse.values()].filter(p=>!p.quality&&p.landmarkVertices>0).length,landmarkTiles:[...cache.values(),...coarse.values()].filter(p=>p.landmarkVertices>0).length,worker:!!workers.length,workers:workers.length,serial,ready:ready.length,canopyCovers:[...coarse.values()].filter(p=>p.foliageVertices>0).length})};
}