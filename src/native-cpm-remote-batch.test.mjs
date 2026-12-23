import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('./multiplayer/remote-avatars.js',import.meta.url),'utf8');
const a=source.indexOf('export function prepareRemotePaletteBatch('),z=source.indexOf('export function createRemoteAvatars(',a);
assert.ok(a>=0&&z>a);
let calls=[],active=false,batches=0;
const ctx={withDirectPaletteUploadBatch(gl,fn){assert.equal(active,false);active=true;batches++;try{return fn();}finally{active=false;}}};
vm.createContext(ctx);vm.runInContext(source.slice(a,z).replace('export function','function'),ctx);
function renderer(id,pending=true){return {id,pending,needsPrepareRender(){return this.pending},prepareRender(){assert.equal(active,true);calls.push(this.id);this.pending=false;}};}
const gl={texStorage3D(){}},visible=renderer('visible'),outside=renderer('outside'),shadowOnly=renderer('shadow'),near=renderer('near'),local=renderer('local'),stale=renderer('stale',false);
const draws=[{renderer:visible},{renderer:outside,outside:true,shadow:false},{renderer:shadowOnly,outside:true,shadow:true},{renderer:near,nearSelf:true,shadow:true},{renderer:stale},{renderer:visible}];
assert.equal(ctx.prepareRemotePaletteBatch(gl,draws),0);assert.deepEqual(calls,[]);
assert.equal(ctx.prepareRemotePaletteBatch(gl,draws,{local}),2);assert.deepEqual(calls,['local','visible']);
assert.equal(ctx.prepareRemotePaletteBatch(gl,draws,{shadow:true,local}),2);assert.deepEqual(calls,['local','visible','shadow','near']);
assert.equal(ctx.prepareRemotePaletteBatch(gl,draws,{shadow:true}),0);
assert.equal(ctx.prepareRemotePaletteBatch({},draws,{shadow:true,local}),0);
assert.equal(outside.pending,true);assert.equal(batches,2);
console.log('Remote batch includes only pending color/shadow actors and eligible local model; dedup, single, legacy and WebGL1 fallback passed.');
