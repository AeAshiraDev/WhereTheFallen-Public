import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=source.indexOf('function cpmRenderOriginal('),end=source.indexOf('function uyb(',start);
assert.ok(start>=0&&end>start);
class H$ {constructor(g){this.g=g}}
class cfb{sb(a){return a.A}}
class wZ{constructor(children){this.g=new H$(children.map(A=>({A})));this.i=new cfb()}dd(i){return this.i.sb(this.g.g[i])}Fb(){return this.g.g.length}Lb(){let i=0;return {Xb:()=>i<this.Fb(),Yb:()=>this.dd(i++)}}}
class nvb{constructor(name,log){this.name=name;this.log=log}$e(){return 'normal'}Ye(c,l,...col){this.log.push(['draw',this.name,l,...col])}Ze(){this.log.push(['dispose',this.name])}}
class dyb extends nvb{}
const vec=(g,i,j)=>({g,i,j});
function run(fast,flags={}){
 const log=[],stack=[{}];
 const make=(name,children=[],extra={})=>({name,u:new wZ(children),K:vec(1,2,3),O:vec(4,5,6),N:vec(1,1,1),A:{Q:vec(1,2,3),P:vec(1,1,1)},B:true,v:0xffffff,M:new nvb(name,log),...extra});
 const root=make('root',[make('head',[make('child')],{cpmFpsHead:true,F:true}),make('hidden',[make('hidden child')],{B:false}),make('hand',[],{H:'slot'}),make('rebuild',[],{Q:true,v:0x102030}),make('fallback',[],{u:{Lb:()=>({Xb:()=>false})}})]);
 const W={cpmWorldBridge:{},cpmWorldSuppressEditorOutlines:true,cpmWorldDirectRender:fast,Math,...flags};
 const ctx=vm.createContext({$wnd:W,TWb:true,cpmWorldDriven:true,aVb:{J:true,t:false},wZ,cfb,H$,nvb,dyb,cpmCaptureHead:false,Aqc:0xffffff,gpc:0xff0000,hpc:0xff00,zqc:0.0001,Tn:a=>a,bo:()=>true,ebb:()=>{},cpmHiddenSlots:n=>log.push(['hidden',n.name]),T6b:s=>s.at(-1),RS:function(){},HS:function(){},kT:function(g,i){this.g=g;this.i=i},P6b:(s,v)=>{s.push(v);log.push(['push'])},V6b:s=>{log.push(['pop']);return s.pop()},Zmc:assert.ok,uyb:(...v)=>log.push(['transform',...v.slice(0,4)]),hT:(a,...v)=>log.push(['scale',...v]),iT:(a,...v)=>log.push(['move',...v]),cpmStageBuffer:(a,b,m)=>m,Bzb:m=>'glow:'+m,ZV:(a,b,m)=>m,zvb:n=>new nvb(n.name,log)});
 vm.runInContext(source.slice(start,end),ctx);
 const guard=!!ctx.cpmCanDirectRender(root);
 const fallback=!!ctx.cpmCanDirectRender({u:{Lb(){}}});
 ctx.tyb({j:{j:{Ud:(slot,c,vis)=>log.push(['hand',slot,vis])},s:{}}},root,{g:stack},{},1,1,1,1,true,true);
 assert.equal(stack.length,1);assert.equal(ctx.cpmCaptureHead,false);assert.equal(fallback,false);
 return {guard,log};
}
const old=run(false),fast=run(true);
assert.equal(fast.guard,true);assert.deepEqual(fast.log,old.log);assert.equal(run(true,{cpmWorldSuppressEditorOutlines:false}).guard,false);assert.equal(run(true,{cpmWorldBridge:null}).guard,false);
console.log('Direct render traversal preserves branch/hidden/hand/mesh/stack order and guard');