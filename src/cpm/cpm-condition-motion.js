export function cpmTravelDirection(vx=0,vz=0,yaw=0){
  const speed=Math.hypot(vx,vz), forward=vx*Math.sin(yaw)-vz*Math.cos(yaw), side=vx*Math.cos(yaw)+vz*Math.sin(yaw);
  // Require a real displacement and a meaningful projection onto the body axis.
  // The 55-degree cones allow diagonal movement but reject sideways drift.
  const moving=speed>=.12, angle=speed*Math.cos(55*Math.PI/180);
  return {speed,forward,side,moving,forwardMove:moving&&forward>=angle,backwardMove:moving&&forward<=-angle,
    strafeLeft:moving&&side<=-angle,strafeRight:moving&&side>=angle};
}

