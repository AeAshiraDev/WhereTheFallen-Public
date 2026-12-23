import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const a=s.indexOf('function cpmCollectNodeFast'),z=s.indexOf('function cVb(',a);assert.ok(a>0&&z>a);
const vec=(g,i,j)=>({g,i,j});let assigned=0,heads=0;
class _Vb{constructor(a){this.make=()=>({g:++assigned})}}class bWb{constructor(){this.make=()=>({})}}
const ctx={WeakMap,Map,_Vb,bWb,Tn:x=>x,adc:(m,k,ctor)=>{if(!m.has(k))m.set(k,ctor.make());return m.get(k)},bo:()=>false,$n:x=>x,Li:(m,k,def)=>m.get(k)??def,q2b:x=>x,rU:function(g,i,j){Object.assign(this,{g,i,j})},mrc:'parent',Vqc:'name',brc:'selected',cpmWorldDriven:true,$wnd:{cpmWorldFastNodeCollector:true,cpmWorldIsHeadName:n=>{heads++;return n.includes('Head')}},cpmCollectNodeOld:()=>{throw Error('unexpected fallback')}};
vm.createContext(ctx);vm.runInContext(s.slice(a,z),ctx);
const child={K:vec(1,2,3),O:vec(.1,.2,.3),A:{W:vec(4,5,6),P:vec(2,1,.5)},I:vec(0,1,2),B:true,v:0xffaacc,me(){return vec(1,1,1)}};
function tree(child){return {Lb(){let n=0;return {Xb:()=>n===0,Yb:()=>{n++;return child}}}}}
const parent={...child,u:tree(child)},owner={p:1,J:true,r:new Map(),D:new Map(),B:new Map([[parent,'Head'],[child,'Eye']]),cpmNodeById:new Map()};
function collect(){owner.cpmNodeById.clear();const out=[];ctx.bVb(owner,parent,-1,out,0);return out.map(x=>({...x}));}
let x=collect();assert.equal(x.length,2);assert.equal(x[0].name,'Head');assert.equal(x[1].parent,x[0].id);assert.equal(x[1].sx,8);assert.equal(x[1].sz,3);assert.equal(assigned,2);assert.equal(heads,2);assert.equal(owner.cpmNodeById.get(x[1].id),child);
child.K=vec(9,8,7);child.B=false;child.v=1;let y=collect();assert.equal(y[1].id,x[1].id);assert.equal(y[1].px,9);assert.equal(y[1].visible,false);assert.equal(y[1].color,1);assert.equal(assigned,2);assert.equal(heads,2);
owner.p++;owner.r.clear();owner.D.clear();owner.B.set(child,'NewName');let z2=collect();assert.notEqual(z2[1].id,x[1].id);assert.equal(z2[1].name,'NewName');assert.equal(heads,4);assert.equal(owner.cpmNodeById.get(z2[1].id),child);
console.log('CPM node IDs/names cached by loaded generation, live pose/visibility/tint retained; direct map correct.');
