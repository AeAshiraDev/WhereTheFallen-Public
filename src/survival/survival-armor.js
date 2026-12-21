export const ARMOR = Object.freeze([
  {
    "id": "iron_helmet",
    "part": "helmet",
    "name": "Iron Helmet",
    "slot": "Head",
    "guard": 1,
    "life": 128,
    "index": 0,
    "rows": [
      "iron_ingot iron_ingot iron_ingot",
      "iron_ingot . iron_ingot"
    ]
  },
  {
    "id": "iron_chestplate",
    "part": "chestplate",
    "name": "Iron Chestplate",
    "slot": "Chest",
    "guard": 2,
    "life": 160,
    "index": 1,
    "rows": [
      "iron_ingot . iron_ingot",
      "iron_ingot iron_ingot iron_ingot",
      "iron_ingot iron_ingot iron_ingot"
    ]
  },
  {
    "id": "iron_leggings",
    "part": "leggings",
    "name": "Iron Leggings",
    "slot": "Legs",
    "guard": 1,
    "life": 144,
    "index": 2,
    "rows": [
      "iron_ingot iron_ingot iron_ingot",
      "iron_ingot . iron_ingot",
      "iron_ingot . iron_ingot"
    ]
  },
  {
    "id": "iron_boots",
    "part": "boots",
    "name": "Iron Boots",
    "slot": "Feet",
    "guard": 1,
    "life": 112,
    "index": 3,
    "rows": [
      "iron_ingot . iron_ingot",
      "iron_ingot . iron_ingot"
    ]
  }
].map(x=>Object.freeze({...x,rows:Object.freeze(x.rows)})));
const byId=new Map(ARMOR.map(item=>[item.id,item]));
export const armorItem=id=>byId.get(id);
export const GUARD_STEPS=8;
export const armorGuard=equipment=>equipment.reduce((points,stack)=>points+((stack?.wear??0)<(armorItem(stack?.id)?.life??0)?armorItem(stack.id).guard:0),0);
export const protectedHit=(amount,guard)=>amount*(GUARD_STEPS-guard)/GUARD_STEPS;
