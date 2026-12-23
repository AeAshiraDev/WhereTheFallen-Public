import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const s=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const start=s.indexOf('function cpmCurveNumber('),end=s.indexOf('function Tdb(',start);assert.ok(start>=0&&end>start);
class A5{constructor(g){this.g=g}Jd(x){if(this.g.cpmConstantSpline)return this.g.cpmConstantValue;const c=Math.floor(x)-this.g.g[0],p=this.g.j[c].g,t=x-this.g.g[c];let v=p.at(-1);for(let j=p.length-2;j>=0;j--)v=t*v+p[j];return v}}
class D5 extends A5{};class r5{constructor(g){this.g=g}Jd(x){return this.g[Math.floor(x)%this.g.length]}}class u5 extends r5{}class x5 extends r5{}class G5 extends r5{}class J5 extends r5{}
const ctx=vm.createContext({A5,D5,r5,u5,x5,G5,J5,Tn:x=>x});vm.runInContext(s.slice(start,end),ctx);
const constCurve=v=>new A5({cpmUnitKnots:true,cpmConstantSpline:true,cpmConstantValue:v,g:[-1,0,1,2],i:3,j:[{g:[v]},{g:[v]},{g:[v]}]});
const spline=()=>new D5({cpmUnitKnots:true,cpmConstantSpline:false,g:[-2,-1,0,1,2],i:4,j:Array.from({length:4},()=>({g:[1,2,3,4]}))});
const row=()=>[constCurve(0),constCurve(-0),constCurve(0),constCurve(1),constCurve(1),spline(),spline(),new x5([1,2]),new x5([1,2]),new x5([2,1]),new r5([1,2]),new r5([1,2])];
const parts=[{},{}],track={i:{Fb:()=>parts.length,dd:i=>parts[i]},u:[row(),row()]};
const plan=ctx.cpmTrackCurvePlan(track);assert.equal(plan.curves.length,7);assert.equal(ctx.cpmTrackCurvePlan(track),plan);
let checks=0;for(let k=0;k<2000;k++){const t=k/1000;const v=plan.curves.map(c=>c.Jd(t));for(let i=0;i<2;i++)for(let j=0;j<12;j++){assert.ok(Object.is(v[plan.rows[i][j]],track.u[i][j].Jd(t)));checks++;}}
track.u=[row(),row()];assert.notEqual(ctx.cpmTrackCurvePlan(track),plan);assert.equal(ctx.cpmCurveSignature(null),null);assert.notEqual(ctx.cpmCurveSignature(constCurve(0)),ctx.cpmCurveSignature(constCurve(-0)));assert.notEqual(ctx.cpmCurveSignature(new x5([1,2])),ctx.cpmCurveSignature(new r5([1,2])));track.u=[row(),row()];track.u[0][0]={Jd:()=>0,g:[0]};assert.equal(ctx.cpmTrackCurvePlan(track),null);
console.log('Curve dedup precise signed zeros, interpolation type, exact values and invalidation:',checks);