const halfPi=Math.PI/2;
const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
export const CPM_POSE_MOTIONS=Object.freeze({
  STANDING:'idle',WALKING:'walk',RUNNING:'run',FLYING:'flight',CREATIVE_FLYING:'creativeflight',
  FALLING:'fall',SWIMMING:'swim',RETRO_SWIMMING:'retroswim',SNEAKING:'sneak',SNEAK_WALK:'sneakwalk',
});
export function cpmTiltTarget(motion,pitch,{prone=true,swimStyle='modern',explicit=false}={}){
  const aim=clamp(Number.isFinite(pitch)?pitch:0,halfPi);
  if(motion==='flight'||motion==='glide')return -halfPi+aim*.7;
  if(motion==='swim'&&prone&&(explicit||swimStyle==='modern'))return -halfPi+aim*.65;
  // Creative flight and retro swimming use animated limbs on an upright root.
  return 0;
}
export function stepCpmTilt(previous,target,dt){
  return previous+(target-previous)*(1-Math.exp(-16*Math.max(0,dt)));
}
export function cpmRelativePitch(gaze,tilt,motion,bodyTarget=0){
  // The prone rotation positions the entire model; it is not a look angle.
  // Recover only a small part at the neck and leave the authored swim pose room.
  if(motion==='swim'&&bodyTarget<0){
    const blend=Math.max(0,Math.min(1,tilt/bodyTarget));
    const ordinary=clamp(gaze,halfPi);
    const swim=clamp(.48+gaze*.35,.9);
    return ordinary+(swim-ordinary)*blend;
  }
  return clamp(motion==='glide'||motion==='flight'?gaze-tilt:gaze,halfPi);
}
