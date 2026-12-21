import {PLAYER_HEIGHT} from './jump-physics.js?v=step32';
export const RUN_SPEED=5.61;
export const RUN_RAMP_SECONDS=3;
const RUN_MAX_MULTIPLIER=1.5;
export const MANTLE_HOLD=.16;
const smooth=t=>t*t*(3-2*t);
export function createRunMomentum(){
  let seconds=0,paused=0;
  return {
    step(dt,active,grounded,progressing,blockedTall=false,grace=0,rampRate=1){
      dt=Math.max(0,dt);
      if(blockedTall){seconds=paused=0;}
      else if(!active){paused+=dt;if(!grounded||paused>grace||grace<=0)seconds=0;}
      else{paused=0;if(grounded&&progressing)seconds=Math.min(RUN_RAMP_SECONDS,seconds+dt*rampRate);}
      return this.multiplier;
    },
    reset(){seconds=paused=0;},
    get multiplier(){return 1+(RUN_MAX_MULTIPLIER-1)*seconds/RUN_RAMP_SECONDS;},
  };
}
// Sprint can move farther in one frame than the collision margin.
// Sweep at small increments and keep wall sliding on the unblocked axis.
export function sweepRunXZ(p,dx,dz,collides,baseY=p.y,checkTall=false,onBlocked=null){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19));
  let sx=dx/steps,sz=dz/steps,tall=false;
  for(let i=0;i<steps;i++){
    if(sx&&!collides(p.x+sx,p.y,p.z))p.x+=sx;
    else if(sx){
      if(checkTall&&collides(p.x+sx,baseY+1.06,p.z,.34))tall=true;
      p.velocityX=0;sx=0;onBlocked?.('x');
    }
    if(sz&&!collides(p.x,p.y,p.z+sz))p.z+=sz;
    else if(sz){
      if(checkTall&&collides(p.x,baseY+1.06,p.z+sz,.34))tall=true;
      p.velocityZ=0;sz=0;onBlocked?.('z');
    }
  }
  return tall;
}
export function planMantle(p,vx,vz,collides,water=null){
  const speed=Math.hypot(vx,vz),swimming=!!water;
  const origin=swimming?p.y:p.grounded?p.y:p.jumpOrigin;
  if(speed<.35||p.sneaking||p.gliding||!Number.isFinite(origin))return null;
  if(swimming?water.headUnder:p.y<origin-.08||p.y>origin+1.86)return null;
  const base=swimming?Math.floor(p.y):Math.floor(origin+.10),ux=vx/speed,uz=vz/speed;
  const x0=p.x,y0=p.y,z0=p.z;
  const at=(d,y,h=PLAYER_HEIGHT)=>collides(x0+ux*d,y,z0+uz*d,h);
  const ranges=swimming?[[y0+.08,1.45,[1,2,3,4]]]:[[base+1.06,.34,[2,3]],[base+.32,.34,[1]]];
  for(const [wallY,wallHeight,rises] of ranges){
    let free=0,wall=0;
    for(const d of [.13,.26,.39,.52,.65,.78]){
      if(at(d,wallY,wallHeight)){wall=d;break;}
      free=d;
    }
    if(!wall)continue;
    for(let i=0;i<7;i++){const m=(free+wall)*.5;if(at(m,wallY,wallHeight))wall=m;else free=m;}
    const distance=wall+.47;
    for(const rise of rises){
      const ceiling=base+rise+.002;
      if(ceiling<=y0+.055||at(distance,ceiling))continue;
      let top=ceiling;
      // Partial blocks use their collision surface, not the top of the voxel.
      if(!at(distance,ceiling-.05,.05)){
        let low=ceiling-.34,high=ceiling;
        if(!at(distance,low,ceiling-low))continue;
        for(let i=0;i<10;i++){
          const mid=(low+high)*.5;
          if(at(distance,mid,ceiling-mid))low=mid;else high=mid;
        }
        top=high+.002;
      }
      // Full-height single blocks still use ordinary auto-step.
      if(top<=y0+.055||(!swimming&&rise===1&&top>ceiling-.05)||(swimming&&top-y0>3.01)||at(distance,top))continue;
      if(swimming&&water.at?.(x0+ux*distance,top+.07,z0+uz*distance))continue;
      let open=true;
      for(let h=y0;h<top;h+=.12)if(at(0,h)){open=false;break;}
      if(!open||at(0,top))continue;
      for(let d=0;d<distance;d+=.10)if(at(d,top)){open=false;break;}
      if(!open)continue;
      const grip=wall+.29/Math.max(Math.abs(ux),Math.abs(uz))+.025;
      const duration=swimming?Math.min(.92,.52+(top-y0)*.13):rise===1?.60:rise===2?.72:.92;
      return {x:x0,y:y0,z:z0,ux,uz,top,grip,distance,duration,t:0,origin};
    }
  }
  return null;
}
// Ladder gait follows the actual rise; stop taking steps once the feet clear the lip.
export function sampleMantlePose(m,t=m.t){
  t=Math.max(0,Math.min(1,t));
  const [x,y,z]=mantlePoint(m,t);
  const ahead=Math.max(.06,m.grip-(x-m.x)*m.ux-(z-m.z)*m.uz);
  const reach=-Math.atan2(ahead,y+1.375-(m.top+.025))*180/Math.PI;
  const weight=smooth(Math.min(1,t/.13))*smooth(Math.min(1,(1-t)/.22));
  const stepping=t<.69;
  const cycle=Math.cos((y-m.y)*Math.PI*2/1.35)*smooth(Math.min(1,Math.max(0,(.69-t)/.15)));
  const arm=-92*.72+reach*.28, lift=side=>Math.max(0,side*cycle);
  return {
    weight,stepping,right:arm-32*cycle,left:arm+32*cycle,
    rightLeg:-12-40*lift(-1),leftLeg:-12-40*lift(1),
    rightElbow:-18-22*lift(-1),leftElbow:-18-22*lift(1),
    rightKnee:13+47*lift(-1),leftKnee:13+47*lift(1),
  };
}
function mantlePoint(m,t){
  // Rise next to the wall, then shift the torso over the ledge.
  const h=smooth(Math.min(1,t/.69)),d=m.distance*smooth(Math.max(0,(t-.69)/.31));
  return [m.x+m.ux*d,m.y+(m.top-m.y)*h,m.z+m.uz*d];
}
export function advanceMantle(p,m,dt,collides){
  const end=Math.min(1,m.t+Math.max(0,dt)/m.duration);
  const steps=Math.max(1,Math.ceil((end-m.t)*36));
  for(let i=1;i<=steps;i++){
    const [x,y,z]=mantlePoint(m,m.t+(end-m.t)*i/steps);
    if(collides(x,y,z,PLAYER_HEIGHT))return 'cancel';
    p.x=x;p.y=y;p.z=z;
  }
  m.t=end;p.velocityX=p.velocityY=p.velocityZ=0;
  p.grounded=end===1&&collides(p.x,p.y-.056,p.z,.056);
  p.verticalTick=.05;
  return end===1?'done':'moving';
}
