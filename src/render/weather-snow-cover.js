// Visual snow, not snow blocks: sampled ground tops never modify the world or collision.
import {snowGrainGLSL} from './seasonal-foliage.js?v=snow-pixels1';
const MAX_RADIUS=24, MIN_RADIUS=6, STRIDE=11, VERTS=30;
const PRINT_CAP=64, PIXELS=8, PRINT_VERTS=PIXELS*PIXELS*30, PRINT_LIFE=38;
const DEFAULT_FOG=[.62,.70,.77], DEFAULT_RANGE=[18,90];
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const wrap=(n,span)=>((n%span)+span)%span;
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,z){
  let n=Math.imul(x,0x1b873593)^Math.imul(z,0x85ebca6b);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
// Broad patches in world space, shared by every column at every grid corner.
export function snowPatchThreshold(x,z){
  const gx=Math.floor(x/6),gz=Math.floor(z/6),tx=x/6-gx,tz=z/6-gz;
  const s=tx*tx*(3-2*tx),t=tz*tz*(3-2*tz);
  const drift=mix(mix(hash(gx,gz),hash(gx+1,gz),s),mix(hash(gx,gz+1),hash(gx+1,gz+1),s),t);
  return .045+(1-drift)*.32;
}
const patch=snowPatchThreshold;
const ib=0,ie=1;
// West/east/north/south neighbours for side faces, in the same order as faces.
const edgeDx=[0,-1,1,0,0],edgeDz=[0,0,0,-1,1];
// Winding faces outwards. World surfaces occlude their own snow, so no bottom face.
const faces=[
  [.99,ib,1,ib,ib,1,ie,ie,1,ie,ie,1,ib],
  [.81,ib,0,ib,ib,0,ie,ib,1,ie,ib,1,ib],
  [.87,ie,0,ie,ie,0,ib,ie,1,ib,ie,1,ie],
  [.76,ie,0,ib,ib,0,ib,ib,1,ib,ie,1,ib],
  [.91,ib,0,ie,ie,0,ie,ie,1,ie,ib,1,ie],
];
const triangles=[1,4,7,1,7,10];

export function makeWeatherSnowCover(gl,link){
  const program=link(`
    attribute vec3 aBase;
    attribute vec4 aLayer;
    attribute vec4 aThreshold;
    uniform mat4 uProjection,uView;
    uniform vec2 uOriginShift,uEye,uSnowOrigin;
    uniform float uAmount,uRadius,uPrintClock;
    varying mediump float vDepth, vShade, vThickness;
    varying mediump vec2 vSnowXY;
    float snowAt(vec2 point,float cutoff){
      float range=1.-smoothstep(uRadius-5.,uRadius-1.,distance(point,uEye));
      return .494*clamp((uAmount-cutoff)/max(.001,1.-cutoff),0.,1.)*range;
    }
    void main(){
      vec2 pos=aBase.xz+uOriginShift, uv=aLayer.yz;
      vSnowXY=pos+uSnowOrigin;
      vec2 corner=pos-uv;
      float thickness;
      if(uv.x==0.&&uv.y==0.)thickness=snowAt(pos,aThreshold.x);
      else if(uv.x==0.&&uv.y==1.)thickness=snowAt(pos,aThreshold.y);
      else if(uv.x==1.&&uv.y==1.)thickness=snowAt(pos,aThreshold.z);
      else if(uv.x==1.&&uv.y==0.)thickness=snowAt(pos,aThreshold.w);
      else {
        // Interpolate the base snow mesh, even when a footprint subdivides it.
        // In particular every subdivided boundary follows the neighbour's exact edge.
        float a=snowAt(corner,aThreshold.x),c=snowAt(corner+vec2(1.,1.),aThreshold.z);
        if(uv.y>=uv.x){
          float b=snowAt(corner+vec2(0.,1.),aThreshold.y);
          thickness=a*(1.-uv.y)+b*(uv.y-uv.x)+c*uv.x;
        } else {
          float d=snowAt(corner+vec2(1.,0.),aThreshold.w);
          thickness=a*(1.-uv.x)+d*(uv.x-uv.y)+c*uv.y;
        }
      }
      float age=mod(uPrintClock+aLayer.w+1.+128.,128.);
      float press=aLayer.w<0.&&aLayer.x<1.5?(1.-smoothstep(11.,38.,age))*min(.096,thickness*.58):0.;
      vec4 v=uView*vec4(pos.x,aBase.y+.006+min(1.,aLayer.x)*thickness-press,pos.y,1.);
      gl_Position=uProjection*v;
      vThickness=thickness;
      vDepth=length(v.xyz);
      vShade=aLayer.w;
    }
  `,`
    precision mediump float;
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #endif
    uniform vec3 uFogColor;
    uniform vec2 uFogRange;
    uniform float uDaylight, uPrintClock;
    varying mediump float vDepth, vShade, vThickness;
    varying mediump vec2 vSnowXY;
    ${snowGrainGLSL}
    void main(){
      if(vThickness<.009) discard;
      float shade=vShade;
      if(shade<0.){
        float age=mod(uPrintClock+shade+1.+128.,128.);
        shade=mix(.70,1.,smoothstep(11.,38.,age));
      }
      vec3 snow=mix(vec3(.17,.22,.31),vec3(.92,.95,.99),uDaylight)*shade*wgSnowGrain(vSnowXY,vDepth);
      float fog=smoothstep(uFogRange.x,uFogRange.y,vDepth);
      gl_FragColor=vec4(mix(snow,uFogColor,fog),1.);
    }
  `);
  const names=['uProjection','uView','uOriginShift','uEye','uSnowOrigin','uAmount','uRadius','uFogColor','uFogRange','uDaylight','uPrintClock'];
  const u=Object.fromEntries(names.map(k=>[k,gl.getUniformLocation(program,k)]));
  const base=gl.getAttribLocation(program,'aBase'),layer=gl.getAttribLocation(program,'aLayer'),threshold=gl.getAttribLocation(program,'aThreshold');
  const buffer=gl.createBuffer(),span=MAX_RADIUS*2+1,total=span*span;
  const vertices=new Float32Array((total*VERTS+PRINT_CAP*PRINT_VERTS)*STRIDE);
  const xs=new Float64Array(total),zs=new Float64Array(total),ys=new Float32Array(total),due=new Float64Array(total);
  const prints=Array.from({length:PRINT_CAP},()=>({born:-Infinity,x:0,y:0,z:0,heading:0}));
  const activePrints=new Map(),marks=new Float64Array(PIXELS*PIXELS);
  let nextPrint=0,currentAmount=0,nextPrintExpiry=Infinity;
  const spots=[];
  for(let x=-MAX_RADIUS;x<=MAX_RADIUS;x++)for(let z=-MAX_RADIUS;z<=MAX_RADIUS;z++)
    if(x*x+z*z<=MAX_RADIUS*MAX_RADIUS)spots.push({x,z});
  spots.sort((a,b)=>a.x*a.x+a.z*a.z-b.x*b.x-b.z*b.z);
  let cx=Infinity,cz=Infinity,anchorX=0,anchorZ=0,cursor=0,lastUpload=-1,t=0,scanFrom=0,staleFrom=0,dirty=false,count=0,radius=0;
  function slot(x,z){return wrap(x,span)+wrap(z,span)*span;}
  function reset(){
    xs.fill(Infinity);zs.fill(Infinity);ys.fill(Infinity);due.fill(0);
    cx=cz=Infinity;lastUpload=-1;t=0;scanFrom=staleFrom=cursor=count=nextPrint=0;dirty=false;
    currentAmount=0;nextPrintExpiry=Infinity;stats.prints=0;
    for(const print of prints)print.born=-Infinity;
  }
  function invalidate(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    x=Math.floor(x);z=Math.floor(z);
    const i=slot(x,z);
    if(xs[i]===x&&zs[i]===z){
      // Remove stale geometry before it can hover over a broken block.
      ys[i]=Infinity;
      xs[i]=Infinity;due[i]=0;
      scanFrom=0;dirty=true;lastUpload=-1;
    }
  }
  function sample(x,z,roofAt){
    const i=slot(x,z),top=roofAt(x,z),y=Number.isFinite(top)?Math.fround(top):Infinity;
    if(xs[i]!==x||zs[i]!==z||ys[i]!==y){
      const hadCover=Number.isFinite(ys[i]);
      xs[i]=x;zs[i]=z;ys[i]=y;
      if(hadCover||Number.isFinite(y))dirty=true;
    }
    due[i]=t+(Number.isFinite(y)?2.5:1.1)+hash(x,z)*.8;
  }
  function stamp(x,feetY,z,heading,side=0){
    if(![x,feetY,z,heading].every(Number.isFinite)||currentAmount<=.014)return false;
    // Player yaw supplies an outward, alternating offset. Keep the print in its supporting cell.
    const sin=Math.sin(heading),cos=Math.cos(heading),offset=clamp(side,-1,1)*.115;
    x+=cos*offset;z-=sin*offset;
    const bx=Math.floor(x),bz=Math.floor(z),i=slot(bx,bz),y=ys[i];
    const range=Math.hypot(x-cx,z-cz);
    if(range>radius-3||xs[i]!==bx||zs[i]!==bz||!Number.isFinite(y)||Math.abs(feetY-y)>.57)return false;
    const u=x-bx,v=z-bz;
    const amountAt=(cx,cz)=>Math.max(0,(currentAmount-patch(cx,cz))/(1-patch(cx,cz)));
    const a=amountAt(bx,bz),c=amountAt(bx+1,bz+1);
    const depth=v>=u?a*(1-v)+amountAt(bx,bz+1)*(v-u)+c*u:a*(1-u)+amountAt(bx+1,bz)*(u-v)+c*v;
    if(depth<.047)return false;
    const print=prints[nextPrint];
    nextPrint=(nextPrint+1)%PRINT_CAP;
    print.born=t;nextPrintExpiry=Math.min(nextPrintExpiry,t+PRINT_LIFE);
    print.x=x;print.z=z;print.y=y;print.heading=heading;
    dirty=true;
    return true;
  }
  function collectPrints(){
    activePrints.clear();stats.prints=0;
    nextPrintExpiry=Infinity;
    for(const p of prints){
      if(t-p.born>=PRINT_LIFE){p.born=-Infinity;continue;}
      nextPrintExpiry=Math.min(nextPrintExpiry,p.born+PRINT_LIFE);
      const x=Math.floor(p.x),z=Math.floor(p.z),dx=x-anchorX,dz=z-anchorZ,i=slot(x,z);
      if(dx*dx+dz*dz>radius*radius||xs[i]!==x||zs[i]!==z||ys[i]!==p.y)continue;
      const cell=activePrints.get(i)??[];cell.push(p);activePrints.set(i,cell);stats.prints++;
    }
  }
  function upload(){
    cursor=count=0;anchorX=cx;anchorZ=cz;collectPrints();
    const r2=radius*radius;
    for(const {x:dx,z:dz} of spots){
      if(dx*dx+dz*dz>r2)break;
      const x=cx+dx,z=cz+dz,i=slot(x,z),y=ys[i];
      if(xs[i]!==x||zs[i]!==z||!Number.isFinite(y))continue;
      count++;
      const ta=patch(x,z),tb=patch(x,z+1),tc=patch(x+1,z+1),td=patch(x+1,z);
      const tracks=activePrints.get(i);
      if(tracks)printTop(tracks,x,z,y,dx,dz,ta,tb,tc,td);
      for(let faceIndex=tracks?1:0;faceIndex<faces.length;faceIndex++){
        const face=faces[faceIndex];
        if(faceIndex){
          const nx=x+edgeDx[faceIndex],nz=z+edgeDz[faceIndex],j=slot(nx,nz);
          if(xs[j]===nx&&zs[j]===nz&&ys[j]===y)continue;
        }
        for(const k of triangles)
          addVertex(dx,dz,y,face[k],face[k+2],face[k+1],face[0],ta,tb,tc,td);
      }
    }
    dirty=false;lastUpload=t;
    if(!cursor)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,cursor),gl.DYNAMIC_DRAW);
  }
  function addVertex(dx,dz,y,u,v,h,shade,ta,tb,tc,td){
    vertices[cursor++]=dx+u;vertices[cursor++]=y;vertices[cursor++]=dz+v;
    vertices[cursor++]=h;vertices[cursor++]=u;vertices[cursor++]=v;vertices[cursor++]=shade;
    vertices[cursor++]=ta;vertices[cursor++]=tb;vertices[cursor++]=tc;vertices[cursor++]=td;
  }
  // Replace only marked columns' tops; cut small real recesses in the
  // cosmetic mesh. The bottom and lip ease back up as each footprint ages.
  function printTop(tracks,x,z,y,dx,dz,ta,tb,tc,td){
    marks.fill(0);
    for(const p of tracks){
      const s=Math.sin(p.heading),c=Math.cos(p.heading),shade=-1-wrap(p.born,128);
      for(let v=0;v<PIXELS;v++)for(let u=0;u<PIXELS;u++){
        const px=x+(u+.5)/PIXELS-p.x,pz=z+(v+.5)/PIXELS-p.z;
        const f=px*s+pz*c,r=Math.abs(px*c-pz*s);
        const fore=((f-.086)/.145)**2+(r/.126)**2,heel=((f+.101)/.108)**2+(r/.096)**2;
        if(Math.min(fore,heel)<1)marks[v*PIXELS+u]=shade;
      }
    }
    function vertex(u,v,h,shade){
      addVertex(dx,dz,y,u/PIXELS,v/PIXELS,h,shade,ta,tb,tc,td);
    }
    function roof(u,v,w,mark){
      const shade=mark||.99;
      vertex(u,v,1,shade);vertex(u,v+1,1,shade);vertex(w,v+1,1,shade);
      vertex(u,v,1,shade);vertex(w,v+1,1,shade);vertex(w,v,1,shade);
    }
    function rim(x1,z1,x2,z2,shade){
      vertex(x1,z1,1,shade);vertex(x2,z2,1,shade);vertex(x2,z2,2,shade);
      vertex(x1,z1,1,shade);vertex(x2,z2,2,shade);vertex(x1,z1,2,shade);
    }
    for(let v=0;v<PIXELS;v++){
      for(let u=0;u<PIXELS;){
        const mark=marks[v*PIXELS+u];let end=u+1;
        while(end<PIXELS&&marks[v*PIXELS+end]===mark)end++;
        roof(u,v,end,mark);u=end;
      }
      for(let u=0;u<PIXELS;u++){
        const k=v*PIXELS+u,m=marks[k];if(!m)continue;
        if(u===0||!marks[k-1])rim(u,v+1,u,v,m);
        if(u===PIXELS-1||!marks[k+1])rim(u+1,v,u+1,v+1,m);
        if(v===0||!marks[k-PIXELS])rim(u,v,u+1,v,m);
        if(v===PIXELS-1||!marks[k+PIXELS])rim(u+1,v+1,u,v+1,m);
      }
    }
  }
  const stats={surfaces:0,queries:0,prints:0};
  function draw({projection,view,eye,ox=0,oz=0,amount=0,daylight=1,dt=0,roofAt,
    fogColor=DEFAULT_FOG,fogRange=DEFAULT_RANGE,mobile=false,underwater=false,snowRadius=MAX_RADIUS}){
    stats.surfaces=stats.queries=0;
    t+=clamp(dt,0,.15);
    currentAmount=0;
    if(underwater||!(amount>.014)||typeof roofAt!=='function'||!Number.isFinite(eye?.[0])||!Number.isFinite(eye?.[2]))return 0;
    const nextRadius=Math.floor(clamp(snowRadius,MIN_RADIUS,mobile?14:MAX_RADIUS));
    const nx=Math.floor(eye[0]),nz=Math.floor(eye[2]);
    if(Math.abs(nx-cx)>radius||Math.abs(nz-cz)>radius){reset();}
    currentAmount=amount;
    if(nx!==cx||nz!==cz||radius!==nextRadius){
      dirty=true;cx=nx;cz=nz;radius=nextRadius;scanFrom=staleFrom=0;
    }
    const r2=radius*radius,budget=mobile?26:56;
    let queries=0;
    // Fill the closest missing cells before rotating through expired samples.
    for(;scanFrom<spots.length&&queries<budget;scanFrom++){
      const {x:dx,z:dz}=spots[scanFrom];
      if(dx*dx+dz*dz>r2)break;
      const x=cx+dx,z=cz+dz,i=slot(x,z);
      if(xs[i]===x&&zs[i]===z)continue;
      sample(x,z,roofAt);queries++;
    }
    let visited=0;
    while(queries<budget&&visited++<budget*3){
      if(staleFrom>=scanFrom)staleFrom=0;
      if(!scanFrom)break;
      const {x:dx,z:dz}=spots[staleFrom++],x=cx+dx,z=cz+dz,i=slot(x,z);
      if(due[i]>t&&xs[i]===x&&zs[i]===z)continue;
      sample(x,z,roofAt);queries++;
    }
    stats.queries=queries;
    if(t>=nextPrintExpiry)dirty=true;
    if(dirty&&(lastUpload<0||t-lastUpload>=(mobile?.16:.115)))upload();
    if(!cursor)return 0;
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(base);gl.vertexAttribPointer(base,3,gl.FLOAT,false,STRIDE*4,0);
    gl.enableVertexAttribArray(layer);gl.vertexAttribPointer(layer,4,gl.FLOAT,false,STRIDE*4,12);
    gl.enableVertexAttribArray(threshold);gl.vertexAttribPointer(threshold,4,gl.FLOAT,false,STRIDE*4,28);
    gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
    gl.uniform2f(u.uOriginShift,anchorX-ox,anchorZ-oz);
    gl.uniform2f(u.uSnowOrigin,ox%64,oz%64);
    gl.uniform2f(u.uEye,eye[0]-ox,eye[2]-oz);gl.uniform1f(u.uRadius,radius);
    gl.uniform1f(u.uPrintClock,wrap(t,128));
    gl.uniform1f(u.uAmount,clamp(amount,0,1));gl.uniform1f(u.uDaylight,clamp(daylight,0,1));
    gl.uniform3f(u.uFogColor,fogColor[0],fogColor[1],fogColor[2]);
    gl.uniform2f(u.uFogRange,fogRange[0],Math.max(fogRange[0]+.1,fogRange[1]));
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,cursor/STRIDE);
    stats.surfaces=count;
    return count;
  }
  reset();
  draw.reset=reset;
  draw.invalidate=invalidate;
  draw.stamp=stamp;
  draw.dispose=()=>{gl.deleteBuffer(buffer);gl.deleteProgram(program);};
  draw.stats=stats;
  draw.draw=draw;
  return draw;
}

