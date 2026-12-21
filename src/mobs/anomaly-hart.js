// A quiet guide, never a damage source. The field owns age and terrain.
// Check the hooves separately: a broad antler box down to the feet cannot
// enter an ordinary one-block rise before the toes touch its upper surface.
const BOW=1.15;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const valid=q=>q&&[q.x,q.y,q.z].every(Number.isFinite);
const floor=(c,x,y,z)=>c.support(x,y,z,.3);
function clear(m,c,x,y,z){
  return c.fits(x,y,z,.3,1.01)&&
    c.fits(x,y+1,z,m.r,m.h-1);
}
function ground(m,c,a,x,z){
  const y=a.y;
  if(clear(m,c,x,y,z)){
    if(floor(c,x,y,z))return y;
    if(floor(c,x,y-1,z)&&clear(m,c,x,y-1,z))return y-1;
  }else if(floor(c,x,y+1,z)&&clear(m,c,a.x,y+1,a.z)&&clear(m,c,x,y+1,z)){
    return y+1;
  }
  return null;
}
function trace(m,c,a,x,z){
  const dx=x-a.x,dz=z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.135));
  let q=a;
  for(let i=1;i<=n;i++){
    const X=i===n?x:a.x+dx*i/n,Z=i===n?z:a.z+dz*i/n,y=ground(m,c,q,X,Z);
    if(y==null||Math.abs(y-a.y)>1.01)return null;
    q={x:X,y,z:Z};
  }
  return q;
}
function enter(m,state,timer=0){m.state=state;m.timer=timer;}
function forget(m,delay){
  m.search=m.route=m.hollow=null;m.retry=delay;enter(m,'idle');
}
function request(m,c){
  const q=c.findHartHollow?.(m);
  if(!valid(q)||distance(m,q)>16||distance(m,q)<1.1||Math.abs(m.y-q.y)>3.1||
    !floor(c,q.x,q.y,q.z)||!clear(m,c,q.x,q.y,q.z)){forget(m,3);return;}
  m.hollow={x:q.x,y:q.y,z:q.z};
  m.search={todo:[{x:m.x,y:m.y,z:m.z,score:0,cost:0}],seen:new Set(),remaining:76};
  enter(m,'consider');
}

// A bounded best-first search across connected ground. Check just three
// nodes per update, then independently re-sweep every stride against edits.
function plan(m,c){
  const q=m.hollow,s=m.search;
  for(let i=0;i<3&&s.todo.length&&s.remaining>0;i++){
    s.remaining--;
    const a=s.todo.pop();
    const key=[a.x.toFixed(3),a.y.toFixed(3),a.z.toFixed(3)].join(':');
    if(s.seen.has(key)){i--;continue;}
    s.seen.add(key);
    const d=distance(a,q);
    if(d<=1.45){
      const end=trace(m,c,a,q.x,q.z);
      if(end&&Math.abs(end.y-q.y)<.09){
        const path=[end];
        for(let v=a;v.prev;v=v.prev)if(distance(v,path.at(-1))>.001)path.push({x:v.x,y:v.y,z:v.z});
        m.search=null;m.route=path;
        enter(m,'invite',BOW);c.cue(m,'invite');return;
      }
    }
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
      if(a.prev&&a.prev.x===a.x+dx&&a.prev.z===a.z+dz)continue;
      const b=trace(m,c,a,a.x+dx,a.z+dz);
      if(!b||Math.abs(b.y-m.y)>4)continue;
      const cost=a.cost+1+.35*Math.abs(a.y-b.y);
      const score=cost+1.4*(Math.abs(b.x-q.x)+Math.abs(b.z-q.z))+.6*Math.abs(b.y-q.y);
      s.todo.push({...b,score,cost,prev:a});
    }
    s.todo.sort((a,b)=>b.score-a.score);
  }
  if(!s.remaining||!s.todo.length)forget(m,3.5);
}
function face(m,angle,dt){
  const delta=angle-m.yaw;
  m.yaw+=Math.max(-5*dt,Math.min(5*dt,Math.atan2(Math.sin(delta),Math.cos(delta))));
}
function move(m,c,dt,x,z){
  const b=trace(m,c,m,x,z);
  if(!b)return false;
  face(m,Math.atan2(x-m.x,m.z-z),dt);
  m.stride+=distance(m,b)*.53;
  Object.assign(m,b);
  return true;
}
function steer(m,c,dt,angle,speed){
  for(const offset of [0,.68,-.68,1.23,-1.23]){
    const x=m.x+Math.sin(angle+offset)*speed*dt,z=m.z-Math.cos(angle+offset)*speed*dt;
    if(move(m,c,dt,x,z))return true;
  }
  return false;
}
function threatened(m,p,dt,d){
  const dx=p.x-(m.px??p.x),dz=p.z-(m.pz??p.z);
  m.px=p.x;m.pz=p.z;
  const speed=Math.hypot(dx,dz)/dt;
  const toward=(dx*(m.x-p.x)+dz*(m.z-p.z))/(dt*Math.max(.01,d));
  // Ignore teleport deltas and ordinary walking a few paces behind the guide.
  const chase=!p.sneaking&&speed<16&&toward>(d<2.6?3.25:5.9);
  m.alarm=chase?Math.min(.2,m.alarm+dt):Math.max(0,m.alarm-2*dt);
  return d<8.5&&(p.sprinting||m.alarm>=.095);
}
function act(m,c,dt){
  const p=c.player,d=distance(m,p),angle=Math.atan2(p.x-m.x,m.z-p.z);
  const scary=threatened(m,p,dt,d);
  const sees=d<18&&Math.abs(p.y-m.y)<=5&&
    c.sight(m.x,m.y+1.27,m.z,p.x,p.y+(p.eyeHeight??1.62)*.8,p.z);
  if((sees&&scary)||m.flash>0){forget(m,4);enter(m,'retreat',2.25);}
  if(!floor(c,m.x,m.y,m.z)){
    // The ground beneath the animal was edited. Settle vertically only.
    forget(m,2);
    m.vy=Math.max(-13,(m.vy??0)-22*dt);
    const n=Math.ceil(-m.vy*dt/.05);
    for(let i=0;i<n;i++){
      const y=m.y+m.vy*dt/n;
      if(!clear(m,c,m.x,y,m.z))break;
      m.y=y;
      if(floor(c,m.x,y,m.z))break;
    }
    return;
  }
  m.vy=0;
  if(m.state==='retreat'){
    if(m.timer>0){if(d<14)steer(m,c,dt,angle+Math.PI,4.35);return;}
    enter(m,'idle');
  }
  if(m.state==='hollow'){
    if(sees)face(m,angle,dt);
    if(d>16)forget(m,10);
    return;
  }
  if(m.state==='guide'||m.state==='wait'){
    if(!sees||d>8.5||(m.state==='wait'&&d>6.5)){
      if(sees)face(m,angle,dt);
      enter(m,'wait');return;
    }
    const next=m.route.at(-1),dist=distance(m,next);
    const fraction=Math.min(1,dt*2.05/Math.max(.001,dist));
    const x=fraction===1?next.x:m.x+(next.x-m.x)*fraction;
    const z=fraction===1?next.z:m.z+(next.z-m.z)*fraction;
    if(Math.hypot(x-p.x,z-p.z)<.95&&d>Math.hypot(x-p.x,z-p.z)){enter(m,'wait');return;}
    enter(m,'guide');
    if(!move(m,c,dt,x,z)){forget(m,2);return;}
    if(fraction===1){
      if(Math.abs(m.y-next.y)>.09){forget(m,2);return;}
      m.route.pop();
      if(!m.route.length){enter(m,'hollow');c.cue(m,'hollow');}
    }
    return;
  }
  if(!sees||m.retry>0){if(m.hollow)forget(m,1);else enter(m,'idle');return;}
  if(m.state==='invite'){
    if(!m.timer)enter(m,'guide');
    return;
  }
  if(m.state==='consider'){plan(m,c);return;}
  face(m,angle,dt);
  if(d>4.6){
    // Approach gently. If a tree or ledge intervenes, wait for the player.
    enter(m,'approach');
    if(!steer(m,c,dt,angle,1.35)){enter(m,'idle');m.retry=.55;}
    return;
  }
  request(m,c);
}
export function stepLanternHart(m,dt,ctx){
  if(!(dt>0)||!Number.isFinite(dt)||m.deathTimer)return;
  dt=Math.min(.05,dt);
  m.r??=.86;m.h??=2.05;m.yaw??=0;m.stride??=0;m.alarm??=0;
  m.timer=Math.max(0,(m.timer??0)-dt);m.retry=Math.max(0,(m.retry??0)-dt);
  const stride=m.stride;
  act(m,ctx,dt);
  m.dim=Math.max(0,Math.min(1,(m.dim??0)+(m.state==='retreat'?3.7:-.68)*dt));
  m.previewState='idle';m.previewTime=m.age??0;
  if(m.state==='invite'){m.previewState='attack';m.previewTime=Math.min(BOW-.001,BOW-m.timer);}
  if(m.stride!==stride){m.previewState='walk';m.previewTime=m.stride;}
  if(m.flash>0){m.previewState='hurt';m.previewTime=Math.max(0,.2-m.flash);}
}
