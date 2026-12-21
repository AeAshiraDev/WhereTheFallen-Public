import {WORLD_LIST_KEY,readSlots,newSlot,removeSlot,slotKey,validSlot} from '../world/world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {worldCardKeys} from '../world/world-card.js?v=2';
import {WORLD_SAVE_FIELDS,BACKUP_LIMIT,validateBackup,makeSingleWorldBackup} from '../world/world-backup.js?v=overworld1024-flat200-mountainranges2-skyposes1-frontier1';
import {MOB_SAVE_KEYS} from '../mobs/mob-save.js?v=overworld1024-skyposes1';
import {exportMobWorlds,replaceMobWorlds} from '../mobs/mob-chunks.js?v=worldeditor1-skyposes1';
import {WORLD_FLOOR,WORLD_CEILING,highlandsKey} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';

const backupMobKeys=w=>w.id?[slotKey(w.id,MOB_SAVE_KEYS[w.mode])]:[MOB_SAVE_KEYS[w.mode],highlandsKey(MOB_SAVE_KEYS[w.mode])];
export const worldBackupFilename=world=>(world.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,48)||'world')+'-backup.json';
export async function worldExportBlob(world,settle,validators){
    await settle();
    const archives=new Map();
    for(const key of backupMobKeys(world)){
      const records=(await exportMobWorlds(key)).get(key);if(records?.length)archives.set(key,records);
    }
    const text=makeSingleWorldBackup(localStorage,world,archives),blob=new Blob([text],{type:'application/json'});
    if(blob.size>BACKUP_LIMIT)throw Error('Save is too large to export in this version.');
    validateBackup(text,validators);
    return blob;
}
export function downloadWorldExport(blob,filename){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}

export function bindWorldEditor({blocked,busy:setBusy,settle,refresh,remove,validators}){
  const el=id=>document.getElementById(id),dialog=el('world-editor'),name=el('world-editor-name'),seed=el('world-editor-seed');
  const output=el('world-editor-status'),size=el('world-editor-size'),meta=el('world-editor-meta'),legacy=el('world-editor-legacy');
  const rename=el('world-editor-rename'),copy=el('world-editor-copy'),recreate=el('world-editor-recreate'),clear=el('world-editor-reset-icon'),copySeed=el('world-editor-copy-seed');
  const translate=key=>window.wildgridLocale?.translate(key)??key;
  const say=key=>{output.textContent=key;};
  const allowed=['creative','survival'];
  const applies=(field,mode)=>field.startsWith(mode)||field.startsWith('highlands_'+mode);
  const stored=(world)=>world.id?Object.entries(WORLD_SAVE_FIELDS).filter(([field])=>field.startsWith(world.mode)&&!field.endsWith('Profile')).map(([,key])=>slotKey(world.id,key)):Object.entries(WORLD_SAVE_FIELDS).filter(([field])=>applies(field,world.mode)).map(([,key])=>key);
  const mobKeys=backupMobKeys;
  let active=null, busy=false, token=0;
  function refreshText(world){
    name.value=world.name;name.readOnly=!world.id;seed.value=world.seed??'—';copySeed.disabled=!world.seed;
    meta.textContent=translate(world.mode==='creative'?'Creative':'Survival')+' · Y '+WORLD_FLOOR+'–'+WORLD_CEILING+' · '+translate('Terrain generates as you explore');
    legacy.hidden=!!world.id;for(const button of [rename,copy,recreate])button.disabled=!world.id;
    clear.disabled=!localStorage.getItem(worldCardKeys(world.id,world.mode)[1]);
  }
  function localeNotice(text){return translate(text);}
  async function updateSize(world,stamp){
    const enc=new TextEncoder();
    const bytesFor=keys=>keys.reduce((n,k)=>n+enc.encode(localStorage.getItem(k)??'').byteLength,0);
    let bytes=bytesFor([...stored(world),...worldCardKeys(world.id,world.mode)]);
    try{
      await settle();
      const chunks=await Promise.all(mobKeys(world).map(key=>exportMobWorlds(key)));
      for(const map of chunks)for(const data of map.values())bytes+=enc.encode(JSON.stringify(data)).byteLength;
    }catch{}
    if(stamp===token&&dialog.open){
      const n=new Intl.NumberFormat(document.documentElement.lang||'en',{maximumFractionDigits:1});
      size.textContent=localeNotice('Saved data (approx.)')+': '+(bytes<1024?n.format(bytes)+' B':bytes<1048576?n.format(bytes/1024)+' KB':n.format(bytes/1048576)+' MB');
    }
  }
  document.addEventListener('wildgrid:edit-world',e=>{
    const row=e.detail;if(busy||blocked()||dialog.open||!allowed.includes(row?.mode))return;
    try{
      active=row.id?readSlots(localStorage).find(w=>w.id===row.id&&w.mode===row.mode):{id:'',mode:row.mode,name:row.name};
      if(!active)return;
      say('');size.textContent='';refreshText(active);dialog.showModal();void updateSize(active,++token);
    }catch{}
  });
  document.addEventListener('wildgrid:language',()=>{if(active&&dialog.open)void updateSize(active,++token);});
  el('world-editor-close').addEventListener('click',()=>{if(!busy)dialog.close();});
  dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  copySeed.addEventListener('click',async()=>{
    if(!active?.seed)return;
    try{await navigator.clipboard.writeText(active.seed);say('Seed copied.');}
    catch{seed.focus();seed.select();}
  });
  el('world-editor-name-form').addEventListener('submit',e=>{
    e.preventDefault();if(!active?.id||busy||blocked())return;
    const next=name.value.trim();
    if(!next){say('Enter a world name.');return;}
    try{
      const slots=readSlots(localStorage),i=slots.findIndex(w=>w.id===active.id&&w.mode===active.mode);
      if(i<0)throw Error('World not found.');
      const updated={...slots[i],name:next};
      if(!validSlot(updated))throw Error('Enter a world name.');
      slots[i]=updated;localStorage.setItem(WORLD_LIST_KEY,JSON.stringify(slots));active=updated;
      refresh();refreshText(active);say('World renamed.');
    }catch(e){say(e.message??'Could not rename this world.');}
  });
  async function run(action){
    if(!active||busy||blocked())return;
    const world=active;
    busy=true;setBusy(true);dialog.setAttribute('aria-busy','true');
    for(const button of dialog.querySelectorAll('button'))button.disabled=true;
    try{await action(world);}
    catch(e){say(e.message??'Could not update this world.');}
    finally{
      busy=false;setBusy(false);dialog.removeAttribute('aria-busy');
      for(const button of dialog.querySelectorAll('button'))button.disabled=false;
      if(dialog.open){refreshText(active);void updateSize(active,++token);}
    }
  }
  const extraName=(world,suffix)=>world.name.slice(0,48-suffix.length)+suffix;
  copy.addEventListener('click',()=>void run(async world=>{
    if(!world.id)return;
    await settle();
    const sourceMob=mobKeys(world)[0],rows=(await exportMobWorlds(sourceMob)).get(sourceMob);
    const values=stored(world).map(key=>[key.slice(slotKey(world.id,'').length),localStorage.getItem(key)]);
    const oldCard=worldCardKeys(world.id,world.mode);
    for(const key of oldCard.slice(0,2))values.push([key.slice(slotKey(world.id,'').length),localStorage.getItem(key)]);
    const created=newSlot(localStorage,world.mode,extraName(world,localeNotice(' (Copy)')),world.seed,globalThis.crypto,world.generation);
    const targetMob=mobKeys(created)[0];let wroteMobs=false;
    try{
      for(const [key,value] of values)if(value!==null)localStorage.setItem(slotKey(created.id,key),value);
      if(rows){await replaceMobWorlds([[targetMob,rows]]);wroteMobs=true;}
    }catch(e){
      if(wroteMobs)try{await replaceMobWorlds([[targetMob,null]]);}catch{}
      removeSlot(localStorage,created.id);throw e;
    }
    refresh();dialog.close();document.dispatchEvent(new CustomEvent('wildgrid:select-world',{detail:created}));
  }));
  recreate.addEventListener('click',()=>void run(world=>{
    if(!world.id)return;
    const created=newSlot(localStorage,world.mode,extraName(world,localeNotice(' (New)')),world.seed,globalThis.crypto,world.generation);
    refresh();dialog.close();document.dispatchEvent(new CustomEvent('wildgrid:select-world',{detail:created}));
  }));
  clear.addEventListener('click',()=>{
    if(!active||busy)return;
    try{
      localStorage.removeItem(worldCardKeys(active.id,active.mode)[1]);clear.disabled=true;refresh();say('Preview reset. A new image will be saved when you leave the world.');
      void updateSize(active,++token);
    }catch(e){say(e.message??'Could not reset this preview.');}
  });
  el('world-editor-export').addEventListener('click',()=>void run(async world=>{
    downloadWorldExport(await worldExportBlob(world,settle,validators),worldBackupFilename(world));
    say('World exported.');
  }));
  el('world-editor-delete').addEventListener('click',()=>{
    if(!active||busy||blocked())return;
    const world=active;dialog.close();remove(world);
  });
}
