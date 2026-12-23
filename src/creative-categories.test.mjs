import assert from 'node:assert/strict';
import {CREATIVE_TABS,creativeCategoryFor} from './ui/creative-categories.js';
import {BLOCK_BY_ID} from './art/block-catalog.js';
import {itemArtNames} from './art/item-art.js';
const known=new Set(CREATIVE_TABS.map(x=>x[0]));assert.equal(known.size,CREATIVE_TABS.length);
const examples={stone_brick:'building',red_wool:'colored',oak_sapling:'nature',red_bed:'functional',redstone:'redstone',powered_rail:'transport',fishing_rod:'tools',iron_sword:'combat',apple:'food',iron_ingot:'materials'};
for(const [id,expected] of Object.entries(examples))assert.equal(creativeCategoryFor(id,BLOCK_BY_ID.get(id)),expected,id);
const ids=[...new Set([...Array.from(BLOCK_BY_ID.values()).filter(x=>!x.internal&&!x.legacyWindow).map(x=>x.id),...itemArtNames])];const counts={};for(const id of ids){const category=creativeCategoryFor(id,BLOCK_BY_ID.get(id));assert.ok(known.has(category)&&category!=='all',id);counts[category]=(counts[category]??0)+1;}
for(const [cat,,icon] of CREATIVE_TABS){assert.ok(BLOCK_BY_ID.has(icon)||itemArtNames.includes(icon),icon);if(cat!=='all')assert.ok(counts[cat]>0,cat);}
console.log('Catalog category assignment:',counts);
