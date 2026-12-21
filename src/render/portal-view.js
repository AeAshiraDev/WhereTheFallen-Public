// Up to three independent cropped remote passes per frame. The surface samples the matching
// screen ray, not a flat picture pasted to a doorway.
import {makePortalTarget} from './portal-target.js?v=native1';
export function makePortalView(gl,program){
  const targets=Array.from({length:3},()=>makePortalTarget(gl));
  const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  const p=program(`
    attribute vec3 aPoint; attribute vec2 aUv;uniform mat4 uProjection,uView;
    varying vec2 vUv;
    void main(){vUv=aUv;gl_Position=uProjection*uView*vec4(aPoint,1.);
      if(gl_Position.w>0.)gl_Position.z=max(gl_Position.z,-gl_Position.w*.9999);}
  `,`
    precision ${precision} float;
    varying vec2 vUv;uniform sampler2D uScene;uniform vec4 uCrop;
    uniform float uLive,uTime,uReady;uniform vec3 uRune;
    void main(){
      if(uLive>.995){gl_FragColor=vec4(texture2D(uScene,(gl_FragCoord.xy-uCrop.xy)/uCrop.zw).rgb,1.);return;}
      float border=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));
      float pulse=.94+.06*sin(uTime*1.6);
      vec3 idle=uRune*mix(.27,1.,uReady);
      vec3 glow=mix(uRune,vec3(1.),.38)*pulse;
      float rim=(1.-smoothstep(.009,.049,border))*mix(.28,.92,uReady);
      vec3 fallback=mix(idle,glow,rim);
      vec3 scene=uLive>0.?texture2D(uScene,(gl_FragCoord.xy-uCrop.xy)/uCrop.zw).rgb:fallback;
      gl_FragColor=vec4(mix(fallback,scene,uLive),1.);
    }
  `);
  const buf=gl.createBuffer(),pos=gl.getAttribLocation(p,'aPoint'),uv=gl.getAttribLocation(p,'aUv');
  const loc=Object.fromEntries(['uProjection','uView','uScene','uCrop','uLive','uTime','uReady','uRune'].map(k=>[k,gl.getUniformLocation(p,k)]));
  function draw(entries,view,projection,ox,oz,now){
    if(!entries.length)return;
    gl.useProgram(p);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
    gl.uniformMatrix4fv(loc.uView,false,view);gl.uniformMatrix4fv(loc.uProjection,false,projection);
    gl.uniform1f(loc.uTime,now%200);
    gl.uniform1i(loc.uScene,0);gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
    for(const {gate:g,texture,rgb,ready,mix} of entries){
      const points=[];
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const a=(u-.5)*g.width;
        points.push(g.cx-ox+g.rx*a,g.y+1+v*g.height,g.cz-oz+g.rz*a,u,v);
      }
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D,texture?.texture??null);gl.uniform1f(loc.uLive,texture?mix??1:0);
      if(texture)gl.uniform4f(loc.uCrop,...texture.origin,...texture.size);
      gl.uniform1f(loc.uReady,ready?1:0);gl.uniform3fv(loc.uRune,rgb);
      gl.drawArrays(gl.TRIANGLES,0,6);
    }
    gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(uv);gl.depthFunc(gl.LESS);
  }
  return {draw,paint:(rect,w,h,now,render,slot=0)=>targets[slot].paint(rect,w,h,now,render),
    idle:now=>targets.forEach(t=>t.idle(now)),release:()=>targets.forEach(t=>t.release())};
}

