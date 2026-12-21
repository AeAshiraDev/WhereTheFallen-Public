(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const storageKey = 'wildgrid-language-v1';
  const defaults = [{id:'en',label:'English'},{id:'th',label:'ไทย'}];
  let choices = defaults, lang = 'en', serial = 0, english = {}, active = {};
  const textState = new WeakMap(), attributeState = new WeakMap(), observed = new WeakSet();
  const packs = new Map();
  const skipped = 'script,style,noscript,textarea,[contenteditable],#room-list,#room-nametags,#room-players-dialog ul,#room-links,#inventory-items,#room-model-select,.library-model-picker select,#wg-build-label,[data-locale-ignore]';
  const formats = [
    [/^(\d+(?:\.\d+)?) blocks$/, '{n} blocks'],
    [/^(\d+) chunks$/, '{n} chunks'],
    [/^Up to (\d+) Hz$/, 'Up to {n} Hz'],
    [/^Up to (\d+) Hz \(recommended\)$/, 'Up to {n} Hz (recommended)'],
    [/^Up to (\d+) Hz \(retro\)$/, 'Up to {n} Hz (retro)'],
    [/^Raises the vehicle (\d+(?:\.\d+)?) blocks\.$/, 'Raises the vehicle {n} blocks.']
  ];
  const own=(dict,key)=>Object.hasOwn(dict,key)&&typeof dict[key]==='string'?dict[key]:undefined;
  function translate(key){
    const value=own(active,key)??own(english,key);
    if(value!==undefined)return value;
    if(lang==='en')return key;
    for(const [pattern,template] of formats){
      const found=pattern.exec(key),translated=found&&own(active,template);
      if(translated)return translated.replaceAll('{n}',found[1]);
    }
    return key;
  }
  const ignore=el=>el.closest(skipped)||el.tagName==='OPTION'&&el.value!==''&&el.closest('#world-select-survival,#world-select-creative');
  function text(node){
    const el=node.parentElement;
    if(!el||ignore(el))return;
    const now=node.nodeValue,prev=textState.get(node),original=prev?.last===now?prev.original:now;
    const key=original.trim().replace(/\s+/g,' ');
    if(!key)return;
    const translated=translate(key);
    const next=translated===key?original:original.match(/^\s*/)[0]+translated+original.match(/\s*$/)[0];
    if(next===now&&!prev)return;
    if(next!==now&&el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.value);
    textState.set(node,{original,last:next});
    if(next!==now)node.nodeValue=next;
  }
  function localize(node){
    if(node.nodeType===3){text(node);return;}
    if(node.nodeType!==1||ignore(node))return;
    let state=attributeState.get(node);
    for(const attr of ['title','aria-label','placeholder']){
      if(!node.hasAttribute(attr))continue;
      const now=node.getAttribute(attr),prev=state?.[attr],original=prev?.last===now?prev.original:now,next=translate(original);
      if(next===now&&!prev)continue;
      if(!state){state={};attributeState.set(node,state);}
      state[attr]={original,last:next};
      if(next!==now)node.setAttribute(attr,next);
    }
    for(const child of node.childNodes)localize(child);
  }
  async function json(file){
    const r=await fetch(new URL(file,root),{cache:'no-cache',credentials:'same-origin'});
    if(!r.ok)throw Error('Language pack unavailable');
    return r.json();
  }
  function pack(id){
    if(!packs.has(id))packs.set(id,json(id+'.json').then(data=>{
      if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid language pack');
      return data;
    }).catch(error=>{packs.delete(id);throw error;}));
    return packs.get(id);
  }
  function renderChoices(){
    for(const select of document.querySelectorAll('[data-language-select]')){
      select.replaceChildren(...choices.map(({id,label})=>new Option(label,id,false,id===lang)));
      select.value=lang;
    }
  }
  async function selectLanguage(id){
    if(!choices.some(x=>x.id===id))id='en';
    const ticket=++serial;
    const next=await pack(id).catch(()=>null);
    if(ticket!==serial)return;
    lang=next?id:'en';active=next??english;
    document.documentElement.lang=lang;
    try{localStorage.setItem(storageKey,lang);}catch{}
    renderChoices();
    localize(document.body);
    document.dispatchEvent(new CustomEvent('wildgrid:language',{detail:lang}));
  }
  const watcher=new MutationObserver(records=>{
    if(lang==='en')return;
    for(const r of records){
      if(r.type==='characterData')text(r.target);
      else for(const node of r.addedNodes)localize(node);
    }
  });
  function watch(el){
    if(!el||observed.has(el))return;
    observed.add(el);watcher.observe(el,{subtree:true,childList:true,characterData:true});
  }
  function optionDialog(el){
    if(!el?.matches('.game-options'))return;
    localize(el);watch(el);
  }
  function boot(){
    optionDialog(document.querySelector('.game-options'));
    const targets=['#host-room-launch','#load-screen','#view-button','#wheel-setup','#pause-status','#room-status','#inventory-title','#chest-storage-title','#lighting-button','#sound-button','#cpm-look','#rig-exit','#death-heading','#selected-name','#creative-tooltip','#recipe-track-hud'];
    for(const id of targets)watch(document.querySelector(id));
    new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)optionDialog(node);}).observe(document.body,{childList:true});
    document.body.addEventListener('change',e=>{if(e.target.matches?.('[data-language-select]'))void selectLanguage(e.target.value);});
    let saved='en';try{saved=localStorage.getItem(storageKey)||'en';}catch{}
    renderChoices();
    const startupTicket=serial;
    Promise.all([pack('en').catch(()=>({})),json('languages.json').catch(()=>defaults)]).then(([en,listed])=>{
      english=en;
      if(Array.isArray(listed)){
        const safe=listed.filter(v=>v&&typeof v.id==='string'&&/^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(v.id)&&typeof v.label==='string');
        if(safe.some(v=>v.id==='en'))choices=[...new Map(safe.map(v=>[v.id,v])).values()];
      }
      if(serial===startupTicket)return selectLanguage(saved);
      renderChoices();
    });
  }
  window.wildgridLocale={translate,select:selectLanguage,get language(){return lang;}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
