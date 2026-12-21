/* Unzip off the world-render thread. Bound both entry count and expanded bytes. */
importScripts('../../vendor/jszip.min.js');
self.onmessage=async({data:{file,limit}})=>{
  try{
    const zip=await JSZip.loadAsync(await file.arrayBuffer());
    const files=Object.values(zip.files).filter(f=>!f.dir);
    if(files.length>4096)return self.postMessage(null);
    let size=0;
    const entries=[],transfer=[];
    for(const f of files){
      if(size+f.name.length*2+100+f._data.uncompressedSize>limit)return self.postMessage(null);
      const bytes=await f.async('uint8array');
      size+=f.name.length*2+100+bytes.byteLength;
      if(size>limit)return self.postMessage(null);
      entries.push([f.name,bytes]);transfer.push(bytes.buffer);
    }
    self.postMessage({entries,size},transfer);
  }catch{self.postMessage(null);}
};
