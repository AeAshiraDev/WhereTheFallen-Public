import {mobDetour,clearMobDetour,beginMobStep,tickMobStep} from './mob-navigation.js?v=mobpath2';
import {MAX_SAVED_NIGHT_MOBS,validNightMob,nightMobRecord} from './mob-save.js?v=overworld1024-skyposes1';
export const NIGHT_MOB_NAME='Stillwatch';
export const DAY_MOB_NAME='Brambleback';
export const DAY_MOB_HP=6;
const DAY_NAV={radius:.45,height:1.32};
const DAY_WIND=.85;
export const MOB_HEIGHT=2.5625;
export const MOB_RADIUS=.285;
export const MOB_REACH=3.25;
const STALKER_NAV={radius:MOB_RADIUS,height:MOB_HEIGHT,maxDrop:3};
export const NIGHT_MOB_HP=8;
const HIT_HP=1,ATTACK_RANGE=1.23,SPAWN_WAIT=3.8;
const tau=2*Math.PI;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export function hitMobRay(m,origin,dir,maxDistance=MOB_REACH){
  let low=[m.x-MOB_RADIUS,m.y,m.z-MOB_RADIUS],high=[m.x+MOB_RADIUS,m.y+MOB_HEIGHT,m.z+MOB_RADIUS];
  if(m.day){
    const [dx,dy,dz]=[origin[0]-m.x,origin[1]-m.y,origin[2]-m.z],c=Math.cos(m.yaw),s=Math.sin(m.yaw);
    origin=[c*dx+s*dz,dy,-s*dx+c*dz];dir=[c*dir[0]+s*dir[2],dir[1],-s*dir[0]+c*dir[2]];
    low=[-.45,0,-1.03];high=[.45,DAY_NAV.height,.51];
  }
  let near=0,far=maxDistance;
  for(let a=0;a<3;a++){
    if(Math.abs(dir[a])<1e-9){if(origin[a]<low[a]||origin[a]>high[a])return null;continue;}
    const x=(low[a]-origin[a])/dir[a],y=(high[a]-origin[a])/dir[a];
    near=Math.max(near,Math.min(x,y));far=Math.min(far,Math.max(x,y));
    if(near>far)return null;
  }
  return near;
}
export function makeNightMobs({ground,spawnGround=ground,dayGround=()=>null,clearSight,ward,navigation,loaded=()=>true,random=Math.random}) {
  const mobs=[],pending=[];
  let untilSpawn=SPAWN_WAIT,untilStrike=0,untilHit=0,elapsed=0,serial=0,protectedPlayer=false,attacker=null,phase=null;
  function reset(){
    mobs.length=pending.length=0;untilSpawn=SPAWN_WAIT;untilStrike=untilHit=elapsed=0;protectedPlayer=false;attacker=null;phase=null;
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const sight=(m,p)=>clearSight(m.x,m.y+2.16,m.z,p.x,p.y+1.35,p.z);
  function inPlayerView(m,look){
    if(!look)return false;
    const {origin,direction}=look;
    const x=m.x-origin[0],z=m.z-origin[2];
    // Check the torso and head so the creature also stops when its eyes are above the crosshair.
    for(const height of [1.58,2.36]){
      const y=m.y+height-origin[1];
      const aim=x*direction[0]+y*direction[1]+z*direction[2];
      if(aim<Math.hypot(x,y,z)*(m.watched ? .78 : .87))continue;
      if(clearSight(...origin,m.x,m.y+height,m.z))return true;
    }
    return false;
  }
  const near=(m,p,r)=>distance(m,p)<=r&&Math.abs(m.y-p.y)<1.18;
  function makeMob(x,y,z,yaw,strafe,hp=NIGHT_MOB_HP){
    return {id:++serial,x,y,z,hp,maxHp:NIGHT_MOB_HP,age:0,yaw,flash:0,recoil:0,
      dashDelay:0,dash:0,wind:0,wait:.25,step:0,gaitPhase:0,gaitPace:0,retreat:false,stroke:false,
      watched:false,lookAway:.9,strafe};
  }
  function restore(rows,p,limit=MAX_SAVED_NIGHT_MOBS){
    reset();
    if(!Array.isArray(rows))return;
    pending.push(...rows.slice(0,limit).filter(validNightMob));
    placePending(p);
  }
  function placePending(p){
    const r=MOB_RADIUS;
    for(let i=pending.length-1;i>=0;i--){
      const m=pending[i];
      if(distance(m,p)>24||Math.abs(m.y-p.y)>11){pending.splice(i,1);continue;}
      if(!loaded(m.x-r,m.z-r)||!loaded(m.x-r,m.z+r)||!loaded(m.x+r,m.z-r)||!loaded(m.x+r,m.z+r))continue;
      pending.splice(i,1);
      const y=navigation?.canStand?.(m.x,m.y,m.z,STALKER_NAV)?m.y:ground(m.x,m.z,m.y,1);
      if(Number.isFinite(y))mobs.push(makeMob(m.x,y,m.z,m.yaw,m.strafe,m.hp));
    }
  }
  function spawnAhead(p,limit){
    if(p.y<0||mobs.length+pending.length>=limit)return false;
    for(let i=0;i<12;i++){
      const angle=random()*tau+i*2.39996323,dist=7+random()*5;
      const x=Math.floor(p.x+Math.sin(angle)*dist)+.5,z=Math.floor(p.z-Math.cos(angle)*dist)+.5;
      const y=spawnGround(x,z,p.y,3);
      if(y===null||y<0||ward(x,y,z)||mobs.some(m=>Math.hypot(m.x-x,m.z-z)<4))continue;
      mobs.push(makeMob(x,y,z,Math.atan2(p.x-x,z-p.z),random()>.5?1:-1));
      return true;
    }
    return false;
  }
  function move(m,ux,uz,speed,dt,avoidWard,p,chase=false,straight=false){
    const nav=m.day?DAY_NAV:STALKER_NAV;
    const valid=q=>!!q&&(!avoidWard||!ward(q.x,q.y,q.z))&&
      (m.retreat||Math.hypot(q.x-p.x,q.z-p.z)>=.63||Math.abs(q.y-p.y)>=1)&&
      !mobs.some(other=>other!==m&&Math.abs(other.y-q.y)<1&&Math.hypot(other.x-q.x,other.z-q.z)<.59);
    const tryMove=(dx,dz,maxDrop=nav.maxDrop??1,prefer=false)=>{
      if(Math.abs(dx)+Math.abs(dz)<1e-6)return false;
      const x=m.x+dx,z=m.z+dz;
      let q;
      if(navigation)q=navigation.move(m,dx,dz,nav,maxDrop);
      else{const y=ground(x,z,m.y,1);q=y===null?null:{x,y,z};}
      if(!valid(q)||prefer&&navigation?.preferDirect&&!navigation.preferDirect(m,q))return false;
      dx=q.x-m.x;dz=q.z-m.z;
      const stride=Math.hypot(dx,dz),forward=dx*Math.sin(m.yaw)-dz*Math.cos(m.yaw);
      if(navigation)beginMobStep(m,m.y,q.y);
      m.x=q.x;m.y=q.y;m.z=q.z;m.step+=stride;
      m.gaitPhase+=Math.sign(forward)*stride*5.25;
      m.gaitPace=Math.min(1,stride/dt/1.15);
      return true;
    };
    const scale=speed*dt,dx=ux*scale,dz=uz*scale;
    if(straight){tryMove(dx,dz,1);return;}
    const gx=chase?p.x:m.x+ux*4,gz=chase?p.z:m.z+uz*4;
    const goal=chase?{intent:'chase',range:13,reach:1.22,y:p.y,acceptTarget:q=>sight(q,p)}:{intent:avoidWard?'avoid':'patrol',range:7};
    const detour=()=>mobDetour(navigation,m,gx,gz,nav,valid,m.age,chase?224:76,goal);
    const follow=waypoint=>{
      if(!waypoint)return false;
      const x=waypoint.x-m.x,z=waypoint.z-m.z,range=Math.hypot(x,z);
      if(range<.025){clearMobDetour(m,m.age);return false;}
      const gain=Math.min(1,scale/range);
      if(tryMove(x*gain,z*gain))return true;
      clearMobDetour(m,m.age);return false;
    };
    if(navigation&&m.navPoint&&follow(detour()))return;
    const above=chase&&Math.abs((m.base??m.y)-p.y)>1.05&&Math.hypot(p.x-m.x,p.z-m.z)<2;
    const screened=chase&&Math.hypot(p.x-m.x,p.z-m.z)<2&&!sight(m,p);
    if(!above&&!screened&&tryMove(dx,dz,1,true))return;
    if(navigation&&follow(detour()))return;
    if(above)return;
    if(tryMove(dx,dz,nav.maxDrop??1))return;
    if(tryMove(dx,0)||tryMove(0,dz)||tryMove((ux-uz*m.strafe)*scale*.6,(uz+ux*m.strafe)*scale*.6))return;
  }
  function spawnDay({p,look},players,limit){
    if(mobs.length>=limit||!p.grounded)return false;
    for(let i=0;i<9;i++){
      const angle=random()*tau+i*2.39996323,dist=13+random()*7;
      const x=Math.floor(p.x+Math.sin(angle)*dist)+.5,z=Math.floor(p.z-Math.cos(angle)*dist)+.5;
      const fx=x-p.x,fz=z-p.z;
      if(look&&fx*look.direction[0]+fz*look.direction[2]>Math.hypot(fx,fz)*.62)continue;
      if(players.some(({p:q})=>Math.hypot(x-q.x,z-q.z)<9)||mobs.some(m=>Math.hypot(m.x-x,m.z-z)<18))continue;
      const y=dayGround(x,z,p.y,DAY_NAV);
      if(!Number.isFinite(y))continue;
      mobs.push({...makeMob(x,y,z,angle,1,DAY_MOB_HP),day:1,maxHp:DAY_MOB_HP,homeX:x,homeZ:z,cool:.45,run:0,chargeX:0,chargeZ:0});
      return true;
    }
    return false;
  }
  function dayStep(m,p,dt){
    if(navigation)tickMobStep(m,dt);
    m.gaitPace*=Math.exp(-9*dt);m.age+=dt;m.flash=Math.max(0,m.flash-dt);m.cool=Math.max(0,m.cool-dt);
    const dx=p.x-m.x,dz=p.z-m.z,range=Math.hypot(dx,dz),h=range||1;
    const visible=Math.abs(m.y-p.y)<1.2&&clearSight(m.x,m.y+.67,m.z,p.x,p.y+.65,p.z);
    const away=Math.hypot(m.x-m.homeX,m.z-m.homeZ);
    if(m.recoil>0){m.recoil=Math.max(0,m.recoil-dt);m.run=m.dash=m.wind=0;m.stroke=false;return false;}
    if(m.run>0){
      m.run=Math.max(0,m.run-dt);m.dash=m.run;
      if(range<1.02&&visible&&dx*m.chargeX+dz*m.chargeZ>=-.05){
        m.run=m.dash=0;m.cool=2.5;return true;
      }
      const [x,z]=[m.x,m.z];
      move(m,m.chargeX,m.chargeZ,5.1,dt,false,p,false,true);
      if((x===m.x&&z===m.z)||m.run===0){m.run=m.dash=0;m.cool=2.5;}
      return false;
    }
    if(m.wind>0){
      m.wind=Math.max(0,m.wind-dt);
      if(m.wind===0){m.stroke=false;m.run=m.dash=.68;}
      return false;
    }
    if(away>5.5){
      const x=m.homeX-m.x,z=m.homeZ-m.z,d=away||1;
      m.yaw=Math.atan2(x,-z);move(m,x/d,z/d,1.15,dt,false,p);return false;
    }
    if(range<=4.3&&visible&&m.cool===0){
      m.yaw=Math.atan2(dx,-dz);m.chargeX=dx/h;m.chargeZ=dz/h;m.wind=DAY_WIND;m.stroke=true;
      return false;
    }
    // Calm territorial patrol, not pursuit.
    if(range>5&&!m.cool){m.yaw+=dt*.52;move(m,Math.sin(m.yaw),-Math.cos(m.yaw),.43,dt,false,p);}
    return false;
  }
  function tick(dt,night,player,limit=3,look,hidden=false,party=[],onAttack,dayEnabled=false){
    const players=[{p:player,look,hidden},...party];
    const nearest=m=>players.reduce((best,c)=>Math.hypot(m.x-c.p.x,(m.y-c.p.y)*1.7,m.z-c.p.z)<Math.hypot(m.x-best.p.x,(m.y-best.p.y)*1.7,m.z-best.p.z)?c:best);
    attacker=null;
    const next=night?'night':dayEnabled?'day':null;
    if(!next){if(mobs.length||pending.length||phase)reset();protectedPlayer=false;return 0;}
    if(phase&&phase!==next)reset();
    if(!phase){phase=next;if(next==='day')untilSpawn=10;}
    if(next==='day'){
      if(!Number.isFinite(dt)||dt<=0)return 0;
      elapsed+=dt;if(elapsed<.05)return 0;dt=Math.min(.10,elapsed);elapsed=0;
      protectedPlayer=false;untilHit=Math.max(0,untilHit-dt);
      for(let i=mobs.length-1;i>=0;i--)if(!players.some(({p})=>distance(mobs[i],p)<33&&Math.abs(mobs[i].y-p.y)<10))mobs.splice(i,1);
      untilSpawn-=dt;
      if(untilSpawn<=0){
        const targets=players.filter(c=>c.p.grounded);
        const c=targets.length?targets[Math.floor(random()*targets.length)]:null;
        untilSpawn=c&&spawnDay(c,players,party.length>=2?2:1)?35:4;
      }
      let injury=0;
      for(const m of mobs){
        const {p,id}=nearest(m);
        if(dayStep(m,p,dt)&&untilHit<=0){
          untilHit=1.5;
          if(id)onAttack?.(id,HIT_HP,m);else{injury=HIT_HP;attacker=m;}
        }
      }
      return injury;
    }
    if(!Number.isFinite(dt)||dt<=0)return 0;
    elapsed+=dt;
    if(elapsed<.05)return 0;
    dt=Math.min(.10,elapsed);elapsed=0;
    protectedPlayer=ward(player.x,player.y,player.z);
    untilStrike=Math.max(0,untilStrike-dt);untilHit=Math.max(0,untilHit-dt);
    for(let i=mobs.length-1;i>=0;i--)if(!players.some(({p})=>distance(mobs[i],p)<=24&&Math.abs(mobs[i].y-p.y)<=11))mobs.splice(i,1);
    placePending(player);
    untilSpawn-=dt;
    if(untilSpawn<=0&&!hidden)untilSpawn=spawnAhead(player,limit)?7:2;
    let injury=0;
    for(const m of mobs){
      const {p,look,hidden,id}=nearest(m),safe=id?ward(p.x,p.y,p.z):protectedPlayer;
      if(navigation)tickMobStep(m,dt);
      m.gaitPace*=Math.exp(-9*dt);
      m.age+=dt;m.flash=Math.max(0,m.flash-dt);m.wait=Math.max(0,m.wait-dt);m.dashDelay-=dt;m.dash=Math.max(0,m.dash-dt);
      if(hidden){
        // Drop the target and pending strike; drift without steering toward the player.
        m.wind=m.dash=0;m.stroke=m.watched=m.retreat=false;
        m.lookAway=.65;m.recoil=Math.max(0,m.recoil-dt);
        m.yaw+=m.strafe*dt*.55;
        if(m.navIntent==='chase')clearMobDetour(m,m.age);
        move(m,Math.sin(m.yaw),-Math.cos(m.yaw),.46,dt,true,p);
        continue;
      }
      const dist=distance(m,p),dx=p.x-m.x,dz=p.z-m.z;
      const h=dist||1;
      m.yaw=Math.atan2(dx,-dz);
      const sees=dist<12&&sight(m,p),litHere=ward(m.x,m.y,m.z);
      m.watched=dist<20&&inPlayerView(m,look);
      m.retreat=(safe&&dist<9)||litHere;
      if(m.retreat){
        m.wind=0;m.dash=0;m.stroke=false;
        m.lookAway=.65;
        if(dist<7||litHere)move(m,-dx/h,-dz/h,1.85,dt,!litHere,p);
        continue;
      }
      if(m.recoil>0){
        m.recoil=Math.max(0,m.recoil-dt);m.wind=0;m.stroke=false;
        move(m,-dx/h,-dz/h,2.65,dt,true,p);continue;
      }
      if(m.watched){
        m.lookAway=.65;
        m.wind=m.dash=m.gaitPace=0;
        m.stroke=false;
        continue;
      }
      m.lookAway=Math.max(0,m.lookAway-dt);
      if(m.lookAway>0)continue;
      if(m.wind>0){
        m.wind-=dt;
        if(m.wind<=0){
          m.wind=0;m.wait=1.65;m.stroke=false;
          if(!safe&&untilHit<=0&&near(m,p,ATTACK_RANGE)&&sees){
            if(id)onAttack?.(id,HIT_HP,m);else {injury=HIT_HP;attacker=m;}
            untilHit=1.55;
          }
        }
        continue;
      }
      if(near(m,p,ATTACK_RANGE)&&sees){
        if(!m.wait&&!safe){m.wind=.38;m.stroke=true;m.dash=0;}
        continue;
      }
      if(sees&&dist>1.5&&dist<8&&m.dashDelay<=0){m.dash=.68;m.dashDelay=1.45;}
      const drift=sees?0:Math.sin(m.age*.85+m.id)*.45;
      const speed=m.dash>0?4.65:sees?1.58:.85;
      move(m,dx/h-dz/h*drift,dz/h+dx/h*drift,speed,dt,true,p,true);
    }
    return injury;
  }
  function target(origin,dir,terrain=MOB_REACH,reach=MOB_REACH){
    const max=clamp(terrain-.025,0,reach);
    let best=null;
    for(const m of mobs){const hit=hitMobRay(m,origin,dir,best?.t??max);if(hit!==null)best={mob:m,t:hit};}
    return best;
  }
  function strike(m,power,secondary=false){
    if(!mobs.includes(m)||!secondary&&untilStrike>0)return 'cooldown';
    if(!secondary)untilStrike=.47; m.hp-=power;m.flash=.21;m.recoil=.28;m.wind=0;m.stroke=false;if(m.day){m.run=m.dash=0;m.cool=.55;}
    if(m.hp>0)return 'hurt';
    mobs.splice(mobs.indexOf(m),1);return 'down';
  }
  return {mobs,tick,target,strike,reset,restore,snapshot:()=>[...pending,...mobs.filter(m=>!m.day).map(nightMobRecord).filter(validNightMob)].slice(0,MAX_SAVED_NIGHT_MOBS),get warded(){return protectedPlayer;},get attacker(){return attacker;}};
}
