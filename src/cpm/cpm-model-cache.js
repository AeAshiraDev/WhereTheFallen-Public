// Page-local CPU cache. Never keeps a WebGL texture or iframe alive.
const INPUT_LIMIT=16*1024*1024, CACHE_LIMIT=32*1024*1024, ENTRY_LIMIT=12*1024*1024, MAX_MODELS=5;
const recent=new Map();
function trim(){
  let size=0;
  for(const record of recent.values())size+=record.bytes.byteLength+record.entryBytes;
  while(recent.size>MAX_MODELS||size>CACHE_LIMIT){
    const [oldest,record]=recent.entries().next().value;
    size-=record.bytes.byteLength+record.entryBytes;
    recent.delete(oldest);
  }
}
function equal(a,b) {
  return a.length===b.length&&a.every((value,index)=>value===b[index]);
}
function unpackInWorker(file,limit,signal){
  if(typeof Worker!=='function'||signal?.aborted)return Promise.resolve(null);
  return new Promise(resolve=>{
    let worker;
    try{worker=new Worker(new URL('./cpm-unpack-worker.js?v=1',import.meta.url));}catch{return resolve(null);}
    const done=(value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);worker.terminate();resolve(value);};
    const abort=()=>done(null),timer=setTimeout(abort,10000);
    signal?.addEventListener('abort',abort,{once:true});
    worker.onmessage=e=>done(e.data);
    worker.onerror=abort;
    try{worker.postMessage({file,limit});}catch{abort();}
  });
}
export async function prepareCpmFile(file,active=()=>true,{background=false,signal}={}){
  if(file.size>INPUT_LIMIT)return null;
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(!active())return null;
  const ext=file.name.toLowerCase().split('.').at(-1);
  for(const record of recent.keys()){
    if(ext!==record.ext||!equal(record.bytes,bytes))continue;
    recent.delete(record);recent.set(record,record);return record;
  }
  const record={
    bytes,ext,entries:null,entryBytes:0,entryLimit:ENTRY_LIMIT,
    save(entries,entryBytes){
      if(!recent.has(record)||entryBytes>ENTRY_LIMIT)return;
      // Copy into this realm so entries cannot retain a disposed viewer iframe.
      record.entries=Array.from(entries,pair=>[String(pair[0]),new Uint8Array(pair[1])]);
      record.entryBytes=entryBytes;trim();
    },
  };
  recent.set(record,record);trim();
  if(background&&ext==='cpmproject'){
    const result=await unpackInWorker(file,ENTRY_LIMIT,signal);
    if(!active())return null;
    if(result&&!record.entries){record.entries=result.entries;record.entryBytes=result.size;trim();}
  }
  return record;
}

// At most one recently used live renderer is available for rapid A/B comparisons.
// It must stop rendering before parking and loses all resources after the lease.
export function createModelParking({ttl=15000,now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}={}){
  let current=null;
  function clear(){
    const entry=current;
    current=null;
    if(!entry)return;
    cancel(entry.timer);
    entry.renderer.dispose();
  }
  return {
    clear,
    take(source,name){
      if(current&&now()>=current.expires)clear();
      if(!current||!source||current.source!==source||current.name!==name)return null;
      const {renderer,timer}=current;
      current=null;cancel(timer);
      if(renderer.setParked(false)!==true){renderer.dispose();return null;}
      return renderer;
    },
    put(renderer){
      if(!renderer?.source||renderer.setParked?.(true)!==true)return false;
      clear();
      const entry={renderer,source:renderer.source,name:renderer.fileName,expires:now()+ttl};
      current=entry;
      entry.timer=schedule(()=>{if(current===entry)clear();},ttl);
      return true;
    },
  };
}
