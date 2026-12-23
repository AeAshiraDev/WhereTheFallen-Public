import assert from 'node:assert/strict';
import {makeWildfireSmoke,FIRE_SMOKE_LIMIT,FIRE_SMOKE_LOW_LIMIT} from './render/wildfire-smoke.js';
const smoke=makeWildfireSmoke(()=>.5),a={x:0,y:10,z:0,plumeKey:'0,0',material:'oak_log'},eye=[0,10,0];
smoke.update([a],0,eye,false,1,0);
for(let t=.2;t<=9.01;t+=.2)smoke.update([a],t,eye,false,1,0);
assert.ok(smoke.points.length>7);assert.ok(smoke.points.some(p=>p.y>17&&p.size>1.5&&p.tint[0]>.20&&p.tint[0]<.48&&p.x>3));
const before=smoke.count;smoke.update([],11,eye);assert.ok(smoke.count>0&&smoke.count<=before);
smoke.update([],23,eye);assert.equal(smoke.count,0);assert.equal(smoke.points.length,0);
const sources=Array.from({length:10},(_,i)=>({x:i,y:10,z:0,plumeKey:''+i}));
for(let t=24;t<=70;t+=.2){smoke.update(sources,t,eye);assert.ok(smoke.count<=FIRE_SMOKE_LIMIT)}
smoke.update(sources,71,eye,true);assert.ok(smoke.count<=FIRE_SMOKE_LOW_LIMIT);
smoke.update(sources,1,eye);assert.ok(smoke.count<=5);assert.equal(smoke.clear().length,0);
console.log('Wildfire smoke: wood grey, 11–14s lifetime, >7 blocks rise, expands >1.5 blocks, drifts with wind and persists after extinguish; bounded pools.');
