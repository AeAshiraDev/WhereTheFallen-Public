import {FOLEY_EVENTS,FOLEY_MATERIALS,renderFoley} from '../render/world-feedback.js?v=creaturecalls1-mute1';
import {readSoundLibrary,soundRoot,soundMuted} from '../render/project-sounds.js?v=mute1';

const fixed={hurt:'soil',gloam:'soil',craft:'wood',swim:'water'};
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const status=document.querySelector('#sound-status'), rows=document.querySelector('#sound-rows');
const updates=[];
let library={},busy=false,ready=false,context,source,playToken=0;
function stop(){
  playToken++;
  if(source){source.stop();source.disconnect();source=null;}
}
async function preview(kind,material,file){
  stop();
  const token=playToken;
  context??=new AudioContext();
  await context.resume();
  let buffer;
  if(file){
    const response=await fetch(new URL(file,soundRoot));
    if(!response.ok)throw Error('Clip unavailable.');
    buffer=await context.decodeAudioData(await response.arrayBuffer());
  }else{
    const wave=renderFoley(kind,material,24000,Math.floor(Math.random()*5));
    buffer=context.createBuffer(1,wave.length,24000);buffer.copyToChannel(wave,0);
  }
  if(token!==playToken)return;
  source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.start();
}
async function appendClips(data,picks){
  if(picks.length>12||picks.some(f=>f.size>2*1024**2)||picks.reduce((n,f)=>n+f.size,0)>7*1024**2)throw Error('Choose up to 12 clips within the displayed size limits.');
  const ctx=new AudioContext();
  try{
    for(const file of picks){
      let clip;
      try{clip=await ctx.decodeAudioData(await file.arrayBuffer());}catch{throw Error('Cannot decode '+file.name);}
      if(clip.duration>15)throw Error(file.name+' exceeds 15 seconds.');
      data.append('clips[]',file);
    }
  }finally{await ctx.close();}
}
function refresh(){updates.forEach(fn=>fn());}
async function publish(key,picks,operation=picks?'save':'restore'){
  if(busy)return;
  busy=true;refresh();stop();status.textContent='Updating '+key+'...';
  try{
    const data=new FormData();
    data.set('target',key);data.set('action',operation);
    if(picks)await appendClips(data,picks);
    const response=await fetch('./sound-studio.php',{method:'POST',headers:{'X-Wildgrid-Studio':'1'},body:data});
    const result=await response.json();if(!response.ok)throw Error(result.message);
    try{localStorage.setItem('wildgrid-sounds-updated',String(Date.now()));}catch{}
    library=await readSoundLibrary();status.textContent=key+' / '+result.message;
  }catch(err){status.textContent=err.message;}finally{busy=false;refresh();}
}
function action(parent,label,handler){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.onclick=handler;parent.append(button);return button;
}
for(const kind of FOLEY_EVENTS){
  if(kind==='step'){
    for(const material of ['',...FOLEY_MATERIALS])addRow(kind,material);
  }else addRow(kind,kind.startsWith('mob_')?'':null);
}
function addRow(kind,material){
  const creature=kind.startsWith('mob_');
  const row=rows.insertRow(),name=document.createElement('th');
  name.scope='row';name.textContent=creature?kind.slice(4).replaceAll('_',' ')+' / '+(kind==='mob_brambleback'?'attack':'call'):kind==='gloam'?'Stillwatch / attack':kind.replaceAll('_',' ');row.append(name);
  const surface=document.createElement('select');
  surface.setAttribute('aria-label',kind+' surface');const surfaceCell=row.insertCell();
  surface.add(new Option('All surfaces',''));
  for(const mat of fixed[kind]?[fixed[kind]]:FOLEY_MATERIALS)surface.add(new Option(mat,mat));
  if(material===null)surfaceCell.append(surface);
  else{
    surface.value=material;
    surfaceCell.textContent=creature?'Creature':material==='leaf'?'Leaves / foliage':material||'All surfaces';
  }
  const key=()=>surface.value?kind+'.'+surface.value:kind;
  const info=row.insertCell(),actions=row.insertCell(),files=document.createElement('input');
  files.type='file';files.multiple=true;files.accept='.mp3,.ogg,.m4a,.wav';files.hidden=true;
  actions.append(files);
  let variant=0;
  const play=action(actions,'Play',()=>{
    const clips=library[key()]??library[kind];
    preview(kind,surface.value||fixed[kind]||'soil',clips?.[variant++%clips.length]).catch(err=>status.textContent=err.message);
  });
  const upload=action(actions,'Upload & replace',()=>files.click());
  const mute=action(actions,'Mute',()=>publish(key(),null,library._muted?.[key()]?'unmute':'mute'));
  const restore=action(actions,'Restore',()=>publish(key(),null));
  files.onchange=()=>{const picks=[...files.files];files.value='';if(picks.length)publish(key(),picks);};
  function update(){
    const own=library[key()],clips=own??library[kind];
    info.textContent=!ready?'Loading...':clips?(own?'Uploaded':'From all surfaces')+' / '+clips.length:'Built-in';
    surface.disabled=busy;upload.disabled=busy||!local||!ready;restore.hidden=!own;restore.disabled=upload.disabled;
    const silent=soundMuted(library,kind,surface.value);
    const parentMuted=surface.value && library._muted?.[kind];
    if(silent)info.textContent=parentMuted?'Muted / all surfaces':'No sound';
    mute.textContent=library._muted?.[key()]?'Unmute':'Mute';
    mute.disabled=upload.disabled||Boolean(parentMuted);
    play.disabled=!ready||busy||silent;
  }
  surface.onchange=()=>{variant=0;stop();update();};updates.push(update);update();
}
document.addEventListener('wildgrid-studio-tab',()=>{if(document.querySelector('#sound-panel').hidden)stop();});
readSoundLibrary().then(data=>{library=data;ready=true;refresh();if(!local)status.textContent='Open through localhost to save sounds.';})
  .catch(err=>status.textContent=err.message);
