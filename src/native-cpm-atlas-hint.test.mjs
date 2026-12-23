import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../vendor/cpm-native/cpm-world-capture.js',import.meta.url),'utf8');
const start=source.indexOf('function dirtyPixels('),end=source.indexOf('const compactIndices',start);
const {dirtyPixels,dirtyPixelsIn}=new Function(source.slice(start,end)+'return {dirtyPixels,dirtyPixelsIn}')();
let seed=123456789;
const rnd=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
for(let i=0;i<12000;i++){
 const w=1+rnd(43),h=1+rnd(39),size=w*h,old=new Uint32Array(size);
 for(let j=0;j<size;j++)old[j]=rnd(0xffffffff);
 const img=old.slice(),rects=[];
 const n=rnd(12);
 for(let j=0;j<n;j++){
   const x=rnd(w),y=rnd(h),x1=x+1+rnd(w-x),y1=y+1+rnd(h-y);
   rects.push([x,y,x1,y1]);
   for(let yy=y;yy<y1;yy++)for(let xx=x;xx<x1;xx++)if(rnd(4)===0)img[yy*w+xx]=rnd(0xffffffff);
 }
 const a=new Uint8Array(old.buffer),b=new Uint8Array(img.buffer);
 assert.deepEqual(dirtyPixelsIn(a,b,w,h,rects),dirtyPixels(a,b,w,h));
}
const native=readFileSync(new URL('../vendor/cpm-native/cpm-viewer.js',import.meta.url),'utf8');
const s=native.indexOf('var cpmAtlasOwners='),e=native.indexOf('function C_(a,b)',s);
const cx=vm.createContext({$wnd:{WeakMap,cpmWorldSuppressEditorOutlines:true},TWb:true,cpmWorldDriven:true});
vm.runInContext(native.slice(s,e),cx);
const image={j:16,i:16,g:new Uint32Array(256)},tex={g:image,i:false},provider={k:tex};
const anim={t:{g:-2,i:3},s:{g:5,i:4}},anim2={t:{g:10,i:12},s:{g:8,i:8}};
cx.cpmMarkAnimationDirty(provider,anim);
assert.deepEqual(JSON.parse(JSON.stringify(tex.cpmAnimDirty)),{x0:0,y0:3,x1:3,y1:7,regions:[[0,3,3,7]]});
cx.cpmMarkAnimationDirty(provider,anim2);
assert.deepEqual(JSON.parse(JSON.stringify(tex.cpmAnimDirty.regions)),[[0,3,3,7],[10,12,16,16]]);
cx.cpmInvalidateAtlasImage(image);assert.equal(tex.cpmAnimDirty,null);assert.equal(tex.cpmUnknownAtlas,true);
tex.i=false;cx.cpmMarkAnimationDirty(provider,anim);assert.equal(tex.cpmAnimDirty,null);
tex.i=false;tex.cpmUnknownAtlas=false;cx.cpmMarkAnimationDirty(provider,anim);assert.ok(tex.cpmAnimDirty);
const alias={g:{...image},i:false};assert.equal(cx.cpmRegisterAtlasOwner(alias),false);assert.equal(tex.cpmAnimDirty,null);cx.cpmMarkAnimationDirty({k:alias},anim);assert.equal(alias.cpmAnimDirty,null);
const unknown={g:{j:16,i:16,g:new Uint32Array(256)},i:true};cx.cpmMarkAnimationDirty({k:unknown},anim);assert.equal(unknown.cpmAnimDirty,null);
const editor={g:{j:16,i:16,g:new Uint32Array(256)},i:false};cx.$wnd.cpmWorldSuppressEditorOutlines=false;cx.cpmMarkAnimationDirty({k:editor},anim);assert.equal(editor.cpmAnimDirty,null);assert.equal(editor.i,true);
console.log('12,000 exact dirty rectangles and clipping/alias/unknown flag cases passed');