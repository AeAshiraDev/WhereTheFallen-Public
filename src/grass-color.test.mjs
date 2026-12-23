import assert from 'node:assert/strict';
import {grassGroundColor,softGrassSurface,grassGradient,packGrassGreen,unpackGrassGreen} from './render/grass-color.js';
assert.deepEqual(grassGroundColor([100,160,30,255,120,140,50,255,255,255,255,0]),[110,150,40]);
for(const c of [[40,90,10],[120,170,100],[100,100,100],[220,220,220]]){const p=grassGradient(c);assert.ok(p.every(rgb=>rgb.every((v,i)=>v<=c[i])));assert.deepEqual(p[0],c.map(v=>Math.round(v*.985)));assert.ok(p[15][1]<p[0][1]);}
for(const g of [.60,.82,.95,1,1.07,1.4])for(const f of [0,.01,.15,.3,1.8,3.9]){
 const p=Math.fround(packGrassGreen(g,f)),[g2,f2]=unpackGrassGreen(p);assert.ok(Math.abs(g-g2)<=1/128+.0001&&Math.abs(f-f2)<.00005);
}
const data=new Uint8ClampedArray([50,120,30,255,100,150,60,255]);const grade=softGrassSurface(data);assert.equal(grade[3],255);assert.ok(grade[1]>data[1]&&grade[5]>data[5]);assert.ok(grade[4]-grade[0]<data[4]-data[0]);
console.log('Grass palette samples ground pixels, tips at most ground tone, RGB biome tint and wind packing roundtrip.');
const {grassBladeColorScale}=await import('./render/grass-color.js');
const a=grassBladeColorScale(.775),b=grassBladeColorScale(1.225),mid=grassBladeColorScale(1);
assert.ok(a[0]<mid[0]&&b[0]>mid[0]&&b[0]/b[1]>a[0]/a[1]);assert.ok([...a,...b].every(v=>v>.70&&v<1.3));
console.log('Natural hue variation stays within muted grass palette.');
const {packGrassFace,unpackGrassFace,grassLeafSun}=await import('./render/grass-color.js');
const normalCodes=new Set();
for(let a=0;a<Math.PI*2;a+=.03125){
 const light=4+13*8+15*128,p=Math.fround(packGrassFace(light,a)),d=unpackGrassFace(p);
 assert.equal(d.light,light);assert.ok(d.normal.every(n=>n>=-1&&n<=1));normalCodes.add(p);
 const day=grassLeafSun(a,[.55,.78,.30]),dusk=grassLeafSun(a,[.9,.20,.24]);
 assert.ok(day>=0&&day<=1&&dusk>=0&&dusk<=1);
 assert.ok(Math.abs(grassLeafSun(a,[.55,.78,.30])-grassLeafSun(a+Math.PI,[.55,.78,.30]))<1e-8);
}
assert.ok(normalCodes.size>20);
assert.ok(grassLeafSun(Math.PI/2,[.9,.20,0])>grassLeafSun(0,[.9,.20,0])+.12);
console.log('Leaf orientation packed without affecting torch/sky/face values, double-sided sun response and bounded low-angle light.');
