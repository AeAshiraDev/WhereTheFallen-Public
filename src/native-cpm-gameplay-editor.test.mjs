import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const text=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=text.indexOf('function ebb(a,b,c,d,e,f,g){'),end=text.indexOf('function fbb(',start);
assert.ok(start>=0&&end>start);
const code=text.slice(start,end);
function check({fast=true,world=true,bridge=true,flag,selected=true,editorFlag=true,visible=true,editing=false}){
 let reads=0,draws=0;
 const context=vm.createContext({
   TWb:fast,cpmWorldDriven:world,$wnd:{cpmWorldBridge:bridge?{}:null,cpmWorldSuppressEditorOutlines:flag},
   bo:()=>false,cbb:()=>{draws++},Tsb:()=>{},Qsb:{}
 });
 vm.runInContext(code,context);
 context.ebb({j:editing,i:{R:{g:editorFlag}}},null,null,null,null,{ne(){reads++;return {g:selected}}},visible);
 return {reads,draws};
}
assert.deepEqual(check({flag:true}),{reads:0,draws:0});
assert.deepEqual(check({flag:false}),{reads:1,draws:1});
assert.deepEqual(check({flag:undefined}),{reads:1,draws:1}); // capture-only / independent viewer opt-in absent
assert.deepEqual(check({flag:1}),{reads:1,draws:1});
assert.deepEqual(check({flag:true,world:false}),{reads:0,draws:1});
assert.deepEqual(check({flag:true,fast:false}),{reads:0,draws:1});
assert.deepEqual(check({flag:true,bridge:false}),{reads:0,draws:1});
assert.deepEqual(check({flag:false,selected:false}),{reads:1,draws:0});
assert.deepEqual(check({flag:false,editorFlag:false}),{reads:1,draws:0});
assert.deepEqual(check({flag:false,visible:false}),{reads:0,draws:0});
console.log('Gameplay editor outline gate passed all 10 cases');