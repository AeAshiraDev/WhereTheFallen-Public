// A doorway, not a chaser: the spawn fixes both its anchor and its yaw.
// The field owns age, hit points and damage rules. All durations are seconds.
import {PLAYER_RADIUS, PLAYER_HEIGHT, SNEAK_HEIGHT, EYE_HEIGHT} from '../player/jump-physics.js?v=step32';

const WARNING=.95, PULL=.28, LASH=.18, CONTACT=.09, RECOVER=.85, COOLDOWN=3.5;
const ENTER=3.35, RELEASE=4, MAX_IMPULSE=1;
const REACH=1.4+PLAYER_RADIUS+.08; // fingertips at the peak of the animation
const ATTACK=.38, TABLEAU=.68, REVERSE=.45;

function enter(m,state,time=0){
  m.state=state;
  m.timer=time;
}
function recover(m){
  // Retract from the tableau, never replay a second lash in reverse.
  m.foldFrom=m.previewState==='attack'?Math.min(ATTACK*TABLEAU,m.previewTime):0;
  enter(m,'recover',RECOVER);
  m.cooldown=COOLDOWN;
}

// A chest-height sight ray can pass above a low wall or a cliff. Test the
// next part of the player's path as a standing hull before requesting a small
// horizontal impulse. The controller, not this function, resolves movement.
function safePull(m,c,d,dt){
  const p=c.player,room=d-m.r-PLAYER_RADIUS-.09;
  if(p.grounded===false||room<=0||Math.abs(p.y-m.y)>.6)return;
  const h=p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
  const check=Math.min(room,.65),n=Math.ceil(check/.15);
  for(let i=0;i<=n;i++){
    const t=i/n*check/d,x=p.x+(m.x-p.x)*t,z=p.z+(m.z-p.z)*t;
    if(!c.support(x,p.y,z,PLAYER_RADIUS)||!c.fits(x,p.y,z,PLAYER_RADIUS,h))return;
  }
  c.pull(m,MAX_IMPULSE*(dt/PULL)*Math.min(1,room/.65));
}

function pose(m){
  let state='idle',time=m.age;
  if(m.flash>0){state='hurt';time=Math.max(0,.2-m.flash);}
  // Pause on the lifted tableau before the fingers extend. Non-looping
  // preview clips wrap at their exact duration, so never sample phase 1.
  else if(m.state==='warning'){state='attack';time=ATTACK*TABLEAU*(1-m.timer/WARNING);}
  else if(m.state==='pull'){state='attack';time=ATTACK*(.7-(.7-TABLEAU)*m.timer/PULL);}
  else if(m.state==='lash'){state='attack';time=ATTACK*(.999-.299*m.timer/LASH);}
  else if(m.state==='recover'&&m.foldFrom>0&&RECOVER-m.timer<REVERSE){
    state='attack';time=m.foldFrom*(1-(RECOVER-m.timer)/REVERSE);
  }
  m.previewState=state;
  m.previewTime=time;
}

function update(m,dt,c){
  const p=c.player,dx=p.x-m.x,dz=p.z-m.z;
  const s=Math.sin(m.yaw),a=Math.cos(m.yaw);
  const forward=s*dx-a*dz,side=Math.abs(a*dx+s*dz),d=Math.hypot(dx,dz);
  // Take a fresh sample even while recovering. Standing still when the trap
  // appears or its cooldown expires is not another approach.
  const approaching=m.frontRange!=null&&d<m.frontRange-1e-5;
  m.frontRange=forward>.06?d:null;
  m.cooldown=Math.max(0,(m.cooldown??0)-dt);
  const elapsed=Math.min(m.timer??0,dt);
  m.timer=Math.max(0,(m.timer??0)-dt);
  if(m.timer<1e-8)m.timer=0;
  if(m.state==='idle'||!m.state)enter(m,'dormant');
  if(m.state==='recover'){
    if(!m.timer)enter(m,'dormant');
    return;
  }
  const dormant=m.state==='dormant';
  if(dormant&&(!approaching||m.cooldown>0||d>ENTER||side>1.3||forward<.72*d))return;
  if(m.flash>0||forward<=.06||d>RELEASE||Math.abs(p.y-m.y)>1.15||
      !c.support(m.x,m.y,m.z,m.r)||!c.fits(m.x,m.y,m.z,m.r,m.h)||
      !c.sight(m.x,m.y+m.h*.58,m.z,p.x,p.y+(p.eyeHeight??EYE_HEIGHT)*.8,p.z)){
    if(!dormant)recover(m);
    return;
  }
  if(dormant){
    enter(m,'warning',WARNING);
    c.cue(m,'creak');
  }else if(m.state==='warning'){
    if(m.timer)return;
    enter(m,'pull',PULL);
    c.cue(m,'dark');
  }else if(m.state==='pull'){
    if(side<=1.15&&forward>=.7*d&&d<=ENTER)safePull(m,c,d,elapsed);
    if(m.timer)return;
    enter(m,'lash',LASH);
    c.cue(m,'lash');
  }else if(m.state==='lash'){
    // One contact instant along the original facing. No steering, no second
    // attempt if the player sidesteps, dodges or blocks this frame.
    if(m.timer<=LASH-CONTACT+1e-8&&m.timer+elapsed>LASH-CONTACT+1e-8&&
       d<=REACH&&side<=.83&&forward>=.72*d&&Math.abs(p.y-m.y)<.88)c.hit(m,1);
    if(!m.timer)recover(m);
  }
}

export function stepFalseDoor(m,dt,ctx){
  if(!(dt>0)||!Number.isFinite(dt)||m.deathTimer)return;
  m.yaw??=0;
  update(m,Math.min(dt,.05),ctx);
  pose(m);
}
