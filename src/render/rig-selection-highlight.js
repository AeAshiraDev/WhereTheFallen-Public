// Dedicated review overlay: screen-width triangle ribbons and faint stripes
// on selected faces. Both passes use the depth already written by the scene.
export function makeRigSelectionHighlight(gl,link){
  const edgeProgram=link(
    `attribute vec3 aStart,aEnd;
    attribute vec2 aSide;
    uniform mat4 uProjection,uView;
    uniform vec2 uViewport;
    uniform float uWidth;
    varying float vSide;
    void main(){
      vec4 a=uProjection*uView*vec4(aStart,1.0),b=uProjection*uView*vec4(aEnd,1.0);
      float da=a.z+a.w,db=b.z+b.w;
      if(da<0.0&&db<0.0){gl_Position=vec4(0,0,-2,1);vSide=0.;return;}
      if(da<0.0)a=mix(a,b,da/(da-db));
      if(db<0.0)b=mix(b,a,db/(db-(a.z+a.w)));
      vec2 d=(b.xy/b.w-a.xy/a.w)*uViewport;
      vec2 n=vec2(-d.y,d.x)/max(length(d),1.e-4);
      vec4 p=mix(a,b,aSide.x);
      p.xy+=n*aSide.y*uWidth/uViewport*p.w;
      vSide=aSide.y;gl_Position=p;
    }`,
    `precision mediump float;uniform vec3 uColor;uniform float uAlpha;varying float vSide;
    void main(){gl_FragColor=vec4(uColor,uAlpha*(1.-smoothstep(.52,1.,abs(vSide))));}`);
  const faceProgram=link(
    `attribute vec3 aPoint;uniform mat4 uProjection,uView;varying vec2 vGlint;
    void main(){
      gl_Position=uProjection*uView*vec4(aPoint,1.0);
      vGlint=vec2(dot(aPoint,vec3(2.6,3.6,2.1)),dot(aPoint,vec3(-3.4,1.9,2.8)));
    }`,
    `precision mediump float;uniform float uTime;uniform vec3 uColor;varying vec2 vGlint;
    float shimmer(float phase,float width){
      return 1.0-smoothstep(width*.22,width,abs(fract(phase)-.5));
    }
    void main(){
      // Close-spaced translucent layers guarantee a readable glint even
      // across one block face, rather than waiting for a wide beam.
      float a=shimmer(vGlint.x-uTime*.60+.11,.19);
      float b=shimmer(vGlint.y+uTime*.36+.33,.22);
      float crest=.67*a+.33*b;
      vec3 lilac=mix(vec3(.57,.34,.92),uColor,.15);
      vec3 glint=mix(lilac,vec3(.82,.72,1.0),crest*.88);
      gl_FragColor=vec4(glint,.048+.15*crest);
    }`);
  function locations(p,attrs,uniforms){
    return {p,attrs:attrs.map(n=>gl.getAttribLocation(p,n)),u:Object.fromEntries(uniforms.map(n=>[n,gl.getUniformLocation(p,n)]))};
  }
  const edge=locations(edgeProgram,['aStart','aEnd','aSide'],['uProjection','uView','uViewport','uWidth','uColor','uAlpha']);
  const face=locations(faceProgram,['aPoint'],['uProjection','uView','uColor','uTime']);
  const slots=[{buffer:gl.createBuffer()},{buffer:gl.createBuffer()}],faceBuffer=gl.createBuffer();
  let cachedFaces=null;
  const corners=[0,-1,0,1,1,1,0,-1,1,1,1,-1];
  function setup(pass,projection,view,color){
    gl.useProgram(pass.p);
    gl.uniformMatrix4fv(pass.u.uProjection,false,projection);
    gl.uniformMatrix4fv(pass.u.uView,false,view);
    gl.uniform3fv(pass.u.uColor,color);
  }
  function bind(pass,buffer,sizes,stride){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    let offset=0;
    for(let i=0;i<sizes.length;i++){
      const a=pass.attrs[i];gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,sizes[i],gl.FLOAT,false,stride,offset);
      offset+=4*sizes[i];
    }
  }
  return function draw(lines,faces,projection,view,color,viewport,scale,time,hover=false){
    const slot=slots[Number(hover)];
    const depth=gl.isEnabled(gl.DEPTH_TEST),blend=gl.isEnabled(gl.BLEND),cull=gl.isEnabled(gl.CULL_FACE);
    const fn=gl.getParameter(gl.DEPTH_FUNC),write=gl.getParameter(gl.DEPTH_WRITEMASK);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
    gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    if(faces?.length){
      setup(face,projection,view,color);bind(face,faceBuffer,[3],12);
      if(cachedFaces!==faces){gl.bufferData(gl.ARRAY_BUFFER,faces,gl.STATIC_DRAW);cachedFaces=faces;}
      gl.uniform1f(face.u.uTime,time);gl.drawArrays(gl.TRIANGLES,0,faces.length/3);
    }
    setup(edge,projection,view,color);bind(edge,slot.buffer,[3,3,2],32);
    if(slot.lines!==lines){
      const vertices=new Float32Array(lines.length*8);
      for(let i=0,k=0;i<lines.length;i+=6)for(let j=0;j<12;j+=2,k+=8){
        vertices.set(lines.subarray(i,i+6),k);vertices[k+6]=corners[j];vertices[k+7]=corners[j+1];
      }
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);slot.lines=lines;
    }
    gl.uniform2fv(edge.u.uViewport,viewport);
    gl.uniform1f(edge.u.uWidth,(hover?1.6:3.0)*scale);
    gl.uniform1f(edge.u.uAlpha,hover?.77:.86);
    gl.drawArrays(gl.TRIANGLES,0,lines.length);
    for(const a of new Set([...edge.attrs,...face.attrs]))gl.disableVertexAttribArray(a);
    gl.depthMask(write);gl.depthFunc(fn);
    if(cull)gl.enable(gl.CULL_FACE);
    if(!blend)gl.disable(gl.BLEND);if(!depth)gl.disable(gl.DEPTH_TEST);
  };
}
