// A cairn hears sustained footfalls rather than instantaneous velocity spikes.
// The field owns age, hit reactions and death. All timers below are in seconds.
const UNFOLD=.9,HUNT=2.8,WARN=.8,LEAP=.32,REST=4;
function enter(m,state,timer=0){m.state=state;m.timer=timer;}
function rest(m){m.leap=null;m.noise=0;enter(m,'recover',REST);}
function hears(m,p,dt){
  const old=m.footfall;
  m.footfall={x:p.x,z:p.z};
  if(!old||p.sneaking){m.noise=0;return false;}
  const speed=Math.hypot(p.x-old.x,p.z-old.z)/dt;
  if(speed>16){m.noise=0;return false;} // teleport / catch-up
  m.noise=Math.max(0,(m.noise||0)+(speed>=3.3?dt:-2*dt));
  return m.noise>=.15;
}
function pose(m){
  let state='idle',t=0;
  switch(m.state){
    case 'unfold':state='attack';t=.79*(1-m.timer/UNFOLD);break;
    case 'chase':state='walk';t=HUNT-m.timer;break;
    case 'warn':
    case 'pounce':state='attack';t=.79;break;
    case 'recover':
      if(m.timer>REST-.55){state='attack';t=.79*(1-(REST-m.timer)/.55);}
      break;
  }
  if(m.flash>0){state='hurt';t=Math.max(0,.2-m.flash);}
  m.previewState=state;m.previewTime=t;
}
function tick(m,dt,c){
  const p=c.player,dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz);
  const sees=()=>c.sight(m.x,m.y+.65*m.h,m.z,p.x,p.y+(p.eyeHeight??1.62)*.8,p.z);
  const fits=(x,y,z)=>c.fits(x,y,z,m.r,m.h);
  const floor=(x,y,z)=>c.support(x,y,z,m.r);
  const loud=hears(m,p,dt);
  m.timer=Math.max(0,(m.timer||0)-dt);
  if(m.state!=='pounce'&&!floor(m.x,m.y,m.z)){
    if(m.state!=='fall'){rest(m);enter(m,'fall');}
    m.vy=Math.max(-15,(m.vy||0)-22*dt);
    const n=Math.ceil(-m.vy*dt/.08);
    for(let i=0;i<n;i++){
      const y=m.y+m.vy*dt/n;
      if(floor(m.x,m.y,m.z))break;
      if(!fits(m.x,y,m.z)){
        let lo=y,hi=m.y;
        for(let j=0;j<10;j++){
          const mid=(lo+hi)/2;
          if(fits(m.x,mid,m.z))hi=mid;else lo=mid;
        }
        m.y=hi;break;
      }
      m.y=y;
    }
    return;
  }
  if(m.state==='fall'){m.vy=0;rest(m);return;}
  if(m.state==='recover'){if(!m.timer){enter(m,'idle');m.noise=0;}return;}
  if(m.state==='idle'){
    if(loud&&d<=10&&Math.abs(p.y-m.y)<2.5&&sees()){
      enter(m,'unfold',UNFOLD);c.cue(m,'wake');
    }
    return;
  }
  if(m.state==='pounce'){
    const q=m.leap,t=1-m.timer/LEAP;
    // Sweep the whole hull, including the overhead arc. Never leap over a void.
    const n=Math.max(1,Math.ceil((t-q.t)*(q.length+2)/.09));
    for(let i=1;i<=n;i++){
      const u=q.t+(t-q.t)*i/n,x=q.x+q.dx*u,z=q.z+q.dz*u,y=q.y+1.6*u*(1-u);
      if(!floor(x,q.y,z)||!fits(x,q.y,z)||!fits(x,y,z)){if(fits(m.x,q.y,m.z))m.y=q.y;rest(m);return;}
      m.x=x;m.y=y;m.z=z;
      if(!q.hit&&Math.hypot(p.x-x,p.z-z)<m.r+.39&&Math.abs(p.y-y)<1&&sees()){
        q.hit=true;c.hit(m,1);
      }
    }
    q.t=t;
    if(!m.timer){rest(m);c.cue(m,'land');}
    return;
  }
  if(d>14||Math.abs(p.y-m.y)>2.5||!sees()){rest(m);return;}
  if(m.state==='warn'){
    if(!m.timer){enter(m,'pounce',LEAP);c.cue(m,'pounce');}
    return;
  }
  if(d>.001)m.yaw=Math.atan2(dx,-dz);
  if(m.state==='unfold'){if(!m.timer)enter(m,'chase',HUNT);return;}
  if(m.state!=='chase'||!m.timer){rest(m);return;}
  if(d<=3.3&&Math.abs(p.y-m.y)<1){
    const length=Math.min(3.6,d+.25);
    m.leap={x:m.x,y:m.y,z:m.z,dx:Math.sin(m.yaw||0)*length,dz:-Math.cos(m.yaw||0)*length,length,t:0,hit:false};
    enter(m,'warn',WARN);c.cue(m,'warn');return;
  }
  if(d<.01){rest(m);return;}
  const steps=Math.ceil(4.6*dt/.1),stride=4.6*dt/steps;
  for(let i=0;i<steps;i++){
    const x=m.x+stride*dx/d,z=m.z+stride*dz/d;
    if(!fits(x,m.y,z)||!floor(x,m.y,z)){rest(m);return;}
    m.x=x;m.z=z;
  }
}
export function stepCairnHound(m,dt,ctx){
  if(!(dt>0))return;
  m.state??='idle';tick(m,dt,ctx);pose(m);
}
