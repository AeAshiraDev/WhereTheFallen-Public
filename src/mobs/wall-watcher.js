// Quiet, non-combat haunt: no save or chunk mutations.
export const EYE_DIAMETER=.20;
export function watcherBlink(age){
  const phase=(Math.max(0,age)+4.15)%4.95;
  if(phase<.36)return 1-phase/.36;
  if(phase<.48)return 0;
  return Math.min(1,(phase-.48)/.44);
}
const ZERO_LOOK=new Float32Array(2);
export function watcherLook(pos,normal,viewer){
  const x=viewer[0]-pos[0],y=viewer[1]-pos[1],z=viewer[2]-pos[2],d=Math.hypot(x,y,z)||1;
  return [(normal[2]*x-normal[0]*z)*.48/d,y*.48/d];
}
export function createWatcher({random=Math.random,findFace,visible}){
  const wait=()=>18+random()*35;
  let eye=null,delay=12+random()*16;
  function reset(){eye=null;delay=12+random()*16;}
  function step(dt,active,origin,dir){
    if(!(dt>0))return;
    if(!active){if(eye){eye=null;delay=wait();}return;}
    if(!eye){
      if((delay-=dt)>0)return;
      const face=findFace(origin,dir,random);
      if(!face){delay=5+random()*7;return;}
      eye={...face,age:0,gaze:0,fade:0,alpha:0,color:random(),look:new Float32Array(watcherLook(face.pos,face.normal,origin))};
      return;
    }
    eye.age+=dt;
    const ray=eye.pos.map((n,i)=>n-origin[i]),d=Math.hypot(...ray);
    if(d>23||d<1.1){eye=null;delay=wait();return;}
    const look=watcherLook(eye.pos,eye.normal,origin),easing=1-Math.exp(-9*dt);
    eye.look[0]+=(look[0]-eye.look[0])*easing;eye.look[1]+=(look[1]-eye.look[1])*easing;
    const aim=d>0&&(ray[0]*dir[0]+ray[1]*dir[1]+ray[2]*dir[2])/d;
    if(!eye.fade){
      eye.gaze=aim>.981&&visible(origin,eye)?eye.gaze+dt:Math.max(0,eye.gaze-2*dt);
      if(eye.gaze>=1.12||eye.age>=18)eye.fade=.001;
    }else eye.fade+=dt;
    eye.alpha=Math.min(1,eye.age/.58)*Math.max(0,1-eye.fade/.66);
    if(eye.fade>=.66){eye=null;delay=wait();}
  }
  return {step,reset,get eye(){return eye;}};
}

export function makeWatcherDraw(gl,link){
  const radius=(EYE_DIAMETER*.5).toFixed(4);
  const p=link(`
    attribute vec2 aCorner;
    uniform mat4 uP,uV;
    uniform vec3 uPos,uNormal;
    varying vec2 vUV;
    void main(){
      vec3 right=vec3(uNormal.z,0.,-uNormal.x);
      vUV=aCorner;
      gl_Position=uP*uV*vec4(uPos+(right*aCorner.x+vec3(0.,aCorner.y*.68,0.))*${radius},1.);
    }`,`
    precision mediump float;
    varying vec2 vUV;
    uniform float uAlpha,uColor,uOpen;
    uniform vec2 uLook;
    void main(){
      // Twelve by eight pixels. Flat color and a one-pixel eyelid, not a glossy sphere.
      vec2 cell=floor(clamp((vUV+1.)*.5,0.,.999)*vec2(12.,8.))-vec2(5.5,3.5);
      float x=abs(cell.x),y=abs(cell.y);
      float lid=max(.50,3.48*uOpen-max(0.,x-2.5)*.77);
      if(y>lid+.46)discard;
      vec3 tint=mix(vec3(.49,.69,.56),vec3(.69,.51,.69),uColor);
      bool rim=x>5.||y>=lid-.67;
      vec3 ink=mix(vec3(.082,.098,.096),vec3(.113,.083,.142),uColor);
      if(rim){
        if(cell.y>0.&&x<5.&&uOpen>.48)ink+=tint*.14;
        if(uOpen<.22&&cell.y>0.)ink+=tint*.12;
        gl_FragColor=vec4(ink,uAlpha);
        return;
      }
      vec3 body=tint*(cell.y>1.?.95:cell.y<-.9?.58:.79)+vec3(.08);
      vec2 aim=floor(uLook*vec2(5.,3.)+.5);
      vec2 d=cell-aim,a=abs(d);
      float metric=max(a.x,a.y)+.56*min(a.x,a.y);
      if(metric<2.99)body=metric<2.04?tint*.78:tint*.41;
      if(a.x<.8&&a.y<2.1)body=vec3(.059,.046,.076);
      if(d.x==-.5&&d.y==.5)body=tint*.71+vec3(.23);
      gl_FragColor=vec4(body,uAlpha);
    }`);
  const u=Object.fromEntries(['uP','uV','uPos','uNormal','uAlpha','uColor','uLook','uOpen'].map(n=>[n,gl.getUniformLocation(p,n)]));
  const a=gl.getAttribLocation(p,'aCorner'),buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  return (eye,projection,view,ox,oz)=>{
    if(!eye||eye.alpha<=0)return;
    gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gl.uniformMatrix4fv(u.uP,false,projection);gl.uniformMatrix4fv(u.uV,false,view);
    gl.uniform3f(u.uPos,eye.pos[0]-ox,eye.pos[1],eye.pos[2]-oz);
    gl.uniform3fv(u.uNormal,eye.normal);gl.uniform2fv(u.uLook,eye.look??ZERO_LOOK);gl.uniform1f(u.uAlpha,eye.alpha);gl.uniform1f(u.uColor,eye.color);
    gl.uniform1f(u.uOpen,eye.open??watcherBlink(eye.age??0));
    gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.depthMask(true);gl.disable(gl.BLEND);
  };
}
