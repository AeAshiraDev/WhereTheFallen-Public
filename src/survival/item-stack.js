
import {expansionGear} from '../art/catalog-expansion.js?v=1';
import {toolLife} from './survival-mining.js?v=building1';

export const STACK_LIMIT=9999;
export const stackLimit=id=>expansionGear(id)||toolLife(id)>0||['bucket','water_bucket','lava_bucket'].includes(id)?1:STACK_LIMIT;
export function validItemStack(item,isItem=()=>true){
  if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.id!=='string'||!item.id||!isItem(item.id))return false;
  const life=toolLife(item.id);
  return Number.isSafeInteger(item.count)&&item.count>=1&&item.count<=stackLimit(item.id)
    &&(!Object.hasOwn(item,'wear')||Number.isSafeInteger(item.wear)&&item.wear>=0&&life>0&&item.wear<=life);
}

