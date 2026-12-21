import { animateVanillaRig, vanillaRigState } from './vanilla-rig.js?v=straightlimb1';
import { sampleMantlePose } from './sprint-mantle.js?v=ladderpose1';
import { avatarArmPitch, avatarArmYaw, vanillaStrike, swordSweepPose } from './held-block.js?v=straightlimb1';

import { throwSwingPose } from '../survival/item-throw.js?v=2';

const TAU=Math.PI*2, RAD=Math.PI/180, cap=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,u)=>a+(b-a)*u;
const smooth=u=>u*u*(3-2*u);
const axes=['x','y','z'];
const fallback={position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]};
export const PLAYER_CLIPS=Object.freeze({
  idle:[2.68,true],walk:[.85,true],run:[.56,true],sneak:[2.68,true],sneak_walk:[1.15,true],
  jump:[.72,false],fall:[1,false],land:[.22,false],swim:[1,true],in_water:[2.68,true],
  fly:[1.25,true],glide:[1.25,true],climb:[.92,false],
  hold_right:[1,true],hold_left:[1,true],break_right:[.30,false],break_left:[.30,false],
  place_right:[.27,false],place_left:[.27,false],throw:[.40,false],sword_left:[.38,false],sword_right:[.38,false],
});
function fixed(n,limit){
  if(typeof n==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(n.trim()))n=Number(n);
  if(typeof n!=='number'||!Number.isFinite(n)||Math.abs(n)>limit)throw Error('Use numeric keyframes; expressions are not supported.');
  return n;
}
const vec=(point,limit)=>axes.map((axis,i)=>fixed(Array.isArray(point)?point[i]:point?.[axis],limit));
function bezOptions(k,name,bound){
  const v=k[name];return Array.isArray(v)&&v.length===3?v.map(n=>fixed(n,bound)):null;
}
export function readPlayerClips(animations,ids,names=PLAYER_CLIPS){
  const out=new Map();
  if(animations==null)return out;
  if(!Array.isArray(animations)||animations.length>100)throw Error('Too many animation clips.');
  let count=0;
  for(const clip of animations){
    const name=typeof clip?.name==='string'?clip.name.trim().toLowerCase():'';
    if(!Object.hasOwn(names,name))continue;
    if(out.has(name))throw Error('Use unique clip names: '+name);
    const entries=Object.entries(clip.animators??{});
    if(entries.length>256)throw Error('Too many animation groups.');
    const tracks=new Map();
    let end=0;
    for(const [id,animator] of entries){
      if(!ids.has(id)||animator?.type&&animator.type!=='bone')continue;
      if(!Array.isArray(animator?.keyframes))continue;
      const channels={};
      for(const k of animator.keyframes){
        if(++count>14000)throw Error('Use at most 14,000 player keyframes.');
        const ch=k?.channel;if(!Object.hasOwn(fallback,ch))continue;
        const t=fixed(k.time,60);if(t<0)throw Error('Keyframe time cannot be negative.');
        const lim=ch==='rotation'?36000:ch==='scale'?16:128;
        const p=Array.isArray(k.data_points)&&k.data_points.length?k.data_points:[k];
        const value=vec(p[0],lim),after=p.length>1?vec(p[1],lim):value;
        if(ch==='scale'&&[...value,...after].some(x=>x<=0))throw Error('Animation scale must be greater than 0.');
        (channels[ch]??=[]).push({t,value,after,interp:k.interpolation,
          lt:bezOptions(k,'bezier_left_time',60),rt:bezOptions(k,'bezier_right_time',60),
          lv:bezOptions(k,'bezier_left_value',lim),rv:bezOptions(k,'bezier_right_value',lim)});
        end=Math.max(end,t);
      }
      for(const list of Object.values(channels))list.sort((a,b)=>a.t-b.t);
      if(Object.keys(channels).length)tracks.set(id,channels);
    }
    if(tracks.size)out.set(name,{tracks,length:Math.max(.001,end,clip.length==null?0:fixed(clip.length,60)),loop:clip.loop==='loop'||clip.loop===true});
  }
  return out;
}
const cubic=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;};
function channelAt(list,t,ch){
  const n=list.length;
  if(t<list[0].t)return list[0].value;
  if(t>=list[n-1].t)return list[n-1].after;
  let l=0,r=n-1;
  while(r-l>1){const m=(l+r)>>1;if(t<list[m].t)r=m;else l=m;}
  const a=list[l], b=list[r], dt=b.t-a.t,u=(t-a.t)/dt;
  if(a.interp==='step')return a.after;
  return a.after.map((x,i)=>{
    const y=b.value[i];
    let value=mix(x,y,u);
    if(a.interp==='catmullrom'||b.interp==='catmullrom'){
      const p=list[l-1]?.after[i]??x,q=list[r+1]?.value[i]??y;
      value=.5*((2*x)+(-p+y)*u+(2*p-5*x+4*y-q)*u*u+(-p+3*x-3*y+q)*u*u*u);
    }else if(a.interp==='bezier'||b.interp==='bezier'){
      const h1=cap(a.rt?.[i]??dt/3,0,dt),h2=cap(dt+(b.lt?.[i]??-dt/3),h1,dt);
      let lo=0,hi=1;
      for(let j=0;j<12;j++){const m=(lo+hi)/2;if(cubic(0,h1,h2,dt,m)<t-a.t)lo=m;else hi=m;}
      value=cubic(x,x+(a.rv?.[i]??0),y+(b.lv?.[i]??0),y,(lo+hi)/2);
    }
    return ch==='scale'?Math.max(.001,value):value;
  });
}
export function samplePlayerClip(clip,progress){
  const out=new Map();
  if(!clip)return out;
  const t=cap(progress)*clip.length;
  for(const [id,channels] of clip.tracks){
    const p={};
    for(const [ch,list] of Object.entries(channels))p[ch]=channelAt(list,t,ch);
    out.set(id,p);
  }
  return out;
}
const fraction=n=>((n%1)+1)%1;
function cycle(clip,seconds){const p=seconds/clip.length;return clip.loop?fraction(p):cap(p);}
const fallbackClip={sneak_walk:'sneak',in_water:'swim',land:'idle'};
export function makePlayerClipSampler(model){
  const clips=model?.clips, groupArm=model?.armMembership;
  let lastKey=null,lastT=-Infinity,entered=0,old=null,last=null,transitionAt=0;
  return (player,ms)=>{
    if(!clips?.size)return null;
    const raw=vanillaRigState(player);
    let key=player.climbPose?'climb':raw;
    if(raw==='sneak'&&player.moving)key='sneak_walk';
    if(raw==='swim'&&player.airPose==='retroswim')key='in_water';
    if(raw==='flight')key='fly';
    if((key==='idle'||key==='walk'||key==='run')&&clips.has('land')&&Number.isFinite(player.poseHistory?.landed)&&
      ms>=player.poseHistory.landed&&ms-player.poseHistory.landed<clips.get('land').length*1000)key='land';
    if(lastKey!==key||ms<lastT||ms-lastT>400){
      old=ms>=lastT&&ms-lastT<=400?last:null;transitionAt=entered=ms;lastKey=key;
      if(key==='climb'||key==='land')old=null;
    }
    const age=(ms-entered)*.001;
    const clip=clips.get(key)??clips.get(fallbackClip[key]);
    const phase=clip?key==='climb'?player.climbProgress??0:
      ['walk','run','sneak_walk'].includes(key)?(clip.loop?fraction((player.gaitPhase??0)/TAU):cap(age/clip.length)):
      key==='land'?cap((ms-player.poseHistory.landed)*.001/clip.length):cycle(clip,age):0;
    const base=samplePlayerClip(clip,phase);
    // Hold and hand actions only override channels authored for that side.
    for(const side of ['right','left']){
      const held=side==='right'?player.rightHolding:player.leftHolding;
      const action=player.vanillaAction?.side===side?player.vanillaAction:null;
      const actionClip=clips.get(action?.name);
      const overlay=!player.climbPose&&(actionClip??(held?clips.get('hold_'+side):null));
      if(!overlay)continue;
      for(const [id,p] of samplePlayerClip(overlay,actionClip?action.progress:cycle(overlay,age))){
        if(groupArm.has(id)&&groupArm.get(id)!==side)continue;
        if(actionClip)base.set(id,{...base.get(id),...p});
        else {
          const current={...base.get(id)};
          for(const [ch,v] of Object.entries(p)){
            if(v.every((n,i)=>n===fallback[ch][i]))continue;
            const from=current[ch]??fallback[ch];
            current[ch]=from.map((value,i)=>ch==='scale'?value*v[i]:value+v[i]);
          }
          base.set(id,current);
        }
      }
    }
    last=base;lastT=ms;
    const a=smooth(cap((ms-transitionAt)/125));
    if(a>=1)old=null;
    return {base,old,alpha:old?a:1};
  };
}
// Convert Blockbench (+Y up) to internal pose (+Y down).
export function playerChannels(frame,id,defaults){
  if(!id||!frame)return defaults;
  const sample=frame.base.get(id),prior=frame.old?.get(id);
  if(!sample&&!prior)return defaults;
  const out={...defaults};
  for(const ch of Object.keys(fallback)){
    if(!sample?.[ch]&&!prior?.[ch])continue;
    const convert=v=>ch==='position'?[v[0],-v[1],v[2]]:ch==='rotation'?[-v[0]*RAD,v[1]*RAD,-v[2]*RAD]:v;
    const def=defaults[ch]??fallback[ch], a=prior?.[ch]?convert(prior[ch]):def,b=sample?.[ch]?convert(sample[ch]):def;
    out[ch]=frame.alpha===1?b:a.map((x,i)=>mix(x,b[i],frame.alpha));
  }
  return out;
}

function previewRig(name,u,seconds){
  const moving=['walk','run','sneak_walk','swim'].includes(name);
  const p={grounded:!['jump','fall','swim','in_water','fly','glide'].includes(name),moving,
    sprinting:name==='run',sneaking:name==='sneak'||name==='sneak_walk',gaitPhase:u*TAU,
    airPose:({in_water:'retroswim',fly:'creativeflight'})[name]??name,
    velocityY:name==='jump'?8.4-17.2*u:-4-5*u};
  if(name==='climb')p.climbPose=sampleMantlePose({x:0,y:0,z:0,ux:0,uz:-1,top:3,grip:.62,distance:.74},u);
  const history=name==='land'?{landed:0,impact:.8}:null;
  const rig=animateVanillaRig(p,seconds*1000,moving?1:0,history);
  if(name==='in_water'){
    rig.right_arm.rx=-.16+.07*Math.sin(u*TAU);rig.left_arm.rx=-.16-.07*Math.sin(u*TAU);
    rig.right_leg.rx=.10*Math.sin(u*TAU);rig.left_leg.rx=-rig.right_leg.rx;
  }
  return rig;
}
function actionPose(name,u,side){
  const neutral=previewRig('idle',0,0)[side+'_arm'];
  const player={sneaking:false,armSwing:0,leftArmSwing:0};
  const left=side==='left',wave=Math.sin(Math.PI*Math.sqrt(u))*(name.startsWith('place')?.65:1.05);
  player[left?'leftArmSwing':'armSwing']=wave;
  if(name.startsWith('hold'))return [0,0,0];
  if(name.startsWith('sword')){player.swordStroke=swordSweepPose(u,name==='sword_left'?-1:1);player.vanillaAttackLift=player.swordStroke.raised*1.49;}
  if(name==='throw'){player.throwStroke=throwSwingPose(u,1);player.armSwing=player.throwStroke.lift;}
  if(name==='break_right')player.vanillaAttackLift=vanillaStrike(u).lift*1.22;
  return [avatarArmPitch(player,left,0,true),avatarArmYaw(player,left),name.startsWith('sword')||name==='throw'?0:neutral.rz];
}
const clean=x=>Number(x.toFixed(4));
export function exportPlayerClips(groupIds,uuid){
  return Object.entries(PLAYER_CLIPS).map(([name,[length,loop]])=>{
    const animators={},frames=loop?12:10;
    const add=(group,channel,time,v)=>{
      const id=groupIds.get(group);if(!id)return;
      const a=animators[id]??={name:group,type:'bone',keyframes:[]};
      a.keyframes.push({uuid:uuid(),channel,time:clean(time),interpolation:'linear',data_points:[Object.fromEntries(v.map((x,i)=>[axes[i],clean(x)]))]});
    };
    for(let i=0;i<=frames;i++){
      const u=i/frames,t=u*length,sample=loop&&i===frames?0:u;
      const action=name.startsWith('hold')||name.startsWith('break')||name.startsWith('place')||name.startsWith('sword')||name==='throw';
      if(action){
        const side=name.startsWith('sword')||name==='throw'||name.endsWith('_right')?'right':'left';
        const [x,y,z]=actionPose(name,sample,side);
        add(side+'_arm','rotation',t,[-x/RAD,y/RAD,-z/RAD]);
      }else{
        const rig=previewRig(name,sample,sample*length);
        for(const [id,q] of Object.entries(rig)){
          add(id,'rotation',t,[-q.rx/RAD,q.ry/RAD,-q.rz/RAD]);
          add(id,'position',t,[q.x,-q.y,q.z]);
        }
      }
    }
    return {uuid:uuid(),name,loop:loop?'loop':'once',length,snapping:24,selected:name==='idle',animators};
  });
}
