export const SIGN_LIMIT=2048;
export const SIGN_KEYS={creative:'wildgrid-creative-sign-text-v1',survival:'wildgrid-survival-sign-text-v1'};
const location=v=>Number.isSafeInteger(v)&&Math.abs(v)<=1e6;
export function cleanSignLines(value){
 const rows=Array.isArray(value)?value:String(value??'').split(/\r?\n/);
 return Array.from({length:4},(_,i)=>Array.from(String(rows[i]??'').replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'')).slice(0,26).join(''));
}
export function validSignRows(rows){
 return Array.isArray(rows)&&rows.length<=SIGN_LIMIT&&rows.every(r=>Array.isArray(r)&&r.length===4&&r.slice(0,3).every(location)&&Array.isArray(r[3])&&r[3].length===4&&r[3].every(s=>typeof s==='string')&&JSON.stringify(r[3])===JSON.stringify(cleanSignLines(r[3])))&&new Set(rows.map(r=>r.slice(0,3).join(','))).size===rows.length;
}
const key=(x,y,z)=>[x,y,z].join(','),chunk=(x,z)=>[Math.floor(x/16),Math.floor(z/16)].join(',');
export function makeSignText(){
 const rows=new Map(),chunks=new Map();
 function remove(x,y,z){const k=key(x,y,z);if(!rows.delete(k))return;const c=chunk(x,z),set=chunks.get(c);set?.delete(k);if(!set?.size)chunks.delete(c);}
 function set(x,y,z,text){
  if(![x,y,z].every(location))return false;
  const lines=cleanSignLines(text),k=key(x,y,z);
  if(!lines.some(s=>s.trim())){remove(x,y,z);return true;}
  if(!rows.has(k)&&rows.size>=SIGN_LIMIT)return false;
  rows.set(k,[x,y,z,lines]);const c=chunk(x,z);if(!chunks.has(c))chunks.set(c,new Set());chunks.get(c).add(k);return true;
 }
 return {set,remove,get:(x,y,z)=>rows.get(key(x,y,z))?.[3].slice()??['','','',''],load(value){rows.clear();chunks.clear();if(validSignRows(value))for(const r of value)set(...r);},serialize(){return [...rows.values()].map(([x,y,z,text])=>[x,y,z,text.slice()]);},near(x,z,r=16){
  const result=[];for(let a=Math.floor((x-r)/16);a<=Math.floor((x+r)/16);a++)for(let b=Math.floor((z-r)/16);b<=Math.floor((z+r)/16);b++)for(const k of chunks.get([a,b].join(','))??[])result.push(rows.get(k));return result;
 }};
}
