import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const a=source.indexOf('function ebb('),z=source.indexOf('function fbb(',a);
assert.ok(a>0&&z>a);
let calls=0;
const ctx={TWb:true,cpmWorldDriven:true,$wnd:{cpmWorldBridge:{}},bo:()=>false,cbb:()=>calls++,Tsb:()=>{},Qsb:{g:true}};
vm.createContext(ctx);vm.runInContext(source.slice(a,z),ctx);
for(const world of [false,true])for(const bridge of [false,true])for(const editor of [false,true])for(const outline of [false,true])for(const selected of [false,true])for(const live of [false,true])for(const marked of [false,true]){
 ctx.cpmWorldDriven=world;ctx.$wnd.cpmWorldBridge=bridge?{}:null;calls=0;
 const mode=marked?ctx.Qsb:{g:selected},owner={j:editor,i:{R:{g:outline}}},part={ne:()=>mode,A:null};
 ctx.ebb(owner,null,null,null,null,part,live);
 const skip=world&&bridge&&((!live&&!editor)||!((outline||editor&&marked)&&mode.g));
 assert.equal(calls,skip?0:1);
}
console.log('Native world-only editor-pick guard keeps selected outlines, editor and preview paths.');
