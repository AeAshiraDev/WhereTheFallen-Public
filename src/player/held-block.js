import {unlitSun} from '../render/gl-profile.js?v=1';
import {lanternMesh,lanternFaceUV} from '../survival/lantern-art.js?v=1';
import {plantTexels,plantTextureName} from '../art/pixel-appearance.js?v=1';
export const RIG_PLACED_TORCH='rig:placed-torch';
import {pebbleFaceUV,rotatePebbleXZ} from '../world/biome-decor.js?v=5';
import { shadowUniforms, shadowShaderPrefix } from '../render/sun-shadow.js?v=hullface2-pcf1';
import {equipmentProfile,itemArtNames,itemMask,ITEM_HALF_DEPTH} from '../art/item-art.js?v=shield-grip1';
const clamp=x=>Math.max(0,Math.min(1,x));
const swingArc=p=>Math.sin(Math.PI*Math.sqrt(clamp(p)));
const mul=(a,b)=>{
  const out=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)out[c*4+r]+=a[i*4+r]*b[c*4+i];
  return out;
};
const translate=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const scale=n=>new Float32Array([n,0,0,0,0,n,0,0,0,0,n,0,0,0,0,1]);
const rx=a=>new Float32Array([1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1]);
const ry=a=>new Float32Array([Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1]);
const rz=a=>new Float32Array([Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1]);
const flipY=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);

export function makeEquip() {
  let current, wanted, lift=1;
  return {
    step(next,dt) {
      if(current===undefined){current=wanted=next;return;}
      wanted=next;
      if(wanted!==current){
        lift=Math.max(0,lift-dt/.095);
        if(lift===0)current=wanted;
      } else lift=Math.min(1,lift+dt/.125);
    },
    get type(){return current;},
    get lower(){return 1-lift;},
  };
}
const sprites=new Set(itemArtNames);

// Two flat faces share the sprite UVs. Only the alpha silhouette gets sides.
export function buildEquipmentMesh(profile,[u0,v0,u1,v1]){
  const {rows,grip}=profile,data=[];
  const upright=profile.upright===true,unit=upright?1/16:Math.SQRT1_2/16;
  const pull=profile.bowPull??0;
  const depth=ITEM_HALF_DEPTH;
  const opaque=(x,y)=>Boolean(rows[y]?.[x]&&rows[y][x]!=='.');
  // Keep interpolated cap UVs inside the tile even when alpha touches its border.
  const inside=n=>Math.max(.001,Math.min(15.999,n))/16;
  const toUV=(x,y)=>[u0+inside(x)*(u1-u0),v1-inside(y)*(v1-v0)];
  const emit=(face,shade,sample=null)=>{
    for(const i of [0,1,2,0,2,3]){
      const [x,y,z]=face[i],py=grip[1]-y;
      const bend=pull&&x>=11?pull*.55*(1-Math.abs(py)/8):0;
      const px=x-grip[0]+bend;
      data.push((upright?px:px-py)*unit,(upright?py:px+py)*unit,z,...(sample??toUV(x,y)),shade);
    }
  };
  // Merge solid texels into grid-aligned cap rectangles. Each face has
  // one texel per model pixel, including around holes in the tool head.
  const covered=new Uint8Array(256);
  const free=(x,y)=>x<16&&y<16&&opaque(x,y)&&!covered[y*16+x];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    if(!free(x,y))continue;
    let right=x+1,bottom=y+1;
    while(free(right,y))right++;
    while(bottom<16&&(!pull||bottom!==8)){
      let column=x;
      while(column<right&&free(column,bottom))column++;
      if(column<right)break;
      bottom++;
    }
    for(let row=y;row<bottom;row++)covered.fill(1,row*16+x,row*16+right);
    const cap=[[x,bottom],[right,bottom],[right,y],[x,y]];
    emit(cap.map(p=>[...p,depth]),1);
    emit(cap.map(p=>[...p,-depth]).reverse(),1);
  }
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    if(!opaque(x,y))continue;
    const sample=toUV(x+.5,y+.5);
    const corners=[[x,y+1],[x+1,y+1],[x+1,y],[x,y]];
    const neighbors=[opaque(x,y+1),opaque(x+1,y),opaque(x,y-1),opaque(x-1,y)];
    for(let edge=0;edge<4;edge++){
      if(neighbors[edge])continue;
      const a=corners[edge],b=corners[(edge+1)%4],shade=[.74,.82,.94,.82][edge];
      emit([[...b,-depth],[...a,-depth],[...a,depth],[...b,depth]],shade,sample);
    }
  }
  return data;
}

// Blade Y is perpendicular to arm Y. The first yaw turns the blade outward
// within that plane; the last yaw rolls it around the blade's own axis.
const isPickaxe=type=>typeof type==='string'&&type.endsWith('_pickaxe');
const isAxe=type=>typeof type==='string'&&type.endsWith('_axe');
function toolGrip(side,spread,roll,size){
  return [ry(-side*spread),rx(-Math.PI/2),ry(side*roll),scale(size)].reduce(mul);
}

// A stroke goes through a short wind-up, a quick hit, and a slower
// return. Both cameras use these phases, not their own swing timers.
export function vanillaStrike(progress){
  const p=clamp(progress);
  if(p===0||p===1)return {lift:0};
  const ease=t=>t*t*(3-2*t);
  const lift=p<.18?.36*ease(p/.18):p<.46?.36+.64*ease((p-.18)/.28):1-ease((p-.46)/.54);
  return {lift};
}

// Prepare at one end of the arc, keep the hand up through the cross-body
// cut, then lower at the other end. The reverse stroke traces the same arc.
export function swordSweepPose(progress,direction){
  const p=clamp(progress),sm=t=>{t=clamp(t);return t*t*(3-2*t);};
  const raised=sm(p/.25)*(1-sm((p-.69)/.31));
  const across=sm((p-.25)/.44);
  return {raised,side:Math.sign(direction)*(1-2*across)*raised};
}

export const EAT_DURATION=.56;
export function eatBite(progress){
  const p=clamp(progress), smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
  const lift=smooth(p/.24)*(1-smooth((p-.66)/.34));
  return {lift,chew:p>=.24&&p<=.78?(.5+.5*Math.cos((p-.27)*Math.PI*2/.18))*lift:0};
}
export function firstHeldRig(progress,lower,bob,kind,type,left=false,aspect=16/9,combo=0,custom=false,crossbow=null,bow=null){
  const side=left?-1:1,a=swingArc(progress),w=Math.sin(Math.PI*clamp(progress));
  const place=kind==='place',gear=equipmentProfile(type),compact=sprites.has(type)||type==='torch';
  const x=Math.min(.59,aspect*.39);
  const wrist=[-side*.0625,-.54,-.09];
  if(type==='shield'){
    const palm=translate(side*Math.min(.51,aspect*.34),-.55-.65*lower+bob*.24,-1.18);
    return {arm:[palm,rx(1.56),translate(...wrist.map(n=>-n)),flipY].reduce(mul),
      item:[palm,translate(0,.03,-.06),ry(side*.18),rx(-.10),scale(.91)].reduce(mul)};
  }
  if(type==='bow'&&bow){
    const palm=translate(side*(Math.min(.41,aspect*.33)-.23*bow.raise),-.29+.22*bow.raise-.65*lower+bob*.3,-1.08-.12*bow.draw);
    const item=[palm,rz(side*.24*(1-bow.raise)),ry(-1.08),scale(.86)].reduce(mul);
    item.bowPull=Math.round(bow.draw*5);
    return {arm:[palm,rx(1.65),translate(...wrist.map(n=>-n)),flipY].reduce(mul),item};
  }
  if(type==='crossbow'&&crossbow){
    const {aim,kick}=crossbow;
    const palm=translate(side*Math.min(.33,aspect*.24)*(1-aim),-.43+.18*aim-.65*lower+bob*.3,-.91+.11*kick);
    return {arm:[palm,rx(1.65),translate(...wrist.map(n=>-n)),flipY].reduce(mul),
      item:[palm,rz(side*.22*(1-aim)),rx(-1.26-.23*aim+.15*kick),scale(.86)].reduce(mul)};
  }
  if(kind==='eat'&&type==='wildberry'&&progress<1){
    const {lift,chew}=eatBite(progress);
    const restX=custom?x:Math.min(.44,aspect*.33),restY=custom?-.49:-.61;
    const palm=[
      translate(side*(restX+(.12-restX)*lift),restY-.69*lower*(1-lift)+bob*.48*(1-lift)+.43*lift+.022*chew,
        (custom?-1.12:-1.1)+.43*lift+.036*chew),
      ry(side*(.07+.36*lift)),rx((custom?1.77:2.03)-.67*lift),rz(side*(.055+.16*lift)),
    ].reduce(mul);
    return {arm:[palm,translate(...wrist.map(n=>-n)),flipY].reduce(mul),
      item:[palm,translate(0,.055,-.10),rx(-1.50),ry(-side*.49),scale(.38)].reduce(mul)};
  }
  if(gear?.sword&&!custom){
    const slash=swordSweepPose(progress,left||place?0:combo);
    const w=Math.min(.43,aspect*.32), room=Math.min(.49,aspect*.39);
    const {raised,side:sweep}=slash;
    const palm=[
      translate(side*w*(1-raised)+room*sweep,-.61-.69*lower+bob*.48+.27*raised,-1.15-.33*raised),
      ry(-sweep*(sweep>0?1.31:.84)),rx(Math.PI/2-.13*raised),
    ].reduce(mul);
    const arm=[palm,translate(...wrist.map(n=>-n)),flipY].reduce(mul);
    // Turn only around the wrist's long axis to bring the blade sideways;
    // palm orientation and hilt position stay shared throughout the cut.
    const item=mul(palm,toolGrip(side,-Math.PI/2*raised,.18+.40*raised,.64));
    return {arm,item};
  }
  const {lift}=vanillaStrike(progress);
  const palm=custom||place?[
    translate(side*(x-(place?.19:.29)*a)+(custom?.15:0)*a,-.49-.69*lower+bob*.48+.16*w,-1.12-.23*w),
    ry(side*.12-(custom?.49:0)*a),rx(1.77-(place?.34:.64)*a),rz(side*.13-(custom?.58:0)*a),
  ].reduce(mul):[
    translate(side*(Math.min(.44,aspect*.33)-.21*lift),-.61-.69*lower+bob*.48+.32*lift,-1.1-.32*lift),
    rz(side*.055),ry(side*.07),rx(2.03-.91*lift),
  ].reduce(mul);
  const arm=[palm,translate(...wrist.map(n=>-n)),flipY].reduce(mul);
  const item=gear
    ? mul(palm,!custom&&isPickaxe(type)?toolGrip(side,0,0,.66):toolGrip(side,.28,.13+a*.28+(isAxe(type)?Math.PI:0),gear.sword?.69:.66))
    : [palm,translate(0,.055,-.10),rx(-1.50),ry(-side*.49),scale(compact?.38:.41)].reduce(mul);
  return {arm,item};
}
// The mesh runs along local Y with its tip at +0.5.
export function arrowPose(shot,ox,oz){
  const [vx,vy,vz]=shot.v;
  const length=Math.hypot(vx,vy,vz)||1;
  const x=vx/length,y=vy/length,z=vz/length;
  const flat=Math.hypot(x,z);
  const a=flat?z/flat:1,b=flat?-x/flat:0;
  const [px,py,pz]=shot.p;
  return new Float32Array([
    a,0,b,0, x,y,z,0, -b*y,b*x-a*z,a*y,0,
    px-ox-x*.5,py-y*.5,pz-oz-z*.5,1
  ]);
}
export function dropPose(item,time,ox,oz){
  const phase=time*1.45+item.x*.73+item.z*.4;
  const float=item.grounded?.045+Math.sin(phase*2)*.024:0;
  const gear=equipmentProfile(item.id),size=.41;
  // Lift the larger visuals above the contact point; collision and pickup are unchanged.
  if(gear)return [translate(item.x-ox,item.y+float+.15,item.z-oz),ry(phase),rz(-.35),scale(size)].reduce(mul);
  const furniture=item.id==='chest'||item.id==='camp_bunk';
  const lift=item.id==='arrow'?.21:furniture ? .17 : .08;
  return [translate(item.x-ox,item.y+float+lift,item.z-oz),ry(phase),scale(size)].reduce(mul);
}

export function avatarArmPitch(player,left,gait=player.gaitWeight??0,holding=left?player.leftHolding:player.rightHolding){
  const swing=(left?player.leftArmSwing:(player.vanillaAttackLift??player.armSwing))??0;
  const active=left?false:!!player.throwStroke||(player.swordStroke?.raised??0)>0;
  const armWeight=holding?(active?0:.48*(1-Math.min(1,Math.abs(swing)))):1;
  const stride=Math.cos(player.gaitPhase??0)*(left?-1:1)*gait*55*Math.PI/180*armWeight;
  return stride-swing+(player.sneaking?22.9*Math.PI/180:0);
}
export function avatarArmYaw(player,left){
  if(player.eatPose?.left===left)return (left?-1:1)*.40*player.eatPose.lift;
  if(!left&&player.throwStroke)return player.throwStroke.yaw;
  const side=left?0:player.swordStroke?.side??0;
  return -side*(side>0?1.42:.76);
}
function avatarMatrix(player){
  const toWorld=[translate(player.x,player.y,player.z),ry(-(player.facingYaw??player.yaw))];
  if(player.glideTilt||player.impactRoll)toWorld.push(translate(0,1,0),rz(player.impactRoll??0),rx(player.glideTilt??0),translate(0,-1,0));
  return toWorld.reduce(mul);
}
export function worldArmFrame(player,root,left,type){
  const rig=player.vanillaRig?.[left?'left_arm':'right_arm'];
  const id=left?'left_arm':'right_arm';
  const custom=player.vanillaModelRig;
  const pivot=custom?.pivots[id]??[left?-5:5,2,0];
  const arm=root??(rig?{px:pivot[0]+rig.x,py:pivot[1]+rig.y,pz:pivot[2]+rig.z,rx:rig.rx,ry:rig.ry,rz:rig.rz}:{px:left?-5:5,py:player.sneaking?5.2:2,pz:0,
    rx:avatarArmPitch(player,left,player.gaitWeight??0,Boolean(type)),ry:avatarArmYaw(player,left),rz:0});
  // Root transforms are in model pixels with Y down; the wrist is in blocks with Y up.
  const pose=[avatarMatrix(player),translate(0,1.5,0),flipY,
    translate(arm.px/16,arm.py/16,arm.pz/16),rz(arm.rz),ry(arm.ry),rx(arm.rx)];
  if(!root&&rig?.bbScale){
    const [x,y,z]=rig.bbScale;
    pose.push(new Float32Array([x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]));
  }
  return [...pose,flipY].reduce(mul);
}
const editorToAvatar=new Float32Array([0,0,1,0, 0,1,0,0, -1,0,0,0, .5,0,-.5,1]);
const editorCube=new Float32Array([1,0,0,0, 0,-1,0,0, 0,0,1,0, .5,.5,.5,1]);
const editorHandAxes=new Float32Array([-1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1]);
function viewerMatrix(raw){
  const col=new Float32Array(16);
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)col[c*4+r]=raw[r*4+c];
  return col;
}
const heldBucket=type=>['bucket','water_bucket','lava_bucket'].includes(type);
const toolType=type=>Boolean(equipmentProfile(type))||type==='shears'||heldBucket(type);
function heldToolFromHand(player,hand,left,type,vanilla,socket=false){
  const side=left?-1:1,gear=equipmentProfile(type),lamp=lanternMesh(type);
  if(type==='shield'){
    const palm=socket?translate(0,0,0):translate(side*.0625,-.52,-.145);
    return [hand,palm,translate(0,.045,-.095),ry(side*.12),rx(-.10),scale(.97)].reduce(mul);
  }
  if(type==='bow'){
    const raise=player.bowPose?.raise??0;
    const grip=socket?translate(0,0,0):translate(side*.0625,-.54,-.09);
    const model=[hand,grip,rx(-Math.PI/2),ry(-.36*raise),rz(-.48*raise),ry(-Math.PI/2),scale(.93)].reduce(mul);
    model.bowPull=Math.round((player.bowPose?.draw??0)*5);
    return model;
  }
  if(type==='crossbow'){
    const {aim=0,kick=0}=player.crossbowPose??{};
    const grip=mul(hand,socket?translate(0,0,0):translate(side*.06,-.52,-.04));
    const yaw=(player.facingYaw??player.yaw)+aim*(player.headYaw??0);
    const pitch=(player.pitch??0)*aim;
    return [translate(grip[12],grip[13],grip[14]),ry(-yaw),rx(pitch),rz(.34*(1-aim)),
      rx(-1.95+.21*aim+.18*kick),scale(player.crossbowPose?.firstPerson?.68:.98)].reduce(mul);
  }
  if(lamp){
    return [hand,socket?translate(0,0,0):translate(side*.069,-.54,-.145),
      ry(side*.2),scale(.44),translate(0,-lamp.gripY,0)].reduce(mul);
  }
  if(heldBucket(type)){
    // The top of the handle meets the palm, leaving the bucket body below it.
    return [hand,socket?translate(0,0,0):translate(side*.0625,-.54,-.118),ry(side*.12),
      scale(.48),translate(0,-.34,0)].reduce(mul);
  }
  const raised=gear?.sword&&vanilla&&!left?(player.swordStroke?.raised??0):0;
  // Keep the confirmed pickaxe grip. Different tools need an appropriate edge
  // orientation but all of their handles point out of the same animated palm.
  const roll=gear?.sword?(-Math.PI/2+(Math.PI/2+.40)*raised)
    :isAxe(type)?-side*Math.PI/2
    :type==='wooden_hoe'?side*Math.PI/2
    :type?.endsWith('_shovel')?0:-Math.PI/2;
  const size=gear?.sword?.84:type==='shears'?.55:.76;
  const parts=[hand,socket?translate(0,0,0):translate(side*.0625,-.54,-.118),
    toolGrip(side,-Math.PI/2*raised,roll,size)];
  if(type==='shears')parts.push(translate(0,.24,0));
  return parts.reduce(mul);
}
export function thirdHeldPose(player,root,lower,nativeHand=null,left=false,type,vanilla=true) {
  const lamp=lanternMesh(type),tool=toolType(type)||!!lamp,side=left?-1:1;
  if(nativeHand){
    if(!nativeHand.matrix)return null; // Explicitly hidden CPM slot.
    const intoWorld=mul(avatarMatrix(player),editorToAvatar);
    if(tool&&nativeHand.frame){
      // The pre-display frame gives the intended orientation, but an authored
      // slot's origin can be up the arm. Its native displayed item center is
      // the grip point. Copy only translation, never the block rotation/scale.
      const hand=[intoWorld,viewerMatrix(nativeHand.frame),editorHandAxes].reduce(mul);
      if(nativeHand.custom){
        const m=nativeHand.matrix;
        const x=.5*(m[0]+m[1]+m[2])+m[3],y=.5*(m[4]+m[5]+m[6])+m[7],z=.5*(m[8]+m[9]+m[10])+m[11];
        hand[12]=intoWorld[0]*x+intoWorld[4]*y+intoWorld[8]*z+intoWorld[12];
        hand[13]=intoWorld[1]*x+intoWorld[5]*y+intoWorld[9]*z+intoWorld[13];
        hand[14]=intoWorld[2]*x+intoWorld[6]*y+intoWorld[10]*z+intoWorld[14];
      }
      return heldToolFromHand(player,hand,left,type,false,nativeHand.custom===true);
    }
    return [intoWorld,viewerMatrix(nativeHand.matrix),editorCube].reduce(mul);
  }
  const hand=worldArmFrame(player,root,left,type);
  if(tool)return heldToolFromHand(player,hand,left,type,vanilla);
  return [hand,translate(side*.0625,-.55-lower*.07,sprites.has(type)||type==='torch'?-.12:-.225),
    rx(-.36),ry(side*.30),scale(sprites.has(type)||type==='torch'?.32:.38)].reduce(mul);
}
export function buildItemSilhouette(pixels,uv){
  return buildEquipmentMesh({rows:itemMask(pixels),grip:[8,8],upright:true},uv);
}
import {actorPointShader,bindRenderCaveBlackout,FULL_ACTOR_AMBIENT,NO_ACTOR_LIGHTS} from '../render/actor-point-light.js?v=shade4';
export function makeHeldRenderer(gl,link,faces,uvFor,tintFor,isIcon=()=>false,shaped=()=>null,uvTile=uvFor,tilePixels=()=>null,overrideMesh=()=>null,isCube=()=>false){
  const prec=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  const point=actorPointShader(gl),position=point.varying;
  const program=link(`
    ${position}
    attribute vec3 aPosition;attribute vec2 aUv;attribute float aShade;
    uniform mat4 uProjection,uView,uHeldModel,uLightMatrix;
    uniform vec2 uEdgePixels;
    uniform mediump float uEdge;
    varying vec2 vUv;varying float vShade;varying vec4 vLight;
    void main(){
      vec4 w=uHeldModel*vec4(aPosition,1.0);
      vec4 p=uProjection*uView*w;
      if(uEdge>.5){
        vec4 anchor=uProjection*uView*uHeldModel*vec4(0.0,.28,0.0,1.0);
        vec2 d=p.xy-anchor.xy*(p.w/max(anchor.w,.001));
        p.xy+=d/max(.001,length(d))*uEdgePixels*p.w;
        p.z+=.00002*p.w;
      }
      gl_Position=p;vActorPos=w.xyz;vUv=aUv;vShade=aShade;vLight=uLightMatrix*w;
    }

  `,`
    ${point.prefix}${shadowShaderPrefix(gl,false)}
    precision ${prec} float;
    ${point.fragment}
    uniform sampler2D uAtlas,uRigGlow;uniform float uRigBlock,uTorchItem;uniform vec3 uTint,uEdgeColor;uniform mediump float uEdge;
    varying vec2 vUv;varying float vShade;
    uniform vec4 uWarpClip,uPortalClip;
    ${shadowUniforms}
    void main(){if(dot(uPortalClip,vec4(vActorPos,1.0))<0.)discard;float warpDist=dot(uWarpClip,vec4(vActorPos,1.0));if(warpDist>0.0)discard;vec4 tex=texture2D(uAtlas,vUv);if(tex.a<.42)discard;
      if(warpDist>-.13&&dot(uWarpClip.xyz,uWarpClip.xyz)>.5){gl_FragColor=vec4(.67,.95,1.0,1.0);return;}
      if(uEdge>.5){gl_FragColor=vec4(uEdgeColor*(1.0-wgCaveBlackout(vActorPos)),1.0);return;}
      vec3 sun=uLighting>.5?mix(vec3(.58,.65,.74),vec3(1.12,1.05,.96),worldSunOnModel(.005,vActorPos,uRigBlock)):vec3(1.);
      float localLight=actorPointLight();
      vec3 rgb=applyActorPoint(tex.rgb*uTint*sun*vShade,localLight);
      if(uRigBlock>.5){
        // Match placed blocks: warm reflected torchlight and independent glowing texels.
        rgb=max(rgb,(tex.rgb*uTint*vec3(1.40,1.03,.61)+vec3(.06,.04,.02))*sqrt(localLight));
        vec4 emission=texture2D(uRigGlow,vUv);
        rgb=max(rgb,emission.rgb*emission.a*.99);
      }
      if(uTorchItem>.5&&tex.r>.66&&tex.r>tex.b*1.24&&tex.g>.34)rgb=max(rgb,tex.rgb*vec3(1.22,1.12,.94));
      gl_FragColor=vec4(actorCaveColor(rgb),1.);
    }
  `);
  const mesh=new Map();
  const attrs=['aPosition','aUv','aShade'].map(k=>gl.getAttribLocation(program,k));
  const u=Object.fromEntries(['uProjection','uView','uHeldModel','uAtlas','uRigGlow','uRigBlock','uTorchItem','uTint','uActorAmbient','uActorLights[0]','uLighting','uEdge','uEdgePixels','uEdgeColor','uWarpClip','uPortalClip'].map(k=>[k,gl.getUniformLocation(program,k)]));
  let activeWarpClip=null,activePortalClip=null;
  function geometry(type,omit=0,bowPull=0){
    const key=bowPull?'bow:draw:'+bowPull:omit?type+'|faces:'+omit:type;
    if(mesh.has(key))return mesh.get(key);
    let data=[];
    const icon=isIcon(type),gear=equipmentProfile(type);

    const addBox=(texture,a,b,shade=1)=>{
      for(const [j,face] of faces.entries()){
        if(omit&(1<<j))continue;
        const [u0,v0,u1,v1]=uvFor(texture,face.name);
        const uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
        for(const i of [0,1,2,0,2,3]){
          const [x,y,z]=face.corners[i];
          data.push(a[0]+x*b[0],a[1]+y*b[1],a[2]+z*b[2],...uv[i],face.shade*shade);
        }
      }
    };
    const imported=overrideMesh(type),fixture=imported?null:shaped(type);
    if(type==='arrow'&&!imported){
      const [u,v,r,t]=uvTile('item:arrow');
      // Use the same atlas colors as the inventory sprite.
      function part(width,depth,start,end,px,py,brightness=1){
        const uv=[u+(r-u)*(px+.5)/16,t-(t-v)*(py+.5)/16];
        for(const face of faces)for(const i of [0,1,2,0,2,3]){
          const [x,y,z]=face.corners[i];
          data.push((x-.5)*width/32,(y?end:start)/32,(z-.5)*depth/32,...uv,face.shade*brightness);
        }
      }
      part(1.5,1.5,-16,11,7,8);
      part(2,2,9,11,12,2);
      part(4,3,11,13,13,2);
      part(2.5,2,13,15,13,1);
      part(1,1,15,16,13,1);
      for(const [start,end,width] of [[-15,-13,6],[-13,-10,5],[-10,-8,3]]){
        part(width,.65,start,end,1,10);
        part(.65,width,start,end,2,11);
      }
    }else if(type===RIG_PLACED_TORCH){
      // Same vertically cropped crossed faces and pivot as the placed voxel torch.
      // The regular 'torch' continues to use its full inventory silhouette.
      const n=plantTexels(.65),[u0,v0,u1,v1]=lanternFaceUV(uvTile(plantTextureName('torch')),[0,0,16,n]);
      const uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],d=Math.SQRT1_2*.5;
      for(const z of [-d,d]){
        const quad=[[-d,-.5,-z],[d,-.5,z],[d,n/16-.5,z],[-d,n/16-.5,-z]];
        for(const i of [0,1,2,0,2,3])data.push(...quad[i],...uv[i],.9);
      }
    }else if(isCube(type))addBox(type,[-.5,-.5,-.5],[1,1,1]);
    else if(imported)data=imported;
    else if(fixture){
      const s=fixture.scale??1;
      const inset=fixture.centerZ??.5,centerY=fixture.centerY??.5;
      for(const part of fixture.boxes)for(const [j,face] of faces.entries()){
        if(omit&(1<<j))continue;
        const {bounds,tile,skip,uvPixels}=part;
        if(skip?.includes(face.name))continue;
        const coords=tile?uvTile(tile[face.name]??tile.side??tile.all):uvFor(type,face.name);
        const [u0,v0,u1,v1]=fixture.pixelDensity?pebbleFaceUV(coords,face.corners,bounds):lanternFaceUV(coords,uvPixels?.[face.name]);
        let uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
        if(type==='camp_bunk'&&face.name==='top')uv=[[u0,v1],[u0,v0],[u1,v0],[u1,v1]];
        if(type==='camp_bunk'&&face.name==='right')uv=[[u1,v0],[u0,v0],[u0,v1],[u1,v1]];
        for(const i of [0,1,2,0,2,3]){
          const [x,y,z]=face.corners[i];
          const px=bounds[x?3:0],pz=bounds[z?5:2];
          const [rx,rz]=fixture.pixelDensity?rotatePebbleXZ(part,px,pz):[px,pz];
          data.push((rx-.5)*s,bounds[y?4:1]*s-centerY,(rz-inset)*s,...uv[i],face.shade);
        }
      }
    }else if(gear){
      const name='item:'+type,pixels=tilePixels(name);
      const rows=pixels?itemMask(pixels):gear.rows;
      const stockBow=bowPull&&rows.every((row,i)=>row===gear.rows[i].replace(/[^.]/g,'#'));
      data=buildEquipmentMesh({...gear,rows,bowPull:stockBow?bowPull:0},uvTile(name));
    }else if(type==='torch'||icon){
      const tex=typeof icon==='string'?icon:type==='torch'?'torch':'item:'+type;
      const pixels=tilePixels(tex);
      // Keep the textured faces even if CPU pixels were unavailable. Alpha is
      // still resolved by the atlas in the shader, so the sprite cannot vanish
      // merely because its silhouette could not be sampled.
      data=buildItemSilhouette(pixels??[],uvTile(tex));
    }else addBox(type,[-.5,-.5,-.5],[1,1,1]);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    const model={buffer,count:data.length/6,tint:tintFor(type)};
    mesh.set(key,model);return model;
  }
  return {
    invalidate(){for(const i of attrs)gl.disableVertexAttribArray(i);for(const {buffer} of mesh.values())gl.deleteBuffer(buffer);mesh.clear();},
    bake(type,data){
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      return {buffer,count:data.length/6,tint:tintFor(type)};
    },
    freeBaked(mesh){if(mesh?.buffer)gl.deleteBuffer(mesh.buffer);},
    castShadow(submit,type,model,atlas,omit=0,baked=null){
      if(!type||!model||!atlas)return;
      const g=baked??geometry(type,omit,model?.bowPull);
      if(!g.count)return;
      submit(g.buffer,g.count,24,12,atlas,0,0,0,0,false,null,.42,0,0,model);
    },
    // Adjacent foliage of one tree has identical material and lighting.
    // Retain exact draw order and shader; only the transform differs.
    drawGroup(type,projection,view,models,atlas,lighting,light=null){
      if(!type||!atlas||!models.length)return;
      this.draw(type,projection,view,models[0],atlas,lighting,light);
      const g=geometry(type);
      if(!g.count)return;
      for(let i=1;i<models.length;i++){
        gl.uniformMatrix4fv(u.uHeldModel,false,models[i]);
        gl.drawArrays(gl.TRIANGLES,0,g.count);
      }
    },
    draw(type,projection,view,model,atlas,lighting,light=null,edge=0,goldEdge=false,rigGlow=null,omit=0,baked=null,warpClip=null,portalClip=null){
      if(!type||!atlas)return;
      const g=baked??geometry(type,omit,model?.bowPull);
      if(!g.count)return;
      gl.useProgram(program);bindRenderCaveBlackout(gl,program);gl.bindBuffer(gl.ARRAY_BUFFER,g.buffer);
      if(portalClip!==activePortalClip){activePortalClip=portalClip;if(portalClip)gl.uniform4fv(u.uPortalClip,portalClip);else gl.uniform4f(u.uPortalClip,0,0,0,0);}
      if(warpClip!==activeWarpClip){activeWarpClip=warpClip;if(warpClip)gl.uniform4fv(u.uWarpClip,warpClip);else gl.uniform4f(u.uWarpClip,0,0,0,0);}
      for(let i=0;i<3;i++){
        gl.enableVertexAttribArray(attrs[i]);
        gl.vertexAttribPointer(attrs[i],[3,2,1][i],gl.FLOAT,false,24,[0,12,20][i]);
      }
      gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
      gl.uniformMatrix4fv(u.uHeldModel,false,model);gl.uniform3fv(u.uTint,g.tint);gl.uniform3fv(u.uActorAmbient,light?.ambientLight??FULL_ACTOR_AMBIENT);gl.uniform4fv(u['uActorLights[0]'],light?.pointLights??NO_ACTOR_LIGHTS);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(u.uAtlas,0);
      gl.uniform1f(u.uRigBlock,rigGlow?1:0);gl.uniform1f(u.uTorchItem,type==='torch'?1:0);
      if(rigGlow){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,rigGlow);gl.uniform1i(u.uRigGlow,4);gl.activeTexture(gl.TEXTURE0);}
      if(lighting)lighting.apply(program,true,true);else unlitSun(gl,program);
      if(edge){
        gl.uniform1f(u.uEdge,1);gl.uniform3f(u.uEdgeColor,goldEdge?1:.98,goldEdge?.78:.98,goldEdge?.22:.98);gl.uniform2f(u.uEdgePixels,2*edge/gl.drawingBufferWidth,2*edge/gl.drawingBufferHeight);
        gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,g.count);gl.depthMask(true);gl.uniform1f(u.uEdge,0);
      }
      gl.drawArrays(gl.TRIANGLES,0,g.count);
    },
  };
}
