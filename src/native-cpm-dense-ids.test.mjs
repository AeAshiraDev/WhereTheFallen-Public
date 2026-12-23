import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const s=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const a=s.indexOf('function cpmBeginNodeLookup('),z=s.indexOf('function sVb(',a);
assert.ok(a>0&&z>a);
const ctx={Map};vm.createContext(ctx);vm.runInContext(s.slice(a,z),ctx);
const o={C:0};ctx.cpmBeginNodeLookup(o);
assert.ok(Array.isArray(o.cpmDenseNodeIds));
const storage=o.cpmDenseNodeIds;
for(let frame=0;frame<100;frame++){
 o.C=frame*500;ctx.cpmBeginNodeLookup(o);
 assert.equal(o.cpmDenseNodeIds,storage);
 assert.equal(storage.length,0);
 const expected=new Map();
 for(let i=0;i<4096;i+=3){const id=(i+frame)%4096,n={i,frame};expected.set(id,n);storage[id]=n;}
 for(let id=0;id<4096;id++)assert.equal(storage[id],expected.get(id));
}
for(const C of [65536,90000,-1,NaN,Infinity,.5]){
 o.C=C;ctx.cpmBeginNodeLookup(o);assert.equal(o.cpmDenseNodeIds,null);assert.equal(storage.length,0);assert.equal(o.cpmNodeById.size,0);o.cpmNodeById.set(99999,{});
}
o.C=0;ctx.cpmBeginNodeLookup(o);assert.equal(o.cpmDenseNodeIds,storage);assert.equal(o.cpmNodeById.size,0);
console.log('Dense lookup matches Map for 409,600 sparse lookups, never returns stale frame IDs, large and invalid IDs select Map.');
