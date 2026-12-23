import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const a=source.indexOf('function cpmDrawMeshFast('),z=source.indexOf('function cpmDrawMesh(',a);
assert.ok(a>0&&z>a);
class BW{constructor(j){this.j=j}}
class LV{constructor(g,i,j){Object.assign(this,{g,i,j})}}
class xV{constructor(){this.cpmSlot=0;this.cpmPacked=new Float64Array(8);this.cpmLength=0;}}
const ctx={BW,LV,xV,Tn:x=>x,T6b:x=>x,cpmReplayPool:[],cpmCaptureHead:false,$wnd:{Float64Array}};
vm.createContext(ctx);vm.runInContext(source.slice(a,z),ctx);
const random=(i)=>Math.sin(i*73.12)*1.83;
const mat=(n,keys)=>Object.fromEntries(keys.split('').map((k,i)=>[k,random(n+i)]));
const pm='gijknopqrstu',nm='gijknopqr';
for(let k=0;k<75;k++){
 const p=mat(k,pm),o=mat(k*2,nm),p2=mat(k+15,pm),o2=mat(k+31,nm);
 const quad={g:{g:random(k),i:random(k+1),j:random(k+2)},i:Array.from({length:4},(_,j)=>({g:{g:random(j+k),i:random(j+k+8),j:random(j+k+19)},i:random(j+3),j:random(j+6)}))};
 const mesh={i:[quad,quad]},stack={g:{g:p,i:o}},target=new xV();ctx.cpmCaptureHead=(k%2===0);
 const transform=k%3!==0,out=transform?new BW(new LV(new BW(target),p2,o2)):new BW(target),r=.37,g=.59,b=.83,alpha=.27;
 const expected=[];
 const normal=(m,x,y,z)=>[m.g*x+m.i*y+m.j*z,m.k*x+m.n*y+m.o*z,m.p*x+m.q*y+m.r*z];
 const point=(m,x,y,z)=>[m.g*x+m.i*y+m.j*z+m.k,m.n*x+m.o*y+m.p*z+m.q,m.r*x+m.s*y+m.t*z+m.u];
 for(const q of mesh.i){let n=normal(o,q.g.g,q.g.i,q.g.j);if(transform)n=normal(o2,...n);for(const v of q.i){let vtx=point(p,v.g.g/16,v.g.i/16,v.g.j/16);if(transform)vtx=point(p2,...vtx);expected.push(...vtx,r,g,b,alpha,v.i,v.j,...n,ctx.cpmCaptureHead?1:0);}}
 assert.equal(ctx.cpmDrawMeshFast(mesh,stack,out,r,g,b,alpha),true);assert.equal(target.cpmLength,expected.length);assert.deepEqual([...target.cpmPacked.subarray(0,target.cpmLength)],expected);
 assert.equal(ctx.cpmDrawMeshFast(mesh,stack,out,r,g,b,alpha),true);assert.deepEqual([...target.cpmPacked.subarray(0,target.cpmLength)],[...expected,...expected]);
 assert.equal(ctx.cpmDrawMeshFast({i:[{...quad,i:quad.i.slice(0,3)}]},stack,out,r,g,b,alpha),false);
 assert.equal(ctx.cpmDrawMeshFast(mesh,stack,{},r,g,b,alpha),false);
}
console.log('Native packed quad path: exact position/normal/UV/tint/head words, buffer reuse and unknown-path fallback.');
