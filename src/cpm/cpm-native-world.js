import {materializePalette} from './cpm-gpu-palette.js';
import {createDirectPalette,bindDirectPalette,DIRECT_PALETTE_UNIT,directPalettePositionGLSL,directPaletteColorGLSL} from './cpm-direct-palette.js';
import {capturedPoseOutside} from './cpm-view-culling.js';
import {cpmPosePhase,cpmNextPoseAt} from './cpm-pose-schedule.js';
import {actorSource,unlitSun} from '../render/gl-profile.js?v=1';
import {readCpmSpeedRules,cpmMeasuredSpeed,cpmSpeedStep} from './cpm-playback-speed.js?v=stage1';
import {cpmStridePhase} from './cpm-stride.js?v=1';
// Replay real CPM model triangles in this world's camera and depth buffer.
import {actorPointShader,bindRenderCaveBlackout,NO_ACTOR_LIGHTS,NO_ACTOR_DAYLIGHT,FULL_ACTOR_AMBIENT} from '../render/actor-point-light.js?v=avatar-sun1';
import { shadowUniforms, shadowShaderPrefix } from '../render/sun-shadow.js?v=hullcorner1-pcf1';
import { createPoseBlend } from './pose-blend.js?v=cpmfastatlas4';
const timeout = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(check, message, active) {
  const deadline = performance.now() + 12000;
  while (performance.now() < deadline) {
    if (!active()) throw new Error('Model selection changed');
    const result = check();
    if (result) return result;
    await timeout(35);
  }
  throw new Error(message);
}
function encode(buffer) {
  const bytes = new Uint8Array(buffer), chunks = [];
  for (let i = 0; i < bytes.length; i += 0x4000) chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x4000)));
  return btoa(chunks.join(''));
}
function makeProgram(gl,enablePalette=false) {
  const program = gl.createProgram();
  const uvPrecision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  const actorLight=actorPointShader(gl),direct=enablePalette&&typeof gl.texStorage3D==="function";
  const shaders = [];
  try {
    for(const [type, source] of [
      [gl.VERTEX_SHADER, `attribute vec3 p; attribute vec2 uv; attribute vec4 color;
      uniform mat4 projection, view, uLightMatrix; varying vec4 vLight; uniform vec3 origin,uEye,uViewOrigin; uniform float yaw,uTilt,uImpactRoll; varying ${uvPrecision} vec3 eyeDelta; varying ${uvPrecision} vec2 tex; varying vec4 tint; ${actorLight.varying}
      ${direct?directPalettePositionGLSL+directPaletteColorGLSL:""}
      void main(){vec3 pose=${direct?"cpmWorldPosition(p)":"p"};vec3 v=vec3(.5-pose.z,pose.y,pose.x-.5);float tc=cos(uTilt),ts=sin(uTilt),yy=v.y-1.0;v=vec3(v.x,1.0+tc*yy-ts*v.z,ts*yy+tc*v.z);float rc=cos(uImpactRoll),rs=sin(uImpactRoll);v=vec3(rc*v.x-rs*(v.y-1.0),1.0+rs*v.x+rc*(v.y-1.0),v.z);vec3 q=v;float c=cos(yaw),s=sin(yaw);
      q=vec3(c*q.x+s*q.z,q.y,c*q.z-s*q.x);vec4 pos=vec4(q+origin,1.);vActorPos=pos.xyz;eyeDelta=pos.xyz-uEye;gl_Position=projection*vec4(mat3(view)*q+uViewOrigin,1.);vLight=uLightMatrix*pos;tex=uv;tint=${direct?"cpmColor(color)":"color"};}`],
      [gl.FRAGMENT_SHADER, `${actorLight.prefix}${shadowShaderPrefix(gl,false)}precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float; uniform sampler2D skin; uniform float textured,uWrapUv,uGlow,uFirstPerson,uHurtTint,uShadeVeil,uWarpTint; varying ${uvPrecision} vec3 eyeDelta; ${shadowUniforms} ${actorLight.fragment}
      varying ${uvPrecision} vec2 tex; varying vec4 tint; void main(){
      if(uFirstPerson>.5&&dot(eyeDelta,eyeDelta)<.105)discard;
      float point=actorPointLight();vec4 c=tint;
      if(textured>.5){c*=texture2D(skin,uWrapUv>.5?fract(tex):tex);if(c.a<.1)discard;}if(uGlow<.5){c.rgb=uLighting>.5?applyAvatarDaylight(c.rgb,point,worldSunOnModel(.003,vActorPos)):applyActorPoint(c.rgb,point);c.rgb=mix(c.rgb,vec3(.95,.13,.15),uHurtTint);}c.rgb=mix(actorCaveColor(c.rgb)*(1.0-uShadeVeil),vec3(.69,.93,1.),uWarpTint);gl_FragColor=c;}`],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, actorSource(gl, type, source)); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message); }
      gl.attachShader(program, shader);
      shaders.push(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    for(const shader of shaders)gl.detachShader(program,shader);
    return program;
    } catch(error) { gl.deleteProgram(program);throw error; }
  finally { for(const shader of shaders)gl.deleteShader(shader); }
}
let warmRuntime=null,nextNativePoseSlot=0,nativeGpuPaletteEnabled=false;
export function setNativeCpmGpuPaletteEnabled(enabled){nativeGpuPaletteEnabled=enabled===true;}
function newRuntime(active){
  const iframe=document.createElement('iframe');
  if(active)iframe.className='native-model-runtime';
  // A prewarmed/parked runtime stays hidden and is never treated as the live model by the menu.
  iframe.style.cssText='position:fixed;left:-320px;top:0;width:128px;height:128px;opacity:0;pointer-events:none;border:0';
  iframe.setAttribute('aria-hidden','true');iframe.tabIndex=-1;
  iframe.src=new URL('../../vendor/cpm-native/index.html?v=curvededup1',import.meta.url).href;
  document.body.append(iframe);
  return iframe;
}
export function prewarmNativeWorld(){
  if(warmRuntime)return;
  const iframe=newRuntime(false);
  const timer=setTimeout(()=>{
    if(warmRuntime?.iframe!==iframe)return;
    try{iframe.contentWindow?.cpmWorldBridge?.dispose();}catch{}
    iframe.remove();
    warmRuntime=null;
  },18000);
  warmRuntime={iframe,timer};
}
function takeRuntime(captureOnly,staging){
  if(!captureOnly&&warmRuntime){
    const {iframe,timer}=warmRuntime;
    clearTimeout(timer);warmRuntime=null;
    if(!staging)iframe.className='native-model-runtime';
    return iframe;
  }
  return newRuntime(!staging);
}
export async function loadNativeWorldModel(gl, file, active = () => true, {captureOnly=false,prepared=null,staging=false}={}) {
  if (file.size > 16 * 1024 * 1024) throw new Error('Native CPM preview supports files up to 16 MB');
  const iframe=takeRuntime(captureOnly,staging);
  const textures = new Map(), buffers = [];
  let program, disposed = false,paletteGpu=null,usePalette=false,paletteFailed=false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try { iframe.contentWindow?.cpmWorldBridge?.dispose?.(); }
    catch { /* Removing the frame still releases its document and canvas. */ }
    finally { iframe.remove(); }
    for (const t of textures.values()) gl.deleteTexture(t.texture);
    for (const { points, indices } of buffers) { gl.deleteBuffer(points); gl.deleteBuffer(indices); }
    if (program) gl.deleteProgram(program);
    textures.clear();buffers.length=0;paletteGpu?.dispose();
  };
  try {
    const api = await waitFor(() => iframe.contentWindow?.cpmptViewer, 'The bundled CPM runtime did not start', active);
    const bridge = iframe.contentWindow.cpmWorldBridge;
    if (!bridge) throw new Error('The bundled CPM world bridge did not start');
    const blender = createPoseBlend({linear:true,dense:true});
    let stride=null,strideCycle=null,renderClock=0,gaitPhase=0,gaitAmount=0,aimYaw=0,aimPitch=0,armSwing=0,bone=null;
    let orbitAim=false,holdingBlock=false,holdingOffhand=false,leftSwing=0,crouched=false;
    let rightPunch=null,leftPunch=null,punchMask=0,ladderMask=0,climbPose=null,carryMotion=false;
    if(!captureOnly)iframe.contentWindow.cpmWorldPunch=left=>left?leftPunch:rightPunch;
    if(!captureOnly)iframe.contentWindow.cpmWorldCrouched=()=>crouched;
    if(!captureOnly)iframe.contentWindow.cpmWorldHeldBlock=()=>orbitAim&&holdingBlock;
    if(!captureOnly)iframe.contentWindow.cpmWorldHeldOffhand=()=>orbitAim&&holdingOffhand;
    // Many authored CPM avatars build their visible head under Body rather
    // than under the stock head root. Carry their named head/neck branches
    // through the same capture mask, including nested accessories.
    if(!captureOnly)iframe.contentWindow.cpmWorldIsHeadName=name=>
      /^(?:(?:base|main|model|custom)[ _.-]+)?(?:head|helmet|hat|hair|face|eyes?|skull|neck)(?:$|[ _.(\-])/i.test(String(name).trim());
    if(!captureOnly){iframe.contentWindow.cpmWorldFastNodeCollector=true;iframe.contentWindow.cpmWorldSuppressEditorOutlines=true;iframe.contentWindow.cpmWorldFlatResetPlan=true;iframe.contentWindow.cpmWorldFlatNodePlan=true;iframe.contentWindow.cpmWorldDirectRender=true;iframe.contentWindow.cpmWorldDedupCurves=true;}
    const headAngles=[0,0];
    iframe.contentWindow.cpmWorldHeadLook=()=>orbitAim?headAngles:null;
    iframe.contentWindow.cpmptPreview=nodes=>{
      const changed=blender.sample(nodes,renderClock);
      if(orbitAim){
        // Apply the current render angles after the authored pose, like the mod's HEAD-root hook.
        // Custom head bones remain owned by HEAD_ROTATION_YAW/PITCH tracks in native CPM.
        for(const node of nodes){
          if(!node.root||String(node.name).toLowerCase().replace(/[^a-z]/g,'')!=='head')continue;
          const i=changed.findIndex(n=>n.id===node.id), pose=i>=0?changed[i]:node;
          const aimed={...pose,rx:aimPitch,ry:aimYaw};
          if(i>=0)changed[i]=aimed;else changed.push(aimed);
        }
      }
      // Layer the action after the CPM mixer, so an authored arm rotation
      // does not swallow the normal mining swing. The viewer also handles
      // stock arms that do not have an authored root.
      if(orbitAim&&(climbPose||armSwing>.0001||leftSwing>.0001||carryMotion&&(holdingBlock||holdingOffhand))){
        const byId=new Map(), effective=new Map(), visibleRoots=new Set(), adjusted=new Set();
        // Hidden non-root branches have no automatic swing or held-item effect.
        // A hidden vanilla cube is not a hidden rig: custom children can still use its pivot.
        for(const node of nodes){
          const parent=byId.get(node.parent);
          byId.set(node.id,node);
          const shown=node.visible!==false&&(!parent||parent.root||effective.get(parent.id));
          effective.set(node.id,shown);
          if(shown&&!node.root){
            let root=parent;
            while(root&&!root.root)root=byId.get(root.parent);
            if(root)visibleRoots.add(root.id);
          }
        }
        for(const node of nodes){
          if(!effective.get(node.id)&&!visibleRoots.has(node.id))continue;
          const name=String(node.name).toLowerCase().split(/[[(]/,1)[0].replace(/[^a-z]/g,'');
          const right=/^(?:rightarm|armr|rarm|armrpitch|rightarmpitch)$/.test(name);
          const left=/^(?:leftarm|arml|larm|armlpitch|leftarmpitch)$/.test(name);
          const swing=right&&rightPunch===null?armSwing:left&&leftPunch===null?leftSwing:0;
          const leg=/^(?:rightleg|legr|rleg)$/.test(name)?'rightLeg':/^(?:leftleg|legl|lleg)$/.test(name)?'leftLeg':null;
          const lift=climbPose?.[right?'right':left?'left':leg];
          const carry=carryMotion&&!climbPose&&(right&&holdingBlock&&rightPunch===null||left&&holdingOffhand&&leftPunch===null)?
            Math.cos(gaitPhase*.6661999821662903)*(right?-1:1)*gaitAmount*.21*(1-Math.min(1,swing)):0;
          if(swing<=.0001&&lift==null&&Math.abs(carry)<.0001)continue;
          // For rigs without a punch track, a named arm under Body can be the
          // visible limb. Don't swing descendants a second time.
          let parent=byId.get(node.parent);
          while(parent&&!adjusted.has(parent.id))parent=byId.get(parent.parent);
          if(parent)continue;
          adjusted.add(node.id);
          const i=changed.findIndex(n=>n.id===node.id), pose=i>=0?changed[i]:node;
          const rx=pose.rx||0;
          const swung={...pose,rx:lift==null?rx-swing+carry:rx+(lift*Math.PI/180-rx)*climbPose.weight};
          if(i>=0)changed[i]=swung;else changed.push(swung);
        }
      }
      const arm=nodes.find(n=>n.root&&String(n.name).toLowerCase().replace(/[^a-z]/g,'')==='rightarm');
      const visible=arm&&(changed.find(n=>n.id===arm.id)??arm);
      bone=visible?{px:visible.px,py:visible.py,pz:visible.pz,rx:visible.rx,ry:visible.ry,rz:visible.rz}:null;
      return changed;
    };
    iframe.contentWindow.cpmWorldStride=()=>stride;
    let playbackRules=new Map(), playbackClocks=new Map(), movement=null, playbackMotion='', playbackRunning=false;
    const layerValues=new Map();let manualPose=-1,layerRevision=0,conditionValues=null,conditionMeta={rules:[],unsupported:[]};
    const setLayer=(key,value)=>{
      if(typeof key!=='string'||key.length>360||!Number.isFinite(value)||layerValues.size>=256&&!layerValues.has(key))return;
      layerValues.set(key,Math.max(0,Math.min(1,value)));layerRevision++;lastSample='';lastSampleMode='';
    };
    const resetLayers=()=>{layerValues.clear();layerRevision++;lastSample='';lastSampleMode='';};
    iframe.contentWindow.cpmWorldLayerRevision=()=>layerRevision;
    iframe.contentWindow.cpmWorldLayerValue=key=>layerValues.get(key);
    iframe.contentWindow.cpmWorldManualPose=()=>manualPose;
    const conditionOverrides=new Map(),tuneKey='wildgrid.cpm.conditions.v1:'+file.name;
    function applyConditionOverride(rule,slot,value){
      const target=rule?.thresholds.find(t=>t.slot===slot);if(!target)return false;
      if(value!==null&&(!Number.isFinite(value)||Math.abs(value)>1e7))return false;
      let map=conditionOverrides.get(rule.identity);
      if(!map){map=new Map();conditionOverrides.set(rule.identity,map);}
      if(value===null||value===target.original)map.delete(slot);else map.set(slot,value);
      if(!map.size)conditionOverrides.delete(rule.identity);
      return true;
    }
    function persistConditionTuning(){
      try{localStorage.setItem(tuneKey,JSON.stringify([...conditionOverrides].map(([id,values])=>[id,[...values]])));return true;}
      catch{return false;}
    }
    function tuneCondition(identity,slot,value){
      const rule=conditionMeta.rules.find(r=>r.identity===identity);
      if(!rule)return false;
      if(slot===null)conditionOverrides.delete(identity);
      else if(!applyConditionOverride(rule,slot,value))return false;
      lastSample='';lastSampleMode='';return persistConditionTuning();
    }
    iframe.contentWindow.cpmWorldConditionTuning=identity=>conditionOverrides.get(identity);
    iframe.contentWindow.cpmWorldReadConditions=bytes=>{
      conditionMeta=iframe.contentWindow.cpmConditionReader.read(bytes);
      try{
        const saved=JSON.parse(localStorage.getItem(tuneKey));
        if(Array.isArray(saved))for(const [id,values] of saved.slice(0,128)){
          const rule=conditionMeta.rules.find(r=>r.identity===id);
          if(rule&&Array.isArray(values))for(const [slot,value] of values.slice(0,16))applyConditionOverride(rule,slot,value);
        }
      }catch{}
    };
    iframe.contentWindow.cpmWorldConditions=()=>conditionMeta;
    iframe.contentWindow.cpmWorldConditionValues=()=>conditionValues;
    iframe.contentWindow.cpmWorldReadSpeed=bytes=>{playbackRules=readCpmSpeedRules(bytes);playbackClocks.clear();};
    const stageClocks=new WeakMap(),stageSpeedRules=new WeakMap();
    iframe.contentWindow.cpmWorldStageElapsed=(stage,track,elapsed)=>{
      const rule=playbackRules.get(track.cpmFilename);
      if(!rule)return elapsed;
      let row=stageClocks.get(stage);
      if(!row||row.phase!==stage.phase||row.start!==stage.start){
        row={phase:stage.phase,start:stage.start,tracks:new Map()};stageClocks.set(stage,row);
      }
      // One-shot transitions must be able to finish at rest. The model's
      // gait freeze and reverse still apply to its looping Main clips.
      let spec=stageSpeedRules.get(rule);
      if(!spec){spec={...rule,freeze:false,reverse:false,min:Math.max(.05,rule.min),max:Math.max(.05,rule.max)};stageSpeedRules.set(rule,spec);}
      const speed=cpmMeasuredSpeed(rule.source,movement??{});
      const old=row.tracks.get(track)??cpmSpeedStep(null,spec,0,speed);
      const state=cpmSpeedStep(old,spec,elapsed,speed,Infinity);
      row.tracks.set(track,state);
      return state.elapsed;
    };
    iframe.contentWindow.cpmWorldTrackPhase=(name,duration,conditionStart=null)=>{
      if(stride===null&&conditionStart==null)return null;
      const rule=playbackRules.get(name);
      if(!rule)return conditionStart==null?stride:null; // Existing models without PowerTools metadata retain their gait.
      let state=playbackClocks.get(name);
      if(conditionStart!=null&&state?.conditionStart!==conditionStart)state=null;
      if(playbackRunning||!state){
        state=cpmSpeedStep(state,rule,renderClock,cpmMeasuredSpeed(rule.source,movement));
        state.conditionStart=conditionStart;playbackClocks.set(name,state);
      }
      return cpmStridePhase(state.elapsed,1,duration);
    };
    iframe.contentWindow.cpmWorldGait = () => [gaitPhase,climbPose?0:gaitAmount,aimYaw,aimPitch,climbPose?-climbPose.right*Math.PI/180*climbPose.weight:(rightPunch===null?armSwing:0),climbPose?-climbPose.left*Math.PI/180*climbPose.weight:(leftPunch===null?leftSwing:0),climbPose?climbPose.rightLeg*Math.PI/180*climbPose.weight:0,climbPose?climbPose.leftLeg*Math.PI/180*climbPose.weight:0];
    let gearMask=0, lightInput=0;
    iframe.contentWindow.cpmWorldGear=()=>gearMask;
    iframe.contentWindow.cpmWorldLightInput=()=>lightInput;
    const projectSource=prepared?.ext==='cpmproject'?prepared:null;
    const cachedEntries=!!projectSource?.entries;
    const data=projectSource?'':encode(prepared?.bytes.buffer??await file.arrayBuffer());
    if (!active()) throw new Error('Model selection changed');
    iframe.contentWindow.cpmProjectSource=projectSource;
    if(!captureOnly)api.setWorldDriven?.(true);
    api.load(data, file.name);
    api.setTargetFps(60);
    const state = await waitFor(() => {
      if(api.loadingStatus){
        const status=api.loadingStatus();
        if(status==null)return false;
        if(status!=='Loaded')throw new Error(status);
      }
      const state = JSON.parse(api.state());
      if (state.loading) return false;
      if (state.status !== 'Loaded') throw new Error(state.status);
      return state;
    }, 'CPM model did not finish loading', active);
    iframe.contentWindow.cpmProjectSource=null;
    punchMask=state.punchMask??0;ladderMask=state.ladderMask??0;
    // Sample immediately if the viewer is ready, instead of waiting another native tick.
    const direct=!captureOnly&&api.setWorldDriven?.(true);
    const baseline=bridge.snapshot().revision;
    await waitFor(() => {
      if(bridge.snapshot().revision===baseline&&direct)api.renderWorldFrame();
      const snapshot=bridge.snapshot();
      // A fully hidden avatar is valid and may have a visibility toggle.
      return snapshot.revision>baseline&&(!captureOnly||snapshot.frame.length);
    }, 'The model did not finish its first render', active);
    if(captureOnly) {
      return {
        dispose,
        async pose(phase, walking) {
          if(disposed)throw new Error('Capture closed');
          const motion=walking?'walk':'idle', revision=bridge.snapshot().revision;
          gaitPhase=phase;gaitAmount=walking?.75:0;renderClock=performance.now();
          blender.select(motion+'/-1',renderClock-200);
          api.control(motion,walking?4.7:0,-1,false);
          return waitFor(()=>{
            const result=bridge.snapshot();
            return result.revision>=revision+2&&result.frame.length?result.frame:null;
          },'CPM pose capture timed out',()=>!disposed&&active());
        },
        texture:key=>bridge.getTexture(key)
      };
    }
    try{program=makeProgram(gl,!captureOnly);}catch(error){if(!captureOnly&&typeof gl.texStorage3D==="function"){paletteFailed=true;program=makeProgram(gl,false);}else throw error;}
    const u = Object.fromEntries(['projection','view','origin','uViewOrigin','uWrapUv','yaw','uTilt','uImpactRoll','skin','textured','uGlow','uLighting','uFirstPerson','uEye','uActorLights[0]','uActorAmbient','uActorDaylight','uHurtTint','uShadeVeil','uWarpTint','uCpmPalette','uCpmDirect','uCpmShade'].map(name => [name,gl.getUniformLocation(program,name)]));
    const a = Object.fromEntries(['p','uv','color','cpmNormal','cpmPart'].map(name => [name,gl.getAttribLocation(program,name)]));
    const staged=state.format==='project';
    let gestureEnded;
    iframe.contentWindow.cpmWorldGestureEnded=index=>gestureEnded?.(index);
    // CPM-PowerTools blends from the last displayed pose to the live
    // composite. Setup and Finish clocks run underneath the same blend.
    if(staged)iframe.contentWindow.cpmWorldActualPose=key=>blender.select('project:'+key,renderClock);
    function resetPlayback(){
      controlKey='';lastSample='';api.resetPlayback?.();
      blender.select(Symbol('reset'),renderClock);
    }
    let revision = -1, packets = [], controlKey = '', sampleMode='', sampleKey='', lastSample='', parked=false;
    let lastSampleMode='',lastPoseRate=-1,nextPoseAt=0;const posePhase=cpmPosePhase(nextNativePoseSlot++);
    api.setTargetFps(60);
    let worldDriven=api.setWorldDriven?.(true)===true;iframe.contentWindow.cpmWorldReuse=worldDriven;
    function setParked(value){
      if(disposed||!worldDriven)return false;
      parked=!!value;
      iframe.classList.toggle('native-model-runtime',!parked);
      if(parked)api.control('idle',0,-1,false);
      else{lastSample='';lastSampleMode='';controlKey='';}
      return true;
    }
    function sample(rate=0){
      if(parked||!worldDriven)return;
      const requested=nativeGpuPaletteEnabled&&!captureOnly&&!paletteFailed&&!!u.uCpmDirect;
      if(requested&&!paletteGpu){try{paletteGpu=createDirectPalette(gl);}catch{paletteFailed=true;}if(!paletteGpu)paletteFailed=true;}
      const nextPalette=requested&&!paletteFailed&&!!paletteGpu;
      if(nextPalette!==usePalette){usePalette=nextPalette;lastSample='';nextPoseAt=0;revision=-1;}
      if(sampleKey===lastSample)return;
      const interval=rate>0?1000/rate:0;
      // Pose/gesture selection still starts immediately. Continuous gait,
      // camera and held-item inputs take effect on the next scheduled pose.
      const force=sampleMode!==lastSampleMode||rate!==lastPoseRate;
      if(interval&&!force&&renderClock+.45<nextPoseAt)return;
      try{
        iframe.contentWindow.cpmWorldCompactPalette=usePalette;
        if(api.renderWorldFrame()){
          const rephase=rate!==lastPoseRate||!lastSampleMode;
          nextPoseAt=cpmNextPoseAt(renderClock,nextPoseAt,rate,force,rephase,posePhase);
          lastSample=sampleKey;lastSampleMode=sampleMode;lastPoseRate=rate;
        }
      }catch(error){
        worldDriven=false;api.setWorldDriven(false);api.setTargetFps(60);
        console.warn('CPM synchronized preview fell back to its own clock',error);
      }
    }
    const animations = state.animations || [];
    let swapSkin=null,skinRevision=0,skinKey=null;
    function replacePlayerSkin(pixels){
      if(pixels===null){swapSkin=null;skinRevision++;return true;}
      if(!(pixels instanceof Uint8Array)||pixels.length!==64*64*4)return false;
      const keys=[...new Set(bridge.snapshot().frame.filter(p=>p.key&&!p.glow).map(p=>p.key))];
      const standard=keys.filter(key=>/^dyn_[0-9]+$/.test(key)&&bridge.getTexture(key)?.width===64&&bridge.getTexture(key)?.height===64);
      // Never overwrite a large/custom atlas, or guess between multiple possible textures.
      if(keys.length!==1||standard.length!==1)return false;
      skinKey=standard[0];swapSkin=pixels;skinRevision++;return true;
    }
    let atlasPatch=new Uint8Array(0);
    function syncTexture(key) {
      if (!key) return null;
      const source = bridge.getTexture(key);
      if (!source) return null;
      let current = textures.get(key);
      const swap=key===skinKey&&swapSkin&&source.width===64&&source.height===64?swapSkin:null;
      const alternate=swap?skinRevision:0;
      if (!current || current.revision !== source.revision || current.skinRevision!==alternate) {
        if (!current) current = { texture: gl.createTexture() };
        gl.bindTexture(gl.TEXTURE_2D, current.texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        const sameSize=current.width===source.width&&current.height===source.height;
        if(!sameSize){
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          const repeat=(source.width&(source.width-1))===0&&(source.height&(source.height-1))===0;
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,source.width,source.height,0,gl.RGBA,gl.UNSIGNED_BYTE,swap||source.bytes);
          current.width=source.width;current.height=source.height;
        }else if(!swap&&!current.skinRevision&&source.dirty&&current.revision===source.previousRevision&&source.dirty.w*source.dirty.h<source.width*source.height*.65){
          const {x,y,w,h}=source.dirty,stride=w*4,bytes=stride*h;
          if(atlasPatch.byteLength<bytes)atlasPatch=new Uint8Array(bytes);
          for(let row=0;row<h;row++){
            const start=((y+row)*source.width+x)*4;
            atlasPatch.set(source.bytes.subarray(start,start+stride),row*stride);
          }
          gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,atlasPatch.subarray(0,bytes));
        }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,source.width,source.height,gl.RGBA,gl.UNSIGNED_BYTE,swap||source.bytes);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        current.revision = source.revision;current.skinRevision=alternate; textures.set(key,current);
      }
      return current.texture;
    }
    function control(motion, index, playing, now, phase, amount, headYaw, pitch, swing, gear=0, light=0, orbit=false, held=false, sneaking=false, heldOffhand=false, offhandSwing=0, punchProgress=1, climb=null, motionVelocity=null, inputs=null, pose=-1) {
      conditionValues=inputs;manualPose=pose;
      // Prefer the model's own CPM ladder pose. The shared procedural gait
      // covers climb phases that do not have an authored clip.
      const onLedge=orbit&&!!climb;
      const ladder=!onLedge?null:
        (ladderMask&1)&&(climb.stepping||!(ladderMask&2))?'climb_ladder':
        !climb.stepping&&(ladderMask&2)?'on_ladder':null;
      if(ladder)motion=ladder;
      climbPose=onLedge&&!ladder?climb:null;
      strideCycle=!climbPose&&['walk','run','sneakwalk'].includes(motion)&&Number.isFinite(phase)
        ?phase*.6661999821662903/(2*Math.PI):null;
      stride=cpmStridePhase(strideCycle,1,1);
      if(motion!==playbackMotion)playbackClocks.clear();
      playbackMotion=motion;playbackRunning=playing;
      const nominal=motion==='run'?6.3:motion==='walk'?4.7:motion==='sneakwalk'?1.3:0;
      movement=motionVelocity??{z:-nominal};
      carryMotion=orbit&&(motion==='walk'||motion==='run'||motion==='sneakwalk')&&amount>.005;
      gearMask=gear;lightInput=light;renderClock=now; gaitPhase=phase; gaitAmount=amount; aimYaw=headYaw; aimPitch=-pitch; armSwing=swing;orbitAim=orbit;holdingBlock=held;holdingOffhand=heldOffhand;leftSwing=offhandSwing;crouched=sneaking;headAngles[0]=aimYaw;headAngles[1]=aimPitch;
      const active=orbit&&punchProgress>0&&punchProgress<1;
      rightPunch=active&&(punchMask&1)&&swing>0?punchProgress:null;
      leftPunch=active&&(punchMask&2)&&offhandSwing>0?punchProgress:null;
      const punchState=(rightPunch!==null?1:0)|(leftPunch!==null?2:0);
      if(!staged)blender.select(motion+'/'+index+'/'+gear+'/'+punchState,now);
      const next = [motion,index,playing,pose].join('/');
      sampleMode=next+'/'+punchState+'/'+Number(onLedge);
      sampleKey=[next,now,phase,amount,headYaw,pitch,swing,gear,light,orbit,held,sneaking,heldOffhand,offhandSwing,punchProgress,climbPose?.weight,climbPose?.right].join('/');
      if (next === controlKey) return;
      controlKey = next;
      api.control(motion, motion==='run'?6.3:motion==='walk'?4.7:motion==='sneakwalk'?1.3:0, index, playing);
      // Live poses use the host frame clock; the native fallback runs at 60 Hz.
    }
    function syncPackets() {
      const next = bridge.snapshot();
      if (next.revision !== revision) {
        revision = next.revision;
        const uploadState=usePalette&&paletteGpu?paletteGpu.beginUpload():null;
        try{packets = next.frame.map((p,i) => {
          const buf = buffers[i] ?? (buffers[i]={points:gl.createBuffer(),indices:gl.createBuffer()});
          let direct=null;if(usePalette&&paletteGpu){try{direct=paletteGpu.prepare(p,buf)}catch(error){paletteFailed=true;console.warn("CPM direct fallback",error)}}
          if(!direct){gl.bindBuffer(gl.ARRAY_BUFFER,buf.points);
          const byteLength=(p.vertexCount??p.vertices.length/p.stride)*p.stride*4;
          if(!buf.vertexCapacity||byteLength>buf.vertexCapacity){
            // Reuse vertex storage rather than orphaning it every animation frame.
            buf.vertexCapacity=Math.ceil(byteLength/16384)*16384;
            gl.bufferData(gl.ARRAY_BUFFER,buf.vertexCapacity,gl.DYNAMIC_DRAW);
          }
          gl.bufferSubData(gl.ARRAY_BUFFER,0,materializePalette(p));}
          const prior=buf.order;
          if((p.vertices||buf.orderSource!==p.indices)&&(!prior||prior.length!==p.indices.length||!p.indices.every((value,j)=>value===prior[j]))){
            buf.order=p.indices.slice();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.indices);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,p.indices,gl.STATIC_DRAW);
          }
          buf.orderSource=p.indices;
          return {direct,source:p,key:p.key,stride:p.stride,uv:p.uv,color:p.color,glow:p.glow,count:p.indices.length,headRanges:p.headRanges,buf};
        });}finally{if(uploadState)paletteGpu.endUpload(uploadState);}
      }
    }
    function castShadow(submit,player){
      syncPackets();
      for(const p of packets){
        if(p.glow)continue;
        const texture=syncTexture(p.key);if(p.key&&!texture)continue;
        const direct=submit.cpmPalette===true?p.direct:null;
        if(p.direct&&!direct){gl.bindBuffer(gl.ARRAY_BUFFER,p.buf.points);gl.bufferData(gl.ARRAY_BUFFER,materializePalette(p.source),gl.DYNAMIC_DRAW);p.buf.vertexCapacity=0;}
        submit(direct?.points??p.buf.points,p.count,direct?36:p.stride*4,direct?24:p.uv*4,texture,player.x,player.y,player.z,-(player.facingYaw??player.yaw),true,p.buf.indices,.1,player.glideTilt??0,0,null,player.impactRoll??0,gl.UNSIGNED_SHORT,false,direct);
      }
    }
    // Native animations are sampled before draw. Give the inventory its own
    // look inputs even when the simulation clock and pose limiter are paused.
    function drawPreview(projection,view,player,time){
      const savedYaw=aimYaw,savedPitch=aimPitch,savedOrbit=orbitAim,key=sampleKey;
      try{
        orbitAim=true;
        headAngles[0]=aimYaw=player.headYaw;
        headAngles[1]=aimPitch=-player.pitch;
        sampleKey=key+'/inventory/'+aimYaw+'/'+aimPitch;
        sample(0);
        draw(projection,view,player,time,true,false,0,null);
      }finally{
        headAngles[0]=aimYaw=savedYaw;
        headAngles[1]=aimPitch=savedPitch;
        orbitAim=savedOrbit;
        sampleKey=key;
        nextPoseAt=0;
      }
    }
    function draw(projection, view, player, time, standing, walking, gait, lighting, firstPersonEye=null) {
      gl.useProgram(program);bindRenderCaveBlackout(gl,program); gl.activeTexture(gl.TEXTURE0);
      syncPackets();
      gl.uniform4fv(u['uActorLights[0]'],player.pointLights??NO_ACTOR_LIGHTS);
      gl.uniform3fv(u.uActorAmbient,player.ambientLight??FULL_ACTOR_AMBIENT);
      gl.uniform4fv(u.uActorDaylight,player.actorDaylight??NO_ACTOR_DAYLIGHT);
      gl.uniform1f(u.uHurtTint,player.hurtTint??0);
      gl.uniform1f(u.uWarpTint,player.warpTint??0);
      gl.uniform1f(u.uShadeVeil,player.shadeVeil??0);
      if(lighting)lighting.apply(program);else unlitSun(gl,program);
      gl.uniformMatrix4fv(u.projection,false,projection); gl.uniformMatrix4fv(u.view,false,view);
      // Add local bone offsets in view space, not to world height/position in float32.
      // Keeps nearly coincident lids, brows and eye overlays apart at large heights.
      const {x,y,z}=player;
      gl.uniform3f(u.uViewOrigin,view[0]*x+view[4]*y+view[8]*z+view[12],view[1]*x+view[5]*y+view[9]*z+view[13],view[2]*x+view[6]*y+view[10]*z+view[14]);
      gl.uniform3f(u.origin,x,y,z); gl.uniform1f(u.yaw,-(player.facingYaw??player.yaw));
      gl.uniform1i(u.skin,0);if(u.uCpmPalette){gl.uniform1i(u.uCpmPalette,DIRECT_PALETTE_UNIT);bindDirectPalette(gl);}gl.uniform1f(u.uTilt,player.glideTilt??0);gl.uniform1f(u.uImpactRoll,player.impactRoll??0);
      gl.uniform1f(u.uFirstPerson,firstPersonEye?1:0);
      if(firstPersonEye)gl.uniform3fv(u.uEye,firstPersonEye);
      gl.enable(gl.BLEND); gl.depthFunc(gl.LEQUAL);
      for (const p of packets) {
        const texture = syncTexture(p.key);
        if (p.key && !texture) continue;
        // Bind a complete fallback texture even when the shader branches away from sampling.
        if (texture) gl.bindTexture(gl.TEXTURE_2D,texture);
        const atlas=p.key&&bridge.getTexture(p.key);
        gl.uniform1f(u.uWrapUv,atlas&&((atlas.width&(atlas.width-1))||(atlas.height&(atlas.height-1)))?1:0);
        gl.uniform1f(u.textured,texture?1:0);gl.uniform1f(u.uGlow,p.glow?1:0);
        // CPM editor glow is ONE+ONE (not SRC_ALPHA+ONE). Keep scene alpha compositable.
        gl.blendFuncSeparate(p.glow?gl.ONE:gl.SRC_ALPHA,p.glow?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(true);
        const dp=p.direct; if(u.uCpmDirect){gl.uniform1i(u.uCpmDirect,dp?1:0);gl.uniform1i(u.uCpmShade,dp?.shade?1:0);if(dp)bindDirectPalette(gl,dp.texture);}
        gl.bindBuffer(gl.ARRAY_BUFFER,dp?.points??p.buf.points);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.buf.indices);
        const stride=dp?36:p.stride*4;
        gl.enableVertexAttribArray(a.p);gl.vertexAttribPointer(a.p,3,gl.FLOAT,false,stride,0);
        if(dp){gl.disableVertexAttribArray(a.color);gl.vertexAttrib4f(a.color,1,1,1,1);gl.enableVertexAttribArray(a.cpmNormal);gl.vertexAttribPointer(a.cpmNormal,3,gl.FLOAT,false,stride,12);gl.enableVertexAttribArray(a.cpmPart);gl.vertexAttribPointer(a.cpmPart,1,gl.FLOAT,false,stride,32);}
        else{gl.enableVertexAttribArray(a.color);gl.vertexAttribPointer(a.color,4,gl.FLOAT,false,stride,p.color*4);if(a.cpmNormal>=0)gl.disableVertexAttribArray(a.cpmNormal);if(a.cpmPart>=0)gl.disableVertexAttribArray(a.cpmPart);}
        if(texture){gl.enableVertexAttribArray(a.uv);gl.vertexAttribPointer(a.uv,2,gl.FLOAT,false,stride,dp?24:p.uv*4);}
        else { gl.disableVertexAttribArray(a.uv); gl.vertexAttrib2f(a.uv,0,0); }
        const omit=firstPersonEye&&p.headRanges;
        if(!omit?.length)gl.drawElements(gl.TRIANGLES,p.count,gl.UNSIGNED_SHORT,0);
        else{
          let start=0;
          for(let i=0;i<omit.length;i+=2){
            if(omit[i]>start)gl.drawElements(gl.TRIANGLES,omit[i]-start,gl.UNSIGNED_SHORT,start*2);
            start=omit[i+1];
          }
          if(start<p.count)gl.drawElements(gl.TRIANGLES,p.count-start,gl.UNSIGNED_SHORT,start*2);
        }
      }
      if(a.cpmNormal>=0)gl.disableVertexAttribArray(a.cpmNormal);if(a.cpmPart>=0)gl.disableVertexAttribArray(a.cpmPart);gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND);
    }

    return { native:true, prepareRender:syncPackets,needsPrepareRender:()=>!!(usePalette&&paletteGpu&&bridge.snapshot().revision!==revision), poseOutside(distance){return distance>3.1&&capturedPoseOutside(bridge.snapshot().frame,distance);}, replacePlayerSkin, publish(){iframe.classList.add('native-model-runtime');}, cachedEntries, animations, animationGroups:state.animationGroups, conditions:conditionMeta.rules.map(r=>r.main), unsupportedConditions:conditionMeta.unsupported.length, conditionTuning:conditionMeta.rules.filter(r=>r.thresholds.length).map(({main,identity,thresholds})=>({main,identity,thresholds})), tunedCondition:(id,slot)=>conditionOverrides.get(id)?.get(slot), tuneCondition, setLayer:staged?setLayer:undefined, layerValue:key=>layerValues.get(key), resetLayers, setParked, hasLightInput:state.hasLightInput, hasEyeGlow:state.hasEyeGlow, swimStyle:state.swimStyle, control, sample, resetPlayback, drawPreview, onGestureEnded(callback){gestureEnded=callback;}, draw, castShadow, handBone:()=>bone, heldHand:(left=false)=>left?bridge.snapshot().leftHand:bridge.snapshot().rightHand, dispose, trackCount:animations.length, hasHand:false };
  } catch (error) { dispose(); throw error; }
}