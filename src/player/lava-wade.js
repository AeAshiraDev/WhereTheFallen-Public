const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const footprint=[[0,0],[.17,0],[-.17,0],[0,.17],[0,-.17]];
export function lavaWadeDepth({x,y,z},surfaceAt){
  let depth=0;
  const feet=y+.035,iy=Math.floor(feet);
  for(const [dx,dz] of footprint){
    const floor=surfaceAt(Math.floor(x+dx),iy,Math.floor(z+dz));
    if(floor>0)depth=Math.max(depth,iy+floor-feet);
  }
  return clamp(depth,0,1);
}
// A skim slows the player; ankle-deep or deeper lava becomes markedly sticky.
export function lavaWadePace(depth){
  return depth<=0?1:.44-.22*clamp(depth/.70,0,1);
}
export function applyLavaDrag(player,dt,depth,wantX,wantZ,maxPace){
  const blend=1-Math.exp(-dt*17);
  player.velocityX+=(wantX-player.velocityX)*blend;
  player.velocityZ+=(wantZ-player.velocityZ)*blend;
  const speed=Math.hypot(player.velocityX,player.velocityZ);
  if(speed>maxPace&&speed>0){
    player.velocityX*=maxPace/speed;
    player.velocityZ*=maxPace/speed;
  }
  const damp=Math.exp(-dt*(11+8*depth));
  player.impulseX=(player.impulseX??0)*damp;
  player.impulseZ=(player.impulseZ??0)*damp;
}
