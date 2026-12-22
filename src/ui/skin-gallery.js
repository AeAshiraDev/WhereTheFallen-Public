import {drawSkinPreview} from '../player/player-skins.js?v=collection3';
const $=s=>document.querySelector(s),grid=$('#grid'),detail=$('#detail');
const P={
 mcskinsfree:['MC Skins Free','Top rated','https://mcskinsfree.com/en/skins','Public skins · actual source ranking.',true],
 skinsdb:['SkinsDB','Browse skins','https://skinsdb.terraqueststudios.net/','Public catalog in source order; no verified popularity ranking.'],
 mosaicary:['Mosaicary','Popular','https://mosaicary.com/skins','Catalogue by Mosaicary · public previews; downloads enabled only for creator-licensed skins.',true],
 craftdex:['Craftdex','Trending','https://craftdex.net/skins','Trending, featured skins and skins worn by top players. Preview only; open the original page for creator rights.'],
 builtin:['Game collection','Game collection','https://skinsdb.terraqueststudios.net/','Skins included with Where the Fallen. Search the full collection locally.'],
 saved:['Bookmark Skins','Bookmark Skins','','Bookmarked links and permitted PNGs remain on this device.'],
 local:['Imported PNG','Import','','']
};
let source='mcskinsfree',rows=[],nextPage=null,nextCursor=null,revision=0,busy=false,selected=null,submitted='',saved=new Map(),opening,shown=0,visibleRows=[];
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
const previewCache=new Map(),previewJobs=[];let previewActive=0;
async function fetchCraftdexPreview(id,ticket){
  for(let attempt=0;attempt<2;attempt++){
    try{const res=await fetch(api('craftdex','preview',{id,...(ticket?{ticket}:{})}),{signal:AbortSignal.timeout(45000),credentials:'same-origin'});
      if(res.ok)return {blob:await res.blob(),model:res.headers.get('X-Skin-Model')};
      if(res.status===429||res.status===404)throw Object.assign(Error('Preview unavailable'),{permanent:true});
      throw Error('Preview unavailable');
    }catch(err){if(attempt||err.permanent)throw err;await new Promise(r=>setTimeout(r,650));}
  }
}
function pumpPreviews(){while(previewActive<2&&previewJobs.length){let {id,ticket,ok,no}=previewJobs.shift();previewActive++;fetchCraftdexPreview(id,ticket).then(ok,no).finally(()=>{previewActive--;pumpPreviews()});}}
function craftdexPreview(id,ticket){if(previewCache.has(id))return previewCache.get(id);const pending=new Promise((ok,no)=>{previewJobs.push({id,ticket,ok,no});pumpPreviews()});previewCache.set(id,pending);pending.catch(()=>previewCache.delete(id));return pending;}
const previewVersion=new WeakMap();
const cardPreviews=new WeakMap(),observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const host=entry.target,run=cardPreviews.get(host);observer.unobserve(host);cardPreviews.delete(host);if(host.isConnected)run?.();}},{rootMargin:'120px'});
function placeholder(host){host.replaceChildren(text('◇','placeholder'))}
async function preview(r,host){
 const version={};previewVersion.set(host,version);host.replaceChildren(text('…','placeholder'));let raw=r.blob||saved.get(key(r))?.blob;if(!raw&&r.png)try{raw=dataBlob(r.png)}catch{}
 const url=previewUrl(r);
 if(!raw&&url&&r.source==='builtin')try{raw=await request(url,'blob')}catch{}
 if(!raw&&r.source==='craftdex')try{const data=await craftdexPreview(r.id,r.previewTicket);raw=data.blob;if(data.model)r.model=data.model;}catch{}
 if(raw){try{let c=await drawSkinPreview(raw,pseudo(r));if(previewVersion.get(host)===version)host.replaceChildren(c);return}catch{}}
 if(previewVersion.get(host)!==version)return;
 if(url){let img=new Image();img.loading='lazy';img.alt='';img.referrerPolicy='no-referrer';img.decoding='async';img.onerror=()=>placeholder(host);img.src=url;host.replaceChildren(img);return;}placeholder(host)
}
function matches(r){let m=$('#model-filter').value;if(m&&r.model!==m)return false;let q=$('#search').value.trim().toLocaleLowerCase();if(!q)return true;let hay=[r.name,r.author,r.wearer,r.license,...(r.tags||[])].join(' ').toLocaleLowerCase();return q.split(/\s+/).every(w=>hay.includes(w))}
function card(r){
 let el=document.createElement('button');el.type='button';el.className='card';el.dataset.key=key(r);el.setAttribute('aria-label',r.name);
 let art=document.createElement('div');art.className='art';el.append(art);const render=()=>void preview(r,art).then(()=>{if(r.rank)art.append(text('#'+r.rank,'rank'));if(meta?.isConnected&&r.source==='craftdex'&&!r.wearer)meta.textContent=r.model==='slim'?'Slim arms':r.model==='classic'?'Classic arms':'Arms not listed';});
 let info=document.createElement('div');info.className='card-info';const meta=text(r.author?'By '+r.author:r.wearer?'Seen on '+r.wearer:r.model==='slim'?'Slim arms':r.model==='classic'?'Classic arms':'Arms not listed','card-meta');info.append(text(r.name||'Unnamed skin','card-name'),meta,text(r.license||'License not specified','card-license'));
 let bottom=text(P[r.source]?.[0]||'Bookmark Skins','card-source');if(saved.has(key(r)))bottom.append(text('★ Bookmarked',''));else if(r.downloads!==undefined)bottom.append(text(r.downloads+' ↓',''));else if(r.players!==undefined)bottom.append(text(r.players+' players',''));else if(r.source==='craftdex')bottom.append(text('Featured',''));info.append(bottom);el.append(info);el.addEventListener('click',()=>openDetail(r));if(r.source==='craftdex'){placeholder(art);cardPreviews.set(art,render);observer.observe(art);}else render();return el
}
function paint(append=false){
 if(!append){observer.disconnect();grid.replaceChildren();visibleRows=rows.filter(matches);shown=0;}
 let frag=document.createDocumentFragment(),end=Math.min(shown+24,visibleRows.length);for(let i=shown;i<end;i++)frag.append(card(visibleRows[i]));grid.append(frag);shown=end;$('#count').textContent=visibleRows.length+' skins'+(source==='saved'?' saved':'');
 if(!visibleRows.length&&!busy){let e=document.createElement('div');e.className='empty';e.textContent=source==='saved'?'Bookmark or import a skin to start your collection.':source==='mosaicary'?'No matching public skins. You can still browse the source website.':'No matching skins. Try a different search or source.';grid.append(e)}
 $('#more').hidden=!(nextPage||shown<visibleRows.length);$('#more').disabled=busy;watchMore()
}
function notes(label){const warn=$('#rights-warning');warn.hidden=!['mosaicary','craftdex'].includes(source);if(!warn.hidden){warn.replaceChildren(document.createTextNode('Creator rights may not be verified. Open the original skin page, check the creator’s license, and only download a PNG if permission allows. Then use Import PNG. '));const a=document.createElement('a');a.href=P[source][2];a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open source website ↗';warn.append(a);}$('#section-title').textContent=label||P[source][1];let p=$('#source-note');p.replaceChildren(document.createTextNode(P[source][3]+' '));if(P[source][2]){let a=document.createElement('a');a.href=P[source][2];a.target='_blank';a.rel='noopener noreferrer';a.textContent=source==='mosaicary'?'Catalogue by Mosaicary ↗':'Source website ↗';p.append(a)}}
function tabs(){for(let b of document.querySelectorAll('[data-source]'))b.setAttribute('aria-pressed',String(b.dataset.source===source))}
async function builtin(){let j=await request('./assets/skin-credits.json');return Object.entries(j.skins||{}).filter(([id,x])=>/^wg\d+$/.test(id)&&typeof x.license==='string'&&/^CC(?: BY| 0)/.test(x.license)).map(([id,x])=>({id,source:'builtin',name:x.title||id,author:x.author||'',license:x.license,model:'classic',preview:'./assets/explorer-'+id+'.png',link:'https://skinsdb.terraqueststudios.net/',download:true,tags:[]}))}
async function load(src,page=1,query=''){
 let req=++revision;busy=true;let failed=false;source=src;tabs();if(page===1){rows=[];nextPage=null;nextCursor=null;notes(query?'Search results':null);paint();notice('Loading skins…')}else{moreObserver.disconnect();$('#more').disabled=true;notice('Loading more…')}
 try{let items=[],n=null,cursor=null,label=null;
 if(src==='saved'){await syncSaved();items=[...saved.values()].sort((a,b)=>b.savedAt-a.savedAt)}
 else if(src==='builtin')items=await builtin();
 else{let j=await request(api(src,'list',{page,...(query?{q:query}:{}),...(src==='mcskinsfree'&&page>1&&nextCursor?{cursor:nextCursor}:{})}));let ordered=src==='mcskinsfree'||src==='mosaicary'||src==='craftdex';items=(j.items||[]).map((v,i)=>({...v,source:src,rank:ordered&&!query?(src==='mcskinsfree'?(page-1)*40+i+1:src==='mosaicary'?(page-1)*20+i+1:src==='craftdex'?(v.rank??null):i+1):null}));n=j.next;cursor=j.cursor??null;label=query?'Search results':j.label;if(src==='craftdex'&&page===1&&n){try{let more=await request(api(src,'list',{page:n}));items.push(...(more.items||[]).map(v=>({...v,source:src,rank:null})));n=more.next;cursor=more.cursor??null;label='Trending + featured skins';}catch{/* Retain trending and allow manual retry. */}}}
 if(req!==revision)return;const previousCount=rows.length;const merged=new Map();for(const r of [...(page===1?[]:rows),...items])if(!merged.has(key(r)))merged.set(key(r),r);rows=[...merged.values()];nextPage=n;nextCursor=cursor;submitted=query;notes(label);notice('');if(page>1&&rows.length===previousCount&&nextPage){failed=true;notice('No new skins on this page. Load more to continue.');}
 }catch(e){if(req!==revision)return;failed=true;notice(e.message||'Could not load skins.',true);if(page===1)rows=[]}
 finally{if(req===revision){busy=false;if(page>1){visibleRows=rows.filter(matches);paint(true)}else paint();if(failed)moreObserver.disconnect()}}
}
for(const b of document.querySelectorAll('[data-source]'))b.addEventListener('click',()=>{if(source===b.dataset.source&&!busy)return;$('#search').value='';$('#model-filter').value='';submitted='';void load(b.dataset.source)});
$('#search').addEventListener('input',()=>paint());$('#model-filter').addEventListener('change',()=>paint());
$('#search-form').addEventListener('submit',e=>{e.preventDefault();let q=$('#search').value.trim();if(P[source][4])void load(source,1,q);else paint()});
function loadMore(){if(busy)return;if(shown<visibleRows.length){paint(true);return;}if(nextPage)void load(source,nextPage,submitted)}
const moreObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){moreObserver.disconnect();loadMore();}},{rootMargin:'300px'});
function watchMore(){moreObserver.disconnect();if(!$('#more').hidden&&!busy&&(shown>0||!nextPage))moreObserver.observe($('#more'))}
$('#more').addEventListener('click',loadMore);
async function acquire(r){let s=saved.get(key(r));if(s?.blob)return s.blob;if(r.blob)return validate(r.blob);if(!r.download)throw Error('Open the original source to check permission.');if(r.png)return validate(dataBlob(r.png));if(r.source==='builtin'){let u=previewUrl(r);if(!u)throw Error('Invalid game skin.');return validate(await request(u,'blob'))}return validate(await request(api(r.source,'png',{id:r.id}),'blob'))}
const embedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
if(embedded){$('#gallery-back').addEventListener('click',e=>{e.preventDefault();parent.postMessage({type:'wtf-skin-close'},location.origin)});}
function refreshDetail(){let r=selected,exists=saved.has(key(r));$('#wear-game').hidden=!embedded||!r.download;$('#save').disabled=exists;$('#save').hidden=false;$('#save').textContent=exists?'★ Bookmarked':'★ Bookmark skin';$('#download').hidden=!r.download;$('#remove').hidden=!exists}
function openDetail(r){selected=r;$('#detail-source').textContent=P[r.source]?.[0]||'Bookmark Skins';$('#detail-name').textContent=r.name;$('#detail-author').textContent=r.author?'Creator: '+r.author:r.wearer?'Seen on: '+r.wearer:'Creator not listed';$('#detail-model').textContent=r.model==='slim'?'Slim arms (3 px)':r.model==='classic'?'Classic arms (4 px)':'Arms not listed';$('#detail-license').textContent=r.license||'License unknown';$('#detail-info').textContent=r.download?'Save the original PNG on this device or download it. Please respect the author’s license.':'Creator rights are unverified. Bookmark the link only. Check the original page; if the creator permits downloads, download the PNG there and use Import PNG.';let l=$('#detail-link');l.hidden=!r.link;l.removeAttribute('href');if(r.link)try{let u=new URL(r.link);if(u.protocol==='https:')l.href=u.href;else l.hidden=true}catch{l.hidden=true}$('#detail-status').textContent='';refreshDetail();detail.showModal();void preview(r,$('#detail-preview')).then(()=>{if(selected===r)$('#detail-model').textContent=r.model==='slim'?'Slim arms (3 px)':r.model==='classic'?'Classic arms (4 px)':'Arms not listed';})}
$('#detail-close').addEventListener('click',()=>detail.close());detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
const act=async(el,fn)=>{let r=selected;if(!r)return;el.disabled=true;$('#detail-status').textContent=el.id==='save'&&!r.download?'Saving bookmark…':'Preparing PNG…';try{await fn(r)}catch(e){if(selected===r)$('#detail-status').textContent=e.message||'Could not prepare skin.'}finally{if(selected===r){el.disabled=false;refreshDetail()}}};
$('#wear-game').addEventListener('click',()=>act($('#wear-game'),async r=>{
  if(!embedded)return;let blob=await acquire(r);
  if(!saved.has(key(r))&&saved.size<500){let record={...r,key:key(r),blob,savedAt:Date.now(),download:true};delete record.png;delete record.preview;await tx('readwrite',o=>o.put(record));await syncSaved();}
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{window.removeEventListener('message',receive);reject(Error('Game did not respond.'))},16000);function receive(e){if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='wtf-skin-result')return;clearTimeout(timer);window.removeEventListener('message',receive);e.data.ok?resolve():reject(Error(e.data.message||'Could not apply skin.'));}window.addEventListener('message',receive);parent.postMessage({type:'wtf-skin-wear',blob,name:r.name,model:r.model},location.origin);});
  $('#detail-status').textContent='Applied in game.';detail.close();
}));
function refreshBookmarkCard(r){
  const card=grid.querySelector('[data-key="'+CSS.escape(key(r))+'"] .card-source');if(!card)return;
  card.replaceChildren(document.createTextNode(P[r.source]?.[0]||'Bookmark Skins'));
  if(saved.has(key(r)))card.append(text('★ Bookmarked',''));
  else if(r.downloads!==undefined)card.append(text(r.downloads+' ↓',''));
  else if(r.players!==undefined)card.append(text(r.players+' players',''));
  else if(r.source==='craftdex')card.append(text('Featured',''));
}
$('#save').addEventListener('click',()=>act($('#save'),async r=>{
  if(saved.size>=500&&!saved.has(key(r)))throw Error('Bookmark Skins is full (500). Remove unused bookmarks first.');
  let record={...r,key:key(r),savedAt:Date.now()};delete record.png;delete record.previewTicket;
  if(r.download){record.blob=await acquire(r);delete record.preview;record.download=true;}
  else{delete record.blob;record.download=false;}
  await tx('readwrite',o=>o.put(record));await syncSaved();
  $('#detail-status').textContent=r.download?'Bookmarked with PNG. Available offline.':'Link bookmarked. No PNG was saved.';
  refreshBookmarkCard(r);
}));
$('#download').addEventListener('click',()=>act($('#download'),async r=>{let blob=await acquire(r),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=(r.name||'skin').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,80)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);$('#detail-status').textContent='PNG ready. Keep the author credit if you share it.'}));
$('#remove').addEventListener('click',async()=>{let r=selected;if(!r)return;try{await tx('readwrite',o=>o.delete(key(r)));await syncSaved();detail.close();if(source==='saved')await load('saved');else refreshBookmarkCard(r)}catch(e){$('#detail-status').textContent=e.message}});
$('#import-file').addEventListener('change',async e=>{let f=e.target.files?.[0];e.target.value='';if(!f)return;try{let blob=await validate(f);if(saved.size>=500)throw Error('Bookmark Skins is full (500).');let digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()),id=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');let record={source:'local',id,key:'local:'+id,name:f.name.replace(/\.png$/i,''),author:'Personal import',license:'User-provided PNG',model:$('#model-filter').value||'classic',tags:[],blob,savedAt:Date.now(),download:true};await tx('readwrite',o=>o.put(record));await syncSaved();$('#search').value='';$('#model-filter').value='';await load('saved');openDetail(record);$('#detail-status').textContent='Imported to Bookmark Skins.'}catch(err){notice(err.message,true)}});
await syncSaved();await load('mcskinsfree');
