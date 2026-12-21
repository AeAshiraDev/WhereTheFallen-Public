// Seeded pillar-hall puzzle, independent from roaming shadows. Only the solved state is persisted.
export const ARRAY_CORE='resonance_console',ARRAY_CHARGED='resonance_console_charged',ARRAY_REWARD='resonance_cache',ARRAY_SPENT='resonance_cache_spent';
export const RELAY_IDS=['resonance_sun','resonance_frost','resonance_thorn'];
export const RELAY_LABELS=['Sun','Frost','Thorn'];
export const ARRAY_BLOCKS=Object.freeze({
  [ARRAY_CORE]:'Resonance Array',[ARRAY_CHARGED]:'Resonance Array',[ARRAY_REWARD]:'Survey Cache',[ARRAY_SPENT]:'Empty Survey Cache',
  ...Object.fromEntries(RELAY_IDS.map((id,i)=>[id,RELAY_LABELS[i]+' Relay']))
});
export const ARRAY_GLOW=[ARRAY_CHARGED,...RELAY_IDS];
const ways=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const mod=(n,m)=>((n%m)+m)%m;
const equal=(a,b)=>a.every((n,i)=>n===b[i]);
export function arrayPlan(s){
  if(s?.kind!=='pillars')return null;
  const at=(u,h,v)=>[s.x+u*s.dx-v*s.dz,s.y+h,s.z+u*s.dz+v*s.dx];
  return {at,core:at(0,0,0),cache:at(0,0,3),relays:[[4,0,2],[-5,0,1],[1,0,-5]].map(p=>at(...p)),order:ways[mod(s.gx+2*s.gz+s.turn+3*s.variant+s.layout,ways.length)]};
}
export function stampArray(site,put){
  if(!arrayPlan(site))return;
  for(const [u,v] of [[0,0],[0,3],[4,2],[-5,1],[1,-5]]){
    for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
      put(u+du,-1,v+dv,du&&dv?'slate':'calcite');
      for(const h of [0,1,2])put(u+du,h,v+dv,null);
    }
  }
  // Flush brass-like bands between the array stations; leave approaches unobstructed.
  for(const u of [-4,-3,-2,-1,1,2,3])put(u,-1,0,'granite');
  for(const v of [-4,-3,-2,-1,1,2])put(0,-1,v,'granite');
  for(const [u,v,id,light] of [[4,2,RELAY_IDS[0],'witchglass_amber'],[-5,1,RELAY_IDS[1],'witchglass_ice'],[1,-5,RELAY_IDS[2],'witchglass_teal']]){
    put(u,0,v,id);put(u,-1,v,light);
  }
  put(0,0,0,ARRAY_CORE);put(0,0,3,ARRAY_REWARD);
}
export function arrayAt(siteAt,cell,profile,x,y,z,type){
  if(!Object.hasOwn(ARRAY_BLOCKS,type))return null;
  const a=arrayPlan(siteAt(Math.floor(x/cell),Math.floor(z/cell),profile));if(!a)return null;
  const n=RELAY_IDS.indexOf(type),p=n>=0?a.relays[n]:type===ARRAY_REWARD||type===ARRAY_SPENT?a.cache:a.core;
  return equal(p,[x,y,z])?a:null;
}
export function makeResonance(){
  let session='',progress=0;
  return {
    step(a,type,{read,edit,award}){
      if(!a)return null;
      const key=a.core.join(','),core=read(...a.core),looted=read(...a.cache)===ARRAY_SPENT;
      if(type===ARRAY_SPENT)return {result:'looted',stage:2,progress:3};
      if(type===ARRAY_REWARD){
        if(core!==ARRAY_CHARGED)return {result:'sealed',stage:0,progress:0};
        if(!award())return {result:'full',stage:1,progress:3};
        edit(...a.cache,ARRAY_SPENT);return {result:'claimed',stage:2,progress:3};
      }
      if(core===ARRAY_CHARGED)return {result:'ready',stage:looted?2:1,progress:3};
      if(type===ARRAY_CORE){
        if(session!==key){session=key;progress=0;}
        return {result:'pattern',stage:0,progress};
      }
      const relay=RELAY_IDS.indexOf(type);
      if(relay<0||session!==key)return {result:'listen',stage:0,progress:0};
      if(relay!==a.order[progress]){progress=0;return {result:'reset',stage:0,progress};}
      progress++;
      if(progress===3){edit(...a.core,ARRAY_CHARGED);session='';progress=0;return {result:'solved',stage:1,progress:3};}
      return {result:'match',stage:0,progress};
    },
    progress(a){return session===a.core.join(',')?progress:0;},
    reset(){session='';progress=0;}
  };
}
export function drawArrayTile(id,g,glow=false){
  if(!Object.hasOwn(ARRAY_BLOCKS,id))return false;
  const relay=RELAY_IDS.indexOf(id),solved=id===ARRAY_CHARGED,cache=id===ARRAY_REWARD||id===ARRAY_SPENT;
  if(glow&&relay<0&&!solved)return true;
  const c=relay===0?'#e6ad5c':relay===1?'#83c5ff':relay===2?'#79dd9a':solved?'#80efc1':id===ARRAY_SPENT?'#4d6971':'#9aaab3';
  const px=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  if(!glow){
    px(0,0,16,16,'#253849');px(1,1,14,14,'#172432');px(1,1,14,1,'#516978');px(1,14,14,1,'#344857');
    for(let i=0;i<34;i++)px(i*17%14+1,i*23%14+1,1,1,i%3?'#1d2a39':'#2a3b4b');
    for(const a of [2,13])for(const b of [2,13])px(a,b,1,1,'#96887b');
  }
  if(cache){px(2,5,12,6,'#344958');px(3,5,10,1,c);px(3,10,10,1,c);px(7,7,2,2,c);}
  else if(relay===0){for(const p of [[7,3,2,1],[7,12,2,1],[3,7,1,2],[12,7,1,2],[6,5,4,6],[5,6,6,4]])px(...p,c);}
  else if(relay===1){for(let j=0;j<9;j++){px(4+j,4+j,1,1,c);px(12-j,4+j,1,1,c);}px(7,3,1,10,c);px(3,7,10,1,c);}
  else if(relay===2){for(const p of [[7,3,2,10],[5,5,2,2],[3,4,2,2],[9,7,2,2],[11,6,2,2],[4,9,3,2]])px(...p,c);}
  else{for(const p of [[3,4,10,1],[3,11,10,1],[3,5,1,6],[12,5,1,6],[5,7,2,2],[8,6,1,4],[10,7,1,2]])px(...p,c);}
  return true;
}
