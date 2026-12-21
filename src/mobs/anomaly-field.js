import {stepLanternHart} from './anomaly-hart.js?v=field3';
import {stepPeekstone} from './anomaly-peekstone.js?v=field3';
import {stepStrayKite} from './anomaly-kite.js?v=field3';
import {stepStairback} from './anomaly-stairback.js?v=field3';
import {stepFalseDoor} from './anomaly-door.js?v=field2';
import {stepCairnHound} from './anomaly-cairn.js?v=field2';
import {stepTicktap} from './anomaly-ticktap.js?v=field2';
// A small solo-only pool. These encounters are transient; they never modify a saved world.
import {stepHostileAnomaly} from './anomaly-hostiles.js?v=field1';
import {stepBellAnomaly} from './anomaly-bell.js?v=field1';

export const ANOMALY_FIELDS=Object.freeze({
 'skull-skitter':Object.freeze({name:'Skull Skitter',r:.60,h:.94,low:0,hp:9,light:.7}),
 'missing-frame':Object.freeze({name:'Missing Frame',r:.55,h:3.05,low:0,hp:13,light:1.25}),
 'false-door':Object.freeze({name:'False Door',r:.75,h:2.85,low:0,hp:15,light:1.3}),
 'cairn-hound':Object.freeze({name:'Cairn Hound',r:.95,h:1.24,low:0,hp:13,light:.62}),
 'ticktap':Object.freeze({name:'Ticktap',r:.57,h:1.28,low:0,hp:0,light:.6}),
 'lantern-hart':Object.freeze({name:'Lantern Hart',r:.86,h:2.05,low:0,hp:0,light:.95}),
 peekstone:Object.freeze({name:'Peekstone',r:.57,h:.83,low:0,hp:0,light:.36}),
 'stray-kite':Object.freeze({name:'Stray Kite',r:1.4,h:1.25,low:-.25,hp:0,light:0}),
 stairback:Object.freeze({name:'Stairback',r:1.5,h:2.53,low:0,hp:0,light:.82}),
 'drowned-bell':Object.freeze({name:'Drowned Bell',r:.76,h:1.75,low:-.875,hp:0,light:.72})
});
export const ANOMALY_KEYS=Object.keys(ANOMALY_FIELDS);
const bound=(value,min,max)=>Math.max(min,Math.min(max,value));

export function rayAnomaly(origin,dir,max,m){
 const s=ANOMALY_FIELDS[m.key],r=s.r,h=m.key==='cairn-hound'&&m.previewState==='idle'?.74:s.h;
 const lo=[m.x-r,m.y+s.low,m.z-r],hi=[m.x+r,m.y+s.low+h,m.z+r];
 let a=0,b=max;
 for(let i=0;i<3;i++){
   if(Math.abs(dir[i])<1e-8){if(origin[i]<lo[i]||origin[i]>hi[i])return null;continue;}
   const f=(lo[i]-origin[i])/dir[i],g=(hi[i]-origin[i])/dir[i];
   a=Math.max(a,Math.min(f,g));b=Math.min(b,Math.max(f,g));
   if(a>b)return null;
 }
 return a;
}
export function createAnomalyField(random=Math.random){
 const mobs=[],rings=[];
 let now=0,next=3;
 const behaviors={'drowned-bell':stepBellAnomaly,'false-door':stepFalseDoor,'cairn-hound':stepCairnHound,ticktap:stepTicktap,'lantern-hart':stepLanternHart,peekstone:stepPeekstone,'stray-kite':stepStrayKite,stairback:stepStairback};
 const same=key=>mobs.some(m=>m.key===key&&!m.deathTimer);
 function spawn(key,p,manual=false){
   const s=Object.hasOwn(ANOMALY_FIELDS,key)?ANOMALY_FIELDS[key]:null;if(!s||mobs.length>=6||p?.length!==3||!p.every(Number.isFinite))return null;
   const [x,y,z]=p;
   const m={key,x,y,z,yaw:0,state:'idle',timer:0,age:0,r:s.r,h:s.h,maxHp:s.hp,hp:s.hp,flash:0,lockHit:0,manual};
   mobs.push(m);return m;
 }
 function strike(m,power){
   if(!mobs.includes(m)||!m.hp||m.lockHit>0||!(power>0))return 'cooldown';
   m.hp=Math.max(0,m.hp-power);m.flash=.2;m.lockHit=.22;
   if(m.hp)return 'hit';
   m.deathTimer=.68;m.echo=null;return 'down';
 }
 function target(origin,dir,range=Infinity,reach=5,includePassive=false){
   let found=null;
   for(const m of mobs){
     if(m.deathTimer||(!includePassive&&!m.hp))continue;
     const t=rayAnomaly(origin,dir,Math.min(range,reach,found?.t??Infinity),m);
     if(t!==null)found={mob:m,t,distance:t,anomaly:true};
   }
   return found;
 }
 function ring(m,points=[]){
   if(!mobs.includes(m))return;
   if(rings.length>=3)rings.shift();
   rings.push({x:m.x,y:m.y,z:m.z,start:now,points});
 }
 function step(dt,ctx){
   dt=bound(dt,0,.05);now+=dt;
   for(let i=rings.length-1;i>=0;i--)if(now-rings[i].start>3.35)rings.splice(i,1);
   const p=ctx.player;
   for(let i=mobs.length-1;i>=0;i--){
     const m=mobs[i];m.age+=dt;m.flash=Math.max(0,m.flash-dt);m.lockHit=Math.max(0,m.lockHit-dt);
     if(m.deathTimer){
       m.deathTimer-=dt;m.previewState='death';m.previewTime=.58*(1-bound(m.deathTimer/.68,0,1));
       if(m.deathTimer<=0)mobs.splice(i,1);
       continue;
     }
     if(!ctx.keep(m)||(!m.manual&&ctx.allowed?.(m)===false)||Math.hypot(m.x-p.x,m.y-p.y,m.z-p.z)>75){mobs.splice(i,1);continue;}
     (Object.hasOwn(behaviors,m.key)?behaviors[m.key]:stepHostileAnomaly)(m,dt,ctx);
     if(m.expired)mobs.splice(i,1);
   }
   if(!ctx.natural||now<next||mobs.filter(m=>!m.manual).length>=3)return;
   next=now+4+random()*3;
   const candidates=ctx.candidates?.()??(ctx.sonarTarget?['drowned-bell']:ctx.land?['skull-skitter','missing-frame']:[]);
   const rarity={'false-door':.50,'cairn-hound':.48,'missing-frame':.64,ticktap:.40,'lantern-hart':.52,peekstone:.43,'stray-kite':.31,stairback:.48};
   for(const key of candidates){
     if(same(key)||!ctx.enabled(key)||random()<(rarity[key]??.37))continue;
     if(ANOMALY_FIELDS[key].hp&&mobs.filter(m=>!m.manual&&m.hp).length>=2)continue;
     const p=ctx.findSpawn(key,random);
     if(p){const m=spawn(key,p);if(m)ctx.onSpawn?.(m);break;}
   }
 }
 function reset(){mobs.length=0;rings.length=0;now=0;next=3;}
 return {mobs,rings,spawn,step,target,strike,ring,reset,clock:()=>now};
}

