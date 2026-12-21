export const soundRoot=new URL('../../assets/sounds/',import.meta.url);
export async function readSoundLibrary(){
  const res=await fetch(new URL('library.json',soundRoot),{cache:'no-store'});
  if(!res.ok)throw Error('Cannot read sound library.');
  return res.json();
}
export function soundMuted(library,kind,material){
  return Boolean(library._muted?.[kind] || library._muted?.[kind+'.'+material]);
}
export function projectSounds(){
  let library={},cache=new Map(),version=0;
  const lastClip=new Map();
  async function refresh(){
    const token=++version;
    try{
      const next=await readSoundLibrary();
      if(token!==version)return;
      library=next;
      const used=new Set(Object.values(next).flat());
      for(const key of cache.keys())if(!used.has(key))cache.delete(key);
    }catch{}
  }
  if(typeof window!=='undefined'){
    refresh();
    window.addEventListener('storage',e=>{if(e.key==='wildgrid-sounds-updated')refresh();});
    window.addEventListener('focus',refresh);
  }
  function select(kind,material){
    if(soundMuted(library,kind,material))return null;
    const surface=kind+'.'+material;
    const key=library[surface]?surface:kind;
    const clips=library[key];
    if(!clips?.length)return;
    const choices=clips.filter(file=>file!==lastClip.get(key));
    const file=choices.length?choices[Math.floor(Math.random()*choices.length)]:clips[0];
    lastClip.set(key,file);
    return file;
  }
  function load(file,ctx){
    if(!cache.has(file)){
      const pending=fetch(new URL(file,soundRoot)).then(r=>{
        if(!r.ok)throw Error('Clip unavailable');
        return r.arrayBuffer();
      }).then(bytes=>ctx.decodeAudioData(bytes));
      cache.set(file,pending);
      pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file);});
    }
    return cache.get(file);
  }
  return {select,load};
}
