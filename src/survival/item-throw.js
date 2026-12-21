// The same timing/velocity curve is used by keyboard and touch.
export const THROW_CHARGE_MS=800;
export const throwCharge=ms=>Math.max(0,Math.min(1,(ms-70)/(THROW_CHARGE_MS-70)))||0;
export function throwVelocity([dx,dy,dz],ms){
  const t=throwCharge(ms),speed=4.8+22*t;
  return {vx:dx*speed,vy:1.45+5*t+dy*(3+7*t),vz:dz*speed};
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function throwSwingPose(progress,power=0){
  const turn=ease(progress/.15),recover=1-ease((progress-.22)/.78);
  return {lift:(1.36+.62*power)*turn*recover,yaw:turn*recover*(.22-(.62+.23*power)*ease(progress/.37))};
}
export function outsideInventory(host,target,x,y){
  const win=host.closest('.inventory-window'),view=host.ownerDocument.defaultView;
  if(!win||!target||x<0||y<0||x>=view.innerWidth||y>=view.innerHeight)return false;
  const r=win.getBoundingClientRect();
  return !win.contains(target)&&(x<r.left||x>r.right||y<r.top||y>r.bottom);
}
