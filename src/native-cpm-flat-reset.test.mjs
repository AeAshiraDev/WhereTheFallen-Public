import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const s=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=s.indexOf('function cpmMakeResetPlan('),end=s.indexOf('function yab(',start);
assert.ok(start>=0&&end>start);
const add=s.slice(s.indexOf('function v$(a,b){'),s.indexOf('function w$(a,b){'));
const set=s.slice(s.indexOf('function E$(a,b,c){'),s.indexOf('function F$(a,b){'));
const seq=[];
const editor={u:{g:[]},q:{},B:{g:false},n:false,k:{g:[]}};
const list=(...g)=>({g});
const node=(id,kids=[],effect=true)=>({id,K:id,g:list(...kids),i:effect?id:null});
const a=node('a'),b=node('b'),root=node('root',[a,b]),second=node('second',[],false);
editor.u=list(root,second);
const recursive=(n,phase)=>{if(phase==='pre'||n.i)seq.push(phase+':'+n.id);for(const kid of n.g.g)recursive(kid,phase)};
function Fab(){}function Hab(){}
const context=vm.createContext({
 $wnd:{cpmWorldSuppressEditorOutlines:true,cpmWorldFlatResetPlan:true},cpmWorldDriven:true,aVb:{J:true,t:false,k:editor},
 Tn:x=>x,veb:(k,n)=>seq.push('pre:'+n.id),v9:i=>seq.push('post:'+i),
 Amc:(arr,x)=>arr.push(x),dn:(arr,i,x)=>{arr[i]=x},$mc:()=>{},
 dbb:()=>{},WTb:()=>{},mo:()=>{},gj:()=>{},VTb:{},Fab,Hab,x$:(ls,cb)=>{for(const n of ls.g)recursive(n,cb instanceof Fab?'pre':'post')},nab:()=>{}
});
vm.runInContext(s.slice(start,end)+add+set,context);
const p=context.cpmGetResetPlan(editor,true);
assert.equal(p.nodes.length,4);assert.equal(p.nodes[0],root);assert.equal(p.nodes[1],a);assert.equal(p.nodes[2],b);assert.equal(p.nodes[3],second);
assert.equal(context.cpmGetResetPlan(editor,true),p);
context.xab(editor);assert.deepEqual(seq,['pre:root','pre:a','pre:b','pre:second','post:root','post:a','post:b']);
seq.length=0;
const c=node('c');context.v$(root.g,c);assert.equal(p.invalid,true);const rebuilt=context.cpmGetResetPlan(editor,true);assert.equal(rebuilt.nodes.at(-2),c);
const replacement=node('replacement');context.E$(root.g,0,replacement);assert.equal(rebuilt.invalid,true);assert.equal(context.cpmGetResetPlan(editor,true).nodes[1],replacement);
editor.n=true;editor.k.g=[1];
context.nab=()=>{context.v$(root.g,node('queued'));editor.k.g=[];};
context.xab(editor);
assert.deepEqual(seq,['pre:root','pre:replacement','pre:b','pre:c','pre:second','post:root','post:replacement','post:b','post:c','post:queued']);
assert.equal(editor.cpmFlatResetPlan,null);
seq.length=0;context.$wnd.cpmWorldFlatResetPlan=false;context.nab=()=>{};context.xab(editor);
assert.deepEqual(seq,['pre:root','pre:replacement','pre:b','pre:c','pre:queued','pre:second','post:root','post:replacement','post:b','post:c','post:queued']);
context.$wnd.cpmWorldFlatResetPlan=true;context.aVb.t=true;assert.equal(context.cpmGetResetPlan(editor,true),null);
context.aVb.t=false;context.aVb.J=false;assert.equal(context.cpmGetResetPlan(editor,true),null);
const cycle=node('cycle');cycle.g.g.push(cycle);
assert.equal(context.cpmMakeResetPlan({u:list(cycle)}),null);
console.log('Flat reset exact order, mutable lists, queued callback, editor fallback and cycle cap passed');