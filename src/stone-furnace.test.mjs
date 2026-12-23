import assert from 'node:assert/strict';
import {stoneFurnaceMesh,drawStoneFurnaceTile,FURNACE_VISUAL_TILES} from './render/stone-furnace.js';
import {furnaceSmokeAnchor,makePixelFlames} from './render/pixel-effects.js';
import {stationDisplayMesh,isStationDisplay} from './render/station-display.js';
import {makeFurnaces,FORGE_KEY} from './survival/survival-furnace.js';
import {BLOCK_BY_ID} from './art/block-catalog.js';
for(let dir=0;dir<4;dir++){
 const m=stoneFurnaceMesh('furnace_dir_'+dir);assert.equal(m.dir,dir);assert.equal(m.boxes.length,5);
 assert.ok(m.boxes.some(({bounds:b})=>b[0]===0&&b[3]===1&&b[1]===.875&&b[4]===1));assert.ok(!m.boxes.some(({bounds:b})=>b[0]<.5&&b[3]>.5&&b[1]<.7&&b[4]>.7&&b[5]>.99));
 const a=furnaceSmokeAnchor(0,0,0,dir,false,true),pts=makePixelFlames().build([a],0);
 assert.equal(pts.length,1);assert.ok(pts.every(p=>p.y<.5&&p.uv[2]===-7));
 assert.ok(pts.every(p=>Math.abs(p.x-.5)>.5||Math.abs(p.z-.5)>.5));
}
assert.equal(stoneFurnaceMesh('rig_helm'),null);assert.equal(BLOCK_BY_ID.get('rig_helm').textures.front,'furnace_front');
assert.equal(BLOCK_BY_ID.get('furnace').textures.front,'stone_furnace_front');
assert.equal(BLOCK_BY_ID.get('furnace').partial,undefined);
for(const tile of FURNACE_VISUAL_TILES){let n=0;assert.ok(drawStoneFurnaceTile(tile,{fillRect(){n++}}));assert.ok(n>10)}
const d=stationDisplayMesh('furnace',[null,'raw_iron',null],0,()=>[0,0,1,1],id=>id);
assert.ok(d.length);assert.ok(d.every((v,i)=>i%6!==1||v>=.51&&v<=.81));
const st={version:2,burn:20,burnMax:40,input:[{id:'sand',count:2},{id:'raw_iron',count:1},null],out:[null,null,null],progress:[0,0,0],reserve:0,fuelSlot:null};
const memory=new Map([[FORGE_KEY,JSON.stringify([['1,2,3',st]])]]);
const furn=makeFurnaces({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
furn.load();assert.deepEqual([...furn.burningDisplayRows()],[['1,2,3',[null,'raw_iron',null]]]);
furn.step(20);assert.deepEqual([...furn.burningDisplayRows()],[]);
console.log('Stone furnace cavity, four oriented mouths, cold art, actual smelt material rows and unchanged machine tiles/collision verified.');

const stack=(id,count)=>({id,count});
const source=[stack('oak_log',5),null,null,stack('charcoal',2),null,null],faces=[{tile:'oak_log',corners:[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],shade:1}];
for(let dir=0;dir<4;dir++){
 const v=stationDisplayMesh('furnace',source,dir,()=>[0,0,1,1],id=>id,()=>faces);
 assert.equal(v.length,7*6*6);
 const y=v.filter((_,i)=>i%6===1);assert.equal(y.filter(n=>n<1).length,30);assert.equal(y.filter(n=>n>1).length,12);
 for(let i=0;i<v.length;i+=6){assert.ok(v[i]>=0&&v[i]<=1);assert.ok(v[i+2]>=0&&v[i+2]<=1);}
}
const large=stationDisplayMesh('furnace',[stack('oak_log',9999),null,null,stack('charcoal',9999),null,null],0,()=>[0,0,1,1],id=>id,()=>faces);
assert.ok(large.length>24*36&&large.length<7000);
assert.ok(isStationDisplay(['furnace',1,2,3,null,source]));
for(const n of [0,10000,1.5,NaN])assert.ok(!isStationDisplay(['furnace',1,2,3,null,[stack('oak_log',n),null,null,null,null,null]]));
const m2=new Map([[FORGE_KEY,JSON.stringify([['5,2,3',{...st,burn:5,burnMax:5,input:[null,null,stack('oak_log',3)],out:[null,null,stack('charcoal',2)]}]])]]);
const f2=makeFurnaces({getItem:k=>m2.get(k),setItem:(k,v)=>m2.set(k,v)});f2.load();
assert.deepEqual([...f2.displayRows()][0][1], [null,null,stack('oak_log',3),null,null,stack('charcoal',2)]);
f2.step(5);
assert.deepEqual([...f2.displayRows()][0][1], [null,null,stack('oak_log',2),null,null,stack('charcoal',3)]);
assert.equal([...f2.burningKeys()].length,0);f2.remove('5,2,3');assert.deepEqual([...f2.displayRows()],[]);
console.log('Quantity exact, real transfer input to output, cold furnace persistence, orientation, bounded count geometry and safe room display validation.');
