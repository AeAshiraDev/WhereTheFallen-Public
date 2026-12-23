import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as now from './render/wind-grass.js';
import {grassVertexWriter,grassBladeColorScale,packGrassFace,packGrassGreen} from './render/grass-color.js';
// Golden complete 10-word vertex stream from the original chunk writer.
// Includes both grass styles, flat/pointed tips, all bands, snow, biome tint,
// negative block coordinates, varied light and packed wind flex.
class Stream{constructor(){this.pages=[];this.data=null;this.used=2560;this.length=0}push(a,b,c,d,e,f,g,h,i,j){let n=this.used,v=this.data;if(n===2560){v=new Float32Array(2560);this.data=v;this.pages.push(v);n=0;}v[n]=a;v[n+1]=b;v[n+2]=c;v[n+3]=d;v[n+4]=e;v[n+5]=f;v[n+6]=g;v[n+7]=h;v[n+8]=i;v[n+9]=j;this.used=n+10;this.length+=10}hash(h){for(let i=0;i<this.pages.length;i++)h.update(Buffer.from(this.pages[i].buffer,0,i===this.pages.length-1?this.used*4:10240));}}
function run(module,writer,style,opts,hash){let vertices=0;for(let cx=-2;cx<=2;cx++)for(let cz=-2;cz<=2;cz++){const out=new Stream(),band=now.grassBand(cx,cz,0,0,opts);for(let iz=0;iz<16;iz++)for(let ix=0;ix<16;ix++){let x=cx*16+ix,z=cz*16+iz,y=100+(ix%5);const n=now.turfBladeCount(x,y,z,opts);if(!n)continue;const write=writer(out,ix,y,iz,.31,.42,.36,.49,[.91,1.13,.66],(ix+iz)%65,4+128*(ix%16));const f=style==='carpet'?module.forGrassCarpet:module.forGrassBlade;f(x,y,z,style==='carpet'?n:now.grassLodCount(n,band),.43,write,opts,band,0,0);}vertices+=out.length/10;if(hash)out.hash(hash);}return vertices}

const N=createHash('sha256');let total=0;
for(const style of ['carpet','ribbons'])for(const tip of ['flat','pointed'])for(const [den,clump,thick,wind,sparse] of [[100,30,100,100,50],[100,0,25,150,0],[65,85,200,0,0]]){
 const s={...now.GRASS_DEFAULTS,grassStyle:style,grassTipStyle:tip,grassDensity:den,grassClumping:clump,grassThickness:thick,grassWind:wind,grassSparsity:sparse};
 total+=run(now,grassVertexWriter,style,s,N);
}
assert.equal(N.digest('hex'),'0cac4c437d2279cd003d8565f12e4eccf59f35b3366fb6b640d756c7d1ef8843');
const out=[],tint=[.91,1.13,.66],writer=grassVertexWriter(out,2,100,3,.31,.42,.36,.49,tint,41,1924);
for(const angle of [.12,1.93,.12])for(const variation of [.91,1.02,.91])for(const [dy,ty,flex] of [[0,0,0],[.52,.52,.27],[1,1,1],[5,1,5]]) {
 writer(.2,dy,.6,1,ty,flex,variation,angle);
 const tone=grassBladeColorScale(variation);
 assert.deepEqual(out.splice(0),[2+.2,100+dy,3+.6,.31+(.36-.31),.42+(.49-.42)*ty,tint[0]*tone[0],packGrassGreen(tint[1]*tone[1],flex),tint[2]*tone[2],4*41+Math.min(3.95,dy),packGrassFace(1924,angle)]);
}
console.log(total+' exact packed vertices; tint and angle cache across change/reset cases.');
