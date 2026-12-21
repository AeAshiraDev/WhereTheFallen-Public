export const NPC_NAME_LIMIT=32;
const invisible=/[\p{Cc}\p{Cf}\p{Cs}]/u;
export function parseCompanionName(raw){
  if(typeof raw!=='string'||raw.length>160||invisible.test(raw))return undefined;
  const name=raw.normalize('NFC').trim().replace(/\s+/gu,' ');
  if([...name].length>NPC_NAME_LIMIT)return undefined;
  return name||null;
}
export function validCompanionName(name){return name===null||typeof name==='string'&&parseCompanionName(name)===name;}
export function companionName(m,fallback='Helper'){
  return m?.name?m.name+' · #'+m.id:fallback+' #'+m?.id;
}
