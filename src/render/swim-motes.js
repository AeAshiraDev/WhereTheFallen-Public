// Sparse, deterministic suspended pixels anchored to the world grid. A pixel
// never follows the camera and only drifts within its own water cell.
const SPACING=4, REACH=36, LIMIT=3100;
const OFFSETS=[];
for(let y=-10;y<=10;y++)for(let z=-10;z<=10;z++)for(let x=-10;x<=10;x++){
  if(x*x+y*y+z*z<=10*10)OFFSETS.push([x,y,z]);
}
function seed(x,y,z){
  let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);
  h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);
  return (h^(h>>>16))>>>0;
}
export function makeSwimMotes(){
  const motes=[];let until=0,lastX=NaN,lastY=NaN,lastZ=NaN;
  const clear=()=>{motes.length=0;until=0;lastX=lastY=lastZ=NaN;};
  function step(dt,eye,_,wet,nearWater=wet(...eye)){
    until-=dt;
    if(!nearWater){if(motes.length)clear();return;}
    const ox=Math.floor(eye[0]/SPACING),oy=Math.floor(eye[1]/SPACING),oz=Math.floor(eye[2]/SPACING);
    const jumped=Math.abs(ox-lastX)>2||Math.abs(oy-lastY)>2||Math.abs(oz-lastZ)>2;
    if(until>0&&!jumped)return;
    lastX=ox;lastY=oy;lastZ=oz;until=.38;motes.length=0;
    for(const [dx,dy,dz] of OFFSETS){
      const x=ox+dx,y=oy+dy,z=oz+dz,h=seed(x,y,z);
      if((h&7)>5)continue;
      const px=(x+.11+(h&255)*.00305)*SPACING,py=(y+.13+((h>>>8)&255)*.0029)*SPACING,pz=(z+.10+((h>>>16)&255)*.0031)*SPACING;
      if((px-eye[0])**2+(py-eye[1])**2+(pz-eye[2])**2>(REACH+2)**2||!wet(px,py,pz)||!wet(px,py+.38,pz))continue;
      motes.push({x:px,y:py,z:pz,phase:(h>>>24)/255,size:.023+((h>>>3)&7)*.006});
      if(motes.length>=LIMIT)break;
    }
  }
  return {motes,step,clear};
}
export function makeSwimMoteRenderer(gl,link){
  const program=link(`
    attribute vec3 aWorld;
    attribute vec2 aStyle;
    uniform mat4 uProjection,uView;
    uniform vec3 uMoteEye;
    uniform float uPixels,uMoteClock;
    varying vec2 vStyle;
    void main(){
      float t=uMoteClock+aStyle.y*29.0;
      vec3 p=aWorld+vec3(.18*sin(t*.64),.23*sin(t*.49),.18*cos(t*.55));
      vec4 view=uView*vec4(p,1.0);
      gl_Position=uProjection*view;
      gl_PointSize=clamp(floor(aStyle.x*uPixels/max(.30,-view.z)+.5),1.0,7.0);
      float range=length(p-uMoteEye);
      vStyle=vec2(smoothstep(.30,2.1,range)*(1.0-smoothstep(18.0,36.0,range)),aStyle.y);
    }
  `,`
    precision mediump float;
    uniform vec3 uMoteFog;
    uniform float uMoteLight;
    varying vec2 vStyle;
    void main(){
      float alpha=vStyle.x*(.42+.39*vStyle.y)*(.22+.78*uMoteLight);
      if(alpha<.015)discard;
      vec3 color=mix(uMoteFog,mix(vec3(.19,.44,.94),vec3(.54,.78,1.0),vStyle.y),.83);
      gl_FragColor=vec4(color,alpha);
    }
  `);
  const aWorld=gl.getAttribLocation(program,'aWorld'),aStyle=gl.getAttribLocation(program,'aStyle');
  const u=Object.fromEntries(['uProjection','uView','uPixels','uMoteFog','uMoteClock','uMoteEye','uMoteLight'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const buffer=gl.createBuffer(),verts=new Float32Array(LIMIT*5);
  return (motes,projection,view,ox,oz,fog,seconds,visible=null)=>{
    if(!motes.length)return;
    let i=0;
    for(const p of motes){
      if(visible&&!visible(p.x,p.y,p.z))continue;
      verts[i++]=p.x-ox;verts[i++]=p.y;verts[i++]=p.z-oz;verts[i++]=p.size;verts[i++]=p.phase;
    }
    if(!i)return;
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,verts.subarray(0,i),gl.STREAM_DRAW);
    gl.enableVertexAttribArray(aWorld);gl.vertexAttribPointer(aWorld,3,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(aStyle);gl.vertexAttribPointer(aStyle,2,gl.FLOAT,false,20,12);
    gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
    gl.uniform1f(u.uPixels,gl.drawingBufferHeight*projection[5]*.5);gl.uniform3fv(u.uMoteFog,fog.color);
    gl.uniform1f(u.uMoteLight,fog.light);gl.uniform3fv(u.uMoteEye,fog.eye);gl.uniform1f(u.uMoteClock,seconds);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.POINTS,0,i/5);
    gl.depthMask(true);gl.disable(gl.BLEND);
  };
}
