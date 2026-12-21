import {dropBeamOpacity} from '../survival/world-drops.js?v=lootescape1';
const DEATH={height:[.05,.45,5,24,48],alpha:[0,.24,.19,.08,0],width:1};
const NORMAL={height:[.05,.36,1.1,2.1,3.2],alpha:[0,.24,.16,.06,0],width:.65};

export function makeDeathLootBeam(gl,link){
  const program=link(
    'attribute vec3 aPosition;attribute float aGlow,aKind;uniform mat4 uProjection,uView;varying mediump float vGlow,vKind;void main(){gl_Position=uProjection*uView*vec4(aPosition,1.0);vGlow=aGlow;vKind=aKind;}',
    'precision mediump float;varying mediump float vGlow,vKind;void main(){gl_FragColor=vec4(mix(vec3(.92,.96,1.0),vec3(1.0,.76,.28),vKind),vGlow);}',
  );
  const buffer=gl.createBuffer(),pos=gl.getAttribLocation(program,'aPosition'),glow=gl.getAttribLocation(program,'aGlow'),kind=gl.getAttribLocation(program,'aKind');
  const projection=gl.getUniformLocation(program,'uProjection'),view=gl.getUniformLocation(program,'uView');
  const capacity=16*2*4*2*6*5,data=new Float32Array(capacity);
  function draw(items,eye,ox,oz,p,v,deathOn=true,normalOn=false){
    const near=[];
    for(const d of items){
      if(d.death?!deathOn:(!normalOn||dropBeamOpacity(d.age)<=0))continue;
      const dist=(d.x-eye[0])**2+(d.z-eye[2])**2;
      if(dist<=(d.death?96:24)**2)near.push({d,dist});
    }
    near.sort((a,b)=>a.dist-b.dist);
    const sites=[];let n=0,deadSites=0,normalSites=0;
    let marker=0;
    const put=(x,y,z,a)=>{data[n++]=x;data[n++]=y;data[n++]=z;data[n++]=a;data[n++]=marker;};
    for(const {d} of near){
      const death=d.death===true;
      if(death?deadSites>=4:normalSites>=12)continue;
      if(sites.some(s=>Boolean(s.death)===death&&(s.x-d.x)**2+(s.z-d.z)**2<(death?4.84:.64)&&Math.abs(s.y-d.y)<(death?2:.6)))continue;
      sites.push(d);marker=Number(death);if(death)deadSites++;else normalSites++;
      const {height:heights,alpha:opacity,width}=death?DEATH:NORMAL;
      const expiryFade=death?1:dropBeamOpacity(d.age);
      const x=d.x-ox,y=d.y,z=d.z-oz;
      // Camera-facing veil plus a narrower core. Vertex alpha makes both fade into the sky.
      const dx=d.z-eye[2],dz=eye[0]-d.x,len=Math.hypot(dx,dz);
      const ax=len>.01?dx/len:1,az=len>.01?dz/len:0;
      for(const [extent,strength] of [[.42,.60],[.15,1]]){
        for(let h=0;h<heights.length-1;h++)for(const side of [-1,1]){
          const xx=ax*extent*side*width,zz=az*extent*side*width;
          const y0=y+heights[h],y1=y+heights[h+1],a=opacity[h]*strength*expiryFade,b=opacity[h+1]*strength*expiryFade;
          put(x,y0,z,a);put(x+xx,y0,z+zz,0);put(x+xx,y1,z+zz,0);
          put(x,y0,z,a);put(x+xx,y1,z+zz,0);put(x,y1,z,b);
        }
      }
      if(sites.length>=16)break;
    }
    if(!n)return;
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(glow);gl.vertexAttribPointer(glow,1,gl.FLOAT,false,20,12);
    gl.enableVertexAttribArray(kind);gl.vertexAttribPointer(kind,1,gl.FLOAT,false,20,16);
    gl.uniformMatrix4fv(projection,false,p);gl.uniformMatrix4fv(view,false,v);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,n/5);
    gl.depthMask(true);gl.disable(gl.BLEND);gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(glow);gl.disableVertexAttribArray(kind);
  }
  return {draw};
}
