import A from 'node:assert/strict';
import {citySurfaceAt,cityChunkRows,CITY_GROUND} from './world/abandoned-city.js';
import {vistaMesh,packedVista} from './render/terrain-lod.js';
const c=citySurfaceAt(9,9,109);A.ok(c&&Array.isArray(c.bands));let mixed=0;
for(let x=-30;x<31;x++)for(let z=-30;z<31;z++){const p=citySurfaceAt(x,z,109);if(!p||p.bands.length<2)continue;if(p.bands.some(b=>b[2]!==p.id))mixed++;for(let i=1;i<p.bands.length;i++)A.ok(p.bands[i][0]>=p.bands[i-1][1]);}
A.ok(mixed>0);
const materials={grass:[.2,.6,.1],wall:[.8,.6,.3],roof:[.1,.3,.8],stone:[.4,.4,.4]};
const surface=(x,z)=>x===1&&z===1?{id:'roof',y:205,baseY:201,baseId:'grass',bands:[[201,203,'wall'],[204,205,'roof']],wallId:'wall',color:materials.roof,biome:'abandoned_city',weatherZone:'abandoned_city'}:{id:'grass',y:201,baseY:201,baseId:'grass',bands:[],color:materials.grass,biome:'abandoned_city',weatherZone:'abandoned_city'};
const m=vistaMesh({x:0,z:0,size:16},surface,()=>null,(id,face,b,f)=>materials[id]??f);
const rows=[];for(let i=0;i<m.data.length;i+=6)rows.push(Array.from(m.data.subarray(i,i+6)));
A.ok(rows.some(r=>r[1]===201&&r[3]<-15.5&&r[4]>.3&&r[5]<.4),'actual wall material');
A.ok(rows.some(r=>r[1]===204&&r[3]<.2&&r[5]>.5),'roof uses roof material');
A.ok(!rows.some(r=>r[1]>203&&r[1]<204),'does not fabricate intermediate layers');
console.log('City columns preserve real material bands, exposed facade and roof colours remain distinct.');

