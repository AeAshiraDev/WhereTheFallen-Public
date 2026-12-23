import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
function fn(name){const at=src.indexOf('function '+name+'('),start=src.indexOf('{',at);assert(at>=0);let i=start+1,n=1;while(n&&i<src.length){if(src[i]==='{')n++;else if(src[i]==='}')n--;i++}assert.equal(n,0);return src.slice(at,i)}
let alloc=0;const Gpc=Math.PI/180,Aqc=0xffffff;
function sU(a){alloc++;this.g=a.g;this.i=a.i;this.j=a.j;}
function xT(a,b){alloc++;this.g=a.g;this.i=a.i;this.j=a.j;if(b){this.g*=Gpc;this.i*=Gpc;this.j*=Gpc}}
function _eb(){};
const ctx={sU,xT,Gpc,Aqc,_eb,cpmWorldDriven:true,$wnd:{cpmWorldFastNodeCollector:true}};
vm.createContext(ctx);vm.runInContext(['cpmRestReset','cpmCanRestReset','Ueb'].map(fn).join('\n'),ctx);
_eb.prototype.lc=ctx.Ueb;
const vec=(g,i,j)=>({g,i,j});let seed=0x936;function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function authored(){const a={B:false,I:true,t:false,J:1,Q:vec(0,1,2),U:vec(0,10,-20),S:vec(0,0,0),V:vec(1,1,1),T:0xff1234,C:true,M:false,n:{n:false,q:{j:false}},q:false,D:{},p:{},o:false,r:{}};a.A=new _eb();a.A.A=a;return a;}
const ref=authored(),fast=authored(),direct=authored();
function old(a){a.A.L=a.B;a.X=a.I?a.t?-a.J:a.J:0;a.A.lc();a.A.B=a.C&&(!a.n.n||!a.M)&&!a.n.q.j;a.A.O=new xT(a.U,true);a.A.F=a.q;a.A.P=a.D;a.A.D=a.p;a.A.C=a.o;a.A.H=a.r}
const values=c=>[c.L,c.v,c.B,c.F,c.P,c.D,c.C,c.H,...['I','O','K','N'].flatMap(k=>[c[k]?.g,c[k]?.i,c[k]?.j])];let total=0,acOld=0,acDirect=0,acReuse=0;
for(let i=0;i<10000;i++){
 const data={B:i%2===0,I:i%3===0,t:i%7===0,J:i%5,Q:i%23?vec(r(),r(),-0):null,U:vec(r()*360-180,0,r()*180),S:i%29?vec(r(),r(),r()):null,V:i%37?vec(r(),r(),r()):null,T:i%256,C:i%5===0,M:i%7===0,n:{n:i%19===0,q:{j:i%11===0}},q:i%6===0,D:{id:i},p:{id:i},o:i%4===0,r:{id:i}};
 for(const a of [ref,fast,direct])Object.assign(a,data);
 assert.equal(ctx.cpmCanRestReset(fast),true);
 alloc=0;old(ref);acOld+=alloc;alloc=0;ctx.cpmRestReset(direct);acDirect+=alloc;alloc=0;ctx.cpmRestReset(fast);acReuse+=alloc;
 assert.deepEqual(values(fast.A),values(ref.A));assert.deepEqual(values(direct.A),values(ref.A));assert.equal(fast.X,ref.X);
 // Dynamic animation overwrites owned current pose; model source is unchanged.
 for(const a of [ref,fast,direct])for(const field of ['I','O','K','N']){if(a.A[field]){assert.notEqual(a.A[field],a.Q);assert.notEqual(a.A[field],a.U);assert.notEqual(a.A[field],a.S);assert.notEqual(a.A[field],a.V);a.A[field].g+=.23;a.A[field].j-=1.5;}}
 total++;
}
ctx.cpmWorldDriven=false;assert.equal(ctx.cpmCanRestReset(fast),false);ctx.cpmWorldDriven=true;fast.A.lc=()=>{};assert.equal(ctx.cpmCanRestReset(fast),false);
assert.equal(acOld-acDirect,total);assert.equal(acReuse,acDirect);console.log(total,'rest resets exact; allocations',acOld,acDirect);
