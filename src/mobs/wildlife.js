import {mobDetour,clearMobDetour,beginMobStep,tickMobStep} from './mob-navigation.js?v=mobpath2';
import {MAX_SAVED_WILDLIFE,validWildMob,wildMobRecord} from './mob-save.js?v=overworld1024-skyposes1';
// Ambient fauna: active herds are simulated, unloaded herds stay as bounded save records.
export const WILD_SPECIES=Object.freeze([
  {name:'Sproutling',radius:.42,height:1.02,speed:1.00,group:2,hover:0},
  {name:'Dune Skitter',radius:.47,height:.60,speed:1.42,group:2,hover:0},
  {name:'Prism Mote',radius:.36,height:1.16,speed:.80,group:1,hover:.30},
]);
export const WILD_PER_CHUNK=2,WILD_PER_PLAYER=5,WILD_SPAWN_DISTANCE=24,WILD_RADIUS=56,WILD_PREP_RADIUS=76;
const TAU=Math.PI*2,CELL=14;
const chunkOf=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
const sameChunk=(a,b)=>chunkOf(a.x,a.z)===chunkOf(b.x,b.z);
const wildNavigation=WILD_SPECIES.map(s=>({radius:s.radius*.82,height:s.height,wildlife:true}));
// Both the meshes and locomotion point along local -Z at yaw zero.
export const wildlifeYaw=(dx,dz)=>Math.atan2(dx,-dz);
const sq=(x,z)=>x*x+z*z;
export function wildHash(x,z,seed=0){
  let n=Math.imul(x,0x4f9939f5)^Math.imul(z,0x1ef1565b)^seed;
  n=Math.imul(n^(n>>>16),0x85ebca6b);n=Math.imul(n^(n>>>13),0xc2b2ae35);
  return ((n^(n>>>16))>>>0)/4294967296;
}
export function wildlifeSpecies(biome){
  if(/ocean|^river$|cave|deep_dark/.test(biome))return -1;
  if(/desert|badlands|savanna|beach|stony_shore/.test(biome))return 1;
  if(/snow|frozen|ice|peaks|grove|mountain|slopes|windswept|pale_garden/.test(biome))return 2;
  return 0;
}
const radial=(x,z,tx,tz)=>Math.hypot(x-tx,z-tz);
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f;
function hitSphere(m,origin,dir,max){
  const s=WILD_SPECIES[m.kind],height=s.height-s.hover,r=Math.max(s.radius,height*.48);
  const dx=m.x-origin[0],dy=m.y+s.hover+height*.52-origin[1],dz=m.z-origin[2];
  const p=dx*dir[0]+dy*dir[1]+dz*dir[2],miss=dx*dx+dy*dy+dz*dz-p*p;
  if(miss>r*r)return null;
  const t=p-Math.sqrt(Math.max(0,r*r-miss));return t>=0&&t<max?t:null;
}
export function createWildlife({ground,spawnGround=ground,prepareGround=spawnGround,biome,loaded,navigation,seed=()=>0}){
  const mobs=[],parked=[];
  let persistence=null;
  const chunks=()=>persistence?.ready?persistence:null;
  const inRange=(m,p,r)=>sq(m.x-p.x,m.z-p.z)<=(r+10)**2&&Math.abs((m.base??m.y)-p.y)<=24;
  const remember=m=>{const db=chunks();if(db){db.park(m);return;}const row=wildMobRecord(m);if(validWildMob(row)){parked.push(row);if(parked.length>MAX_SAVED_WILDLIFE)parked.shift();}};
  function wake(p,total,radius,admit){
    const db=chunks(),rows=(db?[...db.rows()].filter(m=>!m.id.startsWith('g:')):parked.slice())
      .filter(m=>inRange(m,p,radius)).sort((a,b)=>sq(b.x-p.x,b.z-p.z)-sq(a.x-p.x,a.z-p.z));
    const live=db?new Set(mobs.map(m=>m.id)):null;
    for(let i=rows.length-1;i>=0&&mobs.length<total;i--){
      const row=rows[i],spec=wildNavigation[row.kind],r=spec.radius;
      if(live?.has(row.id)||!admit(row))continue;
      if(!inRange(row,p,radius)||!loaded(row.x-r,row.z-r)||!loaded(row.x-r,row.z+r)||!loaded(row.x+r,row.z-r)||!loaded(row.x+r,row.z+r))continue;
      const {x,z}=row,y=navigation?.canStand?.(x,row.y,z,spec)?row.y:ground(x,z,row.y,WILD_SPECIES[row.kind]);
      if(!Number.isFinite(y))continue; // Keep persisted animals asleep if a wall now blocks them.
      if(db)db.take(row.id);else parked.splice(parked.indexOf(row),1);
      mobs.push({...row,y,base:y,heading:row.yaw,age:row.variation*TAU,walk:row.variation*TAU,
        pace:0,decision:.5,fear:0,curious:0,watch:0,wasNear:false,stride:0});
    }
  }
  let scan=0,spawnScan=0,windowKey='',initialPopulation=true;
  function populate(p,total,radius,players,admit,prepare=false){
    if(!prepare&&(mobs.length>=total||!loaded(p.x,p.z)))return false;
    const limit=prepare?WILD_PREP_RADIUS:radius,readGround=prepare?prepareGround:spawnGround;
    const gx=Math.floor(p.x/CELL),gz=Math.floor(p.z/CELL),wseed=seed()|0,near=[];
    const cells=Math.ceil(limit/CELL)+1;
    for(let dz=-cells;dz<=cells;dz++)for(let dx=-cells;dx<=cells;dx++){
      const a=gx+dx,b=gz+dz,score=wildHash(a,b,wseed);
      if(score<.73)continue;
      const x=(a+.15+.7*wildHash(a,b,wseed^0x6f53))*CELL;
      const z=(b+.15+.7*wildHash(a,b,wseed^0x7e41))*CELL;
      const d=sq(x-p.x,z-p.z);
      if(d>=WILD_SPAWN_DISTANCE**2&&d<=limit*limit&&(!prepare||d>=Math.max(radius+8,36)**2))near.push({a,b,x,z,d,score});
    }
    const ahead=q=>Math.sin(p.yaw??0)*(q.x-p.x)-Math.cos(p.yaw??0)*(q.z-p.z);
    near.sort((a,b)=>prepare?(ahead(b)-ahead(a))/limit+(b.score-a.score)*.5:b.score-a.score);
    const db=chunks(),rest=db?[...db.rows()].filter(row=>!row.id.startsWith('g:')):parked;
    const knownGroups=new Set([...mobs,...rest].map(m=>m.group));
    const stored=prepare?[...new Map([...mobs,...rest].map(m=>[m.id??[m.group,m.homeX,m.homeZ].join('/'),m])).values()]:mobs;
    const isOutside=q=>players.every(other=>sq(q.x-other.x,q.z-other.z)>Math.max(radius+6,34)**2||Math.abs((q.base??q.y)-other.y)>24);
    const fits=q=>prepare?isOutside(q)&&stored.filter(a=>sameChunk(a,q)).length<WILD_PER_CHUNK&&
      stored.filter(a=>sq(a.x-p.x,a.z-p.z)<=limit**2&&isOutside(a)).length<WILD_PER_PLAYER+1:admit(q);
    let attempts=0;
    for(const {a,b,x,z,score,d} of near){
      if(attempts>=10||!prepare&&mobs.length>=total)break;
      if(!fits({x,y:p.y,z})||players.some(q=>sq(x-q.x,z-q.z)<WILD_SPAWN_DISTANCE**2))continue;
      const group=a+':'+b;
      if(!prepare&&!loaded(x,z)||knownGroups.has(group)||db&&!db.canSpawn(group))continue;
      attempts++;
      const kind=wildlifeSpecies(biome(Math.floor(x),Math.floor(z)));
      if(kind<0)continue;
      const s=WILD_SPECIES[kind],y=readGround(x,z,null,s);
      if(!Number.isFinite(y)||p.y<y-14||p.y>y+24)continue;
      let spawned=0;
      for(let i=0;i<s.group&&(prepare||mobs.length<total);i++){
        const heading=TAU*wildHash(a+i,b-i,wseed^0x1738),dist=i*1.65;
        const px=x+Math.sin(heading)*dist,pz=z-Math.cos(heading)*dist,py=i?readGround(px,pz,y,s):y;
        if(!Number.isFinite(py)||Math.abs(py-y)>1||!fits({x:px,y:py,z:pz})||players.some(q=>sq(px-q.x,pz-q.z)<WILD_SPAWN_DISTANCE**2))continue;
        const phase=score*TAU+i*1.77;
        if(!spawned++)db?.claim(group);
        const animal={...(db?{id:"wild:"+group+":"+i}:{}),group,kind,x:px,y:py,z:pz,base:py,homeX:px,homeZ:pz,yaw:heading,heading,
          age:phase,walk:phase,pace:0,decision:0,fear:0,curious:0,watch:0,wasNear:false,stride:0,variation:score};
        if(prepare){stored.push(animal);remember(animal);}else{mobs.push(animal);db?.save(animal);}
      }
      if(spawned)return true;
    }
    return false;
  }
  function tick(dt,player,cap=WILD_PER_PLAYER,radius=WILD_RADIUS,others=[]){
    const players=[player,...others].filter(Boolean);if(!players.length)return;
    radius=Math.min(WILD_RADIUS,radius);cap=Math.max(0,Math.min(WILD_PER_PLAYER,cap));
    const nearest=m=>players.reduce((a,b)=>sq(a.x-m.x,a.z-m.z)+(a.y-(m.base??m.y))**2<=sq(b.x-m.x,b.z-m.z)+(b.y-(m.base??m.y))**2?a:b);
    const total=cap*players.length;
    const within=(m,p)=>sq(m.x-p.x,m.z-p.z)<=radius**2&&Math.abs((m.base??m.y)-p.y)<=24;
    const allows=(m,active,ignore=null)=>{
      if(m.group==='prism-test')return true;
      const others=active.filter(a=>a!==ignore&&a.group!=='prism-test');
      return others.filter(a=>sameChunk(a,m)).length<WILD_PER_CHUNK&&
        players.some(q=>within(m,q))&&players.every(q=>!within(m,q)||others.filter(a=>within(a,q)).length<cap);
    };
    if(persistence&&!persistence.ready&&!persistence.failed)return;
    scan-=dt;spawnScan-=dt;
    const key=players.map(p=>chunkOf(p.x,p.z)).sort().join(';');
    const crossed=windowKey!==''&&key!==windowKey;windowKey=key;
    if(crossed)initialPopulation=false;
    if(scan<=0||crossed){
      scan=.35;
      chunks()?.seek(players[0],WILD_PREP_RADIUS,players.slice(1));
      for(let i=mobs.length-1;i>=0;i--){
        const m=mobs[i];
        if(!loaded(m.x,m.z)||!players.some(p=>inRange(m,p,radius))){remember(m);mobs.splice(i,1);}
      }
      const keep=[];
      const distance=m=>{const q=nearest(m);return sq(m.x-q.x,m.z-q.z);};
      for(const m of mobs.slice().sort((a,b)=>distance(a)-distance(b))){
        if((keep.length<total||m.group==='prism-test')&&allows(m,keep))keep.push(m);else remember(m);
      }
      mobs.splice(0,mobs.length,...keep);
      for(const p of players)wake(p,total,radius,m=>allows(m,mobs));
      if(spawnScan<=0||crossed){
        let added=false,nearby=false;
        for(const p of players){
          if(initialPopulation&&!mobs.some(m=>within(m,p)))nearby=populate(p,total,radius,players,m=>allows(m,mobs))||nearby;
          added=populate(p,total,radius,players,null,true)||added;
        }
        if(nearby||mobs.length)initialPopulation=false;
        spawnScan=initialPopulation?.75:added?2.5:.75;
      }
    }
    for(const m of mobs){
      const p=nearest(m),s=WILD_SPECIES[m.kind],dist=radial(m.x,m.z,p.x,p.z),sameLevel=Math.abs(m.base-p.y)<2.1;
      if(navigation)tickMobStep(m,dt);
      m.age+=dt;m.decision-=dt;m.fear=Math.max(0,m.fear-dt);m.curious=Math.max(0,m.curious-dt);
      if(m.decision<=0){
        m.decision=.48+1.95*(.5+.5*Math.sin(m.age*2.17+m.variation*10));
        const home=radial(m.x,m.z,m.homeX,m.homeZ);
        if(home>5.5)m.heading=Math.atan2(m.homeX-m.x,-(m.homeZ-m.z));
        else m.heading+=1.7*Math.sin(m.age*2.43+m.variation*14);
        m.stride=Math.sin(m.age*1.6+m.variation*24)>-.35?1:0;
      }
      let heading=m.heading,speed=s.speed*m.stride;
      const inWatchRange=sameLevel&&dist<4.8;
      if(inWatchRange&&!m.wasNear)m.watch=.9;
      m.wasNear=inWatchRange;m.watch=Math.max(0,m.watch-dt);
      const alarming=p.sprinting&&dist<5.1||m.fear>0&&dist<8;
      const retreat=alarming||dist<1.30&&!m.watch&&!p.sneaking&&!m.curious;
      if(sameLevel&&(dist<6&&m.curious>0&&m.fear<=0||inWatchRange&&!retreat)){
        if(dist>.02)heading=wildlifeYaw(p.x-m.x,p.z-m.z);speed=0;
      }else if(sameLevel&&retreat){
        heading=wildlifeYaw(m.x-p.x,m.z-p.z);
        if(dist<.02)heading=m.heading;
        speed=s.speed*1.95;
      }
      const navSpec=wildNavigation[m.kind],travel=speed*dt;
      let moved=null;
      const valid=q=>!!q&&((sameChunk(q,m)&&players.every(p=>within(m,p)===within(q,p)))||allows(q,mobs,m))&&!mobs.some(other=>other!==m&&Math.abs(other.base-q.y)<.9&&sq(other.x-q.x,other.z-q.z)<.52*.52);
      if(speed>0){
        const tentative=turn(m.yaw,heading,1-Math.exp(-7*dt));
        const dx=Math.sin(tentative)*travel,dz=-Math.cos(tentative)*travel;
        if(!navigation){
          const step=ground(m.x+dx,m.z+dz,m.base,s);
          if(step!==null&&Math.abs(step-m.base)<=1.005)moved={x:m.x+dx,y:step,z:m.z+dz};
        }else{
          const gx=m.x+Math.sin(heading)*3.6,gz=m.z-Math.cos(heading)*3.6;
          const detour=()=>mobDetour(navigation,m,gx,gz,navSpec,valid,m.age,76,{intent:m.fear>0?'flee':'roam',range:7});
          const follow=wp=>{
            if(!wp)return null;
            const ux=wp.x-m.x,uz=wp.z-m.z,dist=Math.hypot(ux,uz);
            if(dist<.025){clearMobDetour(m,m.age);return null;}
            const f=Math.min(1,travel/dist),q=navigation.move(m,ux*f,uz*f,navSpec);
            if(!valid(q)){clearMobDetour(m,m.age);return null;}
            heading=wildlifeYaw(ux,uz);return q;
          };
          if(m.navPoint)moved=follow(detour());
          if(!moved){
            const direct=navigation.move(m,dx,dz,navSpec);
            if(valid(direct)&&(!navigation.preferDirect||navigation.preferDirect(m,direct)))moved=direct;
            else moved=follow(detour())??direct;
          }
        }
        if(valid(moved)){
          if(navigation)beginMobStep(m,m.base,moved.y);
          m.x=moved.x;m.z=moved.z;m.base=moved.y;
        }else{
          m.heading+=1.1+Math.sin(m.age*3)*.65;
          m.decision=Math.max(.3,m.decision);speed=0;
        }
      }else clearMobDetour(m);
      m.yaw=turn(m.yaw,heading,1-Math.exp(-7*dt));
      m.pace+=(Math.min(1,speed/s.speed)-m.pace)*(1-Math.exp(-9*dt));
      m.walk+=dt*speed*7.5;
      m.y=navigation?m.base:Math.max(m.base,m.y+(m.base-m.y)*(1-Math.exp(-12*dt)));
    }
  }
  function spawnPrismTest(p){
    if(persistence&&!persistence.ready&&!persistence.failed)return false;
    const db=chunks();
    const s=WILD_SPECIES[2];
    for(const [d,delta] of [[3.7,0],[3.2,-.35],[3.2,.35],[4.4,0],[3.2,-.9],[3.2,.9]]){
      const angle=p.yaw+delta,x=p.x+Math.sin(angle)*d,z=p.z-Math.cos(angle)*d;
      if(!loaded(x,z))continue;
      const y=ground(x,z,null,s);if(y===null||Math.abs(y-p.y)>2.8)continue;
      const old=mobs.findIndex(m=>m.group==='prism-test');if(old>=0)mobs.splice(old,1);
      const sleeping=parked.findIndex(m=>m.group==='prism-test');if(sleeping>=0)parked.splice(sleeping,1);
      const facing=wildlifeYaw(p.x-x,p.z-z);
      mobs.push({...(db?{id:'prism-test'}:{}),group:'prism-test',kind:2,x,y,z,base:y,homeX:x,homeZ:z,yaw:facing,heading:facing,age:0,walk:0,pace:0,decision:.5,fear:0,curious:5,watch:0,wasNear:false,stride:0,variation:.5});
      db?.save(mobs.at(-1));
      return true;
    }
    return false;
  }
  function target(origin,dir,terrain=6){
    let max=Math.min(5,terrain-.035),best=null;
    if(max<=0)return null;
    for(const m of mobs){const t=hitSphere(m,origin,dir,max);if(t!==null){best={mob:m,t};max=t;}}
    return best;
  }
  function react(m,gesture){if(!mobs.includes(m))return;m.fear=gesture==='startle'?2.6:0;m.curious=gesture==='greet'?3:0;}
  return {mobs,tick,target,react,spawnPrismTest,
    reset(delay=0){mobs.length=parked.length=0;scan=spawnScan=delay;windowKey='';initialPopulation=true;},
    setPersistence(db){persistence=db;scan=spawnScan=0;windowKey='';initialPopulation=true;},
    clearActive(delay=0){const db=chunks();for(const m of mobs)db?.remove(m.id);this.reset(delay);if(db){db.checkpoint();void db.flush();}},
    checkpoint(){const db=chunks();if(!db)return;for(const m of mobs)db.save(m);db.checkpoint();return db.flush();},
    snapshot(){return [...parked,...mobs.map(wildMobRecord).filter(validWildMob)].slice(-MAX_SAVED_WILDLIFE);},
    restore(rows){this.reset();if(Array.isArray(rows))parked.push(...rows.slice(-MAX_SAVED_WILDLIFE).filter(validWildMob));},
  };
}

