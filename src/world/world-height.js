// The height schema leaves inventories and counters alone; only world-space Y moves.
export const WORLD_FLOOR=0,WORLD_CEILING=1024,LEGACY_SHIFT=8;
export const FRONTIER_TERRAIN='frontier-1024-v1';
export const DEFAULT_TERRAIN='highlands-1024-v3', LEGACY_LOW_TERRAIN='highlands-1024-v2', LEGACY_TALL_TERRAIN='highlands-1024-v1', FLAT_TERRAIN='flat-v2', LEGACY_FLAT_TERRAIN='flat-v1';
export const HEIGHT_PROFILES=['highlands','legacy'];
export const HEIGHT_FIELDS=Object.freeze({
 creativeProfile:'wildgrid-creative-height-v1',survivalProfile:'wildgrid-survival-height-v1',
});
export const highlandsKey=key=>'wildgrid-highlands-v1:'+key;
export const inBuildRange=y=>Number.isSafeInteger(y)&&y>WORLD_FLOOR&&y<=WORLD_CEILING;
const addY=y=>typeof y==='number'&&Number.isFinite(y)?y+LEGACY_SHIFT:y;
function vector(row){return Array.isArray(row)&&row.length>=3?[row[0],addY(row[1]),...row.slice(2)]:row;}
function keyRow(row){
 if(!Array.isArray(row)||typeof row[0]!=='string'||!/^[-]?\d+,[-]?\d+,[-]?\d+$/.test(row[0]))return row;
 const [x,y,z]=row[0].split(',').map(Number);
 return [[x,addY(y),z].join(','),...row.slice(1)];
}
export function shiftLegacyField(field,value){
 if(value==null)return value;
 switch(field){
 case 'creativeWorld':case 'survivalWorld':case 'creativeLavaFlow':case 'survivalLavaFlow':case 'survivalFarm':case 'survivalGrass':
   return Array.isArray(value)?value.map(vector):value;
 case 'survivalPosition':return vector(value);
 case 'creativeCoreMarks':case 'survivalCoreMarks':return Array.isArray(value)?value.map(r=>[vector(r[0]),...r.slice(1)]):value;
 case 'creativePortals':case 'survivalPortals':return Array.isArray(value)?value.map(vector):value;
 case 'creativeVehicleHome':case 'survivalVehicleHome':return vector(value);
 case 'creativePosition':return {...value,feet:vector(value.feet)};
 case 'survivalClock':return typeof value==='object'?{...value,camp:vector(value.camp)}:value;
 case 'survivalFurnaces':return Array.isArray(value)?value.map(keyRow):value;
 case 'survivalInventory':
   return typeof value==='object'&&Array.isArray(value.chests)?{...value,chests:value.chests.map(keyRow)}:value;
 case 'survivalDrops':
   return Array.isArray(value)?value.map(d=>d&&typeof d==='object'?{...d,y:addY(d.y)}:d):value;
 default:return value;
 }
}
export function heightMigrationRows(storage,fields){
 const rows=[];
 for(const mode of ['creative','survival']){
   const tag=fields[mode+'Profile'],rawTag=storage.getItem(tag);
   if(rawTag!==null){
     if(!HEIGHT_PROFILES.includes(JSON.parse(rawTag)))throw Error('Unknown world height profile.');
     continue;
   }
   const names=mode==='creative'?['creativeWorld']:['survivalWorld','survivalPosition','survivalClock','survivalFurnaces','survivalInventory','survivalFarm','survivalGrass','survivalDrops'];
   const values=names.flatMap(field=>{const raw=storage.getItem(fields[field]);return raw===null?[]:[[field,JSON.parse(raw)]];});
   // Empty edits alone are written even when leaving a pristine world. They don't need a legacy map.
   const legacy=values.some(([name,value])=>name.endsWith('World')?Array.isArray(value)&&value.length>0:value!==null);
   if(legacy)for(const [field,value] of values){
     const shifted=shiftLegacyField(field,value);
     if(shifted!==value)rows.push([fields[field],JSON.stringify(shifted)]);
   }
   rows.push([tag,JSON.stringify(legacy?'legacy':'highlands')]);
 }
 return rows;
}
