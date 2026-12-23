import {grassWindDisplacement} from './seasonal-foliage.js?v=coherent-grass1';
import {GRASS_TURF_HEIGHT,GRASS_RIBBON_HEIGHT,grassSettings,turfBladeCount,forGrassCarpet,forGrassBlade,plantBladeCount} from './wind-grass.js?v=grass-distribution1';
import {snowPatchThreshold} from './weather-snow-cover.js?v=snow-pixels1';
import {grassGroundColor,grassBladeColorScale,grassLeafSun} from './grass-color.js?v=1';
// Fixed representative 3x3 patch: five of nine blocks contain grass at the default 50% sparsity.
const SIZE=3,SEED_X=1,SEED_Z=-3,BASE_Y=200;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
export function grassPreviewMesh(values,snow=false){
 const s=grassSettings(values),tiles=[],triangles=[];let verts=0;
 for(let x=0;x<SIZE;x++)for(let z=0;z<SIZE;z++){
  const wx=x+SEED_X,wz=z+SEED_Z,cut=snowPatchThreshold(wx+.5,wz+.5),depth=snow?.494*clamp((.32-cut)/(1-cut),0,1):0,covered=depth>.009;
  tiles.push({x,z,depth:covered?depth:0});
  if(covered&&!s.grassThroughSnow)continue;
  const count=turfBladeCount(wx,BASE_Y,wz,s);
  // Clip buried triangles against the sample snow height just as the world fragment pass does.
  let points=[];
  function add(vx,vy,vz,u,v,flex,tone,angle){
    points.push({x:x+vx,y:vy,z:z+vz,ty:v,flex,tone});
    if(points.length!==3)return;
    let poly=points;points=[];verts+=3;
    if(covered){const clipped=[];for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],ai=a.y>=depth,bi=b.y>=depth;
      if(ai)clipped.push(a);
      if(ai!==bi){const t=(depth-a.y)/(b.y-a.y),c={};for(const k of ['x','y','z','ty','flex','tone'])c[k]=lerp(a[k],b[k],t);clipped.push(c);}
    }poly=clipped;}
    if(poly.length<3)return;
    const y=poly.reduce((a,p)=>a+p.y,0)/poly.length,ty=poly.reduce((a,p)=>a+p.ty,0)/poly.length,avgTone=poly.reduce((a,p)=>a+p.tone,0)/poly.length;
    const frost=covered?smooth(.015,.13,depth)*(.48+.52*smooth(depth,depth+.09,y))*.86:0;
    triangles.push({poly,ty,tone:avgTone,scale:grassBladeColorScale(avgTone),light:grassLeafSun(angle,[.55,.78,.30]),frost,depth:poly.reduce((a,p)=>a+p.x+p.z,0)/poly.length});
  }
  if(count)(s.grassStyle==='carpet'?forGrassCarpet:forGrassBlade)(wx,BASE_Y,wz,count,s.grassStyle==='carpet'?GRASS_TURF_HEIGHT:GRASS_RIBBON_HEIGHT,add,s,3);
  // A single existing tuft demonstrates the optional plant re-render.
  if(x===2&&z===0&&s.grassPlants&&s.grassDensity)forGrassBlade(wx,BASE_Y,wz,plantBladeCount(s),.55,add,s);
 }
 triangles.sort((a,b)=>a.depth-b.depth);
 return {triangles,tiles,verts,settings:s};
}
const rgb=c=>'rgb('+c.map(n=>Math.round(clamp(n,0,255))).join(',')+')';
export function makeGrassPreview(canvas){
 const ctx=canvas?.getContext('2d',{alpha:false});if(!ctx)return {update(){},setPalette(){},stop(){}};
 let color=[153,165,81],texture=null,model=null,key='',raf=0,visible=false,dirty=true,last=-Infinity,snow=false,values={};
 const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 function draw(now){
  const w=canvas.width,h=canvas.height,scale=Math.min(w/6.6,h/4.15),X=w/2,Y=h*.20;
  const proj=(x,y,z)=>[X+(x-z)*scale,Y+(x+z)*scale*.39-y*scale*1.08];
  const path=pts=>{ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.closePath();};
  const fill=(pts,c)=>{path(pts);ctx.fillStyle=c;ctx.fill()};
  ctx.fillStyle='#17283a';ctx.fillRect(0,0,w,h);
  // Opaque base and a true 3x3 sample of ground surfaces.
  fill([proj(0,0,SIZE),proj(SIZE,0,SIZE),proj(SIZE,-.30,SIZE),proj(0,-.30,SIZE)],'#69513b');
  fill([proj(SIZE,0,0),proj(SIZE,0,SIZE),proj(SIZE,-.30,SIZE),proj(SIZE,-.30,0)],'#594633');
  for(const t of model.tiles){
   const a=proj(t.x,t.depth,t.z),b=proj(t.x+1,t.depth,t.z),c=proj(t.x+1,t.depth,t.z+1),d=proj(t.x,t.depth,t.z+1);
   fill([a,b,c,d],t.depth?'#cbd5e1':rgb(color));
   if(!t.depth&&texture){ctx.save();ctx.imageSmoothingEnabled=false;ctx.transform((b[0]-a[0])/16,(b[1]-a[1])/16,(d[0]-a[0])/16,(d[1]-a[1])/16,a[0],a[1]);ctx.drawImage(texture,0,0,16,16);ctx.restore();}
  }
  const time=reduced()?0:now*.001;
  for(const t of model.triangles){
   const points=t.poly.map(p=>{const [dx,dy,dz]=grassWindDisplacement(p.x+SEED_X,p.z+SEED_Z,time,.55,.20,p.flex);return proj(p.x+dx,p.y+dy,p.z+dz)});
   const tone=t.scale,shade=(.77+.215*t.ty)*(.89+.16*t.light);
   fill(points,rgb(color.map((c,i)=>lerp(c*tone[i]*shade*(1+[.07,.05,.02][i]*t.light*t.ty),[227,240,252][i],t.frost))));
  }
  canvas.dataset.previewVerts=String(model.verts);canvas.dataset.previewTriangles=String(model.triangles.length);
 }
 function tick(now){raf=0;if(!visible||document.hidden||!canvas.isConnected)return;if(dirty||now-last>=42&&model?.settings.grassWind>0&&!reduced()){if(model){draw(now);last=now;dirty=false;}}if(model?.settings.grassWind>0&&!reduced()||dirty)raf=requestAnimationFrame(tick);}
 function kick(){if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;visible=false;canvas.dataset.previewRunning='false'}
 const observer=new IntersectionObserver(entries=>{const show=entries.some(e=>e.isIntersecting&&e.intersectionRatio>.05);if(show){visible=true;canvas.dataset.previewRunning='true';dirty=true;kick()}else stop();});
 observer.observe(canvas);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else kick()});
 return {update(next,snowNext=snow){values=next;snow=snowNext;const k=JSON.stringify([grassSettings(next),snow]);if(k!==key){key=k;model=grassPreviewMesh(next,snow);dirty=true;kick()}},setPalette(pixels){if(!pixels?.length)return;color=grassGroundColor(pixels);texture=document.createElement('canvas');texture.width=texture.height=16;texture.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels),16,16),0,0);dirty=true;kick()},stop};
}


