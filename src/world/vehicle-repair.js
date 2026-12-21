import {validItemStack,stackLimit} from '../survival/item-stack.js?v=kit1';
export const MAX_RECOVERY_STACKS=4096;
export function validRecovery(value,isItem){
  return Array.isArray(value)&&value.length<=MAX_RECOVERY_STACKS&&value.every(s=>validItemStack(s,isItem));
}
export function mergeRecovery(old,incoming){
  const rows=old.map(s=>({...s})), available=new Map();
  for(const s of rows)if(s.count<stackLimit(s.id)){
    const k=s.id+':'+(s.wear??0);
    if(!available.has(k))available.set(k,[]);
    available.get(k).push(s);
  }
  for(const row of incoming){
    const max=stackLimit(row.id),k=row.id+':'+(row.wear??0);
    let left=row.count,list=available.get(k);
    while(left>0&&list?.length){
      const s=list.at(-1),n=Math.min(left,max-s.count);s.count+=n;left-=n;
      if(s.count>=max)list.pop();
    }
    while(left>0){
      if(rows.length>=MAX_RECOVERY_STACKS)return null;
      const n=Math.min(left,max),s={...row,count:n};
      rows.push(s);left-=n;
      if(n<max){if(!list)available.set(k,list=[]);list.push(s);}
    }
  }
  return rows;
}
export function noteRepairCell(ledger,pos,original){
  const key=pos.join(',');
  if(!ledger.has(key))ledger.set(key,[...pos,original??null]);
}
export function repairPlan(blocks,ledger){
  const next=new Map(blocks), salvage=[], restore=[];
  for(const [key,[x,y,z,id]] of ledger){
    const b=next.get(key);
    if(b)salvage.push(b);
    next.delete(key);
    if(id)restore.push([x,y,z,id]);
  }
  return {next,salvage,restore};
}
