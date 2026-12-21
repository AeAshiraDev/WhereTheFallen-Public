const RAD=Math.PI/180;

// Sprint FOV is independent of walking motion.
export function createLocomotionCamera(){
  let fov=0;
  return {
    step(dt,{sprintFov=false,moving=false,sprinting=false}={}){
      dt=Math.max(0,Math.min(.12,dt||0));
      const target=moving&&sprinting?8*RAD:0;
      fov=sprintFov?target+(fov-target)*Math.exp(-dt*10):0;
      if(Math.abs(fov)<.00005)fov=0;
      return {fov};
    }
  };
}
