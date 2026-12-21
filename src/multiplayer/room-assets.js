export const ROOM_ASSET_LIMIT=8*1024*1024;
const CHUNK=16*1024, wait=ms=>new Promise(r=>setTimeout(r,ms));
const modelKey=/^@upload:[a-f0-9]{24}:(cpmproject|cpmmodel)$/;
const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const title=(name,format)=>typeof name==='string'&&name.length<=120&&!/[\x00-\x1f\x7f/\\]/.test(name)&&name.toLowerCase().endsWith('.'+format)?name:'Shared CPM.'+format;
const open=p=>p?.assets?.readyState==='open';
function json(p,msg){if(!open(p))return false;try{p.assets.send(JSON.stringify(msg));return true;}catch{return false;}}

export function createRoomAssets({host,info,peers,onCatalog}){
 const files=new Map(),requests=new Map();let listed=[];
 const peer=()=>peers.get(info.host);
 function publish(){
   listed=[...files.values()].map(({file,...m})=>m);
   for(const p of peers.values())json(p,{t:'catalog',models:listed});
   onCatalog(listed);
 }
 function store(owner,name,file,format){
   for(const [key,m] of files)if(m.owner===owner.id)files.delete(key);
   const model='@upload:'+nonce()+':'+format;
   files.set(model,{model,owner:owner.id,player:owner.name,name:title(name,format),file});
   publish();return model;
 }
 function request(p,token,signal){
   return new Promise((resolve,reject)=>{
     const settle=(ok,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);requests.delete(token);ok?resolve(value):reject(value instanceof Error?value:Error(value||'Model transfer failed.'));};
     const abort=()=>settle(false,Error('Model transfer cancelled.'));
     const timer=setTimeout(()=>settle(false,Error('Model transfer timed out.')),28000);
     requests.set(token,{p,settle});if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
   });
 }
 function sendFile(p,meta,file){
   const job=(p.assetQueue??Promise.resolve()).catch(()=>{}).then(async()=>{
     if(!json(p,meta))throw Error('Model channel is not connected.');
     let at=0,deadline=performance.now()+25000;
     while(at<file.size){
       if(!open(p)||performance.now()>deadline)throw Error('Model transfer interrupted.');
       if(p.assets.bufferedAmount>196608){await wait(35);continue;}
       const bytes=await file.slice(at,at+CHUNK).arrayBuffer();
       p.assets.send(bytes);at+=bytes.byteLength;
     }
   });p.assetQueue=job;return job;
 }
 function receive(p,event){
   const v=event.data;
   if(v instanceof ArrayBuffer){
     const r=p.assetIncoming;if(!r||!v.byteLength||v.byteLength>CHUNK||r.bytes+v.byteLength>r.size){p.assetIncoming=null;return;}
     r.bytes+=v.byteLength;r.parts.push(v);
     if(r.bytes===r.size){
       p.assetIncoming=null;
       const file=new File(r.parts,r.name,{type:'application/octet-stream'});
       if(host){
         if(performance.now()-(p.assetUploadAt??-Infinity)<5000){json(p,{t:'error',token:r.token});return;}
         p.assetUploadAt=performance.now();
         const model=store(p,r.name,file,r.format);json(p,{t:'stored',token:r.token,model});
       }else requests.get(r.token)?.settle(true,file);
     }
     return;
   }
   if(typeof v!=='string'||v.length>4096)return;
   let m;try{m=JSON.parse(v);}catch{return;}
   if(!m||typeof m.t!=='string')return;
   if(!host&&m.t==='catalog'&&Array.isArray(m.models)&&m.models.length<=4){
      listed=m.models.filter(x=>x&&modelKey.test(x.model)&&/^[a-f0-9]{12}$/.test(x.owner)&&typeof x.name==='string'&&x.name.length<=120&&typeof x.player==='string'&&x.player.length<=48)
        .map(({model,owner,name,player})=>({model,owner,name,player}));
      onCatalog(listed);return;
   }
   if(!/^[a-f0-9]{24}$/.test(m.token??''))return;
   if(m.t===(host?'upload':'download')){
     if(!host&&!requests.has(m.token))return;
     if(p.assetIncoming&&p.assetIncoming.until>performance.now()){
       json(p,{t:'error',token:m.token});return;
     }
     const format=m.format;
     if(!['cpmproject','cpmmodel'].includes(format)||!Number.isSafeInteger(m.size)||m.size<1||m.size>ROOM_ASSET_LIMIT){json(p,{t:'error',token:m.token});return;}
     p.assetIncoming={token:m.token,bytes:0,parts:[],name:title(m.name,format),format,size:m.size,until:performance.now()+29000};return;
   }
   if(host&&m.t==='want'){
     const asset=files.get(m.model);
     if(!asset){json(p,{t:'error',token:m.token});return;}
     if((p.assetDownloads??0)>=2){json(p,{t:'error',token:m.token});return;}
     p.assetDownloads=(p.assetDownloads??0)+1;
     void sendFile(p,{t:'download',token:m.token,format:asset.model.split(':').at(-1),name:asset.name,size:asset.file.size},asset.file)
       .catch(()=>json(p,{t:'error',token:m.token})).finally(()=>p.assetDownloads--);return;
   }
   if(host&&m.t==='clear'){if(files.get(m.model)?.owner===p.id){files.delete(m.model);publish();}return;}
   if(!host&&m.t==='stored'&&modelKey.test(m.model))requests.get(m.token)?.settle(true,m.model);
   else if(!host&&m.t==='error')requests.get(m.token)?.settle(false,'Shared CPM file is unavailable.');
 }
 async function connected(signal){
   const end=performance.now()+7500;
   while(!open(peer())&&performance.now()<end&&!signal?.aborted)await wait(40);
   if(!open(peer())||signal?.aborted)throw Error('Model channel is not connected.');
   return peer();
 }
 return {
   install(p,ch){p.assets=ch;ch.binaryType='arraybuffer';ch.onmessage=e=>receive(p,e);ch.onopen=()=>{if(host)json(p,{t:'catalog',models:listed});};ch.onclose=()=>{for(const r of requests.values())if(r.p===p)r.settle(false,'Model channel closed.');p.assetIncoming=null;};},
   list:()=>listed.slice(),
   drop(id){for(const [key,m] of files)if(m.owner===id)files.delete(key);if(host)publish();},
   close(){for(const r of requests.values())r.settle(false,'Room closed.');listed=[];files.clear();},
   discard(model){if(host){if(files.get(model)?.owner===info.member){files.delete(model);publish();}}else json(peer(),{t:'clear',token:nonce(),model});},
   async upload(file,format,signal){
     if(signal?.aborted)throw Error('Model transfer cancelled.');
     if(host)return store({id:info.member,name:info.name},file.name,file,format);
     const p=await connected(signal),token=nonce(),result=request(p,token,signal);
     void sendFile(p,{t:'upload',token,format,name:title(file.name,format),size:file.size},file)
       .catch(e=>requests.get(token)?.settle(false,e));
     return result;
   },
   async fetch(model,signal){
     if(!modelKey.test(model))throw Error('Invalid model.');
     if(host){const m=files.get(model);if(m)return m.file;throw Error('Model unavailable.');}
     const p=await connected(signal),token=nonce(),result=request(p,token,signal);
     if(!json(p,{t:'want',token,model}))requests.get(token)?.settle(false,'Model channel closed.');
     return result;
   }
 };
}
