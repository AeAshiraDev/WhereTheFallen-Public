import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
let trace=[],alloc=0;
const context={cpmWorldDriven:true,$wnd:{cpmWorldFastNodeCollector:true},Tn:(v,t)=>{assert.equal(t,37);return v},veb:(k,n)=>trace.push('pre:'+n.id),v9:i=>trace.push('post:'+i),
 x$:(a,b)=>{const d=a.g,len=d.length;for(let i=0;i<len;i++)b.Ec(d[i]);},dgb:function(){alloc++;this.Ec=a=>context.Rfb(a);},bgb:function(){alloc++;this.Ec=a=>context.Sfb(a);}};
vm.createContext(context);
const a=source.indexOf('function Rfb(a){'),z=source.indexOf('function Tfb(',a);
vm.runInContext(source.slice(a,z),context);
const tree=[];for(let i=0;i<64;i++)tree.push({id:i,i:i%3===0?i+1:null,K:i,g:{g:[]}});for(let i=1;i<tree.length;i++)tree[Math.floor((i-1)/3)].g.g.push(tree[i]);
for(const fast of [false,true]){context.cpmWorldDriven=fast;trace=[];alloc=0;context.Sfb(tree[0]);context.Rfb(tree[0]);if(!fast){context.reference=trace.slice();assert.equal(alloc,128);}else{assert.deepEqual(trace,context.reference);assert.equal(alloc,0);}}
context.$wnd.cpmWorldFastNodeCollector=false;trace=[];alloc=0;context.Sfb(tree[0]);context.Rfb(tree[0]);assert.deepEqual(trace,context.reference);assert.equal(alloc,128);
console.log('Ordered pre/post callbacks identical; no temporary recursive callbacks in world capture');
