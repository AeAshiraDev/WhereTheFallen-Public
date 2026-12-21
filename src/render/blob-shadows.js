const corners=[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]];

// Clip the footprint to each receiving block so a ledge never casts into air.
export function appendBlob(out,x,y,z,r,ox,oz,surface,strength=1){
  for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)
    for(let b=Math.floor(z-r);b<=Math.floor(z+r);b++){
      const top=surface(a,y,b),gap=Math.max(0,y-top);
      if(!Number.isFinite(top)||gap>=3)continue;
      const alpha=.62*strength*(1-gap/3)**2;
      for(const [i,j] of corners)out.push(a-ox+i,top+.004,b-oz+j,(a+i-x)/r,(b+j-z)/r,alpha);
    }
}

export function makeBlobShadows(gl,link){
  const program=link(`
    attribute vec3 pos,blob;
    uniform mat4 projection,view;
    varying mediump vec3 data;
    void main(){data=blob;gl_Position=projection*view*vec4(pos,1.);}
  `,`
    precision mediump float;
    varying mediump vec3 data;
    void main(){
      float t=max(0.,1.-dot(data.xy,data.xy));
      gl_FragColor=vec4(0.,0.,0.,data.z*t*(.6+.4*t));
    }
  `);
  const buffer=gl.createBuffer(),attrs=['pos','blob'].map(k=>gl.getAttribLocation(program,k));
  const uniforms=['projection','view'].map(k=>gl.getUniformLocation(program,k));
  const rows=[];
  return {rows,draw(projection,view){
    if(!rows.length)return;
    gl.useProgram(program);
    gl.uniformMatrix4fv(uniforms[0],false,projection);
    gl.uniformMatrix4fv(uniforms[1],false,view);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rows),gl.STREAM_DRAW);
    attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12);});
    gl.enable(gl.DEPTH_TEST);gl.depthMask(false);
    // Multiply ground RGB by (1 - shadow) and keep canvas alpha intact.
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);
    gl.drawArrays(gl.TRIANGLES,0,rows.length/6);
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0,0);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.BLEND);gl.depthMask(true);
    for(const a of attrs)gl.disableVertexAttribArray(a);
    rows.length=0;
  }};
}
