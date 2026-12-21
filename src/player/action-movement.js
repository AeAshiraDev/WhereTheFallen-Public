// Source-inspired horizontal control, kept separate from Classic and collision.
export const ACTION_WALK=6.05,ACTION_RUN=7.55;
export const DODGE_TIME=.20,DODGE_COOLDOWN=.72,DODGE_SPEED=16;
const SAFE_FROM=.035,SAFE_TO=.155;
export const ACTION_ORBIT_IDLE_SECONDS=1.5;

// Mouse look does not count as movement: it must remain free once idle.
export function createActionOrbitFacing(){
  let idle=0;
  return {
    reset(){idle=0;},
    follows(enabled,active,dt){
      if(!enabled||active)idle=0;
      else idle=Math.min(ACTION_ORBIT_IDLE_SECONDS,idle+dt);
      return enabled&&idle<ACTION_ORBIT_IDLE_SECONDS-1e-8;
    },
  };
}

export const shortestAngle=(target,current)=>Math.atan2(Math.sin(target-current),Math.cos(target-current));
export const approachAngle=(current,target,dt,rate=16)=>current+shortestAngle(target,current)*(1-Math.exp(-rate*dt));

export function actionVelocity(p,tx,tz,limit,dt){
  let x=p.velocityX,z=p.velocityZ, speed=Math.hypot(x,z);
  const input=Math.hypot(tx,tz);
  if(p.grounded){
    const drop=Math.min(speed,Math.max(2.1,speed)*(1-Math.exp(-(input>.02?7:17)*dt)));
    if(speed>.001){x*=1-drop/speed;z*=1-drop/speed;}else{x=0;z=0;}
  }
  if(input>.02){
    const ux=tx/input,uz=tz/input;
    const want=p.grounded?input:Math.min(1.75,input);
    const add=Math.min(Math.max(0,want-x*ux-z*uz),(p.grounded?input*14.5:7)*dt);
    x+=add*ux;z+=add*uz;
  }
  const cap=p.grounded?limit:Math.max(speed,limit),len=Math.hypot(x,z);
  if(len>cap&&len>0){x*=cap/len;z*=cap/len;}
  p.velocityX=x;p.velocityZ=z;
}

export function createDodge(){
  return {age:Infinity,cooldown:0,x:0,z:0,reset(){this.age=Infinity;this.cooldown=0;},cancel(){this.age=Infinity;},
    get active(){return this.age<DODGE_TIME;},
    get invulnerable(){return this.age>=SAFE_FROM&&this.age<SAFE_TO;},
    start(x,z){const len=Math.hypot(x,z);if(this.cooldown>0||!(len>.01))return false;
      this.x=x/len;this.z=z/len;this.age=0;this.cooldown=DODGE_COOLDOWN;return true;},
    tick(dt){this.cooldown=Math.max(0,this.cooldown-dt);},
    move(p,dt,collides){
      const travel=DODGE_SPEED*Math.min(dt,DODGE_TIME-this.age);
      const n=Math.max(1,Math.ceil(travel/.085)),dx=this.x*travel/n,dz=this.z*travel/n;
      for(let k=0;k<n;k++){
        const x=p.x+dx,z=p.z+dz;
        if(collides(x,p.y,z)){this.cancel();return false;}
        p.x=x;p.z=z;
      }
      this.age+=dt;return true;
    }};
}

export function lockTarget(player,targets,visible){
  let best=null,score=Infinity;
  for(const target of targets){
    const x=target.x-player.x,z=target.z-player.z,d=Math.hypot(x,z);
    if(d<.05||d>11||Math.abs(target.y-player.y)>4||target.hp<=0)continue;
    const angle=Math.abs(shortestAngle(Math.atan2(x,-z),player.yaw));
    if(angle>.82||!visible(target))continue;
    const preference=angle*5+d*.17;
    if(preference<score){best=target;score=preference;}
  }
  return best;
}
