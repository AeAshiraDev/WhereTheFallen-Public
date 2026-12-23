import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const a=s.indexOf('function RZ('),b=s.indexOf('function SZ(',a),z=s.indexOf('wN(1328',b);
const ctx={cpmWorldDriven:true,Math,Object,Number,MZ:(p,t)=>p.g.reduceRight((v,c,i,arr)=>i===arr.length-1?c:t*v+c,0),v7b:(g,b)=>{let i=g.indexOf(b);return i>=0?i:-g.findIndex(x=>x>b)-1;},RM:x=>x,De:Error,LZ:()=>{},an:(...x)=>new Array(x[3]),Z3b:(from,start,to,offset,n)=>{for(let i=0;i<n;i++)to[offset+i]=from[start+i];},po:null,Cpc:null,bt:null,Rnc:null};
vm.createContext(ctx);vm.runInContext(s.slice(a,z)+';globalThis.evalSpline=RZ;globalThis.Spline=SZ;',ctx);let n=0;
for(const base of [-2,-1])for(const value of [0,-0,1,-1,1.25,NaN,Infinity])for(let size=2;size<40;size++){
 const knots=Array.from({length:size+1},(_,i)=>base+i),polys=Array.from({length:size},()=>({g:[value]}));const spline=new ctx.Spline(knots,polys);assert.equal(spline.cpmConstantSpline,true);
 for(let i=0;i<=size*8;i++){const t=base+i/8;assert.ok(Object.is(ctx.evalSpline(spline,t),value));n++;}
 assert.throws(()=>ctx.evalSpline(spline,base-1));assert.throws(()=>ctx.evalSpline(spline,base+size+1));
 const varying=polys.slice();varying[1]={g:[value,1]};const other=new ctx.Spline(knots,varying);assert.equal(other.cpmConstantSpline,false);const sign=polys.slice();sign[1]={g:[Object.is(value,0)?-0:0]};const different=new ctx.Spline(knots,sign);if(!Object.is(value,sign[1].g[0]))assert.equal(different.cpmConstantSpline,false);
}
console.log('constant spline exact',n);
