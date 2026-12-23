import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const fn=(name,end)=>{const a=src.indexOf('function '+name+'('),b=src.indexOf(end,a);assert(a>=0&&b>a);return src.slice(a,b)};
const ctx={cpmWorldDriven:false,RM:x=>x,De:Error,an:(_a,_b,_c,n)=>new Array(n),Z3b:(a,i,b,j,n)=>{for(let k=0;k<n;k++)b[j+k]=a[i+k]},po:0,Cpc:0,bt:0,Rnc:0};
vm.createContext(ctx);
vm.runInContext([fn('LZ','function MZ'),fn('MZ','function NZ'),fn('PZ','wN(235'),fn('RZ','function SZ'),fn('SZ','wN(1328'),fn('M1b','Qn='),fn('v7b','function x7b')].join('\n'),ctx);
const buf=new DataView(new ArrayBuffer(8));function adjacent(x,dir){if(x===0)return dir*Number.MIN_VALUE;buf.setFloat64(0,x);buf.setBigUint64(0,buf.getBigUint64(0)+BigInt(x>0?dir:-dir));return buf.getFloat64(0)}
let count=0,seed=0xa283;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function check(knots,uniform){
 const polys=knots.slice(1).map((_,i)=>({g:[i,rand()*8-4,rand(),rand()]}));
 const s=new ctx.SZ(knots,polys);assert.equal(s.cpmUnitKnots,uniform);
 const times=[NaN,-0,0,Infinity,-Infinity,knots[0]-1,knots.at(-1)+1];
 for(const x of knots)times.push(adjacent(x,-1),x,adjacent(x,1));
 for(let i=0;i<400;i++)times.push(knots[0]+rand()*(knots.at(-1)-knots[0]));
 for(const t of times){const val=mode=>{ctx.cpmWorldDriven=mode;try{return {value:ctx.RZ(s,t)}}catch(e){return {error:e.message}}};assert.deepEqual(val(true),val(false),'phase '+t+' knots '+knots.length);count++;}
}
for(const base of [-2,-1])for(let n=2;n<=64;n++)check(Array.from({length:n},(_,i)=>base+i),true);
for(const vec of [[-2,-1,0,2,4],[-1,0,.2,3],[0,1,2,3],[-1,0,.9999999999999999,2]])check(vec,false);
console.log(count,'spline evaluations exact incl knots, closest floating values, signed zero, NaN and error paths');
