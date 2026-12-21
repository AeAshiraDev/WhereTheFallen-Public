import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
// Private, per-world discovery history. Coordinates enter the journal only on interaction.
export const EXPEDITION_KEY='wildgrid-survival-expedition-v1';
export const EXPEDITION_LIMIT=120;
export const EXPEDITION_LABEL=Object.freeze({altar:'Veiled Altar',array:'Resonance Array',archive:'Echo Archive',vault:'Where Shadows Stop'});
export const EXPEDITION_STATE=['Noted','Unsealed','Recovered'];
export function validExpedition(rows){
  if(!Array.isArray(rows)||rows.length>EXPEDITION_LIMIT)return false;
  const known=new Set();
  return rows.every(r=>{
    if(!Array.isArray(r)||r.length!==5||!r.slice(0,3).every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=999980)||r[1]<0||r[1]>WORLD_CEILING||!Object.hasOwn(EXPEDITION_LABEL,r[3])||![0,1,2].includes(r[4]))return false;
    const key=r.slice(0,4).join(',');if(known.has(key))return false;known.add(key);return true;
  });
}
export function makeExpedition(storage){
  function read(){
    try{const rows=JSON.parse(storage.getItem(EXPEDITION_KEY)||'[]');return validExpedition(rows)?rows:[];}catch{return [];}
  }
  function record([x,y,z],kind,stage){
    const row=[x,y,z,kind,stage];if(!validExpedition([row]))return false;
    const rows=read(),i=rows.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z&&p[3]===kind);
    if(i>=0&&rows[i][4]>=stage)return false;
    if(i>=0)rows.splice(i,1);
    rows.unshift(row);rows.length=Math.min(rows.length,EXPEDITION_LIMIT);
    try{storage.setItem(EXPEDITION_KEY,JSON.stringify(rows));return i<0;}catch{return false;}
  }
  return {read,record};
}
