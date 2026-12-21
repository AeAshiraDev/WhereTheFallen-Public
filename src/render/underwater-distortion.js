// World-only refraction. HTML HUD and the separate first-person loadout
// are composited after this pass.
export function makeUnderwaterDistortion(gl,link){
  const program=link(`
    attribute vec2 aPos;
    varying vec2 vTex;
    void main(){
      gl_Position=vec4(aPos,0.,1.);
      vTex=aPos*.5+.5;
    }
  `,`
    precision mediump float;
    uniform sampler2D uScene;
    uniform vec2 uRippleSize;
    uniform float uRippleTime,uRippleStrength;
    varying vec2 vTex;
    void main(){
      vec2 p=(vTex-.5)*vec2(uRippleSize.x/uRippleSize.y,1.);
      float t=uRippleTime;
      vec2 drift=vec2(sin(p.y*15.+sin(p.x*8.+t*.83)*.70-t*1.76),
        sin(p.x*12.-p.y*3.+sin(p.y*8.-t)*.42+t*1.28));
      drift+=.32*vec2(sin(p.y*27.+p.x*7.+t*1.55),sin(p.x*21.+p.y*8.-t*1.32));
      vec2 edge=min(vTex,1.-vTex);
      float soften=smoothstep(0.,.025,min(edge.x,edge.y));
      vec2 warp=drift*(uRippleStrength*soften*uRippleSize.y)/uRippleSize;
      gl_FragColor=texture2D(uScene,clamp(vTex+warp,vec2(.001),vec2(.999)));
    }
  `);
  const a=gl.getAttribLocation(program,'aPos');
  const u=Object.fromEntries(['uScene','uRippleSize','uRippleTime','uRippleStrength'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const quad=gl.createBuffer();
  let tex=null,width=0,height=0;
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  return (w,h,t,strength)=>{
    if(strength<=.00005)return;
    gl.activeTexture(gl.TEXTURE0);
    if(!tex){
      tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    }else gl.bindTexture(gl.TEXTURE_2D,tex);
    if(w!==width||h!==height){
      width=w;height=h;
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    }
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gl.uniform1i(u.uScene,0);gl.uniform2f(u.uRippleSize,w,h);
    gl.uniform1f(u.uRippleTime,t%600);gl.uniform1f(u.uRippleStrength,strength);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  };
}
