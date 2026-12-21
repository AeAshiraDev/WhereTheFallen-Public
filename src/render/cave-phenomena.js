// Cave signs are depth-tested effects, with no physical blocks or timed mesh rebuilds.
export function caveSignPosition(sign,time){
  const t=time+sign.phase;
  const drift=sign.kind==='wisp'?1:0;
  return [sign.x+.5+Math.sin(t*1.19)*.17*drift,
    sign.y+.47+Math.sin(t*1.54)*.16*drift,
    sign.z+.5+Math.cos(t*.94)*.17*drift];
}
import {CAVE_LIGHT_COLORS} from '../world/cave-light-colors.js?v=1';
import {caveBlackoutAt} from './cave-blackout.js?v=7';
export function makeCavePhenomena(gl,link){
  const p=link(`
    attribute vec2 aCorner;
    uniform mat4 uP,uV;
    uniform vec3 uPos;
    uniform vec2 uSize;
    varying vec2 vUV;
    void main(){
      vUV=aCorner;
      vec4 center=uV*vec4(uPos,1.);
      gl_Position=uP*(center+vec4(aCorner*uSize,0.,0.));
    }`,`
    precision mediump float;
    varying vec2 vUV;
    uniform vec3 uTint;
    uniform float uTime,uOpacity,uForm;
    uniform mediump float uKind;
    float soft(float v,float a,float b){return 1.-smoothstep(a,b,v);}
    vec2 rotate(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
    void main(){
      vec2 v=vUV;
      float t=uTime,energy=0.,white=0.;

      if(uKind<.5&&uForm>.5){
        // Ice orbits and rose twins read differently even in silhouette.
        if(uForm<1.5){
          vec2 q=rotate(v,t*.48);
          float d=abs(q.x)*.82+abs(q.y);
          white=soft(abs(d-.12),.026,.073)*.78;
          energy=soft(length(v),.13,.62)*.25;
          for(int i=0;i<4;i++){
            float a=t*1.28+float(i)*1.570796;
            vec2 p=v-vec2(cos(a)*.50,sin(a)*.32);
            energy+=soft(abs(p.x)+abs(p.y),.031,.114)*.86;
          }
        }else{
          for(int i=0;i<2;i++){
            float side=float(i)*2.-1.;
            vec2 p=v-vec2(side*(.25+.075*sin(t*1.4)),side*.14*cos(t*1.4));
            energy+=soft(length(p*vec2(1.2,.89)),.12,.42)*.64;
            white+=soft(length(p*vec2(1.45,1.08)),.047,.16)*.75;
          }
        }
      }else if(uKind<.5){
        // Hot core, crooked tongue and distinct rising embers.
        vec2 f=vec2(v.x*(1.22+.44*max(v.y,0.))+sin(v.y*7.-t*2.4)*max(v.y,0.)*.23,v.y-.10);
        float taper=max(0.,f.y)*.40;
        float flame=soft(length(vec2(f.x*(1.+taper*2.),f.y*.79)),.16,.50);
        float core=soft(length(v*vec2(1.63,1.34)+vec2(0.,.06)),.06,.24);
        float halo=soft(length(v*vec2(.96,.89)),.18,.93);
        energy=(flame*.54+halo*.28)*(1.+.10*sin(t*4.2));
        white=core*.92;
        for(int i=0;i<3;i++){
          float j=float(i),h=fract(t*.34+j*.344);
          float point=soft(length(v-vec2(sin(j*8.+t*1.7)*.39*h,h*.81)),.023,.068);
          energy+=point*(1.-h)*.64;
        }
      }else if(uKind<1.5){
        // A broken amber seam with pieces that slowly turn around it.
        vec2 q=rotate(v,.34+.17*sin(t*.66));
        float crack=q.x+.08*sin(q.y*12.)+.044*cos(q.y*25.);
        float fade=soft(abs(q.y),.38,.80);
        energy=soft(abs(crack),.025,.15)*fade*.41;
        white=soft(abs(crack),.010,.035)*fade*.57;
        for(int i=0;i<5;i++){
          float a=float(i)*1.2566+t*.73;
          vec2 k=rotate(v-vec2(cos(a)*.69,sin(a)*.41),a);
          float d=abs(k.x)*1.05+abs(k.y)*1.63;
          energy+=soft(d,.089,.127)*smoothstep(.042,.086,d)*.84;
        }
      }else if(uKind>2.5){
        // A slow-pulsing angular sigil, not a flash or a light source.
        vec2 q=floor(v*12.+.5)/12.;
        float ring=soft(abs(abs(q.x)+abs(q.y)-.67),.048,.095);
        float spine=soft(abs(q.x),.03,.09)*soft(abs(q.y+.05),.27,.41);
        float horns=soft(abs(abs(q.x)-abs(q.y+.16)),.019,.079)*soft(abs(q.x),.24,.37);
        energy=(ring*.56+spine*.61+horns*.45)*(.83+.17*sin(t*2.1));
        white=(spine+ring*.48)*.38;
      }else{
        // Reverse ash: particles converge upward, then blink out one by one.
        for(int i=0;i<15;i++){
          float j=float(i),h=fract(j*.191+t*.19),a=j*2.399+t*(.58+h*.42);
          vec2 mid=vec2(sin(a)*(.73-.52*h),h*1.66-.84);
          vec2 q=abs(v-mid);
          float dotLight=soft(q.x+q.y*.77,.014,.047);
          energy+=dotLight*sin(h*3.14159)*(.46+.40*sin(j*3.+t*2.));
        }
      }
      vec3 rgb=(uTint*energy+vec3(.95,.95,1.)*white)*uOpacity*soft(length(v),.81,1.02);
      gl_FragColor=vec4(rgb,0.);
    }`);
  const u=Object.fromEntries(['uP','uV','uPos','uSize','uTint','uTime','uOpacity','uKind','uForm'].map(n=>[n,gl.getUniformLocation(p,n)]));
  const a=gl.getAttribLocation(p,'aCorner'),quad=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  return (signs,projection,view,ox,oz,viewer,time,darkWave)=>{
    if(!signs.length)return;
    let draws=0;
    const bind=()=>{
      gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      gl.uniformMatrix4fv(u.uP,false,projection);gl.uniformMatrix4fv(u.uV,false,view);
      gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.depthMask(false);
    };
    for(const f of signs){
      if(f.kind==='fracture')continue;
      const [x,y,z]=caveSignPosition(f,time),d=Math.hypot(x-viewer[0],y-viewer[1],z-viewer[2]);
      const visibility=1-caveBlackoutAt(darkWave,x,y,z);
      if(d<.39||d>29||visibility<=0)continue;
      if(!draws++){
        bind();gl.blendFunc(gl.ONE,gl.ONE);
      }
      gl.uniform3f(u.uPos,x-ox,y,z-oz);
      gl.uniform1f(u.uTime,time%384+f.phase);
      gl.uniform1f(u.uOpacity,Math.min(1,(d-.39)*2.6,(29-d)*.16)*visibility);
      if(f.kind==='wisp'){
        gl.uniform1f(u.uKind,0);
        gl.uniform1f(u.uForm,f.type==='witchglass_ice'?1:f.type==='witchglass_rose'?2:0);
        gl.uniform2f(u.uSize,.43,.51);
        gl.uniform3fv(u.uTint,CAVE_LIGHT_COLORS[f.type]?.rgb??CAVE_LIGHT_COLORS.witchglass_violet.rgb);
      }else if(f.kind==='rune'){
        gl.uniform1f(u.uKind,3);gl.uniform2f(u.uSize,.42,.42);gl.uniform3f(u.uTint,.52,.76,1.);
      }else if(f.kind==='rift'){
        gl.uniform1f(u.uKind,1);gl.uniform2f(u.uSize,.47,.57);gl.uniform3f(u.uTint,1.,.56,.21);
      }else{
        gl.uniform1f(u.uKind,2);gl.uniform2f(u.uSize,.47,.76);gl.uniform3f(u.uTint,.60,.73,.98);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(draws>=24)break;
    }
    if(draws){gl.depthMask(true);gl.disable(gl.BLEND);}
  };
}
