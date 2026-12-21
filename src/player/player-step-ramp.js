// Plan before the wall. Make the rise over roughly one horizontal block,
// reaching full height before the player's footprint crosses the block face.
const smooth=t=>t*t*(3-2*t);
export function planStepRamp(p,vx,vz,collides){
 const speed=Math.hypot(vx,vz);
 if(!p.grounded||p.sneaking||p.gliding||speed<.30)return null;
 const ux=vx/speed,uz=vz/speed,y0=p.y;
 const at=(d,y,height)=>collides(p.x+ux*d,y,p.z+uz*d,height);
 let free=0,wall=0;
 for(const d of [.32,.68,1.04]){
   if(at(d,y0)){wall=d;break;}free=d;
 }
 if(!wall)return null;
 for(let i=0;i<11;i++){
   const mid=(wall+free)*.5;if(at(mid,y0))wall=mid;else free=mid;
 }
 // Finish rising slightly ahead of the contact line; then move onto support.
 const rise=Math.max(.001,free-.008),end=wall+.17;
 let low=y0,high=y0+1.024;
 if(at(end,high)||!at(end,low))return null;
 for(let i=0;i<13;i++){const mid=(low+high)*.5;if(at(end,mid))low=mid;else high=mid;}
 const y1=high+.001;
 if(y1-y0<.08||!at(end,y1-.055,.055))return null;
 for(let d=0;d<rise-.12;d+=.14)if(!at(d,y0-.055,.055))return null;
 const yAt=d=>y0+(y1-y0)*smooth(Math.min(1,d/rise));
 for(let i=1;i<=12;i++){const d=end*i/12;if(at(d,yAt(d)))return null;}
 const duration=Math.max(.17,end/Math.max(2.1,speed));
 return {x:p.x,z:p.z,ux,uz,rise,end,yAt,duration,t:0};
}
export function advanceStepRamp(p,step,dt,vx,vz,collides){
 const speed=Math.hypot(vx,vz);
 if(!step||p.sneaking||p.gliding||speed<.1||(vx*step.ux+vz*step.uz)/speed<.55)return 'cancel';
 const t=Math.min(1,step.t+Math.max(0,dt)/step.duration),d=step.end*t;
 const x=step.x+d*step.ux,z=step.z+d*step.uz,y=step.yAt(d);
 if(collides(x,y,z))return 'cancel';
 p.x=x;p.y=y;p.z=z;p.grounded=true;p.velocityY=0;p.verticalTick=.05;step.t=t;
 return t===1?'done':'moving';
}
