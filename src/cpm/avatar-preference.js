import {skinReference,MINECRAFT_USERNAME,SKIN_BYTE_LIMIT} from '../player/player-skins.js?v=collection2';
// Keep one personal avatar per game installation in this browser. No network writes.
export const SAVED_AVATAR_LIMIT=32*1024*1024;
const store='appearance', key=new URL('../../',import.meta.url).pathname;
let opening, pending=Promise.resolve();
const validName=name=>typeof name==='string'&&name.length<=255&&/\.(cpmproject|cpmmodel)$/i.test(name)&&!/[\\/\u0000-\u001f]/.test(name)&&!name.startsWith('.');
function database(){
  if(opening)return opening;
  opening=new Promise((resolve,reject)=>{
    const req=globalThis.indexedDB.open('wildgrid-personal-avatar',1);
    req.onupgradeneeded=()=>req.result.createObjectStore(store);
    req.onsuccess=()=>{
      const db=req.result;
      db.onversionchange=()=>{db.close();opening=null;};
      resolve(db);
    };
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error('Avatar preference storage is busy'));
  }).catch(error=>{opening=null;throw error;});
  return opening;
}
async function transaction(mode,operation){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(store,mode);
    const request=operation(tx.objectStore(store));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
    tx.onerror=()=>reject(tx.error);
  });
}
function queue(operation){
  const result=pending.then(operation);
  pending=result.catch(()=>{});
  return result;
}
export const rememberLibraryAvatar=name=>validName(name)?queue(()=>transaction('readwrite',s=>s.put({kind:'library',name},key))):Promise.reject(new Error('Invalid library model name'));
export const rememberLocalAvatar=file=>file instanceof File&&validName(file.name)&&file.size>0&&file.size<=SAVED_AVATAR_LIMIT
  ?queue(()=>transaction('readwrite',s=>s.put({kind:'file',name:file.name,blob:file},key))):Promise.reject(new Error('Local model cannot be remembered'));
const validSkin=v=>skinReference(v?.ref)&&(
  (!v.ref.startsWith('mc:')&&!v.ref.startsWith('local:'))||(v.blob instanceof Blob&&v.blob.type==='image/png'&&v.blob.size>0&&v.blob.size<=SKIN_BYTE_LIMIT&&typeof v.name==='string'&&(v.ref.startsWith('local:')?v.name.length>0&&v.name.length<=120:MINECRAFT_USERNAME.test(v.name))));
export const rememberSkinAvatar=value=>validSkin(value)?queue(()=>transaction('readwrite',s=>s.put({kind:'skin',ref:value.ref,name:value.name,blob:value.blob},key))):Promise.reject(new Error('Skin cannot be remembered'));
const validVanilla=(name,blob)=>typeof name==='string'&&name.length<=255&&/^[^\\/\x00-\x1f]+\.bbmodel$/i.test(name)&&blob instanceof Blob&&blob.size>0&&blob.size<=4*1024*1024;
export const rememberVanillaAvatar=(file,skin)=>validVanilla(file?.name,file)?queue(()=>transaction('readwrite',s=>s.put({kind:'vanilla',name:file.name,blob:file,skin:validSkin(skin)?skin:null},key))):Promise.reject(new Error('Vanilla model cannot be remembered'));
export const forgetAvatar=()=>queue(()=>transaction('readwrite',s=>s.delete(key)));
export async function readSavedAvatar(){
  const value=await queue(()=>transaction('readonly',s=>s.get(key)));
  if(value?.kind==='vanilla')return validVanilla(value.name,value.blob)?{kind:'vanilla',file:new File([value.blob],value.name),skin:validSkin(value.skin)?value.skin:null}:null;
  if(value?.kind==='skin')return validSkin(value)?value:null;
  if(!validName(value?.name))return null;
  if(value.kind==='library')return {kind:'library',name:value.name};
  if(value.kind==='file'&&value.blob instanceof Blob&&value.blob.size>0&&value.blob.size<=SAVED_AVATAR_LIMIT)
    return {kind:'file',file:new File([value.blob],value.name,{type:'application/octet-stream'})};
  return null;
}
