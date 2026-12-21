import {cross3,normalize3,voidBasis,voidSwimmerHead,SWIMMER_EYE_DEPTH} from '../mobs/void-swimmer.js?v=2';
const ARMS=7;
const add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(v,s)=>v.map(n=>n*s),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0);
const light=normalize3([-.6,.72,.42]);
export function voidSwimmerMesh(actor,ox=0,oz=0,detail=true,motion=true){
  if(!actor)return null;
  const {front,right,up}=voidBasis(actor.look),{age,phase}=actor;
  const center=[actor.pos[0]-ox,actor.pos[1],actor.pos[2]-oz],out=[];
  const local=(x,y,z)=>center.map((n,i)=>n+right[i]*x+up[i]*y+front[i]*z);
  const shake=voidSwimmerHead(age,phase,actor.approach,motion);
  const c=Math.cos(shake.roll),s=Math.sin(shake.roll);
  const head=(x,y,z)=>local(x*c-y*s+shake.x,x*s+y*c+shake.y,z);
  function solid(a,b,c,ink){
    let normal=normalize3(cross3(sub(b,a),sub(c,a)));
    // Folded low-poly highlights read as dark flesh rather than unlit void.
    const shade=.47+.52*Math.abs(dot(normal,light));
    const rgb=ink.map(v=>v*shade);
    for(const p of [a,b,c])out.push(...p,...rgb,0,0,0);
  }
  // Authored widths, heights and depths are integer model pixels.
  function cuboid(transform,x,y,z,w,h,d,ink){
    const corners=Array.from({length:8},(_,i)=>transform((x+(i&1)*w)/16,(y+((i>>1)&1)*h)/16,(z+((i>>2)&1)*d)/16));
    for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]]){
      solid(corners[a],corners[b],corners[c],ink);solid(corners[a],corners[c],corners[d],ink);
    }
  }
  const hide=[.085,.071,.125], ridge=[.145,.111,.178];
  cuboid(head,-8,-5,-6,16,11,12,hide);
  cuboid(head,-6,6,-5,12,3,10,ridge);
  cuboid(head,-5,-8,-4,10,3,8,hide);
  for(const x of [-8,5]){
    cuboid(head,x,3,6,3,3,1,ridge);
    cuboid(head,x,-5,5,3,4,2,ridge);
    if(detail)cuboid(head,x,7,-3,3,3,3,hide);
  }
  const shellEnd=out.length/9;
  for(let arm=0;arm<ARMS;arm++){
    const angle=arm*2*Math.PI/ARMS,ax=Math.cos(angle),az=Math.sin(angle);
    let joint=[ax*4/16,-6/16,az*4/16];
    const steps=detail?6:4,length=detail?4:6;
    for(let j=0;j<steps;j++){
      const t=(j+1)/steps, wave=Math.sin(age*3.15+phase+arm-t*4)*.31*t;
      const lean=.22+t*.35, dx=ax*lean+az*wave,dz=az*lean-ax*wave-.3*t;
      const along=normalize3([dx,-1,dz]);
      const side=normalize3(cross3(along,[0,0,1])),back=cross3(side,along);
      const frame=(x,y,z)=>local(...add(joint,add(scale(side,x),add(scale(along,y),scale(back,z)))));
      const width=t<.45?3:t<.85?2:1;
      cuboid(frame,-width/2,0,-width/2,width,length,width,j%3===0?ridge:hide);
      joint=add(joint,scale(along,length/16));
    }
  }
  const armsEnd=out.length/9;
  // One eye on the front of the three-dimensional head. The disc faces the viewer;
  // the shell and individual arms still have real depth and terrain occlusion.
  const parts=[[-1,-1],[1,-1],[-1,1],[1,1]];
  for(const i of [0,1,2,2,1,3]){
    const [x,y]=parts[i];
    out.push(...head(x*6/16,y*5/16,SWIMMER_EYE_DEPTH),0,0,0,x,y,1);
  }
  return {vertices:new Float32Array(out),shellEnd,armsEnd};
}
export function makeVoidSwimmerDraw(gl,link){
  const p=link(`
    attribute vec3 aPos,aColor;
    attribute vec2 aEye;
    attribute float aKind;
    uniform mat4 uP,uV;
    varying vec3 vColor;
    varying vec2 vEye;
    varying float vKind;
    void main(){vColor=aColor;vEye=aEye;vKind=aKind;gl_Position=uP*uV*vec4(aPos,1.);}
  `,`
    precision mediump float;
    varying vec3 vColor;
    varying vec2 vEye;
    varying float vKind;
    uniform float uAlpha,uBlink;
    void main(){
      vec3 ink=vColor;
      if(vKind>.5){
        // Hard 12 x 10 texel grid, including the crooked eyelid and pupil.
        vec2 q=floor(clamp((vEye+1.)*.5,0.,.999)*vec2(12.,10.))-vec2(5.5,4.5);
        float x=abs(q.x),y=abs(q.y);
        float lid=max(.55,4.47*uBlink-max(0.,x-2.5)*.92);
        if(y>lid+.46)discard;
        if(x>5.||y>=lid-.78){
          ink=q.y>0.&&uBlink>.54?vec3(.104,.046,.071):vec3(.033,.016,.047);
        }else{
          ink=q.y>1.?vec3(.49,.28,.23):vec3(.37,.155,.162);
          float shard=max(x*.93,y*.87)+min(x,y)*.45;
          if(shard<3.75)ink=vec3(.53,.125,.087);
          if(shard<2.90)ink=vec3(.74,.27,.110);
          if(shard<2.02)ink=vec3(.89,.46,.16);
          bool slit=(abs(q.x+(q.y>1.5?.5:q.y<-1.5?-.5:0.))<1.03)&&y<3.55;
          if(slit)ink=vec3(.034,.012,.048);
          if(q.x==-.5&&q.y==1.5)ink=vec3(.92,.73,.48);
          if((q.x==-4.5&&q.y==-.5)||(q.x==3.5&&q.y==1.5))ink=vec3(.26,.056,.089);
        }
      }
      gl_FragColor=vec4(ink,uAlpha);
    }
  `);
  const u=Object.fromEntries(['uP','uV','uAlpha','uBlink'].map(n=>[n,gl.getUniformLocation(p,n)]));
  const a=['aPos','aColor','aEye','aKind'].map(n=>gl.getAttribLocation(p,n)),buf=gl.createBuffer();
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  return (actor,projection,view,ox,oz,detail)=>{
    if(!actor||actor.alpha<=.005)return 0;
    const mesh=voidSwimmerMesh(actor,ox,oz,detail,!reduced?.matches).vertices;
    gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.DYNAMIC_DRAW);
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(a[i]);gl.vertexAttribPointer(a[i],[3,3,2,1][i],gl.FLOAT,false,36,[0,12,24,32][i]);
    }
    gl.uniformMatrix4fv(u.uP,false,projection);gl.uniformMatrix4fv(u.uV,false,view);
    gl.uniform1f(u.uAlpha,actor.alpha);
    const blink=(actor.age+1.1)%5.9;
    gl.uniform1f(u.uBlink,blink<.62?.20+.80*Math.abs(blink-.31)/.31:1);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);
    if(actor.alpha<.99){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/9);gl.disable(gl.BLEND);
    return mesh.length/27;
  };
}
