import {drawSkinPreview} from '../player/player-skins.js?v=collection2';
const $=s=>document.querySelector(s),grid=$('#grid'),detail=$('#detail');
const P={
 mcskinsfree:['MC Skins Free','Top rated','https://mcskinsfree.com/en/skins','Top 100 public skins · actual source ranking.',true],
 skinsdb:['SkinsDB','Browse skins','https://skinsdb.terraqueststudios.net/','Public catalog in source order; no verified popularity ranking.'],
 mosaicary:['Mosaicary','Popular','https://mosaicary.com/skins','Catalogue by Mosaicary · public previews; downloads enabled only for creator-licensed skins.',true],
 craftdex:['Craftdex','Trending','https://craftdex.net/skins','Trending with previews. Creator rights are not listed; open the original page for details.'],
 builtin:['Game collection','Game collection','https://skinsdb.terraqueststudios.net/','Skins included with Where the Fallen. Search the full collection locally.'],
 saved:['My Skins','My Skins','','Saved PNGs remain on this device even after rankings change.'],
 local:['Imported PNG','Import','','']
};
let source='mcskinsfree',rows=[],nextPage=null,revision=0,busy=false,selected=null,submitted='',saved=new Map(),opening,shown=0,visibleRows=[];
const db=()=>opening??=(new Promise((ok,no)=>{let r=indexedDB.open('wildgrid-skin-gallery-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('skins',{keyPath:'key'});r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();opening=null};ok(r.result)};r.onerror=()=>{opening=null;no(r.error)}}));
async function tx(mode,fn){let d=await db();return new Promise((ok,no)=>{let t=d.transaction('skins',mode),r=fn(t.objectStore('skins'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error||Error('Storage failed'));});}
const key=r=>r.source+':'+r.id, notice=(a='',bad=false)=>{$('#notice').textContent=a;$('#notice').dataset.error=String(bad)};
async function syncSaved(){try{saved=new Map((await tx('readonly',o=>o.getAll())).map(r=>[r.key,r]));$('#saved-count').textContent=saved.size;}catch{notice('Browser storage is unavailable.',true)}}
const text=(s,cls)=>{let e=document.createElement('span');e.className=cls;e.textContent=s;return e};
const api=(src,action='list',params={})=>{let u=new URL('./skin-gallery-api.php',location.href);u.search=new URLSearchParams({source:src,action,...params});return u};
async function request(url,as='json'){let r=await fetch(url,{signal:AbortSignal.timeout(22000),credentials:'same-origin'});if(!r.ok){let p=await r.json().catch(()=>null);throw Error(p?.error||'Could not reach the skin source.');}return as==='blob'?r.blob():r.json()}
function previewUrl(r){try{let v=new URL(r.preview,location.href);if(r.source==='builtin')return v.origin===location.origin&&/\/assets\/explorer-wg\d+\.png$/.test(v.pathname)?v.href:'';return v.protocol==='https:'&&({mcskinsfree:'static.mcskinsfree.com',mosaicary:'mosaicary.com'}[r.source]===v.host)&&!v.username&&!v.password?v.href:''}catch{return ''}}
function dataBlob(b64){return new Blob([Uint8Array.from(atob(b64),x=>x.charCodeAt(0))],{type:'image/png'})}
async function validate(blob){if(!(blob instanceof Blob)||blob.size<24||blob.size>131072)throw Error('Use a PNG skin no larger than 128 KiB.');let b=await createImageBitmap(blob);try{if(b.width!==64||![32,64].includes(b.height))throw Error('Use a 64×64 or 64×32 skin.');}finally{b.close()}let h=new Uint8Array(await blob.slice(0,8).arrayBuffer());if(![137,80,78,71,13,10,26,10].every((x,i)=>h[i]===x))throw Error('Invalid PNG.');return new Blob([blob],{type:'image/png'})}
const pseudo=r=>'mc:'+'0'.repeat(64)+':'+(r.model==='slim'?'3':'4');
function placeholder(host){host.replaceChildren(text('◇','placeholder'))}
async function preview(r,host){
 host.replaceChildren();let raw=r.blob||saved.get(key(r))?.blob;if(!raw&&r.png)try{raw=dataBlob(r.png)}catch{}
 const url=previewUrl(r);
 if(!raw&&url&&r.source==='builtin')try{raw=await request(url,'blob')}catch{}
 if(!raw&&r.source==='craftdex')try{raw=await request(api('craftdex','preview',{id:r.id}),'blob')}catch{}
 if(raw){try{let c=await drawSkinPreview(raw,pseudo(r));host.replaceChildren(c);return}catch{}}
 if(url){let img=new Image();img.loading='lazy';img.alt='';img.referrerPolicy='no-referrer';img.decoding='async';img.onerror=()=>placeholder(host);img.src=url;host.append(img);return;}placeholder(host)
}
function matches(r){let m=$('#model-filter').value;if(m&&r.model!==m)return false;let q=$('#search').value.trim().toLocaleLowerCase();if(!q)return true;let hay=[r.name,r.author,r.license,...(r.tags||[])].join(' ').toLocaleLowerCase();return q.split(/\s+/).every(w=>hay.includes(w))}
function card(r){
 let el=document.createElement('button');el.type='button';el.className='card';el.dataset.key=key(r);el.setAttribute('aria-label',r.name);
 let art=document.createElement('div');art.className='art';el.append(art);void preview(r,art).then(()=>{if(r.rank)art.append(text('#'+r.rank,'rank'))});
 let info=document.createElement('div');info.className='card-info';info.append(text(r.name||'Unnamed skin','card-name'),text(r.author?'By '+r.author:r.wearer?'Seen on '+r.wearer:r.model==='slim'?'Slim arms':'Classic arms','card-meta'),text(r.license||'License not specified','card-license'));
 let bottom=text(P[r.source]?.[0]||'My Skins','card-source');if(saved.has(key(r)))bottom.append(text('★ Saved',''));else if(r.downloads!==undefined)bottom.append(text(r.downloads+' ↓',''));else if(r.players!==undefined)bottom.append(text(r.players+' players',''));info.append(bottom);el.append(info);el.addEventListener('click',()=>openDetail(r));return el
}
function paint(append=false){
 if(!append){grid.replaceChildren();visibleRows=rows.filter(matches);shown=0;}
 let frag=document.createDocumentFragment(),end=Math.min(shown+100,visibleRows.length);for(let i=shown;i<end;i++)frag.append(card(visibleRows[i]));grid.append(frag);shown=end;$('#count').textContent=visibleRows.length+' skins'+(source==='saved'?' saved':'');
 if(!visibleRows.length&&!busy){let e=document.createElement('div');e.className='empty';e.textContent=source==='saved'?'Save or import a skin to start your collection.':source==='mosaicary'?'No matching public skins. You can still browse the source website.':'No matching skins. Try a different search or source.';grid.append(e)}
 $('#more').hidden=!(nextPage||shown<visibleRows.length);$('#more').disabled=busy
}
function notes(label){$('#section-title').textContent=label||P[source][1];let p=$('#source-note');p.replaceChildren(document.createTextNode(P[source][3]+' '));if(P[source][2]){let a=document.createElement('a');a.href=P[source][2];a.target='_blank';a.rel='noopener noreferrer';a.textContent=source==='mosaicary'?'Catalogue by Mosaicary ↗':'Source website ↗';p.append(a)}}
function tabs(){for(let b of document.querySelectorAll('[data-source]'))b.setAttribute('aria-pressed',String(b.dataset.source===source))}
async function builtin(){let j=await request('./assets/skin-credits.json');return Object.entries(j.skins||{}).filter(([id,x])=>/^wg\d+$/.test(id)&&typeof x.license==='string'&&/^CC(?: BY| 0)/.test(x.license)).map(([id,x])=>({id,source:'builtin',name:x.title||id,author:x.author||'',license:x.license,model:'classic',preview:'./assets/explorer-'+id+'.png',link:'https://skinsdb.terraqueststudios.net/',download:true,tags:[]}))}
async function load(src,page=1,query=''){
 let req=++revision;busy=true;source=src;tabs();if(page===1){rows=[];nextPage=null;notes(query?'Search results':null);paint();notice('Loading skins…')}else{$('#more').disabled=true;notice('Loading more…')}
 try{let items=[],n=null,label=null;
 if(src==='saved'){await syncSaved();items=[...saved.values()].sort((a,b)=>b.savedAt-a.savedAt)}
 else if(src==='builtin')items=await builtin();
 else{let j=await request(api(src,'list',{page,...(query?{q:query}:{})}));let ordered=src==='mcskinsfree'||src==='mosaicary'||src==='craftdex';items=(j.items||[]).map((v,i)=>({...v,source:src,rank:ordered&&!query?(src==='mcskinsfree'?(page-1)*60+i+1:src==='mosaicary'?(page-1)*20+i+1:i+1):null}));n=j.next;label=query?'Search results':j.label}
 if(req!==revision)return;rows=[...new Map([...(page===1?[]:rows),...items].map(r=>[key(r),r])).values()];nextPage=n;submitted=query;notes(label);notice('');
 }catch(e){if(req!==revision)return;notice(e.message||'Could not load skins.',true);if(page===1)rows=[]}
 finally{if(req===revision){busy=false;paint()}}
}
for(const b of document.querySelectorAll('[data-source]'))b.addEventListener('click',()=>{if(source===b.dataset.source&&!busy)return;$('#search').value='';$('#model-filter').value='';submitted='';void load(b.dataset.source)});
$('#search').addEventListener('input',()=>paint());$('#model-filter').addEventListener('change',()=>paint());
$('#search-form').addEventListener('submit',e=>{e.preventDefault();let q=$('#search').value.trim();if(P[source][4])void load(source,1,q);else paint()});
$('#more').addEventListener('click',()=>{if(busy)return;if(shown<visibleRows.length){paint(true);return;}if(nextPage)void load(source,nextPage,submitted)});
async function acquire(r){let s=saved.get(key(r));if(s?.blob)return s.blob;if(r.blob)return validate(r.blob);if(!r.download)throw Error('Open the original source to check permission.');if(r.png)return validate(dataBlob(r.png));if(r.source==='builtin'){let u=previewUrl(r);if(!u)throw Error('Invalid game skin.');return validate(await request(u,'blob'))}return validate(await request(api(r.source,'png',{id:r.id}),'blob'))}
const embedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
if(embedded){$('#gallery-back').addEventListener('click',e=>{e.preventDefault();parent.postMessage({type:'wtf-skin-close'},location.origin)});}
function refreshDetail(){let r=selected,exists=saved.has(key(r));$('#wear-game').hidden=!embedded||!r.download;$('#save').disabled=exists||!r.download;$('#save').hidden=!r.download;$('#save').textContent=exists?'★ Saved':'★ Save to My Skins';$('#download').hidden=!r.download;$('#remove').hidden=!exists}
function openDetail(r){selected=r;$('#detail-source').textContent=P[r.source]?.[0]||'My Skins';$('#detail-name').textContent=r.name;$('#detail-author').textContent=r.author?'Creator: '+r.author:r.wearer?'Seen on: '+r.wearer:'Creator not listed';$('#detail-model').textContent=r.model==='slim'?'Slim arms (3 px)':'Classic arms (4 px)';$('#detail-license').textContent=r.license||'License unknown';$('#detail-info').textContent=r.download?'Save the original PNG on this device or download it. Please respect the author’s license.':'The source has not verified the creator’s license; view the original page.';let l=$('#detail-link');l.hidden=!r.link;l.removeAttribute('href');if(r.link)try{let u=new URL(r.link);if(u.protocol==='https:')l.href=u.href;else l.hidden=true}catch{l.hidden=true}$('#detail-status').textContent='';refreshDetail();detail.showModal();void preview(r,$('#detail-preview'))}
$('#detail-close').addEventListener('click',()=>detail.close());detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
const act=async(el,fn)=>{let r=selected;if(!r)return;el.disabled=true;$('#detail-status').textContent='Preparing PNG…';try{await fn(r)}catch(e){if(selected===r)$('#detail-status').textContent=e.message||'Could not prepare skin.'}finally{if(selected===r){el.disabled=false;refreshDetail()}}};
$('#wear-game').addEventListener('click',()=>act($('#wear-game'),async r=>{
  if(!embedded)return;let blob=await acquire(r);
  if(!saved.has(key(r))&&saved.size<500){let record={...r,key:key(r),blob,savedAt:Date.now(),download:true};delete record.png;delete record.preview;await tx('readwrite',o=>o.put(record));await syncSaved();}
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{window.removeEventListener('message',receive);reject(Error('Game did not respond.'))},16000);function receive(e){if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='wtf-skin-result')return;clearTimeout(timer);window.removeEventListener('message',receive);e.data.ok?resolve():reject(Error(e.data.message||'Could not apply skin.'));}window.addEventListener('message',receive);parent.postMessage({type:'wtf-skin-wear',blob,name:r.name,model:r.model},location.origin);});
  $('#detail-status').textContent='Applied in game.';detail.close();
}));
$('#save').addEventListener('click',()=>act($('#save'),async r=>{if(saved.size>=500&&!saved.has(key(r)))throw Error('My Skins is full (500). Remove unused skins first.');let blob=await acquire(r),record={...r,key:key(r),blob,savedAt:Date.now(),download:true};delete record.png;delete record.preview;await tx('readwrite',o=>o.put(record));await syncSaved();$('#detail-status').textContent='Saved on this device. Available offline.';paint()}));
$('#download').addEventListener('click',()=>act($('#download'),async r=>{let blob=await acquire(r),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=(r.name||'skin').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,80)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);$('#detail-status').textContent='PNG ready. Keep the author credit if you share it.'}));
$('#remove').addEventListener('click',async()=>{let r=selected;if(!r)return;try{await tx('readwrite',o=>o.delete(key(r)));await syncSaved();detail.close();if(source==='saved')await load('saved');else paint()}catch(e){$('#detail-status').textContent=e.message}});
$('#import-file').addEventListener('change',async e=>{let f=e.target.files?.[0];e.target.value='';if(!f)return;try{let blob=await validate(f);if(saved.size>=500)throw Error('My Skins is full (500).');let digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()),id=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');let record={source:'local',id,key:'local:'+id,name:f.name.replace(/\.png$/i,''),author:'Personal import',license:'User-provided PNG',model:$('#model-filter').value||'classic',tags:[],blob,savedAt:Date.now(),download:true};await tx('readwrite',o=>o.put(record));await syncSaved();$('#search').value='';$('#model-filter').value='';await load('saved');openDetail(record);$('#detail-status').textContent='Imported to My Skins.'}catch(err){notice(err.message,true)}});
await syncSaved();await load('mcskinsfree');
