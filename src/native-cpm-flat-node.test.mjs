import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const text=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=text.indexOf('function cpmCollectWorldNodes('),end=text.indexOf('function sVb(',start);
assert.ok(start>=0&&end>start);
let original=0,planned=0,resets=0,boom=false;
const root={g:[{id:7,pose:3},{id:8,pose:4}]};
function resetFor(root){return {root,rootArray:root.g,rootLength:root.g.length,invalid:false};}
const b={J:true,t:false,p:1,k:{u:root,cpmFlatResetPlan:resetFor(root)}},def={};
const context=vm.createContext({
 $wnd:{cpmWorldFlatNodePlan:true,cpmWorldSuppressEditorOutlines:true},
 cpmFastNodes:()=>true,cpmBeginNodeLookup:b=>{resets++;b.lookup=new Map()},
 cpmCollectRootsOriginal:(b,c,out)=>{original++;if(boom)throw Error('bad root');for(const n of b.k.u.g){
  const record={node:n,parent:-1,entry:{id:n.id}};if(b.cpmBuildingCollector)b.cpmBuildingCollector.push(record);
  out.push(n.pose);b.lookup.set(n.id,n);
 }},
 cpmCollectPlannedNode:(b,rec,out)=>{planned++;out.push(rec.node.pose);b.lookup.set(rec.entry.id,rec.node)}
});
vm.runInContext(text.slice(start,end),context);
function collect(c=def){const out=[];context.cpmCollectWorldNodes(b,c,out);return out;}
assert.deepEqual(collect(),[3,4]);assert.equal(original,1);assert.equal(planned,0);assert.equal(b.cpmBuildingCollector,null);
root.g[0].pose=99;assert.deepEqual(collect(),[99,4]);assert.equal(original,1);assert.equal(planned,2);
assert.equal(b.lookup.get(7),root.g[0]);assert.equal(resets,2);
b.k.cpmFlatResetPlan.invalid=true;root.g.push({id:9,pose:5});assert.deepEqual(collect(),[99,4,5]);assert.equal(b.cpmRenderedPlan,null);
b.k.cpmFlatResetPlan=resetFor(root);collect();assert.equal(original,3);collect();assert.equal(planned,5);
collect({});assert.equal(original,4);b.p++;collect();assert.equal(original,5);
root.g=[{id:10,pose:8}];assert.deepEqual(collect(),[8]);assert.equal(b.cpmRenderedPlan,null);
b.k.cpmFlatResetPlan=resetFor(root);collect();context.$wnd.cpmWorldFlatNodePlan=false;collect();assert.equal(b.cpmRenderedPlan,null);
context.$wnd.cpmWorldFlatNodePlan=true;b.t=true;collect();assert.equal(b.cpmRenderedPlan,null);
b.t=false;boom=true;assert.throws(()=>collect(),/bad root/);assert.equal(b.cpmBuildingCollector,null);
console.log('Flat node plan dynamic pose, load/definition/root invalidation, lookup refresh and fallback passed');