import assert from 'node:assert/strict';
import {catalogWindow} from './ui/virtual-catalog.js';
for(const count of [0,1,4,5,6,57,1428,10000])for(const [cols,cell,gap,viewport] of [[5,46,3,513],[6,44,3,122],[3,32,3,280]]){
 const full=catalogWindow(count,cols,cell,gap,viewport,0);
 const bottom=catalogWindow(count,cols,cell,gap,viewport,Infinity);
 const last=catalogWindow(count,cols,cell,gap,viewport,1e9);
 assert.equal(full.start,0);assert.equal(last.end,count);assert.equal(full.height,Math.max(0,Math.ceil(count/cols)*(cell+gap)-gap));assert.equal(bottom.start,0);
 const seen=new Set();
 for(let y=0;y<=full.height+cell;y+=Math.max(1,viewport-3)){const a=catalogWindow(count,cols,cell,gap,viewport,y);assert.ok(a.start<=a.end&&a.end<=count);assert.equal(a.start%cols,0);assert.equal(a.top,a.start/cols*(cell+gap));assert.ok(a.end-a.start<=cols*(Math.ceil(viewport/(cell+gap))+6));for(let i=a.start;i<a.end;i++)seen.add(i);}
 assert.equal(seen.size,count);
}
assert.equal(catalogWindow(1428,5,46,3,513,-100).scroll,0);
assert.ok(catalogWindow(1428,5,46,3,513,9000).start>850);
console.log('Virtual catalog row range: all 14k+ item cases reachable, safe overscan and last partial row.');
