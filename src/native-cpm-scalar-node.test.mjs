import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=source.indexOf('function cpmCollectRootPlannedNode('),end=source.indexOf('function cpmCollectRootsOriginal(',start);
assert.ok(start>=0&&end>start);
const context=vm.createContext({$wnd:{cpmWorldIsHeadName:n=>n==='head'},mrc:'parent',Vqc:'name',brc:'skip',rU:function(g,i,j){Object.assign(this,{g,i,j})}});
vm.runInContext(source.slice(start,end),context);
const vec=(g,i,j)=>({g,i,j});const vals=[0,-0,1,-1,0.125,-0.625,NaN,Infinity,-Infinity,Number.MAX_VALUE,Number.MIN_VALUE];
let seed=987;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};const v=()=>vec(vals[rnd()%vals.length],vals[rnd()%vals.length],vals[rnd()%vals.length]);
let count=0;
for(let i=0;i<8000;i++){
 const node={K:v(),O:v(),I:v(),A:{W:v(),P:i%3?v():null},N:v(),me(){return this.N},B:!!(i%2),v:i};
 const record=()=>({node,parent:i%17,entry:{id:i%37,root:false,name:i%2?'head':'body',data:{}}});
 const a={cpmDenseNodeIds:i%2?[]:null,cpmNodeById:new Map()},b={cpmDenseNodeIds:i%2?[]:null,cpmNodeById:new Map()},x=[],y=[];
 context.cpmCollectRootPlannedNode(a,record(),x);context.cpmCollectPlannedNode(b,record(),y);
 assert.deepEqual(x,y);assert.equal(a.cpmDenseNodeIds?a.cpmDenseNodeIds[i%37]:a.cpmNodeById.get(i%37),node);assert.equal(b.cpmDenseNodeIds?b.cpmDenseNodeIds[i%37]:b.cpmNodeById.get(i%37),node);count+=Object.keys(x[0]).length;
}
let rootCalled=false;context.cpmCollectRootPlannedNode=()=>{rootCalled=true};context.cpmCollectPlannedNode({}, {node:{},entry:{root:true}}, []);assert.ok(rootCalled);
console.log('Scalar node exact special values, map/dense lookup, root fallback:',count);