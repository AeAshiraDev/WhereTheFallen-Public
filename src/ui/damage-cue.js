// Eight screen sectors. Yaw 0 looks along -Z, like the game camera.
const sides=['front','front-right','right','rear-right','rear','rear-left','left','front-left'];
export function damageSector(player,source,yaw=player.yaw){
 if(!source||![source.x,source.z,player.x,player.z,yaw].every(Number.isFinite))return 'neutral';
 const x=source.x-player.x,z=source.z-player.z;
 if(Math.hypot(x,z)<.001)return 'neutral';
 const right=x*Math.cos(yaw)+z*Math.sin(yaw),front=x*Math.sin(yaw)-z*Math.cos(yaw);
 const slot=Math.round(Math.atan2(right,front)*4/Math.PI);
 return sides[(slot+8)%8];
}
export function createDamageCue(el){
 let timer;
 function clear(){clearTimeout(timer);el.classList.remove('hit');delete el.dataset.direction;}
 function flash(player,source){
   clearTimeout(timer);el.dataset.direction=damageSector(player,source);el.classList.remove('hit');
   void el.offsetWidth;
   el.classList.add('hit');timer=setTimeout(clear,650);
 }
 return {flash,clear};
}
