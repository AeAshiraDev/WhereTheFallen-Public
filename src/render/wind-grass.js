// Procedural decorative pixel ribbons. Original geometry; no world block or collision.
const seedAt=(x,y,z)=>Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca77)^Math.imul(z,0xc2b2ae3d);
const seedUnit=(seed,i)=>{let h=seed^Math.imul(i+1,0x27d4eb2d);h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;};
const unit=(x,y,z,i)=>seedUnit(seedAt(x,y,z),i);
const grassPlants=new Set(['short_grass','tall_tuft','dry_grass','frost_tuft']);
export const isBladePlant=id=>grassPlants.has(id);
export const GRASS_TURF_HEIGHT=.43,GRASS_RIBBON_HEIGHT=.45;
export const GRASS_DEFAULTS=Object.freeze({grassThickness:100,grassDensity:100,grassDensityVariation:50,grassSpread:100,grassClumping:30,grassStyle:'carpet',grassTipStyle:'flat',grassHeightMin:10,grassHeightMax:75,grassSparsity:50,grassWind:100,grassColorVariation:50,grassPlants:false,grassThroughSnow:true,grassRadius:64,grassLod:true});
const clamp=(v,min,max,fallback)=>v==null||v===''||!Number.isFinite(Number(v))?fallback:Math.max(min,Math.min(max,Math.round(Number(v))));
export function grassSettings(v={}){
 const oldHeight=clamp(v.grassHeight,25,200,100),oldVar=clamp(v.grassVariation,0,100,65)/100;
 const low=clamp(v.grassHeightMin,10,300,v.grassHeight==null?GRASS_DEFAULTS.grassHeightMin:Math.round(oldHeight*(.91-.425*oldVar))),high=clamp(v.grassHeightMax,10,300,v.grassHeight==null?GRASS_DEFAULTS.grassHeightMax:Math.round(oldHeight*(.91+.425*oldVar)));
 return {grassThickness:clamp(v.grassThickness,25,200,GRASS_DEFAULTS.grassThickness),grassDensity:clamp(v.grassDensity,0,100,GRASS_DEFAULTS.grassDensity),grassDensityVariation:clamp(v.grassDensityVariation,0,100,GRASS_DEFAULTS.grassDensityVariation),grassSpread:clamp(v.grassSpread,0,100,GRASS_DEFAULTS.grassSpread),grassClumping:clamp(v.grassClumping,0,100,GRASS_DEFAULTS.grassClumping),grassStyle:v.grassStyle==='ribbons'?'ribbons':'carpet',grassTipStyle:v.grassTipStyle==='pointed'?'pointed':'flat',grassHeightMin:Math.min(low,high),grassHeightMax:Math.max(low,high),grassSparsity:clamp(v.grassSparsity,0,100,GRASS_DEFAULTS.grassSparsity),grassWind:clamp(v.grassWind,0,150,GRASS_DEFAULTS.grassWind),grassColorVariation:clamp(v.grassColorVariation,0,100,GRASS_DEFAULTS.grassColorVariation),grassPlants:v.grassPlants==null?GRASS_DEFAULTS.grassPlants:v.grassPlants===true,grassThroughSnow:v.grassThroughSnow==null?GRASS_DEFAULTS.grassThroughSnow:v.grassThroughSnow===true,grassRadius:[16,32,48,64,96,128].includes(Number(v.grassRadius))?Number(v.grassRadius):GRASS_DEFAULTS.grassRadius,grassLod:v.grassLod!==false};
}
export const isTurfSurface=(id,above,aboveMaterial)=>id==='grass'&&(!above||!!aboveMaterial?.plant&&!aboveMaterial?.fluid);
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=v=>v*v*(3-2*v);
function densityPatch(x,z){const gx=Math.floor(x/5),gz=Math.floor(z/5),u=smooth(x/5-gx),v=smooth(z/5-gz);return lerp(lerp(unit(gx,0,gz,13),unit(gx+1,0,gz,13),u),lerp(unit(gx,0,gz+1,13),unit(gx+1,0,gz+1,13),u),v);}
export function turfBladeCount(x,y,z,s=GRASS_DEFAULTS){
 const density=s.grassDensity/100;if(!density)return 0;
 const patch=densityPatch(x,z),r=unit(x,y,z,7),gap=s.grassSparsity/100*(.65+.70*patch);
 if(r<gap)return 0;
 const variation=s.grassDensityVariation/100,noise=.65*patch+.35*unit(x,y,z,41);
 const local=Math.max(0,Math.min(1,density*(1+(noise*2-1)*variation)));
 return Math.max(1,Math.round(8*local));
}
export function bladeHeight(x,y,z,k,base,s=GRASS_DEFAULTS){return base*lerp(s.grassHeightMin,s.grassHeightMax,unit(x,y,z,k))/100;}
// Scatter roots on a torus within each block. Low spread is centred on a
// seeded random point, never the block centre; groups can straddle edges.
// Fixed per-block values are sampled once, not once for every blade.
function rootSampler(seed,s){
 const bx=seedUnit(seed,119),bz=seedUnit(seed,127),ax=seedUnit(seed,131),az=seedUnit(seed,139),clump=s.grassClumping/100,spread=.20+.80*s.grassSpread/100;
 const gx=[seedUnit(seed,310),seedUnit(seed,312),seedUnit(seed,314)],gz=[seedUnit(seed,311),seedUnit(seed,313),seedUnit(seed,315)];
 const pair=[0,0];
 return (i,w)=>{
   const k=i*9+200,jx=(seedUnit(seed,k+1)-.5)*.22,jz=(seedUnit(seed,k+2)-.5)*.22;
   const px=fract(bx+i*.754877666+jx),pz=fract(bz+i*.569840291+jz),group=i%3;
   const sx=fract(px+(fract(gx[group]+jx-px+.5)-.5)*clump);
   const sz=fract(pz+(fract(gz[group]+jz-pz+.5)-.5)*clump);
   pair[0]=w+(1-2*w)*fract(ax+(sx-.5)*spread);pair[1]=w+(1-2*w)*fract(az+(sz-.5)*spread);return pair;
 };
}
export function grassRoot(x,y,z,i,w,s=GRASS_DEFAULTS){return rootSampler(seedAt(x,y,z),s)(i,w);}
export function plantBladeCount(s=GRASS_DEFAULTS){return s.grassDensity&&s.grassPlants!==false?Math.max(2,Math.round(2+9*s.grassDensity/100)):0;}
// Two ribbon segments, constant pixel-width, square tips. Roots don't move;
// midpoint and tips bend progressively in the same rolling wind field.
export function forGrassBlade(x,y,z,count,maxHeight,emit,s=GRASS_DEFAULTS){

 const seed=seedAt(x,y,z),root=rootSampler(seed,s),pointed=s.grassTipStyle==='pointed',mid=pointed?.72:1;
 for(let i=0;i<count;i++){
   const k=i*9;const [rx,rz]=root(i,.025);
   const a=seedUnit(seed,k+4)*Math.PI*2,c=Math.cos(a),d=Math.sin(a);
   const height=maxHeight*lerp(s.grassHeightMin,s.grassHeightMax,seedUnit(seed,k+5))/100;
   const w=(.024+seedUnit(seed,k+6)*.008)*s.grassThickness/100;
   const lean=height*(.10+seedUnit(seed,k+7)*.20);
   const mx=rx-d*lean*.32,mz=rz+c*lean*.32,tx=rx-d*lean,tz=rz+c*lean;
   const variation=1+(seedUnit(seed,k+1)-.5)*s.grassColorVariation/100*.4;
   const leftX=rx-c*w,leftZ=rz-d*w,rightX=rx+c*w,rightZ=rz+d*w;
   const midY=height*.5,mrx=mx+c*w*mid,mrz=mz+d*w*mid,mlx=mx-c*w*mid,mlz=mz-d*w*mid;
   const tipX=tx+(pointed?0:c*w),tipZ=tz+(pointed?0:d*w),tipU=pointed?.5:1;
   const f0=height*0*0*s.grassWind/100,fm=height*.5*.5*s.grassWind/100,ft=height*1*1*s.grassWind/100;
   emit(leftX,0,leftZ,0,0,f0,variation,a);emit(rightX,0,rightZ,1,0,f0,variation,a);emit(mrx,midY,mrz,1,.5,fm,variation,a);
   emit(leftX,0,leftZ,0,0,f0,variation,a);emit(mrx,midY,mrz,1,.5,fm,variation,a);emit(mlx,midY,mlz,0,.5,fm,variation,a);
   emit(mlx,midY,mlz,0,.5,fm,variation,a);emit(mrx,midY,mrz,1,.5,fm,variation,a);emit(tipX,height,tipZ,tipU,1,ft,variation,a);
   if(!pointed){emit(mlx,midY,mlz,0,.5,fm,variation,a);emit(tipX,height,tipZ,1,1,ft,variation,a);emit(tx-c*w,height,tz-d*w,0,1,ft,variation,a);}
 }
}

// Physically separate roots, not rows on wide alpha cards.
export function carpetBladeTotal(groups,band=3){return groups*(band===3?10:band===2?5:band===1?2:0);}
const fract=v=>v-Math.floor(v);
export function forGrassCarpet(x,y,z,count,maxHeight,emit,s=GRASS_DEFAULTS,band=3,focusX,focusZ){
 const focused=Number.isFinite(focusX),total=focused?grassScatteredTotal(count,band,x,z,focusX,focusZ):carpetBladeTotal(count,band);
 const oldTotal=focused&&band===2?grassScatteredTotal(count,band,x,z,focusX,focusZ,true):total;
 // Only compensate mid-distance thinning, without moving roots or changing near blades.
 const widthScale=total?Math.min(1.18,Math.sqrt(oldTotal/total)):1;
 const seed=seedAt(x,y,z),root=rootSampler(seed,s),pointed=s.grassTipStyle==='pointed';
 for(let i=0;i<total;i++){
   const k=i*9+200;
   const w=(.024+.011*seedUnit(seed,k+3))*s.grassThickness/100;
   const [rx,rz]=root(i,w);
   const width=Math.min(w*Math.max(1,widthScale),rx,1-rx,rz,1-rz);
   const angle=seedUnit(seed,k+4)*Math.PI,cos=Math.cos(angle),sin=Math.sin(angle),c=cos*width,d=sin*width;
   const h=maxHeight*lerp(s.grassHeightMin,s.grassHeightMax,seedUnit(seed,k+5))/100;
   const lean=h*(.10+seedUnit(seed,k+6)*.18),tx=rx-sin*lean,tz=rz+cos*lean;
   const tint=1+(seedUnit(seed,k+7)-.5)*s.grassColorVariation/100*.45,flex=h*s.grassWind/100;
   // Gently taper the rectangular blade without a pointed triangle.
   // Two segments in the closest chunk, with a quadratic bend weight,
   // produce a curved leaf while distant blades retain the cheap quad.
   const tc=pointed?0:c*.66,td=pointed?0:d*.66,tipU=pointed?.5:1;
   if(band===3&&(pointed||i%3===0)){
     const mx=rx-sin*lean*.30,mz=rz+cos*lean*.30,my=h*.52,mc=c*(pointed?.72:.84),md=d*(pointed?.72:.84),mf=flex*.27;
     emit(rx-c,0,rz-d,0,0,0,tint,angle);emit(rx+c,0,rz+d,1,0,0,tint,angle);emit(mx+mc,my,mz+md,1,.52,mf,tint,angle);
     emit(rx-c,0,rz-d,0,0,0,tint,angle);emit(mx+mc,my,mz+md,1,.52,mf,tint,angle);emit(mx-mc,my,mz-md,0,.52,mf,tint,angle);
     emit(mx-mc,my,mz-md,0,.52,mf,tint,angle);emit(mx+mc,my,mz+md,1,.52,mf,tint,angle);emit(tx+tc,h,tz+td,tipU,1,flex,tint,angle);
     if(!pointed){emit(mx-mc,my,mz-md,0,.52,mf,tint,angle);emit(tx+tc,h,tz+td,1,1,flex,tint,angle);emit(tx-tc,h,tz-td,0,1,flex,tint,angle);}
   }else{
     emit(rx-c,0,rz-d,0,0,0,tint,angle);emit(rx+c,0,rz+d,1,0,0,tint,angle);emit(tx+tc,h,tz+td,tipU,1,flex,tint,angle);
     if(!pointed){emit(rx-c,0,rz-d,0,0,0,tint,angle);emit(tx+tc,h,tz+td,1,1,flex,tint,angle);emit(tx-tc,h,tz-td,0,1,flex,tint,angle);}
   }
 }
}
// Actual geometry LOD: near chunks use all strips; adjacent chunks half,
// further chunks one or two. Outside the configured radius there is no turf
// in the terrain buffer. Existing plant blocks are never hidden by this.
export function grassBand(cx,cz,focusX,focusZ,s=GRASS_DEFAULTS){
 const d=Math.max(Math.abs(cx-focusX),Math.abs(cz-focusZ));
 if(d>Math.floor(s.grassRadius/16))return 0;
 return !s.grassLod||d===0?3:d===1?2:1;
}
export function grassLodCount(count,band){return band===3?count:band===2?Math.ceil(count*.50):band===1?Math.ceil(count*.18):0;}

// LOD density blends across the chunk boundary, with exact per-block blade
// counts and no change to deterministic root locations as the count drops.
const smooth01=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export function grassScatteredTotal(groups,band,x,z,focusX,focusZ,baseline=false){
 if(band===0||!groups)return 0;
 const near=groups*10,mid=groups*2.5,far=Math.max(1,Math.round(groups*.65));
 if(band===3)return near;
 const outside=Math.max(0,Math.abs(x+.5-(focusX*16+8))-8,Math.abs(z+.5-(focusZ*16+8))-8);
 const t=smooth01(band===2?(baseline?outside/9:Math.max(0,(outside-.5)/6.5)):(outside-16)/7);
 return Math.round(band===2?near+(mid-near)*t:mid+(far-mid)*t);
}
export function grassBandKey(cx,cz,fx,fz,s=GRASS_DEFAULTS){
 const band=grassBand(cx,cz,fx,fz,s),dx=cx-fx,dz=cz-fz,d=Math.max(Math.abs(dx),Math.abs(dz));
 // Ribbons use a band-only count. In the second carpet ring the longer
 // axis always dominates the per-block Chebyshev falloff. Sideways motion
 // confined to the shorter axis cannot change even one blade.
 if(!s.grassLod||s.grassStyle==='ribbons')return String(band);
 if(band===2)return band+':'+dx+','+dz;
 if(band===1&&d===2)return band+':'+(Math.abs(dx)===2?dx:0)+','+(Math.abs(dz)===2?dz:0);
 return String(band);
}
export function grassWindowNeedsMesh(chunk,signature,pending=false){
 return chunk.grassBand!==undefined&&signature!==chunk.grassBandSignature&&
  (chunk.grassLodAffects!==false||!chunk.meshReady||!!chunk.dirty||pending);
}
