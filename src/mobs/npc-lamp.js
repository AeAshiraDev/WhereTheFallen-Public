export const NPC_LAMP_ITEM='amber_lantern';
export const validNpcLamp=value=>['off','auto','on'].includes(value);
export function companionLampAllowed(m){
  return m.role==='helper'&&!m.restorePending&&m.lampMode!=='off'&&
    !m.segment&&!['climb','swim','fall','jump'].includes(m.motion);
}
export function companionLampDecision(mode,on,light){
  if(mode==='off')return false;
  if(mode==='on')return true;
  // Do not switch back and forth at cave mouths or near intermittent light.
  if(!Number.isFinite(light))return false;
  return light<=(on?9:6);
}
export function companionLampPosition(m){
  const yaw=m.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw);
  return {x:m.x-c*.32+s*.27,y:m.y+(m.navVisualY??0)+1.01,z:m.z+s*.32-c*.27,strength:.83};
}
export function chooseCompanionLamp(actors,eye,available=()=>true){
  let best=null,bestD=18*18;
  for(const m of actors){
    if(!m.lampLit||!companionLampAllowed(m))continue;
    const d=(m.x-eye.x)**2+(m.y-eye.y)**2+(m.z-eye.z)**2;
    if(d>=bestD||!available(m))continue;
    bestD=d;best=m;
  }
  return best?companionLampPosition(best):null;
}
