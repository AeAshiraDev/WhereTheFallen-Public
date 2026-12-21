const ZERO=Object.freeze({pitch:0,roll:0});
export function makeBodyImpact({reduced=()=>false}={}){
 let time=-Infinity,dx=0,dz=0,amount=0;
 return {
  hit(player,source,damage,now){
   if(!source||!(damage>0)||!Number.isFinite(now)||reduced())return false;
   const x=player.x-source.x,z=player.z-source.z,n=Math.hypot(x,z);
   if(!(n>.001)||!Number.isFinite(n))return false;
   dx=x/n;dz=z/n;amount=Math.min(.24,.115+damage*.022);time=now;return true;
  },
  sample(now,yaw){
   const t=(now-time)/300;
   if(!(t>=0&&t<1)||reduced()||!Number.isFinite(yaw))return ZERO;
   // A fast recoil followed by a smaller counter-swing; never changes input.
   const k=t<.48?Math.sin(Math.PI*(t+.06)/.54)*(1-.25*t):-.19*Math.sin(Math.PI*(t-.48)/.52);
   const c=Math.cos(yaw),s=Math.sin(yaw),awaySide=dx*c+dz*s,awayDepth=-dx*s+dz*c;
   return {pitch:awayDepth*amount*k,roll:-awaySide*amount*k};
  },
  clear(){time=-Infinity;}
 };
}

