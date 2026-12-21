import {PORTAL_FRAME,findPortal,portalNormals,crossing,portalVector,portalSide,portalAcross,describePortalCode} from './portals.js?v=pair1';

export function activatePortal(hit,read,index,save,thai=false){
  const face=portalNormals.findIndex(([x,,z])=>hit.previous?.x-hit.x===x&&hit.previous?.z-hit.z===z&&hit.previous?.y===hit.y);
  // A floor runestone touches the front face, so the exposed top is a
  // first-class activation target. Try the player's facing side first.
  const sides=portalNormals.map(([nx,,nz],i)=>[i,(hit.viewer?.[0]-hit.x-.5)*nx+(hit.viewer?.[1]-hit.z-.5)*nz])
    .sort((a,b)=>b[1]-a[1]).map(r=>r[0]);
  if(face>=0)sides.unshift(face);
  let p=null;
  for(const d of new Set(sides)){p=findPortal(hit.x,hit.y,hit.z,d,read);if(p)break;}
  if(!p)return thai?'กรอบไม่ครบ: ช่องกว้าง 3/5/7/9 สูง 3–9 และวางศิลา 3 ก้อนชิดขอบล่าง':'Needs a closed frame: opening 3/5/7/9 wide, 3–9 high, with three runestones on the ground next to the bottom center.';
  const prior=index.rows(),gate=index.register(p);
  if(!gate)return thai?'รหัสนี้มีประตูครบคู่แล้ว: '+describePortalCode(p.code,true):'This code already has two linked gates: '+describePortalCode(p.code);
  if(gate===p&&!save()){index.load(prior);return thai?'บันทึกประตูไม่ได้':'Could not save the portal.';}
  const code=describePortalCode(gate.code,thai);
  return index.next(gate)?(thai?'เชื่อมประตูแล้ว: ':'Portal linked: ')+code:
    (thai?'รอประตูรหัสเดียวกัน: ':'Waiting for another gate: ')+code;
}
export function portalTravel(index,from,player,radius,height,now,cooldown,prepare,collides){
  if(now<cooldown)return null;
  const to=[player.x,player.y,player.z];
  if(Math.hypot(...to.map((n,i)=>n-from[i]))>4)return null;
  for(const a of index.nearby(to[0],to[2],6)){
    if(Math.abs(portalSide(a,to[0],to[2]))>4||Math.abs(portalAcross(a,to[0],to[2]))>a.width/2+1)continue;
    const b=index.next(a);if(!b)continue;
    const hit=crossing(a,b,from,to,radius,height,.0015);if(!hit)continue;
    if(prepare(b)===false)return {pending:true,source:a,side:hit.side};
    // Sample the exit path as well as the final point. Fast dashes cannot
    // cross a newly obstructed destination and end up on the far side of it.
    const {at,exit}=hit;
    const span=Math.hypot(...exit.map((n,i)=>n-at[i])),steps=Math.max(1,Math.ceil(span/.12));
    for(let i=0;i<=steps;i++){
      const p=at.map((n,j)=>n+(exit[j]-n)*i/steps);
      if(collides(...p,height))return {blocked:true,source:a,side:hit.side};
    }
    const turn=yaw=>{
      const v=portalVector(a,b,[Math.sin(yaw||0),0,-Math.cos(yaw||0)]);return Math.atan2(v[0],-v[2]);
    };
    return {...hit,source:a,destination:b,turn,
      speed:portalVector(a,b,[player.velocityX,player.velocityY,player.velocityZ]),
      impulse:portalVector(a,b,[player.impulseX??0,player.impulseY??0,player.impulseZ??0])};
  }
  return null;
}
// Near a usable opening, keep the optical camera on the same side as
// the controller. This makes a frame render transfer both at the same plane.
export function portalMouthNear(index,feet,height,maxDistance){
  let best=null;
  for(const a of index.nearby(feet[0],feet[2],maxDistance)){
    const d=Math.abs(portalSide(a,feet[0],feet[2]));
    if(d>maxDistance||best&&d>=best.distance)continue;
    const b=index.next(a);if(!b)continue;
    if(Math.abs(portalAcross(a,feet[0],feet[2]))+.12>Math.min(a.width,b.width)/2||
       feet[1]<a.y+.94||feet[1]+height>a.y+1+Math.min(a.height,b.height)+.03)continue;
    best={gate:a,distance:d};
  }
  return best;
}
export function keepCameraBeforeMouth(mouth,from,arm,distance){
  if(!mouth)return distance;
  const a=mouth.gate,s=portalSide(a,from[0],from[2]),along=(a.nx*arm[0]+a.nz*arm[2])*Math.sign(s||1);
  return along<-.00001?Math.min(distance,Math.abs(s)*.96/-along):distance;
}
export function portalWarmOrder(p,radius){
  const cx=Math.floor(p.cx/16),cz=Math.floor(p.cz/16),out=[];
  for(let x=-radius;x<=radius;x++)for(let z=-radius;z<=radius;z++)out.push([cx+x,cz+z,x*x+z*z]);
  return out.sort((a,b)=>a[2]-b[2]).map(([x,z])=>[x,z,x+','+z]);
}
export const isPortalFrame=id=>id===PORTAL_FRAME;

