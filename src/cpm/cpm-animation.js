import {cpmStridePhase} from './cpm-stride.js?v=1';

// CPM project Global + Standing + Walking + look-angle preview. Tracks use CPM priority order.
const axes = ['x', 'y', 'z'];
const vec = (v, fallback) => axes.map(a => Number(v?.[a] ?? fallback));
const color = value => { const n = Number.parseInt(value || '0', 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

function unwrap(values, prefix = []) {
  let prev, offset = 0;
  function next(value) {
    if (prev === undefined) { prev = value; return value; }
    const d1=Math.abs(value-prev), d2=Math.abs(360-prev+value), d3=Math.abs(360+prev-value);
    prev=value;
    if(d1>d2 && d2<d3) offset+=360;
    else if(d1>d3 && d2>d3) offset-=360;
    return value+offset;
  }
  prefix.forEach(next);
  return values.map(next);
}

function spline(values, isRotation) {
  const n=values.length;
  let samples=Array.from({length:n+5},(_,i)=>values[(i+n-2)%n]);
  if(isRotation) samples=unwrap(samples,[values[0],values[n-1]]);
  const second=new Float64Array(samples.length), upper=new Float64Array(samples.length), rhs=new Float64Array(samples.length);
  for(let i=1;i<samples.length-1;i++) {
    const denom=4-upper[i-1]; upper[i]=1/denom;
    rhs[i]=(6*(samples[i+1]-2*samples[i]+samples[i-1])-rhs[i-1])/denom;
  }
  for(let i=samples.length-2;i>0;i--) second[i]=rhs[i]-upper[i]*second[i+1];
  return t=>{const j=Math.floor(t)+2, x=t-Math.floor(t), a=1-x;return a*samples[j]+x*samples[j+1]+((a*a*a-a)*second[j]+(x*x*x-x)*second[j+1])/6;};
}

function interpolator(values,type,rotation) {
  const n=values.length;
  if(n===1) return ()=>values[0];
  if(type==='no_interpolate') return t=>values[Math.floor(t)%n];
  if(type==='poly_loop') return spline(values,rotation);
  const prepared=rotation ? unwrap(values,[values[n-2],values[n-1]]) : values;
  return t=>{const i=Math.floor(t)%n, f=t-Math.floor(t), k=type.startsWith('trig')?Math.sin(f*Math.PI/2):f;return prepared[i]+(prepared[(i+1)%n]-prepared[i])*k;};
}

function baseData(part) {
  return { pos:vec(part.pos,0), rotation:vec(part.rotation,0), scale:[1,1,1], color:color(part.color), visible:part.show!==false&&part.hidden!==true };
}
function isChanged(frame,part,add) {
  const base=baseData(part), pos=vec(frame.pos,0), rot=vec(frame.rotation,0), scale=vec(frame.scale,1), rgb=color(frame.color);
  return axes.some((_,i)=>Math.abs(pos[i]-(add?0:base.pos[i]))>.01 || Math.abs(rot[i]-(add?0:base.rotation[i]))>.01 || Math.abs(scale[i]-1)>.01 || ((part.recolor||part.texture===false) && rgb[i]!==base.color[i])) || (typeof frame.show==='boolean'&&frame.show!==base.visible);
}

export function createIdleMixer(config) {
  const parts=new Map();
  function collect(items) { for(const p of items||[]) { if(p.storeID!==undefined) parts.set(p.storeID,p);collect(p.children); } }
  const headParts=new Set();
  function collectHead(items) { for(const p of items||[]) { if(p.storeID!==undefined) headParts.add(p.storeID);collectHead(p.children); } }
  collect(config.elements);
  for(const root of config.elements||[]) if(root.id==='head') collectHead([root]);
  const tracks=[];
  for(const track of config.idleTracks||[]) {
    if(!track.frames?.length || !(track.duration>0)) continue;
    const frames=track.frames.map(frame=>new Map((frame.components||[]).map(c=>[c.storeID,c])));
    const ids=new Set(frames.flatMap(frame=>[...frame.keys()]));
    const components=[];
    for(const id of ids) {
      const part=parts.get(id);if(!part || !frames.some(f=>f.has(id)&&isChanged(f.get(id),part,track.additive))) continue;
      const base=baseData(part), channels=Array.from({length:12},()=>[]);
      for(const frame of frames) {
        const d=frame.get(id), fallback=track.additive;
        const values=d ? [...vec(d.pos,0),...vec(d.rotation,0),...color(d.color),...vec(d.scale,1)] : [...(fallback?[0,0,0]:base.pos),...(fallback?[0,0,0]:base.rotation),...(fallback?[0,0,0]:base.color),1,1,1];
        values.forEach((value,i)=>channels[i].push(value));
      }
      const rotationChanges=channels.slice(3,6).some((values,axis)=>values.some(value=>Math.abs(value-(track.additive?0:base.rotation[axis]))>.01));
      components.push({id,base,rotationChanges,sample:channels.map((values,i)=>interpolator(values,track.interpolator||'linear_loop',i>=3&&i<=5)),visibility:frames.map(f=>f.get(id)?.show)});
    }
    const file=track.file||'';
    const pose=file.includes('/v_first_person_hand_')?'hand':file.includes('/v_head_rotation_yaw_')?'head_yaw':file.includes('/v_head_rotation_pitch_')?'head_pitch':file.includes('/v_standing_')?'standing':file.includes('/v_walking_')?'walking':file.includes('/v_running_')?'running':file.includes('/v_jumping_')?'jumping':file.includes('/v_sneak_walk_')?'sneakwalk':file.includes('/v_sneaking_')?'sneak':file.includes('/v_falling_')?'fall':file.includes('/v_retro_swimming_')?'retroswim':file.includes('/v_swimming_')?'swim':file.includes('/v_flying_')?'glide':'global';
    if(components.length) tracks.push({name:track.name, pose, priority:track.priority||0, add:!!track.additive, duration:track.duration, frames:frames.length,components});
  }
  tracks.sort((a,b)=>a.priority-b.priority);
  const controlsHead=(pose)=>tracks.some(track=>track.pose===pose&&track.components.some(item=>{
    const name=(parts.get(item.id)?.name||'').toLowerCase();
    return headParts.has(item.id)&&item.rotationChanges&&(name.includes('head')||name.includes('neck'));
  }));
  const headYawControlsHead=controlsHead('head_yaw');
  const headPitchControlsHead=controlsHead('head_pitch');
  let lastStanding=false,standingStart=0,lastWalking=false,walkingStart=0,lastTime=-Infinity,lastMotion='idle',motionStart=0;
  const hasRun=tracks.some(t=>t.pose==='running'),hasSneakWalk=tracks.some(t=>t.pose==='sneakwalk'),hasSwim=tracks.some(t=>t.pose==='swim'),hasRetro=tracks.some(t=>t.pose==='retroswim');
  return { trackCount:tracks.filter(track=>track.pose!=='hand').length, handTrackCount:tracks.filter(track=>track.pose==='hand').length, headYawControlsHead, headPitchControlsHead, sample(time,standing,mode='player',walking=false,headYaw=.5,headPitch=.5,motion=walking?'walk':'idle',stride=null) {
    if(motion==='swim'&&!hasSwim&&hasRetro)motion='retroswim';
    if(time<lastTime) { lastStanding=false;lastWalking=false; }
    if(standing&&!lastStanding)standingStart=time;
    if(walking&&!lastWalking)walkingStart=time;
    if(motion!==lastMotion){lastMotion=motion;motionStart=time;}
    lastStanding=standing;lastWalking=walking;lastTime=time;
    const result=new Map();
    for(const track of tracks) {
      if(mode==='hand' ? track.pose!=='hand' : track.pose==='hand')continue;
      const sneak=motion==='sneak'||motion==='sneakwalk';
      if(track.pose==='standing'&&(!standing||sneak))continue;
      if(track.pose==='sneak'&&(!sneak||motion==='sneakwalk'&&hasSneakWalk))continue;
      if(track.pose==='sneakwalk'&&motion!=='sneakwalk')continue;
      if(track.pose==='walking'&&(!walking||sneak||motion==='swim'||motion==='retroswim'||motion==='run'&&hasRun))continue;
      if(track.pose==='running'&&motion!=='run')continue;
      if(track.pose==='jumping'&&motion!=='jump')continue;
      if((track.pose==='fall'||track.pose==='glide'||track.pose==='swim'||track.pose==='retroswim')&&motion!==track.pose)continue;
      const clock=track.pose==='head_yaw'?headYaw*1000:track.pose==='head_pitch'?headPitch*1000:track.pose==='standing'?time-standingStart:track.pose==='walking'?time-walkingStart:track.pose==='running'||track.pose==='jumping'||track.pose==='sneak'||track.pose==='sneakwalk'||track.pose==='fall'||track.pose==='glide'||track.pose==='swim'||track.pose==='retroswim'?time-motionStart:time;
      const travelPose=track.pose==='walking'||track.pose==='running'||track.pose==='sneakwalk';
      const travelPhase=travelPose?cpmStridePhase(stride,1,1):null;
      const step=(travelPhase??(Math.max(0,clock)%track.duration)/track.duration)*track.frames;
      for(const item of track.components) {
        let state=result.get(item.id);
        if(!state) { const part=parts.get(item.id);state={pos:[...item.base.pos],rotation:[...item.base.rotation],scale:vec(part.rscale,1),color:[...item.base.color],visible:item.base.visible};result.set(item.id,state); }
        const values=item.sample.map(fn=>fn(step));
        for(let i=0;i<3;i++) {
          state.pos[i]=track.add?state.pos[i]+values[i]:values[i];
          state.rotation[i]=track.add?state.rotation[i]+values[i+3]:values[i+3];
          if(values[i+9]!==0)state.scale[i]=track.add?state.scale[i]*values[i+9]:values[i+9];
          state.color[i]=Math.max(0,Math.min(255,values[i+6]));
        }
        const visible=item.visibility[Math.floor(step)];
        if(visible!==undefined) state.visible=visible;
      }
    }
    return result;
  }};
}
