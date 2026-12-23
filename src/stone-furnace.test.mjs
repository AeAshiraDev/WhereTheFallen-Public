import assert from 'node:assert/strict';
import {stoneFurnaceMesh,drawStoneFurnaceTile,FURNACE_VISUAL_TILES} from './render/stone-furnace.js';
import {furnaceSmokeAnchor,makePixelFlames} from './render/pixel-effects.js';
import {stationDisplayMesh} from './render/station-display.js';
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
