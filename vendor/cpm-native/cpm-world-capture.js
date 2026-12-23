// Native CPM 0.6.27 preview -> local vertex/texture snapshots. No file uploads.
(() => {
  const textures = new Map(), bindings = new WeakMap(), contexts = new Set();
  const canvasPrototype = HTMLCanvasElement.prototype, getContext = canvasPrototype.getContext;
  canvasPrototype.getContext = function(type, ...args) {
    const context = getContext.call(this, type, ...args);
    if (context && /^(?:experimental-)?webgl2?$/.test(type)) contexts.add(context);
    return context;
  };
  let pending = [], frame = [], spare = [], revision = 0, textureRevision = 0, budget = 0, valid = true, textureBytes = 0;
  let rightHand=null,leftHand=null;
  function samePixels(a,b){
    if(a.byteLength!==b.byteLength)return false;
    if((a.byteOffset|b.byteOffset|a.byteLength)&3){
      for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;
    }else{
      const x=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
      const y=new Uint32Array(b.buffer,b.byteOffset,b.byteLength/4);
      for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;
    }
    return true;
  }
  // Native pixels are little-endian RGBA in a Uint32Array. R and B no
  // longer need to be swapped to ARGB and back for each interpolated texel.
  function interpolateAtlas(dest,src,dx,dy,w,h,sx,sy,phase,horizontal,count){
    if(!dest?.g||!src?.g||!count||!Number.isFinite(phase)||phase<0||w<1||h<1)return false;
    const i=Math.floor(phase),a=1-(phase-i),b=1-a,j=(i+1)%count;
    const x1=sx+(horizontal?w*i:0),x2=sx+(horizontal?w*j:0),
      y1=sy+(horizontal?0:h*i),y2=sy+(horizontal?0:h*j);
    const x0=Math.max(0,-dx,-x1,-x2),y0=Math.max(0,-dy,-y1,-y2),
      xe=Math.min(w,dest.j-dx,src.j-x1,src.j-x2),ye=Math.min(h,dest.i-dy,src.i-y1,src.i-y2);
    if(x0>=xe||y0>=ye)return true;
    const dst=dest.g,data=src.g;
    const overlap=(x,y)=>Math.abs(dx-x)<w&&Math.abs(dy-y)<h;
    // An in-place overlap can depend on the original column-major write order.
    if(dst.buffer===data.buffer&&(overlap(x1,y1)||overlap(x2,y2)))return false;
    for(let y=y0;y<ye;y++){
      let di=(dy+y)*dest.j+dx+x0,sa=(y1+y)*src.j+x1+x0,sb=(y2+y)*src.j+x2+x0;
      for(let x=x0;x<xe;x++,di++,sa++,sb++){
        const p=data[sa],q=data[sb];
        const r=(a*(p&255)+b*(q&255))|0,
          g=(a*((p>>>8)&255)+b*((q>>>8)&255))|0,
          z=(a*((p>>>16)&255)+b*((q>>>16)&255))|0;
        dst[di]=(p&0xff000000)|(z<<16)|(g<<8)|r;
      }
    }
    return true;
  }
  // Find the true dirty rectangle. Keep a complete CPU copy for context
  // restore and for a renderer which missed one or more revisions.
    // Find the vertical extent first, then only scan outside the horizontal extent already proven dirty.
function dirtyPixels(old,image,w,h){
    const a=new Uint32Array(old.buffer,old.byteOffset,w*h),b=new Uint32Array(image.buffer,image.byteOffset,w*h);
    const size=w*h;let lo=0;while(lo<size&&a[lo]===b[lo])lo++;if(lo===size)return null;
    let hi=size-1;while(hi>lo&&a[hi]===b[hi])hi--;
    const y0=Math.floor(lo/w),y1=Math.floor(hi/w);
    let x0=Math.min(lo%w,hi%w),x1=Math.max(lo%w,hi%w);
    for(let y=y0,row=y0*w;y<=y1&&(x0>0||x1<w-1);y++,row+=w){
      let l=row,limit=row+x0;
      while(l<limit&&a[l]===b[l])l++;
      if(l<limit)x0=l-row;
      let r=row+w-1;limit=row+x1;
      while(r>limit&&a[r]===b[r])r--;
      if(r>limit)x1=r-row;
    }
    return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
  }

  // Exact dirty extent within proven destination regions. Existing full comparison is the fallback.
  function dirtyPixelsIn(old,image,w,h,rects){
    const a=new Uint32Array(old.buffer,old.byteOffset,w*h),b=new Uint32Array(image.buffer,image.byteOffset,w*h);
    let x0=w,y0=h,x1=-1,y1=-1;
    for(const r of rects){
      for(let y=r[1],row=r[1]*w;y<r[3];y++,row+=w){
        let l=row+r[0],end=row+r[2],q=end-1;
        while(l<end&&a[l]===b[l])l++;
        if(l===end)continue;
        while(q>l&&a[q]===b[q])q--;
        x0=Math.min(x0,l-row);x1=Math.max(x1,q-row);y0=Math.min(y0,y);y1=Math.max(y1,y);
      }
    }
    return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
  }

  const compactIndices=new WeakMap();
  window.cpmWorldBridge = {
    interpolateAtlas,
    dispose() {
      canvasPrototype.getContext = getContext;
      for (const gl of contexts) gl.getExtension('WEBGL_lose_context')?.loseContext();
      contexts.clear(); textures.clear(); textureBytes = 0; pending = []; frame = []; spare = []; rightHand=null,leftHand=null;
    },
    begin() { pending = []; budget = 0; valid = true; rightHand=null,leftHand=null; },
    captureHand(left,matrix,custom,frame=null){ const hand={matrix,custom,frame};if(left)leftHand=hand;else rightHand=hand; },
    bind(stage, name) { bindings.set(stage, name); },
    texture(name, width, height, bytes,hint) {
      if (width < 1 || height < 1 || width > 4096 || height > 4096 || bytes.length < width * height * 4) return;
      if (textures.size >= 64 && !textures.has(name)) return;
      const size=width*height*4, old=textures.get(name), oldSize=old?.bytes.length??0;
      const rgba=bytes.subarray(0,size);
      if(old?.width===width&&old.height===height){
        if((old.bytes.byteOffset|rgba.byteOffset)&3){if(samePixels(old.bytes,rgba))return;}
        else{
          const dirty=hint&&old.source===bytes.buffer?dirtyPixelsIn(old.bytes,rgba,width,height,hint.regions??[[hint.x0,hint.y0,hint.x1,hint.y1]]):dirtyPixels(old.bytes,rgba,width,height);old.source=bytes.buffer;
          if(!dirty)return;
          for(let y=dirty.y;y<dirty.y+dirty.h;y++){
            const start=(y*width+dirty.x)*4;
            old.bytes.set(rgba.subarray(start,start+dirty.w*4),start);
          }
          old.previousRevision=old.revision;old.revision=++textureRevision;old.dirty=dirty;
          return;
        }
      }
      if (textureBytes - oldSize + size > 48 * 1024 * 1024) return;
      textureBytes += size - oldSize;
      textures.set(name, { width, height, bytes: bytes.slice(0, size), source:bytes.buffer, revision: ++textureRevision });
    },
    draw(stage, vertices, indices, stride, textured, uv, color, glow, primitiveSize, headRanges) {
      const key = textured ? bindings.get(stage) : null;
      if (primitiveSize !== 4 || (key?.endsWith('/gui/area.png') || key?.endsWith('/gui/base.png'))) return;
      if (!valid || (budget += vertices.byteLength + indices.byteLength) > 32 * 1024 * 1024) { valid = false; return; }
      // The live renderer consumes each snapshot synchronously. Keep the two most recent stores
      // separate so a new capture cannot modify the frame the host is reading.
      const old=window.cpmWorldReuse?spare[pending.length]:null;
      const points=old?.vertices?.length===vertices.length?old.vertices:vertices.slice();
      const order=old?.vertices&&old.indices.length===indices.length?old.indices:indices.slice();
      if(points===old?.vertices)points.set(vertices);
      if(order===old?.indices)order.set(indices);
      pending.push({ vertices: points, indices: order, stride, key, uv, color, glow, headRanges:headRanges?.slice()??null });
    },
    drawCompact(stage,palette,quadOrder,stride,textured,uv,color,glow){
      const key=textured?bindings.get(stage):null;
      if(key?.endsWith('/gui/area.png')||key?.endsWith('/gui/base.png'))return true;
      const count=palette.vertices,quads=count/4,len=quads*quadOrder.length;
      if(!valid||(budget+=count*stride*4+len*2)>32*1024*1024){valid=false;return true;}
      let cache=compactIndices.get(stage);if(!cache||cache.length!==len){cache=new Uint16Array(len);for(let q=0;q<quads;q++)for(let j=0;j<quadOrder.length;j++)cache[q*quadOrder.length+j]=quadOrder[j]+q*4;compactIndices.set(stage,cache);}
      const spans=[];let idx=0;
      for(const c of palette.commands){const stop=idx+c.spec.vertices/4*quadOrder.length;if(stop>idx&&(palette.oldHead||c.head)){if(spans.length&&spans.at(-1)===idx)spans[spans.length-1]=stop;else spans.push(idx,stop);}idx=stop;}
      pending.push({vertices:null,vertexCount:count,indices:cache,stride,key,uv,color,glow,headRanges:spans.length?spans:null,palette});
      return true;
    },
    end() { if(window.cpmWorldReuse)spare=frame;frame = valid ? pending : []; revision++; },
    snapshot() { return { frame, revision, rightHand, leftHand }; },
    getTexture(key) { return textures.get(key); },
  };
})();