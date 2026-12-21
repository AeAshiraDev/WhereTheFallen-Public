import {RECIPES} from './crafting-recipes.js?v=building1';
export const FAVORITE_RECIPES_KEY='wildgrid-survival-favorite-recipes-v1';
export const FAVORITES_LIMIT=48;
const known=new Set(RECIPES.map(r=>r.id));
export function validFavoriteRecipes(rows){
  return Array.isArray(rows)&&rows.length<=FAVORITES_LIMIT&&new Set(rows).size===rows.length&&rows.every(id=>known.has(id));
}
export function makeRecipeFavorites(storage){
  let initial=[];
  try{const rows=JSON.parse(storage?.getItem(FAVORITE_RECIPES_KEY)||'[]');if(validFavoriteRecipes(rows))initial=rows;}catch{}
  let saved=new Set(initial);
  return {
    has:id=>saved.has(id),
    toggle(id){
      if(!known.has(id))return false;
      const next=new Set(saved);
      if(!next.delete(id)){if(next.size>=FAVORITES_LIMIT)return false;next.add(id);}
      try{storage?.setItem(FAVORITE_RECIPES_KEY,JSON.stringify([...next]));}catch{return false;}
      saved=next;return true;
    }
  };
}

