export const MOB_SAVE_KEYS=Object.freeze({creative:'wildgrid-creative-mobs-v1',survival:'wildgrid-survival-mobs-v1'});
export const MAX_SAVED_WILDLIFE=96;
export const MAX_SAVED_NIGHT_MOBS=3;
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const range=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const coord=n=>range(n,-1e6,1e6);
export const validMobHeight=y=>Number.isFinite(y)&&y>=0;
const pose=m=>isObject(m)&&coord(m.x)&&coord(m.z)&&validMobHeight(m.y)&&range(m.yaw,-Math.PI,Math.PI);
export const wrapMobAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const wildMobRecord=m=>({group:m.group,kind:m.kind,x:m.x,y:m.base,z:m.z,yaw:wrapMobAngle(m.yaw),homeX:m.homeX,homeZ:m.homeZ,variation:m.variation});
export const nightMobRecord=m=>({x:m.x,y:m.y,z:m.z,yaw:wrapMobAngle(m.yaw),hp:m.hp,strafe:m.strafe});
export const validWildMob=m=>pose(m)&&typeof m.group==='string'&&m.group.length<=20&&(/^-?\d+:-?\d+$/.test(m.group)||m.group==='prism-test')&&Number.isInteger(m.kind)&&range(m.kind,0,2)&&coord(m.homeX)&&coord(m.homeZ)&&range(m.variation,0,1);
export const validNightMob=m=>pose(m)&&range(m.hp,Number.EPSILON,8)&&(m.strafe===-1||m.strafe===1);
export function validMobSave(v,mode){
  return isObject(v)&&v.version===1&&Array.isArray(v.wildlife)&&v.wildlife.length<=MAX_SAVED_WILDLIFE&&v.wildlife.every(validWildMob)&&
    Array.isArray(v.night)&&v.night.length<=(mode==='creative'?0:MAX_SAVED_NIGHT_MOBS)&&v.night.every(validNightMob);
}
