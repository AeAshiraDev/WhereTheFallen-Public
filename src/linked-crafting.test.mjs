import assert from 'node:assert/strict';
import {createSurvivalInventory} from './ui/survival-inventory.js';
const a='1,65,0',b='2,65,0',far='23,65,0';
const slot=(id,count)=>({id,count});
function row(...items){return [...items,...Array(27-items.length).fill(null)]}
function fixture(data,links=[a,b]){let record=JSON.stringify(data),fail=false;
 const inventory=createSurvivalInventory({storage:{getItem:key=>key==='mcweb-survival-inventory-v1'?record:null,setItem(key,value){if(fail)throw Error('storage full');if(key==='mcweb-survival-inventory-v1')record=value;}},linkedChests:()=>links});
 return {inventory,record:()=>JSON.parse(record),fail:()=>{fail=true}};
}
{
 const {inventory:i,record}=fixture({slots:[],chests:[[a,row(slot('iron_ingot',2),slot('stick',1))],[b,row(slot('iron_ingot',4),slot('stick',3))],[far,row(slot('iron_ingot',50),slot('stick',50))]]},[a,a,b]);
 assert.equal(i.autofill('iron_pickaxe',2,'max'),false);assert.equal(i.autofill('iron_pickaxe',3,'max'),true);
 assert.deepEqual(i.getGrid(3),[slot('iron_ingot',2),slot('iron_ingot',2),slot('iron_ingot',2),null,slot('stick',2),null,null,slot('stick',2),null]);
 assert.equal(i.chestNonempty(a),false);assert.equal(i.chestNonempty(b),false);assert.equal(i.chestSlots(far)[0].count,50);
 assert.equal(i.takeOutput(true,3),true);assert.equal(record().slots.filter(s=>s?.id==='iron_pickaxe').reduce((n,s)=>n+s.count,0),2);
}
{
 // Exact stack order: personal pack before nearby chests, different plank
 // family can fill other cells but cannot magically create missing resources.
 const {inventory:i}=fixture({slots:[slot('oak_planks',2)],chests:[[a,row(slot('oak_planks',4),slot('poplar_planks',2))],[b,row(slot('poplar_planks',1))]]});
 assert.equal(i.autofill('chest',3),true);assert.equal(i.getGrid(3).filter(Boolean).length,8);
 assert.equal(i.chestSlots(b)[0].count,1);assert.equal(i.chestNonempty(a),false);
 assert.equal(i.takeOutput(false,3),true);assert.deepEqual(i.held,slot('chest',1));
}
{
 const {inventory:i,record,fail}=fixture({slots:[],chests:[[a,row(slot('iron_ingot',3),slot('stick',2))]]});
 const prior=record();fail();assert.equal(i.autofill('iron_pickaxe',3),false);assert.deepEqual(record(),prior);assert.equal(i.chestSlots(a)[0].count,3);assert.equal(i.getGrid(3).filter(Boolean).length,0);
}
{
 const {inventory:i}=fixture({slots:[],chests:[[far,row(slot('iron_ingot',64),slot('stick',64))]]});
 assert.equal(i.autofill('iron_pickaxe',3),false);assert.equal(i.chestSlots(far)[0].count,64);
}
console.log('Linked crafting: exact debit, duplicate links, batch, mixed planks, out-of-range and failed save verified.');
