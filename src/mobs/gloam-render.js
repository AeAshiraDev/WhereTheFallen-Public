import {actorPointShader,bindRenderCaveBlackout,NO_ACTOR_LIGHTS,FULL_ACTOR_AMBIENT} from '../render/actor-point-light.js?v=shade4';
import {mobWaterFogShader,makeMobWaterFogBinding} from '../render/underwater-fog.js?v=depth3';
import {buildStillwatchMesh,buildBramblebackMesh,STILLWATCH_STRIDE,stillwatchPose} from './gloam-asset.js?v=bramble1';

export function makeStillwatchRenderer(gl,link){
  const lighting=actorPointShader(gl);
  const program=link(`
    attribute vec3 aPosition,aPivot;
    attribute float aPart,aEye;
    uniform mat4 uProjection,uView;
    uniform vec3 uOrigin;
    uniform float uYaw,uDash,uWind,uTilt,uFall;
    uniform mediump float uVariant;
    uniform vec2 uGait;
    varying float vEye;
    ${lighting.varying}
    vec3 pitch(vec3 point,vec3 pivot,float angle){
      vec3 p=point-pivot;
      float c=cos(angle),s=sin(angle);
      return pivot+vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
    }
    void main(){
      vec3 v=aPosition;
      if(aPart>1.5){
        bool arm=aPart<3.5;
        float phase=uGait.x+(mod(aPart,2.0)>0.5?3.1415927:0.0);
        float swing=sin(phase)*uGait.y*mix(0.32,0.73,uDash);
        v=pitch(v,aPivot,arm?(-swing+uWind*1.45):swing);
        if(!arm)v.y+=max(0.0,cos(phase))*uGait.y*.17;
      }else if(aPart>.5){
        float c=cos(uTilt),s=sin(uTilt);
        v.xy=mat2(c,s,-s,c)*(v.xy-aPivot.xy)+aPivot.xy;
      }
      v=pitch(v,vec3(0.0),-uDash*.14-uWind*.10);
      v.y-=uFall*mix(2.72,1.25,uVariant);
      float c=cos(uYaw),s=sin(uYaw);
      vActorPos=vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z)+uOrigin;
      gl_Position=uProjection*uView*vec4(vActorPos,1.0);
      vEye=aEye;
    }`,`
    ${lighting.prefix}precision mediump float;
    ${lighting.fragment}
    ${mobWaterFogShader}
    uniform vec3 uEyeColor;
    uniform mediump float uVariant;
    varying float vEye;
    void main(){
      vec3 base=vec3(.11,.087,.13);float isEye=step(.5,vEye);
      if(uVariant>.5){
        float tone=floor(vEye+.001);
        base=tone<2.5?vec3(.39,.33,.20):tone<3.5?vec3(.28,.48,.24):tone<4.5?vec3(.26,.20,.13):vec3(.76,.65,.39);
        base*=1.0-fract(vEye)*.45;isEye=1.0-step(.1,abs(vEye-1.0));
      }
      vec3 body=applyActorPoint(base,actorPointLight());
      gl_FragColor=vec4(actorCaveColor(mobWaterFog(mix(body,uEyeColor,isEye))),1.0);
    }`);
  const bindWaterFog=makeMobWaterFogBinding(gl,program);
  const night=buildStillwatchMesh(),day=buildBramblebackMesh(),data=new Float32Array(night.length+day.length),buffer=gl.createBuffer();
  data.set(night);data.set(day,night.length);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  const attributes=[['aPosition',3,0],['aPivot',3,12],['aPart',1,24],['aEye',1,28]]
    .map(([key,...info])=>[gl.getAttribLocation(program,key),...info]);
  const u=Object.fromEntries(['uProjection','uView','uOrigin','uYaw','uGait','uDash','uWind','uTilt','uFall','uEyeColor','uVariant','uActorAmbient','uActorLights[0]']
    .map(key=>[key,gl.getUniformLocation(program,key)]));
  const remains=[];
  function draw(projection,view,mobs,ox,oz,probe,inView,fog){
    const now=performance.now();
    for(let i=remains.length-1;i>=0;i--)if(now>=remains[i].end)remains.splice(i,1);
    if(!mobs.length&&!remains.length)return;
    gl.useProgram(program);bindRenderCaveBlackout(gl,program);bindWaterFog(fog);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [index,size,offset] of attributes){
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,STILLWATCH_STRIDE*4,offset);
    }
    gl.uniformMatrix4fv(u.uProjection,false,projection);
    gl.uniformMatrix4fv(u.uView,false,view);
    function drawOne(m){
      if(inView&&!inView(m))return;
      const lamps=probe?.(m,1.38);
      gl.uniform4fv(u['uActorLights[0]'],lamps?.pointLights??NO_ACTOR_LIGHTS);
      gl.uniform3fv(u.uActorAmbient,lamps?.ambientLight??FULL_ACTOR_AMBIENT);
      const {phase,pace,run,wind,attack,death,tilt,eyeLevel}=stillwatchPose(m);
      const eye=eyeLevel*(1-death),charge=wind?Math.min(1,.25+attack):0;
      gl.uniform3f(u.uOrigin,m.x-ox,m.y+(m.navVisualY??0),m.z-oz);
      gl.uniform1f(u.uYaw,m.yaw??0);
      gl.uniform2f(u.uGait,phase%(2*Math.PI),pace);
      gl.uniform1f(u.uDash,Number(run));
      gl.uniform1f(u.uWind,charge);
      gl.uniform1f(u.uTilt,tilt);
      gl.uniform1f(u.uFall,death);
      gl.uniform1f(u.uVariant,m.day?1:0);
      if(m.day)gl.uniform3f(u.uEyeColor,(.58+.42*charge)*eye,(.42-.23*charge)*eye,.10*eye);
      else gl.uniform3f(u.uEyeColor,.94*eye,(.95-charge*.69)*eye,(.82-charge*.68)*eye);
      gl.drawArrays(gl.TRIANGLES,m.day?night.length/STILLWATCH_STRIDE:0,(m.day?day:night).length/STILLWATCH_STRIDE);
    }
    for(const m of mobs)drawOne(m);
    for(const m of remains){m.death=1-(m.end-now)/570;drawOne(m);}
  }
  draw.fade=m=>{
    if(remains.length>=6)remains.shift();
    remains.push({...m,navVisualY:0,stroke:false,dash:0,gaitPace:0,end:performance.now()+570});
  };
  draw.clear=()=>{remains.length=0;};
  draw.dispose=()=>{draw.clear();gl.deleteBuffer(buffer);gl.deleteProgram(program);};
  return draw;
}
