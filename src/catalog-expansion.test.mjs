import assert from 'node:assert/strict';
import {EXPANSION_BLOCKS,EXPANSION_ITEMS,EXPANSION_NAMES,drawExpansionTile,drawExpansionItem,expansionGear,expansionPlaceholder} from './art/catalog-expansion.js';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES} from './art/block-catalog.js';
import {itemArtNames,drawItemArt} from './art/item-art.js';
import {RECIPES} from './survival/crafting-recipes.js';
import {stackLimit,validItemStack} from './survival/item-stack.js';
const ids=[...EXPANSION_BLOCKS,...EXPANSION_ITEMS].map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
const pixels=()=>{const data=new Array(256).fill(null);return {data,fillStyle:'',fillRect(x,y,w,h){assert.ok(x>=0&&y>=0&&x+w<=16&&y+h<=16);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)data[i+j*16]=this.fillStyle;}}};
for(const b of EXPANSION_BLOCKS){assert.deepEqual(BLOCK_BY_ID.get(b.id),b);for(const tile of new Set(Object.values(b.textures))){assert.ok(BLOCK_TEXTURE_NAMES.includes(tile),tile);const p=pixels();assert.equal(drawExpansionTile(tile,p),true);if(b.plant){assert.ok(p.data.filter(Boolean).length>10&&p.data.includes(null),tile);}else assert.equal(p.data.filter(Boolean).length,256);assert.ok(new Set(p.data).size>2,tile);}}
for(const i of EXPANSION_ITEMS){assert.equal(EXPANSION_NAMES[i.id],i.name);assert.ok(itemArtNames.includes(i.id));const p=pixels();assert.ok(drawItemArt(i.id,p));assert.ok(p.data.filter(Boolean).length>12,i.id);assert.ok(p.data.includes(null),i.id);assert.equal(expansionPlaceholder(i.id),true);assert.equal(stackLimit(i.id),expansionGear(i.id)?1:9999);assert.ok(validItemStack({id:i.id,count:1}));}
assert.ok(RECIPES.some(r=>r.id==='fishing_rod'&&r.rows.flat().includes('string')));assert.ok(RECIPES.some(r=>r.id==='white_wool'));
for(const r of RECIPES.filter(x=>ids.includes(x.id)))for(const id of r.rows.flat())assert.ok(['.','plank','leaf_fiber','stick','iron_ingot','coal'].includes(id)||BLOCK_BY_ID.has(id)||itemArtNames.includes(id),'missing recipe input '+id);
console.log(ids.length+' catalog additions; all original pixel tiles, item art, stack sizes and recipe inputs verified.');


