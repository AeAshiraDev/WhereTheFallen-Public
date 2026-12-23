import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../vendor/cpm-native/cpm-world-capture.js',import.meta.url),'utf8');
const context={window:{},HTMLCanvasElement:class{},Uint8Array,Uint16Array,Uint32Array,Math,Set,Map,WeakMap};
context.HTMLCanvasElement.prototype.getContext=()=>null;
vm.runInNewContext(src,context);
const bridge=context.window.cpmWorldBridge;
function brute(a,b,w,h){let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[y*w+x]!==b[y*w+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
let count=0,pixels=0,seq=1;const rand=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)/4294967296);
function test(a,b,w,h,offset=0){
 const name='dyn_test';bridge.dispose();const toBytes=x=>{const bytes=new Uint8Array(x.length*4+offset);bytes.set(new Uint8Array(x.buffer),offset);return bytes.subarray(offset);};
 bridge.texture(name,w,h,toBytes(a));const before=bridge.getTexture(name).revision;
 bridge.texture(name,w,h,toBytes(b));const t=bridge.getTexture(name),expected=brute(a,b,w,h);
 assert.deepEqual(Array.from(t.bytes),Array.from(new Uint8Array(b.buffer)));
 if(!expected)assert.equal(t.revision,before);
 else{assert.notEqual(t.revision,before);if(!offset)assert.equal(JSON.stringify(t.dirty),JSON.stringify(expected));}
 count++;pixels+=w*h;
}
for(let w=1;w<=3;w++)for(let h=1;h<=3;h++){const n=w*h,a=new Uint32Array(n),b=new Uint32Array(n);for(let mask=0;mask<2**n;mask++){for(let i=0;i<n;i++)b[i]=((mask>>i)&1)*0xff000000;test(a,b,w,h);}}
for(let i=0;i<100;i++){const w=1+Math.floor(rand()*180),h=1+Math.floor(rand()*150),a=new Uint32Array(w*h),b=a.slice();for(let j=0;j<a.length;j++)a[j]=b[j]=(rand()*0xffffffff)>>>0;for(let j=0;j<20;j++)b[Math.floor(rand()*b.length)]^=0x80abcd31;test(a,b,w,h,i%7===0?1:0);}
console.log('bridge rect/copy exact',count,pixels);
