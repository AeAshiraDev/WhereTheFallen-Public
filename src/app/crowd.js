
import {loadNativeWorldModel} from '../cpm/cpm-native-world.js?v=orbitAim1';
import {fetchLibraryModel} from '../cpm/model-library.js?v=library1';

const canvas=document.querySelector('#crowd-canvas'), status=document.querySelector('#crowd-status'),
  stats=document.querySelector('#crowd-stats'), countInput=document.querySelector('#crowd-count'),
  motionInput=document.querySelector('#crowd-motion'), modeInput=document.querySelector('#crowd-renderer'), mixInput=document.querySelector('#crowd-mix');
const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const inst=gl?.getExtension('ANGLE_instanced_arrays');
const PHASES=12, WALK_HZ=15, MiB=1024**2, MODEL_LIMIT=7, MAX_GEOMETRY=48*MiB, MAX_TEXTURE=32*MiB;
const budget={mesh:0,texture:0};
const groups=[], notices=[];
let yaw=.26, pitch=.61, zoom=1, active=true;
let frozenTime=0, previousTime=0, frameCounter=0, frameClock=0, showFps=0, id=0, submitted=0, showSubmit=0;

function program(v,f){
  const p=gl.createProgram(), stages=[];
  try{
    for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const shader=gl.createShader(type);stages.push(shader);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    for(const stage of stages)gl.detachShader(p,stage);
    return p;
  }catch(e){gl.deleteProgram(p);throw e;}
  finally{for(const s of stages)gl.deleteShader(s);}
}
const trackedBuffer=data=>{
  const b=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;
};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);};
function look(eye){
  const z=norm([eye[0],eye[1]-1,eye[2]]), x=norm(cross([0,1,0],z)), y=cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
}
function perspective(aspect){
  const f=1/Math.tan(Math.PI/6),d=1/(.1-180);
  return [f/aspect,0,0,0,0,f,0,0,0,0,(180.1)*d,-1,0,0,36*d,0];
}
function setBufferAttribute(at,buffer,n,stride=0,offset=0){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,n,gl.FLOAT,false,stride,offset);
}
function makeFloor(){
  const p=program(
    'attribute vec3 pos; attribute vec2 localUV; uniform mat4 projection,view; varying vec3 w; varying vec2 shape; void main(){w=pos;shape=localUV;gl_Position=projection*view*vec4(pos,1.);}',
    'precision mediump float; varying vec3 w; varying vec2 shape; uniform float contact; void main(){if(contact>.5){float a=.24*(1.-smoothstep(.14,1.,dot(shape,shape)));gl_FragColor=vec4(.12,.17,.13,a);return;}vec2 cell=floor(w.xz);float s=mod(cell.x+cell.y,2.);vec2 q=abs(fract(w.xz*.5+.5)-.5);float lines=step(.476,max(q.x,q.y));float edge=step(14.6,max(abs(w.x),abs(w.z)));vec3 c=mix(vec3(.39,.53,.31),vec3(.30,.43,.26),edge);c+=s*.013-lines*.026;c=mix(c,vec3(.69,.79,.58),smoothstep(26.,105.,length(w.xz))*.7);gl_FragColor=vec4(c,1.);}'
  );
  const pos=gl.getAttribLocation(p,'pos'), uv=gl.getAttribLocation(p,'localUV'),
    u=Object.fromEntries(['projection','view','contact'].map(k=>[k,gl.getUniformLocation(p,k)]));
  const floor=trackedBuffer(new Float32Array([-90,0,-90,0,0, -90,0,90,0,0, 90,0,-90,0,0, 90,0,-90,0,0, -90,0,90,0,0, 90,0,90,0,0]));
  const shadow=gl.createBuffer();
  let shadowCount=0;
  return {
    setSpots(spots){
      const v=[];
      for(const [x,z] of spots)for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,-1],[-1,1],[1,1]])v.push(x+a*.79,.006,z+b*.66,a,b);
      gl.bindBuffer(gl.ARRAY_BUFFER,shadow);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);shadowCount=v.length/5;
    },
    draw(projection,view){
      gl.useProgram(p);gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);
      const bind=b=>{setBufferAttribute(pos,b,3,20);setBufferAttribute(uv,b,2,20,12);};
      gl.uniform1f(u.contact,0);bind(floor);gl.drawArrays(gl.TRIANGLES,0,6);
      if(!shadowCount)return;
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
      gl.uniform1f(u.contact,1);bind(shadow);gl.drawArrays(gl.TRIANGLES,0,shadowCount);
      gl.depthMask(true);gl.disable(gl.BLEND);
    }
  };
}
function makeCrowdProgram(){
  const p=program(
    'attribute vec3 point;attribute vec2 uv;attribute vec4 color;attribute vec4 spot;varying mediump vec2 tex;varying vec4 tint;uniform mat4 projection,view;void main(){vec3 v=vec3(point.z-.5,point.y,point.x-.5);float c=cos(spot.w),s=sin(spot.w);vec3 w=vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x)+spot.xyz;gl_Position=projection*view*vec4(w,1.);tex=uv;tint=color;}',
    'precision mediump float;varying mediump vec2 tex;varying vec4 tint;uniform sampler2D skin;uniform float textured;void main(){vec4 c=tint;if(textured>.5){c*=texture2D(skin,fract(tex));if(c.a<.1)discard;}gl_FragColor=c;}'
  );
  return {p,a:Object.fromEntries(['point','uv','color','spot'].map(k=>[k,gl.getAttribLocation(p,k)])),
    u:Object.fromEntries(['projection','view','skin','textured'].map(k=>[k,gl.getUniformLocation(p,k)]))};
}
function makeTexture(w,h,bytes){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  return t;
}
async function bake(name){
  const app=await loadNativeWorldModel(gl,await fetchLibraryModel(name),()=>active,{captureOnly:true});
  const textures=new Map(), variants=new Map(), lastTexture=new Map(), buffers=[];
  let simplified=false;
  let meshBytes=0, textureBytes=0;
  try{
    function copyPacket(packet){
      let texture=null;
      if(packet.key){
        const t=app.texture(packet.key);if(!t)return null;
        const recent=lastTexture.get(packet.key);
        if(recent?.revision===t.revision)texture=recent.texture;
        else{
          const seen=variants.get(packet.key)??[];
          const src=new Uint32Array(t.bytes.buffer,t.bytes.byteOffset,t.bytes.byteLength/4);
          function equal(c){
            if(c.w!==t.width||c.h!==t.height)return false;
            for(let i=0;i<src.length;i++)if(src[i]!==c.words[i])return false;
            return true;
          }
          const same=seen.find(equal);
          if(same)texture=same.texture;
          else if(seen.length&&(seen.length>=4||textureBytes+t.bytes.length+budget.texture>MAX_TEXTURE)){
            texture=seen[0].texture;simplified=true;
          }else{
            if(textureBytes+t.bytes.length+budget.texture>MAX_TEXTURE)throw Error('Crowd texture budget reached');
            textureBytes+=t.bytes.length;
            gl.activeTexture(gl.TEXTURE0);
            texture=makeTexture(t.width,t.height,t.bytes);
            textures.set(texture,texture);
            seen.push({words:src,w:t.width,h:t.height,texture});
            variants.set(packet.key,seen);
          }
          lastTexture.set(packet.key,{revision:t.revision,texture});
        }
      }
      const size=packet.vertices.byteLength+packet.indices.byteLength;
      meshBytes+=size;
      if(meshBytes+budget.mesh>MAX_GEOMETRY)throw Error('Crowd pose budget reached');
      const v=trackedBuffer(packet.vertices), i=gl.createBuffer();
      buffers.push(v,i);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,packet.indices,gl.STATIC_DRAW);
      return {v,i,texture,stride:packet.stride*4,uv:packet.uv*4,color:packet.color*4,count:packet.indices.length,glow:packet.glow};
    }
    const capture=async (phase,walking)=>(await app.pose(phase,walking)).map(copyPacket).filter(Boolean);
    const idle=await capture(0,false), walk=[];
    for(let j=0;j<PHASES;j++)walk.push(await capture(j/PHASES*2*Math.PI,true));
    if(!idle.length||walk.some(p=>!p.length))throw Error('No visible CPM geometry');
    const offsets=gl.createBuffer();
    budget.mesh+=meshBytes;budget.texture+=textureBytes;
    return {name,idle,walk,offsets,textures,buffers,simplified,n:0,points:new Float32Array()};
  }catch(e){
    for(const t of textures.values())gl.deleteTexture(t);
    for(const b of buffers)gl.deleteBuffer(b);
    throw e;
  }finally{app.dispose();}
}

function sceneSlots(n){
  const cols=Math.ceil(Math.sqrt(n)), size=2.72;
  return Array.from({length:n},(_,i)=>[(i%cols-(cols-1)/2)*size,(Math.floor(i/cols)-(cols-1)/2)*size]);
}
let floor,shader,white;
function rebuild(){
  if(!groups.length)return;
  const points=sceneSlots(Number(countInput.value)), rows=groups.map(()=>[]);
  const selected=groups.findIndex(g=>g.name===mixInput.value);
  const assignments=points.map((_,i)=>selected<0?i%groups.length:selected);
  let rng=0xae481c7e;
  for(let i=assignments.length-1;i>0;i--){
    rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;
    const j=(rng>>>0)%(i+1);
    [assignments[i],assignments[j]]=[assignments[j],assignments[i]];
  }
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i];
    rows[assignments[i]].push(x,.015,z,Math.PI*.07+Math.sin(i*2.39)*.36);
  }
  groups.forEach((g,i)=>{
    g.points=new Float32Array(rows[i]);g.n=g.points.length/4;
    gl.bindBuffer(gl.ARRAY_BUFFER,g.offsets);gl.bufferData(gl.ARRAY_BUFFER,g.points,gl.STATIC_DRAW);
  });
  floor.setSpots(points);
}
function drawCrowd(projection,view,time){
  const {p,a,u}=shader;
  const batched=!!inst&&modeInput.value==='batched';
  const walking=motionInput.value==='walk';
  const phase=Math.floor(time*WALK_HZ/1000);
  gl.useProgram(p);gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);
  gl.uniform1i(u.skin,0);gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND);gl.depthFunc(gl.LEQUAL);
  let calls=0,triangles=0,models=0;
  function prep(q){
    gl.bindTexture(gl.TEXTURE_2D,q.texture??white);gl.uniform1f(u.textured,q.texture?1:0);
    gl.blendFuncSeparate(q.glow?gl.ONE:gl.SRC_ALPHA,q.glow?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
    setBufferAttribute(a.point,q.v,3,q.stride);
    setBufferAttribute(a.uv,q.v,2,q.stride,q.uv);
    setBufferAttribute(a.color,q.v,4,q.stride,q.color);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.i);
  }
  for(let j=0;j<groups.length;j++){
    const g=groups[j], packets=walking?g.walk[(phase+j*3)%PHASES]:g.idle;
    if(!g.n)continue;
    models+=g.n;
    if(batched){
      setBufferAttribute(a.spot,g.offsets,4);
      inst.vertexAttribDivisorANGLE(a.spot,1);
      for(const q of packets){
        prep(q);
        inst.drawElementsInstancedANGLE(gl.TRIANGLES,q.count,gl.UNSIGNED_SHORT,0,g.n);calls++;triangles+=q.count*g.n/3;
      }
      inst.vertexAttribDivisorANGLE(a.spot,0);gl.disableVertexAttribArray(a.spot);
    }else{
      gl.disableVertexAttribArray(a.spot);
      for(let i=0;i<g.points.length;i+=4){
        gl.vertexAttrib4f(a.spot,g.points[i],g.points[i+1],g.points[i+2],g.points[i+3]);
        for(const q of packets){prep(q);gl.drawElements(gl.TRIANGLES,q.count,gl.UNSIGNED_SHORT,0);calls++;triangles+=q.count/3;}
      }
    }
  }
  gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);
  return {calls,models,triangles,phase:walking?phase%PHASES:0};
}
function frame(time){
  if(!active)return;
  if(previousTime)frozenTime+=Math.min(60,time-previousTime);
  previousTime=time;
  const dpr=Math.min(devicePixelRatio||1,1.25);
  const w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  gl.viewport(0,0,w,h);gl.clearColor(.70,.81,.82,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const n=Number(countInput.value), aspect=w/h;
  const radius=(n===100?37:n===50?29:23)*Math.max(1,.95/aspect)*zoom;
  const eye=[Math.sin(yaw)*Math.cos(pitch)*radius,Math.sin(pitch)*radius+1,Math.cos(yaw)*Math.cos(pitch)*radius];
  const projection=perspective(aspect),view=look(eye);
  floor.draw(projection,view);
  const drawBegin=performance.now();
  const d=drawCrowd(projection,view,frozenTime);submitted+=performance.now()-drawBegin;
  if(!frameClock)frameClock=time;
  frameCounter++;
  if(time-frameClock>=600){
    showFps=Math.round(frameCounter*1000/(time-frameClock));showSubmit=+(submitted/frameCounter).toFixed(3);submitted=0;frameCounter=0;frameClock=time;
  }
  if(frameCounter===0||!stats.dataset.models){
    stats.value=showFps+' FPS · '+d.models+' models · '+d.calls+' draws';
    Object.assign(stats.dataset,d,{templates:groups.length,submitMs:showSubmit,meshBytes:budget.mesh,textureBytes:budget.texture});
  }
  id=requestAnimationFrame(frame);
}
async function boot(){
  if(!gl)throw Error('WebGL is unavailable.');
  if(!inst){modeInput.value='baseline';modeInput.options[0].disabled=true;}
  floor=makeFloor();shader=makeCrowdProgram();white=makeTexture(1,1,new Uint8Array([255,255,255,255]));
  for(const c of [countInput,motionInput,modeInput,mixInput])c.disabled=true;
  const list=await fetch('./model-library.php',{mode:'same-origin',redirect:'error'}).then(r=>{if(!r.ok)throw Error('Model library unavailable');return r.json();});
  const names=list.map(e=>e.name).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).slice(0,MODEL_LIMIT);
  if(!names.length)throw Error('Add CPM files to the model folder first.');
  id=requestAnimationFrame(frame);
  for(let i=0;i<names.length;i++){
    status.textContent='Preparing model '+(i+1)+'/'+names.length+'…';
    try{groups.push(await bake(names[i]));rebuild();}
    catch(e){notices.push(names[i]+': '+e.message);console.warn('Crowd model skipped:',names[i],e);}
  }
  if(!groups.length)throw Error('No CPM files could be rendered in the crowd.');
  status.textContent=groups.length+' CPM templates loaded'+(notices.length?' · '+notices.length+' skipped':'')+
    ' · cached walk poses'+(!inst?' · batched rendering unavailable':'');
  mixInput.replaceChildren(new Option('Mixed',''),...groups.map(g=>new Option(g.name.replace(/\.(cpmproject|cpmmodel)$/i,''),g.name)));
  if(groups.some(g=>g.simplified))status.textContent+=' · some animated textures pinned';
  status.title=notices.join('\n');status.dataset.ready='1';
  for(const c of [countInput,motionInput,modeInput,mixInput])c.disabled=false;
}
countInput.addEventListener('change',rebuild);mixInput.addEventListener('change',rebuild);
document.querySelector('#crowd-reset').addEventListener('click',()=>{yaw=.26;pitch=.61;zoom=1;});
let pointer=null,x=0,y=0;
canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;x=e.clientX;y=e.clientY;canvas.setPointerCapture(pointer);});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer)return;
  yaw-=(e.clientX-x)*.006;
  pitch=Math.max(.19,Math.min(1.32,pitch+(e.clientY-y)*.006));x=e.clientX;y=e.clientY;
});
canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
const zoomBy=k=>{zoom=Math.max(.47,Math.min(2.4,zoom*k));};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(Math.max(-.45,Math.min(.45,e.deltaY*.001))));},{passive:false});
window.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoomBy(.92);if(e.key==='-')zoomBy(1.087);});
window.addEventListener('pagehide',e=>{
  if(e.persisted)return;
  active=false;cancelAnimationFrame(id);
  for(const g of groups){
    gl.deleteBuffer(g.offsets);for(const b of g.buffers)gl.deleteBuffer(b);for(const t of g.textures.values())gl.deleteTexture(t);
  }
});
boot().catch(e=>{status.textContent=e.message;status.dataset.ready='error';});
