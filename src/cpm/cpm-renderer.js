import {actorSource,unlitSun} from '../render/gl-profile.js?v=1';
import {cpmStridePhase as referencePhase} from './cpm-stride.js?v=1';
import {actorPointShader,bindRenderCaveBlackout,NO_ACTOR_LIGHTS,NO_ACTOR_DAYLIGHT,FULL_ACTOR_AMBIENT} from '../render/actor-point-light.js?v=avatar-sun1';
import { shadowUniforms, shadowShaderPrefix } from '../render/sun-shadow.js?v=hullcorner1-pcf1';
import { createIdleMixer } from './cpm-animation.js?v=cpmspeed1';
import { createPoseBlend, orbitHeadYaw } from './pose-blend.js?v=step1';
import {avatarArmPitch,avatarArmYaw} from '../player/held-block.js?v=straightlimb1';
import {DEFAULT_SKIN, fetchSkin, normalizeSkin, skinIsSlim, skinLabel} from '../player/player-skins.js?v=collection2';
import {animateVanillaRig} from '../player/vanilla-rig.js?v=straightlimb1';

// CPM project geometry. Addon physics and effects are not evaluated.
import { makePlayerClipSampler, playerChannels } from '../player/vanilla-animations.js?v=straightlimb1';

const identity = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function multiply(a,b) {
  const out=new Array(16);
  for(let c=0;c<16;c+=4){
    const b0=b[c],b1=b[c+1],b2=b[c+2],b3=b[c+3];
    for(let r=0;r<4;r++)out[c+r]=0+a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3;
  }
  return out;
}
function transform(m,p) { return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]; }
function partMatrix(part, state) {
  const p=state ? {x:state.pos[0],y:state.pos[1],z:state.pos[2]} : part.pos||{};
  const r=state ? {x:state.rotation[0],y:state.rotation[1],z:state.rotation[2]} : part.rotation||{};
  const s=state ? {x:state.scale[0],y:state.scale[1],z:state.scale[2]} : part.rscale||{};
  const rx=(r.x||0)*Math.PI/180, ry=(r.y||0)*Math.PI/180, rz=(r.z||0)*Math.PI/180;
  const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  const t=identity(); t[12]=p.x||0;t[13]=p.y||0;t[14]=p.z||0;
  const x=[1,0,0,0, 0,cx,sx,0, 0,-sx,cx,0, 0,0,0,1];
  const y=[cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1];
  const z=[cz,sz,0,0, -sz,cz,0,0, 0,0,1,0, 0,0,0,1];
  const scale=identity();scale[0]=s.x??1;scale[5]=s.y??1;scale[10]=s.z??1;
  return multiply(multiply(multiply(multiply(t,z),y),x),scale);
}
const faces = [
  ['east', [[1,0,1],[1,0,0],[1,1,0],[1,1,1]],.82],
  ['west', [[0,0,0],[0,0,1],[0,1,1],[0,1,0]],.74],
  ['south',[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],.88],
  ['north',[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],.78],
  ['down', [[1,1,0],[0,1,0],[0,1,1],[1,1,1]],.6],
  ['up',   [[1,0,1],[0,0,1],[0,0,0],[1,0,0]],1],
];
function defaultUV(p,face) {
  const t=Math.abs(p.textureSize||1), u=(p.u||0)*t,v=(p.v||0)*t, w=Math.ceil(Math.abs(p.size.x||0)*t),h=Math.ceil(Math.abs(p.size.y||0)*t),d=Math.ceil(Math.abs(p.size.z||0)*t);
  switch(face){
    case 'west':return {sx:u,sy:v+d,ex:u+d,ey:v+d+h,rot:'0'};
    case 'north':return {sx:u+d,sy:v+d,ex:u+d+w,ey:v+d+h,rot:'0'};
    case 'east':return {sx:u+d+w,sy:v+d,ex:u+d+w+d,ey:v+d+h,rot:'0'};
    case 'south':return {sx:u+d+w+d,sy:v+d,ex:u+d+w+d+w,ey:v+d+h,rot:'0'};
    case 'up':return {sx:u+d,sy:v,ex:u+d+w,ey:v+d,rot:'0'};
    default:return {sx:u+d+w,sy:v+d,ex:u+d+w+w,ey:v,rot:'0'};
  }
}
export function makeGeometry(config, poses = new Map(), options = {}) {
  const vertices=[], glowVertices=[]; const tw=config.skinSize?.x||64, th=config.skinSize?.y||64;
  const firstPerson=options.firstPerson===true;
  const leftHand=options.leftHand===true;
  const body = {
    head:[[-4,-8,-4],[8,8,8],[0,0],[32,0],.5], body:[[-4,0,-2],[8,12,4],[16,16],[16,32],.25],
    right_arm:[[-3,-2,-2],[4,12,4],[40,16],[40,32],.25], left_arm:[[-1,-2,-2],[4,12,4],[32,48],[48,48],.25],
    right_leg:[[-2,0,-2],[4,12,4],[0,16],[0,32],.25], left_leg:[[-2,0,-2],[4,12,4],[16,48],[0,48],.25],
  };
  let headRanges=null;
  const roots={head:[0,0,0],body:[0,0,0],left_arm:[5,2,0],right_arm:[-5,2,0],left_leg:[2,12,0],right_leg:[-2,12,0]};
  function visit(part,parent,visible=true) {
    if(!visible)return;const state=poses.get(part.storeID);
    const shown=state?.visible??(part.show!==false&&part.hidden!==true);
    // An invisible parent suppresses every child in the original traversal.
    if(!shown)return;
    let animated=state;
    if(part.bbBone&&options.bbFrame){
      const vector=o=>[o?.x??0,o?.y??0,o?.z??0];
      const pos=vector(part.pos),rot=vector(part.rotation);
      const scale=part.rscale?[part.rscale.x??1,part.rscale.y??1,part.rscale.z??1]:[1,1,1];
      const bb=playerChannels(options.bbFrame,part.bbBone,{position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]});
      animated={pos:pos.map((n,i)=>n+bb.position[i]),rotation:rot.map((n,i)=>n+bb.rotation[i]*180/Math.PI),scale:scale.map((n,i)=>n*bb.scale[i])};
    }
    const matrix=multiply(parent,partMatrix(part,animated));
    const size=part.size;
    if(shown && size && (size.x||size.y||size.z)) {
      const off=part.offset||{}, sc=part.scale||{}, inflate=part.mcScale||0;
      const origin=[(off.x||0)-inflate,(off.y||0)-inflate,(off.z||0)-inflate];
      const extent=[(size.x||0)*(sc.x??1)+2*inflate,(size.y||0)*(sc.y??1)+2*inflate,(size.z||0)*(sc.z??1)+2*inflate];
      const textured=part.texture!==false;
      const color=(part.recolor || !textured) ? (Number.parseInt(part.color||'ffffff',16) || 0) : 0xffffff;
      const tint=state && (part.recolor||!textured) ? state.color.map(c=>c/255) : [((color>>16)&255)/255,((color>>8)&255)/255,(color&255)/255];
      const transformed=new Array(8),mirrored=part.mirror&&!part.faceUV,dest=part.glow?glowVertices:vertices;
      for(const [name,corners,shade] of faces) {
        const uvFace=part.javaSkinUV?(name==='west'?'east':name==='east'?'west':name):name;
        const bb=part.bbUV?.[name];
        if(part.bbUV&&!bb)continue;
        const uv=bb?{}:part.faceUV ? part.faceUV[name] : defaultUV(part,uvFace);
        if(!uv) continue;
        const turns=((Math.round(Number(uv.rot||0)/90)%4)+4)%4;
        for(const index of [0,1,2,0,2,3]){
          const c=corners[index],key=c[0]+2*c[1]+4*c[2];
          const v=transformed[key]??(transformed[key]=transform(matrix,[origin[0]+extent[0]*(mirrored?1-c[0]:c[0]),origin[1]+extent[1]*c[1],origin[2]+extent[2]*c[2]]));
          const uvIndex=part.faceUV?(index+turns+3)%4:(index+3)%4;
          const farU=uvIndex!==0&&uvIndex!==1;
          const u=farU!==!!part.javaSkinUV?uv.ex:uv.sx,texV=uvIndex!==0&&uvIndex!==3?uv.ey:uv.sy;
          dest.push(v[0]/16,-v[1]/16+1.5,v[2]/16,(bb?bb[index][0]:u)/tw,(bb?bb[index][1]:texV)/th,part.glow?1:shade,tint[0],tint[1],tint[2],textured?1:0);
        }
      }
    }
    for(const child of part.children||[]) visit(child,matrix,shown);
  }
  for(const root of config.elements||[]) {
    if(!Object.hasOwn(roots,root.id)) continue;
    if(firstPerson && root.id!==(leftHand?'left_arm':'right_arm')) continue;
    const base=identity(), pos=roots[root.id];base[12]=options.vanillaBody&&!firstPerson?-pos[0]:pos[0];base[13]=pos[1];base[14]=pos[2];
    if(config.vanillaModel) {
      const custom=config.vanillaModel.pivots[root.id];
      base[12]=custom[0];base[13]=custom[1];base[14]=custom[2];
      if(firstPerson)base[12]-=leftHand?-5:5;
    }
    if(options.vanillaCrouch&&!firstPerson){
      if(root.id==='head'||root.id==='body')base[13]+=root.id==='head'?4.2:3.2;
      else if(root.id.endsWith('_arm'))base[13]+=3.2;
      else if(root.id.endsWith('_leg')){base[13]+=.2;base[14]+=4;}
    }
    let rootPart=root, rootState=poses.get(root.storeID);
    if(root.id==='head' && options.headRotation) {
      if(rootState) rootState={...rootState,rotation:[rootState.rotation[0]+options.headRotation.pitch,rootState.rotation[1]+options.headRotation.yaw,rootState.rotation[2]]};
      else rootPart={...root,rotation:{
        x:(root.rotation?.x||0)+(options.headRotation.pitch||0),
        y:(root.rotation?.y||0)+(options.headRotation.yaw||0),
        z:root.rotation?.z||0,
      }};
    }
    const rootDelta=options.rootMotion?.[root.id]??0;
    if(rootDelta){
      if(rootState&&options.additiveArms&&root.id.endsWith('_arm')){
        rootState={...rootState,rotation:[rootState.rotation[0]+rootDelta,rootState.rotation[1],rootState.rotation[2]]};
      }else if(!rootState)rootPart={...rootPart,rotation:{...rootPart.rotation,x:(rootPart.rotation?.x||0)+rootDelta}};
    }
    if(options.vanillaRig?.[root.id]){
      const rig=options.vanillaRig[root.id];
      base[12]+=rig.x;base[13]+=rig.y;base[14]+=rig.z;
      rootPart={...rootPart,rotation:{x:(rootPart.rotation?.x??0)+rig.rx*180/Math.PI,y:(rootPart.rotation?.y??0)+rig.ry*180/Math.PI,z:(rootPart.rotation?.z??0)+rig.rz*180/Math.PI},rscale:rig.bbScale?{x:rig.bbScale[0],y:rig.bbScale[1],z:rig.bbScale[2]}:rootPart.rscale};
    }
    if(!options.vanillaRig&&options.vanillaPlayer && root.id==='right_arm')
      rootPart={...rootPart,rotation:{...rootPart.rotation,y:avatarArmYaw(options.vanillaPlayer,false)*180/Math.PI}};
    const matrix=multiply(base,partMatrix(rootPart,rootState));
    const head=root.id==='head'?[vertices.length/10,glowVertices.length/10]:null;
    if (!firstPerson && options.vanillaBody && root.show!==false) {
      const [o,baseSize,uv,over,inflate]=body[root.id];
      const arm=root.id.endsWith('_arm'), slim=arm&&config.skinType==='slim';
      const d=slim?[3,12,4]:baseSize;
      const slimX=slim&&root.id==='right_arm'?-2:o[0];
      const offset=arm?[-slimX-d[0],o[1],o[2]]:o;
      const cube={javaSkinUV:config.javaSkinUV,offset:{x:offset[0],y:offset[1],z:offset[2]},size:{x:d[0],y:d[1],z:d[2]},u:uv[0],v:uv[1]};
      visit(cube,matrix,true);
      visit({...cube,u:over[0],v:over[1],mcScale:inflate},matrix,true);
    }
    // A root's `show` value controls its vanilla geometry, not its children.
    if(firstPerson && root.show!==false) {
      const slim=config.skinType==='slim', width=slim?3:4;
      const offset=leftHand?-1:(slim?-2:-3);
      const arm={javaSkinUV:config.javaSkinUV,show:true,hidden:false,texture:true,textureSize:1,offset:{x:offset,y:-2,z:-2},size:{x:width,y:12,z:4},
        u:leftHand?32:40,v:leftHand?48:16};
      visit(arm,matrix);
      visit({...arm,u:leftHand?48:40,v:leftHand?48:32,mcScale:.25},matrix);
    }
    for(const child of root.children||[]) visit(child,matrix);
    if(head)headRanges=[[head[0],vertices.length/10],[head[1],glowVertices.length/10]];
  }
  const data=new Float32Array(vertices.length+glowVertices.length);data.set(vertices);data.set(glowVertices,vertices.length);
  return {headRanges,data,normalCount:vertices.length/10,glowCount:glowVertices.length/10};
}
function shader(gl,type,source) { const s=gl.createShader(type);gl.shaderSource(s,actorSource(gl,type,source));gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(message);}return s; }
function handAnchor(data) {
  const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<data.length;i+=10) for(let axis=0;axis<3;axis++) {
    min[axis]=Math.min(min[axis],data[i+axis]);max[axis]=Math.max(max[axis],data[i+axis]);
  }
  return data.length ? [(min[0]+max[0])/2,max[1],(min[2]+max[2])/2] : [0,0,0];
}
function heldArmAlignment(data,left){
  const view=identity();
  if(!data.length)return view;
  let loX=Infinity,hiX=-Infinity,loY=Infinity,hiY=-Infinity,loZ=Infinity,hiZ=-Infinity;
  for(let i=0;i<data.length;i+=10){
    loX=Math.min(loX,data[i]);hiX=Math.max(hiX,data[i]);
    loY=Math.min(loY,data[i+1]);hiY=Math.max(hiY,data[i+1]);
    loZ=Math.min(loZ,data[i+2]);hiZ=Math.max(hiZ,data[i+2]);
  }
  const x=(loX+hiX)*.5+(left?-.3125:.3125),y=1.375-(loY+(hiY-loY)*.12);
  view[12]=(left?.0625:-.0625)-x;
  view[13]=.54-y;
  view[14]=-.09-(loZ+(hiZ-loZ)*.14);
  return view;
}

// Minecraft Java 26.3 empty right hand: camera-space swing, then the arm's model-part pivot.
export function vanillaHandPose(swing, walkPhase = 0, walkAmount = 0) {
  const rad = Math.PI / 180;
  const translation = (x,y,z) => { const m=identity();m[12]=x;m[13]=y;m[14]=z;return m; };
  const rx = a => { const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; };
  const ry = a => { const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; };
  const rz = a => { const c=Math.cos(a),s=Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; };
  const p=Math.max(0,Math.min(1,swing)), root=Math.sqrt(p)*Math.PI;
  const arc=Math.sin(root), wave=Math.sin(walkPhase)*walkAmount;
  return [
    translation(.5*wave,-Math.abs(Math.cos(walkPhase)*walkAmount),0),
    rz(3*rad*wave),rx(5*rad*Math.abs(Math.cos(walkPhase-.2)*walkAmount)),
    translation(.64000005-.3*arc,-.6+.4*Math.sin(2*root),-.71999997-.4*Math.sin(p*Math.PI)),
    ry((45+70*arc)*rad),rz(-20*rad*Math.sin(p*p*Math.PI)),
    translation(-1,3.6,3.5),rz(120*rad),rx(200*rad),ry(-135*rad),translation(5.6,0,0),
    translation(-5/16,2/16,0),rz(.1),
  ].reduce(multiply);
}

export async function loadCpmRenderer(gl, project, options = {}) {
  const config=project.config, image=await createImageBitmap(project.skin);
  const skinWidth=image.width,skinHeight=image.height;
  if(!config.skinSize) config.skinSize={x:image.width,y:image.height};
  const handOnly=options.handOnly===true, vanillaPose=options.vanillaPose===true;
  const vanillaBody=options.vanillaBody===true;
  let {data,normalCount,glowCount,headRanges}=handOnly ? {data:new Float32Array(),normalCount:0,glowCount:0} : makeGeometry(config,new Map(),{vanillaBody});
  const mixer=createIdleMixer(config);
  const handMixer=createIdleMixer(config);
  const legacyBlend=createPoseBlend(), legacyParts=new Map();
  const each=items=>{for(const p of items ?? []){if(p.storeID!==undefined)legacyParts.set(p.storeID,p);each(p.children);}};each(config.elements);
  let knownPoseIds=new Set();
  function blendLegacy(poses,mode,time){
    legacyBlend.select(mode,time);
    for(const id of poses.keys())knownPoseIds.add(id);
    const fields=['x','y','z'];
    const nodes=[...knownPoseIds].map(id=>{const p=legacyParts.get(id),s=poses.get(id);const pos=s?.pos??fields.map(k=>p?.pos?.[k]??0),rot=(s?.rotation??fields.map(k=>p?.rotation?.[k]??0)).map(a=>a*Math.PI/180),scale=s?.scale??fields.map(k=>p?.rscale?.[k]??1);return {id,px:pos[0],py:pos[1],pz:pos[2],rx:rot[0],ry:rot[1],rz:rot[2],scaleX:scale[0],scaleY:scale[1],scaleZ:scale[2]};});
    for(const p of legacyBlend.sample(nodes,time)){
      const part=legacyParts.get(p.id),s=poses.get(p.id)??{visible:!part?.hidden,color:[255,255,255]};
      poses.set(p.id,{...s,pos:[p.px,p.py,p.pz],rotation:[p.rx,p.ry,p.rz].map(a=>a*180/Math.PI),scale:[p.scaleX,p.scaleY,p.scaleZ]});
    }
    return poses;
  }
  const baseHand=makeGeometry(config,new Map(),{firstPerson:true});
  const initialHands=handMixer.sample(0,false,'hand');
  let hand=makeGeometry(config,initialHands,{firstPerson:true});
  const baseLeftHand=makeGeometry(config,new Map(),{firstPerson:true,leftHand:true});
  let leftHand=makeGeometry(config,initialHands,{firstPerson:true,leftHand:true});
  const hasHand=baseHand.data.length>0 || hand.data.length>0;
  const hasLeftHand=baseLeftHand.data.length>0 || leftHand.data.length>0;
  const rightAlignment=vanillaPose?identity():heldArmAlignment(baseHand.data.length?baseHand.data:hand.data,false);
  const leftAlignment=vanillaPose?identity():heldArmAlignment(baseLeftHand.data.length?baseLeftHand.data:leftHand.data,true);
  const anchor=handAnchor(baseHand.data.length ? baseHand.data : hand.data);
  let lastTime=-Infinity, lastStanding=null, lastWalking=null, lastHeadYaw=null, lastHeadPitch=null;
  let lastHandTime=-Infinity,lastLeftHandTime=-Infinity,lastSneaking=false;
  if(handOnly && !hasHand) { image.close(); throw new Error('No visible CPM geometry'); }
  const program=gl.createProgram(), stages=[], actorLight=actorPointShader(gl);
  try {
  stages.push(shader(gl,gl.VERTEX_SHADER,`attribute vec3 aPosition;attribute vec2 aUv;attribute float aShade;attribute vec3 aColor;attribute float aTextured;uniform mat4 uProjection;uniform mat4 uView;uniform mat4 uLightMatrix;varying vec4 vLight;uniform vec3 uPlayer;uniform float uYaw,uTilt,uImpactRoll;uniform float uHandMode;uniform vec3 uHandAnchor;uniform float uSwing;uniform float uBob;varying vec2 vUv;varying float vShade;varying vec3 vColor;varying float vTextured;${actorLight.varying}void main(){vLight=vec4(0.);vActorPos=vec3(0.);if(uHandMode>1.5){vec3 local=vec3(aPosition.x+(uHandMode>2.5?-0.3125:0.3125),1.375-aPosition.y,aPosition.z);gl_Position=uProjection*uView*vec4(local,1.0);}else if(uHandMode>0.5){vec3 v=aPosition-uHandAnchor;float a=-2.25+uSwing*0.55;float c=cos(a),s=sin(a);vec3 q=vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);vec3 h=vec3(0.94*q.x+0.34*q.z,q.y,-0.34*q.x+0.94*q.z)+vec3(1.05-uSwing*0.1,-0.95+uBob+uSwing*0.08,-1.35);gl_Position=uProjection*vec4(h,1.0); }else{vec3 v=aPosition;float tc=cos(uTilt),ts=sin(uTilt),yy=v.y-1.0;v=vec3(v.x,1.0+tc*yy-ts*v.z,ts*yy+tc*v.z);float rc=cos(uImpactRoll),rs=sin(uImpactRoll);v=vec3(rc*v.x-rs*(v.y-1.0),1.0+rs*v.x+rc*(v.y-1.0),v.z);float c=cos(uYaw),s=sin(uYaw);vec3 p=vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z)+uPlayer;vActorPos=p;gl_Position=uProjection*uView*vec4(p,1.0);vLight=uLightMatrix*vec4(p,1.0);}vUv=aUv;vShade=aShade;vColor=aColor;vTextured=aTextured;}`));
  stages.push(shader(gl,gl.FRAGMENT_SHADER,`${actorLight.prefix}${shadowShaderPrefix(gl,false)}precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float;${shadowUniforms}${actorLight.fragment} uniform float uGlow,uHurtTint,uShadeVeil,uWarpTint;uniform sampler2D uSkin;varying vec2 vUv;varying float vShade;varying vec3 vColor;varying float vTextured;void main(){float point=actorPointLight();vec4 tex=vTextured>0.5?texture2D(uSkin,vUv):vec4(1.0);if(tex.a<0.1)discard;vec3 rgb=tex.rgb*vColor*vShade;if(uGlow<.5){rgb=uLighting>.5?applyAvatarDaylight(rgb,point,worldSunOnModel(.003,vActorPos)):applyActorPoint(rgb,point);rgb=mix(rgb,vec3(.95,.13,.15),uHurtTint);}gl_FragColor=vec4(mix(actorCaveColor(rgb)*(1.0-uShadeVeil),vec3(.69,.93,1.),uWarpTint),tex.a);}`));
    for(const stage of stages)gl.attachShader(program,stage);
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    for(const stage of stages)gl.detachShader(program,stage);
  }catch(error){gl.deleteProgram(program);image.close();throw error;}
  finally{for(const stage of stages)gl.deleteShader(stage);}
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  const handBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,handBuffer);gl.bufferData(gl.ARRAY_BUFFER,hand.data,gl.STATIC_DRAW);
  const leftBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,leftBuffer);gl.bufferData(gl.ARRAY_BUFFER,leftHand.data,gl.STATIC_DRAW);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);image.close();
  let lastSwing=false,lastClimb=null;
  const pointUniform=gl.getUniformLocation(program,"uActorLights[0]"),ambientUniform=gl.getUniformLocation(program,"uActorAmbient"),daylightUniform=gl.getUniformLocation(program,"uActorDaylight");
  const hurtUniform=gl.getUniformLocation(program,'uHurtTint'),veilUniform=gl.getUniformLocation(program,'uShadeVeil'),warpUniform=gl.getUniformLocation(program,'uWarpTint');
  function drawMesh(meshBuffer,normal,glow,projection,view,player,handMode,swing=0,bob=0,lighting=null,hideHead=null) {
    gl.useProgram(program);bindRenderCaveBlackout(gl,program);gl.bindBuffer(gl.ARRAY_BUFFER,meshBuffer);
    gl.uniform1f(hurtUniform,player.hurtTint??0);
    gl.uniform1f(veilUniform,player.shadeVeil??0);
    gl.uniform1f(warpUniform,player.warpTint??0);
    gl.uniform4fv(pointUniform,handMode===0?(player.pointLights??NO_ACTOR_LIGHTS):NO_ACTOR_LIGHTS);
    gl.uniform3fv(ambientUniform,handMode===0?(player.ambientLight??FULL_ACTOR_AMBIENT):FULL_ACTOR_AMBIENT);
    gl.uniform4fv(daylightUniform,handMode===0?(player.actorDaylight??NO_ACTOR_DAYLIGHT):NO_ACTOR_DAYLIGHT);
    if(lighting)lighting.apply(program);else unlitSun(gl,program);
    const glowLocation=gl.getUniformLocation(program,'uGlow');gl.uniform1f(glowLocation,0);
    for(const [name,size,offset] of [['aPosition',3,0],['aUv',2,12],['aShade',1,20],['aColor',3,24],['aTextured',1,36]]) {const location=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,size,gl.FLOAT,false,40,offset);}
    gl.uniformMatrix4fv(gl.getUniformLocation(program,'uProjection'),false,projection);gl.uniformMatrix4fv(gl.getUniformLocation(program,'uView'),false,view);
    gl.uniform3f(gl.getUniformLocation(program,'uPlayer'),player.x,player.y,player.z);gl.uniform1f(gl.getUniformLocation(program,'uYaw'),-(player.facingYaw??player.yaw));gl.uniform1f(gl.getUniformLocation(program,'uTilt'),player.glideTilt??0);gl.uniform1f(gl.getUniformLocation(program,'uImpactRoll'),player.impactRoll??0);
    gl.uniform1f(gl.getUniformLocation(program,'uHandMode'),handMode);gl.uniform3fv(gl.getUniformLocation(program,'uHandAnchor'),anchor);
    gl.uniform1f(gl.getUniformLocation(program,'uSwing'),swing);gl.uniform1f(gl.getUniformLocation(program,'uBob'),bob);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(gl.getUniformLocation(program,'uSkin'),0);
    const drawRange=(offset,count,omit)=>{
      if(!omit||omit[0]===omit[1]){gl.drawArrays(gl.TRIANGLES,offset,count);return;}
      if(omit[0])gl.drawArrays(gl.TRIANGLES,offset,omit[0]);
      if(count>omit[1])gl.drawArrays(gl.TRIANGLES,offset+omit[1],count-omit[1]);
    };
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);drawRange(0,normal,hideHead?.[0]);
    if(glow) { gl.uniform1f(glowLocation,1);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE);drawRange(normal,glow,hideHead?.[1]);gl.depthMask(true);gl.depthFunc(gl.LESS); }
    gl.disable(gl.BLEND);
  }
  let swapped=false,skinEpoch=0,skinDisposed=false;
  function replacePlayerSkin(pixels){
    if(vanillaBody||skinWidth!==64||skinHeight!==64||config.skinSize?.x!==64||config.skinSize?.y!==64)return false;
    const epoch=++skinEpoch;
    if(!pixels){if(swapped)return createImageBitmap(project.skin).then(bitmap=>{try{if(skinDisposed||epoch!==skinEpoch)return false;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);swapped=false;return true;}finally{bitmap.close();}});return true;}
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);swapped=true;return true;
  }
  let lastRig=null,lastRigOwner=null,bbFrame=null;
  let sampleBB=makePlayerClipSampler(config.vanillaModel);
  return { replacePlayerSkin, modelId:config.modelId, trackCount:mixer.trackCount, handTrackCount:handMixer.handTrackCount, hasHand, vanillaPose, castShadow(submit,player){if(!handOnly)submit(buffer,normalCount,40,12,texture,player.x,player.y,player.z,-(player.facingYaw??player.yaw),false,null,.1,player.glideTilt??0,0,null,player.impactRoll??0);}, dispose() { skinDisposed=true;gl.deleteBuffer(buffer); gl.deleteBuffer(handBuffer); gl.deleteBuffer(leftBuffer); gl.deleteTexture(texture); gl.deleteProgram(program); }, preparePose(player,time,standing,walking=false,gait=0) {
    if(handOnly) return;
    // The browser already schedules this method once per display frame. A 50 ms
    // interval capped animated geometry at 20 FPS and made smooth tracks stutter.
    const bodyYaw=player.facingYaw??player.yaw;
    const headYawDegrees=(player.headYaw??orbitHeadYaw(player.yaw,bodyYaw))*180/Math.PI;
    const headPitchDegrees=Math.max(-90,Math.min(90,-player.pitch*180/Math.PI));
    // CPM's yaw direction is opposite the browser camera's horizontal angle.
    const headYaw=(90-headYawDegrees)/180, headPitch=(headPitchDegrees+90)/180;
    if((vanillaBody&&player.poseHistory!==lastRigOwner)||(player.climbPose!==lastClimb&&!!(player.climbPose||lastClimb))||((mixer.trackCount || vanillaBody || player.armSwing || player.leftArmSwing || lastSwing) && time!==lastTime) || standing!==lastStanding || walking!==lastWalking || headYawDegrees!==lastHeadYaw || headPitchDegrees!==lastHeadPitch||lastSneaking!==!!player.sneaking) {
      const motion=player.airPose==='swim'||player.airPose==='retroswim'?player.airPose:!player.grounded?(player.airPose||'idle'):player.sneaking?(walking?'sneakwalk':'sneak'):walking?(player.sprinting?'run':'walk'):'idle';
      const poses=mixer.trackCount ? blendLegacy(mixer.sample(time,standing,'player',walking,headYaw,headPitch,motion,Number.isFinite(player.gaitPhase)?referencePhase(player.gaitPhase/(2*Math.PI),1,1):null),motion,time) : new Map();
      const right=-(player.armSwing??0)*180/Math.PI,left=-(player.leftArmSwing??0)*180/Math.PI;
      const rootMotion=vanillaBody?{}:{right_arm:right+(player.sneaking?22.9:0),left_arm:left+(player.sneaking?22.9:0)};
      if(vanillaBody){
        lastRig=animateVanillaRig(player,time,gait,player.poseHistory);
        if(config.vanillaModel&&lastRigOwner!==player.poseHistory)sampleBB=makePlayerClipSampler(config.vanillaModel);
        lastRigOwner=player.poseHistory;
        for(const [id,isLeft,holding] of [['right_arm',false,player.rightHolding],['left_arm',true,player.leftHolding]]){
          const arm=lastRig[id],swing=isLeft?player.leftArmSwing:(player.vanillaAttackLift??player.armSwing);
          if(!player.climbPose){
            if(holding||player.throwStroke&&!isLeft){
              const action=!isLeft&&(player.throwStroke||(player.swordStroke?.raised??0)>0);
              const moving=walking&&!action&&gait>.005;
              const carry=moving?.48*(1-Math.min(1,Math.abs(swing??0))):0;
              const neutral=player.sneaking?22.9*Math.PI/180:0;
              arm.rx=avatarArmPitch(player,isLeft,0,true)+(arm.rx-neutral)*carry;
              arm.ry*=carry;arm.rz*=carry;
            }else arm.rx-=swing??0;
            arm.ry+=avatarArmYaw(player,isLeft);
            if(player.eatPose?.left===isLeft)arm.rx-=.74*player.eatPose.lift+.07*player.eatPose.chew;
            if(!isLeft&&(player.throwStroke||player.swordStroke))arm.rz=0;
          }
        }
      }
      if(vanillaBody&&config.vanillaModel){
        bbFrame=sampleBB(player,time);
        if(bbFrame)for(const root of config.elements){
          const q=lastRig[root.id];
          const p=playerChannels(bbFrame,root.bbBone,{position:[q.x,q.y,q.z],rotation:[q.rx,q.ry,q.rz],scale:[1,1,1]});
          [q.x,q.y,q.z]=p.position;[q.rx,q.ry,q.rz]=p.rotation;q.bbScale=p.scale;
        }
      }
      if(vanillaBody&&player.bowPose){
        const {raise,draw}=player.bowPose;
        const pitch=Math.max(-1.2,Math.min(1.2,player.pitch));
        for(const [id,holding] of [['right_arm',true],['left_arm',false]]){
          if(!holding&&player.leftHolding)continue;
          const arm=lastRig[id];
          const rest=holding?-.46:arm.rx;
          // Swing the free arm across the chest as the string approaches.
          const reach=holding?.36:-(.83+.46*draw);
          const lift=holding?1.48:1.36;
          arm.rx=rest+(-lift-pitch-rest)*raise;
          arm.ry=(reach-player.headYaw)*raise;
          arm.rz=0;
          if(holding)arm.z-=2.2*raise;
        }
      }
      if(vanillaBody&&player.crossbowPose){
        const {aim,kick}=player.crossbowPose;
        const pitch=Math.max(-1.15,Math.min(1.15,player.pitch))*aim;
        for(const [id,side] of [['right_arm',1],['left_arm',-1]]){
          if(side<0&&player.leftHolding)continue;
          const arm=lastRig[id];
          arm.rx=-.91-.54*aim-pitch-.14*kick;
          arm.ry=side*(.52-.15*aim)-player.headYaw*aim;
          arm.rz=0;
        }
      }
      const climb=player.climbPose;
      if(climb&&!vanillaBody){
        for(const [id,angle] of [['right_arm',climb.right],['left_arm',climb.left],['right_leg',climb.rightLeg],['left_leg',climb.leftLeg]]){
          const root=config.elements?.find(part=>part.id===id);
          const state=poses.get(root?.storeID);
          const base=(rootMotion[id]??0)+(state?.rotation?.[0]??root?.rotation?.x??0);
          rootMotion[id]=(rootMotion[id]??0)+(angle-base)*climb.weight;
        }
      }
      lastClimb=climb;lastSwing=!!(right||left);
      if(player.sneaking&&!vanillaBody)rootMotion.body=28.65;
      const geometry=makeGeometry(config,poses,{bbFrame,vanillaBody,vanillaRig:vanillaBody?lastRig:null,additiveArms:!vanillaBody,rootMotion,headRotation:{
        yaw:mixer.headYawControlsHead?0:-headYawDegrees,
        pitch:mixer.headPitchControlsHead?0:headPitchDegrees,
      }});
      data=geometry.data;normalCount=geometry.normalCount;glowCount=geometry.glowCount;headRanges=geometry.headRanges;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
      lastTime=time;lastStanding=standing;lastWalking=walking;lastHeadYaw=headYawDegrees;lastHeadPitch=headPitchDegrees;lastSneaking=!!player.sneaking;
    }
    if(vanillaBody){player.vanillaRig=lastRig;player.vanillaModelRig=config.vanillaModel;}
  }, draw(projection,view,player,time,standing,walking=false,gait=0,lighting=null,firstPersonEye=null) {
    if(handOnly)return;
    this.preparePose(player,time,standing,walking,gait);
    drawMesh(buffer,normalCount,glowCount,projection,view,player,0,0,0,lighting,firstPersonEye?headRanges:null);
  }, drawHand(projection,time,progress,moving,walkPhase=0,walkAmount=0) {
    if(!hasHand) return;
    if(handMixer.handTrackCount && time!==lastHandTime) {
      hand=makeGeometry(config,handMixer.sample(time,false,'hand'),{firstPerson:true});
      gl.bindBuffer(gl.ARRAY_BUFFER,handBuffer);gl.bufferData(gl.ARRAY_BUFFER,hand.data,gl.DYNAMIC_DRAW);lastHandTime=time;
    }
    if(!hand.data.length) return;
    const swing=Math.sin(Math.PI*progress);
    const view=vanillaPose?vanillaHandPose(progress,walkPhase,walkAmount):identity();
    drawMesh(handBuffer,hand.normalCount,hand.glowCount,projection,view,{x:0,y:0,z:0,yaw:0},vanillaPose?2:1,swing,moving?Math.sin(time*.009)*.025:0);
  }, drawHeldArm(projection,time,view,left=false,warpTint=0) {
    if(left?!hasLeftHand:!hasHand)return false;
    if(handMixer.handTrackCount&&time!==(left?lastLeftHandTime:lastHandTime)){
      const geometry=makeGeometry(config,handMixer.sample(time,false,'hand'),{firstPerson:true,leftHand:left});
      if(left){leftHand=geometry;lastLeftHandTime=time;}else{hand=geometry;lastHandTime=time;}
      gl.bindBuffer(gl.ARRAY_BUFFER,left?leftBuffer:handBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,geometry.data,gl.DYNAMIC_DRAW);
    }
    const geometry=left?leftHand:hand;
    if(geometry.data.length)drawMesh(left?leftBuffer:handBuffer,geometry.normalCount,geometry.glowCount,
      projection,multiply(view,left?leftAlignment:rightAlignment),{x:0,y:0,z:0,yaw:0,warpTint},left?3:2);
    return true;
  }};
}

export async function loadVanillaHand(gl,ref=DEFAULT_SKIN,blob) {
  const skin=await normalizeSkin(blob??await fetchSkin(ref));
  return loadCpmRenderer(gl,{config:{modelId:skinLabel(ref),javaSkinUV:true,skinType:skinIsSlim(ref)?'slim':'default',skinSize:{x:64,y:64},elements:['head','body','right_arm','left_arm','right_leg','left_leg'].map(id=>({id,show:true})),idleTracks:[]},skin},{vanillaBody:true,vanillaPose:true});
}
