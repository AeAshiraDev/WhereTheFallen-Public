import './sound-studio.js?v=creaturecalls1-mute1';
import {ART_MODELS,isArtBlock} from '../art/asset-overrides.js?v=allshape1-forge3';
import {createModelThumbnail} from '../art/model-thumbnail.js?v=models1';
import {fixtureStyle} from '../survival/architecture.js?v=furnitureuv1';
import {initAssetWorkshop} from '../art/asset-workshop.js?v=studiocatalog1';
import {readPreviewModel,decodePreviewTexture} from '../art/bbmodel-preview.js?v=2';
import {readMobModel,installMobModel,resetMobModel,watchMobModel,announceMobModel} from '../mobs/mob-model-store.js?v=studiocatalog1';
import {makeMobModelRenderer} from '../mobs/mob-model-render.js?v=mobglow1';
import {MOB_ART,defaultMobSource,mobFile,readMobArtManifest,publishedMobSource,cleanMobArtManifest} from '../mobs/mob-rig.js?v=studiocatalog1';
import {ANOMALY_FIELDS} from '../mobs/anomaly-field.js?v=field3';
const $=id=>document.getElementById(id),canvas=$('stage'),status=$('status');
for(const [label,isAnomaly] of [['Original mobs',false],['Anomalies',true]]){
 const group=document.createElement('optgroup');group.label=label;
 for(const [id,art] of Object.entries(MOB_ART))if(Object.hasOwn(ANOMALY_FIELDS,id)===isAnomaly)group.append(new Option(art.name,id));
 $('specimen').append(group);
}
$('specimen').value='stillwatch';
let activeTab='asset';
const tabs=[$('asset-tab'),$('sound-tab'),$('mob-tab')];
function activateTab(tab,focus=false){
 activeTab=tab;
 const assets=tab==='asset';
 $('workshop').hidden=!assets;$('mob-panel').hidden=tab!=='mob';$('sound-panel').hidden=tab!=='sound';
 $(assets?'asset-stage-host':'mob-stage-host').append($('studio-scene'));
 $('scene-asset-zoom').hidden=!assets;
 tabs.forEach((button,i)=>{const selected=button.id===tab+'-tab';button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;if(selected&&focus)button.focus();});
 document.dispatchEvent(new Event('wildgrid-studio-tab'));
}
tabs.forEach((button,i)=>{button.onclick=()=>activateTab(button.id.split('-')[0]);button.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();activateTab(tabs[e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3].id.split('-')[0],true);
};});
const workshop=initAssetWorkshop();
const thumbnail=createModelThumbnail();
const actions=$('catalog-actions'),fileInput=$('catalog-file'),review=$('catalog-review');
const reviewStatus=$('catalog-review-status'),saveButton=$('catalog-save'),cancelButton=$('catalog-cancel');
const previewCanvas=$('catalog-preview');
let actionTarget=null,returnFocus=null,importTarget=null,imported=null,reviewVersion=0,saving=false;
let catalogMessageTimer;
function catalogMessage(message){
 const region=$('catalog-status');
 region.textContent=message;
 clearTimeout(catalogMessageTimer);
 catalogMessageTimer=setTimeout(()=>{region.textContent='';},4500);
}
function closeActions(focus=false){
 actions.hidden=true;
 actionTarget=null;
 if(focus)returnFocus?.focus({preventScroll:true});
}
function openActions(id,trigger,x,y){
 returnFocus=trigger;actionTarget=id;
 $('catalog-action-name').textContent=ART_MODELS[id];
 actions.hidden=false;
 const rect=trigger.getBoundingClientRect();
 actions.style.left=Math.max(8,Math.min(x??rect.right,innerWidth-actions.offsetWidth-8))+'px';
 actions.style.top=Math.max(8,Math.min(y??rect.bottom,innerHeight-actions.offsetHeight-8))+'px';
 $('catalog-export').focus({preventScroll:true});
}
document.addEventListener('pointerdown',e=>{
 if(!actions.hidden&&!actions.contains(e.target)&&!e.target.closest('.catalog-more'))closeActions();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!actions.hidden){e.preventDefault();closeActions(true);}
});
addEventListener('resize',()=>closeActions());
addEventListener('scroll',()=>closeActions(),{passive:true});
$('catalog-export').onclick=async()=>{
 const id=actionTarget;if(!id)return;
 closeActions(true);
 try{await workshop.download(id);catalogMessage('Exported '+ART_MODELS[id]+'.');}
 catch(error){catalogMessage(error.message);}
};
$('catalog-edit').onclick=()=>{
 const id=actionTarget;if(!id)return;
 closeActions();
 workshop.select(id);
};
$('catalog-import').onclick=()=>{
 importTarget=actionTarget;
 closeActions(true);
 if(importTarget)fileInput.click();
};
fileInput.onchange=async()=>{
 const file=fileInput.files[0],id=importTarget;
 fileInput.value='';importTarget=null;
 if(!file||!id)return;
 const version=++reviewVersion;
 imported=null;saveButton.disabled=true;
 $('catalog-review-title').textContent='Import '+ART_MODELS[id];
 reviewStatus.textContent='Reading '+file.name+'…';
 previewCanvas.getContext('2d').clearRect(0,0,previewCanvas.width,previewCanvas.height);
 review.showModal();
 try{
   const next=await workshop.importFile(id,file);
   if(version!==reviewVersion||!review.open)return;
   await thumbnail?.(next.preview,previewCanvas);
   if(version!==reviewVersion||!review.open)return;
   imported=next;saveButton.textContent=workshop.saveLabel();saveButton.disabled=false;
   reviewStatus.textContent=next.kind==='cube'
     ?'This cube will replace the current block art as six PNG faces.'
     :file.name+' is ready to save.';
 }catch(error){if(version===reviewVersion&&review.open)reviewStatus.textContent=error.message;}
};
review.addEventListener('cancel',e=>{if(saving)e.preventDefault();});
review.addEventListener('close',()=>{reviewVersion++;imported=null;});
saveButton.onclick=async()=>{
 if(saving||!imported)return;
 const asset=imported;
 saving=true;saveButton.disabled=cancelButton.disabled=true;
 reviewStatus.textContent='Saving '+ART_MODELS[asset.id]+'…';
 try{
   await workshop.save(asset);
   review.close();
   catalogMessage('Saved '+ART_MODELS[asset.id]+'.');
   document.querySelector('[data-asset="'+asset.id+'"]')?.closest('button').focus({preventScroll:true});
 }catch(error){reviewStatus.textContent=error.message;saveButton.disabled=false;}
 finally{saving=false;cancelButton.disabled=false;}
};
const groups={all:[],terrain:[],crafted:[],portal:[],equipment:[]};
for(const [id,name] of Object.entries(ART_MODELS).sort((a,b)=>a[1].localeCompare(b[1]))){
 const group=!isArtBlock(id)?'equipment':/^(portal_|color_block_)/.test(id)?'portal':
   /^(chest|camp_bunk|crafting_table|furnace|torch)$/.test(id)||fixtureStyle(id)?'crafted':'terrain';
 groups[group].push([id,name]);groups.all.push([id,name]);
}
let observer;
function showModels(){
 const list=$('swatches');
 closeActions();
 observer?.disconnect();
 const scroll=list.scrollTop;list.replaceChildren();
 const render=async element=>{
   try{await thumbnail?.(await workshop.source(element.dataset.asset),element);}
   catch{element.parentElement?.classList.add('preview-unavailable');}
 };
 observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     observer.unobserve(entry.target);void render(entry.target);
   }
 },{root:list,rootMargin:'90px'});
 const term=$('art-search').value.trim().toLowerCase();
 const assets=groups[$('art-group').value].filter(([id,name])=>name.toLowerCase().includes(term)||id.includes(term));
 $('art-count').textContent=assets.length+' assets';$('art-empty').hidden=assets.length>0;
 for(const [id,name] of assets){
   const card=document.createElement('button'),picture=document.createElement('canvas'),label=document.createElement('span');
   const entry=document.createElement('div'),more=document.createElement('button');
   entry.className='catalog-card';
   more.type='button';more.className='catalog-more';more.textContent='⋯';
   more.setAttribute('aria-label','Actions for '+name);
   more.onclick=()=>actions.hidden||actionTarget!==id?openActions(id,more):closeActions(true);
   entry.oncontextmenu=e=>{e.preventDefault();openActions(id,more,e.clientX,e.clientY);};
   card.type='button';card.className='swatch model-card';card.dataset.id=id;card.onclick=()=>workshop.select(id);
   picture.width=picture.height=144;picture.dataset.asset=id;picture.setAttribute('aria-hidden','true');
   label.textContent=name;card.append(picture,label);entry.append(card,more);list.append(entry);
   observer.observe(picture);
 }
 list.scrollTop=scroll;markSelected();
}
function markSelected(){
 for(const card of $('swatches').querySelectorAll('.model-card'))card.setAttribute('aria-pressed',String(card.dataset.id===$('art-model').value));
}
document.addEventListener('wildgrid-studio-selection',markSelected);
for(const [id,event] of [['art-group','change'],['art-search','input']])$(id).addEventListener(event,()=>{$('swatches').scrollTop=0;showModels();});
document.addEventListener('wildgrid-workshop-updated',showModels);
showModels();
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
function program(v,f){
 const p=gl.createProgram(),shaders=[];
 try{
   for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,code);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(p,s);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
 }catch(error){gl.deleteProgram(p);throw error;}finally{for(const s of shaders)gl.deleteShader(s);}
}
function start(){
 const renderMob=makeMobModelRenderer(gl,program);
 const importedProgram=program(
 'attribute vec3 p;attribute vec2 uv;attribute float shade;uniform mat4 projection,view;varying vec3 v;void main(){v=vec3(uv,shade);gl_Position=projection*view*vec4(p,1.0);}',
 'precision mediump float;uniform sampler2D tex;uniform vec3 mood;varying vec3 v;void main(){vec4 a=texture2D(tex,v.xy);if(a.a<.42)discard;gl_FragColor=vec4(a.rgb*v.z*mood,1.0);}'
 );
 const pos=['p','uv','shade'].map(n=>gl.getAttribLocation(importedProgram,n));
 const uni=['projection','view','tex','mood'].map(n=>gl.getUniformLocation(importedProgram,n));
 function texture(image){
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   if(image)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([178,205,211,255]));
   for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
   return t;
 }
 let generation=0,active=null,busy=false,mobPreview=null,mobDraft=null,mobTime=0;
 let blockSelection=null,blockGeneration=0,blockName='Amber Lantern',blockStats='LOADING MODEL';
 const species=()=>$('specimen').value;
 const mobName=()=>MOB_ART[species()].name;
 const defaultCache=new Map();
 const stock=key=>{
   if(!defaultCache.has(key))defaultCache.set(key,defaultMobSource(key).catch(e=>{defaultCache.delete(key);throw e;}));
   return defaultCache.get(key);
 };
 let projectWritable=false,published={},publishRead=0;
 async function syncPublished(){
   const ref=++publishRead,next=await readMobArtManifest();
   if(ref!==publishRead)return;
   published=next;paintApply();await readActive();
 }
 const projectApi=new URL('../../mob-art-publish.php',import.meta.url);
 void fetch(projectApi,{cache:'no-store',signal:AbortSignal.timeout(2000)})
   .then(r=>r.ok?r.json():null).then(data=>{projectWritable=data?.writable===true;paintApply();}).catch(()=>{});
 void syncPublished();
 async function publishArt(action){
   const id=species(),source=mobDraft?.raw??active?.text;
   if(!projectWritable||busy||(action==='publish'&&!source))return;
   if(action==='restore'&&!confirm('Restore the original '+mobName()+' model as the project default?'))return;
   busy=true;paintApply();
   try{
     const response=await fetch(projectApi,{method:'POST',headers:{'Content-Type':'application/json','X-Wildgrid-Mob-Art':'1'},
       body:JSON.stringify({action,id,source:action==='publish'?source:null}),signal:AbortSignal.timeout(8000)});
     const reply=await response.json();
     if(!response.ok||!reply.ok)throw Error(reply.error??'Could not save project art.');
     ++publishRead;
     published=cleanMobArtManifest({schema:1,models:reply.models});
     if(action==='publish'){mobDraft=null;$('bbfile').value='';}
     announceMobModel();
     status.textContent=action==='publish'
       ?(active&&active.text!==source?'Saved as project default. Clear your browser override to see the new default.':'Saved as project default. Other browsers use it after reload.')
       :'Original project default restored. Any browser override is unchanged.';
   }catch(e){status.textContent=e.message||String(e);}
   finally{busy=false;paintApply();void readActive();}
 }
 $('publish-mob').onclick=()=>void publishArt('publish');
 $('restore-published-mob').onclick=()=>void publishArt('restore');
 function paintApply(){
   $('apply-mob').textContent='Try in this browser';
   $('mob-model-hint').textContent=species()==='sky-whale'?'Sky Whale supports meshes and embedded PNGs. Keep swim_loop for normal flight. The game still controls the route, turning and altitude.':'Select a .bbmodel with cuboids and embedded PNG textures.';
   $('apply-mob').disabled=busy||!mobDraft;
   $('reset-mob').disabled=busy||!active;
   $('publish-mob').disabled=!projectWritable||busy||!(mobDraft||active);
   $('restore-published-mob').disabled=!projectWritable||busy||!published[species()];
   $('project-mob-status').textContent=published[species()]?'Project default: saved release':'Project default: original model';
   $('project-art-note').textContent=projectWritable?'Saved in assets/mob-art. No upload to the public site.':'Open this page via localhost to save a project default.';
   $('active-mob').textContent=active?'Browser override: '+active.name:'Browser override: none';
   $('mob-download').disabled=busy||!mobPreview;
   $('specimen').disabled=busy;$('bbfile').disabled=busy;
 }
 async function paintMob(raw,key,ref,native){
   const art=await renderMob.prepare(raw,key,native);
   if(ref!==generation){art.dispose();return false;}
   mobPreview?.dispose();mobPreview=art;mobTime=0;sync();return true;
 }
 async function readActive(){
   if(activeTab!=='mob'||busy||mobDraft)return;
   const key=species(),ref=++generation;
   try{
     const record=await readMobModel(key).catch(()=>null);
     const release=published[key];
     if(key==='brambleback'&&!record&&!release){
       if(ref===generation){active=null;mobPreview?.dispose();mobPreview=null;status.textContent='Using the original procedural Brambleback in game.';sync();}
       return;
     }
     const raw=record?.text??(release?await publishedMobSource(release):await stock(key));
     if(await paintMob(raw,key,ref,!record&&!release)){active=record;paintApply();}
   }catch(e){if(ref===generation)status.textContent=e.message||String(e);}
 }
 watchMobModel(()=>void syncPublished(),{onFocus:false});
 $('apply-mob').onclick=async()=>{
   if(!mobDraft||busy)return;
   const key=species();
   busy=true;paintApply();
   try{active=await installMobModel(mobDraft.raw,mobPreview.name,key);mobDraft=null;
     status.textContent='Active for '+MOB_ART[key].name+' in this browser. Existing game tabs update automatically.';
   }catch(e){status.textContent=e.message||String(e);}finally{busy=false;paintApply();}
 };
 $('reset-mob').onclick=async()=>{
   if(busy)return;
   const key=species();busy=true;++generation;paintApply();
   try{await resetMobModel(key);mobDraft=null;active=null;$('bbfile').value='';
     status.textContent='Browser override cleared. The project default will show in game.';
   }catch(e){status.textContent=e.message||String(e);}finally{busy=false;paintApply();void readActive();}
 };
 function download(raw,key){
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   a.href=url;a.download=key+'.bbmodel';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 $('mob-template').onclick=async()=>{
   const key=species();try{download(await stock(key),key+'-template');}catch(e){status.textContent=e.message||String(e);}
 };
 $('mob-download').onclick=async()=>{
   const key=species();try{download(mobDraft?.raw??active?.text??(published[key]?await publishedMobSource(published[key]):await stock(key)),key);}catch(e){status.textContent=e.message||String(e);}
 };
 const fallback=texture(null);
 const free=o=>{if(!o)return;for(const b of o.parts){gl.deleteBuffer(b.buf);if(b.tex!==fallback)gl.deleteTexture(b.tex);}};
 async function previewSource(raw,ref,asset){
   try{
     const model=readPreviewModel(raw),parts=[],images=[];
     try{
       for(const [id,data] of model.batches)images.push([data,id<0?null:await decodePreviewTexture(model.textures[id].src)]);
       if(ref!==blockGeneration)return;
       for(const [data,pixels] of images){
         const t=pixels?texture(pixels):fallback,buf=gl.createBuffer();
         gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
         parts.push({tex:t,buf,count:data.length/6});
       }
     }catch(error){free({parts});throw error;}finally{for(const [,b] of images)b?.close();}
     free(blockSelection);blockSelection={...model,parts};
     blockName=asset.name;blockStats=(asset.unsaved?'UNSAVED ? ':'')+model.triangles+' TRIANGLES';sync();
   }catch(error){
     if(ref===blockGeneration){blockStats='PREVIEW UNAVAILABLE';$('workshop-status').textContent=error.message;sync();}
   }
 }
 document.addEventListener('wildgrid-preview-asset',e=>void previewSource(e.detail.raw,++blockGeneration,e.detail));
 document.addEventListener('wildgrid-preview-loading',e=>{blockGeneration++;free(blockSelection);blockSelection=null;blockName=e.detail;blockStats='LOADING MODEL';sync();});
 document.addEventListener('wildgrid-preview-failed',e=>{blockStats='PREVIEW UNAVAILABLE';$('workshop-status').textContent=e.detail;sync();});
 document.addEventListener('wildgrid-studio-tab',()=>{sync();if(activeTab==='mob'&&!mobPreview)void readActive();});
 $('bbfile').addEventListener('change',async()=>{
   const file=$('bbfile').files[0],key=species(),ref=++generation;
   if(!file)return;
   mobDraft=null;paintApply();
   if(file.size>4*1024*1024||!/\.bbmodel$/i.test(file.name)){status.textContent='Choose a .bbmodel under 4 MB.';void readActive();return;}
   try{
     const raw=await file.text();
     if(await paintMob(raw,key,ref,false)){
       mobDraft={raw};
       status.textContent='Local file loaded. '+mobPreview.rig.clips.size+' animation clips. Apply to use it in the game.';
       paintApply();
     }
   }catch(error){if(ref===generation){status.textContent=error.message;void readActive();}}
 });
 const animations=new Map();
 function sync(){
   if(activeTab==='asset'){$('name').textContent=blockName;$('stats').textContent=blockStats;return;}
   const key=species(),art=mobPreview,animation=$('animation');
   $('name').textContent=art?.name??mobName();
   $('stats').textContent=art?art.triangles+' TRIANGLES / '+art.rig.clips.size+' CLIPS'+(art.emissiveTriangles?' / EMISSIVE':''):'LOADING MODEL';
   const poses=[...(art?.rig.clips.keys()??[])];
   animation.replaceChildren(...(poses.length?poses:['idle']).map(n=>new Option(n[0].toUpperCase()+n.slice(1),n)));
   animation.disabled=poses.length<2;
   animation.value=poses.includes(animations.get(key))?animations.get(key):poses[0]??'idle';
   $('range').disabled=!art||art.lodTriangles===art.triangles;
   paintApply();
 }
 $('specimen').addEventListener('change',()=>{
   active=mobDraft=null;mobPreview?.dispose();mobPreview=null;$('bbfile').value='';status.textContent='';
   sync();void readActive();
 });
 function makeView(eye,center){
   const norm=x=>{const d=Math.hypot(...x)||1;return x.map(v=>v/d);};
   const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
   const dot=(a,b)=>a.reduce((t,n,i)=>t+n*b[i],0),z=norm(eye.map((n,i)=>n-center[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);
   return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
 }
 function projection(aspect,radius){
   const f=1/Math.tan(.36),near=Math.max(.005,radius*.02),far=radius*16+.1,n=1/(near-far);
   return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*n,-1,0,0,2*far*near*n,0]);
 }
 let yaw=.50,pitch=.18,drag=null;
 for(const b of document.querySelectorAll('[data-angle]'))b.onclick=()=>{yaw=Number(b.dataset.angle)*Math.PI/180;pitch=0.12;};
 canvas.addEventListener('pointerdown',e=>{drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(drag?.[0]!==e.pointerId)return;yaw+=(e.clientX-drag[1])*.012;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-drag[2])*.009));drag=[e.pointerId,e.clientX,e.clientY];});
 canvas.addEventListener('lostpointercapture',()=>{drag=null;});
 canvas.addEventListener('wheel',e=>{e.preventDefault();const zoom=$(activeTab==='asset'?'asset-zoom':'zoom');zoom.value=Math.max(50,Math.min(160,Number(zoom.value)-Math.sign(e.deltaY)*6));},{passive:false});
 let last=0;
 $('animation').addEventListener('change',()=>{animations.set(species(),$('animation').value);mobTime=0;});
 function frame(t){
   const dpr=Math.min(1.7,devicePixelRatio||1),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   const n=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);for(let i=0;i<n;i++)gl.disableVertexAttribArray(i);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(!$('paused').checked)mobTime+=last?Math.min((t-last)/1000,.045):0;last=t;
   const isAsset=activeTab==='asset',dark=!isAsset&&$('lights').value!=='studio',mood=dark?[.31,.36,.59]:[1,1,1];
   const model=isAsset?blockSelection:mobPreview;
   if(!model){requestAnimationFrame(frame);return;}
   const center=model.center,radius=model.radius,aspect=w/h;
   const distance=radius*3.4*100/Number($(isAsset?'asset-zoom':'zoom').value)*Math.max(1,.90/aspect);
   const eye=[Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,-Math.cos(yaw)*Math.cos(pitch)*distance].map((n,i)=>n+center[i]);
   const p=projection(aspect,radius),v=makeView(eye,center);
   if(isAsset){
     gl.useProgram(importedProgram);gl.uniformMatrix4fv(uni[0],false,p);gl.uniformMatrix4fv(uni[1],false,v);
     gl.uniform1i(uni[2],0);gl.uniform3fv(uni[3],mood);gl.activeTexture(gl.TEXTURE0);
     for(const b of model.parts){gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(pos[i]);gl.vertexAttribPointer(pos[i],3-i,gl.FLOAT,false,24,[0,12,20][i]);}gl.drawArrays(gl.TRIANGLES,0,b.count);}
   }else renderMob.draw(model,p,v,[{x:0,y:0,z:0,yaw:0,previewTime:mobTime,previewState:$('animation').value,previewEmissive:$('lights').value!=='night-no-glow',forceLOD:$('range').value==='lod'}],0,0,mood,eye,Infinity);
   requestAnimationFrame(frame);
 }
 sync();requestAnimationFrame(frame);
}
try{if(!gl)throw Error('A WebGL browser is required.');start();}catch(error){status.textContent=error.message;console.error(error);}
