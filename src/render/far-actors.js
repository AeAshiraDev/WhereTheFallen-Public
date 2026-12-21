// Visual range is independent of simulation, chunks and world LOD.
export const SKY_ACTOR_RANGE=2000;
export const SKY_ACTOR_MOBILE_RANGE=1000;
export const SKY_ACTOR_MIN_PX=7, SKY_ACTOR_CLEAR_PX=14;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function farActorSight(center,half,eye,view,projection,height,range,axes){
  const x=center[0]-eye[0],y=center[1]-eye[1],z=center[2]-eye[2];
  const distance=Math.hypot(x,y,z);
  if(distance>=range)return {distance,contrast:0,pixels:0};
  const depth=-(x*view[2]+y*view[6]+z*view[10]);
  const axis=axes??[[1,0,0],[0,1,0],[0,0,1]];
  const span=r=>half.reduce((s,n,i)=>s+n*Math.abs(axis[i][0]*view[r]+axis[i][1]*view[r+4]+axis[i][2]*view[r+8]),0);
  if(depth+span(2)<=0)return {distance,contrast:0,pixels:0};
  const pixels=Math.max(span(0),span(1))*Math.abs(projection[5])*height/Math.max(.1,depth);
  const contrast=smooth((pixels-SKY_ACTOR_MIN_PX)/(SKY_ACTOR_CLEAR_PX-SKY_ACTOR_MIN_PX))*(1-smooth((distance-range*.82)/(range*.18)));
  return {distance,contrast,pixels};
}
const FACE=[
  [[-1,0,0],0,0,.72,'side'],[[1,0,0],0,1,.84,'side'],
  [[0,-1,0],1,0,.62,'bottom'],[[0,1,0],1,1,1,'top'],
  [[0,0,-1],2,0,.91,'side'],[[0,0,1],2,1,.78,'side'],
];
const CORNERS=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
export function buildFarHull(blocks,extent,color){
  const step=Math.max(1,Math.ceil(Math.max(...[0,1,2].map(i=>extent[i+3]-extent[i]))/24));
  const bins=new Map(),key=(x,y,z)=>x+','+y+','+z;
  for(const b of blocks){
    if(b.solid===false&&!b.locked&&b.id!=='glass_block')continue;
    const x=Math.floor(b.x/step),y=Math.floor(b.y/step),z=Math.floor(b.z/step),id=key(x,y,z);
    const a=bins.get(id)??{p:[x,y,z],lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity],ids:new Map()};
    const origin=[b.x,b.y,b.z];
    for(let j=0;j<3;j++){a.lo[j]=Math.min(a.lo[j],origin[j]);a.hi[j]=Math.max(a.hi[j],origin[j]+1);}
    a.ids.set(b.id,(a.ids.get(b.id)??0)+1);bins.set(id,a);
  }
  const data=[];
  for(const a of bins.values()){
    let id='',count=0;for(const [kind,n] of a.ids)if(n>count){count=n;id=kind;}
    for(const [n,d,s,shade,face] of FACE){
      const other=bins.get(key(a.p[0]+n[0],a.p[1]+n[1],a.p[2]+n[2]));
      const u=(d+1)%3,v=(d+2)%3;
      // Only remove fully covered faces; downsampling must not open cracks.
      if(other&&a[s?'hi':'lo'][d]===other[s?'lo':'hi'][d]&&
        other.lo[u]<=a.lo[u]&&other.hi[u]>=a.hi[u]&&other.lo[v]<=a.lo[v]&&other.hi[v]>=a.hi[v])continue;
      const rgb=color(id,face).map(c=>c*shade);
      for(const [j,k] of CORNERS){
        const q=[];q[d]=a[s?'hi':'lo'][d];q[u]=a[j?'hi':'lo'][u];q[v]=a[k?'hi':'lo'][v];
        data.push(...q,...rgb);
      }
    }
  }
  return new Float32Array(data);
}
export function makeFarHullRenderer(gl,link){
  const program=link(
    'attribute vec3 aP,aColor;uniform mat4 uP,uV,uModel;varying vec3 ink;void main(){ink=aColor;gl_Position=uP*uV*uModel*vec4(aP,1.);}',
    'precision mediump float;varying vec3 ink;uniform vec3 uHorizon,uMood;uniform float uContrast;void main(){gl_FragColor=vec4(mix(uHorizon,ink*uMood,uContrast),1.);}'
  );
  const loc=Object.fromEntries(['P','V','Model','Horizon','Mood','Contrast'].map(k=>[k,gl.getUniformLocation(program,'u'+k)]));
  const ap=gl.getAttribLocation(program,'aP'),ac=gl.getAttribLocation(program,'aColor'),buffer=gl.createBuffer();
  let lastRig,lastRevision,lastAtlas,count=0;
  return ({rig,revision,atlas,projection,view,model,horizon,mood,distance,range,contrast,color})=>{
    if(contrast<=0||!buffer)return 0;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    if(rig!==lastRig||revision!==lastRevision||atlas!==lastAtlas){
      const data=buildFarHull(rig.blocks.values(),rig.extent,color);count=data.length/6;
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);lastRig=rig;lastRevision=revision;lastAtlas=atlas;
    }
    if(!count)return 0;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);
    gl.enableVertexAttribArray(ac);gl.vertexAttribPointer(ac,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(loc.P,false,projection);gl.uniformMatrix4fv(loc.V,false,view);gl.uniformMatrix4fv(loc.Model,false,model);
    gl.uniform3fv(loc.Horizon,horizon);gl.uniform3fv(loc.Mood,mood);
    gl.uniform1f(loc.Contrast,contrast*(1-.84*smooth((distance-145)/Math.max(1,range-145))));
    gl.drawArrays(gl.TRIANGLES,0,count);
    return count/3;
  };
}
