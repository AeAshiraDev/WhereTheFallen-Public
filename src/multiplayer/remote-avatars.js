import {outsidePlaneDistance} from '../cpm/cpm-view-culling.js';
import {viewPlanes} from '../render/view-culling.js';
import {avatarRenderY} from '../player/avatar-render-offset.js?v=1';
import {sharedUpload} from './room.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {vanillaStrike,makeEquip,thirdHeldPose} from '../player/held-block.js?v=shield-grip1';
import {fetchLibraryModel} from '../cpm/model-library.js?v=library1';
import {prepareCpmFile} from '../cpm/cpm-model-cache.js?v=4';
import {loadNativeWorldModel} from '../cpm/cpm-native-world.js?v=hullcorner1';
import {withDirectPaletteUploadBatch} from '../cpm/cpm-direct-palette.js';
import {CPM_POSE_MOTIONS as byPose,cpmTiltTarget,stepCpmTilt,cpmRelativePitch} from '../cpm/cpm-body-angles.js?v=2';
import {readBrowserCpmProject} from '../cpm/cpm-project-reader.js?v=glide1';
import {loadCpmRenderer,loadVanillaHand} from '../cpm/cpm-renderer.js?v=avatar-sun1-crosspose3-straightlimb1';
import {DEFAULT_SKIN} from '../player/player-skins.js?v=collection2';

const multiply=(m,x,y,z,w)=>[
 m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,
 m[2]*x+m[6]*y+m[10]*z+m[14]*w,m[3]*x+m[7]*y+m[11]*z+m[15]*w,
];
export function projectName(view,projection,x,y,z){
 const [cx,cy,depth,w]=multiply(projection,...multiply(view,x,y,z,1));
 if(w<=0||depth< -w||depth>w||Math.abs(cx)>w||Math.abs(cy)>w)return null;
 return [(1+cx/w)*50,(1-cy/w)*50];
}
const angles=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const NAME_RANGE=48,MODEL_RANGE=96,SHADOW_RANGE=14;
export function interpolatedAvatar(history,now){
 if(!history?.length)return null;
 const t=now-115;
 let a=history[0],b=a;
 for(const p of history){b=p;if(p.at>=t)break;a=p;}
 if(a===b||b.at<=a.at){
   const previous=history.at(-2),age=t-a.at;
   if(!a.moving||!previous?.moving||age<=0||a.at-previous.at<16||a.at-previous.at>180)return a;
   const f=Math.min(40,age)/(a.at-previous.at);
   const result={...a};
   for(const k of ['x','y','z'])result[k]+=(a[k]-previous[k])*f;
   result.gaitPhase+=angles(previous.gaitPhase,a.gaitPhase)*f;
   return result;
 }
 const f=Math.min(1,Math.max(0,(t-a.at)/(b.at-a.at)));
 const result={...(f<.5?a:b)};
 for(const k of ['x','y','z','pitch','headYaw'])result[k]=a[k]+(b[k]-a[k])*f;
 // Gait wraps every stride; ordinary lerp spins the legs backward at the wrap.
 result.gaitPhase=a.gaitPhase+angles(a.gaitPhase,b.gaitPhase)*f;
 result.yaw=a.yaw+angles(a.yaw,b.yaw)*f;
 return result;
}
export function remoteSwing(event,now){
 if(!event)return {arm:0,progress:1};
 const progress=Math.max(0,Math.min(1,(now-event.at)/(event.kind==='place'?270:300)));
 return {arm:progress>=1?0:Math.sin(Math.PI*Math.sqrt(progress))*(event.kind==='place'?.65:1.05),progress};
}
// Only packet preparation is batched; actual draws and atlas/held uploads keep their original order.
export function prepareRemotePaletteBatch(gl,draws,{shadow=false,local=null}={}){
 if(typeof gl.texStorage3D!=='function')return 0;
 const pending=[];
 if(local?.needsPrepareRender?.())pending.push(local);
 for(const a of draws){
  if(((!a.nearSelf&&!a.outside)||(shadow&&a.shadow))&&a.renderer.needsPrepareRender?.()&&!pending.includes(a.renderer))pending.push(a.renderer);
 }
 if(pending.length<2)return 0;
 withDirectPaletteUploadBatch(gl,()=>{for(const renderer of pending)renderer.prepareRender();});
 return pending.length;
}
export function createRemoteAvatars(gl,layer){
 // One renderer at most per other room member (three peers). Range is a draw
 // decision, not a lifetime decision. Leaving the room still releases everything.
 const peers=new Map();
 let buildQueue=Promise.resolve();
 function flushModel(p,keepRenderer=false){
   clearTimeout(p.timer);p.timer=0;
   p.controller?.abort();p.controller=null;p.source=null;
   if(!keepRenderer){p.renderer?.dispose();p.renderer=null;p.shown=null;p.applied=-1;p.ended=-1;}
 }
 function park(p){
   if(p.renderer?.native&&p.renderer.setParked?.(true)!==true){
     // A fallback renderer on its own clock cannot idle offscreen.
     p.renderer.dispose();p.renderer=null;
   }
 }
 function wake(p){
   if(p.renderer?.native&&p.renderer.setParked?.(false)!==true){p.renderer.dispose();p.renderer=null;}
   if(p.model&&(!p.renderer||p.renderedModel!==p.model)&&!p.controller)loadModel(p);
 }
 function remove(id,p){flushModel(p);changeSkin(p,null);p.tag.remove();peers.delete(id);}
 function changeModel(p,name){
   flushModel(p,Boolean(name&&p.inRange));p.model=name;
   if(!p.renderer||!name)p.tag.dataset.appearance=name?'loading':'default';
   if(name&&p.inRange&&(!p.renderer||p.renderedModel!==name))loadModel(p);
 }
 function changeSkin(p,ref){
   clearTimeout(p.skinTimer);p.skinTimer=0;p.skinKey=ref;
   p.skinRenderer?.dispose();p.skinRenderer=null;
   const ticket=p.skinTicket=(p.skinTicket??0)+1;
   delete p.tag.dataset.skin;
   if(!p.model)p.tag.dataset.appearance=!ref||ref===DEFAULT_SKIN?'default':'skin-loading';
   if(!ref||ref===DEFAULT_SKIN)return;
   p.skinTimer=setTimeout(async()=>{
     try {
       const built=await loadVanillaHand(gl,ref);
       if(ticket!==p.skinTicket){built.dispose();return;}
       p.skinRenderer=built;p.tag.dataset.skin=ref;
       if(!p.model)p.tag.dataset.appearance='skin';
     }catch{if(ticket===p.skinTicket&&!p.model)p.tag.dataset.appearance='default';}
   },200);
 }
 function loadModel(p){
   const name=p.model;
   if(!p.renderer)p.tag.dataset.appearance='loading';
   const controller=new AbortController(),active=()=>p.controller===controller&&!controller.signal.aborted;
   p.controller=controller;
   // Avoid repeatedly decoding if a partner is rapidly browsing the library.
   p.timer=setTimeout(async()=>{
     const build=async()=>{
     let renderer=null;
     try{
       if(!active())return;
       const upload=sharedUpload(name);
       const file=p.source?.file??await (upload?p.room.fetchSharedModel(name,controller.signal):fetchLibraryModel(name,controller.signal));
       if(!active())return;
       const prepared=p.source?p.source.prepared:await prepareCpmFile(file,active,{background:true,signal:controller.signal});
       if(!active())return;
       if(upload&&upload[2]==='cpmproject'&&!prepared?.entries)throw Error('Shared project exceeds the unpacking limit.');
       p.source={file,prepared};
       try{renderer=await loadNativeWorldModel(gl,file,active,{prepared,staging:true});}
       catch(error){
         if(!active()||!/\.cpmproject$/i.test(file.name))throw error;
         renderer=await loadCpmRenderer(gl,await readBrowserCpmProject(file,prepared));
       }
       if(!active()){renderer.dispose();return;}
       const previous=p.renderer;
       p.renderer=renderer;p.renderedModel=name;p.shown=null;p.applied=-1;p.ended=-1;
       if(p.inRange)renderer.publish?.();
       p.tag.dataset.appearance=renderer.native?'cpm':'cpm-legacy';
       previous?.dispose();
       renderer.onGestureEnded?.(index=>{
         if(p.renderer===renderer&&index===p.index){p.ended=p.applied;p.tag.dataset.pose='-1';}
       });
       if(!p.inRange)park(p);
     }catch{
       if(active()&&!p.renderer)p.tag.dataset.appearance='fallback';
     }finally{
       if(active()){p.controller=null;p.timer=0;}
     }
     };
     buildQueue=buildQueue.then(build,build);
   },180);
 }
 function prepare(room,{projection,view,eye,originX,originZ,dt,local,firstPerson,vanilla,lighting,visible,occluded,lit,cpmPoseRate,measureCpm,lightingAt,drawHeld,castHeld,warpVisual,readLight}){
   for(const [id,p] of peers)if(!room.avatars.has(id))remove(id,p);
   const now=performance.now(),follow=1-Math.exp(-dt*20),draws=[];
   let shadowExtent=3.25,planes=null;
   for(const [id,target] of room.avatars){
     const dist=Math.hypot(target.x-eye[0],target.y+1-eye[1],target.z-eye[2]);
     let p=peers.get(id);
     const look=room.appearances.get(id), model=look?.model??null;
     // Use hysteresis to avoid flicker and keep an already-loaded renderer asleep.
     const inRange=dist<=(p?.inRange?MODEL_RANGE+12:MODEL_RANGE);
     if(!inRange){
       if(p){
         p.tag.hidden=true;
         if(p.inRange){p.inRange=false;park(p);}
         if(model!==p.model)changeModel(p,model);
       }
       continue;
     }
     const returning=p&&!p.inRange;
     if(!p){
       const tag=document.createElement('span');tag.className='room-nametag';tag.hidden=true;
       tag.textContent=target.name||'Explorer';layer.append(tag);
       p={tag,id,room,inRange:true,source:null,renderedModel:null,shown:null,main:makeEquip(),off:makeEquip(),model:null,renderer:null,amount:0,controller:null,timer:0,applied:-1,ended:-1,index:-1,name:tag.textContent};
       p.tag.dataset.appearance='default';peers.set(id,p);
     }
     p.inRange=true;
     if(model!==p.model)changeModel(p,model);
     else if(returning)wake(p);
     const skin=look?.skin??null;
     if(skin!==(p.skinKey??null))changeSkin(p,skin);
     const pos=interpolatedAvatar(room.histories.get(id),now)??target;
     const transit=warpVisual?.(id,pos);
     if(transit?.hidden){p.tag.hidden=true;continue;}
     const nearSelf=firstPerson&&Math.hypot(pos.x-local.x,pos.y-local.y,pos.z-local.z)<.5;
     const x=pos.x-originX,z=pos.z-originZ,tagY=pos.y+(pos.sneaking?1.68:2.08);
     const tagPos=visible&&dist<=NAME_RANGE&&!nearSelf&&projectName(view,projection,x,tagY,z);
     p.tag.hidden=!tagPos||(occluded&&occluded(eye,[pos.x,tagY,pos.z]));
     if(!p.tag.hidden){
       if(p.name!==target.name){p.name=target.name;p.tag.textContent=target.name||'Explorer';}
       const left=tagPos[0].toFixed(3)+'%',top=tagPos[1].toFixed(3)+'%';
       if(p.tag.style.left!==left)p.tag.style.left=left;
       if(p.tag.style.top!==top)p.tag.style.top=top;
     }
     const actor={...pos,warpTint:transit?.tint,x,y:avatarRenderY(pos),z,poseHistory:p.poseHistory??={},facingYaw:pos.yaw,headPitch:pos.pitch,headYaw:pos.headYaw??0,grounded:!pos.airPose||pos.airPose==='idle'};
     const renderer=p.renderer??p.skinRenderer??vanilla;
     const gear=room.equipment.get(id);
     p.main.step(gear?.[0]??null,dt);p.off.step(gear?.[1]??null,dt);
     actor.rightHolding=!!p.main.type;actor.leftHolding=!!p.off.type;
     const swing=room.swings.get(id),action=remoteSwing(swing,now);
     actor.armSwing=action.arm;
     if(swing?.kind==='break')actor.vanillaAttackLift=vanillaStrike(action.progress).lift*1.22;
     const gait=actor.moving?(actor.sneaking?.45:actor.sprinting?.9:.72):0;
     p.amount+=(gait-p.amount)*follow;actor.gaitWeight=p.amount;
     let amount=p.amount;
     if(renderer.native){
       if(model===p.renderedModel)p.shown=look;
       const shown=p.shown;
       const revision=shown?.revision??0;
       if(p.applied!==revision){renderer.resetPlayback?.();p.applied=revision;p.ended=-1;}
       const selected=shown?.index;
       p.index=Number.isInteger(selected)&&selected>=0&&selected<(renderer.animations?.length??0)&&p.ended!==revision?selected:-1;
       const requested=byPose[renderer.animationGroups?.[p.index]?.pose?.toUpperCase()];
       const motion=requested??(actor.airPose&&actor.airPose!=='idle'?actor.airPose:actor.sneaking?(actor.moving?'sneakwalk':'sneak'):actor.moving?(actor.sprinting?'run':'walk'):'idle');
       const bodyPitch=cpmTiltTarget(motion,actor.pitch,{swimStyle:renderer.swimStyle,explicit:!!requested});
       p.cpmTilt=stepCpmTilt(p.cpmTilt??0,bodyPitch,dt);
       actor.glideTilt=p.cpmTilt;
       const preview=!actor.moving&&['sneakwalk','walk','run'].includes(requested);
       if(preview)amount=requested==='sneakwalk'?.45:.75;
       renderer.control(motion,p.index,true,now,preview?now*(requested==='run'?.011:requested==='sneakwalk'?.004:.007):actor.gaitPhase/.6661999821662903,amount,actor.headYaw,cpmRelativePitch(actor.pitch,actor.glideTilt,motion,bodyPitch),actor.armSwing??0,0,renderer.hasLightInput?(readLight?.(pos)??0):0,true,actor.rightHolding,actor.sneaking,actor.leftHolding,0,action.progress);
       if(renderer.sample){const t=measureCpm?performance.now():0;renderer.sample(cpmPoseRate);if(measureCpm)measureCpm(performance.now()-t);}
       if(p.tag.dataset.pose!==String(p.index))p.tag.dataset.pose=String(p.index);
     }else if(p.tag.dataset.pose!=='-1')p.tag.dataset.pose='-1';
     const shadowDistance=Math.hypot(pos.x-local.x,pos.y-local.y,pos.z-local.z);
     const shadow=shadowDistance<=SHADOW_RANGE&&!!renderer.castShadow;
     // Only skip the color draw after sampling this render frame. Do not pause
     // gestures, infer bounds from the preceding pose, or drop held geometry.
     const outside=!nearSelf&&!p.main.type&&!p.off.type&&renderer.poseOutside&&
       renderer.poseOutside(outsidePlaneDistance(planes??=viewPlanes(projection,view),actor.x,actor.y+1,actor.z));
     if(!nearSelf&&(!outside||shadow)&&lightingAt)Object.assign(actor,lightingAt(pos,p.main.type,p.off.type));
     if(shadow)shadowExtent=Math.max(shadowExtent,Math.ceil(shadowDistance+2.8));
     draws.push({renderer,actor,main:p.main,off:p.off,when:now+draws.length*.001,standing:!actor.moving&&actor.grounded,walking:actor.moving&&actor.grounded,amount,shadow,nearSelf,outside});
   }
   return {shadowExtent,
     prepareRender(options){return prepareRemotePaletteBatch(gl,draws,options);},
     forEachVisible(fn){for(const a of draws)if(!a.nearSelf)fn(a.actor);},
     castShadow(submit){prepareRemotePaletteBatch(gl,draws,{shadow:true});for(const a of draws)if(a.shadow){
       const {renderer,actor,when,standing,walking,amount}=a;
       renderer.preparePose?.(actor,when,standing,walking,amount);
       renderer.castShadow(submit,actor);
       for(const [left,hand] of [[false,a.main],[true,a.off]])if(hand.type){
         const pose=thirdHeldPose(actor,left?null:renderer.handBone?.(),hand.lower,renderer.heldHand?.(left),left,hand.type,renderer.vanillaPose);
         if(pose)castHeld?.(submit,hand.type,pose);
       }
     }},
     draw(){prepareRemotePaletteBatch(gl,draws);for(const {renderer,actor,when,standing,walking,amount,nearSelf,main,off,outside} of draws)if(!nearSelf&&!outside){
       renderer.draw(projection,view,actor,when,standing,walking,amount,actor.roofReadable||renderer.native&&!lit?null:lighting);
       if(main.type){
         const pose=thirdHeldPose(actor,renderer.handBone?.(),main.lower,renderer.heldHand?.(false),false,main.type,renderer.vanillaPose);
         if(pose)drawHeld(main.type,pose,actor);
       }
       if(off.type){
         const pose=thirdHeldPose(actor,null,off.lower,renderer.heldHand?.(true),true,off.type,renderer.vanillaPose);
         if(pose)drawHeld(off.type,pose,actor);
       }
     }},
   };
 }
 return {prepare,clear(){for(const [id,p] of peers)remove(id,p);}};
}