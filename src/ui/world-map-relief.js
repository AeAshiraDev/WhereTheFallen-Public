import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
// Orthographic orbit: geometry lives in world space, so rotating never resamples the world.
const BASE_DEPTH=.62, HEIGHT=.78, SAMPLE_LIMIT=61000, CACHE_LIMIT=108000;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const lift=(scale,tilt=0)=>HEIGHT*Math.min(scale,1.4)*(1-tilt*.7)*clamp(.76+scale*.19,.78,1);
export const reliefDepth=v=>clamp(BASE_DEPTH+(v.tilt??0),.48,.89);
const local=(v,x,z)=>{
  const c=Math.cos(v.yaw??0),s=Math.sin(v.yaw??0);
  return [c*x-s*z,s*x+c*z];
};
export function reliefStep(v,w,h){return 2**clamp(Math.floor(Math.log2(Math.max(w,h)*1.7/(105*v.scale))),0,10);}
export function projectRelief(v,w,h,x,z,y,datum=64){
  const [u,d]=local(v,x-v.x,z-v.z);
  return [w/2+u*v.scale,h/2+d*v.scale*reliefDepth(v)-(y-datum)*lift(v.scale,v.tilt)];
}
export function reliefWorldDelta(v,dx,dy){
  const [x,z]=local({yaw:-(v.yaw??0)},dx/v.scale,dy/(v.scale*reliefDepth(v)));
  return {x,z};
}
export function reliefHit(px,py,p,q,r){
  const det=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);
  if(Math.abs(det)<1e-7)return null;
  const u=((q[1]-r[1])*(px-r[0])+(r[0]-q[0])*(py-r[1]))/det;
  const v=((r[1]-p[1])*(px-r[0])+(p[0]-r[0])*(py-r[1]))/det;
  return Math.min(u,v,1-u-v)>=-1e-5?[u,v,1-u-v]:null;
}
function initGPU(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:true});
  if(!gl?.createShader)return null;
  const wide=!!gl.getExtension('OES_element_index_uint');
  const compile=(kind,src)=>{
    const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const vert=compile(gl.VERTEX_SHADER,`
    attribute vec3 position,color; uniform vec3 offset;uniform vec2 angle,viewport;
    uniform vec4 lens; varying vec3 tint; varying vec2 ground;
    void main(){
      vec3 p=position+offset;
      float u=angle.x*p.x-angle.y*p.z,d=angle.y*p.x+angle.x*p.z;
      gl_Position=vec4(u*lens.x/viewport.x,(p.y*lens.z-d*lens.y)/viewport.y,-(d*lens.z+p.y*lens.y)/lens.w,1.);
      tint=color;ground=position.xz;
    }`);
  const frag=compile(gl.FRAGMENT_SHADER,`
    precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float;
    varying vec3 tint; varying vec2 ground;
    uniform sampler2D land; uniform vec4 mapTexture; uniform float tiled;
    void main(){
      vec3 rgb=tint;
      if(tiled>.5){
        // Blend within each material group, never wash blue across the coast.
        vec2 cell=(ground-mapTexture.xy)/(mapTexture.z*mapTexture.w);
        vec2 f=fract(cell),uv=(floor(cell)+.5)*mapTexture.w;
        vec4 a=texture2D(land,uv);
        vec4 b=texture2D(land,uv+vec2(mapTexture.w,0.));
        vec4 c=texture2D(land,uv+vec2(0.,mapTexture.w));
        vec4 d=texture2D(land,uv+vec2(mapTexture.w));
        vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
        vec4 water=vec4(a.a,b.a,c.a,d.a)*w,dry=w-water;
        float coverage=dot(water,vec4(1.));
        vec3 wetColor=(a.rgb*water.x+b.rgb*water.y+c.rgb*water.z+d.rgb*water.w)/max(.001,coverage);
        vec3 dryColor=(a.rgb*dry.x+b.rgb*dry.y+c.rgb*dry.z+d.rgb*dry.w)/max(.001,1.-coverage);
        rgb=mix(dryColor*tint.r,wetColor,smoothstep(.47,.53,coverage))+vec3(.035);
      }
      gl_FragColor=vec4(rgb,1.);
    }`);
  const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
  gl.deleteShader(vert);gl.deleteShader(frag);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const p=gl.getAttribLocation(program,'position'),c=gl.getAttribLocation(program,'color');
  const u=Object.fromEntries(['offset','angle','viewport','lens','land','mapTexture','tiled'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const vb=gl.createBuffer(),ib=gl.createBuffer(),texture=gl.createTexture();let uploaded=null;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  const draw=(mesh,v,w,h,datum)=>{
    gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.095,.17,.18,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(!mesh)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    if(mesh!==uploaded){
      gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
      if(mesh.materials)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mesh.xs.length,mesh.zs.length,0,gl.RGBA,gl.UNSIGNED_BYTE,mesh.materials);
      uploaded=mesh;
    }
    gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);
    gl.enableVertexAttribArray(c);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);
    const depth=reliefDepth(v),k=lift(v.scale,v.tilt);
    gl.uniform3f(u.offset,mesh.x-v.x,-datum,mesh.z-v.z);
    gl.uniform2f(u.angle,Math.cos(v.yaw??0),Math.sin(v.yaw??0));gl.uniform2f(u.viewport,w/2,h/2);
    gl.uniform4f(u.lens,v.scale,v.scale*depth,k,(mesh.radius*2+Math.hypot(mesh.x-v.x,mesh.z-v.z))*k+1024*v.scale*depth+1);
    gl.uniform1f(u.tiled,mesh.materials?1:0);
    if(mesh.materials){
      const n=mesh.xs.length;
      gl.uniform4f(u.mapTexture,mesh.xs[0]-mesh.x,mesh.zs[0]-mesh.z,mesh.outer*n,1/n);
      gl.uniform1i(u.land,0);
    }
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,mesh.indices instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
  };
  draw.wide=wide;
  return draw;
}

function axis(center,radius,step,fine,reach){
  const values=[center];
  for(const dir of [-1,1]){
    let off=0;
    while(off<radius){
        const stride=off<reach?fine:off<reach+fine*6?Math.min(step,fine*2):off<reach+fine*16?Math.min(step,fine*4):step;
      off+=stride; values.push(center+dir*off);
    }
  }
  return values.sort((a,b)=>a-b);
}
function gridFor(v,w,h,coarseOnly,software,wide){
  if(!coarseOnly&&!software&&v.scale<=1.3)return overviewGrid(v,w,h,wide);
  const limit=software?3400:w<560?18000:SAMPLE_LIMIT;
  const scale=v.scale;
  let outer=reliefStep(v,w,h)*(software?2:1)*(coarseOnly?4:1);
  const minFine=Math.max(1,2**Math.floor(Math.log2(2/scale)))*(software?2:1);
  let x,z,radius,fine,xs,zs;
  do{
    const cell=Math.max(16,Math.min(outer*2,Math.max(32,minFine*8)));
    x=Math.round(v.x/cell)*cell;z=Math.round(v.z/cell)*cell;
    radius=Math.hypot(w/2,(h/2+Math.min(220,145*lift(scale,.21)))/.48)/scale+cell*1.2;
    fine=coarseOnly?outer:Math.min(minFine,outer);
    const reach=fine===outer?0:Math.min((software?9:25)*fine,radius*.36);
    xs=axis(x,radius,outer,fine,reach);
    zs=axis(z,radius,outer,fine,reach);
    if(xs.length*zs.length<=limit)break;
    outer*=2;
  }while(true);
  return {x,z,xs,zs,radius,fine,outer,token:[x,z,outer,fine,xs.length,zs.length].join('/')};
}
// A distant overview uses square samples across the whole image. Stretching
// either axis to feed one small high-detail patch distorted oblique shorelines.
export function overviewGrid(v,w,h,wide){
  const max=w<620?148:wide?330:244,scale=v.scale;
  const cell=Math.max(16,Math.ceil(36/scale));
  const x=Math.round(v.x/cell)*cell,z=Math.round(v.z/cell)*cell;
  const radius=Math.hypot(w/2,(h/2+Math.min(190,145*lift(scale,.21)))/.48)/scale+cell*1.1;
  const step=Math.max(1,Math.ceil(2*radius/(max-3)));
  const count=Math.ceil(radius/step),coords=Array.from({length:count*2+1},(_,i)=>(i-count)*step);
  const xs=coords.map(a=>a+x),zs=coords.map(a=>a+z);
  return {x,z,xs,zs,radius,fine:step,outer:step,tiled:true,token:['overview',x,z,step,count].join('/')};
}
const locate=(values,x)=>{
  if(x<values[0]||x>values.at(-1))return -1;
  let lo=0,hi=values.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(values[m]<=x)lo=m;else hi=m;}
  return lo;
};
export function makeMapRelief({sample,paint,profile,applyEdits}){
  const cache=new Map();let datum=64,mesh=null,wanted=null,lastView='',canvas=null,gpu=null,cpu=null,dirty=0;
  let worker=null,failedWorker=false,jobId=0,epoch=0;
  function read(x,z,base){
    const k=x+','+z;
    if(cache.has(k))return cache.get(k);
    const s=base?applyEdits(x,z,base):sample(x,z),y=Number.isFinite(s?.y)?s.y:0;
    const t={y,color:s?paint(s):[.25,.31,.30],wet:s?.wet===true};
    cache.set(k,t);if(cache.size>CACHE_LIMIT)cache.delete(cache.keys().next().value);
    return t;
  }
  function center(v){datum=read(Math.floor(v.x),Math.floor(v.z)).y;lastView='';}
  function reset(){cache.clear();datum=64;stopJob();mesh=null;lastView='';dirty=0;epoch++;}
  function invalidate(x,z){
    cache.delete(x+','+z);
    const a=wanted?.spec??mesh;
    if(!a||x<a.xs[0]||x>a.xs.at(-1)||z<a.zs[0]||z>a.zs.at(-1))return;
    if(locate(a.xs,x)>=0&&locate(a.zs,z)>=0){dirty++;stopJob();}
  }
  function stopJob(){
    if(wanted?.waiting)worker?.postMessage({id:++jobId,cancel:true});
    wanted=null;
  }
  function start(spec,coarse){
    stopJob();
    const size=spec.xs.length*spec.zs.length;
    const Index=size>65535?Uint32Array:Uint16Array;
    const job={spec,coarse,rev:dirty,samples:new Array(size),vertices:new Float32Array(size*6),materials:spec.tiled?new Uint8Array(size*4):null,
      indices:new Index((spec.xs.length-1)*(spec.zs.length-1)*6),sampled:0,built:0};
    if(!coarse&&gpu&&profile&&!failedWorker&&typeof Worker!=='undefined'&&size>=4000){
      const fail=()=>{failedWorker=true;worker?.terminate();worker=null;if(wanted)wanted.waiting=false;};
      try{
        if(!worker){
          worker=new Worker(new URL('./world-map-relief-worker.js?v=overworld1024-flat200-mountainranges2',import.meta.url),{type:'module'});
          worker.onerror=fail;
          worker.onmessage=({data})=>{
            if(data.id!==wanted?.id)return;
            wanted.remote=data;
            wanted.waiting=false;
          };
        }
        job.id=++jobId;job.waiting=true;
        worker.postMessage({id:job.id,epoch,profile:profile(),xs:spec.xs,zs:spec.zs});
      }catch{job.waiting=false;fail();}
    }
    return job;
  }
  function populate(job,budget){
    if(job.waiting)return false;
    const end=performance.now()+budget,{spec:{xs,zs,x,z},samples,vertices,indices,remote,materials}=job,n=xs.length;
    while(job.sampled<samples.length){
      const i=job.sampled++;
      const wx=xs[i%n],wz=zs[(i/n)|0],key=wx+','+wz;
      samples[i]=cache.get(key)??read(wx,wz,remote?{...remote.palette[remote.values[i*2+1]],y:remote.values[i*2]}:null);
      if((i&15)===15&&performance.now()>=end)return false;
    }
    while(job.built<samples.length){
      const i=job.built++,a=i%n,b=(i/n)|0,t=samples[i],j=i*6;
      const west=Math.max(a-1,0),east=Math.min(a+1,n-1);
      const north=Math.max(0,b-1),south=Math.min(zs.length-1,b+1);
      const dx=(samples[b*n+east].y-samples[b*n+west].y)/(xs[east]-xs[west]);
      const dz=(samples[south*n+a].y-samples[north*n+a].y)/(zs[south]-zs[north]);
      const shade=t.wet?.99:clamp((.98+dx*.32+dz*.45)/Math.hypot(dx*.64,dz*.64,1),.58,1.22);
      const grain=t.wet?0:(((Math.imul(xs[a],73856093)^Math.imul(zs[b],19349663))>>>0)%21-10)*.0018;
      vertices[j]=xs[a]-x;vertices[j+1]=t.y;vertices[j+2]=zs[b]-z;
      if(materials){
        const m=i*4;
        for(let k=0;k<3;k++)materials[m+k]=Math.round(clamp(t.color[k],0,1)*255);
        materials[m+3]=t.wet?255:0;
        vertices[j+3]=.32+shade*.68;
      }else for(let k=0;k<3;k++)vertices[j+3+k]=clamp(t.color[k]*shade+grain+.04,0,1);
      if(a<n-1&&b<zs.length-1){
        const k=(b*(n-1)+a)*6;
        indices[k]=i;indices[k+1]=i+1;indices[k+2]=i+n+1;
        indices[k+3]=i;indices[k+4]=i+n+1;indices[k+5]=i+n;
      }
      if((i&31)===31&&performance.now()>=end)return false;
    }
    mesh={...job.spec,vertices,indices,samples,materials,coarse:job.coarse,rev:job.rev};
    return true;
  }
  function markerY(x,z){
    if(!mesh)return null;
    const {xs,zs,samples}=mesh,a=locate(xs,x),b=locate(zs,z),n=xs.length;
    if(a<0||b<0)return null;
    const fx=(x-xs[a])/(xs[a+1]-xs[a]),fz=(z-zs[b])/(zs[b+1]-zs[b]),i=b*n+a;
    const nw=samples[i].y,se=samples[i+n+1].y;
    if(fx>=fz){const ne=samples[i+1].y;return nw+(ne-nw)*fx+(se-ne)*fz;}
    const sw=samples[i+n].y;return nw+(se-sw)*fx+(sw-nw)*fz;
  }
  function point(v,w,h,x,z){return projectRelief(v,w,h,x,z,markerY(x,z)??datum,datum);}
  function pick(v,w,h,px,py){
    // March down the orthographic view ray and take the nearest visible surface.
    const at=y=>{
      const d=reliefWorldDelta(v,px-w/2,py-h/2+(y-datum)*lift(v.scale,v.tilt));
      return {x:v.x+d.x,z:v.z+d.z,y};
    };
    if(!mesh)return at(datum);
    let upper=WORLD_CEILING+1;
    const stride=clamp(mesh.fine*v.scale*reliefDepth(v)/Math.max(lift(v.scale,v.tilt),.001),.2,2);
    for(let y=upper-stride;y>=-stride;y-=stride){
      const p=at(y);
      if((markerY(p.x,p.z)??-Infinity)>=y){
        let lo=y,hi=upper;
        for(let i=0;i<30;i++){
          const m=(lo+hi)*.5,q=at(m);
          if((markerY(q.x,q.z)??-Infinity)>=m)lo=m;else hi=m;
        }
        return at((lo+hi)*.5);
      }
      upper=y;
    }
    return at(datum);
  }
  function zoom(v,w,h,scale,px,py){
    const a=pick(v,w,h,px,py),next={...v,scale};
    const d=reliefWorldDelta(next,px-w/2,py-h/2+(a.y-datum)*lift(scale,next.tilt));
    return {...next,x:a.x-d.x,z:a.z-d.z};
  }
  function paintCPU(v,w,h,dpr){
    cpu.setTransform(dpr,0,0,dpr,0,0);cpu.fillStyle='#182b2e';cpu.fillRect(0,0,w,h);
    if(!mesh)return;
    const out=[],points=[],g=mesh.vertices,idx=mesh.indices,n=g.length/6;
    for(let i=0;i<n;i++){
      const j=i*6,x=g[j]+mesh.x,z=g[j+2]+mesh.z;
      points.push(projectRelief(v,w,h,x,z,g[j+1],datum));
    }
    for(let i=0;i<idx.length;i+=3){
      const p=idx[i],q=idx[i+1],r=idx[i+2],xyz=[p,q,r];
      const depth=xyz.reduce((sum,a)=>sum+local(v,g[a*6],g[a*6+2])[1]*lift(v.scale,v.tilt)+g[a*6+1]*v.scale*reliefDepth(v),0);
      out.push([depth,p,q,r]);
    }
    out.sort((a,b)=>a[0]-b[0]);
    for(const [,p,q,r] of out){
      cpu.fillStyle=cpu.strokeStyle='rgb('+[3,4,5].map(k=>Math.round((g[p*6+k]+g[q*6+k]+g[r*6+k])*85)).join(',')+')';
      cpu.beginPath();cpu.moveTo(...points[p]);cpu.lineTo(...points[q]);cpu.lineTo(...points[r]);cpu.closePath();cpu.fill();cpu.stroke();
    }
  }
  let frame=0,gridMemo=null,lastMotion=0,lastGrid='',refining=false;
  function draw(ctx,v,w,h,budget=3.4){
    if(!canvas){
      canvas=document.createElement('canvas');
      try{gpu=initGPU(canvas);}catch{}
      if(!gpu){canvas=document.createElement('canvas');cpu=canvas.getContext('2d');}
      else canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas=null;gpu=null;lastView='';});
    }
    const gridKey=[v.x,v.z,v.scale,w,h,!!gpu].join('/');
    if(gridMemo?.key!==gridKey)gridMemo={key:gridKey,fast:gridFor(v,w,h,true,!gpu),fine:gridFor(v,w,h,false,!gpu,gpu?.wide)};
    const {fast,fine}=gridMemo,now=performance.now();
    const moving=lastGrid!==gridKey;
    if(moving){lastGrid=gridKey;lastMotion=now;}
    const near=mesh&&Math.abs(v.x-mesh.x)<mesh.radius*.46&&Math.abs(v.z-mesh.z)<mesh.radius*.46&&mesh.radius>=fine.radius*.78;
    const spec=!near&&mesh?.token!==fast.token?fast:fine;
    if(mesh?.token!==spec.token||mesh.rev!==dirty){
      if(near&&budget<40&&now-lastMotion<85&&wanted?.spec.token!==spec.token){if(wanted)stopJob();}
      else{
        if(wanted?.spec.token!==spec.token||wanted.rev!==dirty)wanted=start(spec,spec===fast);
        if(populate(wanted,budget)){wanted=null;frame++;}
      }
    }
    refining=mesh?.token!==fine.token||mesh.rev!==dirty;
    const dpr=clamp(ctx.getTransform().a||1,1,1.5),rw=Math.round(w*dpr),rh=Math.round(h*dpr);
    const signature=[v.x,v.z,v.scale,v.yaw,v.tilt,datum,frame,rw,rh].join('/');
    if(lastView!==signature){
      if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh;}
      if(gpu)gpu(mesh,v,w,h,datum);else paintCPU(v,w,h,dpr);
      lastView=signature;
    }
    ctx.drawImage(canvas,0,0,w,h);
    return !!wanted;
  }
  return {draw,point,pick,worldDelta:reliefWorldDelta,zoom,center,reset,invalidate,stats:()=>({gpu:!!gpu,samples:mesh?.samples.length??0,fine:mesh?.fine??null,outer:mesh?.outer??null,frame,tiled:!!mesh?.materials,stage:!mesh?'loading':refining?'refining':'ready',worker:!!worker,busy:refining||!!wanted})};
}
