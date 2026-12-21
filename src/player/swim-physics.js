
const BODY_HEIGHT=1.8, DEFAULT_EYE=1.62, SWIM_SUBSTEP=1/50;
export const SURFACE_CHEST_DEPTH=1.14;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const finite=n=>Number.isFinite(n)?n:0;
export function waterContact(player,isWaterAt){
  const {x,y,z}=player, eye=clamp(finite(player.eyeHeight)||DEFAULT_EYE,.88,BODY_HEIGHT);
  const feet=!!isWaterAt(x,y+.08,z), waist=!!isWaterAt(x,y+.65,z), shoulder=!!isWaterAt(x,y+1.18,z);
  const headUnder=!!isWaterAt(x,y+eye,z);
  // Catch narrow bank edges only at the feet; breathing stays camera-centered.
  const edge=!feet&&!waist&&!shoulder&&!headUnder&&(
    isWaterAt(x-.2,y+.09,z)||isWaterAt(x+.2,y+.09,z)||isWaterAt(x,y+.09,z-.2)||isWaterAt(x,y+.09,z+.2)
  );
  const submergence=(Number(feet)+Number(waist)+Number(shoulder)+Number(headUnder))/4;
  return {wet:submergence>0||!!edge,headUnder,submergence:edge?.15:submergence};
}
// Find the contiguous local waterline only near the surface; this also works for fractional flowing water.
function nearWaterline(player,dest,isWaterAt,reach){
  const {x,y,z}=player;
  let low=y+.08,high=Math.max(y,dest)+SURFACE_CHEST_DEPTH+reach;
  if(isWaterAt(x,high,z)||!isWaterAt(x,low,z))return null;
  for(let i=0;i<11;i++){
    const mid=(low+high)*.5;
    if(isWaterAt(x,mid,z))low=mid;else high=mid;
  }
  return (low+high)*.5;
}
// Aim steers forward swimming, including the touch joystick. Pure strafe and
// reverse stay level; explicit ascend/descend overrides the camera.
export function swimInput(forward,pitch,manual){
  const aim=clamp(finite(pitch),-Math.PI/2,Math.PI/2);
  const effort=clamp(finite(forward),0,1);
  const lift=manual||(effort?effort*Math.sin(aim):0);
  return {horizontal:effort>0&&!manual?Math.cos(aim):1,lift};
}
// Check vertical fall segments to avoid falling damage when a large tick skips a thin pool.
export function crossesWater(from,to,isWaterAt){
  if(to.y>=from.y)return false;
  const n=Math.min(128,Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y,to.z-from.z)*4)));
  for(let i=1;i<=n;i++){
    const t=i/n;
    if(isWaterAt(from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t+.08,from.z+(to.z-from.z)*t))return true;
  }
  return false;
}

// Mirror oceanField in the water vertex shader, including its 4096-block period.
const swimWaves=[[193,126,1.86,.142],[-103,326,2.27,.083],[461,-108,2.67,.047],[317,592,3.18,.024]];
export let oceanStrength=1;
export function updateOceanStrength(weather){
  const wind=weather?.wind??0;
  const rain=weather?.rain??0;
  oceanStrength=Math.min(1.42,.72+.53*wind+.48*rain);
}
export function swimSwell(x,z,line,seconds,isWaterAt){
  const y=Math.floor(line);
  if(Math.abs(line-y-.878)>.005)return 0;
  let depth=1;
  while(depth<6 && isWaterAt(x,y-depth+.5,z))depth++;
  if(depth===1)return 0;
  const t=Math.min(1,(depth-1)/(13*.33));
  const gain=t*t*(3-2*t);
  const scale=2*Math.PI/4096;
  let height=0;
  for(const [kx,kz,speed,amp] of swimWaves){
    height+=amp*Math.sin(((x%4096)*kx+(z%4096)*kz)*scale-speed*(seconds%6283.1853));
  }
  return gain*height*oceanStrength;
}
export function stepSwim(player,dt,[wantX,wantZ],verticalIntent,isWaterAt,collides,molten=false,waveTime=null){
  const before=waterContact(player,isWaterAt);
  if(!before.wet||!Number.isFinite(dt)||dt<=0)return {...before,exited:false,stepped:false};
  let contact=before,stepped=false,left=Math.min(.125,dt);
  const intent=clamp(finite(verticalIntent),-1,1);
  const chestDepth=molten?.63:SURFACE_CHEST_DEPTH;
  player.grounded=false;player.gliding=false;
  player.verticalTick=.05;player.jumpOrigin=null;
  // Convert falling momentum on impact immediately; subsequent motion is damped.
  player.velocityY=clamp(finite(player.velocityY),molten?-1.35:-2.4,molten?1.5:3);
  player.velocityX=finite(player.velocityX);player.velocityZ=finite(player.velocityZ);
  if(molten){
    const speed=Math.hypot(player.velocityX,player.velocityZ),cap=Math.max(.85,Math.hypot(wantX,wantZ)*.85);
    if(speed>cap){player.velocityX*=cap/speed;player.velocityZ*=cap/speed;}
  }
  while(left>1e-8&&contact.wet){
    const h=Math.min(SWIM_SUBSTEP,left);left-=h;
    const swimSpeed=molten?.70-.22*contact.submergence:.68-.14*contact.submergence;
    const horizontal=1-Math.exp(-h*(molten?(wantX||wantZ?5.7:11):(wantX||wantZ?8.1:5.4)));
    player.velocityX+=(finite(wantX)*swimSpeed-player.velocityX)*horizontal;
    player.velocityZ+=(finite(wantZ)*swimSpeed-player.velocityZ)*horizontal;
    // Neutral buoyancy: no attraction to the surface or to the bottom.
    const rise=(molten?(intent>=0?1.34:.95):(intent>=0?2.65:1.95))*intent;
    player.velocityY+=(rise-player.velocityY)*(1-Math.exp(-h*(intent?7.7:15)));
    if(!intent&&Math.abs(player.velocityY)<.015)player.velocityY=0;
    const hit=(x,y,z,height=BODY_HEIGHT)=>collides(x,y,z,height);
    let dest=player.y+player.velocityY*h;
    const waterline=nearWaterline(player,dest,isWaterAt,waveTime===null||molten||intent<0?0:.42);
    // Only catch a swimmer within reach of the surface. A dive always takes priority.
    if(waterline!==null && waveTime!==null && !molten && intent>=0 && !contact.headUnder){
      const offset=swimSwell(player.x,player.z,waterline,waveTime,isWaterAt);
      const target=waterline-chestDepth+offset;
      const delta=target-player.y;
      if(intent===0 || delta<0){
        dest=player.y+clamp(delta*(1-Math.exp(-10*h)),-2.35*h,2.65*h);
        player.velocityY=(dest-player.y)/h;
      }else if(dest>=target){
        dest=target;
        player.velocityY=0;
      }
    }else if(waterline!==null){
      const ceiling=waterline-chestDepth;
      if(dest>ceiling+.002){
        // Only limit ascent. If water level has dropped around us, settle smoothly
        // toward chest depth, never below a solid bottom in shallow water.
        dest=Math.min(dest,Math.max(ceiling,player.y-2.35*h));
        if(player.velocityY>0)player.velocityY=0;
      }
    }
    if(!hit(player.x,dest,player.z)) player.y=dest;
    else if(player.velocityY){
      let free=player.y,blocked=dest;
      for(let i=0;i<8;i++){const m=(free+blocked)*.5;if(hit(player.x,m,player.z))blocked=m;else free=m;}
      player.y=free;player.velocityY=0;
    }
    const horizontalStep=(dx,dz)=>{
      if(!dx&&!dz)return true;
      const x=player.x+dx,z=player.z+dz,y=player.y;
      if(!hit(x,y,z)){player.x=x;player.z=z;return true;}
      if(stepped||intent<0||contact.headUnder)return false;
      const tryBank=(raised,max)=>{
        if(raised-y>max||raised-y<.045||hit(player.x,raised,player.z)||hit(x,raised,z)||!hit(x,raised-.075,z,.075))return false;
        player.x=x;player.y=raised;player.z=z;player.velocityY=0;
        player.grounded=true;stepped=true;
        return true;
      };
      const raised=Math.floor(y+.01)+1.002;
      if(tryBank(raised,1.035))return true;
      // At chest depth the first step can be below a dry bank flush with the water.
      // Permit that bank only, not a ledge a full block above the surface (mantle still handles those).
      const lip=waterline===null?null:Math.floor(waterline+.17)+.002;
      return lip!==null&&lip>raised+.04&&tryBank(lip,chestDepth+.19+(waveTime!==null&&!molten?clamp(waterline-chestDepth-y,0,.30):0));
    };
    if(!horizontalStep(player.velocityX*h,0))player.velocityX=0;
    if(!horizontalStep(0,player.velocityZ*h))player.velocityZ=0;
    contact=waterContact(player,isWaterAt);
    if(contact.wet)player.grounded=false;
  }
  return {...contact,exited:!contact.wet,stepped};
}

