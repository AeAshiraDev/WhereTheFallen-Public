export function createChunkPrime(enabled){
  const ready=new Map(),pending=new Set(),aheadReady=new Map(),aheadPending=new Set();
  let worker=null,failed=false,identity=null,cx=0,cz=0,radius=0,issued=0,installed=0,aheadIssued=0,aheadUsed=0;
  const inside=(x,z)=>Math.max(Math.abs(x-cx),Math.abs(z-cz))<=radius+1;
  function clear(){
    worker?.terminate();worker=null;ready.clear();pending.clear();aheadReady.clear();aheadPending.clear();identity=null;issued=installed=aheadIssued=aheadUsed=0;
  }
  function move(x,z,r,context,config){
    if(failed||!enabled||typeof Worker!=='function')return false;
    if(identity!==context){clear();identity=context;}
    cx=x;cz=z;radius=r;
    for(const cache of [ready,aheadReady])for(const [id,base] of cache)if(!inside(base.cx,base.cz))cache.delete(id);
    if(!worker)try{
      const instance=new Worker(new URL('./chunk-prime-worker.js?v=overworld1024-flat200-mountainranges2-frontier1',import.meta.url),{type:'module'});
      worker=instance;
      const fail=()=>{if(worker===instance){failed=true;clear();}};
      instance.onerror=fail;instance.onmessageerror=fail;
      instance.onmessage=({data})=>{
        if(worker!==instance)return;
        if(data.error||!data.base){fail();return;}
        const b=data.base;pending.delete(b.id);
        const ahead=aheadPending.delete(b.id);
        if(!inside(b.cx,b.cz))return;
        if(ahead){aheadReady.set(b.id,b);return;}
        ready.set(b.id,b);
        if(ready.size>22)ready.delete(ready.keys().next().value);
      };
      worker.postMessage({config:config()});
    }catch{failed=true;clear();return false;}
    return true;
  }
  function request(tiles,exists){
    if(!worker)return;
    const near=new Set(tiles.map(t=>t[2]));
    for(const id of ready.keys())if(exists(id)||!near.has(id))ready.delete(id);
    const batch=[];
    for(const [x,z] of tiles){
      if(pending.size+ready.size>=12||batch.length>=4)break;
      const id=x+','+z;
      if(ready.has(id)||pending.has(id)||aheadReady.has(id)||aheadPending.has(id)||exists(id))continue;
      batch.push([x,z]);pending.add(id);issued++;
    }
    if(batch.length)worker.postMessage({tiles:batch});
  }
  function requestAhead(tiles,exists){
    for(const cache of [ready,aheadReady])for(const id of cache.keys())if(exists(id))cache.delete(id);
    if(!worker||pending.size||ready.size||aheadPending.size||aheadReady.size>=6)return false;
    for(const [x,z] of tiles){
      const id=x+','+z;
      if(!inside(x,z)||aheadReady.has(id)||exists(id))continue;
      aheadPending.add(id);aheadIssued++;
      worker.postMessage({tiles:[[x,z]]});return true;
    }
    return false;
  }
  function take(id){
    const base=ready.get(id);
    if(base){ready.delete(id);installed++;return base;}
    const ahead=aheadReady.get(id);
    if(ahead){aheadReady.delete(id);installed++;aheadUsed++;}
    return ahead;
  }
  return {move,request,requestAhead,take,clear,stats:()=>({issued,installed,aheadIssued,aheadUsed})};
}
