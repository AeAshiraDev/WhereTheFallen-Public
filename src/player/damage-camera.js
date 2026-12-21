// Damage moves the rendered view only. Aim, input and camera collision retain
// the real yaw and pitch, even when an impact snaps the rendered view away.
const RAD=Math.PI/180,ZERO=Object.freeze({yaw:0,pitch:0,roll:0});
function impactAxes(player,source){
  if(!player||!source||![player.x,player.z,player.yaw,source.x,source.z].every(Number.isFinite))return null;
  const dx=source.x-player.x,dz=source.z-player.z,n=Math.hypot(dx,dz);
  if(n<.001)return null;
  const s=Math.sin(player.yaw),c=Math.cos(player.yaw);
  const right=(dx*c+dz*s)/n,front=(dx*s-dz*c)/n;
  return {yaw:-right,pitch:front*.72,roll:-right*.25};
}
export function createDamageCamera({reduced=()=>false}={}){
  let start=-Infinity,presented=null,duration=1,amplitude=0,axes=ZERO;
  return {
    hit(amount,cause,now,player=null,source=null){
      if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(now)||reduced())return;
      const directed=impactAxes(player,source);
      duration=directed?118:cause==='fall'?136:122;
      axes=directed??{yaw:0,pitch:-1,roll:0};
      amplitude=Math.min(cause==='fall'?6.4:6,(cause==='fall'?4.15:3.7)+amount*.34)*RAD;
      start=now;presented=null;
    },
    sample(now){
      const t=(now-start)/duration;
      if(!(t>=0&&t<1)||reduced())return ZERO;
      const kick=t<.52?Math.sin(Math.PI*t/.52)*(1-.45*t):-.27*Math.sin(Math.PI*(t-.52)/.48);
      const a=amplitude*kick;
      return {yaw:axes.yaw*a,pitch:axes.pitch*a,roll:axes.roll*a};
    },
    // Start on the first actual rendered frame, skipping the zero-amplitude lead-in.
    // Discard old hits if rendering stayed suspended (for example a background tab).
    renderSample(now){
      if(!Number.isFinite(start)||now<start||reduced())return ZERO;
      if(presented===null){if(now-start>300)return ZERO;presented=now;}
      return this.sample(start+now-presented+duration*.18);
    },
    clear(){start=-Infinity;presented=null;amplitude=0;axes=ZERO;}
  };
}
// Apply camera-local rotations after lookAt. Translation rotates with the basis
// so the real eye point remains fixed rather than moving into a nearby block.
export function damageView(matrix,{yaw,pitch,roll}){
  if(!yaw&&!pitch&&!roll)return matrix;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  for(let k=0;k<16;k+=4){
    const x=matrix[k],y=matrix[k+1],z=matrix[k+2];
    const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cp+zz*sp;
    matrix[k]=xx*cr-yy*sr;matrix[k+1]=xx*sr+yy*cr;matrix[k+2]=zz*cp-y*sp;
  }
  return matrix;
}
