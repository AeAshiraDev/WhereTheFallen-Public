import {CITY_TERRAIN} from './abandoned-city.js?v=1';
import {FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {CAVERN_MOUTHS} from './cave-mouth.js?v=1';
// Each created world is an independent save. The seed affects terrain, not save identity.
import {CAVERN_LAB} from './organic-gallery.js?v=1';
import {SKY_RUINS,SKY_RUINS_RARE} from './sky-ruins.js?v=overworld1024';
import {CONTINENTS} from './continents.js?v=mountainranges2-frontier1';
import {WIDE_REGIONS} from './wide-regions.js?v=1';
export const WORLD_LIST_KEY='wildgrid-created-worlds-v1';
export const MAX_WORLDS=32;
export function validSlot(w){
  return !!w && typeof w==='object' && !Array.isArray(w) &&
    typeof w.id==='string' && /^[0-9a-f]{24}$/.test(w.id) &&
    (w.mode==='creative'||w.mode==='survival') &&
    typeof w.name==='string' && w.name.trim().length>0 && w.name.length<=48 &&
    (w.generation===undefined||[CITY_TERRAIN,FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN,WIDE_REGIONS,CONTINENTS,SKY_RUINS,SKY_RUINS_RARE,CAVERN_LAB,CAVERN_MOUTHS,'cavern-lab-v3'].includes(w.generation)) &&
    typeof w.seed==='string' && w.seed.trim().length>0 && w.seed.length<=96;
}
export const slotKey=(id,key)=>'wildgrid-slot:'+id+':'+key;
export function readSlots(storage){
  const raw=storage.getItem(WORLD_LIST_KEY);
  if(raw===null)return [];
  const rows=JSON.parse(raw);
  if(!Array.isArray(rows)||rows.length>MAX_WORLDS||!rows.every(validSlot)||new Set(rows.map(w=>w.id)).size!==rows.length)throw Error('Invalid world list');
  return rows;
}
export function newSlot(storage,mode,name,seed,random=globalThis.crypto,generation=null){
  const worlds=readSlots(storage);
  if(worlds.length>=MAX_WORLDS)throw Error('This browser has reached the 32 world limit.');
  const token=n=>Array.from(random.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
  const w={id:token(12),mode,createdAt:Date.now(),name:String(name).trim()||(mode==='creative'?'Creative World':'Survival World'),seed:String(seed).trim()||token(8)};
  if([CITY_TERRAIN,FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN,WIDE_REGIONS,CONTINENTS,SKY_RUINS,SKY_RUINS_RARE,CAVERN_LAB,CAVERN_MOUTHS,'cavern-lab-v3'].includes(generation))w.generation=generation;
  if(!validSlot(w)||worlds.some(row=>row.id===w.id))throw Error('Could not create this world.');
  storage.setItem(WORLD_LIST_KEY,JSON.stringify([...worlds,w]));
  return w;
}
export function removeSlot(storage,id){
  const rows=readSlots(storage),world=rows.find(row=>row.id===id);
  if(!world)throw Error('World not found.');
  const prefix=slotKey(id,''),keys=[];
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(key?.startsWith(prefix))keys.push(key);
  }
  storage.setItem(WORLD_LIST_KEY,JSON.stringify(rows.filter(row=>row.id!==id)));
  for(const key of keys)storage.removeItem(key);
  return world;
}
export function seedHash(seed){
  if(seed==null)return 0;
  let n=0x811c9dc5;
  for(let i=0;i<seed.length;i++)n=Math.imul(n^seed.charCodeAt(i),0x01000193);
  return (n^(n>>>16))||1;
}
