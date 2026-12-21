import {validWildMob,wildMobRecord} from './mob-save.js?v=overworld1024-skyposes1';
const TABLE='records',META='worlds',INDEX='chunk';
const chunk=n=>Math.floor(n/16);
const groupRE=/^-?\d{1,6}:-?\d{1,6}$/;
const nameRE=/^[A-Za-z0-9:._-]{1,80}$/;
const coord=n=>Number.isFinite(n)&&Math.abs(n)<=1e6;
export const groupClaim=group=>{
  const [x,z]=group.split(':').map(n=>(Number(n)+.5)*14);
  return {id:'g:'+group,group,x,z};
};
export function validChunkMob(row){
  if(!row||typeof row.id!=='string'||!nameRE.test(row.id))return false;
  if(row.id.startsWith('g:')){
    if(typeof row.group!=='string'||!groupRE.test(row.group))return false;
    const g=groupClaim(row.group);
    return row.id===g.id&&row.x===g.x&&row.z===g.z&&coord(g.x)&&coord(g.z);
  }
  return validWildMob(row)&&(!Object.hasOwn(row,'name')||typeof row.name==='string'&&row.name.length<=48)&&
    (!Object.hasOwn(row,'tamed')||typeof row.tamed==='boolean')&&
    (!Object.hasOwn(row,'hp')||Number.isFinite(row.hp)&&row.hp>0&&row.hp<=100000);
}
const stablePose=m=>({...wildMobRecord(m),id:m.id,...(m.name?{name:m.name}:{}),...(m.tamed?{tamed:true}:{}),...(m.hp==null?{}:{hp:m.hp})});
export const migrateLegacyWildlife=rows=>{
  const all=new Map();
  for(const [i,m] of rows.entries()){
    const row={...m,id:m.group==='prism-test'?'prism-test':'legacy:'+i};
    if(!validChunkMob(row))continue;
    all.set(row.id,row);
    if(groupRE.test(m.group)){const g=groupClaim(m.group);if(validChunkMob(g))all.set(g.id,g);}
  }
  return [...all.values()];
};
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const done=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error??Error('Mob save transaction failed'));});
let database;
async function open(){
  if(!database){
    database=new Promise((ok,no)=>{
      const r=indexedDB.open('wildgrid-mob-chunks',1);
      r.onupgradeneeded=()=>{
        const data=r.result.createObjectStore(TABLE,{keyPath:['world','id']});
        data.createIndex(INDEX,['world','cx','cz']);
        r.result.createObjectStore(META);
      };
      r.onblocked=()=>no(Error('Mob storage is blocked'));
      r.onerror=()=>no(r.error);
      r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();database=null;};ok(db);};
    }).catch(e=>{database=null;throw e;});
  }
  return database;
}
const pack=(world,row)=>({world,id:row.id,cx:chunk(row.x),cz:chunk(row.z),row});
const worldRange=world=>IDBKeyRange.bound([world],[world,[]],false,true);
export async function exportMobWorlds(world=null){
  const db=await open(),tx=db.transaction(TABLE),all=await request(tx.objectStore(TABLE).getAll(world===null?undefined:worldRange(world)));
  const result=new Map();
  for(const entry of all)if(validChunkMob(entry.row)){
    if(!result.has(entry.world))result.set(entry.world,[]);
    result.get(entry.world).push(entry.row);
  }
  return result;
}
export async function replaceMobWorlds(worlds){
  const db=await open(),tx=db.transaction([TABLE,META],'readwrite'),complete=done(tx);
  const data=tx.objectStore(TABLE),meta=tx.objectStore(META);
  for(const [world,rows] of worlds){
    data.delete(worldRange(world));
    for(const row of rows??[])data.put(pack(world,row));
    // A deliberately empty imported/reset world must not reimport a stale legacy snapshot.
    if(rows!==null)meta.put(true,world);else meta.delete(world);
  }
  await complete;
}
export function makeMobChunkSession(world,legacy,storage,onError=()=>{}){
  const journalKey=world+':chunk-journal';
  const cache=new Map(),dirty=new Map();
  let ready=false,failed=false,where='',loadedBox=null,generation=0,writing=null,clearing=false,lastJournal=null;
  const writeJournal=()=>{
    if(!dirty.size){if(lastJournal!==null&&storage.getItem(journalKey)===lastJournal)storage.removeItem(journalKey);lastJournal=null;return;}
    lastJournal=JSON.stringify([...dirty]);storage.setItem(journalKey,lastJournal);
  };
  // On browser close only synchronous storage is guaranteed to finish. This
  // journal is just the pending changes, not a second copy of the world.
  const checkpoint=()=>{try{writeJournal();}catch{onError();}};
  const init=(async()=>{
    const db=await open(),tx=db.transaction([TABLE,META],'readwrite'),complete=done(tx);
    const data=tx.objectStore(TABLE),meta=tx.objectStore(META),r=meta.get(world);
    let staged=[],journal;
    try{
      journal=storage.getItem(journalKey);
      const raw=JSON.parse(journal);
      if(Array.isArray(raw))staged=raw.filter(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&nameRE.test(e[0])&&(e[1]===null||validChunkMob(e[1])&&e[1].id===e[0]));
    }catch{}
    r.onsuccess=()=>{
      if(!r.result){for(const row of migrateLegacyWildlife(legacy))data.put(pack(world,row));meta.put(true,world);}
      for(const [id,row] of staged){if(row)data.put(pack(world,row));else data.delete([world,id]);}
    };
    await complete;
    if(staged.length)try{if(storage.getItem(journalKey)===journal)storage.removeItem(journalKey);}catch{}
    ready=true;return db;
  })().catch(e=>{failed=true;onError();throw e;});
  init.catch(()=>{});
  async function flush(){
    if(writing)return writing;
    if(!ready||clearing||!dirty.size)return;
    const rows=[...dirty];
    writing=(async()=>{
      const db=await init,tx=db.transaction(TABLE,'readwrite'),complete=done(tx),data=tx.objectStore(TABLE);
      for(const [id,row] of rows){if(row)data.put(pack(world,row));else data.delete([world,id]);}
      await complete;
      for(const [id,row] of rows)if(dirty.get(id)===row)dirty.delete(id);
      if(!clearing&&lastJournal!==null&&storage.getItem(journalKey)===lastJournal)checkpoint();
    })().catch(()=>onError()).finally(()=>{writing=null;});
    return writing;
  }
  const inside=(row,boxes)=>!!boxes?.some(b=>chunk(row.x)>=b.x0&&chunk(row.x)<=b.x1&&chunk(row.z)>=b.z0&&chunk(row.z)<=b.z1);
  function stage(id,row,sleep=false){
    if(!id||row&&!validChunkMob(row))return;
    dirty.set(id,row);
    if(row&&sleep&&inside(row,loadedBox))cache.set(id,row);else cache.delete(id);
  }
  function seek(p,radius,others=[]){
    if(!ready||clearing)return;
    const r=Math.ceil((radius+14)/16)+1,centers=[p,...others].slice(0,4).map(q=>[chunk(q.x),chunk(q.z)]),key=r+':'+[...new Set(centers.map(c=>c.join(',')))].sort().join(';');
    if(key===where)return;
    where=key;
    const gen=++generation,boxes=centers.map(([x,z])=>({x0:x-r,x1:x+r,z0:z-r,z1:z+r}));
    void (async()=>{
      const db=await init,tx=db.transaction(TABLE),ix=tx.objectStore(TABLE).index(INDEX);
      const rows=[];
      for(const b of boxes)for(let cx=b.x0;cx<=b.x1;cx++)rows.push(request(ix.getAll(IDBKeyRange.bound([world,cx,b.z0],[world,cx,b.z1]))));
      const all=(await Promise.all(rows)).flat();
      if(gen!==generation)return;
      loadedBox=boxes;cache.clear();
      for(const {row} of all)if(validChunkMob(row))cache.set(row.id,row);
      for(const [id,row] of dirty){if(row&&inside(row,boxes))cache.set(id,row);else cache.delete(id);}
    })().catch(()=>{if(gen===generation)where='';onError();});
  }
  return {world,init,get failed(){return failed;},get ready(){return ready&&!clearing;},seek,checkpoint,flush,
    async settle(){if(writing)await writing;if(dirty.size)await flush();if(dirty.size)throw Error('Mob changes could not be saved');},
    rows:()=>cache.values(),
    take:id=>cache.delete(id),
    canSpawn(group){const claim=groupClaim(group);return inside(claim,loadedBox)&&!cache.has(claim.id)&&!dirty.get(claim.id);},
    claim(group){const g=groupClaim(group);stage(g.id,g,true);},
    park(m){stage(m.id,stablePose(m),true);},
    save(m){stage(m.id,stablePose(m));},
    remove:id=>stage(id,null),
    async clear(){
      clearing=true;generation++;where='';loadedBox=null;cache.clear();dirty.clear();
      try{storage.removeItem(journalKey);await init;if(writing)await writing;await replaceMobWorlds([[world,[]]]);}catch{onError();}
      finally{clearing=false;}
    },
  };
}
