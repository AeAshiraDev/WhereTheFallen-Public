export const POSE_BLEND_MS = 150;
export const easing = t => { const x=Math.max(0,Math.min(1,t)); return x*x*(3-2*x); };
export const angleDelta = (to,from) => Math.atan2(Math.sin(to-from),Math.cos(to-from));
export function dampAngle(from,to,dt,rate=13) {
  return from + angleDelta(to,from) * (1-Math.exp(-Math.max(0,dt)*rate));
}

export const HEAD_YAW_LIMIT=75*Math.PI/180;
const limitHead=angle=>Math.max(-HEAD_YAW_LIMIT,Math.min(HEAD_YAW_LIMIT,angle));
export const orbitHeadYaw=(camera,body)=>limitHead(angleDelta(camera,body));

// Let the head track first. The body begins following when the camera leaves the
// head's cone, even while standing. Wrapped deltas keep a continuous turn at ±180.
export function turnAvatar(body,head,camera,travelYaw,firstPerson,dt,forwardHeadOnly=false,forwardAim=false){
  const rel=angleDelta(camera,body);
  let goal=body;
  if(firstPerson)goal=body+rel;
  // Platformer Orbit: the avatar aims along its travel, independent of the camera bearing.
  else if(travelYaw!==null)goal=travelYaw;
  else if(!forwardHeadOnly&&Math.abs(rel)>HEAD_YAW_LIMIT)goal=body+rel-Math.sign(rel)*(HEAD_YAW_LIMIT-.085);
  const facing=dampAngle(body,goal,dt,firstPerson?17:13);
  // In forward-only Orbit, only the neck follows the camera, and only with forward input.
  // Side/back input still turns the body normally, with a neutral neck.
  const look=!firstPerson&&forwardHeadOnly
    ? (forwardAim?orbitHeadYaw(camera,facing):0)
    : orbitHeadYaw(!firstPerson&&travelYaw!==null?travelYaw:camera,facing);
  // The neck target itself lives in a bounded interval; interpolate in that interval.
  const headYaw=limitHead(head+(look-head)*(1-Math.exp(-Math.max(0,dt)*26)));
  return {facingYaw:facing,headYaw};
}

export const FPS_HEAD_YAW_LIMIT=Math.PI/4;

// FPS camera and aiming stay independent of the avatar pose. Rotate only the
// torso angle outside the neck cone; keep the head aligned where the cone allows.
export function turnFirstPersonAvatar(body,camera,dt,usingHands=false,strafeOffset=null){
  const rel=angleDelta(camera,body);
  const overflow=usingHands?rel:strafeOffset!==null?angleDelta(camera+Math.max(-FPS_HEAD_YAW_LIMIT,Math.min(FPS_HEAD_YAW_LIMIT,strafeOffset)),body):Math.sign(rel)*Math.max(0,Math.abs(rel)-FPS_HEAD_YAW_LIMIT);
  const facingYaw=body+overflow*(1-Math.exp(-(usingHands?36:17)*Math.max(0,dt)));
  const headYaw=Math.max(-FPS_HEAD_YAW_LIMIT,Math.min(FPS_HEAD_YAW_LIMIT,angleDelta(camera,facingYaw)));
  return {facingYaw,headYaw};
}

export function hasSprintInput(toggled, orbit, forward, magnitude) {
  // In Orbit the body turns into the movement, so strafe/back relative to the camera
  // are still forward relative to the avatar. First person keeps forward-only sprint.
  return toggled && (orbit ? magnitude > .025 : forward > .05);
}

const MOVE_GRACE_SECONDS = .095;
const SUPPORT_GRACE_SECONDS = .070;

// Stabilize only the presented pose. Collision, velocity, and footsteps remain physical.
export function createMovementPose() {
  let sinceMove=Infinity,sinceSupport=Infinity,lastAmount=0;
  return {
    motion:'idle', amount:0,
    reset() {
      sinceMove=sinceSupport=Infinity;lastAmount=0;this.motion='idle';this.amount=0;
    },
    jump() { sinceSupport=Infinity; },
    update(dt,hasInput,grounded,moving,sprinting,speedRatio) {
      sinceSupport=grounded?0:sinceSupport+dt;
      if (!hasInput) { sinceMove=Infinity;lastAmount=0; }
      else if (moving) { sinceMove=0;lastAmount=Math.min(1,speedRatio)*.84; }
      else sinceMove+=dt;

      const locomoting=sinceMove<MOVE_GRACE_SECONDS;
      if (!grounded && !(locomoting && sinceSupport<SUPPORT_GRACE_SECONDS)) this.motion='jump';
      else this.motion=locomoting?(sprinting?'run':'walk'):'idle';
      this.amount=this.motion==='run'||this.motion==='walk'?lastAmount:0;
    },
  };
}

// Blend from the last presented pose so rapid switches never snap back to an older state.

// Native snapshots are private to the blender until a transition actually needs them.
function densePoseSnapshot(){
  const LIMIT=65536, STRIDE=10;
  let values=new Float64Array(0), kinds=new Uint8Array(0), ids=[], seen=new Uint32Array(0), epoch=0;
  function grow(id){
    if(id<seen.length)return;
    const size=Math.min(LIMIT,Math.max(2048,2**Math.ceil(Math.log2(id+1))));
    const v=new Float64Array(size*STRIDE),k=new Uint8Array(size),s=new Uint32Array(size);
    v.set(values);k.set(kinds);s.set(seen);values=v;kinds=k;seen=s;
  }
  return {
    capture(nodes){
      if(!Array.isArray(nodes))return false;
      epoch=(epoch+1)>>>0;
      if(epoch===0){seen.fill(0);epoch=1;}
      ids.length=0;
      for(const n of nodes){
        const id=n.id;
        if(!Number.isInteger(id)||id<0||id>=LIMIT||Object.is(id,-0))return false;
        const {px,py,pz,rx,ry,rz,scaleX,scaleY,scaleZ,color}=n;
        if(typeof px!=='number'||typeof py!=='number'||typeof pz!=='number'||
           typeof rx!=='number'||typeof ry!=='number'||typeof rz!=='number'||
           typeof scaleX!=='number'||typeof scaleY!=='number'||typeof scaleZ!=='number'||
           (color!==null&&color!==undefined&&typeof color!=='number'))return false;
        grow(id);
        if(seen[id]!==epoch){seen[id]=epoch;ids.push(id);}
        const b=id*STRIDE;
        values[b]=px;values[b+1]=py;values[b+2]=pz;
        values[b+3]=rx;values[b+4]=ry;values[b+5]=rz;
        values[b+6]=scaleX;values[b+7]=scaleY;values[b+8]=scaleZ;
        kinds[id]=color===null?1:color===undefined?2:0;values[b+9]=color??0;
      }
      return true;
    },
    materialize(){
      const map=new Map();
      for(const id of ids){
        const b=id*STRIDE;
        const n={id,px:values[b],py:values[b+1],pz:values[b+2],rx:values[b+3],ry:values[b+4],rz:values[b+5],
          scaleX:values[b+6],scaleY:values[b+7],scaleZ:values[b+8],color:kinds[id]===1?null:kinds[id]===2?undefined:values[b+9]};
        map.set(id,n);
      }
      return map;
    }
  };
}

export function createPoseBlend({linear=false,dense=false}={}) {
  let key, start=0, previous=new Map(), source=null, targets=new Map(), previousDense=false;
  const snapshot=dense?densePoseSnapshot():null;
  return {
    select(next,now,immediate=false) {
      if (key === next) return;
      if(!immediate&&previousDense){previous=snapshot.materialize();previousDense=false;}
      source=!immediate&&previous.size ? previous : null; targets=new Map(); key=next; start=now;
    },
    sample(nodes,now) {
      const raw=(now-start)/POSE_BLEND_MS;
      const weight=linear?Math.max(0,Math.min(1,raw)):easing(raw);
      if (raw>=1) source=null;
      if(!source&&snapshot&&snapshot.capture(nodes)){previousDense=true;previous=null;targets.clear();return [];}
      previousDense=false;
      const out=[], current=new Map(), currentTargets=new Map();
      for (const n of nodes) {
        const remembered=source?.get(n.id);
        const next={id:n.id,px:n.px,py:n.py,pz:n.pz,rx:n.rx,ry:n.ry,rz:n.rz,
          scaleX:n.scaleX,scaleY:n.scaleY,scaleZ:n.scaleZ,color:n.color};
        if (remembered) {
          for (const k of ['px','py','pz','scaleX','scaleY','scaleZ']) next[k]=remembered[k]+(n[k]-remembered[k])*weight;
          if(Number.isInteger(remembered.color)&&Number.isInteger(n.color)){
            next.color=0;
            for(const shift of [16,8,0]){
              const from=(remembered.color>>shift)&255,to=(n.color>>shift)&255;
              next.color|=Math.round(from+(to-from)*weight)<<shift;
            }
          }
          const target = {}, lastTarget=targets.get(n.id);
          for (const k of ['rx','ry','rz']) {
            const reference=lastTarget?.[k]??remembered[k];
            target[k]=reference+angleDelta(n[k],reference);
            next[k]=remembered[k]+(target[k]-remembered[k])*weight;
          }
          currentTargets.set(n.id,target);
          out.push(next);
        }
        current.set(n.id,next);
      }
      previous=current; targets=currentTargets;
      return out;
    },
  };
}