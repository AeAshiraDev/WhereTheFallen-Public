import {validColonyActor,validStockpiles} from './npc-colony.js?v=batchscope1-logging5';
import {validGroundZones} from './ground-stock.js?v=1';
import {validCompanionName} from './npc-name.js?v=1';
import {validNpcLamp} from './npc-lamp.js?v=1';
import {skinReference,SKIN_BYTE_LIMIT} from '../player/player-skins.js?v=collection2';
export const NPC_SAVE_KEYS=Object.freeze({creative:'wildgrid-creative-companions-v1',survival:'wildgrid-survival-companions-v1'});
const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const token=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v);
const modelName=n=>typeof n==='string'&&n.length<=255&&/^[^\\/\x00-\x1f]+\.(cpmproject|cpmmodel|bbmodel)$/i.test(n);
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function validNpcRoster(value){
  if(!object(value)||value.version!==1||!validStockpiles(value.stock)||!validGroundZones(value.zones)||!Array.isArray(value.helpers)||value.helpers.length>4)return false;
  const ids=new Set();
  if(value.tracked!==undefined&&value.tracked!==null&&!value.helpers.some(h=>h?.id===value.tracked))return false;
  return value.helpers.every(o=>{
    if(!object(o)||!Number.isSafeInteger(o.id)||o.id<1||o.id>1e8||ids.has(o.id)||typeof o.wait!=='boolean'||!finite(o.yaw,-Math.PI,Math.PI)||
      !finite(o.x,-1e6,1e6)||!finite(o.z,-1e6,1e6)||!finite(o.y,-4096,4096)||
      !validColonyActor(o.colony)||!(o.hp===undefined||finite(o.hp,1,20))||!(o.name===undefined||validCompanionName(o.name))||!(o.watch===undefined||typeof o.watch==='boolean')||!(o.lamp===undefined||validNpcLamp(o.lamp))||!(o.skin===null||Boolean(skinReference(o.skin)))||!(o.look===null||token(o.look)))return false;
    ids.add(o.id);return true;
  });
}
export function packNpcRoster(actors,stand,tracked=null,stock=[],zones=[]){
  const helpers=actors.filter(m=>m.role==='helper').slice(0,4).map(m=>{
    const p=!m.restorePending&&stand(m)?m:m.lastSafe??m;
    return {id:m.id,...(m.colony?{colony:m.colony}:{}),x:p.x,y:p.y,z:p.z,wait:!!m.wait,hp:m.hp??20,name:validCompanionName(m.name)?m.name:null,watch:m.watch!==false,lamp:m.lampMode??'auto',yaw:Math.atan2(Math.sin(m.yaw),Math.cos(m.yaw)),
      skin:skinReference(m.savedSkin)??null,look:token(m.savedLook)?m.savedLook:null};
  });
  return {version:1,helpers,stock,...(zones.length?{zones}:{}),tracked:helpers.some(h=>h.id===tracked)?tracked:null};
}
const namespace=new URL('../../',import.meta.url).pathname;
let dbPromise,queued=Promise.resolve();
function database(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
    const q=globalThis.indexedDB.open('wildgrid-companion-looks',1);
    q.onupgradeneeded=()=>q.result.createObjectStore('looks');
    q.onsuccess=()=>{const db=q.result;db.onversionchange=()=>{db.close();dbPromise=null;};resolve(db);};
    q.onerror=q.onblocked=()=>reject(q.error??new Error('Companion looks storage is busy'));
  }).catch(error=>{dbPromise=null;throw error;});
  return dbPromise;
}
function transaction(mode,perform){
  const run=queued.then(async()=>{
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('looks',mode),request=perform(tx.objectStore('looks'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onerror=tx.onabort=()=>reject(tx.error??new Error('Companion appearance save failed'));
    });
  });
  queued=run.catch(()=>{});return run;
}
const key=(scope,id)=>[namespace,scope,id];
const modelOK=(name,blob)=>modelName(name)&&blob instanceof Blob&&blob.size>0&&blob.size<=((/\.bbmodel$/i.test(name)?4:32)*1024*1024);
const skinOK=skin=>!!skinReference(skin?.ref)&&skin.blob instanceof Blob&&skin.blob.size>0&&skin.blob.size<=SKIN_BYTE_LIMIT&&
  (skin.blob.type==='image/png'||skin.blob.type==='');
export function saveNpcLook(scope,id,revision,file,skin){
  const model=modelOK(file?.name,file)?{name:file.name,blob:file}:null;
  const png=skinOK(skin)?{ref:skin.ref,name:typeof skin.name==='string'?skin.name.slice(0,255):null,blob:skin.blob}:null;
  if(!token(revision)||file&&!model||skin?.blob&&!png||!model&&!png)return Promise.reject(new Error('Invalid companion appearance'));
  return transaction('readwrite',s=>{
    const k=key(scope,id),get=s.get(k);
    get.onsuccess=()=>{
      const previous=Array.isArray(get.result)?get.result.filter(v=>v?.revision!==revision).slice(0,1):[];
      s.put([{revision,model,png},...previous],k);
    };
    return get;
  });
}
export function loadNpcLook(scope,id,revision){
  if(!token(revision))return Promise.resolve(null);
  return transaction('readonly',s=>s.get(key(scope,id))).then(values=>{
    const v=Array.isArray(values)?values.find(v=>v?.revision===revision):null;
    if(!v)return null;
    return {file:modelOK(v.model?.name,v.model?.blob)?new File([v.model.blob],v.model.name):null,skin:skinOK(v.png)?v.png:null};
  });
}
export const clearNpcLook=(scope,id)=>transaction('readwrite',s=>s.delete(key(scope,id)));
export const clearNpcLookScope=scope=>transaction('readwrite',s=>s.delete(IDBKeyRange.bound(key(scope,0),key(scope,1e8))));
