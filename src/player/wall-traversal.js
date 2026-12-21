export const HOOK_ITEM='grappling_hook',HOOK_RANGE=24;
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export const makeTraversal=()=>({grip:1,armed:false,wall:null,crest:null,rope:null,spent:false,phase:0});
export function clearTraversal(s,refill=false){
  s.armed=false;s.wall=null;s.crest=null;s.rope=null;
  if(refill){s.grip=1;s.spent=false;}
}
const torso=p=>[p.x,p.y+1.04,p.z];
export function findGripWall(p,direction,ray,radius=.17){
  if(Math.hypot(direction[0],direction[2])<.01)return null;
  const d=Math.hypot(direction[0],direction[2]),dir=[direction[0]/d,0,direction[2]/d];
  const h=ray([p.x,p.y+.88,p.z],dir,(radius+.16)*Math.SQRT2);
  if(!h?.previous)return null;
  const nx=h.previous.x-h.x,nz=h.previous.z-h.z;
  if(Math.abs(nx)+Math.abs(nz)!==1||h.distance*Math.abs(dir[0]*nx+dir[2]*nz)>radius+.16)return null;
  return {nx,nz};
}
export function leaveGrip(s,p,kick=false){
  const w=s.wall;s.wall=null;s.crest=null;s.armed=false;
  if(kick&&w){
    p.velocityY=1.8;p.verticalTick=.05;
    p.impulseX=w.nx*3.4;p.impulseZ=w.nz*3.4;
  }
}
export function stepGrip(s,p,dt,{held,eligible,wish,forward,side,ray,collides,height,onGrab,radius=.17}){
  if(!held)s.armed=false;
  if(!eligible||p.grounded){leaveGrip(s,p);return false;}
  if(s.spent)return false;
  const slide=(dx,dy,dz)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.06));
    for(let i=0;i<n;i++){
      const x=p.x+dx/n,y=p.y+dy/n,z=p.z+dz/n;
      if(collides(x,y,z,height))return false;
      Object.assign(p,{x,y,z});
    }
    return true;
  };
  const probe=(w,h)=>ray([p.x,p.y+h,p.z],[-w.nx,0,-w.nz],radius+.17);
  if(!s.wall){
    if(!s.armed||!held)return false;
    const w=findGripWall(p,wish,ray,radius);
    if(!w)return false;
    const near=probe(w,.88),snap=near?Math.max(0,near.distance-radius-.012):0;
    if(!near||!slide(-w.nx*snap,0,-w.nz*snap))return false;
    s.wall=w;s.rope=null;s.armed=false;s.phase=0;
    onGrab?.();
  }
  const w=s.wall,tx=-w.nz,tz=w.nx;
  const spend=(rate)=>{
    s.grip=Math.max(0,s.grip-dt*rate);
    if(s.grip>0)return false;
    s.spent=true;leaveGrip(s,p);return true;
  };
  Object.assign(p,{velocityX:0,velocityY:0,velocityZ:0,impulseX:0,impulseZ:0,verticalTick:.05});
  if(s.crest){
    if(spend(.16))return false;
    const dx=-w.nx*Math.min(s.crest.left,dt*2.9),dz=-w.nz*Math.min(s.crest.left,dt*2.9);
    if(!slide(dx,0,dz)){leaveGrip(s,p);return false;}
    s.crest.left-=Math.hypot(dx,dz);
    if(s.crest.left<=.0001){
      leaveGrip(s,p);p.grounded=collides(p.x,p.y-.004,p.z,height);
    }
    return true;
  }
  const up=clamp(forward,-1,1);
  // Align left/right with the camera's right projected onto the wall.
  const m=Math.sign(-wish[2]*tx+wish[0]*tz)||1;
  const along=clamp(side,-1,1)*m;
  if(!probe(w,.88)&&!probe(w,.008)){
    const ground=probe(w,-.085);
    const ax=p.x-w.nx*.48,az=p.z-w.nz*.48,lip=ground?.y+1.001;
    if(up>.15&&ground&&lip>=p.y-.095&&lip<=p.y+.03&&
       collides(ax,lip-.06,az,.06)&&!collides(ax,lip,az,height)&&slide(0,Math.max(0,lip-p.y),0)){
      s.crest={left:.48};return true;
    }
    leaveGrip(s,p);return false;
  }
  const x=p.x,y=p.y,z=p.z;
  const k=1/Math.max(1,Math.hypot(up,along));
  if(Math.abs(up)>.08)slide(0,up*k*(up>0?2.65:2.25)*dt,0);
  if(Math.abs(along)>.08)slide(tx*along*k*2.35*dt,0,tz*along*k*2.35*dt);
  const distance=Math.hypot(p.x-x,p.y-y,p.z-z);
  s.phase+=distance*4.6;
  if(spend(distance>.0001?(up>.08?.155:.12):.003))return false;
  return true;
}
export function recoverGrip(s,dt,onGround){
  if(!onGround||s.wall)return;
  s.grip=clamp(s.grip+dt*.34,0,1);
  if(s.grip>=.28)s.spent=false;
}
export function wallGripPose(s){
  if(!s.wall)return null;
  const cycle=s.crest?0:Math.sin(s.phase),opposite=-cycle;
  return {weight:1,stepping:!s.crest,right:-100-25*cycle,left:-100+25*cycle,
    rightLeg:-14-21*Math.max(0,opposite),leftLeg:-14-21*Math.max(0,cycle),
    rightElbow:0,leftElbow:0,rightKnee:0,leftKnee:0};
}
export function attachHook(s,p,point,cell){
  const distance=Math.hypot(...point.map((n,i)=>n-torso(p)[i]));
  if(!Number.isFinite(distance)||distance<.60||distance>HOOK_RANGE+.75)return false;
  leaveGrip(s,p);s.rope={point,cell,length:distance};return true;
}
export function stepHook(s,p,dt,valid,apply){
  const r=s.rope;if(!r)return false;
  const from=torso(p);
  const d=r.point.map((v,i)=>v-from[i]),dist=Math.hypot(...d);
  if(dist<.68||!valid(r,from,d,dist)){s.rope=null;return false;}
  r.length=Math.max(.65,r.length-9.5*dt);
  if(dist+.02<r.length)return true;
  const n=d.map(x=>x/dist);
  const inward=(p.velocityX+(p.impulseX??0))*n[0]+p.velocityY*n[1]+(p.velocityZ+(p.impulseZ??0))*n[2];
  const pull=clamp(42+(dist-r.length)*32-2.35*inward,0,72)*dt;
  const speed=Math.hypot(p.velocityX+(p.impulseX??0),p.velocityY,p.velocityZ+(p.impulseZ??0));
  if(speed<19||inward<=0)apply(p,n[0]*pull,n[1]*pull,n[2]*pull);
  return true;
}
