import {SIGN_KEYS,validSignRows} from '../survival/sign-text.js?v=1';
import {validPortalRows} from './portals.js?v=portal1';
import {NPC_SAVE_KEYS,validNpcRoster} from '../mobs/npc-save.js?v=name1';
import {validRecovery} from "./vehicle-repair.js?v=1";
import {validCoreMarkPrefs} from './core-marks.js?v=overworld1024';
import {validRigSave} from './vehicle-layout.js?v=overworld1024';
import {validChunkMob} from '../mobs/mob-chunks.js?v=1-skyposes1';
import {MOB_SAVE_KEYS,validMobSave} from '../mobs/mob-save.js?v=overworld1024-skyposes1';
import {GRASS_GROWTH_KEY,validGrassGrowth} from './grass-growth.js?v=overworld1024';
import {validPins} from '../ui/world-map.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {SKILL_KEY,validSkills} from '../survival/skill-progress.js?v=driver1';
import {FORESTRY_KEY,validForestryState} from './forestry.js?v=cavemouths1-java1';
import {validFractureMark} from './fracture.js?v=4';
import {WORLD_CEILING, HEIGHT_FIELDS, HEIGHT_PROFILES, heightMigrationRows, shiftLegacyField, highlandsKey} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';

import { validDay, validClockMinute, CREATIVE_CLOCK_KEY } from '../survival/survival-day.js?v=halfdays1';
import {validFurnaces} from '../survival/survival-furnace.js?v=throw1-slots45';
import {validFarm} from '../survival/survival-farm.js?v=3-java1';
import {validChestPayload, validArmorPayload,validLockedSlots} from '../ui/survival-inventory.js?v=building1-slots45';
import {validHealth} from '../survival/survival-vitals.js?v=food1';
import {validItemStack} from '../survival/item-stack.js?v=kit1';
import {validWorldDrops} from '../survival/world-drops.js?v=death1';
import {FAVORITE_RECIPES_KEY,validFavoriteRecipes} from '../survival/recipe-favorites.js?v=1';
import {EXPEDITION_KEY,validExpedition} from './expedition.js?v=overworld1024';
import {WORLD_LIST_KEY,MAX_WORLDS,readSlots,slotKey,validSlot} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {validLavaFlowRow} from './chunk-world.js?v=overworld1024-flat200-medieval-sites1-art2-frontier1-bakesky1-craft-range2-lava2-fluid-wash1-natural-lava3-fall2-save1';
export const BACKUP_LIMIT=4*1024*1024;
const primaryFields=Object.freeze({
  ...HEIGHT_FIELDS,
  creativeSigns:SIGN_KEYS.creative,survivalSigns:SIGN_KEYS.survival,
  creativeWorldgen:'wildgrid-overworld-anchors-creative-v1',
  survivalWorldgen:'wildgrid-overworld-anchors-survival-v1',
  creativeWorld:'minecraft-java-26.3-web-spike-world-v2',
  creativeClock:CREATIVE_CLOCK_KEY,
  creativeWeatherTime:'wildgrid-creative-weather-time-v1',
  creativeMobs:MOB_SAVE_KEYS.creative,
  survivalMobs:MOB_SAVE_KEYS.survival,
  creativeCompanions:NPC_SAVE_KEYS.creative,
  survivalCompanions:NPC_SAVE_KEYS.survival,
  creativeHotbar:'minecraft-java-26.3-web-spike-hotbar-v1',
  creativeSharedPack:'wildgrid-creative-shared-pack-v1',
  creativePlayMode:'wildgrid-creative-play-mode-v1',survivalPlayMode:'wildgrid-survival-play-mode-v1',
  creativePlayVitals:'wildgrid-creative-play:wildgrid-survival-vitals-v1',creativePlayClock:'wildgrid-creative-play:wildgrid-survival-clock-v1',creativePlayFarm:'wildgrid-creative-play:wildgrid-survival-farm-v1',creativePlayGrass:'wildgrid-creative-play:'+GRASS_GROWTH_KEY,creativePlayExpedition:'wildgrid-creative-play:'+EXPEDITION_KEY,creativePlaySkills:'wildgrid-creative-play:'+SKILL_KEY,creativePlayFavoriteRecipes:'wildgrid-creative-play:'+FAVORITE_RECIPES_KEY,creativePlaySurvivalPosition:'wildgrid-creative-play:wildgrid-survival-position-v1',
  survivalPlayCreativePosition:'wildgrid-survival-play:wildgrid-creative-position-v1',survivalPlayCreativeClock:'wildgrid-survival-play:'+CREATIVE_CLOCK_KEY,survivalPlayCreativeWeather:'wildgrid-survival-play:wildgrid-creative-weather-time-v1',
  survivalWorld:'wildgrid-survival-world-v1',
  creativeLavaFlow:'wildgrid-creative-lava-flow-v1',
  survivalLavaFlow:'wildgrid-survival-lava-flow-v1',
  survivalPosition:'wildgrid-survival-position-v1',
  creativePosition:'wildgrid-creative-position-v1',
  creativePortals: 'wildgrid-creative-portals-v1',
  survivalPortals: 'wildgrid-survival-portals-v1',
  creativeCoreMarks:'wildgrid-creative-core-marks-v1',
  survivalCoreMarks:'wildgrid-survival-core-marks-v1',
  creativeVehicleRecovery:'wildgrid-creative-vehicle-recovery-v1',
  survivalVehicleRecovery:'wildgrid-survival-vehicle-recovery-v1',
  creativeVehicleHome:'wildgrid-creative-vehicle-home-v1',
  survivalVehicleHome:'wildgrid-survival-vehicle-home-v1',
  survivalInventory:'mcweb-survival-inventory-v1',
  creativeInventory:'wildgrid-creative-cargo-v1',
  creativeFurnaces:'wildgrid-creative-forges-v1',
  survivalVitals:'wildgrid-survival-vitals-v1',
  survivalClock:'wildgrid-survival-clock-v1',
  survivalFurnaces:'wildgrid-survival-furnaces-v1',
  survivalFarm:'wildgrid-survival-farm-v1',
  survivalGrass:GRASS_GROWTH_KEY,
  survivalExpedition:EXPEDITION_KEY,
  survivalFavoriteRecipes:FAVORITE_RECIPES_KEY,
  creativeDrops:'wildgrid-creative-drops-v1',
  survivalDrops:'wildgrid-survival-drops-v1',
  survivalMapPins:'wildgrid-survival-world-v1-map-pins-v1',
  creativeMapPins:'minecraft-java-26.3-web-spike-world-v2-map-pins-v1',
  survivalSkills:SKILL_KEY,
  survivalForestry:FORESTRY_KEY,
  creativeForestry:'wildgrid-creative-forestry-v1',
});
export const WORLD_SAVE_FIELDS=Object.freeze({...primaryFields,...Object.fromEntries(
  Object.entries(primaryFields).filter(([field])=>!field.endsWith('Profile')&&!field.endsWith('Worldgen')&&field!=='creativeHotbar')
    .map(([field,key])=>['highlands_'+field,highlandsKey(key)])
)});
const own=(o,k)=>Object.hasOwn(o,k);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const coordinate=v=>Number.isFinite(v)&&Math.abs(v)<=1e6;
const xyz=v=>Array.isArray(v)&&v.length===3&&v.every(coordinate);
const validStack=(s,isItem)=>s===null||validItemStack(s,isItem);
const validSlots=(a,n,isItem)=>Array.isArray(a)&&a.length===n&&a.every(x=>validStack(x,isItem));
function valid(field,v,{isBlock,isItem}){
  if(field.startsWith('highlands_'))field=field.slice(10);
  const aliases={creativePlayVitals:'survivalVitals',creativePlayClock:'survivalClock',creativePlayFarm:'survivalFarm',creativePlayGrass:'survivalGrass',creativePlayExpedition:'survivalExpedition',creativePlaySkills:'survivalSkills',creativePlayFavoriteRecipes:'survivalFavoriteRecipes',creativePlaySurvivalPosition:'survivalPosition',survivalPlayCreativePosition:'creativePosition',survivalPlayCreativeClock:'creativeClock',survivalPlayCreativeWeather:'creativeWeatherTime'};field=aliases[field]??field;
  switch(field){
    case 'creativeSharedPack':return v===true;
    case 'creativePlayMode':case 'survivalPlayMode':return object(v)&&['creative','survival'].includes(v.mode)&&Array.isArray(v.feet)&&v.feet.length===3&&coordinate(v.feet[0])&&Number.isFinite(v.feet[1])&&v.feet[1]>=1&&coordinate(v.feet[2])&&typeof v.flying==='boolean'&&Number.isFinite(v.yaw)&&Number.isFinite(v.pitch);
    case 'creativeWorldgen':case 'survivalWorldgen':
      return Array.isArray(v)&&v.length<=150000&&v.every(id=>typeof id==='string'&&/^-?\d+,-?\d+$/.test(id)&&id.split(',').every(n=>Math.abs(+n)<=62500));
    case 'creativeProfile':case 'survivalProfile':return HEIGHT_PROFILES.includes(v);
    case 'creativeWorld':case 'survivalWorld':
      return Array.isArray(v)&&v.length<=150000&&v.filter(r=>r?.rig===1).length<=1&&v.every(row=>
        object(row)?validRigSave(row,isBlock):Array.isArray(row)&&(row.length===4||row.length===5&&validFractureMark(row[4]))
        &&row.slice(0,3).every(i=>Number.isSafeInteger(i)&&coordinate(i))&&(row[3]===null||typeof row[3]==='string'&&isBlock(row[3])));
    case 'creativeLavaFlow':case 'survivalLavaFlow':return Array.isArray(v)&&v.length<=150000&&v.every(validLavaFlowRow);
    case 'creativeHotbar':return Array.isArray(v)&&[9,36,45].includes(v.length)&&v.every(i=>i===null||(typeof i==='string'&&isItem(i)));
    case 'creativePortals':case 'survivalPortals':return validPortalRows(v);
    case 'survivalPosition':return xyz(v);
    case 'creativeCoreMarks':case 'survivalCoreMarks':return Array.isArray(v)&&validCoreMarkPrefs(v).length===v.length;
    case 'creativeVehicleRecovery':case 'survivalVehicleRecovery':return validRecovery(v,isItem);
    case 'creativeVehicleHome':case 'survivalVehicleHome':return xyz(v)&&v.every(Number.isSafeInteger)&&v[1]>=1&&v[1]<=WORLD_CEILING;
    case 'creativePosition':return object(v)&&Array.isArray(v.feet)&&v.feet.length===3&&
      coordinate(v.feet[0])&&Number.isFinite(v.feet[1])&&coordinate(v.feet[2])&&typeof v.flying==='boolean';
    case 'creativeInventory':case 'survivalInventory':
      return object(v)&&[36,45].includes(v.slots?.length)&&validSlots(v.slots,v.slots.length,isItem)&&object(v.grids)
        &&validSlots(v.grids[2],4,isItem)&&validSlots(v.grids[3],9,isItem)&&validStack(v.held,isItem)
        &&(!own(v,'offhand')||validStack(v.offhand,isItem))
        &&(!own(v,'knownRecipes')||Array.isArray(v.knownRecipes)&&v.knownRecipes.length<=2048&&v.knownRecipes.every(id=>typeof id==='string'&&id.length<=96&&isItem(id)))
        &&(!own(v,'lockedSlots')||validLockedSlots(v.lockedSlots)&&v.lockedSlots.every(i=>i<v.slots.length))
        &&(!own(v,'chests')||validChestPayload(v.chests,isItem))
        &&(!own(v,'equipment')||validArmorPayload(v.equipment)&&v.equipment.every(s=>s===null||isItem(s.id)));
    case 'creativeClock':return validClockMinute(v);
    case 'creativeWeatherTime':return Number.isFinite(v)&&v>=0&&v<=1e10;
    case 'survivalClock':return validDay(v);
    case 'creativeFurnaces':case 'survivalFurnaces':return validFurnaces(v);
    case 'creativeDrops':case 'survivalDrops':return validWorldDrops(v,isItem);
    case 'creativeCompanions':case 'survivalCompanions':return validNpcRoster(v);
    case 'creativeMobs':case 'survivalMobs':return validMobSave(v,'survival');
    case 'survivalMapPins':case 'creativeMapPins':return Array.isArray(v)&&v.length<=81&&validPins(v).length===v.length;
    case 'survivalFarm':return validFarm(v);
    case 'survivalGrass':return validGrassGrowth(v);
    case 'survivalExpedition':return validExpedition(v);
    case 'survivalFavoriteRecipes':return validFavoriteRecipes(v);
    case 'survivalSkills':return validSkills(v);
    case 'creativeSigns':case 'survivalSigns':return validSignRows(v);
    case 'creativeForestry':case 'survivalForestry':return validForestryState(v);
    case 'survivalVitals':
      return object(v)&&validHealth(v.health)
        &&['','fall','void','hunger','gloamling','brambleback','shade'].includes(v.cause)&&(!own(v,'food')||Number.isFinite(v.food)&&v.food>=0&&v.food<=20)
        &&(!own(v,'saturation')||Number.isFinite(v.saturation)&&v.saturation>=0&&v.saturation<=(v.food??20));
    default:return false;
  }
}
export function makeBackup(storage,mobChunks=null){
  const fields={};
  for(const [field,key] of Object.entries(WORLD_SAVE_FIELDS)){
    const raw=storage.getItem(key);
    fields[field]=raw===null?null:JSON.parse(raw);
  }
  const seededWorlds=readSlots(storage).map(world=>{
    const saves={};
    for(const [field,key] of Object.entries(primaryFields)){
      if(!field.startsWith(world.mode)||field.endsWith('Profile'))continue;
      const raw=storage.getItem(slotKey(world.id,key));
      if(raw!==null)saves[field]=JSON.parse(raw);
    }
    return {world,saves};
  });
  return JSON.stringify({format:'wildgrid-worlds',version:1,savedAt:new Date().toISOString(),fields,...(seededWorlds.length?{seededWorlds}:{}),...(mobChunks?.size?{mobChunks:[...mobChunks]}:{})});
}
export function makeSingleWorldBackup(storage,world,mobChunks=null){
  const fields={},saves={};
  for(const [field,key] of Object.entries(world.id?primaryFields:WORLD_SAVE_FIELDS)){
    if(!field.startsWith(world.mode)&&!( !world.id&&field.startsWith('highlands_'+world.mode)))continue;
    if(world.id&&field.endsWith('Profile'))continue;
    const raw=storage.getItem(world.id?slotKey(world.id,key):key);
    if(raw!==null)(world.id?saves:fields)[field]=JSON.parse(raw);
  }
  return JSON.stringify({format:'wildgrid-worlds',version:1,savedAt:new Date().toISOString(),fields,...(world.id?{seededWorlds:[{world,saves}]}:{}),...(mobChunks?.size?{mobChunks:[...mobChunks]}:{})});
}
export function validateBackup(source,validators){
  if(typeof source!=='string'||source.length>BACKUP_LIMIT)throw Error('Backup is too large.');
  let pack;
  try{pack=JSON.parse(source);}catch{throw Error('This file is not valid JSON.');}
  if(!object(pack)||pack.format!=='wildgrid-worlds'||pack.version!==1||!object(pack.fields))
    throw Error('This is not a supported Wildgrid backup.');
  const rows=[];
  let count=0;
  for(const [field,value] of Object.entries(pack.fields)){
    if(!own(WORLD_SAVE_FIELDS,field)||value!==null&&!valid(field,value,validators))throw Error('One of the saved worlds has invalid data.');
    if(value!==null)count++;
    rows.push([WORLD_SAVE_FIELDS[field],value===null?null:JSON.stringify(value)]);
  }
  if(own(pack,'seededWorlds')){
    if(!Array.isArray(pack.seededWorlds)||pack.seededWorlds.length>MAX_WORLDS)throw Error('Invalid created worlds.');
    const worlds=[],ids=new Set();
    for(const entry of pack.seededWorlds){
      const {world,saves}=entry??{};
      if(!validSlot(world)||!object(saves)||ids.has(world.id))throw Error('Invalid created world.');
      ids.add(world.id);worlds.push(world);count++;
      if(own(saves,world.mode+'World')&&!own(saves,world.mode+'Mobs'))rows.push([slotKey(world.id,MOB_SAVE_KEYS[world.mode]),null]);
      if(own(saves,world.mode+'World')&&!own(saves,world.mode+'Companions'))rows.push([slotKey(world.id,NPC_SAVE_KEYS[world.mode]),null]);
      if(own(saves,world.mode+'World')&&!own(saves,world.mode+'Signs'))rows.push([slotKey(world.id,primaryFields[world.mode+'Signs']),null]);
      if(own(saves,world.mode+'World')&&!own(saves,world.mode+'LavaFlow'))rows.push([slotKey(world.id,primaryFields[world.mode+'LavaFlow']),null]);
      for(const [field,value] of Object.entries(saves)){
        if(!own(primaryFields,field)||!field.startsWith(world.mode)||field.endsWith('Profile')||!valid(field,value,validators))throw Error('Invalid created world save.');
        rows.push([slotKey(world.id,primaryFields[field]),JSON.stringify(value)]);
      }
    }
    if(worlds.length)rows.push([WORLD_LIST_KEY,JSON.stringify(worlds)]);
  }
  if(own(pack,"mobChunks")){
    const keys=new Set(["creativeMobs","survivalMobs","highlands_creativeMobs","highlands_survivalMobs"].map(k=>WORLD_SAVE_FIELDS[k]));
    for(const {world} of pack.seededWorlds??[])keys.add(slotKey(world.id,MOB_SAVE_KEYS[world.mode]));
    if(!Array.isArray(pack.mobChunks)||pack.mobChunks.length>keys.size)throw Error("Invalid mob archive.");
    rows.mobChunks=new Map();
    for(const entry of pack.mobChunks){
      if(!Array.isArray(entry)||entry.length!==2)throw Error("Invalid mob archive.");
      const [key,records]=entry;
      if(!keys.has(key)||rows.mobChunks.has(key)||!Array.isArray(records)||records.length>48000||
         !records.every(validChunkMob)||new Set(records.map(m=>m.id)).size!==records.length)throw Error("Invalid mob archive.");
      rows.mobChunks.set(key,records);count++;
    }
  }
  if(!count)throw Error('This backup does not contain any saved worlds.');
  // Import old coordinates in the same restore transaction. Never mark an
  // existing untouched world as legacy just because a partial restore omitted a profile.
  for(const mode of ['creative','survival']){
    const tag=mode+'Profile', world=mode+'World';
    if(pack.fields[tag]!=null)continue;
    const names=Object.keys(pack.fields).filter(field=>field.startsWith(mode)&&field!==tag);
    const legacy=names.some(field=>field===world?Array.isArray(pack.fields[field])&&pack.fields[field].length>0:pack.fields[field]!=null);
    if(legacy)for(const field of names){
      const row=rows.find(r=>r[0]===WORLD_SAVE_FIELDS[field]), value=pack.fields[field];
      const moved=shiftLegacyField(field,value);
      if(moved!==value)row[1]=JSON.stringify(moved);
    }
    if(own(pack.fields,tag)||own(pack.fields,world)){
      const row=rows.find(r=>r[0]===WORLD_SAVE_FIELDS[tag]), marker=JSON.stringify(legacy?'legacy':'highlands');
      if(row)row[1]=marker;else rows.push([WORLD_SAVE_FIELDS[tag],marker]);
    }
  }
  for(const mode of ['creative','survival'])if(!own(pack.fields,mode+'Worldgen')&&
      (own(pack.fields,mode+'World')||own(pack.fields,'highlands_'+mode+'World')))rows.push([WORLD_SAVE_FIELDS[mode+'Worldgen'],null]);
  for(const mode of ['creative','survival'])for(const prefix of ['','highlands_']){
    if(own(pack.fields,prefix+mode+'World')&&!own(pack.fields,prefix+mode+'Mobs'))rows.push([WORLD_SAVE_FIELDS[prefix+mode+'Mobs'],null]);
    if(own(pack.fields,prefix+mode+'World')&&!own(pack.fields,prefix+mode+'Companions'))rows.push([WORLD_SAVE_FIELDS[prefix+mode+'Companions'],null]);
    if(own(pack.fields,prefix+mode+'World')&&!own(pack.fields,prefix+mode+'Signs'))rows.push([WORLD_SAVE_FIELDS[prefix+mode+'Signs'],null]);
    if(own(pack.fields,prefix+mode+'World')&&!own(pack.fields,prefix+mode+'LavaFlow'))rows.push([WORLD_SAVE_FIELDS[prefix+mode+'LavaFlow'],null]);
  }
  return rows;
}
export function restoreBackup(storage,rows) {
  // Merge by known section. If storage fails, restore every touched value.
  rows=rows.map(([key,value])=>{
    if(key!==WORLD_LIST_KEY)return [key,value];
    const merged=new Map(readSlots(storage).map(w=>[w.id,w]));
    for(const w of JSON.parse(value)){
      const existing=merged.get(w.id);
      if(existing&&(existing.mode!==w.mode||existing.seed!==w.seed||existing.generation!==w.generation))throw Error('A different world already uses that save ID.');
      merged.set(w.id,w);
    }
    if(merged.size>MAX_WORLDS)throw Error('Too many saved worlds.');
    return [key,JSON.stringify([...merged.values()])];
  });
  const previous=rows.map(([key])=>[key,storage.getItem(key)]);
  try{
    for(const [key] of rows)storage.removeItem(key);
    for(const [key,value] of rows)if(value!==null)storage.setItem(key,value);
  }catch(error){
    for(const [key] of previous)storage.removeItem(key);
    for(const [key,value] of previous)if(value!==null)storage.setItem(key,value);
    throw error;
  }
}

export function ensureHeightSchema(storage){
  const rows=heightMigrationRows(storage,WORLD_SAVE_FIELDS);
  if(rows.length)restoreBackup(storage,rows);
}

