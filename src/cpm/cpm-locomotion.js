// CPM AnimationState picks Falling once synced fallDistance is strictly > 4.
// Track downward progress separately from fall damage and reset in water.
export const CPM_FALL_DISTANCE=4;
export function createCpmLocomotion(){
 let peak=null;
 return {
   reset(){peak=null;},
   step(player,previousY,groundMotion,{wet=false,submerged=false,swimIntent=false,waterInterrupted=wet,flying=false,glideInterrupted=player.gliding}={}){
     const dryBase=groundMotion==='jump'?(player.moving?(player.sprinting?'run':'walk'):'idle'):groundMotion;
     if(flying||player.gliding){peak=null;return flying?'creativeflight':'glide';}
     // Native CPM calls its upright In Water pose RETRO_SWIMMING.
     if(wet){peak=null;return submerged&&swimIntent?'swim':'retroswim';}
     if(waterInterrupted||glideInterrupted){peak=player.grounded?null:player.y;return dryBase;}
     if(player.grounded){peak=null;return dryBase;}
     peak=Math.max(peak??previousY,previousY,player.y);
     if(player.velocityY<0&&peak-player.y>CPM_FALL_DISTANCE)return 'fall';
     return Number.isFinite(player.jumpOrigin)?'jump':dryBase;
   }
 };
}
