import {MOB_ART} from './mob-rig.js?v=studiocatalog1';

// Browser-local art preference, independent from world saves and CPM.
const DB='wildgrid-mob-art',KEY='prism-mote',SIGNAL='wildgrid-mob-art-revision';
export const MODEL_LIMIT=4*1024*1024;
let open;
function database(){
 if(!open)open=new Promise((resolve,reject)=>{
   let request;
   try{request=indexedDB.open(DB,1);}catch(e){reject(e);return;}
   request.onupgradeneeded=()=>request.result.createObjectStore('models');
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>resolve(request.result);
 }).catch(e=>{open=null;throw e;});
 return open;
}
async function access(mode,operation){
 const db=await database();
 return new Promise((resolve,reject)=>{
   const tx=db.transaction('models',mode),result=operation(tx.objectStore('models'));
   tx.oncomplete=()=>resolve(result.result??null);
   tx.onabort=()=>reject(tx.error??Error('Local model storage was interrupted.'));
   tx.onerror=()=>reject(tx.error??Error('Could not access local model storage.'));
 });
}
const checked=key=>{if(!Object.hasOwn(MOB_ART,key))throw Error('Unknown mob species.');return key;};
export const readMobModel=(key=KEY)=>access('readonly',s=>s.get(checked(key)));
export const announceMobModel=()=>{
 try{localStorage.setItem(SIGNAL,Date.now()+'-'+Math.random());}catch{}
 window.dispatchEvent(new Event(SIGNAL));
};
export async function installMobModel(text,name,key=KEY){
 if(typeof text!=='string'||new Blob([text]).size>MODEL_LIMIT)throw Error('Use a .bbmodel up to 4 MB.');
 const record={text,name:String(name).slice(0,90),revision:Date.now()+'-'+Math.random()};
 await access('readwrite',s=>s.put(record,checked(key)));announceMobModel();return record;
}
export async function resetMobModel(key=KEY){await access('readwrite',s=>s.delete(checked(key)));announceMobModel();}
export function watchMobModel(listener,{onFocus=true}={}){
 const onStorage=e=>{if(e.key===SIGNAL||e.key===null)listener();};
 window.addEventListener('storage',onStorage);
 window.addEventListener(SIGNAL,listener);
 if(onFocus)window.addEventListener('focus',listener);
 return ()=>{window.removeEventListener('storage',onStorage);window.removeEventListener(SIGNAL,listener);window.removeEventListener('focus',listener);};
}